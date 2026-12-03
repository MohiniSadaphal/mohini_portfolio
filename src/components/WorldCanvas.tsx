import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ASSETS } from '../assets.js';

interface WorldCanvasProps {
  progressRef: React.MutableRefObject<number>;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  varying float vViewDist;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDist = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

// Single-pass distance-based soft Depth-of-Field blur + exponential ink-paper fog.
// Keeps frame times well inside 60 fps compared to a full multi-pass BokehPass.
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

    // 8-tap circular disc for smooth optical softness on near & far planes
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

    // Fade layers gracefully just before clipping the near plane and along quad borders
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
  opacity?: number;
  blurScale?: number;
  applyFog?: boolean;
  fogDensity?: number;
  renderOrder?: number;
  driftSpeed?: number;
  driftAmp?: number;
}

const WORLD_LAYERS: LayerSpec[] = [
  // Station 1: Cliff Above the Clouds (Home, t ~ 0.00, cam z = 14)
  { id: 'home-far-mtn', assetKey: 'mountainsFar', pos: [-1.2, -0.5, -18], size: [60, 34], opacity: 0.95, blurScale: 1.0, renderOrder: 1 },
  { id: 'home-mist-back', assetKey: 'mist', pos: [0.5, -2.0, -10], size: [46, 26], opacity: 0.72, blurScale: 1.2, renderOrder: 2, driftSpeed: 0.16, driftAmp: 1.4 },
  { id: 'home-cliffs', assetKey: 'cliffsPines', pos: [0.5, -1.2, -3.5], size: [29, 16.5], opacity: 1.0, blurScale: 0.55, renderOrder: 3 },
  { id: 'home-swordsman', assetKey: 'swordsman', pos: [4.6, -1.25, -0.5], size: [8.8, 9.9], opacity: 1.0, blurScale: 0.4, renderOrder: 4 },
  { id: 'home-mist-fore', assetKey: 'mist', pos: [-1.2, -4.1, 1.5], size: [34, 19], opacity: 0.36, blurScale: 1.3, renderOrder: 5, driftSpeed: -0.14, driftAmp: 1.2 },

  // Station 2: Bamboo Grove (About, t ~ 0.24, cam z = -26)
  { id: 'about-mist-entry', assetKey: 'mist', pos: [0, -0.5, -18], size: [46, 26], opacity: 0.78, blurScale: 1.3, renderOrder: 6, driftSpeed: 0.18, driftAmp: 1.5 },
  { id: 'about-far-mtn', assetKey: 'mountainsFar', pos: [2.0, -0.3, -64], size: [74, 42], opacity: 0.9, blurScale: 1.0, renderOrder: 7 },
  { id: 'about-bamboo-a', assetKey: 'bamboo', pos: [-3.2, -0.2, -45], size: [38, 21.5], opacity: 0.96, blurScale: 0.75, renderOrder: 8 },
  { id: 'about-bamboo-b', assetKey: 'bamboo', pos: [3.4, 0.2, -54], size: [42, 23.6], opacity: 0.88, blurScale: 0.85, renderOrder: 9 },
  { id: 'about-mist-exit', assetKey: 'mist', pos: [1.0, -1.2, -58], size: [46, 26], opacity: 0.76, blurScale: 1.2, renderOrder: 10, driftSpeed: -0.15, driftAmp: 1.4 },

  // Station 3: Cloud Pavilion (Projects, t ~ 0.50, cam z = -66)
  { id: 'proj-far-mtn', assetKey: 'mountainsFar', pos: [-2.0, -0.2, -106], size: [78, 44], opacity: 0.9, blurScale: 1.0, renderOrder: 11 },
  { id: 'proj-mist-mid', assetKey: 'mist', pos: [0.5, -2.1, -76], size: [48, 27], opacity: 0.72, blurScale: 1.25, renderOrder: 12, driftSpeed: 0.12, driftAmp: 1.4 },
  { id: 'proj-pavilion', assetKey: 'pavilion', pos: [1.5, -1.0, -84], size: [38, 21.5], opacity: 1.0, blurScale: 0.65, renderOrder: 13 },
  { id: 'proj-mist-exit', assetKey: 'mist', pos: [-1.2, -0.8, -94], size: [48, 27], opacity: 0.76, blurScale: 1.25, renderOrder: 14, driftSpeed: -0.13, driftAmp: 1.3 },

  // Station 4: Weapon Rack (Skills, t ~ 0.72, cam z = -88)
  { id: 'skills-far-mtn', assetKey: 'mountainsFar', pos: [1.5, -0.3, -134], size: [78, 44], opacity: 0.9, blurScale: 1.0, renderOrder: 15 },
  { id: 'skills-weapons', assetKey: 'weapons', pos: [1.8, -1.1, -104], size: [36, 20.5], opacity: 0.98, blurScale: 0.65, renderOrder: 16 },
  { id: 'skills-mist-exit', assetKey: 'mist', pos: [0.4, -1.1, -114], size: [48, 27], opacity: 0.74, blurScale: 1.25, renderOrder: 17, driftSpeed: 0.14, driftAmp: 1.4 },

  // Station 5: Mountain Teahouse (Contact, t ~ 0.90..1.0, cam z = -118..-126)
  { id: 'contact-far-mtn', assetKey: 'mountainsFar', pos: [-1.0, -0.2, -168], size: [84, 47], opacity: 0.92, blurScale: 1.0, renderOrder: 18 },
  { id: 'contact-mist', assetKey: 'mist', pos: [0.8, -2.1, -132], size: [46, 26], opacity: 0.68, blurScale: 1.2, renderOrder: 19, driftSpeed: -0.11, driftAmp: 1.2 },
  { id: 'contact-teahouse', assetKey: 'teahouse', pos: [-1.4, -1.1, -138], size: [36, 20.5], opacity: 1.0, blurScale: 0.65, renderOrder: 20 },
];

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

    // Smooth continuous spline flying through all 5 scenic stations
    const camSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.45, 14.5),    // Home: Cliff & Swordsman (t=0.0)
      new THREE.Vector3(-0.9, 0.25, -24.0),  // Bamboo Grove (t=0.25)
      new THREE.Vector3(0.8, 0.3, -62.0),    // Cloud Pavilion (t=0.50)
      new THREE.Vector3(-0.6, 0.25, -92.0),  // Weapon Rack (t=0.75)
      new THREE.Vector3(-0.2, 0.2, -124.0),  // Mountain Teahouse (t=1.0)
    ]);

    const lookSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.5, 0.1, -6.0),
      new THREE.Vector3(0.2, 0.0, -48.0),
      new THREE.Vector3(0.5, 0.05, -88.0),
      new THREE.Vector3(0.4, 0.0, -118.0),
      new THREE.Vector3(-0.6, -0.1, -150.0),
    ]);

    const loader = new THREE.TextureLoader();
    const textureCache = new Map<string, THREE.Texture>();
    const materials: THREE.ShaderMaterial[] = [];
    const geometries: THREE.PlaneGeometry[] = [];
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
      opts: { opacity?: number; blurScale?: number; applyFog?: boolean; fogDensity?: number; edgeFade?: boolean } = {}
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
        },
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      });
      materials.push(mat);
      return mat;
    };

    // Far sky backdrop that travels gently with the camera so dawn sun & sky always frame the world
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

    // Populate 3D scene layers at distinct Z depths (sorted back-to-front by Three.js)
    for (const spec of WORLD_LAYERS) {
      const asset = ASSETS[spec.assetKey];
      if (!asset || typeof asset === 'string') continue;

      const geo = new THREE.PlaneGeometry(spec.size[0], spec.size[1]);
      geometries.push(geo);

      const mat = createPlaneMaterial(asset.src, {
        opacity: spec.opacity,
        blurScale: spec.blurScale,
        applyFog: spec.applyFog,
        fogDensity: spec.fogDensity,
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

    const camPos = new THREE.Vector3();
    const lookPos = new THREE.Vector3();
    let smoothedProgress = progressRef.current;
    let rafId = 0;
    let isPaused = document.hidden;
    const clockStart = performance.now();

    const renderFrame = () => {
      if (isPaused) {
        rafId = 0;
        return;
      }

      const tSec = (performance.now() - clockStart) * 0.001;
      const targetProgress = Math.min(1, Math.max(0, progressRef.current));
      smoothedProgress += (targetProgress - smoothedProgress) * 0.085;

      camSpline.getPointAt(smoothedProgress, camPos);
      lookSpline.getPointAt(smoothedProgress, lookPos);

      // Subtle breathing camera sway
      const swayX = Math.sin(tSec * 0.55) * 0.14 + Math.cos(tSec * 0.31) * 0.06;
      const swayY = Math.cos(tSec * 0.48) * 0.08;
      const swayRoll = Math.sin(tSec * 0.42) * 0.005;

      camera.position.set(camPos.x + swayX, camPos.y + swayY, camPos.z);
      camera.lookAt(lookPos.x + swayX * 0.35, lookPos.y + swayY * 0.35, lookPos.z);
      camera.rotateZ(swayRoll);

      // Keep sky backdrop comfortably behind the furthest peaks along the journey
      skyMesh.position.set(camPos.x * 0.25, 1.5 + camPos.y * 0.2, camPos.z - 195);

      for (const item of driftingMeshes) {
        item.mesh.position.x = item.baseX + Math.sin(tSec * item.speed) * item.amp;
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const handleVisibility = () => {
      isPaused = document.hidden;
      if (!isPaused && rafId === 0) {
        rafId = window.requestAnimationFrame(renderFrame);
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

