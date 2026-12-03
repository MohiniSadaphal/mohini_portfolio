import { ASSETS } from '../assets.js';

export type WorldLayerDepth = 'sky' | 'far' | 'mid' | 'near' | 'foreground';

export interface WorldLayerSpec {
  id: string;
  depth: WorldLayerDepth;
  src: string;
  portraitSrc?: string;
  width: number;
  height: number;
  exitScale: number;
  pointerFactor: number;
  opacity?: number;
  objectPosition?: string;
  portraitPosition?: string;
  cssClass?: string;
}

export type WeatherKind = 'dawn-breeze' | 'jade-pollen' | 'ember-dusk' | 'snow-ash' | 'starlight-fireflies';

export interface StoryWorld {
  id: string;
  hudId: 'home' | 'about' | 'projects' | 'skills' | 'contact';
  label: string;
  eyebrow: string;
  projectIndex?: number;
  weather: WeatherKind;
  layers: WorldLayerSpec[];
}

export const STORY_WORLDS: StoryWorld[] = [
  {
    id: 'home',
    hudId: 'home',
    label: 'Home',
    eyebrow: 'World I · Cliff Above the Clouds',
    weather: 'dawn-breeze',
    layers: [
      {
        id: 'home-sky',
        depth: 'sky',
        src: ASSETS.skyDawn.src,
        portraitSrc: ASSETS.skyDawn.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.08,
        pointerFactor: 0.14,
        portraitPosition: '36% center',
      },
      {
        id: 'home-far',
        depth: 'far',
        src: ASSETS.mountainsFar.src,
        portraitSrc: ASSETS.mountainsFar.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.18,
        pointerFactor: 0.34,
        objectPosition: 'center bottom',
        portraitPosition: 'center 42%',
      },
      {
        id: 'home-mid',
        depth: 'mid',
        src: ASSETS.cliffsPines.src,
        portraitSrc: ASSETS.cliffsPines.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.42,
        pointerFactor: 0.65,
        objectPosition: 'center bottom',
        portraitPosition: 'center 46%',
      },
      {
        id: 'home-near',
        depth: 'near',
        src: ASSETS.swordsman.src,
        width: 960,
        height: 1080,
        exitScale: 1.68,
        pointerFactor: 0.96,
        cssClass: 'layer-swordsman',
      },
      {
        id: 'home-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.88,
        pointerFactor: 1.3,
        opacity: 0.5,
      },
    ],
  },
  {
    id: 'about',
    hudId: 'about',
    label: 'About',
    eyebrow: 'World II · Bamboo Academy Courtyard',
    weather: 'jade-pollen',
    layers: [
      {
        id: 'about-sky',
        depth: 'sky',
        src: ASSETS.worldAcademy.src,
        portraitSrc: ASSETS.worldAcademy.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.08,
        pointerFactor: 0.18,
        portraitPosition: '68% 26%',
      },
      {
        id: 'about-far',
        depth: 'far',
        src: ASSETS.mountainsFar.src,
        portraitSrc: ASSETS.mountainsFar.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.2,
        pointerFactor: 0.36,
        opacity: 0.25,
      },
      {
        id: 'about-mid',
        depth: 'mid',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.42,
        pointerFactor: 0.62,
        opacity: 0.36,
      },
      {
        id: 'about-near',
        depth: 'near',
        src: ASSETS.bamboo.src,
        width: 1920,
        height: 1080,
        exitScale: 1.66,
        pointerFactor: 0.96,
        opacity: 0.68,
      },
      {
        id: 'about-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.88,
        pointerFactor: 1.3,
        opacity: 0.42,
      },
    ],
  },
  {
    id: 'proj-chest',
    hudId: 'projects',
    label: 'Medicine Hall',
    eyebrow: 'Cloud Pavilion I · Healer’s Medicine Hall',
    projectIndex: 0,
    weather: 'ember-dusk',
    layers: [
      {
        id: 'p1-sky',
        depth: 'sky',
        src: ASSETS.worldMedicine.src,
        portraitSrc: ASSETS.worldMedicine.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.08,
        pointerFactor: 0.18,
        portraitPosition: '76% 30%',
      },
      {
        id: 'p1-far',
        depth: 'far',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.2,
        pointerFactor: 0.36,
        opacity: 0.28,
      },
      {
        id: 'p1-mid',
        depth: 'mid',
        src: ASSETS.pavilion.src,
        width: 1920,
        height: 1080,
        exitScale: 1.4,
        pointerFactor: 0.6,
        opacity: 0.14,
      },
      {
        id: 'p1-near',
        depth: 'near',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.64,
        pointerFactor: 0.92,
        opacity: 0.32,
      },
      {
        id: 'p1-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.88,
        pointerFactor: 1.3,
        opacity: 0.34,
      },
    ],
  },
  {
    id: 'proj-diamond',
    hudId: 'projects',
    label: 'Lantern Market',
    eyebrow: 'Cloud Pavilion II · Gem Merchant’s Market',
    projectIndex: 1,
    weather: 'ember-dusk',
    layers: [
      {
        id: 'p2-sky',
        depth: 'sky',
        src: ASSETS.worldMarket.src,
        portraitSrc: ASSETS.worldMarket.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.08,
        pointerFactor: 0.18,
        portraitPosition: '78% 28%',
      },
      {
        id: 'p2-far',
        depth: 'far',
        src: ASSETS.mountainsFar.src,
        portraitSrc: ASSETS.mountainsFar.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.2,
        pointerFactor: 0.35,
        opacity: 0.22,
      },
      {
        id: 'p2-mid',
        depth: 'mid',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.4,
        pointerFactor: 0.62,
        opacity: 0.34,
      },
      {
        id: 'p2-near',
        depth: 'near',
        src: ASSETS.teahouseLanterns.src,
        width: 1920,
        height: 1080,
        exitScale: 1.64,
        pointerFactor: 0.95,
        opacity: 0.35,
      },
      {
        id: 'p2-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.88,
        pointerFactor: 1.3,
        opacity: 0.32,
      },
    ],
  },
  {
    id: 'proj-chatbot',
    hudId: 'projects',
    label: 'Village School',
    eyebrow: 'Cloud Pavilion III · Mountain Schoolhouse',
    projectIndex: 2,
    weather: 'snow-ash',
    layers: [
      {
        id: 'p3-sky',
        depth: 'sky',
        src: ASSETS.worldSchoolhouse.src,
        portraitSrc: ASSETS.worldSchoolhouse.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.08,
        pointerFactor: 0.18,
        portraitPosition: '74% 34%',
      },
      {
        id: 'p3-far',
        depth: 'far',
        src: ASSETS.mountainsFar.src,
        portraitSrc: ASSETS.mountainsFar.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.2,
        pointerFactor: 0.35,
        opacity: 0.24,
      },
      {
        id: 'p3-mid',
        depth: 'mid',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.4,
        pointerFactor: 0.62,
        opacity: 0.32,
      },
      {
        id: 'p3-near',
        depth: 'near',
        src: ASSETS.bamboo.src,
        width: 1920,
        height: 1080,
        exitScale: 1.64,
        pointerFactor: 0.95,
        opacity: 0.24,
      },
      {
        id: 'p3-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.88,
        pointerFactor: 1.3,
        opacity: 0.34,
      },
    ],
  },
  {
    id: 'proj-stem',
    hudId: 'projects',
    label: 'Martial Arena',
    eyebrow: 'Cloud Pavilion IV · Martial Training Arena',
    projectIndex: 3,
    weather: 'ember-dusk',
    layers: [
      {
        id: 'p4-sky',
        depth: 'sky',
        src: ASSETS.worldArena.src,
        portraitSrc: ASSETS.worldArena.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.08,
        pointerFactor: 0.18,
        portraitPosition: '70% 34%',
      },
      {
        id: 'p4-far',
        depth: 'far',
        src: ASSETS.mountainsFar.src,
        portraitSrc: ASSETS.mountainsFar.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.2,
        pointerFactor: 0.35,
        opacity: 0.2,
      },
      {
        id: 'p4-mid',
        depth: 'mid',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.42,
        pointerFactor: 0.62,
        opacity: 0.32,
      },
      {
        id: 'p4-near',
        depth: 'near',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.64,
        pointerFactor: 0.94,
        opacity: 0.22,
      },
      {
        id: 'p4-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.88,
        pointerFactor: 1.3,
        opacity: 0.32,
      },
    ],
  },
  {
    id: 'skills',
    hudId: 'skills',
    label: 'Skills',
    eyebrow: 'World IV · Moonlit Qi Constellation',
    weather: 'starlight-fireflies',
    layers: [
      {
        id: 'skills-sky',
        depth: 'sky',
        src: ASSETS.worldNightsky.src,
        portraitSrc: ASSETS.worldNightsky.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.08,
        pointerFactor: 0.16,
        portraitPosition: '70% 24%',
      },
      {
        id: 'skills-far',
        depth: 'far',
        src: ASSETS.mountainsFar.src,
        portraitSrc: ASSETS.mountainsFar.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.18,
        pointerFactor: 0.35,
        opacity: 0.24,
      },
      {
        id: 'skills-mid',
        depth: 'mid',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.4,
        pointerFactor: 0.62,
        opacity: 0.28,
      },
      {
        id: 'skills-near',
        depth: 'near',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.64,
        pointerFactor: 0.92,
        opacity: 0.22,
      },
      {
        id: 'skills-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.88,
        pointerFactor: 1.3,
        opacity: 0.26,
      },
    ],
  },
  {
    id: 'contact',
    hudId: 'contact',
    label: 'Contact',
    eyebrow: 'World V · Lantern-Lit Teahouse',
    weather: 'starlight-fireflies',
    layers: [
      {
        id: 'contact-sky',
        depth: 'sky',
        src: ASSETS.worldTeahouse.src,
        portraitSrc: ASSETS.worldTeahouse.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.08,
        pointerFactor: 0.16,
        portraitPosition: '72% 28%',
      },
      {
        id: 'contact-far',
        depth: 'far',
        src: ASSETS.mountainsFar.src,
        portraitSrc: ASSETS.mountainsFar.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.18,
        pointerFactor: 0.34,
        opacity: 0.2,
      },
      {
        id: 'contact-mid',
        depth: 'mid',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.4,
        pointerFactor: 0.6,
        opacity: 0.28,
      },
      {
        id: 'contact-near',
        depth: 'near',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.62,
        pointerFactor: 0.94,
        opacity: 0.24,
      },
      {
        id: 'contact-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.88,
        pointerFactor: 1.3,
        opacity: 0.26,
      },
    ],
  },
];

