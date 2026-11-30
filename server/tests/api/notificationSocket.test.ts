import { createServer } from "node:http";
import { beforeEach, describe, expect, it, vi } from "vitest";

const socketServer = vi.hoisted(() => ({
  use: vi.fn(),
  on: vi.fn(),
  to: vi.fn(),
}));
const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
}));

vi.mock("socket.io", () => ({
  Server: vi.fn(function () {
    return socketServer;
  }),
}));
vi.mock("../../src/config/prisma", () => ({ prisma: db }));

import { publishNotificationChanges, initializeNotificationSocket } from "../../src/realtime/notificationSocket";
import { signToken } from "../../src/utils/jwt";

beforeEach(() => {
  vi.resetAllMocks();
});

describe("notification socket authorization", () => {
  it("joins only the user room derived from the verified token", async () => {
    initializeNotificationSocket(createServer());
    db.user.findUnique.mockResolvedValue({ id: "student-1" });
    const socket = {
      handshake: { auth: { token: signToken("student-1"), room: "user:another-user" } },
      data: {} as Record<string, unknown>,
      join: vi.fn(),
      disconnect: vi.fn(),
    };
    let authError: Error | undefined;
    const middleware = socketServer.use.mock.calls[0][0];

    await new Promise<void>((resolve) => {
      middleware(socket, (error?: Error) => {
        authError = error;
        resolve();
      });
    });

    expect(authError).toBeUndefined();
    expect(socket.data.userId).toBe("student-1");

    const connectionHandler = socketServer.on.mock.calls.find(
      ([event]) => event === "connection",
    )?.[1];
    connectionHandler(socket);
    expect(socket.join).toHaveBeenCalledWith("user:student-1");
    expect(socket.join).not.toHaveBeenCalledWith("user:another-user");
  });

  it("rejects invalid tokens without querying or joining a user room", async () => {
    initializeNotificationSocket(createServer());
    const socket = {
      handshake: { auth: { token: "invalid-token" } },
      data: {} as Record<string, unknown>,
      join: vi.fn(),
      disconnect: vi.fn(),
    };
    let authError: Error | undefined;
    const middleware = socketServer.use.mock.calls[0][0];

    await new Promise<void>((resolve) => {
      middleware(socket, (error?: Error) => {
        authError = error;
        resolve();
      });
    });

    expect(authError).toBeInstanceOf(Error);
    expect(db.user.findUnique).not.toHaveBeenCalled();
    expect(socket.join).not.toHaveBeenCalled();
  });

  it("publishes changes only to the requested authenticated-user rooms", () => {
    const emitter = { emit: vi.fn() };
    socketServer.to.mockReturnValue(emitter);
    initializeNotificationSocket(createServer());

    publishNotificationChanges(["student-1", "student-1"], "new");

    expect(socketServer.to).toHaveBeenCalledWith(["user:student-1"]);
    expect(emitter.emit).toHaveBeenCalledWith("notifications:changed", { type: "new" });
  });
});
