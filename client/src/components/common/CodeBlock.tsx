// Code is shown as text, never as HTML.
export default function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <pre
      aria-label={label}
      className="max-w-full overflow-x-auto overscroll-x-contain rounded-lg bg-slate-100 p-3 font-mono text-sm text-slate-800 dark:bg-slate-900 dark:text-slate-100"
    >
      {code === "" ? "(empty)" : code}
    </pre>
  );
}
