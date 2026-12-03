import { useEffect, useRef } from 'react';
import { WindField } from '../wind/WindField';
import { WeatherKind } from '../data/worlds';

interface WindOverlayProps {
  windField: WindField;
  weather: WeatherKind;
  isLowPower: boolean;
  reducedMotion: boolean;
  onSkipIntro?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
  alpha: number;
  kind: 'leaf' | 'petal' | 'wisp' | 'firefly';
  phase: number;
}

/**
 * Lightweight 60fps 2D Canvas overlay for wind-driven leaves, petals, fireflies,
 * and cursor-reactive mist wisps. Automatically scales particle count for mobile/low-power.
 */
export function WindOverlay({ windField, weather, isLowPower, reducedMotion }: WindOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const weatherRef = useRef<WeatherKind>(weather);
  weatherRef.current = weather;

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particleCount = isLowPower ? 20 : 44;
    const particles: Particle[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, isLowPower ? 1 : 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    for (let i = 0; i < particleCount; i++) {
      const r = i % 4;
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: 18 + Math.random() * 24,
        vy: 8 + Math.random() * 14,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 1.6,
        size: r === 2 ? 42 + Math.random() * 48 : 7 + Math.random() * 7,
        alpha: r === 2 ? 0.14 : 0.48 + Math.random() * 0.25,
        kind: r === 2 ? 'wisp' : r === 1 ? 'petal' : 'leaf',
        phase: Math.random() * Math.PI * 2,
      });
    }

    let rafId = 0;
    let prevTime = performance.now();
    let isPaused = document.hidden;

    const frame = () => {
      if (isPaused) {
        rafId = 0;
        return;
      }

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) * 0.001));
      prevTime = now;
      const tSec = now * 0.001;

      const w = window.innerWidth;
      const h = window.innerHeight;
      windField.step(dt, tSec);

      ctx.clearRect(0, 0, w, h);

      const curWeather = weatherRef.current;
      const isNightWeather = curWeather === 'starlight-fireflies';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const nx = p.x / Math.max(1, w);
        const ny = 1 - p.y / Math.max(1, h);
        const [wvx, wvy] = windField.sample(nx, ny);

        // Fade particles out smoothly over the panel area so leaves and mist never hide text
        const inDesktopPanel = w >= 1024 ? nx > 0.14 && nx < 0.78 && ny > 0.16 && ny < 0.74 : nx > 0.06 && nx < 0.94 && ny > 0.08 && ny < 0.56;
        const safeAlpha = inDesktopPanel ? 0.0 : 1.0;

        if (p.kind === 'wisp') {
          p.vx += (wvx * 55 - p.vx * 1.2) * dt;
          p.vy += (-wvy * 35 - p.vy * 1.2) * dt;
          p.x += (p.vx + 10) * dt;
          p.y += p.vy * dt;

          // Part mist wisps gently away from active pointer
          if (windField.pointerActive) {
            const px = windField.pointerX * w;
            const py = (1 - windField.pointerY) * h;
            const dx = p.x - px;
            const dy = p.y - py;
            const dist = Math.hypot(dx, dy);
            if (dist < 160 && dist > 1) {
              const push = (1 - dist / 160) * 140 * dt;
              p.x += (dx / dist) * push;
              p.y += (dy / dist) * push;
            }
          }
        } else {
          const swirl = Math.sin(tSec * 1.3 + p.phase) * 14;
          p.vx += (wvx * 95 + swirl - p.vx * 1.4) * dt;
          p.vy += (-wvy * 70 + 18 - p.vy * 1.4) * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += (p.vrot + wvx * 1.5) * dt;
        }

        if (p.x > w + 80) p.x = -70;
        if (p.x < -80) p.x = w + 70;
        if (p.y > h + 80) p.y = -60;
        if (p.y < -80) p.y = h + 60;

        ctx.save();
        ctx.translate(p.x, p.y);

        if (p.kind === 'wisp') {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
          grad.addColorStop(0, `rgba(239, 232, 216, ${(p.alpha * safeAlpha).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(239, 232, 216, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (isNightWeather && i % 2 === 0) {
          const pulse = 0.55 + 0.45 * Math.sin(tSec * 3.2 + p.phase);
          ctx.fillStyle = `rgba(242, 206, 114, ${(0.72 * pulse * safeAlpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha * safeAlpha;
          ctx.fillStyle =
            p.kind === 'petal'
              ? curWeather === 'ember-dusk'
                ? '#c4422a'
                : '#b3261e'
              : curWeather === 'jade-pollen'
                ? '#3f6b63'
                : '#2a2923';
          ctx.beginPath();
          ctx.moveTo(-p.size * 0.55, 0);
          ctx.quadraticCurveTo(0, -p.size * 0.42, p.size * 0.6, 0);
          ctx.quadraticCurveTo(0, p.size * 0.42, -p.size * 0.55, 0);
          ctx.fill();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      isPaused = document.hidden;
      if (!isPaused) {
        prevTime = performance.now();
        if (rafId === 0) rafId = window.requestAnimationFrame(frame);
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    if (!isPaused) rafId = window.requestAnimationFrame(frame);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [windField, isLowPower, reducedMotion]);

  if (reducedMotion) return null;

  return <canvas ref={canvasRef} className="wind-overlay-canvas" aria-hidden="true" />;
}
