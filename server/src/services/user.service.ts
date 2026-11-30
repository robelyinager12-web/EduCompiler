import { randomUUID } from "node:crypto";
import { prisma } from "../config/prisma";
import { publishNotificationChanges } from "../realtime/notificationSocket";
import type { Prisma, Role } from "@prisma/client";
import { ApiError } from "../utils/ApiError";
import type { Paging } from "../utils/paging";
import { createNotificationInTransaction } from "./notification.service";

type LearnerRole = Extract<Role, "STUDENT" | "TEACHER">;

export async function listStudents({ page, limit, skip }: Paging) {
  const where = { role: "STUDENT" as const };
  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        _count: { select: { programs: true, runs: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);
  return { items, page, limit, total };
}

export async function listManagedUsers({ page, limit, skip }: Paging) {
  const where: Prisma.UserWhereInput = { role: { in: ["STUDENT", "TEACHER"] } };
  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { programs: true, runs: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);
  return { items, page, limit, total };
}

export async function updateLearnerRole(id: string, role: LearnerRole, actorId?: string) {
  const eventId = randomUUID();
  const { user, changed } = await prisma.$transaction(async (tx) => {
    const existing = await tx.user.findUnique({ where: { id }, select: { id: true, role: true } });
    if (!existing) throw new ApiError(404, "User not found.");
    if (existing.role === "ADMIN") {
      throw new ApiError(403, "Administrator roles cannot be changed here.");
    }

    if (existing.role === role) return { user: existing, changed: false };

    const updated = await tx.user.update({
      where: { id },
      data: { role },
      select: { id: true, role: true },
    });
    await createNotificationInTransaction(tx, id, {
      title: "Your account role changed",
      message: `Your account now has ${role === "TEACHER" ? "teacher" : "student"} access.`,
      category: "USER",
      actorId,
      entityType: "USER",
      entityId: id,
      idempotencyKey: `role-updated:${id}:${eventId}`,
    });
    return { user: updated, changed: true };
  });
  if (changed) publishNotificationChanges([id], "new");
  return user;
}

export async function deleteManagedUser(id: string) {
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!user) throw new ApiError(404, "User not found.");
  if (user.role === "ADMIN") throw new ApiError(403, "Administrator accounts cannot be deleted here.");
  await prisma.user.delete({ where: { id } });
  return { id };
}

// Deleting a student also deletes their programs, runs and submissions (cascade).
export async function deleteStudent(id: string) {
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!user) throw new ApiError(404, "Student not found.");
  if (user.role !== "STUDENT") {
    throw new ApiError(403, "Administrator accounts cannot be deleted here.");
  }
  await prisma.user.delete({ where: { id } });
  return { id };
}
