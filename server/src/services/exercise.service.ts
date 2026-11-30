import { prisma } from "../config/prisma";
import { publishNotificationChanges } from "../realtime/notificationSocket";
import { ApiError } from "../utils/ApiError";
import { toJson } from "../utils/json";
import { isPrismaCode } from "../utils/prismaErrors";
import type { ExerciseInput } from "../validators/exercise.validator";
import { runCompiler } from "./compiler.service";
import { checkSubmission } from "./exerciseChecker";
import {
  createNotificationInTransaction,
  createRoleNotificationsInTransaction,
} from "./notification.service";

// "expectedConcept" is the answer key. Student-facing queries never select it.
const publicFields = {
  id: true,
  title: true,
  description: true,
  difficulty: true,
  createdAt: true,
} as const;

export function listExercises() {
  return prisma.exercise.findMany({ select: publicFields, orderBy: { createdAt: "asc" } });
}

export async function getExercise(id: string) {
  const exercise = await prisma.exercise.findUnique({
    where: { id },
    select: { ...publicFields, instructions: true, starterCode: true, updatedAt: true },
  });
  if (!exercise) throw new ApiError(404, "Exercise not found.");
  return exercise;
}

// The answer key is read here, used for checking, and never returned.
export async function submitExercise(userId: string, exerciseId: string, sourceCode: string) {
  const exercise = await prisma.exercise.findUnique({
    where: { id: exerciseId },
    select: { id: true, title: true, starterCode: true, expectedConcept: true },
  });
  if (!exercise) throw new ApiError(404, "Exercise not found.");

  const compiled = runCompiler(sourceCode, "full");
  const check = checkSubmission(
    exercise.expectedConcept,
    sourceCode,
    exercise.starterCode,
    compiled,
  );

  const result = {
    status: compiled.status,
    failedPhase: compiled.failedPhase,
    errorCount: compiled.errors.length,
    warningCount: compiled.warnings.length,
    errors: compiled.errors.slice(0, 20).map((e) => ({
      phase: e.phase,
      message: e.message,
      line: e.line,
      column: e.column,
    })),
    conceptChecked: check !== null,
    passed: check ? check.passed : null,
    feedback: check ? check.feedback : "Submitted. This exercise has no automatic check.",
  };

  const saved = await prisma.$transaction(async (tx) => {
    const submission = await tx.exerciseSubmission.create({
      data: { userId, exerciseId, sourceCode, result: toJson(result) },
      select: { id: true, exerciseId: true, result: true, submittedAt: true },
    });
    const passed = check?.passed === true;
    if (passed) {
      await createNotificationInTransaction(tx, userId, {
        title: "Exercise completed",
        message: `You completed "${exercise.title}" successfully.`,
        category: "EXERCISE",
        href: `/app/exercises/${exerciseId}`,
        actorId: userId,
        entityType: "EXERCISE",
        entityId: exerciseId,
        idempotencyKey: `exercise-completed:${submission.id}`,
      });
    }
    const adminIds = await createRoleNotificationsInTransaction(tx, ["ADMIN"], {
      title: passed ? "Exercise completed" : "Exercise submission received",
      message: passed
        ? `A learner completed "${exercise.title}" successfully.`
        : `A learner submitted a solution for "${exercise.title}".`,
      category: "SUBMISSION",
      href: "/admin/exercises",
      actorId: userId,
      entityType: "SUBMISSION",
      entityId: submission.id,
      idempotencyKey: `exercise-submitted:${submission.id}`,
    });
    return { submission, passed, adminIds };
  });
  publishNotificationChanges(
    saved.passed ? [userId, ...saved.adminIds] : saved.adminIds,
    "new",
  );
  return saved.submission;
}

// ---------- Admin: the answer key is visible here ----------

export function adminListExercises() {
  return prisma.exercise.findMany({ orderBy: { createdAt: "asc" } });
}

export async function adminGetExercise(id: string) {
  const exercise = await prisma.exercise.findUnique({ where: { id } });
  if (!exercise) throw new ApiError(404, "Exercise not found.");
  return exercise;
}

export async function adminCreateExercise(data: ExerciseInput, actorId?: string) {
  const { exercise, userIds } = await prisma.$transaction(async (tx) => {
    const exercise = await tx.exercise.create({ data });
    const userIds = await createRoleNotificationsInTransaction(tx, ["STUDENT", "TEACHER"], {
      title: "New exercise available",
      message: `Exercise "${exercise.title}" is now available.`,
      category: "EXERCISE",
      href: `/app/exercises/${exercise.id}`,
      actorId,
      entityType: "EXERCISE",
      entityId: exercise.id,
      idempotencyKey: `exercise-created:${exercise.id}`,
    });
    return { exercise, userIds };
  });
  publishNotificationChanges(userIds, "new");
  return exercise;
}

export async function adminUpdateExercise(id: string, data: ExerciseInput, actorId?: string) {
  try {
    const { exercise, userIds } = await prisma.$transaction(async (tx) => {
      const exercise = await tx.exercise.update({ where: { id }, data });
      const userIds = await createRoleNotificationsInTransaction(tx, ["STUDENT", "TEACHER"], {
        title: "Exercise updated",
        message: `Exercise "${exercise.title}" has been updated.`,
        category: "EXERCISE",
        href: `/app/exercises/${exercise.id}`,
        actorId,
        entityType: "EXERCISE",
        entityId: exercise.id,
        idempotencyKey: `exercise-updated:${exercise.id}:${exercise.updatedAt.toISOString()}`,
      });
      return { exercise, userIds };
    });
    publishNotificationChanges(userIds, "new");
    return exercise;
  } catch (error) {
    if (isPrismaCode(error, "P2025")) throw new ApiError(404, "Exercise not found.");
    throw error;
  }
}

export async function adminDeleteExercise(id: string, actorId?: string) {
  const userIds = await prisma.$transaction(async (tx) => {
    const exercise = await tx.exercise.findUnique({
      where: { id },
      select: { id: true, title: true },
    });
    if (!exercise) throw new ApiError(404, "Exercise not found.");
    const userIds = await createRoleNotificationsInTransaction(tx, ["STUDENT", "TEACHER"], {
      title: "Exercise removed",
      message: `Exercise "${exercise.title}" is no longer available.`,
      category: "EXERCISE",
      href: "/app/exercises",
      actorId,
      entityType: "EXERCISE",
      entityId: exercise.id,
      idempotencyKey: `exercise-deleted:${exercise.id}`,
    });
    await tx.exercise.delete({ where: { id } });
    return userIds;
  });
  publishNotificationChanges(userIds, "new");
  return { id };
}
