import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'link' | 'accent' | 'glow' | 'destructive';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', isLoading = false, children, disabled, ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center gap-2 rounded-xl text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 no-glow transition-transform duration-200 ease-out active:scale-[0.97]';

    const variants = {
      default: 'bg-primary text-primary-foreground border border-transparent shadow-sm hover:shadow-md hover:shadow-primary/20 hover:-translate-y-0.5 hover:brightness-110',
      destructive: 'bg-destructive text-destructive-foreground border border-transparent shadow-sm hover:shadow-md hover:shadow-destructive/20 hover:-translate-y-0.5 hover:brightness-110',
      outline: 'border-2 border-border bg-background text-foreground hover:bg-foreground/5 hover:border-foreground/30 hover:shadow-sm hover:-translate-y-0.5',
      secondary: 'glassmorphism text-foreground hover:shadow-md hover:brightness-105 hover:-translate-y-0.5 border border-transparent',
      ghost: 'hover:bg-foreground/10 text-foreground hover:-translate-y-0.5 rounded-xl',
      link: 'text-primary underline-offset-4 hover:underline',
      accent: 'bg-accent text-accent-foreground hover:brightness-110 border border-border hover:-translate-y-0.5',
      glow: 'glassmorphism text-primary border border-primary/30 hover:bg-primary/10 hover:-translate-y-0.5',
    };

    const sizes = {
      default: 'h-10 px-4 py-2',
      sm: 'h-8 rounded-lg px-3 text-xs',
      lg: 'h-12 rounded-xl px-6 text-base',
      icon: 'size-10 rounded-xl',
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg className="size-4 animate-spin text-current" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
