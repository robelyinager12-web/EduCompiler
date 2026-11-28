import { GraduationCap, Rocket } from "lucide-react";
import { Link } from "react-router-dom";
import heroArtwork from "../../assets/landing-hero.png";
import SocialIcon from "../../components/common/SocialIcon";
import { useAuth } from "../../hooks/useAuth";

export default function LandingPage() {
  const { status } = useAuth();

  return (
    <>
      <main className="relative mx-auto h-[610px] max-w-[1280px] overflow-hidden px-12">
        <section className="flex h-full items-start pt-[86px]">
          <div className="relative z-20 w-[48%]">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-2 text-xs font-semibold text-indigo-600 dark:border-indigo-900 dark:from-indigo-950 dark:to-purple-950">
              <Rocket aria-hidden="true" className="h-4 w-4" />
              <span>Code <span className="text-violet-400">•</span> Learn <span className="text-violet-400">•</span> Grow</span>
            </div>

            <h1 className="text-[52px] leading-[1.02] font-black tracking-tight text-slate-900 dark:text-white">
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

            <div className="mt-8 flex gap-4">
              <Link
                to={status === "authenticated" ? "/app/compiler" : "/register"}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-6 text-xs font-bold text-white shadow-[0_10px_24px_rgba(79,70,229,0.25)] transition hover:-translate-y-0.5"
              >
                <span className="text-[14px]">▶</span>
                Start Coding Now
              </Link>
              <Link
                to="/features"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-indigo-100 bg-white px-6 text-xs font-bold text-slate-800 shadow-[0_5px_16px_rgba(15,23,42,0.06)] hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <span className="text-indigo-600">▣</span>
                Explore Learning
              </Link>
            </div>
          </div>

          <img
            src={heroArtwork}
            alt="Laptop displaying a code editor with programming language icons floating above it"
            className="absolute right-[-10px] top-[70px] z-10 w-[min(52vw,610px)] object-contain"
          />
        </section>
      </main>

      <footer className="h-[98px] bg-[#17243e] text-slate-100">
        <div className="mx-auto h-full max-w-[1280px] px-12">
          <div className="grid h-[62px] grid-cols-[1fr_auto_1fr] items-center border-b border-slate-700/30">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <GraduationCap aria-hidden="true" className="h-5 w-5 text-red-500" />
                EduCompiler
              </div>
              <p className="mt-1 text-[11px] text-slate-200">Build your skills. Compile your ideas.</p>
            </div>
            <nav id="resources" className="flex gap-7 text-[11px] text-slate-100">
              <Link to="/" className="text-white">Home</Link>
              <Link to="/features">Features</Link>
              <Link to="/about">About</Link>
              <Link to="/resources">Resources</Link>
              <Link to="/contact">Contact</Link>
            </nav>
            <div className="flex justify-end gap-4 text-sm text-slate-100">
              <a
                href="https://www.linkedin.com/in/robel-yinager-943b37419/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="grid h-8 w-8 place-items-center rounded-full text-white transition hover:bg-white/10"
              >
                <SocialIcon name="linkedin" className="h-4 w-4" />
              </a>
              <a
                href="https://github.com/robelyinager12-web/robelyinager12-web"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="grid h-8 w-8 place-items-center rounded-full text-white transition hover:bg-white/10"
              >
                <SocialIcon name="github" className="h-4 w-4" />
              </a>
              <a
                href="https://t.me/robaNew05"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram"
                className="grid h-8 w-8 place-items-center rounded-full text-white transition hover:bg-white/10"
              >
                <SocialIcon name="telegram" className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div className="flex h-[36px] items-center justify-center text-[10px] text-slate-200">
            © 2026 EduCompiler. All rights reserved. &nbsp; | &nbsp; Made with ♥ for learners
          </div>
        </div>
      </footer>
    </>
  );
}
