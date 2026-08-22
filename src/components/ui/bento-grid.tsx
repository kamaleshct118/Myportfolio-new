import { cn } from '@/lib/utils';
import React, { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';

export const BentoGrid = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        'grid w-full grid-cols-1 md:grid-cols-3 gap-6',
        className
      )}
    >
      {children}
    </div>
  );
};

export const BentoCard = ({
  name,
  className,
  background,
  Icon,
  description,
  href,
  cta,
}: {
  name: string;
  className?: string;
  background?: ReactNode;
  Icon: any;
  description: string;
  href?: string;
  cta?: string;
}) => (
  <div
    key={name}
    className={cn(
      'group relative col-span-1 flex flex-col justify-between rounded-xl border skeuomorphism-card text-card-foreground p-6 transition-all duration-300 hover:border-primary/50 hover:shadow-[0_8px_30px_rgba(var(--primary),0.1)] h-full',
      className
    )}
  >
    {background && (
      <div className="absolute inset-0 pointer-events-none opacity-20">
        {background}
      </div>
    )}

    <div className="relative z-10 flex flex-col gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-foreground group-hover:bg-foreground group-hover:text-background transition-colors">
        <Icon className="size-5" />
      </div>
      <h3 className="text-xl font-semibold tracking-tight mt-2">
        {name}
      </h3>
      <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
        {description}
      </p>
    </div>

    {cta && (
      <div className="relative z-10 pt-4 flex items-center gap-2 text-sm font-medium text-foreground group-hover:translate-x-1 transition-transform">
        <span>{cta}</span>
        <ArrowRight className="size-4" />
      </div>
    )}
  </div>
);
