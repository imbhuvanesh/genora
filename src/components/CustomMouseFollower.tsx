import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import MouseFollower from 'mouse-follower';
import 'mouse-follower/dist/mouse-follower.min.css';

export const CustomMouseFollower: React.FC = () => {
  const cursorRef = useRef<MouseFollower | null>(null);

  useEffect(() => {
    // Only initialize on devices with mouse/fine pointer support
    const hasPointer = window.matchMedia('(pointer: fine)').matches;
    if (!hasPointer) return;

    MouseFollower.registerGSAP(gsap);

    const cursor = new MouseFollower({
      speed: 0.55,
      ease: 'expo.out',
      skewing: 0, // Keep lens perfectly circular with clean sharp edges
      skewingText: 2,
      stickDelta: 0.25,
      showTimeout: 20,
      hideOnLeave: true,
      stateDetection: {
        '-pointer': 'a, button, [role="button"], input, textarea, select, [data-cursor-pointer]',
        '-hidden': 'iframe, video, [data-cursor-hidden]',
      },
    });

    cursorRef.current = cursor;

    // Detect when cursor is inside containers, cards, buttons, or nested areas
    // to disable the negative-colour lens and retain normal follower behavior
    const handlePointerMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || !cursorRef.current) return;

      const isInsideNested = Boolean(
        target.closest(
          'a, button, [role="button"], input, textarea, select, label, ' +
          '.w-full.max-w-\\[1260px\\], [class*="rounded-\\[3"], [class*="rounded-\\[4"], [class*="rounded-\\[5"], ' +
          'nav, footer, .glass-nft-card, [data-cursor-nested], [data-cursor-text], ' +
          '[class*="rounded-3xl"], [class*="rounded-2xl"], .card'
        )
      );

      if (isInsideNested) {
        cursorRef.current.addState('-nested');
      } else {
        cursorRef.current.removeState('-nested');
      }
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      if (cursorRef.current) {
        cursorRef.current.destroy();
        cursorRef.current = null;
      }
    };
  }, []);

  return null;
};
