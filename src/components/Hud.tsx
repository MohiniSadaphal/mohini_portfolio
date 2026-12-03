import React from 'react';
import { CONTENT } from '../content.js';
import { ASSETS } from '../assets.js';
import { DockIcon, SocialIcon } from './Icons';
import './Hud.css';

interface HudProps {
  activeSection: string;
  onNavigate: (id: string) => void;
}

export function Hud({ activeSection, onNavigate }: HudProps) {
  const handleClick = (e: React.MouseEvent<HTMLElement>, id: string) => {
    e.preventDefault();
    onNavigate(id);
  };

  return (
    <>
      <header className="hud-header">
        <a
          href="#home"
          className="hud-logo hud-surface"
          aria-label={`${CONTENT.owner.name} — Back to top`}
          onClick={(e) => handleClick(e, 'home')}
        >
          <span className="hud-logo__seal" aria-hidden="true">
            印
          </span>
          <span className="hud-logo__text">{CONTENT.owner.initials}</span>
        </a>

        <nav className="hud-topnav" aria-label="Primary navigation">
          <ul className="hud-topnav__list">
            {CONTENT.topNav.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="hud-topnav__link"
                  aria-current={activeSection === item.id ? 'true' : undefined}
                  onClick={(e) => handleClick(e, item.id)}
                >
                  <span>{item.label}</span>
                  {item.badge ? <span className="hud-topnav__badge">{item.badge}</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a
          href={ASSETS.resumePdf}
          target="_blank"
          rel="noopener noreferrer"
          className="hud-resume hud-surface"
        >
          <span>{CONTENT.owner.resumeLabel}</span>
          <span aria-hidden="true">↗</span>
        </a>
      </header>

      <nav className="hud-left-dock hud-surface" aria-label="Scene navigation">
        <ul className="hud-left-dock__list">
          {CONTENT.sections.map((section) => {
            const isActive = activeSection === section.id;
            return (
              <li key={section.id}>
                <button
                  type="button"
                  className={`hud-dock-btn ${isActive ? 'hud-dock-btn--active' : ''}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => onNavigate(section.id)}
                >
                  <DockIcon id={section.id} />
                  <span>{section.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <aside className="hud-right-dock hud-surface" aria-label="Social links">
        <ul className="hud-right-dock__list">
          {CONTENT.contact.socials.map((social) => (
            <li key={social.id}>
              <a
                href={social.href}
                target={social.id === 'email' || social.id === 'phone' ? undefined : '_blank'}
                rel={social.id === 'email' || social.id === 'phone' ? undefined : 'noopener noreferrer'}
                aria-label={social.label}
                className="hud-social-link"
              >
                <SocialIcon id={social.id} />
              </a>
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
}

