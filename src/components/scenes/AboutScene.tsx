import { CONTENT } from '../../content.js';
import './Scenes.css';

export function AboutScene() {
  const { about } = CONTENT;

  return (
    <section id="about" className="scene scene--about" aria-labelledby="about-heading" data-scene="about">
      <div className="scene-content">
        <div className="scene-header">
          <p className="eyebrow" data-reveal-line>
            {about.eyebrow}
          </p>
          <h2 id="about-heading" className="font-display scene-heading" data-reveal-line>
            {about.heading}
          </h2>
        </div>

        <div className="about-grid">
          <article className="hanging-scroll" data-reveal-panel>
            <p className="about-card__label" data-reveal-line>
              {about.classCard.title}
            </p>
            <h3 className="about-card__title" data-reveal-line>
              {about.classCard.role}
            </h3>
            <p className="about-card__body" data-reveal-line>
              {about.classCard.body}
            </p>
          </article>

          <article className="hanging-scroll about-card--center" data-reveal-panel>
            <p className="about-card__label" data-reveal-line>
              {about.mainCard.title}
            </p>
            <p className="about-card__body" data-reveal-line>
              {about.mainCard.body}
            </p>

            <div className="about-stats">
              {about.mainCard.stats.map((stat) => (
                <div className="about-stat" key={stat.label}>
                  <span
                    className="about-stat__value"
                    data-count-to={stat.value}
                    data-count-suffix={stat.suffix}
                    data-count-decimals={stat.decimals ?? 0}
                  >
                    {stat.value}
                    {stat.suffix}
                  </span>
                  <span className="about-stat__label">{stat.label}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="hanging-scroll" data-reveal-panel>
            <p className="about-card__label" data-reveal-line>
              {about.questCard.title}
            </p>
            <h3 className="about-card__title" data-reveal-line>
              {about.questCard.status}
            </h3>
            <p className="about-card__body" data-reveal-line>
              {about.questCard.body}
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
