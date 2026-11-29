import { useState, type FormEvent } from "react";
import { BellRing } from "lucide-react";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import ErrorMessage from "../../components/common/ErrorMessage";
import { getErrorMessage } from "../../services/api";
import { createNotificationBroadcast } from "../../services/notificationService";
import type {
  NotificationAudience,
  NotificationBroadcast,
} from "../../types/notification.types";

export default function AdminNotificationsPage() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] =
    useState<NotificationBroadcast["category"]>("ANNOUNCEMENT");
  const [audience, setAudience] = useState<NotificationAudience>("ALL");
  const [href, setHref] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentCount, setSentCount] = useState<number | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSentCount(null);
    setSending(true);
    try {
      const count = await createNotificationBroadcast({
        title,
        message,
        category,
        audience,
        ...(href.trim() ? { href: href.trim() } : {}),
      });
      setSentCount(count);
      setTitle("");
      setMessage("");
      setHref("");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto min-w-0 max-w-3xl space-y-5 p-4 sm:p-6">
      <div>
        <h1 className="break-words text-2xl leading-tight font-bold">
          Announcements and important messages
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Send a live notification to a role or to everyone in EduCompiler.
        </p>
      </div>

      <Card>
        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && <ErrorMessage message={error} />}
          {sentCount !== null && (
            <p
              role="status"
              className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
            >
              Notification sent to {sentCount} {sentCount === 1 ? "account" : "accounts"}.
            </p>
          )}

          <label className="block text-sm font-medium">
            Title
            <input
              required
              maxLength={120}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>

          <label className="block text-sm font-medium">
            Message
            <textarea
              required
              maxLength={1000}
              rows={4}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            />
            <span className="mt-1 block text-right text-xs text-slate-500">
              {message.length}/1000
            </span>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              Category
              <select
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value as NotificationBroadcast["category"])
                }
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 dark:border-slate-600 dark:bg-slate-900"
              >
                <option value="ANNOUNCEMENT">Announcement</option>
                <option value="IMPORTANT">Important message</option>
              </select>
            </label>
            <label className="block text-sm font-medium">
              Audience
              <select
                value={audience}
                onChange={(event) =>
                  setAudience(event.target.value as NotificationAudience)
                }
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 dark:border-slate-600 dark:bg-slate-900"
              >
                <option value="ALL">Everyone</option>
                <option value="STUDENT">Students</option>
                <option value="TEACHER">Teachers</option>
                <option value="ADMIN">Administrators</option>
              </select>
            </label>
          </div>

          <label className="block text-sm font-medium">
            Optional in-app link
            <input
              type="text"
              maxLength={200}
              value={href}
              onChange={(event) => setHref(event.target.value)}
              placeholder="/app/lessons"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            />
            <span className="mt-1 block text-xs text-slate-500">
              Use an EduCompiler path beginning with /.
            </span>
          </label>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2"
            >
              <BellRing size={16} aria-hidden="true" />
              {sending ? "Sending..." : "Send notification"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
