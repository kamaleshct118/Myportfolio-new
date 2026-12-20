import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export function CustomCursor() {
  const [mousePosition, setMousePosition] = useState({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState(false);
  const [isTextField, setIsTextField] = useState(false);
  const [isMouseActive, setIsMouseActive] = useState(false);

  useEffect(() => {
    const style = document.createElement('style');
    const enableCursor = () => {
      if (!window.matchMedia('(pointer: fine)').matches) return;

      setIsMouseActive(true);
      document.documentElement.classList.add('hide-cursor');
      style.innerHTML = `
        html.hide-cursor *:not(input):not(textarea):not(select):not([contenteditable="true"]) {
          cursor: none !important;
        }
      `;
      document.head.appendChild(style);
      window.removeEventListener('mousemove', enableCursor);
    };
    window.addEventListener('mousemove', enableCursor);

    const updateMousePosition = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName.toLowerCase();
      const inInput =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target.isContentEditable;
      setIsTextField(inInput);

      if (
        !inInput &&
        (tag === 'button' ||
          tag === 'a' ||
          Boolean(target.closest('button, a, [role="button"], .cursor-pointer')))
      ) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener('mousemove', updateMousePosition);
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('mousemove', updateMousePosition);
      window.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('mousemove', enableCursor);
      document.documentElement.classList.remove('hide-cursor');
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    };
  }, []);

  if (!isMouseActive || isTextField) return null;

  return (
    <>
      <motion.div
        className="pointer-events-none fixed top-0 left-0 z-[9999] rounded-full border border-foreground/35 dark:border-white/40 backdrop-blur-[2px]"
        animate={{
          x: mousePosition.x - (isHovering ? 22 : 15),
          y: mousePosition.y - (isHovering ? 22 : 15),
          width: isHovering ? 44 : 30,
          height: isHovering ? 44 : 30,
          opacity: mousePosition.x === -100 ? 0 : 1,
          backgroundColor: isHovering ? 'rgba(128, 128, 128, 0.1)' : 'rgba(128, 128, 128, 0.03)',
        }}
        transition={{
          type: 'spring',
          stiffness: 400,
          damping: 28,
          mass: 0.5,
        }}
      />
      <motion.div
        className="pointer-events-none fixed top-0 left-0 z-[10000] rounded-full bg-primary"
        animate={{
          x: mousePosition.x - 4,
          y: mousePosition.y - 4,
          width: 8,
          height: 8,
          opacity: isHovering ? 0 : mousePosition.x === -100 ? 0 : 1,
          scale: isHovering ? 0 : 1,
        }}
        transition={{
          x: { type: 'tween', duration: 0 },
          y: { type: 'tween', duration: 0 },
          opacity: { duration: 0.15 },
          scale: { type: 'tween', ease: 'backOut', duration: 0.15 },
        }}
      />
    </>
  );
}
