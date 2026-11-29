import {
  Activity,
  Bell,
  BookOpen,
  Check,
  CheckCheck,
  CircleAlert,
  Megaphone,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  connectNotificationSocket,
  deleteNotification,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../services/notificationService";
import { getErrorMessage } from "../../services/api";
import type {
  NotificationCategory,
  NotificationItem,
} from "../../types/notification.types";

const categoryDetails: Record<
  NotificationCategory,
  { label: string; Icon: LucideIcon; color: string }
> = {
  SYSTEM: {
    label: "System alert",
    Icon: ShieldAlert,
    color: "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200",
  },
  ANNOUNCEMENT: {
    label: "Announcement",
    Icon: Megaphone,
    color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  },
  ACTIVITY: {
    label: "Activity",
    Icon: Activity,
    color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  },
  COURSE_UPDATE: {
    label: "Course update",
    Icon: BookOpen,
    color: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  },
  IMPORTANT: {
    label: "Important",
    Icon: CircleAlert,
    color: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  },
};

function relativeTime(value: string): string {
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return "";
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(value).toLocaleDateString();
}

export default function NotificationCenter() {
  const { status, user } = useAuth();
  const userId = user?.id;
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (status !== "authenticated" || !userId) return;

    let active = true;
    const refresh = async () => {
      try {
        const data = await fetchNotifications();
        if (!active) return;
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
        setError(null);
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError));
      } finally {
        if (active) setLoading(false);
      }
    };

    void refresh();

    const socket = connectNotificationSocket();
    socket?.on("notifications:changed", () => void refresh());
    socket?.on("connect", () => {
      setLive(true);
      void refresh();
    });
    socket?.on("disconnect", () => setLive(false));
    socket?.on("connect_error", () => setLive(false));
    const refreshTimer = window.setInterval(() => void refresh(), 60000);

    return () => {
      active = false;
      window.clearInterval(refreshTimer);
      socket?.disconnect();
    };
  }, [reloadKey, status, userId]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function handleMarkRead(notification: NotificationItem): Promise<boolean> {
    if (notification.readAt) return true;
    setBusyId(notification.id);
    setError(null);
    try {
      const updated = await markNotificationRead(notification.id);
      setNotifications((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      setUnreadCount((count) => Math.max(0, count - 1));
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(notification: NotificationItem) {
    setBusyId(notification.id);
    setError(null);
    try {
      await deleteNotification(notification.id);
      setNotifications((current) =>
        current.filter((item) => item.id !== notification.id),
      );
      if (!notification.readAt) setUnreadCount((count) => Math.max(0, count - 1));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarkAllRead() {
    setMarkingAll(true);
    setError(null);
    try {
      await markAllNotificationsRead();
      const readAt = new Date().toISOString();
      setNotifications((current) => current.map((item) => ({ ...item, readAt })));
      setUnreadCount(0);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setMarkingAll(false);
    }
  }

  async function openNotification(notification: NotificationItem) {
    if (!notification.readAt && !(await handleMarkRead(notification))) return;
    setOpen(false);
    if (notification.href) navigate(notification.href);
  }

  if (status !== "authenticated" || !user) return null;

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={
          unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"
        }
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="notification-panel"
        onClick={() => setOpen((value) => !value)}
        className="relative grid h-11 w-11 place-items-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-indigo-300"
      >
        <Bell size={20} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid min-h-5 min-w-5 place-items-center rounded-full border-2 border-white bg-red-600 px-1 text-[10px] font-bold leading-none text-white dark:border-slate-800">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          id="notification-panel"
          role="dialog"
          aria-label="Notifications"
          className="notification-panel absolute right-0 top-full z-50 mt-2 flex max-h-[min(34rem,calc(100vh-5rem))] w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-800"
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
            <div>
              <h2 className="font-semibold">Notifications</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {unreadCount ? `${unreadCount} unread` : "You're all caught up"}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Refresh notifications"
                onClick={() => {
                  setLoading(true);
                  setReloadKey((key) => key + 1);
                }}
                className="grid min-h-11 min-w-11 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <RefreshCw size={16} aria-hidden="true" />
              </button>
              {unreadCount > 0 && (
                <button
                  type="button"
                  aria-label="Mark all notifications as read"
                  disabled={markingAll}
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50 disabled:opacity-50 dark:text-indigo-300 dark:hover:bg-indigo-950"
                >
                  <CheckCheck size={15} aria-hidden="true" />
                  <span className="hidden sm:inline">Mark all read</span>
                  <span className="sm:hidden">All read</span>
                </button>
              )}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <div className="min-h-36 overflow-y-auto overscroll-contain">
            {loading ? (
              <div
                role="status"
                className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-slate-500 dark:text-slate-400"
              >
                <RefreshCw size={16} className="animate-spin" aria-hidden="true" />
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-10 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300">
                  <Bell size={21} aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-medium">No notifications yet</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Important updates and activity will appear here.
                </p>
              </div>
            ) : (
              <ul>
                {notifications.map((notification) => {
                  const details = categoryDetails[notification.category];
                  const CategoryIcon = details.Icon;
                  return (
                    <li
                      key={notification.id}
                      className={`border-b border-slate-100 last:border-b-0 dark:border-slate-700/70 ${
                        notification.readAt ? "" : "bg-indigo-50/60 dark:bg-indigo-950/25"
                      }`}
                    >
                      <div className="flex gap-3 px-4 py-3">
                        <span
                          className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full ${details.color}`}
                        >
                          <CategoryIcon size={17} aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => void openNotification(notification)}
                            className="block w-full text-left focus-visible:outline-2 focus-visible:outline-indigo-600"
                          >
                            <span className="flex items-center gap-1.5">
                              <span className="truncate text-sm font-semibold">
                                {notification.title}
                              </span>
                              {!notification.readAt && (
                                <span
                                  className="h-2 w-2 shrink-0 rounded-full bg-indigo-600"
                                  aria-label="Unread"
                                />
                              )}
                            </span>
                            <span className="mt-1 block text-left text-xs leading-5 text-slate-600 dark:text-slate-300">
                              {notification.message}
                            </span>
                          </button>
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              {details.label} · {relativeTime(notification.createdAt)}
                            </span>
                            <div className="flex items-center gap-1">
                              {!notification.readAt && (
                                <button
                                  type="button"
                                  aria-label={`Mark ${notification.title} as read`}
                                  disabled={busyId === notification.id}
                                  onClick={() => void handleMarkRead(notification)}
                                  className="grid min-h-11 min-w-11 place-items-center rounded-md text-slate-500 hover:bg-white hover:text-indigo-700 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-700"
                                >
                                  <Check size={15} aria-hidden="true" />
                                </button>
                              )}
                              <button
                                type="button"
                                aria-label={`Delete ${notification.title}`}
                                disabled={busyId === notification.id}
                                onClick={() => void handleDelete(notification)}
                                className="rounded-md p-1.5 text-slate-500 hover:bg-white hover:text-red-600 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-700"
                              >
                                <Trash2 size={15} aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <p className="border-t border-slate-200 px-4 py-2 text-center text-[11px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {live ? "Live updates connected" : "Reconnecting to live updates..."}
          </p>
        </section>
      )}
    </div>
  );
}
