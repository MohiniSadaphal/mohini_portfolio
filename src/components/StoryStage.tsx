import { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../assets.js';
import { CONTENT } from '../content.js';
import { PROJECTS } from '../data/projects.js';
import { STORY_WORLDS, StoryWorld, WeatherKind, interpolateLighting } from '../data/worlds';
import { WindField } from '../wind/WindField';
import { WindOverlay } from './WindOverlay';
import { SkillsConstellation } from './SkillsConstellation';
import { ContactTeahouse } from './ContactTeahouse';

interface StoryStageProps {
  targetProgressRef: React.MutableRefObject<number>;
  targetPointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  isLowPower: boolean;
  windField: WindField;
  onActiveWorldChange: (worldIdx: number) => void;
  onFlyToWorld: (worldIndex: number) => void;
}

const TOTAL_WORLDS = STORY_WORLDS.length; // 8
const WORLD_SPAN = 1 / TOTAL_WORLDS;      // 0.125
const TRANSITION_HALF = 0.052;            // Smooth, wide mist glide (~85dvh per boundary)

function smoothstep(x: number): number {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
}

export function StoryStage({
  targetProgressRef,
  targetPointerRef,
  reducedMotion,
  isLowPower,
  windField,
  onActiveWorldChange,
  onFlyToWorld,
}: StoryStageProps) {
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [weather, setWeather] = useState<WeatherKind>(STORY_WORLDS[0].weather);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const sunRef = useRef<HTMLDivElement | null>(null);
  const mistRef = useRef<HTMLDivElement | null>(null);
  const worldRefs = useRef<(HTMLElement | null)[]>([]);
  const layerRefs = useRef<(HTMLDivElement | null)[][]>(STORY_WORLDS.map(() => []));
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lanternRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shakeTimerRef = useRef<number | null>(null);

  // Quietly pre-decode all secondary painted world images after mount so transitions never stutter
  useEffect(() => {
    const isPortrait = window.innerWidth <= 767 && window.innerHeight > window.innerWidth;
    const urls = new Set<string>();
    for (let i = 1; i < STORY_WORLDS.length; i++) {
      for (const layer of STORY_WORLDS[i].layers) {
        urls.add(isPortrait && layer.portraitSrc ? layer.portraitSrc : layer.src);
      }
    }
    const timer = window.setTimeout(() => {
      urls.forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
      });
    }, 500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  // Direct-DOM 60fps animation loop (zero React re-renders during scroll!)
  useEffect(() => {
    let rafId = 0;
    let smoothP = targetProgressRef.current;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let lastActiveIdx = -1;
    let isPaused = document.hidden;

    const renderFrame = () => {
      if (isPaused) {
        rafId = 0;
        return;
      }

      const targetP = Math.min(1, Math.max(0, targetProgressRef.current));
      if (reducedMotion) {
        smoothP = targetP;
      } else {
        smoothP += (targetP - smoothP) * 0.14;
        if (Math.abs(targetP - smoothP) < 0.0001) smoothP = targetP;
      }

      if (!reducedMotion) {
        smoothPtrX += (targetPointerRef.current.x - smoothPtrX) * 0.1;
        smoothPtrY += (targetPointerRef.current.y - smoothPtrY) * 0.1;
      } else {
        smoothPtrX = 0;
        smoothPtrY = 0;
      }

      // 1. Update continuous lighting & global progress bar CSS variable
      const lighting = interpolateLighting(smoothP);
      if (stageRef.current) {
        stageRef.current.style.background = lighting.skyGradient;
      }
      document.documentElement.style.setProperty('--journey-p', String(Math.min(1, Math.max(0.02, smoothP))));

      if (sunRef.current) {
        sunRef.current.style.left = `${lighting.celestialX.toFixed(2)}%`;
        sunRef.current.style.top = `${lighting.celestialY.toFixed(2)}%`;
        sunRef.current.style.opacity = lighting.sunOpacity.toFixed(3);
      }

      // 2. Compute active world index (only notify React when crossing midpoints)
      const activeIdx = Math.min(TOTAL_WORLDS - 1, Math.max(0, Math.floor(smoothP * TOTAL_WORLDS)));
      if (activeIdx !== lastActiveIdx) {
        lastActiveIdx = activeIdx;
        onActiveWorldChange(activeIdx);
        setWeather(STORY_WORLDS[activeIdx].weather);
      }

      // 3. Compute Mist Wall across boundaries
      let maxMist = 0;
      if (!reducedMotion) {
        for (let i = 0; i < TOTAL_WORLDS - 1; i++) {
          const boundary = (i + 1) * WORLD_SPAN;
          const dist = Math.abs(smoothP - boundary);
          if (dist < TRANSITION_HALF) {
            const m = smoothstep(1 - dist / TRANSITION_HALF);
            if (m > maxMist) maxMist = m;
          }
        }
      }

      if (mistRef.current) {
        if (maxMist > 0.008) {
          mistRef.current.style.visibility = 'visible';
          mistRef.current.style.opacity = (maxMist * 0.65).toFixed(3);
          mistRef.current.style.transform = `scale(${(0.95 + maxMist * 0.26).toFixed(3)})`;
        } else {
          mistRef.current.style.visibility = 'hidden';
          mistRef.current.style.opacity = '0';
        }
      }

      // 4. Update each of the 8 mounted worlds directly on DOM nodes
      for (let idx = 0; idx < TOTAL_WORLDS; idx++) {
        const worldEl = worldRefs.current[idx];
        if (!worldEl) continue;

        const world = STORY_WORLDS[idx];
        const start = idx * WORLD_SPAN;
        const end = (idx + 1) * WORLD_SPAN;

        const isVisible =
          reducedMotion
            ? idx === activeIdx
            : idx === activeIdx ||
              (idx === activeIdx - 1 && smoothP - activeIdx * WORLD_SPAN < TRANSITION_HALF) ||
              (idx === activeIdx + 1 && (activeIdx + 1) * WORLD_SPAN - smoothP < TRANSITION_HALF);

        if (!isVisible) {
          worldEl.style.visibility = 'hidden';
          worldEl.style.opacity = '0';
          worldEl.style.pointerEvents = 'none';
          continue;
        }

        worldEl.style.visibility = 'visible';
        worldEl.style.zIndex = idx === activeIdx ? '3' : '2';
        worldEl.style.pointerEvents = idx === activeIdx ? 'auto' : 'none';

        let exitP = 0;
        if (!reducedMotion && idx < TOTAL_WORLDS - 1 && smoothP > end - TRANSITION_HALF) {
          exitP = smoothstep((smoothP - (end - TRANSITION_HALF)) / TRANSITION_HALF);
        }

        let enterP = 1;
        if (!reducedMotion && idx > 0 && smoothP < start + TRANSITION_HALF) {
          enterP = smoothstep((smoothP - start) / TRANSITION_HALF);
        }

        const localU = Math.min(1, Math.max(0, (smoothP - start) / WORLD_SPAN));
        const worldOpacity = reducedMotion
          ? 1
          : enterP < 1
            ? Math.min(1, enterP * 1.15)
            : exitP > 0
              ? Math.max(0, 1 - exitP * 0.95)
              : 1;
        worldEl.style.opacity = worldOpacity.toFixed(3);

        // Update 5 depth layers
        const worldScale = reducedMotion ? 1 : enterP < 1 ? 0.86 + enterP * 0.14 : 1 + localU * 0.04;
        const layerArr = layerRefs.current[idx] || [];
        for (let lIdx = 0; lIdx < world.layers.length; lIdx++) {
          const layerEl = layerArr[lIdx];
          if (!layerEl) continue;
          const layer = world.layers[lIdx];
          const depthScale =
            !reducedMotion && exitP > 0 ? 1 + (layer.exitScale - 1) * exitP : worldScale;
          const driftX =
            !reducedMotion && exitP > 0 ? (lIdx % 2 === 0 ? -1 : 1) * exitP * layer.pointerFactor * 42 : 0;
          const px = smoothPtrX * layer.pointerFactor * 22;
          const py = smoothPtrY * layer.pointerFactor * 14;
          layerEl.style.transform = `translate3d(${(px + driftX).toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${depthScale.toFixed(3)})`;
        }

        // Lantern glow tint
        const lanternEl = lanternRefs.current[idx];
        if (lanternEl) {
          lanternEl.style.opacity =
            lighting.lanternGlow > 0.35 && world.hudId !== 'home'
              ? ((lighting.lanternGlow - 0.35) * 0.52).toFixed(3)
              : '0';
        }

        // Content panel traveling WITH depth
        const panelEl = panelRefs.current[idx];
        if (panelEl) {
          if (reducedMotion) {
            panelEl.style.opacity = '1';
            panelEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
          } else {
            const pScale = enterP < 1 ? 0.85 + enterP * 0.15 : exitP > 0 ? 1 + exitP * 0.22 : 0.98 + localU * 0.04;
            const pY = enterP < 1 ? (1 - enterP) * 26 : exitP > 0 ? -exitP * 22 : (0.5 - localU) * 12;
            const pOp = enterP < 1 ? Math.max(0, (enterP - 0.1) / 0.9) : exitP > 0 ? Math.max(0, 1 - exitP * 1.15) : 1;
            panelEl.style.opacity = pOp.toFixed(3);
            panelEl.style.transform = `translate3d(${(smoothPtrX * 8).toFixed(1)}px, ${(pY + smoothPtrY * 5).toFixed(1)}px, 0) scale(${pScale.toFixed(3)})`;
          }
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const onVisibility = () => {
      isPaused = document.hidden;
      if (!isPaused && rafId === 0) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    if (!isPaused) rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [targetProgressRef, targetPointerRef, reducedMotion, onActiveWorldChange]);

  const triggerScreenShake = () => {
    setShaking(true);
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => setShaking(false), 380);
  };

  return (
    <div ref={stageRef} className={`story-stage ${shaking ? 'story-stage--shake' : ''}`} aria-live="off">
      <div className="celestial-layer" aria-hidden="true">
        <div ref={sunRef} className="celestial-sun" />
      </div>

      {STORY_WORLDS.map((world, idx) => (
        <section
          key={world.id}
          ref={(el) => {
            worldRefs.current[idx] = el;
          }}
          id={world.id === 'proj-chest' ? 'projects' : world.id}
          aria-label={world.label}
          className={`story-world story-world--${world.id}`}
          style={{ visibility: idx === 0 ? 'visible' : 'hidden', opacity: idx === 0 ? 1 : 0 }}
        >
          <div className="world-layers" aria-hidden="true">
            {world.layers.map((layer, lIdx) => (
              <div
                key={layer.id}
                ref={(el) => {
                  if (!layerRefs.current[idx]) layerRefs.current[idx] = [];
                  layerRefs.current[idx][lIdx] = el;
                }}
                className={`world-layer world-layer--${layer.depth} ${layer.cssClass || ''}`}
                style={{ opacity: layer.opacity ?? 1 }}
              >
                <picture>
                  {layer.portraitSrc ? (
                    <source
                      media="(max-width: 767px) and (orientation: portrait)"
                      srcSet={layer.portraitSrc}
                    />
                  ) : null}
                  <img
                    src={layer.src}
                    alt=""
                    width={layer.width}
                    height={layer.height}
                    decoding="async"
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    style={
                      {
                        '--desktop-pos': layer.objectPosition || 'center center',
                        '--portrait-pos': layer.portraitPosition || layer.objectPosition || 'center 35%',
                      } as React.CSSProperties
                    }
                  />
                </picture>
              </div>
            ))}
          </div>

          <div
            ref={(el) => {
              lanternRefs.current[idx] = el;
            }}
            className="lantern-ambient-glow"
            style={{ opacity: 0 }}
            aria-hidden="true"
          />

          <div
            ref={(el) => {
              panelRefs.current[idx] = el;
            }}
            className="world-content-wrap"
          >
            <WorldContent
              world={world}
              onStartJourney={() => onFlyToWorld(1)}
              onOpenAboutModal={() => setAboutModalOpen(true)}
              onNextWorld={() => onFlyToWorld(Math.min(TOTAL_WORLDS - 1, idx + 1))}
              onScreenShake={triggerScreenShake}
            />
          </div>
        </section>
      ))}

      <WindOverlay
        windField={windField}
        weather={weather}
        isLowPower={isLowPower}
        reducedMotion={reducedMotion}
      />

      <div
        ref={mistRef}
        className="mist-wall"
        aria-hidden="true"
        style={{ visibility: 'hidden', opacity: 0 }}
      >
        <img src={ASSETS.mist.src} alt="" width={ASSETS.mist.width} height={ASSETS.mist.height} className="mist-wall__img" />
      </div>

      {aboutModalOpen ? (
        <div
          className="scroll-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-modal-title"
          onClick={() => setAboutModalOpen(false)}
        >
          <div className="hanging-scroll scroll-modal" onClick={(e) => e.stopPropagation()}>
            <p className="eyebrow">Full Dossier · Sanjivani University</p>
            <h2 id="about-modal-title" className="font-display" style={{ margin: '0 0 0.75rem', fontSize: '2rem' }}>
              {CONTENT.owner.name}
            </h2>
            <p className="about-card__body" style={{ marginBottom: '0.85rem' }}>
              <strong>{CONTENT.about.classCard.role}:</strong> {CONTENT.about.classCard.body}
            </p>
            <p className="about-card__body" style={{ marginBottom: '0.85rem' }}>
              <strong>Leadership:</strong> Vice President – Research Club (seminars, peer mentorship, cross-department projects) & Core Member – AI/ML Club.
            </p>
            <p className="about-card__body" style={{ marginBottom: '1.15rem' }}>
              <strong>Current Focus:</strong> {CONTENT.about.questCard.body}
            </p>
            <button type="button" className="seal-button" onClick={() => setAboutModalOpen(false)}>
              Close Scroll
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

interface WorldContentProps {
  world: StoryWorld;
  onStartJourney: () => void;
  onOpenAboutModal: () => void;
  onNextWorld: () => void;
  onScreenShake: () => void;
}

function WorldContent({
  world,
  onStartJourney,
  onOpenAboutModal,
  onNextWorld,
  onScreenShake,
}: WorldContentProps) {
  if (world.id === 'home') {
    return (
      <div className="world-panel-slot world-panel-slot--left">
        <div className="hanging-scroll hero-scroll">
          <p className="eyebrow">{world.eyebrow}</p>
          <h1 className="font-display home-title">{CONTENT.owner.name}</h1>
          <p className="home-role">{CONTENT.owner.title}</p>
          <p className="home-tagline">{CONTENT.owner.tagline}</p>
          <div className="home-actions">
            <button type="button" className="seal-button" onClick={onStartJourney}>
              {CONTENT.hero.ctaLabel}
            </button>
          </div>
        </div>
        <div className="scroll-hint-inline" aria-hidden="true">
          <span>{CONTENT.hero.scrollHint}</span>
          <span className="scroll-hint__line" />
        </div>
      </div>
    );
  }

  if (world.id === 'about') {
    return (
      <div className="world-panel-slot world-panel-slot--center">
        <article className="hanging-scroll about-compact-scroll">
          <p className="eyebrow">{world.eyebrow}</p>
          <h2 className="font-display scene-heading">{CONTENT.about.heading}</h2>
          <p className="about-card__body">{CONTENT.about.mainCard.body}</p>
          <div className="about-stats">
            {CONTENT.about.mainCard.stats.map((stat) => (
              <div className="about-stat" key={stat.label}>
                <span className="about-stat__value">
                  {stat.value}
                  {stat.suffix}
                </span>
                <span className="about-stat__label">{stat.label}</span>
              </div>
            ))}
          </div>
          <div className="home-actions" style={{ marginTop: '1rem' }}>
            <button type="button" className="seal-button" onClick={onOpenAboutModal}>
              Read more
            </button>
            <button type="button" className="seal-button seal-button--ghost" onClick={onNextWorld}>
              Enter Cloud Pavilion →
            </button>
          </div>
        </article>
      </div>
    );
  }

  if (typeof world.projectIndex === 'number') {
    const project = PROJECTS[world.projectIndex];
    if (!project) return null;
    const isLastProj = world.projectIndex === PROJECTS.length - 1;

    return (
      <div className="world-panel-slot world-panel-slot--left">
        <article className="hanging-scroll project-mini-scroll">
          <div className="project-card__head">
            <div>
              <p className="eyebrow">{world.eyebrow}</p>
              <h2 className="project-card__title">{project.title}</h2>
            </div>
            <span className="project-card__seal" aria-hidden="true">
              {project.seal}
            </span>
          </div>
          <p className="project-card__summary">{project.summary}</p>
          <ul className="project-card__tags" aria-label={`${project.title} technologies`}>
            {project.tags.map((tag) => (
              <li key={tag} className="project-tag">
                {tag}
              </li>
            ))}
          </ul>
          <div className="project-card__actions">
            <a href={project.codeUrl} target="_blank" rel="noopener noreferrer" className="seal-button">
              View code
            </a>
            <button type="button" className="seal-button seal-button--ghost" onClick={onNextWorld}>
              {isLastProj ? 'To Star Constellation →' : 'Next Mini-World →'}
            </button>
          </div>
        </article>
      </div>
    );
  }

  if (world.id === 'skills') {
    return (
      <div className="world-panel-slot world-panel-slot--wide">
        <div className="scene-header-dark">
          <p className="eyebrow" style={{ color: '#e6c88e' }}>
            {world.eyebrow}
          </p>
          <h2 className="font-display scene-heading" style={{ color: '#efe8d8', textShadow: '0 2px 12px rgba(0,0,0,0.65)' }}>
            {CONTENT.skills.heading}
          </h2>
        </div>
        <SkillsConstellation />
      </div>
    );
  }

  return (
    <div className="world-panel-slot world-panel-slot--center">
      <div className="scene-header-dark" style={{ textAlign: 'center', marginBottom: '0.85rem' }}>
        <p className="eyebrow" style={{ color: '#e6c88e' }}>
          {world.eyebrow}
        </p>
        <h2 className="font-display scene-heading" style={{ color: '#efe8d8', textShadow: '0 2px 12px rgba(0,0,0,0.65)' }}>
          {CONTENT.contact.heading}
        </h2>
      </div>
      <ContactTeahouse onScreenShake={onScreenShake} />
    </div>
  );
}
