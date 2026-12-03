import { useEffect, useRef } from 'react';
import { ASSETS } from '../assets.js';

interface FallbackBackdropProps {
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

export function FallbackBackdrop({ progressRef, reducedMotion }: FallbackBackdropProps) {
  const farRef = useRef<HTMLDivElement | null>(null);
  const cliffsRef = useRef<HTMLDivElement | null>(null);
  const swordsmanRef = useRef<HTMLDivElement | null>(null);
  const mistRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    const update = () => {
      const p = progressRef.current;
      if (farRef.current) {
        farRef.current.style.transform = `translate3d(0, ${-p * 45}px, 0) scale(${1 + p * 0.06})`;
      }
      if (cliffsRef.current) {
        cliffsRef.current.style.transform = `translate3d(0, ${-p * 110}px, 0) scale(${1 + p * 0.14})`;
      }
      if (swordsmanRef.current) {
        swordsmanRef.current.style.transform = `translate3d(${p * 24}px, ${-p * 60}px, 0) scale(${1 + p * 0.1})`;
      }
      if (mistRef.current) {
        mistRef.current.style.transform = `translate3d(${(p - 0.5) * 60}px, 0, 0)`;
      }
      rafId = window.requestAnimationFrame(update);
    };

    rafId = window.requestAnimationFrame(update);
    return () => window.cancelAnimationFrame(rafId);
  }, [progressRef, reducedMotion]);

  return (
    <div className="fallback-backdrop" aria-hidden="true">
      <div className="fallback-layer">
        <img
          src={ASSETS.skyDawn.src}
          alt=""
          width={ASSETS.skyDawn.width}
          height={ASSETS.skyDawn.height}
          fetchPriority="high"
        />
      </div>
      <div ref={farRef} className="fallback-layer fallback-layer--far">
        <img
          src={ASSETS.mountainsFar.src}
          alt=""
          width={ASSETS.mountainsFar.width}
          height={ASSETS.mountainsFar.height}
        />
      </div>
      <div ref={cliffsRef} className="fallback-layer">
        <img
          src={ASSETS.cliffsPines.src}
          alt=""
          width={ASSETS.cliffsPines.width}
          height={ASSETS.cliffsPines.height}
        />
      </div>
      <div ref={swordsmanRef} className="fallback-layer fallback-layer--swordsman">
        <img
          src={ASSETS.swordsman.src}
          alt=""
          width={ASSETS.swordsman.width}
          height={ASSETS.swordsman.height}
        />
      </div>
      <div ref={mistRef} className="fallback-layer fallback-layer--mist">
        <img
          src={ASSETS.mist.src}
          alt=""
          width={ASSETS.mist.width}
          height={ASSETS.mist.height}
        />
      </div>
      <div className="fallback-scrim" />
    </div>
  );
}

