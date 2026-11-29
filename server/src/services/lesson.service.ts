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

export function createLesson(data: LessonInput) {
  return prisma.$transaction(async (tx) => {
    const lesson = await tx.lesson.create({ data });
    const userIds = await createRoleNotificationsInTransaction(tx, ["STUDENT", "TEACHER"], {
      title: "New course lesson",
      message: `Lesson "${lesson.title}" is now available.`,
      category: "COURSE_UPDATE",
      href: `/app/lessons/${lesson.id}`,
    });
    return { lesson, userIds };
  }).then(({ lesson, userIds }) => {
    publishNotificationChanges(userIds);
    return lesson;
  });
}

export async function updateLesson(id: string, data: LessonInput) {
  try {
    const { lesson, userIds } = await prisma.$transaction(async (tx) => {
      const lesson = await tx.lesson.update({ where: { id }, data });
      const userIds = await createRoleNotificationsInTransaction(tx, ["STUDENT", "TEACHER"], {
        title: "Course lesson updated",
        message: `Lesson "${lesson.title}" has new content.`,
        category: "COURSE_UPDATE",
        href: `/app/lessons/${lesson.id}`,
      });
      return { lesson, userIds };
    });
    publishNotificationChanges(userIds);
    return lesson;
  } catch (error) {
    if (isPrismaCode(error, "P2025")) throw new ApiError(404, "Lesson not found.");
    throw error;
  }
}

export async function deleteLesson(id: string) {
  try {
    await prisma.lesson.delete({ where: { id } });
    return { id };
  } catch (error) {
    if (isPrismaCode(error, "P2025")) throw new ApiError(404, "Lesson not found.");
    throw error;
  }
}
