import {
  Binoculars,
  Check,
  Crown,
  Flag,
  Gem,
  Leaf,
  Moon,
  Music2,
  PartyPopper,
  Send,
  Shield,
  Sparkles,
  Sun,
  ThumbsUp,
  X,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import type { Theme } from "../../context/theme-context";
import { useTheme } from "../../hooks/useTheme";

const themeOptions: { id: Theme; label: string; Icon: LucideIcon }[] = [
  { id: "light", label: "Light", Icon: Sun },
  { id: "default", label: "Default", Icon: Crown },
  { id: "evergreen", label: "Evergreen", Icon: Leaf },
  { id: "carnival", label: "Carnival", Icon: PartyPopper },
  { id: "ethiopia", label: "Ethiopia", Icon: Flag },
  { id: "midnight", label: "Midnight", Icon: Moon },
  { id: "sunset", label: "Sunset", Icon: Sun },
  { id: "golden", label: "Golden", Icon: Sparkles },
  { id: "navy", label: "Navy", Icon: Shield },
  { id: "facebook", label: "Facebook", Icon: ThumbsUp },
  { id: "telegram", label: "Telegram", Icon: Send },
  { id: "tiktok", label: "TikTok", Icon: Music2 },
  { id: "stake", label: "Stake", Icon: Gem },
  { id: "safari", label: "Safari", Icon: Binoculars },
];

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const SelectedThemeIcon =
    themeOptions.find((option) => option.id === theme)?.Icon ?? Sun;
  const selectedThemeLabel =
    themeOptions.find((option) => option.id === theme)?.label ?? "Theme";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-label={`Choose a theme. Current theme: ${selectedThemeLabel}`}
        title={`Current theme: ${selectedThemeLabel}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="grid h-11 w-11 place-items-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
      >
        <SelectedThemeIcon aria-hidden="true" size={18} />
      </button>

      {open && (
        <section
          role="dialog"
          aria-label="Choose a theme"
          className="theme-menu-panel absolute right-0 top-full z-[60] mt-2 w-[min(272px,calc(100vw-1rem))] rounded-xl border border-slate-200 bg-white p-3 text-slate-800 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold">Choose a Theme</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close theme chooser"
              className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X size={15} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {themeOptions.map(({ id, label, Icon }) => {
              const selected = theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTheme(id)}
                  aria-pressed={selected}
                  className={`flex min-h-11 items-center gap-2 rounded-lg border px-2 text-left text-xs font-medium transition ${
                    selected
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0 text-indigo-600" />
                  <span className="truncate">{label}</span>
                  {selected && <Check className="ml-auto h-3.5 w-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-3 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            Done
          </button>
        </section>
      )}
    </div>
  );
}
