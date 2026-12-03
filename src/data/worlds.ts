import { ASSETS } from '../assets.js';

export type WorldLayerDepth = 'sky' | 'far' | 'mid' | 'near' | 'foreground';

export interface WorldLayerSpec {
  id: string;
  depth: WorldLayerDepth;
  src: string;
  portraitSrc?: string;
  width: number;
  height: number;
  /** Outgoing camera fly-through zoom factor */
  exitScale: number;
  /** Pointer / gyro parallax multiplier */
  pointerFactor: number;
  opacity?: number;
  objectPosition?: string;
  portraitPosition?: string;
  portraitScale?: number;
  cssClass?: string;
  /** Optional inline weather/atmosphere overlay tint */
  tint?: string;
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
        exitScale: 1.06,
        pointerFactor: 0.15,
        objectPosition: 'center center',
        portraitPosition: '36% center',
      },
      {
        id: 'home-far',
        depth: 'far',
        src: ASSETS.mountainsFar.src,
        portraitSrc: ASSETS.mountainsFar.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.14,
        pointerFactor: 0.35,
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
        exitScale: 1.38,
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
        exitScale: 1.62,
        pointerFactor: 0.95,
        cssClass: 'layer-swordsman',
      },
      {
        id: 'home-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.85,
        pointerFactor: 1.3,
        opacity: 0.55,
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
        src: ASSETS.skyDawn.src,
        portraitSrc: ASSETS.skyDawn.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.06,
        pointerFactor: 0.15,
        opacity: 0.55,
      },
      {
        id: 'about-far',
        depth: 'far',
        src: ASSETS.mountainsFar.src,
        portraitSrc: ASSETS.mountainsFar.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.14,
        pointerFactor: 0.35,
        opacity: 0.72,
      },
      {
        id: 'about-mid',
        depth: 'mid',
        src: ASSETS.academyHall.src,
        width: 1920,
        height: 1080,
        exitScale: 1.38,
        pointerFactor: 0.65,
        objectPosition: 'center 62%',
        portraitPosition: '50% 18%',
        portraitScale: 1.15,
      },
      {
        id: 'about-near',
        depth: 'near',
        src: ASSETS.bamboo.src,
        width: 1920,
        height: 1080,
        exitScale: 1.64,
        pointerFactor: 0.98,
        objectPosition: 'center center',
        portraitPosition: 'center 25%',
      },
      {
        id: 'about-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.85,
        pointerFactor: 1.3,
        opacity: 0.5,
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
        src: ASSETS.skyDawn.src,
        portraitSrc: ASSETS.skyDawn.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.06,
        pointerFactor: 0.14,
        opacity: 0.4,
      },
      {
        id: 'p1-far',
        depth: 'far',
        src: ASSETS.mountainsFar.src,
        portraitSrc: ASSETS.mountainsFar.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.14,
        pointerFactor: 0.34,
        opacity: 0.65,
      },
      {
        id: 'p1-mid',
        depth: 'mid',
        src: ASSETS.pavilion.src,
        width: 1920,
        height: 1080,
        exitScale: 1.36,
        pointerFactor: 0.6,
        opacity: 0.58,
        portraitPosition: '76% 32%',
      },
      {
        id: 'p1-near',
        depth: 'near',
        src: ASSETS.hallMedicine.src,
        width: 1920,
        height: 1080,
        exitScale: 1.62,
        pointerFactor: 0.95,
        portraitPosition: '68% 35%',
        portraitScale: 1.18,
      },
      {
        id: 'p1-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.85,
        pointerFactor: 1.3,
        opacity: 0.45,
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
        src: ASSETS.skyDawn.src,
        portraitSrc: ASSETS.skyDawn.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.06,
        pointerFactor: 0.14,
        opacity: 0.35,
      },
      {
        id: 'p2-far',
        depth: 'far',
        src: ASSETS.mountainsFar.src,
        portraitSrc: ASSETS.mountainsFar.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.14,
        pointerFactor: 0.34,
        opacity: 0.6,
      },
      {
        id: 'p2-mid',
        depth: 'mid',
        src: ASSETS.pavilion.src,
        width: 1920,
        height: 1080,
        exitScale: 1.36,
        pointerFactor: 0.6,
        opacity: 0.48,
        portraitPosition: '22% 32%',
      },
      {
        id: 'p2-near',
        depth: 'near',
        src: ASSETS.marketGems.src,
        width: 1920,
        height: 1080,
        exitScale: 1.64,
        pointerFactor: 0.96,
        portraitPosition: '76% 36%',
        portraitScale: 1.22,
      },
      {
        id: 'p2-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.85,
        pointerFactor: 1.3,
        opacity: 0.42,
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
        src: ASSETS.skyDawn.src,
        portraitSrc: ASSETS.skyDawn.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.06,
        pointerFactor: 0.14,
        opacity: 0.3,
      },
      {
        id: 'p3-far',
        depth: 'far',
        src: ASSETS.mountainsFar.src,
        portraitSrc: ASSETS.mountainsFar.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.14,
        pointerFactor: 0.34,
        opacity: 0.72,
      },
      {
        id: 'p3-mid',
        depth: 'mid',
        src: ASSETS.bamboo.src,
        width: 1920,
        height: 1080,
        exitScale: 1.36,
        pointerFactor: 0.6,
        opacity: 0.4,
      },
      {
        id: 'p3-near',
        depth: 'near',
        src: ASSETS.schoolhouse.src,
        width: 1920,
        height: 1080,
        exitScale: 1.62,
        pointerFactor: 0.96,
        portraitPosition: '74% 18%',
        portraitScale: 1.15,
      },
      {
        id: 'p3-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.85,
        pointerFactor: 1.3,
        opacity: 0.44,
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
        src: ASSETS.skyDawn.src,
        portraitSrc: ASSETS.skyDawn.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.06,
        pointerFactor: 0.14,
        opacity: 0.25,
      },
      {
        id: 'p4-far',
        depth: 'far',
        src: ASSETS.mountainsFar.src,
        portraitSrc: ASSETS.mountainsFar.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.14,
        pointerFactor: 0.34,
        opacity: 0.58,
      },
      {
        id: 'p4-mid',
        depth: 'mid',
        src: ASSETS.weapons.src,
        width: 1920,
        height: 1080,
        exitScale: 1.36,
        pointerFactor: 0.62,
        opacity: 0.52,
        portraitPosition: '82% 35%',
      },
      {
        id: 'p4-near',
        depth: 'near',
        src: ASSETS.arenaMartial.src,
        width: 1920,
        height: 1080,
        exitScale: 1.64,
        pointerFactor: 0.96,
        portraitPosition: 'center 38%',
        portraitScale: 1.15,
      },
      {
        id: 'p4-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.85,
        pointerFactor: 1.3,
        opacity: 0.4,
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
        src: ASSETS.nightPeaks.src,
        width: 1920,
        height: 1080,
        exitScale: 1.06,
        pointerFactor: 0.14,
        opacity: 0.92,
        portraitPosition: '76% 24%',
      },
      {
        id: 'skills-far',
        depth: 'far',
        src: ASSETS.mountainsFar.src,
        portraitSrc: ASSETS.mountainsFar.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.14,
        pointerFactor: 0.34,
        opacity: 0.38,
      },
      {
        id: 'skills-mid',
        depth: 'mid',
        src: ASSETS.weapons.src,
        width: 1920,
        height: 1080,
        exitScale: 1.38,
        pointerFactor: 0.65,
        opacity: 0.65,
        portraitPosition: '85% 42%',
      },
      {
        id: 'skills-near',
        depth: 'near',
        src: ASSETS.cliffsPines.src,
        portraitSrc: ASSETS.cliffsPines.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.62,
        pointerFactor: 0.92,
        opacity: 0.45,
      },
      {
        id: 'skills-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.85,
        pointerFactor: 1.3,
        opacity: 0.32,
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
        src: ASSETS.nightPeaks.src,
        width: 1920,
        height: 1080,
        exitScale: 1.06,
        pointerFactor: 0.14,
        opacity: 0.85,
        portraitPosition: '76% 24%',
      },
      {
        id: 'contact-far',
        depth: 'far',
        src: ASSETS.mountainsFar.src,
        portraitSrc: ASSETS.mountainsFar.portraitSrc,
        width: 1920,
        height: 1080,
        exitScale: 1.14,
        pointerFactor: 0.35,
        opacity: 0.36,
      },
      {
        id: 'contact-mid',
        depth: 'mid',
        src: ASSETS.teahouse.src,
        width: 1920,
        height: 1080,
        exitScale: 1.36,
        pointerFactor: 0.65,
        portraitPosition: '24% 40%',
        portraitScale: 1.24,
      },
      {
        id: 'contact-near',
        depth: 'near',
        src: ASSETS.teahouseLanterns.src,
        width: 1920,
        height: 1080,
        exitScale: 1.62,
        pointerFactor: 0.96,
        portraitPosition: '82% 28%',
        portraitScale: 1.16,
      },
      {
        id: 'contact-fg',
        depth: 'foreground',
        src: ASSETS.mist.src,
        width: 1920,
        height: 1080,
        exitScale: 1.85,
        pointerFactor: 1.3,
        opacity: 0.35,
      },
    ],
  },
];

