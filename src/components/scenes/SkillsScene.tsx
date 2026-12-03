import { CONTENT } from '../../content.js';
import { SKILL_GROUPS } from '../../data/skills.js';
import './Scenes.css';

export function SkillsScene() {
  return (
    <section
      id="skills"
      className="scene scene--skills"
      aria-labelledby="skills-heading"
      data-scene="skills"
    >
      <div className="scene-content">
        <div className="scene-header">
          <p className="eyebrow" data-reveal-line>
            {CONTENT.skills.eyebrow}
          </p>
          <h2 id="skills-heading" className="font-display scene-heading" data-reveal-line>
            {CONTENT.skills.heading}
          </h2>
          <p className="scene-subtitle" data-reveal-line>
            {CONTENT.skills.subtitle}
          </p>
        </div>

        <div className="skills-grid">
          {SKILL_GROUPS.map((group) => (
            <article className="hanging-scroll" key={group.id} data-reveal-panel>
              <div className="skill-group__head">
                <h3 className="skill-group__title">{group.title}</h3>
                <span className="skill-group__seal" aria-hidden="true">
                  {group.seal}
                </span>
              </div>

              <ul className="skill-list">
                {group.techniques.map((tech) => (
                  <li key={tech.name} className="skill-item">
                    <div className="skill-item__top">
                      <span className="skill-item__name">{tech.name}</span>
                      <span className="skill-item__note">{tech.note}</span>
                    </div>
                    <div
                      className="skill-bar"
                      role="progressbar"
                      aria-label={`${tech.name} mastery`}
                      aria-valuenow={tech.level}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div className="skill-bar__fill" style={{ width: `${tech.level}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
