import { GraduationCap, LogIn } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import ThemeToggle from "../common/ThemeToggle";

const navClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? "font-semibold text-indigo-300"
    : "text-slate-300 hover:text-white";

export default function PublicLayout() {
  const { user, status } = useAuth();

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-50 h-14 bg-[#17243e] text-slate-200 shadow-[0_2px_10px_rgba(15,23,42,0.12)]">
        <nav className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-12">
          <Link to="/" className="flex items-center gap-2 text-[17px] font-bold tracking-tight">
            <span className="grid h-8 w-8 place-items-center text-indigo-300">
              <GraduationCap className="h-8 w-8" strokeWidth={2.2} />
            </span>
            <span>
              Edu<span className="text-indigo-300">Compiler</span>
            </span>
          </Link>

          <div className="hidden items-center gap-7 text-[12px] md:flex">
            <NavLink to="/" end className={navClass}>Home</NavLink>
            <NavLink to="/features" className={navClass}>Features</NavLink>
            <NavLink to="/about" className={navClass}>About</NavLink>
            <NavLink to="/resources" className={navClass}>Resources</NavLink>
            <NavLink to="/contact" className={navClass}>Contact</NavLink>
          </div>

          <div className="flex items-center gap-3">
            {status === "authenticated" && user && (
              <Link
                to={user.role === "ADMIN" ? "/admin" : "/app"}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                Open app
              </Link>
            )}
            {status === "anonymous" && (
              <NavLink
                to="/login"
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(79,70,229,0.28)] hover:from-indigo-700 hover:to-violet-700"
              >
                <LogIn aria-hidden="true" className="h-4 w-4" /> Log in
              </NavLink>
            )}
            <ThemeToggle />
          </div>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
