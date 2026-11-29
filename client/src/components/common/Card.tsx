import type { ReactNode } from "react";

type Props = { title?: string; children: ReactNode; className?: string };

export default function Card({ title, children, className = "" }: Props) {
  return (
    <section
      className={`min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-800 ${className}`}
    >
      {title && (
        <h2 className="mb-3 break-words text-lg leading-tight font-semibold">{title}</h2>
      )}
      {children}
    </section>
  );
}
