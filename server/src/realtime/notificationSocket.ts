import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { prisma } from "../config/prisma";
import { corsOptions } from "../config/cors";
import { verifyToken } from "../utils/jwt";

let notificationIo: Server | null = null;
export type NotificationChangeType = "new" | "updated";

function userRoom(userId: string): string {
  return `user:${userId}`;
}

export function initializeNotificationSocket(httpServer: HttpServer): Server {
  const io = new Server(httpServer, { cors: corsOptions });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (typeof token !== "string") {
        next(new Error("Authentication required."));
        return;
      }

      const payload = verifyToken(token);
      if (!payload) {
        next(new Error("Invalid or expired token."));
        return;
      }

      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true },
      });
      if (!user) {
        next(new Error("This account no longer exists."));
        return;
      }

      socket.data.userId = user.id;
      next();
    } catch (error) {
      console.error("Socket authentication failed.", error);
      next(new Error("Unable to authenticate socket."));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId;
    if (typeof userId !== "string") {
      socket.disconnect(true);
      return;
    }
    void socket.join(userRoom(userId));
  });

  notificationIo = io;
  return io;
}

export function publishNotificationChanges(
  userIds: readonly string[],
  type: NotificationChangeType = "updated",
): void {
  if (!notificationIo || userIds.length === 0) return;
  const rooms = [...new Set(userIds)].map(userRoom);
  notificationIo.to(rooms).emit("notifications:changed", { type });
}
