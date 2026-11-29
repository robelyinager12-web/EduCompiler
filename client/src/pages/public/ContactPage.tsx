import { useState, type FormEvent } from "react";
import { Mail, MapPin, MessageSquare } from "lucide-react";
import SocialIcon from "../../components/common/SocialIcon";

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
    event.currentTarget.reset();
  }

  return (
    <main className="mx-auto min-h-[610px] max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12 lg:px-12 lg:py-14">
      <div className="mb-10 text-center">
        <span className="rounded-full bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-600 dark:bg-indigo-950">
          Contact Us
        </span>
        <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
          Let’s start a conversation
        </h1>
        <p className="mt-4 text-slate-600 dark:text-slate-300">
          Questions, feedback, or ideas? We would love to hear from you.
        </p>
      </div>

      <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-[280px_1fr]">
        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
            <Mail className="h-5 w-5 text-indigo-600" />
            <h2 className="mt-3 font-bold">Email</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              support@educompiler.com
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
            <MessageSquare className="h-5 w-5 text-indigo-600" />
            <h2 className="mt-3 font-bold">Support</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Monday–Friday, 9:00–17:00
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
            <MapPin className="h-5 w-5 text-indigo-600" />
            <h2 className="mt-3 font-bold">Project</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Software Engineering Education
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
            <h2 className="font-bold">Social profiles</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href="https://www.linkedin.com/in/robel-yinager-943b37419/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950"
              >
                <SocialIcon name="linkedin" className="h-4 w-4" />
              </a>
              <a
                href="https://github.com/robelyinager12-web/robelyinager12-web"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950"
              >
                <SocialIcon name="github" className="h-4 w-4" />
              </a>
              <a
                href="https://t.me/robaNew05"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram"
                className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950"
              >
                <SocialIcon name="telegram" className="h-4 w-4" />
              </a>
            </div>
          </div>
        </aside>

        <form
          onSubmit={handleSubmit}
          className="min-w-0 rounded-2xl border border-slate-200 p-4 shadow-[0_12px_30px_rgba(15,23,42,0.06)] sm:p-6 dark:border-slate-800"
        >
          {sent && (
            <div className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm font-semibold text-green-700 dark:bg-green-950 dark:text-green-300">
              Thank you! Your message has been received.
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              Name
              <input
                required
                name="name"
                className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 font-normal outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="text-sm font-semibold">
              Email
              <input
                required
                type="email"
                name="email"
                className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 font-normal outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>
          <label className="mt-4 block text-sm font-semibold">
            Subject
            <input
              required
              name="subject"
              className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 font-normal outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <label className="mt-4 block text-sm font-semibold">
            Message
            <textarea
              required
              name="message"
              rows={5}
              className="mt-2 w-full resize-none rounded-lg border border-slate-200 px-3 py-3 font-normal outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <button
            type="submit"
            className="mt-5 inline-flex h-11 items-center rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-6 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,0.22)]"
          >
            Send Message
          </button>
        </form>
      </div>
    </main>
  );
}
