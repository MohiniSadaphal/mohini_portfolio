import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import gsap from 'gsap';
import { ASSETS } from '../assets.js';

export interface LeavesHandle {
  burst: () => void;
}

interface LeavesProps {
  disabled: boolean;
}

const POOL_SIZE = 20;

export const Leaves = forwardRef<LeavesHandle, LeavesProps>(function Leaves({ disabled }, ref) {
  const leafRefs = useRef<(HTMLImageElement | null)[]>([]);
  const lastBurstRef = useRef<number>(0);

  const triggerGust = (count = 16, durationRange: [number, number] = [2.2, 4.0]) => {
    if (disabled) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    for (let i = 0; i < Math.min(count, POOL_SIZE); i++) {
      const el = leafRefs.current[i];
      if (!el) continue;

      const scale = 0.45 + Math.random() * 0.75;
      const startX = -80 - Math.random() * 180;
      const startY = Math.random() * vh * 0.75;
      const endX = vw + 120 + Math.random() * 180;
      const endY = startY + 140 + Math.random() * 280;
      const dur = durationRange[0] + Math.random() * (durationRange[1] - durationRange[0]);
      const delay = Math.random() * 0.65;
      const spin = (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 260);

      gsap.killTweensOf(el);
      gsap.fromTo(
        el,
        {
          x: startX,
          y: startY,
          scale,
          rotation: Math.random() * 60 - 30,
          opacity: 0,
        },
        {
          x: endX,
          y: endY,
          rotation: spin,
          opacity: 0.78,
          duration: dur,
          delay,
          ease: 'power1.inOut',
          keyframes: [
            { opacity: 0.82, duration: dur * 0.2 },
            { opacity: 0.82, duration: dur * 0.6 },
            { opacity: 0, duration: dur * 0.2 },
          ],
        }
      );
    }
  };

  useImperativeHandle(ref, () => ({
    burst: () => {
      const now = performance.now();
      if (now - lastBurstRef.current < 900) return;
      lastBurstRef.current = now;
      triggerGust(18, [1.8, 3.2]);
    },
  }));

  useEffect(() => {
    if (disabled) return;
    triggerGust(7, [3.6, 5.4]);
    const interval = window.setInterval(() => {
      triggerGust(5, [3.8, 5.8]);
    }, 6500);
    return () => window.clearInterval(interval);
  }, [disabled]);

  if (disabled) return null;

  return (
    <div className="leaves-stage" aria-hidden="true">
      {Array.from({ length: POOL_SIZE }, (_, idx) => (
        <img
          key={idx}
          ref={(el) => {
            leafRefs.current[idx] = el;
          }}
          src={ASSETS.leaf.src}
          alt=""
          width={ASSETS.leaf.width}
          height={ASSETS.leaf.height}
          decoding="async"
          className="leaf-particle"
        />
      ))}
    </div>
  );
});

