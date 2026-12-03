import { CONTENT } from '../../content.js';
import { PROJECTS } from '../../data/projects.js';
import './Scenes.css';

export function ProjectsScene() {
  return (
    <section
      id="projects"
      className="scene scene--projects"
      aria-labelledby="projects-heading"
      data-scene="projects"
    >
      <div className="scene-content">
        <div className="scene-header">
          <p className="eyebrow" data-reveal-line>
            {CONTENT.projects.eyebrow}
          </p>
          <h2 id="projects-heading" className="font-display scene-heading" data-reveal-line>
            {CONTENT.projects.heading}
          </h2>
          <p className="scene-subtitle" data-reveal-line>
            {CONTENT.projects.subtitle}
          </p>
        </div>

        <div className="projects-grid">
          {PROJECTS.map((project) => (
            <article className="hanging-scroll project-card" key={project.id} data-reveal-panel>
              <div>
                <div className="project-card__head">
                  <h3 className="project-card__title" data-reveal-line>
                    {project.title}
                  </h3>
                  <span className="project-card__seal" aria-hidden="true">
                    {project.seal}
                  </span>
                </div>
                <p className="project-card__summary" data-reveal-line>
                  {project.summary}
                </p>
              </div>

              <div>
                <ul className="project-card__tags" aria-label={`${project.title} technologies`}>
                  {project.tags.map((tag) => (
                    <li key={tag} className="project-tag">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="project-card__actions">
                <a
                  href={project.codeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="seal-button"
                >
                  View code
                </a>
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="seal-button seal-button--ghost"
                  >
                    Live demo ↗
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
