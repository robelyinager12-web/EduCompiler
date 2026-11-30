import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthContext, type AuthContextValue } from "../../context/auth-context";
import {
  connectNotificationSocket,
  deleteAllNotifications,
  deleteNotification,
  fetchNotifications,
  fetchUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../services/notificationService";
import type { NotificationItem } from "../../types/notification.types";
import NotificationCenter from "./NotificationCenter";

vi.mock("../../services/notificationService", () => ({
  connectNotificationSocket: vi.fn(),
  deleteAllNotifications: vi.fn(),
  deleteNotification: vi.fn(),
  fetchNotifications: vi.fn(),
  fetchUnreadNotificationCount: vi.fn(),
  markAllNotificationsRead: vi.fn(),
  markNotificationRead: vi.fn(),
}));

const unreadNotification: NotificationItem = {
  id: "n1",
  actorId: null,
  entityType: "LESSON",
  entityId: "l1",
  title: "New lesson available",
  message: "A new lesson has been added.",
  category: "COURSE_UPDATE",
  href: "/app/lessons/l1",
  readAt: null,
  createdAt: new Date().toISOString(),
};

function notificationList(
  notifications: NotificationItem[],
  unreadCount: number,
  total = notifications.length,
  page = 1,
) {
  return {
    notifications,
    unreadCount,
    total,
    page,
    limit: 20,
    hasMore: page * 20 < total,
  };
}

const authValue: AuthContextValue = {
  user: { id: "u1", name: "Student", email: "student@example.com", role: "STUDENT" },
  status: "authenticated",
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
};

function renderNotificationCenter() {
  return render(
    <MemoryRouter>
      <AuthContext.Provider value={authValue}>
        <NotificationCenter />
      </AuthContext.Provider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(connectNotificationSocket).mockReturnValue(null);
  vi.mocked(fetchNotifications).mockResolvedValue(notificationList([unreadNotification], 1));
  vi.mocked(fetchUnreadNotificationCount).mockResolvedValue(1);
  vi.mocked(markNotificationRead).mockResolvedValue({
    ...unreadNotification,
    readAt: new Date().toISOString(),
  });
  vi.mocked(markAllNotificationsRead).mockResolvedValue(1);
  vi.mocked(deleteNotification).mockResolvedValue();
  vi.mocked(deleteAllNotifications).mockResolvedValue(0);
});

describe("NotificationCenter", () => {
  it("loads notifications, marks one read, and deletes it", async () => {
    renderNotificationCenter();

    const bell = await screen.findByRole("button", { name: "Notifications, 1 unread" });
    fireEvent.click(bell);
    expect(await screen.findByRole("dialog", { name: "Notifications" })).toBeInTheDocument();
    expect(markAllNotificationsRead).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Mark New lesson available as read" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument());
    expect(markNotificationRead).toHaveBeenCalledWith("n1");

    fireEvent.click(screen.getByRole("button", { name: "Delete New lesson available" }));
    await waitFor(() => expect(screen.queryByText("New lesson available")).not.toBeInTheDocument());
    expect(deleteNotification).toHaveBeenCalledWith("n1");
  });

  it("marks all loaded notifications read", async () => {
    vi.mocked(fetchNotifications).mockResolvedValue(
      notificationList(
        [unreadNotification, { ...unreadNotification, id: "n2", title: "Another update" }],
        2,
      ),
    );
    vi.mocked(markAllNotificationsRead).mockResolvedValue(2);
    renderNotificationCenter();

    fireEvent.click(await screen.findByRole("button", { name: "Notifications, 2 unread" }));
    fireEvent.click(await screen.findByRole("button", { name: "Mark all notifications as read" }));

    await waitFor(() => expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument());
    expect(markAllNotificationsRead).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: "Mark New lesson available as read" })).not.toBeInTheDocument();
  });

  it("refreshes the private notification list on a socket update", async () => {
    const listeners: Record<string, (event?: { type?: string }) => void> = {};
    const socket = {
      on: vi.fn((event: string, handler: (event?: { type?: string }) => void) => {
        listeners[event] = handler;
        return socket;
      }),
      disconnect: vi.fn(),
    };
    vi.mocked(connectNotificationSocket).mockReturnValue(
      socket as unknown as ReturnType<typeof connectNotificationSocket>,
    );
    vi.mocked(fetchNotifications)
      .mockResolvedValueOnce(notificationList([unreadNotification], 1))
      .mockResolvedValueOnce(
        notificationList([{ ...unreadNotification, id: "n2", title: "Live update" }], 2),
      );
    vi.mocked(fetchUnreadNotificationCount).mockResolvedValue(2);
    renderNotificationCenter();

    await screen.findByRole("button", { name: "Notifications, 1 unread" });
    fireEvent.click(screen.getByRole("button", { name: "Notifications, 1 unread" }));
    await screen.findByRole("dialog", { name: "Notifications" });
    listeners["notifications:changed"]({ type: "new" });

    expect(await screen.findByText("Live update")).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Notifications, 2 unread" })).toBeInTheDocument();
    expect(fetchNotifications).toHaveBeenCalledTimes(2);
  });

  it("caps the unread badge display at 99+", async () => {
    vi.mocked(fetchNotifications).mockResolvedValue(
      notificationList([unreadNotification], 125, 125),
    );
    renderNotificationCenter();

    expect(await screen.findByRole("button", { name: "Notifications, 125 unread" })).toBeInTheDocument();
    expect(screen.getByText("99+")).toBeInTheDocument();
  });

  it("shows loading failures and offers a retry", async () => {
    vi.mocked(fetchNotifications)
      .mockRejectedValueOnce(new Error("network error"))
      .mockResolvedValueOnce(notificationList([], 0));
    renderNotificationCenter();

    fireEvent.click(await screen.findByRole("button", { name: "Notifications" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Refresh notifications" }));
    expect(await screen.findByText("No notifications yet")).toBeInTheDocument();
  });

  it("filters notifications and fetches additional pages", async () => {
    vi.mocked(fetchNotifications)
      .mockResolvedValueOnce(notificationList([unreadNotification], 1, 21))
      .mockResolvedValueOnce(notificationList([], 1, 21))
      .mockResolvedValueOnce(
        notificationList([{ ...unreadNotification, id: "n2", title: "Older update" }], 1, 21, 2),
      );
    renderNotificationCenter();

    fireEvent.click(await screen.findByRole("button", { name: "Notifications, 1 unread" }));
    fireEvent.click(screen.getByRole("button", { name: "Unread" }));
    expect(await screen.findByText("No unread notifications")).toBeInTheDocument();
    expect(fetchNotifications).toHaveBeenNthCalledWith(2, {
      page: 1,
      limit: 20,
      filter: "unread",
    });

    fireEvent.click(screen.getByRole("button", { name: "Load more notifications" }));
    expect(await screen.findByText("Older update")).toBeInTheDocument();
    expect(fetchNotifications).toHaveBeenNthCalledWith(3, {
      page: 2,
      limit: 20,
      filter: "unread",
    });
  });

  it("deletes all notifications after confirmation", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.mocked(deleteAllNotifications).mockResolvedValue(1);
    renderNotificationCenter();

    fireEvent.click(await screen.findByRole("button", { name: "Notifications, 1 unread" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete all notifications" }));

    await waitFor(() => expect(deleteAllNotifications).toHaveBeenCalledOnce());
    expect(await screen.findByText("No notifications yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument();
  });
});
