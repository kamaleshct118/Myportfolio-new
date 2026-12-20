import * as React from 'react';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  animationType?: 'scale' | 'slide-right' | 'slide-up' | 'slide-down';
}

export function Dialog({ isOpen, onClose, title, description, children, className, animationType = 'scale' }: DialogProps) {
  React.useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dialog-title"
        >
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-md"
            onClick={onClose}
          />

          {/* Modal Container (no max-w cap here so inner className controls width) */}
          <div className="perspective-[2000px] w-full flex items-center justify-center pointer-events-none">
            <motion.div
              initial={
                animationType === 'slide-right'
                  ? { opacity: 0, x: 100 }
                  : animationType === 'slide-up'
                  ? { opacity: 0, y: 100 }
                  : animationType === 'slide-down'
                  ? { opacity: 0, y: -200, scale: 0.8 }
                  : { opacity: 0, scale: 0.9, y: 40, rotateX: -15 }
              }
              animate={
                animationType === 'slide-right'
                  ? { opacity: 1, x: 0 }
                  : animationType === 'slide-up'
                  ? { opacity: 1, y: 0 }
                  : animationType === 'slide-down'
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 1, scale: 1, y: 0, rotateX: 0 }
              }
              exit={
                animationType === 'slide-right'
                  ? { opacity: 0, x: 80 }
                  : animationType === 'slide-up'
                  ? { opacity: 0, y: 80 }
                  : animationType === 'slide-down'
                  ? { opacity: 0, y: -150, scale: 0.9 }
                  : { opacity: 0, scale: 0.95, y: -20, rotateX: 10 }
              }
              transition={
                animationType === 'slide-down'
                  ? { type: 'spring', damping: 10, stiffness: 200, mass: 1.2, bounce: 0.6 }
                  : animationType === 'slide-right' || animationType === 'slide-up'
                  ? { type: 'spring', damping: 25, stiffness: 300, mass: 0.8 }
                  : { type: 'spring', duration: 0.7, bounce: 0.25 }
              }
              style={{ willChange: 'transform, opacity' }}
              className={cn(
                'pointer-events-auto relative z-50 w-full max-w-2xl max-h-[calc(100vh-2rem)] overflow-y-auto rounded-3xl border border-border bg-popover/95 dark:bg-[hsl(222_45%_8%/0.94)] backdrop-blur-xl p-6 text-foreground shadow-2xl sm:p-8',
                className
              )}
            >
              <button
                onClick={onClose}
                className="absolute top-4 right-4 rounded-xl p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                aria-label="Close dialog"
              >
                <X className="size-5" />
              </button>

              <div className="flex flex-col gap-1.5 mb-5 pr-8">
                <h2 id="dialog-title" className="font-heading text-2xl font-bold tracking-tight text-foreground">
                  {title}
                </h2>
                {description && <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>}
              </div>

              <div>{children}</div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
