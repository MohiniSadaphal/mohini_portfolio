import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ASSETS } from '../assets.js';
import { WindField } from '../wind/WindField';

interface WorldCanvasProps {
  progressRef: React.MutableRefObject<number>;
}

const VERTEX_SHADER = `
  uniform sampler2D uWindMap;
  uniform float uTime;
  uniform float uWindMode;
  uniform float uWindStrength;
  uniform float uWindAnchorY;

  varying vec2 vUv;
  varying float vViewDist;

  void main() {
    vUv = uv;
    vec3 pos = position;

    if (uWindMode > 0.5) {
      // Sample wind velocity field at the vertex's approximate screen UV
      vec4 clipPos = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      vec2 screenUv = clamp((clipPos.xy / max(clipPos.w, 0.001)) * 0.5 + 0.5, 0.0, 1.0);
      vec4 windTex = texture2D(uWindMap, screenUv);
      vec2 windVel = (windTex.rg - 0.5) * 3.0;
      float windSpeed = windTex.b;

      if (uWindMode < 1.5) {
        // Mode 1: Bend pines and bamboo while keeping cliff/root base anchored
        float heightMask = smoothstep(uWindAnchorY, 0.96, uv.y);
        float bend = pow(heightMask, 1.45);
        float gustWave = sin(uTime * 1.9 + uv.x * 4.5 + uv.y * 2.2) * 0.16;
        pos.x += (windVel.x * 1.15 + gustWave) * bend * uWindStrength;
        pos.y += windVel.y * 0.32 * bend * uWindStrength;
        pos.z += (windVel.x * 0.35 + cos(uTime * 1.4 + uv.x * 3.0) * 0.12) * bend * uWindStrength;
      } else {
        // Mode 2: Ripple swordsman's flowing cloak and hair ribbon while feet stay planted
        float bodyMask = smoothstep(0.16, 0.88, uv.y);
        float trailMask = mix(0.28, 1.0, smoothstep(0.68, 0.14, uv.x));
        float hairBoost = smoothstep(0.66, 0.86, uv.y);
        float mask = bodyMask * max(trailMask, hairBoost * 0.95);

        float wave1 = sin(uv.y * 11.5 - uTime * 4.4 + uv.x * 5.2);
        float wave2 = cos(uv.y * 7.2 - uTime * 2.9 - uv.x * 3.4);
        float ripple = (wave1 * 0.65 + wave2 * 0.35) * (0.14 + windSpeed * 0.42);

        pos.x += (ripple + windVel.x * 0.42) * mask * uWindStrength;
        pos.z += (wave1 * 0.16 * (0.4 + windSpeed) + windVel.y * 0.15) * mask * uWindStrength;
      }
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewDist = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

// Single-pass distance-based soft Depth-of-Field blur + exponential ink-paper fog.
const FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform vec2 uTexelSize;
  uniform float uOpacity;
  uniform float uFocusDist;
  uniform float uFocusRange;
  uniform float uMaxBlur;
  uniform float uBlurScale;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uApplyFog;
  uniform float uEdgeFade;

  varying vec2 vUv;
  varying float vViewDist;

  vec4 sampleDof(vec2 uv, float radiusPx) {
    vec4 center = texture2D(uMap, uv);
    if (radiusPx < 0.15) {
      return center;
    }

    vec2 stepUv = uTexelSize * radiusPx;
    vec4 acc = vec4(center.rgb * center.a, center.a) * 0.24;

    vec2 offsets[8];
    offsets[0] = vec2( 1.0,  0.0);
    offsets[1] = vec2(-1.0,  0.0);
    offsets[2] = vec2( 0.0,  1.0);
    offsets[3] = vec2( 0.0, -1.0);
    offsets[4] = vec2( 0.707,  0.707);
    offsets[5] = vec2(-0.707,  0.707);
    offsets[6] = vec2( 0.707, -0.707);
    offsets[7] = vec2(-0.707, -0.707);

    float wSum = 0.24;
    for (int i = 0; i < 8; i++) {
      vec2 suv = clamp(uv + offsets[i] * stepUv, 0.002, 0.998);
      vec4 s = texture2D(uMap, suv);
      float w = 0.095;
      acc += vec4(s.rgb * s.a, s.a) * w;
      wSum += w;
    }

    float avgAlpha = acc.a / wSum;
    vec3 finalRgb = acc.a > 0.004 ? (acc.rgb / acc.a) : center.rgb;
    return vec4(finalRgb, avgAlpha);
  }

  void main() {
    float distDelta = abs(vViewDist - uFocusDist) - uFocusRange;
    float coc = clamp(distDelta / 22.0, 0.0, 1.0) * uBlurScale;
    float radiusPx = coc * uMaxBlur;

    vec4 texel = sampleDof(vUv, radiusPx);
    float alpha = texel.a * uOpacity;

    float nearFade = smoothstep(1.2, 4.2, vViewDist);
    alpha *= nearFade;

    if (uEdgeFade > 0.5) {
      vec2 border = smoothstep(0.0, 0.09, vUv) * smoothstep(1.0, 0.91, vUv);
      alpha *= border.x * border.y;
    }

    if (alpha < 0.006) discard;

    vec3 color = texel.rgb;
    if (uApplyFog > 0.5) {
      float fogDist = max(vViewDist - 4.0, 0.0);
      float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * fogDist * fogDist);
      color = mix(color, uFogColor, clamp(fogFactor, 0.0, 0.94));
    }

    gl_FragColor = vec4(color, alpha);
  }
`;

