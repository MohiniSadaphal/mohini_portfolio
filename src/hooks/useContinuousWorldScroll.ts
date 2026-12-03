import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface UseContinuousWorldScrollOptions {
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  onActiveChange: (id: string) => void;
}

export function useContinuousWorldScroll({
  progressRef,
  reducedMotion,
  onActiveChange,
}: UseContinuousWorldScrollOptions) {
  useEffect(() => {
    const main = document.querySelector<HTMLElement>('.portfolio-main');
    const scenes = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'));
    if (!main || scenes.length === 0) return;

    if (reducedMotion) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute('data-scene');
              if (id) onActiveChange(id);
            }
          }
        },
        { threshold: 0.35 }
      );
      scenes.forEach((s) => observer.observe(s));
      return () => observer.disconnect();
    }

    const ctx = gsap.context(() => {
      // Single continuous scrubbed ScrollTrigger advancing the 3D spline camera (no pinned scenes)
      ScrollTrigger.create({
        trigger: main,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progressRef.current = self.progress;
        },
      });

      // Active section tracking + scroll-reveal panels per station
      scenes.forEach((scene, index) => {
        const sceneId = scene.getAttribute('data-scene') || 'home';

        ScrollTrigger.create({
          trigger: scene,
          start: 'top 45%',
          end: 'bottom 45%',
          onEnter: () => onActiveChange(sceneId),
          onEnterBack: () => onActiveChange(sceneId),
        });

        if (index > 0) {
          const panels = scene.querySelectorAll<HTMLElement>('[data-reveal-panel]');
          const lines = scene.querySelectorAll<HTMLElement>('[data-reveal-line]');

          if (panels.length > 0) {
            gsap.fromTo(
              panels,
              { y: 28, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.65,
                stagger: 0.08,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: scene,
                  start: 'top 76%',
                  once: true,
                },
              }
            );
          }

          if (lines.length > 0) {
            gsap.fromTo(
              lines,
              { y: 18, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.5,
                stagger: 0.06,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: scene,
                  start: 'top 76%',
                  once: true,
                },
              }
            );
          }
        }

        const counters = scene.querySelectorAll<HTMLElement>('[data-count-to]');
        if (counters.length > 0) {
          ScrollTrigger.create({
            trigger: scene,
            start: 'top 72%',
            once: true,
            onEnter: () => {
              counters.forEach((el) => {
                const target = Number(el.dataset.countTo || 0);
                const suffix = el.dataset.countSuffix || '';
                const decimals = Number(el.dataset.countDecimals || 0);
                const obj = { val: 0 };
                gsap.to(obj, {
                  val: target,
                  duration: 1.1,
                  ease: 'power2.out',
                  onUpdate: () => {
                    const formatted = decimals > 0 ? obj.val.toFixed(decimals) : String(Math.round(obj.val));
                    el.textContent = `${formatted}${suffix}`;
                  },
                });
              });
            },
          });
        }

        const stamp = scene.querySelector<HTMLElement>('[data-seal-stamp]');
        if (stamp) {
          ScrollTrigger.create({
            trigger: scene,
            start: 'top 72%',
            once: true,
            onEnter: () => {
              const stampTl = gsap.timeline();
              stampTl
                .fromTo(
                  stamp,
                  { scale: 1.4, opacity: 0, rotation: -12 },
                  { scale: 1, opacity: 1, rotation: -3, duration: 0.34, ease: 'power3.in' }
                )
                .to(stamp, { x: -3, y: 2, duration: 0.05 })
                .to(stamp, { x: 3, y: -1, duration: 0.05 })
                .to(stamp, { x: 0, y: 0, duration: 0.06 });
            },
          });
        }
      });
    });

    const handleResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      ctx.revert();
    };
  }, [progressRef, reducedMotion, onActiveChange]);
}

