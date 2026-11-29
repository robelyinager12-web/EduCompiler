import {
  Activity,
  BellRing,
  BookOpen,
  LayoutDashboard,
  ListChecks,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar, { type SidebarLink } from "./Sidebar";
import Topbar from "./Topbar";

const links: SidebarLink[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/students", label: "Users", icon: Users },
  { to: "/admin/notifications", label: "Notifications", icon: BellRing },
  { to: "/admin/lessons", label: "Lessons", icon: BookOpen },
  { to: "/admin/exercises", label: "Exercises", icon: ListChecks },
  { to: "/admin/stats", label: "Statistics", icon: Activity },
];

export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <Sidebar
        links={links}
        subtitle="Administrator"
        mobileOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title="Admin area" onMenuClick={() => setMenuOpen(true)} />
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