interface LayerSpec {
  id: string;
  assetKey: keyof typeof ASSETS;
  pos: [number, number, number];
  size: [number, number];
  segments?: [number, number];
  windMode?: 0 | 1 | 2;
  windStrength?: number;
  windAnchorY?: number;
  opacity?: number;
  blurScale?: number;
  applyFog?: boolean;
  fogDensity?: number;
  driftSpeed?: number;
  driftAmp?: number;
}

const WORLD_LAYERS: LayerSpec[] = [
  // Station 1: Cliff Above the Clouds (Home, t ~ 0.00, cam z = 14.5)
  { id: 'home-far-mtn', assetKey: 'mountainsFar', pos: [-1.2, -0.5, -18], size: [60, 34], opacity: 0.95, blurScale: 1.0 },
  { id: 'home-mist-back', assetKey: 'mist', pos: [0.5, -2.0, -10], size: [46, 26], opacity: 0.62, blurScale: 1.2, driftSpeed: 0.16, driftAmp: 1.4 },
  {
    id: 'home-cliffs',
    assetKey: 'cliffsPines',
    pos: [0.5, -1.2, -3.5],
    size: [29, 16.5],
    segments: [36, 24],
    windMode: 1,
    windStrength: 0.42,
    windAnchorY: 0.34,
    opacity: 1.0,
    blurScale: 0.55,
  },
  {
    id: 'home-swordsman',
    assetKey: 'swordsman',
    pos: [4.6, -1.25, -0.5],
    size: [8.8, 9.9],
    segments: [28, 32],
    windMode: 2,
    windStrength: 0.55,
    opacity: 1.0,
    blurScale: 0.4,
  },
  { id: 'home-mist-fore', assetKey: 'mist', pos: [-1.2, -4.1, 1.5], size: [34, 19], opacity: 0.32, blurScale: 1.3, driftSpeed: -0.14, driftAmp: 1.2 },

  // Station 2: Bamboo Grove (About, t ~ 0.25, cam z = -24)
  { id: 'about-mist-entry', assetKey: 'mist', pos: [0, -0.5, -18], size: [46, 26], opacity: 0.68, blurScale: 1.3, driftSpeed: 0.18, driftAmp: 1.5 },
  { id: 'about-far-mtn', assetKey: 'mountainsFar', pos: [2.0, -0.3, -64], size: [74, 42], opacity: 0.9, blurScale: 1.0 },
  {
    id: 'about-bamboo-a',
    assetKey: 'bamboo',
    pos: [-3.2, -0.2, -45],
    size: [38, 21.5],
    segments: [36, 24],
    windMode: 1,
    windStrength: 0.72,
    windAnchorY: 0.04,
    opacity: 0.96,
    blurScale: 0.75,
  },
  {
    id: 'about-bamboo-b',
    assetKey: 'bamboo',
    pos: [3.4, 0.2, -54],
    size: [42, 23.6],
    segments: [36, 24],
    windMode: 1,
    windStrength: 0.85,
    windAnchorY: 0.04,
    opacity: 0.88,
    blurScale: 0.85,
  },
  { id: 'about-mist-exit', assetKey: 'mist', pos: [1.0, -1.2, -58], size: [46, 26], opacity: 0.68, blurScale: 1.2, driftSpeed: -0.15, driftAmp: 1.4 },

  // Station 3: Cloud Pavilion (Projects, t ~ 0.50, cam z = -62)
  { id: 'proj-far-mtn', assetKey: 'mountainsFar', pos: [-2.0, -0.2, -106], size: [78, 44], opacity: 0.9, blurScale: 1.0 },
  { id: 'proj-mist-mid', assetKey: 'mist', pos: [0.5, -2.1, -76], size: [48, 27], opacity: 0.64, blurScale: 1.25, driftSpeed: 0.12, driftAmp: 1.4 },
  { id: 'proj-pavilion', assetKey: 'pavilion', pos: [1.5, -1.0, -84], size: [38, 21.5], opacity: 1.0, blurScale: 0.65 },
  { id: 'proj-mist-exit', assetKey: 'mist', pos: [-1.2, -0.8, -94], size: [48, 27], opacity: 0.68, blurScale: 1.25, driftSpeed: -0.13, driftAmp: 1.3 },

  // Station 4: Weapon Rack (Skills, t ~ 0.75, cam z = -92)
  { id: 'skills-far-mtn', assetKey: 'mountainsFar', pos: [1.5, -0.3, -134], size: [78, 44], opacity: 0.9, blurScale: 1.0 },
  { id: 'skills-weapons', assetKey: 'weapons', pos: [1.8, -1.1, -104], size: [36, 20.5], opacity: 0.98, blurScale: 0.65 },
  { id: 'skills-mist-exit', assetKey: 'mist', pos: [0.4, -1.1, -114], size: [48, 27], opacity: 0.66, blurScale: 1.25, driftSpeed: 0.14, driftAmp: 1.4 },

  // Station 5: Mountain Teahouse (Contact, t ~ 1.0, cam z = -124)
  { id: 'contact-far-mtn', assetKey: 'mountainsFar', pos: [-1.0, -0.2, -168], size: [84, 47], opacity: 0.92, blurScale: 1.0 },
  { id: 'contact-mist', assetKey: 'mist', pos: [0.8, -2.1, -132], size: [46, 26], opacity: 0.62, blurScale: 1.2, driftSpeed: -0.11, driftAmp: 1.2 },
  { id: 'contact-teahouse', assetKey: 'teahouse', pos: [-1.4, -1.1, -138], size: [36, 20.5], opacity: 1.0, blurScale: 0.65 },
];

