import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn(), findMany: vi.fn() },
  notification: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    count: vi.fn(),
    updateMany: vi.fn(),
    deleteMany: vi.fn(),
    createMany: vi.fn(),
  },
  $transaction: vi.fn(),
}));
vi.mock("../../src/config/prisma", () => ({ prisma: db }));

import app from "../../src/app";
import { signToken } from "../../src/utils/jwt";

const headerFor = (id = "student-1") => ({
  Authorization: `Bearer ${signToken(id)}`,
});

function asRole(role: "STUDENT" | "TEACHER" | "ADMIN", id = "student-1") {
  db.user.findUnique.mockResolvedValue({ id, name: "Test User", email: "test@example.com", role });
  return headerFor(id);
}

beforeEach(() => {
  vi.resetAllMocks();
  db.$transaction.mockImplementation((callback) => callback(db));
  db.user.findMany.mockResolvedValue([]);
  db.notification.createMany.mockResolvedValue({ count: 0 });
});

describe("notification ownership", () => {
  it("requires authentication to list notifications", async () => {
    const response = await request(app).get("/api/notifications");
    expect(response.status).toBe(401);
    expect(db.notification.findMany).not.toHaveBeenCalled();
  });

  it("lists only the authenticated user's notifications", async () => {
    db.notification.findMany.mockResolvedValue([{ id: "n1", userId: "student-1" }]);
    db.notification.count.mockResolvedValue(1);

    const response = await request(app).get("/api/notifications").set(asRole("STUDENT"));

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      notifications: [{ id: "n1", userId: "student-1" }],
      unreadCount: 1,
      total: 1,
      page: 1,
      limit: 20,
      hasMore: false,
    });
    expect(db.notification.findMany.mock.calls[0][0].where).toEqual({ userId: "student-1" });
    expect(db.notification.findMany.mock.calls[0][0]).toMatchObject({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: 0,
      take: 20,
    });
    expect(db.notification.count.mock.calls.map(([arg]) => arg.where)).toContainEqual({
      userId: "student-1",
      readAt: null,
    });
  });

  it("filters and paginates only the authenticated user's notifications", async () => {
    db.notification.findMany.mockResolvedValue([]);
    db.notification.count.mockResolvedValue(0);

    const response = await request(app)
      .get("/api/notifications?page=2&limit=10&filter=unread")
      .set(asRole("STUDENT"));

    expect(response.status).toBe(200);
    expect(db.notification.findMany.mock.calls[0][0]).toMatchObject({
      where: { userId: "student-1", readAt: null },
      skip: 10,
      take: 10,
    });
  });

  it("returns an unread count for the authenticated user", async () => {
    db.notification.count.mockResolvedValue(4);
    const response = await request(app)
      .get("/api/notifications/unread-count")
      .set(asRole("STUDENT"));

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({ unreadCount: 4 });
    expect(db.notification.count).toHaveBeenCalledWith({
      where: { userId: "student-1", readAt: null },
    });
  });

  it("does not allow reading another user's notification", async () => {
    db.notification.updateMany.mockResolvedValue({ count: 0 });
    db.notification.findFirst.mockResolvedValue(null);

    const response = await request(app)
      .patch("/api/notifications/private-id/read")
      .set(asRole("STUDENT"));

    expect(response.status).toBe(404);
    expect(db.notification.updateMany.mock.calls[0][0].where).toMatchObject({
      id: "private-id",
      userId: "student-1",
    });
  });

  it("marks the authenticated user's notification as read", async () => {
    const notification = {
      id: "n1",
      userId: "student-1",
      title: "Update",
      readAt: new Date().toISOString(),
    };
    db.notification.updateMany.mockResolvedValue({ count: 1 });
    db.notification.findFirst.mockResolvedValue(notification);

    const response = await request(app)
      .patch("/api/notifications/n1/read")
      .set(asRole("STUDENT"));

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ id: "n1", userId: "student-1" });
    expect(db.notification.updateMany.mock.calls[0][0].where).toEqual({
      id: "n1",
      userId: "student-1",
      readAt: null,
    });
  });

  it("does not allow deleting another user's notification", async () => {
    db.notification.deleteMany.mockResolvedValue({ count: 0 });

    const response = await request(app)
      .delete("/api/notifications/private-id")
      .set(asRole("STUDENT"));

    expect(response.status).toBe(404);
    expect(db.notification.deleteMany.mock.calls[0][0].where).toEqual({
      id: "private-id",
      userId: "student-1",
    });
  });

  it("deletes the authenticated user's notification", async () => {
    db.notification.deleteMany.mockResolvedValue({ count: 1 });

    const response = await request(app)
      .delete("/api/notifications/n1")
      .set(asRole("STUDENT"));

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({ id: "n1" });
    expect(db.notification.deleteMany.mock.calls[0][0].where).toEqual({
      id: "n1",
      userId: "student-1",
    });
  });

  it("deletes all and only the authenticated user's notifications", async () => {
    db.notification.deleteMany.mockResolvedValue({ count: 2 });
    const response = await request(app)
      .delete("/api/notifications")
      .set(asRole("STUDENT"));

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({ deletedCount: 2 });
    expect(db.notification.deleteMany).toHaveBeenCalledWith({
      where: { userId: "student-1" },
    });
  });

  it("marks all notifications read only for the authenticated user", async () => {
    db.notification.updateMany.mockResolvedValue({ count: 3 });

    const response = await request(app)
      .patch("/api/notifications/read-all")
      .set(asRole("TEACHER", "teacher-1"));

    expect(response.status).toBe(200);
    expect(response.body.data.updatedCount).toBe(3);
    expect(db.notification.updateMany.mock.calls[0][0].where).toEqual({
      userId: "teacher-1",
      readAt: null,
    });
  });
});

describe("admin notification broadcasts", () => {
  const body = {
    title: "Course announcement",
    message: "New course material is available.",
    category: "ANNOUNCEMENT",
    audience: "TEACHER",
    href: "/app/lessons",
  };

  it("restricts broadcasts to admins", async () => {
    const response = await request(app)
      .post("/api/admin/notifications")
      .set(asRole("TEACHER"))
      .send(body);

    expect(response.status).toBe(403);
    expect(db.user.findMany).not.toHaveBeenCalled();
  });

  it("creates a validated role-targeted broadcast", async () => {
    db.user.findMany.mockResolvedValue([{ id: "teacher-1" }, { id: "teacher-2" }]);
    db.notification.createMany.mockResolvedValue({ count: 2 });

    const response = await request(app)
      .post("/api/admin/notifications")
      .set(asRole("ADMIN", "admin-1"))
      .send(body);

    expect(response.status).toBe(201);
    expect(response.body.data.sentCount).toBe(2);
    expect(db.user.findMany.mock.calls[0][0].where).toEqual({ role: "TEACHER" });
    expect(db.notification.createMany.mock.calls[0][0].data).toHaveLength(2);
    expect(db.notification.createMany.mock.calls[0][0].skipDuplicates).toBe(true);
  });

  it("rejects external links", async () => {
    const response = await request(app)
      .post("/api/admin/notifications")
      .set(asRole("ADMIN", "admin-1"))
      .send({ ...body, href: "https://example.com" });

    expect(response.status).toBe(400);
    expect(db.notification.createMany).not.toHaveBeenCalled();
  });
});