export const HUD_WORLD_TARGETS: Record<'home' | 'about' | 'projects' | 'skills' | 'contact', number> = {
  home: 0.04,
  about: 0.165,
  projects: 0.295, // lands cleanly in the first Projects mini-world (Healer's Medicine Hall)
  skills: 0.80,
  contact: 0.955,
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
  { t: 0.0, skyTop: [232, 221, 198], skyBottom: [238, 211, 158], fog: [239, 232, 216], glow: 0.35, isNight: 0 }, // Dawn gold
  { t: 0.18, skyTop: [204, 224, 210], skyBottom: [232, 236, 216], fog: [222, 232, 220], glow: 0.22, isNight: 0 }, // Soft green daylight
  { t: 0.42, skyTop: [219, 146, 108], skyBottom: [241, 189, 134], fog: [235, 195, 166], glow: 0.52, isNight: 0.12 }, // Red-orange dusk
  { t: 0.65, skyTop: [132, 74, 88], skyBottom: [216, 126, 98], fog: [186, 136, 132], glow: 0.68, isNight: 0.42 }, // Deep crimson twilight
  { t: 0.84, skyTop: [17, 25, 46], skyBottom: [38, 49, 82], fog: [32, 42, 68], glow: 0.88, isNight: 0.92 }, // Indigo night
  { t: 1.0, skyTop: [11, 16, 31], skyBottom: [29, 36, 61], fog: [24, 30, 50], glow: 1.0, isNight: 1.0 }, // Lantern teahouse night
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
    mistTint: `radial-gradient(ellipse at center, ${fogColor} 0%, ${skyBottom} 72%, transparent 100%)`,
    lanternGlow,
    nightFactor,
    sunOpacity: Math.max(0, 1 - p * 1.45),
    moonOpacity: Math.max(0, Math.min(1, (p - 0.62) / 0.25)),
    celestialX: 28 + p * 48,
    celestialY: 22 + Math.sin(p * Math.PI) * -6,
  };
}