export const HUD_WORLD_TARGETS: Record<'home' | 'about' | 'projects' | 'skills' | 'contact', number> = {
  home: 0.04,
  about: 0.175,
  projects: 0.30,
  skills: 0.80,
  contact: 0.96,
};

interface LightKeyframe {
  t: number;
  skyTop: [number, number, number];
  skyBottom: [number, number, number];
  fog: [number, number, number];
  glow: number;
  isNight: number;
}

const KEYFRAMES: LightKeyframe[] = [
  { t: 0.0, skyTop: [232, 221, 198], skyBottom: [238, 211, 158], fog: [239, 232, 216], glow: 0.35, isNight: 0 },
  { t: 0.18, skyTop: [204, 224, 210], skyBottom: [232, 236, 216], fog: [222, 232, 220], glow: 0.22, isNight: 0 },
  { t: 0.42, skyTop: [219, 146, 108], skyBottom: [241, 189, 134], fog: [235, 195, 166], glow: 0.52, isNight: 0.12 },
  { t: 0.65, skyTop: [132, 74, 88], skyBottom: [216, 126, 98], fog: [186, 136, 132], glow: 0.68, isNight: 0.42 },
  { t: 0.84, skyTop: [17, 25, 46], skyBottom: [38, 49, 82], fog: [32, 42, 68], glow: 0.88, isNight: 0.92 },
  { t: 1.0, skyTop: [11, 16, 31], skyBottom: [29, 36, 61], fog: [24, 30, 50], glow: 1.0, isNight: 1.0 },
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpRgb(c1: [number, number, number], c2: [number, number, number], t: number): string {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

export interface ContinuousLighting {
  skyGradient: string;
  fogColor: string;
  mistTint: string;
  lanternGlow: number;
  nightFactor: number;
  sunOpacity: number;
  moonOpacity: number;
  celestialX: number;
  celestialY: number;
}

export function interpolateLighting(progress: number): ContinuousLighting {
  const p = Math.min(1, Math.max(0, progress));
  let k0 = KEYFRAMES[0];
  let k1 = KEYFRAMES[KEYFRAMES.length - 1];

  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (p >= KEYFRAMES[i].t && p <= KEYFRAMES[i + 1].t) {
      k0 = KEYFRAMES[i];
      k1 = KEYFRAMES[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, k1.t - k0.t);
  const u = (p - k0.t) / span;

  const skyTop = lerpRgb(k0.skyTop, k1.skyTop, u);
  const skyBottom = lerpRgb(k0.skyBottom, k1.skyBottom, u);
  const fogColor = lerpRgb(k0.fog, k1.fog, u);
  const lanternGlow = lerp(k0.glow, k1.glow, u);
  const nightFactor = lerp(k0.isNight, k1.isNight, u);

  return {
    skyGradient: `linear-gradient(180deg, ${skyTop} 0%, ${skyBottom} 100%)`,
    fogColor,
    mistTint: `radial-gradient(ellipse at center, ${fogColor} 0%, ${skyBottom} 74%, transparent 100%)`,
    lanternGlow,
    nightFactor,
    sunOpacity: Math.max(0, 1 - p * 2.2),
    moonOpacity: 0, // Night sky paintings already render the luminous moon cleanly
    celestialX: 28 + p * 44,
    celestialY: 22 + Math.sin(p * Math.PI) * -5,
  };
}