interface MistSprite {
  mesh: THREE.Mesh;
  mat: THREE.ShaderMaterial;
  basePos: THREE.Vector3;
  offsetX: number;
  offsetY: number;
  baseOpacity: number;
  phase: number;
}

interface LeafParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  scale: number;
  phase: number;
}

function createLeafCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.beginPath();
    ctx.moveTo(20, 104);
    ctx.bezierCurveTo(28, 68, 56, 32, 108, 20);
    ctx.bezierCurveTo(96, 68, 68, 96, 20, 104);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(20, 104);
    ctx.bezierCurveTo(44, 78, 72, 50, 108, 20);
    ctx.strokeStyle = 'rgba(239, 232, 216, 0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function WorldCanvas({ progressRef }: WorldCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const paperColor = new THREE.Color('#efe8d8');
    scene.background = paperColor;
    scene.fog = new THREE.FogExp2('#efe8d8', 0.025);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.2, 340);

    const camSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.45, 14.5),
      new THREE.Vector3(-0.9, 0.25, -24.0),
      new THREE.Vector3(0.8, 0.3, -62.0),
      new THREE.Vector3(-0.6, 0.25, -92.0),
      new THREE.Vector3(-0.2, 0.2, -124.0),
    ]);

    const lookSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.5, 0.1, -6.0),
      new THREE.Vector3(0.2, 0.0, -48.0),
      new THREE.Vector3(0.5, 0.05, -88.0),
      new THREE.Vector3(0.4, 0.0, -118.0),
      new THREE.Vector3(-0.6, -0.1, -150.0),
    ]);

    const windField = new WindField();
    const loader = new THREE.TextureLoader();
    const textureCache = new Map<string, THREE.Texture>();
    const materials: THREE.Material[] = [];
    const geometries: THREE.BufferGeometry[] = [];
    const driftingMeshes: { mesh: THREE.Mesh; baseX: number; speed: number; amp: number }[] = [];

    const getTexture = (src: string, onSize?: (w: number, h: number) => void): THREE.Texture => {
      const existing = textureCache.get(src);
      if (existing) return existing;
      const tex = loader.load(src, (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.minFilter = THREE.LinearMipmapLinearFilter;
        loaded.magFilter = THREE.LinearFilter;
        loaded.generateMipmaps = true;
        if (onSize && loaded.image) {
          onSize(loaded.image.width || 1920, loaded.image.height || 1080);
        }
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      textureCache.set(src, tex);
      return tex;
    };

    const createPlaneMaterial = (
      src: string,
      opts: {
        opacity?: number;
        blurScale?: number;
        applyFog?: boolean;
        fogDensity?: number;
        edgeFade?: boolean;
        windMode?: 0 | 1 | 2;
        windStrength?: number;
        windAnchorY?: number;
      } = {}
    ) => {
      const texelSize = new THREE.Vector2(1 / 1920, 1 / 1080);
      const tex = getTexture(src, (w, h) => texelSize.set(1 / w, 1 / h));

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: tex },
          uTexelSize: { value: texelSize },
          uOpacity: { value: opts.opacity ?? 1.0 },
          uFocusDist: { value: 15.5 },
          uFocusRange: { value: 8.5 },
          uMaxBlur: { value: 4.5 },
          uBlurScale: { value: opts.blurScale ?? 1.0 },
          uFogColor: { value: paperColor },
          uFogDensity: { value: opts.fogDensity ?? 0.025 },
          uApplyFog: { value: opts.applyFog === false ? 0.0 : 1.0 },
          uEdgeFade: { value: opts.edgeFade === false ? 0.0 : 1.0 },
          uWindMap: { value: windField.texture },
          uTime: { value: 0 },
          uWindMode: { value: opts.windMode ?? 0 },
          uWindStrength: { value: opts.windStrength ?? 0.5 },
          uWindAnchorY: { value: opts.windAnchorY ?? 0.0 },
        },
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      });
      materials.push(mat);
      return mat;
    };

    // Far sky backdrop
    const skyGeo = new THREE.PlaneGeometry(420, 240);
    geometries.push(skyGeo);
    const skyMat = createPlaneMaterial(ASSETS.skyDawn.src, {
      opacity: 1.0,
      blurScale: 0.15,
      applyFog: false,
      edgeFade: false,
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.position.set(0, 0, -180);
    skyMesh.renderOrder = -10;
    scene.add(skyMesh);

    // Populate main 3D scene planes
    for (const spec of WORLD_LAYERS) {
      const asset = ASSETS[spec.assetKey];
      if (!asset || typeof asset === 'string') continue;

      const [segW, segH] = spec.segments ?? [1, 1];
      const geo = new THREE.PlaneGeometry(spec.size[0], spec.size[1], segW, segH);
      geometries.push(geo);

      const mat = createPlaneMaterial(asset.src, {
        opacity: spec.opacity,
        blurScale: spec.blurScale,
        applyFog: spec.applyFog,
        fogDensity: spec.fogDensity,
        windMode: spec.windMode ?? 0,
        windStrength: spec.windStrength ?? 0.5,
        windAnchorY: spec.windAnchorY ?? 0.0,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      mesh.renderOrder = 0;
      scene.add(mesh);

      if (spec.driftSpeed && spec.driftAmp) {
        driftingMeshes.push({
          mesh,
          baseX: spec.pos[0],
          speed: spec.driftSpeed,
          amp: spec.driftAmp,
        });
      }
    }

    // 28 Mist Sprites that drift with wind and part around the pointer
    const mistSpriteGeo = new THREE.PlaneGeometry(14, 8);
    geometries.push(mistSpriteGeo);
    const mistSprites: MistSprite[] = [];
    for (let i = 0; i < 28; i++) {
      const t = i / 27;
      const z = 4 - t * 144;
      const x = ((i * 73) % 19 - 9) * 1.15;
      const y = -2.8 + ((i * 37) % 10) * 0.42;
      const baseOpacity = 0.22 + ((i * 19) % 10) * 0.022;
      const mat = createPlaneMaterial(ASSETS.mist.src, {
        opacity: baseOpacity,
        blurScale: 1.25,
      });
      const mesh = new THREE.Mesh(mistSpriteGeo, mat);
      mesh.position.set(x, y, z);
      const scale = 0.75 + ((i * 29) % 10) * 0.065;
      mesh.scale.set(scale, scale, 1);
      scene.add(mesh);

      mistSprites.push({
        mesh,
        mat,
        basePos: new THREE.Vector3(x, y, z),
        offsetX: 0,
        offsetY: 0,
        baseOpacity,
        phase: i * 1.37,
      });
    }

    // 45 Swirling Leaves & Ink Petals in a single InstancedMesh draw call
    const LEAF_COUNT = 45;
    const leafTex = createLeafCanvasTexture();
    const leafGeo = new THREE.PlaneGeometry(0.42, 0.42);
    geometries.push(leafGeo);
    const leafMat = new THREE.MeshBasicMaterial({
      map: leafTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    materials.push(leafMat);

    const leavesMesh = new THREE.InstancedMesh(leafGeo, leafMat, LEAF_COUNT);
    leavesMesh.frustumCulled = false;
    leavesMesh.renderOrder = 2;
    scene.add(leavesMesh);

    const leafPalette = [
      new THREE.Color('#23221c'), // dark sumi-e leaf
      new THREE.Color('#3b3a34'), // soft ink leaf
      new THREE.Color('#b3261e'), // crimson petal
      new THREE.Color('#a88336'), // muted autumn gold leaf
    ];

    const leaves: LeafParticle[] = [];
    for (let i = 0; i < LEAF_COUNT; i++) {
      leavesMesh.setColorAt(i, leafPalette[i % leafPalette.length]);
      leaves.push({
        x: (Math.random() - 0.5) * 24,
        y: (Math.random() - 0.45) * 14,
        z: 10 - Math.random() * 24,
        vx: 0.45 + Math.random() * 0.7,
        vy: -0.25 - Math.random() * 0.35,
        vz: (Math.random() - 0.5) * 0.4,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        vrx: (Math.random() - 0.5) * 2.4,
        vry: (Math.random() - 0.5) * 2.8,
        vrz: (Math.random() - 0.5) * 2.2,
        scale: 0.55 + Math.random() * 0.85,
        phase: Math.random() * Math.PI * 2,
      });
    }
    if (leavesMesh.instanceColor) leavesMesh.instanceColor.needsUpdate = true;

    // Pointer & touch gust listeners
    let lastPtrX: number | null = null;
    let lastPtrY: number | null = null;

    const injectPointerDelta = (clientX: number, clientY: number, gain = 1.0) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const nx = clientX / w;
      const ny = 1 - clientY / h; // WebGL bottom-up UV

      if (lastPtrX !== null && lastPtrY !== null) {
        const dx = (nx - lastPtrX) * 32 * gain;
        const dy = (ny - lastPtrY) * 32 * gain;
        windField.addGust(nx, ny, dx, dy, 1.0);
      } else {
        windField.addGust(nx, ny, 0.35, 0.08, 0.6);
      }
      lastPtrX = nx;
      lastPtrY = ny;
    };

    const onPointerMove = (e: PointerEvent) => {
      injectPointerDelta(e.clientX, e.clientY, 1.0);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) {
        lastPtrX = e.touches[0].clientX / (window.innerWidth || 1);
        lastPtrY = 1 - e.touches[0].clientY / (window.innerHeight || 1);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        injectPointerDelta(e.touches[0].clientX, e.touches[0].clientY, 1.35);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    const camPos = new THREE.Vector3();
    const lookPos = new THREE.Vector3();
    const projVec = new THREE.Vector3();
    const dummy = new THREE.Object3D();

    let smoothedProgress = progressRef.current;
    let rafId = 0;
    let isPaused = document.hidden;
    const clockStart = performance.now();
    let prevTime = clockStart;

    const renderFrame = () => {
      if (isPaused) {
        rafId = 0;
        return;
      }

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) * 0.001));
      prevTime = now;
      const tSec = (now - clockStart) * 0.001;

      windField.step(dt, tSec);

      const targetProgress = Math.min(1, Math.max(0, progressRef.current));
      smoothedProgress += (targetProgress - smoothedProgress) * 0.085;

      camSpline.getPointAt(smoothedProgress, camPos);
      lookSpline.getPointAt(smoothedProgress, lookPos);

      const swayX = Math.sin(tSec * 0.55) * 0.14 + Math.cos(tSec * 0.31) * 0.06;
      const swayY = Math.cos(tSec * 0.48) * 0.08;
      const swayRoll = Math.sin(tSec * 0.42) * 0.005;

      camera.position.set(camPos.x + swayX, camPos.y + swayY, camPos.z);
      camera.lookAt(lookPos.x + swayX * 0.35, lookPos.y + swayY * 0.35, lookPos.z);
      camera.rotateZ(swayRoll);
      camera.updateMatrixWorld();

      skyMesh.position.set(camPos.x * 0.25, 1.5 + camPos.y * 0.2, camPos.z - 195);

      for (const mat of materials) {
        if (mat instanceof THREE.ShaderMaterial && mat.uniforms.uTime) {
          mat.uniforms.uTime.value = tSec;
        }
      }

      for (const item of driftingMeshes) {
        item.mesh.position.x = item.baseX + Math.sin(tSec * item.speed) * item.amp;
      }

      // Update drifting mist sprites & cursor parting
      for (const sprite of mistSprites) {
        const dz = camera.position.z - sprite.basePos.z;
        if (dz < -2 || dz > 60) {
          sprite.mesh.visible = false;
          continue;
        }
        sprite.mesh.visible = true;

        projVec.copy(sprite.mesh.position).project(camera);
        const sx = projVec.x * 0.5 + 0.5;
        const sy = projVec.y * 0.5 + 0.5;
        const [wvx, wvy] = windField.sample(sx, sy);

        sprite.offsetX += (wvx * 0.85 - sprite.offsetX * 0.45) * dt;
        sprite.offsetY += (wvy * 0.45 - sprite.offsetY * 0.45) * dt;

        let partOpacity = 1.0;
        if (windField.pointerActive && dz > 1.5 && dz < 34) {
          const pdx = sx - windField.pointerX;
          const pdy = sy - windField.pointerY;
          const dist = Math.hypot(pdx, pdy);
          if (dist < 0.28) {
            const push = (1 - dist / 0.28);
            const inv = dist > 0.001 ? 1 / dist : 1;
            sprite.offsetX += pdx * inv * push * 5.5 * dt;
            sprite.offsetY += pdy * inv * push * 3.5 * dt;
            partOpacity = 1.0 - push * 0.55;
          }
        }

        sprite.mesh.position.set(
          sprite.basePos.x + sprite.offsetX + Math.sin(tSec * 0.28 + sprite.phase) * 0.9,
          sprite.basePos.y + sprite.offsetY + Math.cos(tSec * 0.24 + sprite.phase) * 0.28,
          sprite.basePos.z
        );
        sprite.mat.uniforms.uOpacity.value = sprite.baseOpacity * partOpacity;
      }

      // Update 45 swirling leaves & petals in a corridor ahead of the camera
      const zMin = camera.position.z - 27;
      const zMax = camera.position.z - 2.2;
      for (let i = 0; i < LEAF_COUNT; i++) {
        const leaf = leaves[i];
        projVec.set(leaf.x, leaf.y, leaf.z).project(camera);
        const sx = projVec.x * 0.5 + 0.5;
        const sy = projVec.y * 0.5 + 0.5;
        const [wvx, wvy] = windField.sample(sx, sy);

        const curlX = Math.sin(tSec * 1.4 + leaf.phase + leaf.y * 0.5) * 0.55;
        const curlY = Math.cos(tSec * 1.1 + leaf.phase + leaf.x * 0.4) * 0.35;

        leaf.vx += (wvx * 3.2 + curlX - leaf.vx * 0.9) * dt;
        leaf.vy += (wvy * 2.4 + curlY - 0.38 - leaf.vy * 0.9) * dt;

        leaf.x += leaf.vx * dt;
        leaf.y += leaf.vy * dt;
        leaf.z += leaf.vz * dt;

        leaf.rx += (leaf.vrx + wvx * 1.6) * dt;
        leaf.ry += (leaf.vry + wvy * 1.6) * dt;
        leaf.rz += leaf.vrz * dt;

        // Wrap around camera corridor seamlessly
        if (leaf.x > 13.5) leaf.x = -13.5;
        if (leaf.x < -13.5) leaf.x = 13.5;
        if (leaf.y < -7.5) leaf.y = 7.5;
        if (leaf.y > 8.2) leaf.y = -7.0;
        if (leaf.z > zMax) leaf.z = zMin + Math.random() * 4;
        if (leaf.z < zMin) leaf.z = zMax - Math.random() * 4;

        dummy.position.set(leaf.x, leaf.y, leaf.z);
        dummy.rotation.set(leaf.rx, leaf.ry, leaf.rz);
        dummy.scale.setScalar(leaf.scale);
        dummy.updateMatrix();
        leavesMesh.setMatrixAt(i, dummy.matrix);
      }
      leavesMesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const handleVisibility = () => {
      isPaused = document.hidden;
      if (!isPaused) {
        prevTime = performance.now();
        if (rafId === 0) rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(w, h);
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('resize', handleResize);
    if (!isPaused) {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      windField.dispose();
      leafTex.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textureCache.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  return <div ref={containerRef} className="world-canvas" aria-hidden="true" />;
}
