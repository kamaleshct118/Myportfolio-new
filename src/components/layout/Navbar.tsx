import { useState, useEffect } from 'react';
import { Bot, Menu, X, Lock } from 'lucide-react';
import { Github } from '@/components/ui/github-icon';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { DEVELOPER_INFO } from '@/data/portfolioData';
import { motion } from 'framer-motion';

interface NavbarProps {
  onOpenChat: () => void;
  onOpenAdmin?: () => void;
}

export function Navbar({ onOpenChat, onOpenAdmin }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Overview', href: '#overview' },
    { label: 'Expertise', href: '#skills' },
    { label: 'Work', href: '#projects' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
        ? 'bg-background/80 backdrop-blur-lg border-b border-border shadow-sm py-3'
        : 'bg-transparent py-5'
        }`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand */}
          <a href="#" className="flex items-center gap-3 group relative">
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: -150 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{
                type: "spring",
                damping: 10,
                stiffness: 200,
                mass: 1.2,
                bounce: 0.6,
                delay: 0.1
              }}
              className="size-10 rounded-full border-[3px] border-primary/90 shadow-[0_0_20px_rgba(var(--primary),0.4)] ring-2 ring-primary/20 overflow-hidden group-hover:scale-110 group-hover:-translate-y-1 transition-all duration-300 bg-background flex items-center justify-center isolate z-10"
            >
              <img src="/ai-avatar.png" alt="Logo" className="w-full h-full object-cover" />
            </motion.div>
            <div className="flex flex-col">
              <span className="font-bold text-xl tracking-tight text-foreground group-hover:text-primary transition-colors">
                Kamalesh Vijayakumar
              </span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-4">
            <ThemeToggle />
            <a
              href={DEVELOPER_INFO.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center size-8 rounded-full text-muted-foreground hover:bg-foreground/10 hover:text-foreground transition-all duration-300"
            >
              <Github className="size-4" />
            </a>
            <Button onClick={() => onOpenAdmin?.()} variant="outline" size="sm" className="rounded-full px-4 text-muted-foreground hover:text-foreground">
              <Lock className="size-3.5 mr-2" />
              Developer
            </Button>
            <Button onClick={onOpenChat} variant="default" size="sm" className="rounded-full pl-1.5 pr-4 py-1 h-auto">
              <div className="size-6 rounded-full overflow-hidden mr-2 border border-primary-foreground/20 shrink-0">
                <img src="/ask-ai-icon.png?v=6" alt="AI" className="w-full h-full object-cover" />
              </div>
              Ask AI
            </Button>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-muted-foreground hover:text-foreground"
            >
              {mobileMenuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border bg-background px-4 py-4 space-y-4">
          <nav className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex flex-col gap-2 pt-2">
            <Button onClick={() => { setMobileMenuOpen(false); onOpenAdmin?.(); }} variant="outline" className="w-full">
              <Lock className="size-4 mr-2" />
              Developer Access
            </Button>
            <Button onClick={() => { setMobileMenuOpen(false); onOpenChat(); }} variant="default" className="w-full pl-2">
              <div className="size-6 rounded-full overflow-hidden mr-2 border border-primary-foreground/20 shrink-0">
                <img src="/ask-ai-icon.png?v=6" alt="AI" className="w-full h-full object-cover" />
              </div>
              Ask AI
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
