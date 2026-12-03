import { useEffect, useState } from 'react';

export function usePreload(urls: string[], minDisplayMs = 600) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const startTime = performance.now();
    const total = urls.length;

    if (total === 0) {
      const timer = window.setTimeout(() => {
        if (!cancelled) {
          setProgress(100);
          setDone(true);
        }
      }, minDisplayMs);
      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }

    let loaded = 0;

    const markOne = () => {
      loaded += 1;
      if (cancelled) return;
      const pct = Math.round((loaded / total) * 100);
      setProgress(pct);

      if (loaded >= total) {
        const elapsed = performance.now() - startTime;
        const remaining = Math.max(0, minDisplayMs - elapsed);
        window.setTimeout(() => {
          if (!cancelled) setDone(true);
        }, remaining);
      }
    };

    urls.forEach((src) => {
      const img = new Image();
      img.onload = markOne;
      img.onerror = markOne;
      img.src = src;
    });

    const safetyTimeout = window.setTimeout(() => {
      if (!cancelled) {
        setProgress(100);
        setDone(true);
      }
    }, 3200);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimeout);
    };
  }, [urls, minDisplayMs]);

  return { progress, done };
}

