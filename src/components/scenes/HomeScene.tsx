import { CONTENT } from '../../content.js';
import './Scenes.css';

interface HomeSceneProps {
  onStartJourney: () => void;
}

export function HomeScene({ onStartJourney }: HomeSceneProps) {
  return (
    <section id="home" className="scene scene--home" aria-labelledby="home-heading" data-scene="home">
      <div className="scene-content">
        <div className="home-layout">
          <div className="hanging-scroll home-scroll-card" data-reveal-panel>
            <p className="eyebrow" data-reveal-line>
              {CONTENT.hero.eyebrow}
            </p>
            <h1 id="home-heading" className="font-display home-title" data-reveal-line>
              {CONTENT.owner.name}
            </h1>
            <p className="home-role" data-reveal-line>
              {CONTENT.owner.title}
            </p>
            <p className="home-tagline" data-reveal-line>
              {CONTENT.owner.tagline}
            </p>
            <div className="home-actions" data-reveal-line>
              <button type="button" className="seal-button" onClick={onStartJourney}>
                {CONTENT.hero.ctaLabel}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="scroll-hint" aria-hidden="true">
        <span className="scroll-hint__text">{CONTENT.hero.scrollHint}</span>
        <span className="scroll-hint__line" />
      </div>
    </section>
  );
}
