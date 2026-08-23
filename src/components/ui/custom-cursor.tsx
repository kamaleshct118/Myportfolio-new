import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export function CustomCursor() {
  const [mousePosition, setMousePosition] = useState({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState(false);
  const [isMouseActive, setIsMouseActive] = useState(false);

  useEffect(() => {
    // Better detection: only show custom cursor if they actually move a real mouse
    const style = document.createElement('style');
    const enableCursor = () => {
      // Phones fire fake "mousemove" events when you tap. This ignores them.
      if (!window.matchMedia('(pointer: fine)').matches) return;
      
      setIsMouseActive(true);
      document.documentElement.classList.add('hide-cursor');
      style.innerHTML = `
        * { cursor: none !important; }
      `;
      document.head.appendChild(style);
      window.removeEventListener('mousemove', enableCursor);
    };
    window.addEventListener('mousemove', enableCursor);

    const updateMousePosition = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName.toLowerCase() === 'button' ||
        target.tagName.toLowerCase() === 'a' ||
        target.closest('button') ||
        target.closest('a') ||
        target.classList.contains('cursor-pointer') ||
        getComputedStyle(target).cursor === 'pointer'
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
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    };
  }, []);

  if (!isMouseActive) return null;

  return (
    <>
      {/* Outer Ring Tracker */}
      <motion.div
        className="pointer-events-none fixed top-0 left-0 z-[9999] rounded-full border-[1.5px] border-primary/60 shadow-sm backdrop-blur-[2px]"
        animate={{
          x: mousePosition.x - (isHovering ? 24 : 16),
          y: mousePosition.y - (isHovering ? 24 : 16),
          width: isHovering ? 48 : 32,
          height: isHovering ? 48 : 32,
          opacity: mousePosition.x === -100 ? 0 : 1,
          backgroundColor: isHovering ? 'rgba(var(--primary), 0.1)' : 'transparent',
        }}
        transition={{
          type: 'spring',
          stiffness: 400,
          damping: 28,
          mass: 0.5,
        }}
      />
      {/* Inner Dot */}
      <motion.div
        className="pointer-events-none fixed top-0 left-0 z-[10000] rounded-full bg-primary shadow-[0_0_10px_rgba(var(--primary),0.8)]"
        animate={{
          x: mousePosition.x - 4,
          y: mousePosition.y - 4,
          width: 8,
          height: 8,
          opacity: isHovering ? 0 : (mousePosition.x === -100 ? 0 : 1),
          scale: isHovering ? 0 : 1,
        }}
        transition={{
          x: { type: "tween", duration: 0 },
          y: { type: "tween", duration: 0 },
          opacity: { duration: 0.15 },
          scale: { type: "tween", ease: "backOut", duration: 0.15 }
        }}
      />
    </>
  );
}
