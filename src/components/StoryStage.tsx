import { useEffect, useMemo, useRef, useState } from 'react';
import { ASSETS } from '../assets.js';
import { CONTENT } from '../content.js';
import { PROJECTS } from '../data/projects.js';
import { STORY_WORLDS, StoryWorld, interpolateLighting } from '../data/worlds';
import { WindField } from '../wind/WindField';
import { WindOverlay } from './WindOverlay';
import { SkillsConstellation } from './SkillsConstellation';
import { ContactTeahouse } from './ContactTeahouse';

interface StoryStageProps {
  progress: number;
  reducedMotion: boolean;
  isLowPower: boolean;
  windField: WindField;
  pointerOffset: { x: number; y: number };
  onFlyToWorld: (worldIndex: number) => void;
}

const TOTAL_WORLDS = STORY_WORLDS.length; // 8
const WORLD_SPAN = 1 / TOTAL_WORLDS;      // 0.125
const TRANSITION_HALF = 0.032;

function computeWorldTransform(index: number, progress: number, reducedMotion: boolean) {
  const start = index * WORLD_SPAN;
  const end = (index + 1) * WORLD_SPAN;

  // Outgoing exit progress (0 -> 1 during [end - TRANSITION_HALF, end])
  let exitP = 0;
  if (index < TOTAL_WORLDS - 1 && progress > end - TRANSITION_HALF) {
    exitP = Math.min(1, Math.max(0, (progress - (end - TRANSITION_HALF)) / TRANSITION_HALF));
  }

  // Incoming enter progress (0 -> 1 during [start, start + TRANSITION_HALF])
  let enterP = 1;
  if (index > 0 && progress < start + TRANSITION_HALF) {
    enterP = Math.min(1, Math.max(0, (progress - start) / TRANSITION_HALF));
  }

  // Subtle continuous forward travel during dwell
  const localU = Math.min(1, Math.max(0, (progress - start) / WORLD_SPAN));

  if (reducedMotion) {
    return {
      enterP: 1,
      exitP: 0,
      localU,
      worldScale: 1,
      worldBlur: 0,
      worldOpacity: 1,
      panelScale: 1,
      panelY: 0,
      panelOpacity: 1,
    };
  }

  const worldBlur = enterP < 1 ? (1 - enterP) * 3.5 : exitP > 0 ? exitP * 3.5 : 0;
  const worldScale = enterP < 1 ? 0.7 + enterP * 0.3 : 1 + localU * 0.04;
  const worldOpacity = enterP < 1 ? Math.min(1, enterP * 1.45) : exitP > 0 ? Math.max(0, 1 - exitP * 0.9) : 1;

  const panelScale =
    enterP < 1
      ? 0.85 + enterP * 0.15
      : exitP > 0
        ? 1 + exitP * 0.22
        : 0.98 + localU * 0.04;
  const panelY = enterP < 1 ? (1 - enterP) * 28 : exitP > 0 ? -exitP * 24 : (0.5 - localU) * 14;
  const panelOpacity = enterP < 1 ? Math.max(0, (enterP - 0.12) / 0.88) : exitP > 0 ? Math.max(0, 1 - exitP * 1.15) : 1;

  return {
    enterP,
    exitP,
    localU,
    worldScale,
    worldBlur,
    worldOpacity,
    panelScale,
    panelY,
    panelOpacity,
  };
}

function computeMistWall(progress: number, reducedMotion: boolean): number {
  if (reducedMotion) return 0;
  let maxMist = 0;
  for (let i = 0; i < TOTAL_WORLDS - 1; i++) {
    const boundary = (i + 1) * WORLD_SPAN;
    const dist = Math.abs(progress - boundary);
    if (dist < TRANSITION_HALF) {
      const m = 1 - dist / TRANSITION_HALF;
      // Smooth bell curve peaking at 1.0 under the boundary midpoint
      const smooth = m * m * (3 - 2 * m);
      if (smooth > maxMist) maxMist = smooth;
    }
  }
  return maxMist;
}

