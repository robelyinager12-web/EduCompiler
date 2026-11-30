import { BellRing } from "lucide-react";
import NotificationDropdown from "../../components/notifications/NotificationDropdown";
import { useNotifications } from "../../hooks/useNotifications";

export default function NotificationPage() {
  const state = useNotifications();

  return (
    <main className="mx-auto min-w-0 max-w-4xl space-y-5 p-4 sm:p-6">
      <header className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
          <BellRing size={21} aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-2xl font-bold">Your notifications</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Review updates and activity from across EduCompiler.
          </p>
        </div>
      </header>
      <NotificationDropdown mode="page" state={state} />
    </main>
  );
}
