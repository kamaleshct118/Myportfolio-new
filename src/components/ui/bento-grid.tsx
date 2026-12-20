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
  <div key={name} className={cn('group/card relative col-span-1 h-full hover:z-10', className)}>
    <div
      className={cn(
        'group relative flex flex-col justify-between rounded-3xl morphism-card morphism-pop text-card-foreground p-6 h-full overflow-hidden'
      )}
    >
      {background && (
        <div className="absolute inset-0 pointer-events-none opacity-20">
          {background}
        </div>
      )}

      <div className="relative z-10 flex flex-col gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl morphism-icon-well morphism-icon-well-card">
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
        <div className="relative z-10 pt-4 flex items-center gap-2 text-sm font-medium text-foreground">
          <span>{cta}</span>
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
        </div>
      )}
    </div>
  </div>
);
