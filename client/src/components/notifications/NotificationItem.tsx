import {
  Activity,
  BookOpen,
  Check,
  CircleAlert,
  Code,
  Megaphone,
  ShieldAlert,
  Trash2,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { NotificationCategory, NotificationItem as NotificationRecord } from "../../types/notification.types";

const categoryDetails: Record<NotificationCategory, { label: string; Icon: LucideIcon; color: string }> = {
  SYSTEM: {
    label: "System",
    Icon: ShieldAlert,
    color: "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200",
  },
  SECURITY: {
    label: "Security",
    Icon: ShieldAlert,
    color: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  },
  ANNOUNCEMENT: {
    label: "Announcement",
    Icon: Megaphone,
    color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  },
  IMPORTANT: {
    label: "Important",
    Icon: CircleAlert,
    color: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  },
  LESSON: {
    label: "Lesson",
    Icon: BookOpen,
    color: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  },
  COURSE_UPDATE: {
    label: "Course update",
    Icon: BookOpen,
    color: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  },
  EXERCISE: {
    label: "Exercise",
    Icon: Code,
    color: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  },
  SUBMISSION: {
    label: "Submission",
    Icon: Check,
    color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  },
  USER: {
    label: "User",
    Icon: UserRound,
    color: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  },
  ACTIVITY: {
    label: "Activity",
    Icon: Activity,
    color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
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

interface Props {
  notification: NotificationRecord;
  busy: boolean;
  onOpen: (notification: NotificationRecord) => void;
  onMarkRead: (notification: NotificationRecord) => void;
  onDelete: (notification: NotificationRecord) => void;
}

export default function NotificationItem({
  notification,
  busy,
  onOpen,
  onMarkRead,
  onDelete,
}: Props) {
  const details = categoryDetails[notification.category];
  const CategoryIcon = details.Icon;
  const read = notification.readAt !== null;

  return (
    <li
      className={`border-b border-slate-100 last:border-b-0 dark:border-slate-700/70 ${
        read ? "" : "bg-indigo-50/60 dark:bg-indigo-950/25"
      }`}
    >
      <div className="flex gap-3 px-4 py-3">
        <span
          className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full ${details.color}`}
          title={details.label}
        >
          <CategoryIcon size={17} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onOpen(notification)}
            className="block w-full text-left focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            <span className="flex items-center gap-1.5">
              <span className="truncate text-sm font-semibold">{notification.title}</span>
              {!read && (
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
            <span
              className="text-[11px] text-slate-500 dark:text-slate-400"
              title={new Date(notification.createdAt).toLocaleString()}
            >
              {details.label} · {relativeTime(notification.createdAt)}
            </span>
            <div className="flex items-center gap-1">
              {!read && (
                <button
                  type="button"
                  aria-label={`Mark ${notification.title} as read`}
                  disabled={busy}
                  onClick={() => onMarkRead(notification)}
                  className="grid min-h-11 min-w-11 place-items-center rounded-md text-slate-500 hover:bg-white hover:text-indigo-700 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <Check size={15} aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                aria-label={`Delete ${notification.title}`}
                disabled={busy}
                onClick={() => onDelete(notification)}
                className="grid min-h-11 min-w-11 place-items-center rounded-md text-slate-500 hover:bg-white hover:text-red-600 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
