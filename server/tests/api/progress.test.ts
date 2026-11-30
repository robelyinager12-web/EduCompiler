import { Prisma } from "@prisma/client";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn(), findMany: vi.fn() },
  program: { count: vi.fn() },
  compilationRun: { count: vi.fn() },
  lesson: { count: vi.fn(), findUnique: vi.fn() },
  lessonProgress: { findMany: vi.fn(), create: vi.fn(), deleteMany: vi.fn() },
  exercise: { count: vi.fn() },
  exerciseSubmission: { findMany: vi.fn() },
  notification: { createMany: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("../../src/config/prisma", () => ({ prisma: db }));

import app from "../../src/app";
import { signToken } from "../../src/utils/jwt";

function asUser() {
  db.user.findUnique.mockResolvedValue({
    id: "u1",
    name: "Abel",
    email: "abel@example.com",
    role: "STUDENT",
  });
  return { Authorization: `Bearer ${signToken("u1")}` };
}

beforeEach(() => {
  vi.resetAllMocks();
  db.user.findMany.mockResolvedValue([]);
  db.notification.createMany.mockResolvedValue({ count: 0 });
  db.$transaction.mockImplementation((callback) => callback(db));
});

describe("progress", () => {
  it("requires login", async () => {
    const res = await request(app).get("/api/progress");
    expect(res.status).toBe(401);
  });

  it("returns the caller's counts, completed lessons and passed exercises", async () => {
    const headers = asUser();
    db.program.count.mockResolvedValue(3);
    db.compilationRun.count.mockResolvedValue(12);
    db.lessonProgress.findMany.mockResolvedValue([{ lessonId: "l1" }]);
    db.lesson.count.mockResolvedValue(4);
    db.exerciseSubmission.findMany.mockResolvedValue([{ exerciseId: "e1" }]);
    db.exercise.count.mockResolvedValue(10);

    const res = await request(app).get("/api/progress").set(headers);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({
      programs: 3,
      compilations: 12,
      completedLessonIds: ["l1"],
      totalLessons: 4,
      completedExerciseIds: ["e1"],
      totalExercises: 10,
    });
    expect(db.program.count.mock.calls[0][0].where).toEqual({ userId: "u1" });
    expect(db.exerciseSubmission.findMany.mock.calls[0][0].where).toEqual({
      userId: "u1",
      result: { path: ["passed"], equals: true },
    });
  });

  it("marks a lesson complete for the caller", async () => {
    const headers = asUser();
    db.lesson.findUnique.mockResolvedValue({ id: "l1" });
    db.lessonProgress.create.mockResolvedValue({});
    const res = await request(app).post("/api/progress/lessons/l1").set(headers);
    expect(res.status).toBe(200);
    expect(db.lessonProgress.create.mock.calls[0][0].data).toEqual({
      userId: "u1",
      lessonId: "l1",
    });
  });

  it("returns 404 when completing an unknown lesson", async () => {
    const headers = asUser();
    db.lesson.findUnique.mockResolvedValue(null);
    const res = await request(app).post("/api/progress/lessons/nope").set(headers);
    expect(res.status).toBe(404);
    expect(db.lessonProgress.create).not.toHaveBeenCalled();
  });

  it("notifies administrators once when a learner completes a lesson", async () => {
    const headers = asUser();
    db.lesson.findUnique.mockResolvedValue({ id: "l1", title: "Variables" });
    db.lessonProgress.create.mockResolvedValue({});
    db.user.findMany.mockResolvedValue([{ id: "admin1" }]);
    db.notification.createMany.mockResolvedValue({ count: 1 });

    const res = await request(app).post("/api/progress/lessons/l1").set(headers);

    expect(res.status).toBe(200);
    expect(db.notification.createMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: [
          expect.objectContaining({
            userId: "admin1",
            title: "Learner completed a lesson",
            message: 'A learner completed "Variables".',
            category: "LESSON",
            idempotencyKey: "lesson-completed:u1:l1",
          }),
        ],
        skipDuplicates: true,
      }),
    );
  });

  it("does not create another completion notification for an already completed lesson", async () => {
    db.lesson.findUnique.mockResolvedValue({ id: "l1", title: "Variables" });
    db.lessonProgress.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("duplicate", {
        code: "P2002",
        clientVersion: "test",
      }),
    );

    const response = await request(app).post("/api/progress/lessons/l1").set(asUser());

    expect(response.status).toBe(200);
    expect(db.notification.createMany).not.toHaveBeenCalled();
  });

  it("removes only the caller's completion", async () => {
    const headers = asUser();
    db.lessonProgress.deleteMany.mockResolvedValue({ count: 1 });
    const res = await request(app).delete("/api/progress/lessons/l1").set(headers);
    expect(res.status).toBe(200);
    expect(db.lessonProgress.deleteMany.mock.calls[0][0].where).toEqual({
      userId: "u1",
      lessonId: "l1",
    });
  });
});
