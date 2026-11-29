import { GraduationCap, LogIn, Menu, UserRoundPlus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import ThemeToggle from "../common/ThemeToggle";

const navLinks: { to: string; label: string; end?: boolean }[] = [
  { to: "/", label: "Home", end: true },
  { to: "/features", label: "Features" },
  { to: "/about", label: "About" },
  { to: "/resources", label: "Resources" },
  { to: "/contact", label: "Contact" },
];

const navClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? "font-semibold text-indigo-300" : "text-slate-300 hover:text-white";

export default function PublicLayout() {
  const { user, status } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-50 bg-[#17243e] text-slate-200 shadow-[0_2px_10px_rgba(15,23,42,0.12)]">
        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-12">
          <div className="flex h-14 items-center justify-between">
            <Link
              to="/"
              className="flex items-center gap-2 text-[17px] font-bold tracking-tight"
            >
              <span className="grid h-8 w-8 place-items-center text-indigo-300">
                <GraduationCap className="h-8 w-8" strokeWidth={2.2} />
              </span>
              <span>
                Edu<span className="text-indigo-300">Compiler</span>
              </span>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-7 text-[12px] lg:flex"
            >
              {navLinks.map(({ to, label, end }) => (
                <NavLink key={to} to={to} end={end} className={navClass}>
                  {label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden items-center gap-3 lg:flex">
                {status === "authenticated" && user && (
                  <Link
                    to={user.role === "ADMIN" ? "/admin" : "/app"}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
                  >
                    Open app
                  </Link>
                )}
                {status === "anonymous" && (
                  <>
                    <NavLink
                      to="/login"
                      className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(79,70,229,0.28)] hover:from-indigo-700 hover:to-violet-700"
                    >
                      <LogIn aria-hidden="true" className="h-4 w-4" /> Log in
                    </NavLink>
                    <NavLink
                      to="/register"
                      className="inline-flex items-center gap-2 rounded-lg border border-indigo-400/50 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
                    >
                      <UserRoundPlus aria-hidden="true" className="h-4 w-4" /> Register
                    </NavLink>
                  </>
                )}
              </div>
              <ThemeToggle />
              <button
                ref={menuButtonRef}
                type="button"
                aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation"
                onClick={() => setMenuOpen((isOpen) => !isOpen)}
                className="grid h-11 w-11 place-items-center rounded-lg text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 lg:hidden"
              >
                {menuOpen ? (
                  <X aria-hidden="true" size={22} />
                ) : (
                  <Menu aria-hidden="true" size={22} />
                )}
              </button>
            </div>
          </div>

          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            aria-hidden={!menuOpen}
            inert={!menuOpen}
            className={`absolute left-0 right-0 top-full overflow-hidden border-t border-slate-700/70 bg-[#17243e] px-4 shadow-lg transition-[max-height,opacity] duration-300 ease-in-out sm:px-6 lg:hidden ${
              menuOpen ? "max-h-96 opacity-100" : "pointer-events-none max-h-0 opacity-0"
            }`}
          >
            <div className="mx-auto max-w-[1280px] py-3">
              <div className="flex flex-col gap-1">
                {navLinks.map(({ to, label, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `${navClass({ isActive })} flex min-h-11 items-center rounded-lg px-3 py-2.5 text-sm`
                    }
                  >
                    {label}
                  </NavLink>
                ))}
              </div>
              {status === "authenticated" && user && (
                <Link
                  to={user.role === "ADMIN" ? "/admin" : "/app"}
                  onClick={() => setMenuOpen(false)}
                  className="mt-2 flex rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Open app
                </Link>
              )}
              {status === "anonymous" && (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <NavLink
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-2.5 text-sm font-semibold text-white hover:from-indigo-700 hover:to-violet-700"
                  >
                    <LogIn aria-hidden="true" className="h-4 w-4" /> Log in
                  </NavLink>
                  <NavLink
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-indigo-400/50 px-3 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                  >
                    <UserRoundPlus aria-hidden="true" className="h-4 w-4" /> Register
                  </NavLink>
                </div>
              )}
            </div>
          </nav>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
