import { prisma } from "../config/prisma";
import { publishNotificationChanges } from "../realtime/notificationSocket";
import { ApiError } from "../utils/ApiError";
import { retryDatabaseOperation } from "../utils/databaseRetry";
import { isPrismaCode } from "../utils/prismaErrors";
import { createRoleNotificationsInTransaction } from "./notification.service";

export async function getProgress(userId: string) {
  const [programs, compilations, completed, totalLessons, passed, totalExercises] =
    await retryDatabaseOperation(() =>
      Promise.all([
        prisma.program.count({ where: { userId } }),
        prisma.compilationRun.count({ where: { userId } }),
        prisma.lessonProgress.findMany({ where: { userId }, select: { lessonId: true } }),
        prisma.lesson.count(),
        prisma.exerciseSubmission.findMany({
          where: { userId, result: { path: ["passed"], equals: true } },
          select: { exerciseId: true },
          distinct: ["exerciseId"],
        }),
        prisma.exercise.count(),
      ]),
    );

  return {
    programs,
    compilations,
    completedLessonIds: completed.map((c) => c.lessonId),
    totalLessons,
    completedExerciseIds: passed.map((p) => p.exerciseId),
    totalExercises,
  };
}

// Safe to call twice: the unique (userId, lessonId) pair makes it idempotent.
export async function completeLesson(userId: string, lessonId: string) {
  let adminIds: string[];
  try {
    adminIds = await prisma.$transaction(async (tx) => {
      const lesson = await tx.lesson.findUnique({
        where: { id: lessonId },
        select: { id: true, title: true },
      });
      if (!lesson) throw new ApiError(404, "Lesson not found.");

      await tx.lessonProgress.create({ data: { userId, lessonId } });
      return createRoleNotificationsInTransaction(tx, ["ADMIN"], {
        title: "Learner completed a lesson",
        message: `A learner completed "${lesson.title}".`,
        category: "LESSON",
        href: "/admin",
        actorId: userId,
        entityType: "LESSON",
        entityId: lesson.id,
        idempotencyKey: `lesson-completed:${userId}:${lessonId}`,
      });
    });
  } catch (error) {
    if (!isPrismaCode(error, "P2002")) throw error;
    adminIds = [];
  }
  publishNotificationChanges(adminIds, "new");
  return { lessonId, completed: true };
}

export async function uncompleteLesson(userId: string, lessonId: string) {
  await prisma.lessonProgress.deleteMany({ where: { userId, lessonId } });
  return { lessonId, completed: false };
}
