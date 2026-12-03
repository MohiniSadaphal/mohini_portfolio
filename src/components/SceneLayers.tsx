import { ASSETS } from '../assets.js';

interface SceneLayersProps {
  sceneId: 'home' | 'about' | 'projects' | 'skills' | 'contact';
  reduceLayers: boolean;
}

export function SceneLayers({ sceneId, reduceLayers }: SceneLayersProps) {
  const isHero = sceneId === 'home';
  const lazyProps = isHero
    ? { loading: 'eager' as const, decoding: 'sync' as const }
    : { loading: 'lazy' as const, decoding: 'async' as const };

  const sceneArt =
    sceneId === 'home'
      ? ASSETS.cliffsPines
      : sceneId === 'about'
        ? ASSETS.bamboo
        : sceneId === 'projects'
          ? ASSETS.pavilion
          : sceneId === 'skills'
            ? ASSETS.weapons
            : ASSETS.teahouse;

  return (
    <div className="scene-layers" aria-hidden="true">
      {/* Layer 1: Sky */}
      <div className="scene-layer" data-parallax="sky">
        <img
          src={ASSETS.skyDawn.src}
          alt=""
          width={ASSETS.skyDawn.width}
          height={ASSETS.skyDawn.height}
          {...(isHero ? { fetchPriority: 'high' as const } : {})}
          {...lazyProps}
        />
        {isHero ? <div className="sun-glow" /> : null}
      </div>

      {/* Layer 2: Far Misty Mountains (skipped on <980px or low memory) */}
      {!reduceLayers ? (
        <div
          className={`scene-layer scene-layer--far-mountains ${
            ASSETS.mountainsFar.blendMultiplyFallback ? 'scene-layer--multiply' : ''
          }`}
          data-parallax="far"
        >
          <img
            src={ASSETS.mountainsFar.src}
            alt=""
            width={ASSETS.mountainsFar.width}
            height={ASSETS.mountainsFar.height}
            {...lazyProps}
          />
        </div>
      ) : null}

      {/* Layer 3: Near Scene Silhouette / Cliffs & Pines */}
      <div
        className={`scene-layer ${sceneArt.blendMultiplyFallback ? 'scene-layer--multiply' : ''}`}
        data-parallax="near"
      >
        <img
          src={sceneArt.src}
          alt=""
          width={sceneArt.width}
          height={sceneArt.height}
          {...lazyProps}
        />
      </div>

      {/* Layer 4: Hero Swordsman */}
      {isHero ? (
        <div className="scene-layer scene-layer--swordsman" data-parallax="swordsman">
          <div className="swordsman-idle-sway">
            <img
              src={ASSETS.swordsman.src}
              alt=""
              width={ASSETS.swordsman.width}
              height={ASSETS.swordsman.height}
              fetchPriority="high"
              decoding="sync"
            />
          </div>
        </div>
      ) : null}

      {/* Layer 5: Foreground drifting mist */}
      <div className="scene-layer scene-layer--mist" data-parallax="mist">
        <div className="mist-idle-drift" style={{ width: '100%', height: '100%' }}>
          <img
            src={ASSETS.mist.src}
            alt=""
            width={ASSETS.mist.width}
            height={ASSETS.mist.height}
            {...lazyProps}
          />
        </div>
      </div>

      <div className="scene-scrim" />
    </div>
  );
}

