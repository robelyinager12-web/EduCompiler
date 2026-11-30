import type { Role } from "./auth.types";

export type NotificationCategory =
  | "SYSTEM"
  | "ANNOUNCEMENT"
  | "ACTIVITY"
  | "COURSE_UPDATE"
  | "IMPORTANT"
  | "LESSON"
  | "EXERCISE"
  | "SUBMISSION"
  | "USER"
  | "SECURITY";

export type NotificationFilter = "all" | "unread" | "read";

export interface NotificationItem {
  id: string;
  actorId: string | null;
  entityType: string | null;
  entityId: string | null;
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
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface NotificationQuery {
  page?: number;
  limit?: number;
  filter?: NotificationFilter;
}

export type NotificationAudience = "ALL" | Role;

export interface NotificationBroadcast {
  title: string;
  message: string;
  category: "ANNOUNCEMENT" | "IMPORTANT";
  audience: NotificationAudience;
  href?: string;
}
