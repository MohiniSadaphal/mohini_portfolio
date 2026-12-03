import { useEffect, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

export interface WorldCapabilities {
  use3D: boolean;
  reducedMotion: boolean;
  isLowEnd: boolean;
  webglSupported: boolean;
}

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

function detectLowEnd(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const lowMem = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2;
  const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;
  return lowMem || lowCores;
}

export function useWorldCapabilities(): WorldCapabilities {
  const reducedMotion = useReducedMotion();
  const [webglSupported] = useState<boolean>(() => detectWebGL());
  const [isLowEnd] = useState<boolean>(() => detectLowEnd());
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const onLost = () => setContextLost(true);
    window.addEventListener('webglcontextlost', onLost);
    return () => window.removeEventListener('webglcontextlost', onLost);
  }, []);

  const use3D = webglSupported && !isLowEnd && !reducedMotion && !contextLost;

  return {
    use3D,
    reducedMotion,
    isLowEnd,
    webglSupported,
  };
}

