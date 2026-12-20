import { cn } from '@/lib/utils';
import { motion, UseInViewOptions, useInView } from 'framer-motion';
import { useRef } from 'react';

interface BlurFadeProps {
  children: React.ReactNode;
  className?: string;
  variant?: {
    hidden: { y: number; opacity?: number; scale?: number };
    visible: { y: number; opacity?: number; scale?: number };
  };
  duration?: number;
  delay?: number;
  yOffset?: number;
  inView?: boolean;
  inViewMargin?: UseInViewOptions['margin'];
}

export function BlurFade({
  children,
  className,
  variant,
  duration = 0.4,
  delay = 0,
  yOffset = 20,
  inView = true,
  inViewMargin = '0px',
}: BlurFadeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inViewResult = useInView(ref, { once: true, margin: inViewMargin });
  const isCurrentlyInView = inView ? inViewResult : true;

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
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isCurrentlyInView ? 'visible' : 'hidden'}
      variants={combinedVariants}
      transition={{
        delay,
        type: 'tween',
        ease: 'easeOut',
        duration,
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
