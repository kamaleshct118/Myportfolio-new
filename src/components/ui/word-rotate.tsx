import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface WordRotateProps {
  words: string[];
  duration?: number;
  className?: string;
}

export function WordRotate({ words, duration = 2500, className }: WordRotateProps) {
  const safeWords = (words || []).filter((w) => w && w.trim().length > 0);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
    if (safeWords.length <= 1) return;
    const interval = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % safeWords.length);
    }, duration);
    return () => clearInterval(interval);
  }, [safeWords.length, duration]);

  if (safeWords.length === 0) return null;
  const currentWord = safeWords[index % safeWords.length];

  return (
    <div className="inline-block relative max-w-full">
      <AnimatePresence mode="wait">
        <motion.span
          key={currentWord}
          initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -20, filter: 'blur(8px)' }}
          transition={{ duration: 0.8, type: 'spring', bounce: 0.2 }}
          className={cn(
            'inline-block sm:whitespace-nowrap font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-800/80 dark:from-cyan-400 dark:via-sky-400 dark:to-indigo-400',
            className
          )}
        >
          {currentWord}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