export function StoryStage({
  progress,
  reducedMotion,
  isLowPower,
  windField,
  pointerOffset,
  onFlyToWorld,
}: StoryStageProps) {
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [shaking, setShaking] = useState(false);
  const shakeTimerRef = useRef<number | null>(null);

  const lighting = useMemo(() => interpolateLighting(progress), [progress]);
  const mistLevel = computeMistWall(progress, reducedMotion);

  const activeIdx = Math.min(TOTAL_WORLDS - 1, Math.max(0, Math.floor(progress * TOTAL_WORLDS)));
  const activeWorld = STORY_WORLDS[activeIdx];

  // Mount only active world (plus neighbor if right at boundary) for 60fps memory/paint efficiency
  const visibleIndices = useMemo(() => {
    const indices = new Set<number>([activeIdx]);
    if (activeIdx > 0 && progress - activeIdx * WORLD_SPAN < TRANSITION_HALF) {
      indices.add(activeIdx - 1);
    }
    if (activeIdx < TOTAL_WORLDS - 1 && (activeIdx + 1) * WORLD_SPAN - progress < TRANSITION_HALF) {
      indices.add(activeIdx + 1);
    }
    return Array.from(indices);
  }, [activeIdx, progress]);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const triggerScreenShake = () => {
    setShaking(true);
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => setShaking(false), 380);
  };

  return (
    <div
      className={`story-stage ${shaking ? 'story-stage--shake' : ''}`}
      style={{ background: lighting.skyGradient }}
      aria-live="off"
    >
      {/* Continuous Sun -> Moon celestial arc & starfield */}
      <div className="celestial-layer" aria-hidden="true">
        {lighting.sunOpacity > 0.02 ? (
          <div
            className="celestial-sun"
            style={{
              left: `${lighting.celestialX}%`,
              top: `${lighting.celestialY}%`,
              opacity: lighting.sunOpacity,
            }}
          />
        ) : null}

        {lighting.moonOpacity > 0.02 ? (
          <>
            <div className="night-stars" style={{ opacity: lighting.nightFactor * 0.85 }} />
            <div
              className="celestial-moon"
              style={{
                left: `${Math.min(82, lighting.celestialX + 10)}%`,
                top: `${lighting.celestialY + 2}%`,
                opacity: lighting.moonOpacity,
              }}
            />
          </>
        ) : null}
      </div>

      {/* Active & transitioning continuous worlds */}
      {visibleIndices.map((idx) => {
        const world = STORY_WORLDS[idx];
        const t = computeWorldTransform(idx, progress, reducedMotion);
        const isCurrent = idx === activeIdx;

        return (
          <section
            key={world.id}
            id={world.id === 'proj-chest' ? 'projects' : world.id}
            aria-label={world.label}
            aria-hidden={!isCurrent}
            className={`story-world story-world--${world.id}`}
            style={{
              opacity: t.worldOpacity,
              filter: !isLowPower && t.worldBlur > 0.15 ? `blur(${t.worldBlur.toFixed(2)}px)` : undefined,
              zIndex: isCurrent ? 3 : 2,
              pointerEvents: isCurrent ? 'auto' : 'none',
            }}
          >
            {/* 5 depth layers per world */}
            <div className="world-layers" aria-hidden="true">
              {world.layers.map((layer, layerIdx) => {
                const depthScale =
                  t.exitP > 0
                    ? 1 + (layer.exitScale - 1) * t.exitP
                    : t.worldScale;
                const driftX =
                  t.exitP > 0
                    ? (layerIdx % 2 === 0 ? -1 : 1) * t.exitP * layer.pointerFactor * 36
                    : 0;
                const px = pointerOffset.x * layer.pointerFactor * 22;
                const py = pointerOffset.y * layer.pointerFactor * 14;

                return (
                  <div
                    key={layer.id}
                    className={`world-layer world-layer--${layer.depth} ${layer.cssClass || ''}`}
                    style={{
                      opacity: layer.opacity ?? 1,
                      transform: `translate3d(${(px + driftX).toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${depthScale.toFixed(3)})`,
                    }}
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
                        decoding={idx === 0 ? 'sync' : 'async'}
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        style={
                          {
                            '--desktop-pos': layer.objectPosition || 'center center',
                            '--portrait-pos': layer.portraitPosition || layer.objectPosition || 'center 35%',
                            '--portrait-scale': String(layer.portraitScale ?? 1),
                          } as React.CSSProperties
                        }
                      />
                    </picture>
                  </div>
                );
              })}
            </div>

            {/* Warm dusk/night lantern ambient overlay */}
            {lighting.lanternGlow > 0.35 && world.hudId !== 'home' ? (
              <div
                className="lantern-ambient-glow"
                style={{ opacity: (lighting.lanternGlow - 0.35) * 0.55 }}
                aria-hidden="true"
              />
            ) : null}

            {/* World Content traveling WITH depth */}
            <div
              className="world-content-wrap"
              style={{
                opacity: t.panelOpacity,
                transform: `translate3d(${(pointerOffset.x * 8).toFixed(1)}px, ${(t.panelY + pointerOffset.y * 5).toFixed(1)}px, 0) scale(${t.panelScale.toFixed(3)})`,
              }}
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
        );
      })}

      {/* Wind-driven leaves, petals & cursor mist wisps */}
      <WindOverlay
        windField={windField}
        weather={activeWorld.weather}
        isLowPower={isLowPower}
        reducedMotion={reducedMotion}
      />

      {/* Rising Mist Wall between worlds */}
      {mistLevel > 0.01 ? (
        <div
          className="mist-wall"
          aria-hidden="true"
          style={{
            opacity: mistLevel,
            transform: `scale(${(0.95 + mistLevel * 0.28).toFixed(3)})`,
            background: lighting.mistTint,
          }}
        >
          <img
            src={ASSETS.mist.src}
            alt=""
            width={ASSETS.mist.width}
            height={ASSETS.mist.height}
            className="mist-wall__img"
          />
        </div>
      ) : null}

      {/* Read-More Scroll Modal for About */}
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
