import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthContext, type AuthContextValue } from "../../context/auth-context";
import {
  connectNotificationSocket,
  deleteNotification,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../services/notificationService";
import type { NotificationItem } from "../../types/notification.types";
import NotificationCenter from "./NotificationCenter";

vi.mock("../../services/notificationService", () => ({
  connectNotificationSocket: vi.fn(),
  deleteNotification: vi.fn(),
  fetchNotifications: vi.fn(),
  markAllNotificationsRead: vi.fn(),
  markNotificationRead: vi.fn(),
}));

const unreadNotification: NotificationItem = {
  id: "n1",
  title: "New lesson available",
  message: "A new lesson has been added.",
  category: "COURSE_UPDATE",
  href: "/app/lessons/l1",
  readAt: null,
  createdAt: new Date().toISOString(),
};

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
  vi.mocked(fetchNotifications).mockResolvedValue({
    notifications: [unreadNotification],
    unreadCount: 1,
  });
  vi.mocked(markNotificationRead).mockResolvedValue({
    ...unreadNotification,
    readAt: new Date().toISOString(),
  });
  vi.mocked(markAllNotificationsRead).mockResolvedValue(1);
  vi.mocked(deleteNotification).mockResolvedValue();
});

describe("NotificationCenter", () => {
  it("loads notifications, marks one read, and deletes it", async () => {
    renderNotificationCenter();

    const bell = await screen.findByRole("button", { name: "Notifications, 1 unread" });
    fireEvent.click(bell);
    expect(await screen.findByRole("dialog", { name: "Notifications" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Mark New lesson available as read" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument());
    expect(markNotificationRead).toHaveBeenCalledWith("n1");

    fireEvent.click(screen.getByRole("button", { name: "Delete New lesson available" }));
    await waitFor(() => expect(screen.queryByText("New lesson available")).not.toBeInTheDocument());
    expect(deleteNotification).toHaveBeenCalledWith("n1");
  });

  it("marks all loaded notifications read", async () => {
    vi.mocked(fetchNotifications).mockResolvedValue({
      notifications: [unreadNotification, { ...unreadNotification, id: "n2", title: "Another update" }],
      unreadCount: 2,
    });
    vi.mocked(markAllNotificationsRead).mockResolvedValue(2);
    renderNotificationCenter();

    fireEvent.click(await screen.findByRole("button", { name: "Notifications, 2 unread" }));
    fireEvent.click(await screen.findByRole("button", { name: "Mark all notifications as read" }));

    await waitFor(() => expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument());
    expect(markAllNotificationsRead).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: "Mark New lesson available as read" })).not.toBeInTheDocument();
  });

  it("refreshes the private notification list on a socket update", async () => {
    const listeners: Record<string, () => void> = {};
    const socket = {
      on: vi.fn((event: string, handler: () => void) => {
        listeners[event] = handler;
        return socket;
      }),
      disconnect: vi.fn(),
    };
    vi.mocked(connectNotificationSocket).mockReturnValue(
      socket as unknown as ReturnType<typeof connectNotificationSocket>,
    );
    vi.mocked(fetchNotifications)
      .mockResolvedValueOnce({ notifications: [unreadNotification], unreadCount: 1 })
      .mockResolvedValueOnce({
        notifications: [{ ...unreadNotification, id: "n2", title: "Live update" }],
        unreadCount: 1,
      });
    renderNotificationCenter();

    await screen.findByRole("button", { name: "Notifications, 1 unread" });
    fireEvent.click(screen.getByRole("button", { name: "Notifications, 1 unread" }));
    await screen.findByRole("dialog", { name: "Notifications" });
    listeners["notifications:changed"]();

    expect(await screen.findByText("Live update")).toBeInTheDocument();
    expect(fetchNotifications).toHaveBeenCalledTimes(2);
  });

  it("shows loading failures and offers a retry", async () => {
    vi.mocked(fetchNotifications)
      .mockRejectedValueOnce(new Error("network error"))
      .mockResolvedValueOnce({ notifications: [], unreadCount: 0 });
    renderNotificationCenter();

    fireEvent.click(await screen.findByRole("button", { name: "Notifications" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Refresh notifications" }));
    expect(await screen.findByText("No notifications yet")).toBeInTheDocument();
  });
});
