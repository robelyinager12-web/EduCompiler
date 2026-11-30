import { randomUUID } from "node:crypto";
import type { NotificationCategory, Prisma, Role } from "@prisma/client";
import { prisma } from "../config/prisma";
import { publishNotificationChanges } from "../realtime/notificationSocket";
import { ApiError } from "../utils/ApiError";

export interface NotificationInput {
  title: string;
  message: string;
  category: NotificationCategory;
  href?: string;
  actorId?: string;
  entityType?: string;
  entityId?: string;
  idempotencyKey?: string;
}

export interface NotificationListOptions {
  page: number;
  limit: number;
  filter: "all" | "unread" | "read";
}

export async function createNotificationInTransaction(
  tx: Prisma.TransactionClient,
  userId: string,
  input: NotificationInput,
): Promise<boolean> {
  const result = await tx.notification.createMany({
    data: [{
      userId,
      title: input.title,
      message: input.message,
      category: input.category,
      href: input.href,
      actorId: input.actorId,
      entityType: input.entityType,
      entityId: input.entityId,
      idempotencyKey: input.idempotencyKey,
    }],
    skipDuplicates: true,
  });
  return result.count > 0;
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
  const result = await tx.notification.createMany({
    data: userIds.map((userId) => ({
      userId,
      title: input.title,
      message: input.message,
      category: input.category,
      href: input.href,
      actorId: input.actorId,
      entityType: input.entityType,
      entityId: input.entityId,
      idempotencyKey: input.idempotencyKey,
    })),
    skipDuplicates: true,
  });
  return result.count > 0 ? userIds : [];
}

export async function listNotifications(
  userId: string,
  { page, limit, filter }: NotificationListOptions,
) {
  const where: Prisma.NotificationWhereInput = {
    userId,
    ...(filter === "unread" ? { readAt: null } : {}),
    ...(filter === "read" ? { readAt: { not: null } } : {}),
  };
  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { userId, readAt: null } }),
  ]);
  return { notifications, unreadCount, total, page, limit, hasMore: page * limit < total };
}

export function getUnreadNotificationCount(userId: string): Promise<number> {
  return prisma.notification.count({ where: { userId, readAt: null } });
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

export async function deleteAllNotifications(userId: string) {
  const result = await prisma.notification.deleteMany({ where: { userId } });
  if (result.count > 0) publishNotificationChanges([userId], "updated");
  return { deletedCount: result.count };
}

export async function broadcastNotification(
  audience: Role | "ALL",
  input: NotificationInput,
  actorId?: string,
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
      {
        ...input,
        actorId,
        entityType: "ANNOUNCEMENT",
        idempotencyKey: `announcement:${randomUUID()}`,
      },
    );
  });
  publishNotificationChanges(userIds, "new");
  return userIds.length;
}
