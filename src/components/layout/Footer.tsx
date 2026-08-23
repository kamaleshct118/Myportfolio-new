import { Mail, ArrowUp } from 'lucide-react';
import { Github } from '@/components/ui/github-icon';
import { DEVELOPER_INFO } from '@/data/portfolioData';
import { motion } from 'framer-motion';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-border bg-background py-12">
      <div className="mx-auto max-w-7xl 2xl:max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-border">

          <div className="md:col-span-2 space-y-4">
            <a href="#" className="flex items-center gap-3 group relative inline-flex">
              <div
                className="size-10 rounded-full border-[3px] border-primary/90 shadow-[0_0_20px_rgba(var(--primary),0.4)] ring-2 ring-primary/20 overflow-hidden group-hover:scale-110 group-hover:rotate-[5deg] transition-all duration-300"
              >
                <img src="/ai-avatar.png" alt="Logo" className="w-full h-full object-cover" />
              </div>
              <span className="font-bold text-xl tracking-tight text-foreground transition-colors group-hover:text-primary">
                Kamalesh Vijayakumar
              </span>
            </a>
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
              Driven by endless curiosity to build the next generation of intelligent systems. Specializing in enterprise-grade RAG pipelines, autonomous AI agents, and pushing the frontiers of machine reasoning.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a
                href={DEVELOPER_INFO.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="GitHub Profile"
              >
                <Github className="size-5" />
              </a>
              <a
                href={`mailto:${DEVELOPER_INFO.email}`}
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Send Email"
              >
                <Mail className="size-5" />
              </a>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground">Navigation</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#overview" className="hover:text-foreground transition-colors">Overview</a></li>
              <li><a href="#skills" className="hover:text-foreground transition-colors">Expertise</a></li>
              <li><a href="#projects" className="hover:text-foreground transition-colors">Work</a></li>
              <li><a href="#profile" className="hover:text-foreground transition-colors">Profile</a></li>
              <li><a href="#contact" className="hover:text-foreground transition-colors">Contact</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground">System Spec</h4>
            <ul className="space-y-2 text-sm text-muted-foreground font-mono">
              <li>React 19 + Vite</li>
              <li>Tailwind v4</li>
              <li>Shadcn UI</li>
              <li>Framer Motion</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Kamalesh V. All rights reserved.</p>
          <button
            onClick={scrollToTop}
            className="flex items-center gap-2 hover:text-foreground transition-colors"
          >
            <span>Back to top</span>
            <ArrowUp className="size-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
