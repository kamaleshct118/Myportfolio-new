import { cn } from '@/lib/utils';
import { AnimatePresence, motion, UseInViewOptions, useInView } from 'framer-motion';
import { useRef } from 'react';

interface BlurFadeProps {
  children: React.ReactNode;
  className?: string;
  variant?: {
    hidden: { y: number };
    visible: { y: number };
  };
  duration?: number;
  delay?: number;
  yOffset?: number;
  inView?: boolean;
  inViewMargin?: UseInViewOptions['margin'];
  blur?: string;
}

export function BlurFade({
  children,
  className,
  variant,
  duration = 0.6,
  delay = 0,
  yOffset = 20,
  inView = true,
  inViewMargin = '0px',
  blur = '12px',
}: BlurFadeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inViewResult = useInView(ref, { once: false, margin: inViewMargin });
  // FIX: Make it track scroll by default, unless explicitly told not to.
  const isCurrentlyInView = inView ? inViewResult : true;

  // Apple-style Divergence/Convergence (Optimized for Mobile Performance)
  const defaultVariants = {
    hidden: { 
      y: yOffset,
      opacity: 0, 
      scale: 0.95,
    },
    visible: { 
      y: 0, 
      opacity: 1, 
      scale: 1,
    },
  };

  const combinedVariants = variant || defaultVariants;

  return (
    <AnimatePresence>
      <motion.div
        ref={ref}
        initial="hidden"
        animate={isCurrentlyInView ? 'visible' : 'hidden'}
        exit="hidden"
        variants={combinedVariants}
        transition={{
          delay: delay,
          type: 'tween',
          ease: 'easeOut',
          duration: 0.4,
        }}
        className={cn(className)}
        style={{ willChange: 'transform, opacity' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
