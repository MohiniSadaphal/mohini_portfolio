import { useCallback, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useLenis(disabled: boolean) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (disabled) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [disabled]);

  const scrollToTarget = useCallback(
    (target: number | HTMLElement | string) => {
      if (disabled || !lenisRef.current) {
        if (typeof target === 'number') {
          window.scrollTo({ top: target, behavior: 'auto' });
        } else if (typeof target === 'string') {
          const el = document.querySelector(target);
          el?.scrollIntoView({ behavior: 'auto' });
        } else {
          target.scrollIntoView({ behavior: 'auto' });
        }
        return;
      }

      lenisRef.current.scrollTo(target, {
        duration: 1.15,
        easing: (t) => 1 - Math.pow(1 - t, 3),
      });
    },
    [disabled]
  );

  return { lenisRef, scrollToTarget };
}

