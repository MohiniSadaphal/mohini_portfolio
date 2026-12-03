import React, { useState } from 'react';
import { CONTENT } from '../content.js';
import { ASSETS } from '../assets.js';
import { STORY_WORLDS } from '../data/worlds';
import { DockIcon, SocialIcon } from './Icons';
import './Hud.css';

interface HudProps {
  activeHudId: string;
  activeWorldId: string;
  progress: number;
  onNavigate: (id: 'home' | 'about' | 'projects' | 'skills' | 'contact') => void;
  onFlyToWorldIndex: (idx: number) => void;
  gyroEnabled: boolean;
  onRequestGyro: () => void;
}

export function Hud({
  activeHudId,
  activeWorldId,
  progress,
  onNavigate,
  onFlyToWorldIndex,
  gyroEnabled,
  onRequestGyro,
}: HudProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleWorldClick = (
    e: React.MouseEvent<HTMLElement>,
    id: 'home' | 'about' | 'projects' | 'skills' | 'contact'
  ) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      {/* Continuous journey progress line along top edge */}
      <div className="journey-progress-bar" aria-hidden="true">
        <div
          className="journey-progress-bar__fill"
          style={{ transform: `scaleX(${Math.min(1, Math.max(0.02, progress))})` }}
        />
      </div>

      <header className="hud-header">
        <a
          href="#home"
          className="hud-logo hud-surface"
          aria-label={`${CONTENT.owner.name} — Back to Home`}
          onClick={(e) => handleWorldClick(e, 'home')}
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
                  aria-current={activeHudId === item.id ? 'true' : undefined}
                  onClick={(e) =>
                    handleWorldClick(e, item.id as 'home' | 'about' | 'projects' | 'skills' | 'contact')
                  }
                >
                  <span>{item.label}</span>
                  {item.badge ? <span className="hud-topnav__badge">{item.badge}</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hud-top-actions">
          <a
            href={ASSETS.resumePdf}
            target="_blank"
            rel="noopener noreferrer"
            className="hud-resume hud-surface"
          >
            <span>{CONTENT.owner.resumeLabel}</span>
            <span aria-hidden="true">↗</span>
          </a>

          <button
            type="button"
            className="hud-menu-btn hud-surface"
            aria-expanded={menuOpen}
            aria-controls="mobile-story-menu"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </header>

      {/* Left route dock (Desktop) / Bottom 5-world dock (Mobile & Tablet) */}
      <nav className="hud-left-dock hud-surface" aria-label="Story worlds">
        <div className="hud-route-track" aria-hidden="true">
          <div
            className="hud-route-track__fill"
            style={{ transform: `scaleY(${Math.min(1, Math.max(0.05, progress))})` }}
          />
        </div>
        <ul className="hud-left-dock__list">
          {CONTENT.sections.map((section) => {
            const isActive = activeHudId === section.id;
            return (
              <li key={section.id}>
                <button
                  type="button"
                  className={`hud-dock-btn ${isActive ? 'hud-dock-btn--active' : ''}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() =>
                    onNavigate(section.id as 'home' | 'about' | 'projects' | 'skills' | 'contact')
                  }
                >
                  <DockIcon id={section.id} />
                  <span>{section.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Right Social Dock (Desktop) */}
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

      {/* Full-Screen Menu (accessible on mobile & tablet, keeps every link & social available) */}
      {menuOpen ? (
        <div
          id="mobile-story-menu"
          className="full-menu-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Full navigation and social links"
        >
          <div className="full-menu-inner">
            <div className="full-menu-header">
              <span className="font-display full-menu-title">{CONTENT.owner.name}</span>
              <button
                type="button"
                className="seal-button"
                style={{ padding: '0.5rem 1rem' }}
                onClick={() => setMenuOpen(false)}
              >
                Close ✕
              </button>
            </div>

            <div className="full-menu-section">
              <p className="eyebrow">Worlds & Mini-Worlds</p>
              <ul className="full-menu-grid">
                {STORY_WORLDS.map((w, idx) => (
                  <li key={w.id}>
                    <button
                      type="button"
                      className={`full-menu-link ${activeWorldId === w.id ? 'full-menu-link--active' : ''}`}
                      onClick={() => {
                        setMenuOpen(false);
                        onFlyToWorldIndex(idx);
                      }}
                    >
                      <span>{w.label}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="full-menu-section">
              <p className="eyebrow">Socials & Direct Contact</p>
              <div className="full-menu-socials">
                {CONTENT.contact.socials.map((social) => (
                  <a
                    key={social.id}
                    href={social.href}
                    target={social.id === 'email' || social.id === 'phone' ? undefined : '_blank'}
                    rel={social.id === 'email' || social.id === 'phone' ? undefined : 'noopener noreferrer'}
                    className="full-menu-social-btn"
                  >
                    <SocialIcon id={social.id} />
                    <span>{social.label}</span>
                  </a>
                ))}
                <a
                  href={ASSETS.resumePdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="seal-button"
                >
                  {CONTENT.owner.resumeLabel} ↗
                </a>
              </div>
            </div>

            <div className="full-menu-section">
              <button type="button" className="seal-button seal-button--ghost" onClick={onRequestGyro}>
                {gyroEnabled ? 'Motion Tilt Active ✓' : 'Enable Motion Tilt (Gyro)'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
