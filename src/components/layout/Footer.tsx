import { Mail, ArrowUp } from 'lucide-react';
import { Github } from '@/components/ui/github-icon';
import { DEVELOPER_INFO } from '@/data/portfolioData';
import { motion } from 'framer-motion';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-border/60 dark:border-white/[0.06] bg-black/[0.02] dark:bg-white/[0.01] py-8">
      <div className="mx-auto max-w-7xl 2xl:max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-6 border-b border-border/60 dark:border-white/[0.06]">
          <div className="space-y-2 max-w-md">
            <a href="#" className="inline-flex items-center gap-2.5 group">
              <div className="size-9 rounded-full border-2 border-primary shadow-[0_2px_8px_-2px_rgba(24,20,16,0.2)] dark:shadow-[0_3px_10px_-2px_rgba(0,0,0,0.5)] overflow-hidden transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] group-hover:scale-105 bg-secondary shrink-0">
                <img src="/ai-avatar.png" alt="Logo" className="w-full h-full object-cover" />
              </div>
              <span className="font-bold text-lg tracking-tight text-foreground transition-colors group-hover:text-primary">
                Kamalesh Vijayakumar
              </span>
            </a>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Building enterprise-grade RAG pipelines, autonomous AI agents, and scalable reasoning systems.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <a href="#overview" className="hover:text-foreground transition-colors">Overview</a>
              <a href="#skills" className="hover:text-foreground transition-colors">Expertise</a>
              <a href="#projects" className="hover:text-foreground transition-colors">Work</a>
              <a href="#profile" className="hover:text-foreground transition-colors">Profile</a>
              <a href="#contact" className="hover:text-foreground transition-colors">Contact</a>
            </nav>

            <div className="hidden sm:block h-4 w-px bg-border/80" />

            <div className="flex items-center gap-3">
              <a
                href={DEVELOPER_INFO.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-8 items-center justify-center rounded-full morphism-icon-well morphism-icon-well-interactive"
                aria-label="GitHub Profile"
              >
                <Github className="size-4" />
              </a>
              <a
                href={`mailto:${DEVELOPER_INFO.email}`}
                className="flex size-8 items-center justify-center rounded-full morphism-icon-well morphism-icon-well-interactive"
                aria-label="Send Email"
              >
                <Mail className="size-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Kamalesh V. All rights reserved.</p>
          <button
            onClick={scrollToTop}
            className="flex items-center gap-1.5 hover:text-foreground transition-colors cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="size-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
