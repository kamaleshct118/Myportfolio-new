import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { flushSync } from 'react-dom';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  
  const isDark = theme === 'dark';

  const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Fallback if browser doesn't support View Transitions API
    if (!document.startViewTransition) {
      setTheme(isDark ? 'light' : 'dark');
      return;
    }

    // Get the exact center of the button for a smooth radial origin
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    
    // Calculate the radius to cover the whole screen from the center point
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setTheme(isDark ? 'light' : 'dark');
      });
    });

    transition.ready.then(() => {
      const clipPath = [
        `circle(0px at ${x}px ${y}px)`,
        `circle(${endRadius}px at ${x}px ${y}px)`
      ];

      document.documentElement.animate(
        {
          clipPath: clipPath
        },
        {
          duration: 600,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    });
  };

  return (
    <button
      onClick={handleToggle}
      className="relative flex h-8 w-16 items-center rounded-full bg-border/50 backdrop-blur-md p-1 transition-colors duration-500 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background border border-border"
      aria-label="Toggle theme"
    >
      {/* Light mode gradient background */}
      <div 
        className={`absolute inset-0 rounded-full bg-gradient-to-r from-primary/30 to-orange-400/20 transition-opacity duration-500 ${
          isDark ? 'opacity-0' : 'opacity-100'
        }`}
      />
      
      {/* Dark mode gradient background */}
      <div 
        className={`absolute inset-0 rounded-full bg-gradient-to-r from-slate-700/80 to-slate-900/80 transition-opacity duration-500 ${
          isDark ? 'opacity-100' : 'opacity-0'
        }`}
      />
      
      <div
        className={`relative z-10 flex h-6 w-6 transform items-center justify-center rounded-full bg-background shadow-[0_2px_8px_rgba(0,0,0,0.15)] transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1) ${
          isDark ? 'translate-x-8' : 'translate-x-0'
        }`}
      >
        {isDark ? (
          <Moon className="size-3 text-foreground transition-colors duration-500" />
        ) : (
          <Sun className="size-3 text-primary transition-colors duration-500" />
        )}
      </div>
    </button>
  );
}
