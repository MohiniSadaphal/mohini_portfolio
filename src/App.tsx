import { lazy, Suspense, useCallback, useMemo, useRef, useState } from 'react';
import { ASSETS } from './assets.js';
import { CONTENT } from './content.js';
import { useWorldCapabilities } from './hooks/useWorldCapabilities';
import { usePreload } from './hooks/usePreload';
import { useLenis } from './hooks/useLenis';
import { useContinuousWorldScroll } from './hooks/useContinuousWorldScroll';
import { Loader } from './components/Loader';
import { Hud } from './components/Hud';
import { FallbackBackdrop } from './components/FallbackBackdrop';
import { HomeScene } from './components/scenes/HomeScene';
import { AboutScene } from './components/scenes/AboutScene';
import { ProjectsScene } from './components/scenes/ProjectsScene';
import { SkillsScene } from './components/scenes/SkillsScene';
import { ContactScene } from './components/scenes/ContactScene';

const WorldCanvas = lazy(() => import('./components/WorldCanvas').then((m) => ({ default: m.WorldCanvas })));

export function App() {
  const { use3D, reducedMotion } = useWorldCapabilities();
  const progressRef = useRef<number>(0);

  const heroUrls = useMemo(
    () => [
      ASSETS.skyDawn.src,
      ASSETS.mountainsFar.src,
      ASSETS.cliffsPines.src,
      ASSETS.swordsman.src,
      ASSETS.mist.src,
    ],
    []
  );

  const { progress, done } = usePreload(heroUrls, 600);
  const [activeSection, setActiveSection] = useState('home');
  const { scrollToTarget } = useLenis(reducedMotion);

  useContinuousWorldScroll({
    progressRef,
    reducedMotion,
    onActiveChange: setActiveSection,
  });

  const handleNavigate = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (el) {
        scrollToTarget(el);
        setActiveSection(id);
      }
    },
    [scrollToTarget]
  );

  return (
    <>
      <Loader progress={progress} done={done} initials={CONTENT.owner.initials} />

      {use3D ? (
        <Suspense fallback={null}>
          <WorldCanvas progressRef={progressRef} />
        </Suspense>
      ) : (
        <FallbackBackdrop progressRef={progressRef} reducedMotion={reducedMotion} />
      )}

      <Hud activeSection={activeSection} onNavigate={handleNavigate} />

      <main className="portfolio-main">
        <HomeScene onStartJourney={() => handleNavigate('about')} />
        <AboutScene />
        <ProjectsScene />
        <SkillsScene />
        <ContactScene />
      </main>

      <footer className="site-footer">
        <p style={{ margin: 0 }}>
          {CONTENT.owner.name} · {CONTENT.footer.note}
        </p>
      </footer>
    </>
  );
}

export default App;
