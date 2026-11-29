import type { Role } from "./auth.types";

export type NotificationCategory =
  | "SYSTEM"
  | "ANNOUNCEMENT"
  | "ACTIVITY"
  | "COURSE_UPDATE"
  | "IMPORTANT";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  href: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationList {
  notifications: NotificationItem[];
  unreadCount: number;
}

export type NotificationAudience = "ALL" | Role;

export interface NotificationBroadcast {
  title: string;
  message: string;
  category: "ANNOUNCEMENT" | "IMPORTANT";
  audience: NotificationAudience;
  href?: string;
}
