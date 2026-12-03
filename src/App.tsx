import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ASSETS } from './assets.js';
import { CONTENT } from './content.js';
import { HUD_WORLD_TARGETS, STORY_WORLDS } from './data/worlds';
import { useReducedMotion } from './hooks/useReducedMotion';
import { usePreload } from './hooks/usePreload';
import { useLenis } from './hooks/useLenis';
import { WindField } from './wind/WindField';
import { Loader } from './components/Loader';
import { Hud } from './components/Hud';
import { StoryStage } from './components/StoryStage';

gsap.registerPlugin(ScrollTrigger);

function detectLowPower(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const lowMem = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2;
  const lowCores = typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2;
  const narrow = typeof window !== 'undefined' && window.innerWidth <= 480;
  return lowMem || lowCores || narrow;
}

export function App() {
  const reducedMotion = useReducedMotion();
  const [isLowPower] = useState<boolean>(() => detectLowPower());
  const [progress, setProgress] = useState<number>(0);
  const [pointerOffset, setPointerOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [gyroEnabled, setGyroEnabled] = useState(false);

  const windField = useMemo(() => new WindField(), []);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const targetPtrRef = useRef({ x: 0, y: 0 });
  const smoothPtrRef = useRef({ x: 0, y: 0 });

  const heroUrls = useMemo(
    () => [
      ASSETS.skyDawn.src,
      ASSETS.mountainsFar.src,
      ASSETS.cliffsPines.src,
      ASSETS.swordsman.src,
      ASSETS.mist.src,
    ],
    []
  );

  const { progress: loadPct, done } = usePreload(heroUrls, 600);
  const { scrollToTarget } = useLenis(reducedMotion);

  // Single master GSAP ScrollTrigger timeline over one long continuous scroll track
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: reducedMotion ? false : 0.75,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          setProgress(self.progress);
        },
      });
    });

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      ctx.revert();
    };
  }, [reducedMotion]);

  // Pointer, touch-drag & smoothed parallax + wind gust loop
  useEffect(() => {
    let lastX: number | null = null;
    let lastY: number | null = null;
    let rafId = 0;

    const feedInput = (clientX: number, clientY: number, gain = 1.0) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const nx = clientX / w;
      const ny = 1 - clientY / h;

      targetPtrRef.current = {
        x: (nx - 0.5) * 2,
        y: (clientY / h - 0.5) * 2,
      };

      if (lastX !== null && lastY !== null) {
        windField.addGust(nx, ny, (nx - lastX) * 30 * gain, (ny - lastY) * 30 * gain, 1.0);
      } else {
        windField.addGust(nx, ny, 0.35, 0.08, 0.6);
      }
      lastX = nx;
      lastY = ny;
    };

    const onPointerMove = (e: PointerEvent) => feedInput(e.clientX, e.clientY, 1.0);
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) {
        lastX = e.touches[0].clientX / (window.innerWidth || 1);
        lastY = 1 - e.touches[0].clientY / (window.innerHeight || 1);
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) feedInput(e.touches[0].clientX, e.touches[0].clientY, 1.4);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    const tick = () => {
      if (!reducedMotion) {
        const sx = smoothPtrRef.current.x + (targetPtrRef.current.x - smoothPtrRef.current.x) * 0.08;
        const sy = smoothPtrRef.current.y + (targetPtrRef.current.y - smoothPtrRef.current.y) * 0.08;
        if (Math.abs(sx - smoothPtrRef.current.x) > 0.002 || Math.abs(sy - smoothPtrRef.current.y) > 0.002) {
          smoothPtrRef.current = { x: sx, y: sy };
          setPointerOffset({ x: sx, y: sy });
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      windField.dispose();
    };
  }, [windField, reducedMotion]);

  // Optional gyroscope parallax (auto-enabled on Android/desktop if available, or requested on iOS)
  useEffect(() => {
    if (!gyroEnabled || reducedMotion) return;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (typeof e.gamma !== 'number' || typeof e.beta !== 'number') return;
      const gx = Math.max(-1, Math.min(1, e.gamma / 30));
      const gy = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      targetPtrRef.current = { x: gx, y: gy };
      windField.addGust(0.5 + gx * 0.3, 0.5 - gy * 0.3, gx * 0.6, -gy * 0.4, 0.5);
    };
    window.addEventListener('deviceorientation', onOrient, { passive: true });
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, [gyroEnabled, reducedMotion, windField]);

  const handleRequestGyro = useCallback(async () => {
    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (DevOrient && typeof DevOrient.requestPermission === 'function') {
      try {
        const res = await DevOrient.requestPermission();
        if (res === 'granted') setGyroEnabled(true);
      } catch {
        setGyroEnabled(false);
      }
    } else {
      setGyroEnabled((prev) => !prev);
    }
  }, []);

  const flyToProgress = useCallback(
    (targetProgress: number) => {
      const track = trackRef.current;
      if (!track) return;
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      scrollToTarget(Math.round(targetProgress * maxScroll));
    },
    [scrollToTarget]
  );

  const handleNavigate = useCallback(
    (id: 'home' | 'about' | 'projects' | 'skills' | 'contact') => {
      flyToProgress(HUD_WORLD_TARGETS[id] ?? 0);
    },
    [flyToProgress]
  );

  const handleFlyToWorldIndex = useCallback(
    (idx: number) => {
      const span = 1 / STORY_WORLDS.length;
      flyToProgress(idx * span + span * 0.35);
    },
    [flyToProgress]
  );

  const activeIdx = Math.min(STORY_WORLDS.length - 1, Math.max(0, Math.floor(progress * STORY_WORLDS.length)));
  const activeWorld = STORY_WORLDS[activeIdx];

  return (
    <>
      <Loader progress={loadPct} done={done} initials={CONTENT.owner.initials} />

      <Hud
        activeHudId={activeWorld.hudId}
        activeWorldId={activeWorld.id}
        progress={progress}
        onNavigate={handleNavigate}
        onFlyToWorldIndex={handleFlyToWorldIndex}
        gyroEnabled={gyroEnabled}
        onRequestGyro={handleRequestGyro}
      />

      <main id="main-story" className="story-main">
        <StoryStage
          progress={progress}
          reducedMotion={reducedMotion}
          isLowPower={isLowPower}
          windField={windField}
          pointerOffset={pointerOffset}
          onFlyToWorld={handleFlyToWorldIndex}
        />

        {/* Continuous scroll track driving the single master ScrollTrigger */}
        <div ref={trackRef} className="story-scroll-track" aria-hidden="true" />
      </main>
    </>
  );
}

export default App;
