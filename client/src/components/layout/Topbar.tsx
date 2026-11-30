import { Menu } from "lucide-react";
import ThemeToggle from "../common/ThemeToggle";
import NotificationBell from "../notifications/NotificationBell";
import ProfileMenu from "./ProfileMenu";

interface Props {
  title: string;
  onMenuClick?: () => void;
  hideNotificationBell?: boolean;
}

export default function Topbar({ title, onMenuClick, hideNotificationBell = false }: Props) {
  return (
    <header className="flex min-h-16 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 sm:px-4 dark:border-slate-700 dark:bg-slate-800 md:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            aria-label="Open menu"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 md:hidden dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <Menu size={20} />
          </button>
        )}
        <span className="truncate text-sm font-semibold sm:text-base">{title}</span>
      </div>
      <div className="flex shrink-0 items-center gap-1 sm:gap-3">
        {!hideNotificationBell && <NotificationBell />}
        <ThemeToggle />
        <ProfileMenu />
      </div>
    </header>
  );
}
