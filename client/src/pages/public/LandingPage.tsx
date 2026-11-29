import { GraduationCap, Rocket } from "lucide-react";
import { Link } from "react-router-dom";
import heroArtwork from "../../assets/landing-hero.png";
import SocialIcon from "../../components/common/SocialIcon";
import { useAuth } from "../../hooks/useAuth";

export default function LandingPage() {
  const { status } = useAuth();

  return (
    <>
      <main className="relative mx-auto min-h-[610px] max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12 lg:h-[610px] lg:px-12 lg:py-0">
        <section className="flex min-h-[530px] flex-col items-start justify-center gap-8 lg:h-full lg:min-h-0 lg:flex-row lg:items-start lg:justify-start lg:gap-0 lg:pt-[86px]">
          <div className="relative z-20 w-full lg:w-[48%]">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-2 text-xs font-semibold text-indigo-600 dark:border-indigo-900 dark:from-indigo-950 dark:to-purple-950">
              <Rocket aria-hidden="true" className="h-4 w-4" />
              <span>
                Code <span className="text-violet-400">•</span> Learn{" "}
                <span className="text-violet-400">•</span> Grow
              </span>
            </div>

            <h1 className="text-4xl leading-tight font-black tracking-tight text-slate-900 sm:text-5xl lg:text-[52px] lg:leading-[1.02] dark:text-white">
              Welcome to
              <br />
              <span className="bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent">
                EduCompiler!
              </span>
            </h1>

            <p className="mt-7 max-w-[520px] text-[16px] leading-7 text-slate-600 dark:text-slate-300">
              An interactive compiler and learning platform to
              <br className="hidden sm:block" />
              write, run and visualize your code with ease.
            </p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
              <Link
                to={status === "authenticated" ? "/app/compiler" : "/register"}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-xs font-bold text-white shadow-[0_10px_24px_rgba(79,70,229,0.25)] transition hover:-translate-y-0.5 sm:w-auto sm:px-6"
              >
                <span className="text-[14px]">▶</span>
                Start Coding Now
              </Link>
              <Link
                to="/features"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-indigo-100 bg-white px-5 text-xs font-bold text-slate-800 shadow-[0_5px_16px_rgba(15,23,42,0.06)] hover:border-indigo-300 sm:w-auto sm:px-6 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <span className="text-indigo-600">▣</span>
                Explore Learning
              </Link>
            </div>
          </div>

          <img
            src={heroArtwork}
            alt="Laptop displaying a code editor with programming language icons floating above it"
            className="relative z-10 mx-auto -mt-2 w-full max-w-[610px] object-contain lg:absolute lg:right-0 lg:top-[70px] lg:mx-0 lg:mt-0 lg:w-[min(47vw,610px)]"
          />
        </section>
      </main>

      <footer className="bg-[#17243e] text-slate-100">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:h-[98px] lg:px-12">
          <div className="grid gap-4 border-b border-slate-700/30 py-5 sm:grid-cols-[1fr_auto] sm:items-center lg:h-[62px] lg:grid-cols-[1fr_auto_1fr] lg:gap-0 lg:py-0">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <GraduationCap aria-hidden="true" className="h-5 w-5 text-red-500" />
                EduCompiler
              </div>
              <p className="mt-1 text-[11px] text-slate-200">
                Build your skills. Compile your ideas.
              </p>
            </div>
            <nav
              id="resources"
              aria-label="Footer navigation"
              className="flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-slate-100 sm:justify-end lg:gap-7"
            >
              <Link to="/" className="text-white">
                Home
              </Link>
              <Link to="/features">Features</Link>
              <Link to="/about">About</Link>
              <Link to="/resources">Resources</Link>
              <Link to="/contact">Contact</Link>
            </nav>
            <div className="flex gap-3 text-sm text-slate-100 sm:col-span-2 sm:justify-end lg:col-span-1">
              <a
                href="https://www.linkedin.com/in/robel-yinager-943b37419/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="grid h-11 w-11 place-items-center rounded-full text-white transition hover:bg-white/10"
              >
                <SocialIcon name="linkedin" className="h-4 w-4" />
              </a>
              <a
                href="https://github.com/robelyinager12-web/robelyinager12-web"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="grid h-11 w-11 place-items-center rounded-full text-white transition hover:bg-white/10"
              >
                <SocialIcon name="github" className="h-4 w-4" />
              </a>
              <a
                href="https://t.me/robaNew05"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram"
                className="grid h-11 w-11 place-items-center rounded-full text-white transition hover:bg-white/10"
              >
                <SocialIcon name="telegram" className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div className="flex min-h-9 flex-wrap items-center justify-center py-2 text-center text-[10px] text-slate-200">
            © 2026 EduCompiler. All rights reserved.{" "}
            <span className="mx-2 hidden sm:inline">|</span> Made with ♥ for learners
          </div>
        </div>
      </footer>
    </>
  );
}
