import { prisma } from "../config/prisma";
import { publishNotificationChanges } from "../realtime/notificationSocket";
import { ApiError } from "../utils/ApiError";
import { isPrismaCode } from "../utils/prismaErrors";
import type { LessonInput } from "../validators/lesson.validator";
import { createRoleNotificationsInTransaction } from "./notification.service";

// The list omits the long "content" field.
export function listLessons() {
  return prisma.lesson.findMany({
    select: {
      id: true,
      title: true,
      description: true,
      category: true,
      difficulty: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function getLesson(id: string) {
  const lesson = await prisma.lesson.findUnique({ where: { id } });
  if (!lesson) throw new ApiError(404, "Lesson not found.");
  return lesson;
}

export function createLesson(data: LessonInput, actorId?: string) {
  return prisma.$transaction(async (tx) => {
    const lesson = await tx.lesson.create({ data });
    const userIds = await createRoleNotificationsInTransaction(tx, ["STUDENT", "TEACHER"], {
      title: "New course lesson",
      message: `Lesson "${lesson.title}" is now available.`,
      category: "LESSON",
      href: `/app/lessons/${lesson.id}`,
      actorId,
      entityType: "LESSON",
      entityId: lesson.id,
      idempotencyKey: `lesson-created:${lesson.id}`,
    });
    return { lesson, userIds };
  }).then(({ lesson, userIds }) => {
    publishNotificationChanges(userIds, "new");
    return lesson;
  });
}

export async function updateLesson(id: string, data: LessonInput, actorId?: string) {
  try {
    const { lesson, userIds } = await prisma.$transaction(async (tx) => {
      const lesson = await tx.lesson.update({ where: { id }, data });
      const userIds = await createRoleNotificationsInTransaction(tx, ["STUDENT", "TEACHER"], {
        title: "Course lesson updated",
        message: `Lesson "${lesson.title}" has new content.`,
        category: "LESSON",
        href: `/app/lessons/${lesson.id}`,
        actorId,
        entityType: "LESSON",
        entityId: lesson.id,
        idempotencyKey: `lesson-updated:${lesson.id}:${lesson.updatedAt.toISOString()}`,
      });
      return { lesson, userIds };
    });
    publishNotificationChanges(userIds, "new");
    return lesson;
  } catch (error) {
    if (isPrismaCode(error, "P2025")) throw new ApiError(404, "Lesson not found.");
    throw error;
  }
}

export async function deleteLesson(id: string, actorId?: string) {
  const userIds = await prisma.$transaction(async (tx) => {
    const lesson = await tx.lesson.findUnique({
      where: { id },
      select: { id: true, title: true },
    });
    if (!lesson) throw new ApiError(404, "Lesson not found.");

    const userIds = await createRoleNotificationsInTransaction(tx, ["STUDENT", "TEACHER"], {
      title: "Course lesson removed",
      message: `Lesson "${lesson.title}" is no longer available.`,
      category: "LESSON",
      href: "/app/lessons",
      actorId,
      entityType: "LESSON",
      entityId: lesson.id,
      idempotencyKey: `lesson-deleted:${lesson.id}`,
    });
    await tx.lesson.delete({ where: { id } });
    return userIds;
  });
  publishNotificationChanges(userIds, "new");
  return { id };
}
