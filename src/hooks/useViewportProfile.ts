import { useEffect, useState } from 'react';

interface ViewportProfile {
  isMobile: boolean;
  lowMemory: boolean;
}

export function useViewportProfile(): ViewportProfile {
  const [profile, setProfile] = useState<ViewportProfile>(() => {
    const isMobile = typeof window !== 'undefined' ? window.innerWidth < 980 : false;
    const mem = typeof navigator !== 'undefined' ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory : undefined;
    const lowMemory = typeof mem === 'number' && mem <= 2;
    return { isMobile, lowMemory };
  });

  useEffect(() => {
    const onResize = () => {
      const isMobile = window.innerWidth < 980;
      const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
      const lowMemory = typeof mem === 'number' && mem <= 2;
      setProfile((prev) =>
        prev.isMobile === isMobile && prev.lowMemory === lowMemory
          ? prev
          : { isMobile, lowMemory }
      );
    };

    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return profile;
}

