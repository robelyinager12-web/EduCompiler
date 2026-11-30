import { Bell, CheckCheck, RefreshCw, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import type { useNotifications } from "../../hooks/useNotifications";
import type { NotificationItem as NotificationRecord } from "../../types/notification.types";
import NotificationItem from "./NotificationItem";

type NotificationState = ReturnType<typeof useNotifications>;

interface Props {
  state: NotificationState;
  mode?: "dropdown" | "page";
  onClose?: () => void;
}

const filters = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
] as const;

export default function NotificationDropdown({ state, mode = "dropdown", onClose }: Props) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isPage = mode === "page";
  const notificationPage = user?.role === "ADMIN" ? "/admin/inbox" : "/app/notifications";

  async function openNotification(notification: NotificationRecord) {
    if (!notification.readAt && !(await state.markRead(notification))) return;
    onClose?.();
    if (notification.href) navigate(notification.href);
  }

  const emptyMessage =
    state.filter === "unread"
      ? "No unread notifications"
      : state.filter === "read"
        ? "No read notifications"
        : "No notifications yet";

  return (
    <section
      id="notification-panel"
      role={isPage ? undefined : "dialog"}
      aria-label="Notifications"
      className={
        isPage
          ? "flex min-h-[24rem] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
          : "notification-panel absolute right-0 top-full z-50 mt-2 flex max-h-[min(38rem,calc(100vh-5rem))] w-[min(26rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-800"
      }
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-700">
        <div>
          <h2 className="font-semibold">Notifications</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
            {state.unreadCount ? `${state.unreadCount} unread` : "You're all caught up"}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Refresh notifications"
            onClick={state.refresh}
            className="grid min-h-11 min-w-11 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <RefreshCw size={16} aria-hidden="true" />
          </button>
          {state.unreadCount > 0 && (
            <button
              type="button"
              aria-label="Mark all notifications as read"
              disabled={state.markingAll}
              onClick={() => void state.markAllRead()}
              className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-xs font-medium text-indigo-700 hover:bg-indigo-50 disabled:opacity-50 dark:text-indigo-300 dark:hover:bg-indigo-950"
            >
              <CheckCheck size={15} aria-hidden="true" />
              <span>Mark all read</span>
            </button>
          )}
          <button
            type="button"
            aria-label="Delete all notifications"
            disabled={state.deletingAll}
            onClick={() => {
              if (window.confirm("Delete all your notifications? This cannot be undone.")) {
                void state.removeAll();
              }
            }}
            className="grid min-h-11 min-w-11 place-items-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-red-950/40"
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter notifications"
        className="flex gap-2 border-b border-slate-100 px-4 py-2 dark:border-slate-700"
      >
        {filters.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={state.filter === value}
            onClick={() => state.setFilter(value)}
            className={`min-h-9 rounded-full px-3 text-xs font-medium transition ${
              state.filter === value
                ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            {label}
          </button>
        ))}
        <span className="ml-auto self-center text-xs text-slate-500 dark:text-slate-400">
          {state.total} total
        </span>
      </div>

      {state.error && (
        <div
          role="alert"
          className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
        >
          {state.error}
        </div>
      )}

      <div className="min-h-36 flex-1 overflow-y-auto overscroll-contain">
        {state.loading ? (
          <div
            role="status"
            className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-slate-500 dark:text-slate-400"
          >
            <RefreshCw size={16} className="animate-spin" aria-hidden="true" />
            Loading notifications...
          </div>
        ) : state.notifications.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300">
              <Bell size={20} aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-medium">{emptyMessage}</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Important updates and activity will appear here.
            </p>
          </div>
        ) : (
          <ul aria-label="Notification list">
            {state.notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                busy={state.busyId === notification.id}
                onOpen={(item) => void openNotification(item)}
                onMarkRead={(item) => void state.markRead(item)}
                onDelete={(item) => void state.remove(item)}
              />
            ))}
          </ul>
        )}
      </div>

      {state.hasMore && (
        <button
          type="button"
          disabled={state.loadingMore}
          onClick={() => void state.loadMore()}
          className="min-h-11 border-t border-slate-200 px-4 text-sm font-medium text-indigo-700 hover:bg-indigo-50 disabled:opacity-60 dark:border-slate-700 dark:text-indigo-300 dark:hover:bg-indigo-950/40"
        >
          {state.loadingMore ? "Loading..." : "Load more notifications"}
        </button>
      )}
      {!isPage && (
        <Link
          to={notificationPage}
          onClick={onClose}
          className="min-h-11 border-t border-slate-200 px-4 py-3 text-center text-sm font-medium text-indigo-700 hover:bg-indigo-50 dark:border-slate-700 dark:text-indigo-300 dark:hover:bg-indigo-950/40"
        >
          View all notifications
        </Link>
      )}
      <p className="border-t border-slate-200 px-4 py-2 text-center text-[11px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
        {state.live ? "Live updates connected" : "Reconnecting to live updates..."}
      </p>
    </section>
  );
}
