import type { NotificationCategory, Prisma, Role } from "@prisma/client";
import { prisma } from "../config/prisma";
import { publishNotificationChanges } from "../realtime/notificationSocket";
import { ApiError } from "../utils/ApiError";

export interface NotificationInput {
  title: string;
  message: string;
  category: NotificationCategory;
  href?: string;
}

export async function createNotificationInTransaction(
  tx: Prisma.TransactionClient,
  userId: string,
  input: NotificationInput,
): Promise<void> {
  await tx.notification.create({
    data: {
      userId,
      title: input.title,
      message: input.message,
      category: input.category,
      href: input.href,
    },
  });
}

export async function createRoleNotificationsInTransaction(
  tx: Prisma.TransactionClient,
  roles: Role[],
  input: NotificationInput,
): Promise<string[]> {
  const users = await tx.user.findMany({
    where: { role: { in: roles } },
    select: { id: true },
  });
  if (users.length === 0) return [];

  return createNotificationsForUsersInTransaction(
    tx,
    users.map(({ id }) => id),
    input,
  );
}

export async function createNotificationsForUsersInTransaction(
  tx: Prisma.TransactionClient,
  userIds: string[],
  input: NotificationInput,
): Promise<string[]> {
  if (userIds.length === 0) return [];
  await tx.notification.createMany({
    data: userIds.map((userId) => ({
      userId,
      title: input.title,
      message: input.message,
      category: input.category,
      href: input.href,
    })),
  });
  return userIds;
}

export async function listNotifications(userId: string, limit = 30) {
  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit,
    }),
    prisma.notification.count({ where: { userId, readAt: null } }),
  ]);
  return { notifications, unreadCount };
}

export async function markNotificationRead(userId: string, notificationId: string) {
  const result = await prisma.notification.updateMany({
    where: { id: notificationId, userId, readAt: null },
    data: { readAt: new Date() },
  });
  const notification = await prisma.notification.findFirst({
    where: { id: notificationId, userId },
  });
  if (!notification) throw new ApiError(404, "Notification not found.");
  if (result.count > 0) publishNotificationChanges([userId]);
  return notification;
}

export async function markAllNotificationsRead(userId: string) {
  const result = await prisma.notification.updateMany({
    where: { userId, readAt: null },
    data: { readAt: new Date() },
  });
  if (result.count > 0) publishNotificationChanges([userId]);
  return { updatedCount: result.count };
}

export async function deleteNotification(userId: string, notificationId: string) {
  const result = await prisma.notification.deleteMany({
    where: { id: notificationId, userId },
  });
  if (result.count === 0) throw new ApiError(404, "Notification not found.");
  publishNotificationChanges([userId]);
  return { id: notificationId };
}

export async function broadcastNotification(
  audience: Role | "ALL",
  input: NotificationInput,
): Promise<number> {
  const userIds = await prisma.$transaction(async (tx) => {
    const users = await tx.user.findMany({
      where: audience === "ALL" ? {} : { role: audience },
      select: { id: true },
    });
    if (users.length === 0) return [];
    return createNotificationsForUsersInTransaction(
      tx,
      users.map(({ id }) => id),
      input,
    );
  });
  publishNotificationChanges(userIds);
  return userIds.length;
}
