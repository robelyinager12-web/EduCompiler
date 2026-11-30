import { io } from "socket.io-client";
import type { ApiResponse } from "../types/auth.types";
import type {
  NotificationBroadcast,
  NotificationFilter,
  NotificationItem,
  NotificationList,
} from "../types/notification.types";
import { TOKEN_KEY } from "../utils/constants";
import { api } from "./api";

export async function fetchNotifications(
  query: { page?: number; limit?: number; filter?: NotificationFilter } = {},
): Promise<NotificationList> {
  const res = await api.get<ApiResponse<NotificationList>>("/notifications", {
    params: { page: 1, limit: 20, filter: "all", ...query },
  });
  return res.data.data;
}

export async function fetchUnreadNotificationCount(): Promise<number> {
  const res = await api.get<ApiResponse<{ unreadCount: number }>>("/notifications/unread-count");
  return res.data.data.unreadCount;
}

export async function markNotificationRead(id: string): Promise<NotificationItem> {
  const res = await api.patch<ApiResponse<NotificationItem>>(`/notifications/${encodeURIComponent(id)}/read`);
  return res.data.data;
}

export async function markAllNotificationsRead(): Promise<number> {
  const res = await api.patch<ApiResponse<{ updatedCount: number }>>("/notifications/read-all");
  return res.data.data.updatedCount;
}

export async function deleteNotification(id: string): Promise<void> {
  await api.delete(`/notifications/${encodeURIComponent(id)}`);
}

export async function deleteAllNotifications(): Promise<number> {
  const res = await api.delete<ApiResponse<{ deletedCount: number }>>("/notifications");
  return res.data.data.deletedCount;
}

export async function createNotificationBroadcast(input: NotificationBroadcast): Promise<number> {
  const res = await api.post<ApiResponse<{ sentCount: number }>>("/admin/notifications", input);
  return res.data.data.sentCount;
}

export function connectNotificationSocket() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;

  const apiUrl = new URL(import.meta.env.VITE_API_URL ?? "http://localhost:5000/api", window.location.origin);
  apiUrl.pathname = apiUrl.pathname.replace(/\/api\/?$/, "") || "/";
  return io(apiUrl.toString().replace(/\/$/, ""), {
    auth: { token },
    reconnection: true,
    reconnectionDelay: 1000,
    timeout: 10000,
  });
}
