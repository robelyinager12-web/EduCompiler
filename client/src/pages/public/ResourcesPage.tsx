import { Braces, FileCode2, GraduationCap, PlayCircle } from "lucide-react";
import { Link } from "react-router-dom";

const resources = [
  {
    icon: Braces,
    title: "Compiler Basics",
    text: "Learn how source code moves through lexical, syntax, and semantic analysis.",
    link: "/features",
    label: "View compiler stages",
  },
  {
    icon: FileCode2,
    title: "EduLang Guide",
    text: "Explore the language syntax, variables, expressions, statements, and functions.",
    link: "/about",
    label: "Read the language overview",
  },
  {
    icon: GraduationCap,
    title: "Lessons",
    text: "Follow structured lessons and track your learning progress.",
    link: "/app/lessons",
    label: "Open lessons",
  },
  {
    icon: PlayCircle,
    title: "Practice Exercises",
    text: "Write solutions, compile your code, and review exact compiler feedback.",
    link: "/app/exercises",
    label: "Start practicing",
  },
];

export default function ResourcesPage() {
  return (
    <main className="mx-auto min-h-[610px] max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12 lg:px-12 lg:py-14">
      <div className="mx-auto max-w-3xl text-center">
        <span className="rounded-full bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-600 dark:bg-indigo-950">
          Learning Resources
        </span>
        <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
          Everything you need to learn compilers
        </h1>
        <p className="mt-4 text-slate-600 dark:text-slate-300">
          Guides, exercises, and interactive tools designed for hands-on compiler
          education.
        </p>
      </div>

      <section className="mt-10 grid gap-5 md:grid-cols-2">
        {resources.map((resource) => (
          <article
            key={resource.title}
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_12px_30px_rgba(15,23,42,0.06)] transition hover:-translate-y-1 hover:border-indigo-200 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600 dark:from-indigo-950 dark:to-violet-950">
              <resource.icon className="h-5 w-5" />
            </div>
            <h2 className="mt-5 text-lg font-bold">{resource.title}</h2>
            <p className="mt-2 min-h-12 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {resource.text}
            </p>
            <Link
              to={resource.link}
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-violet-600"
            >
              {resource.label} <span>→</span>
            </Link>
          </article>
        ))}
      </section>
    </main>
  );
}
