import React, { useState } from 'react';
import { CONTENT } from '../content.js';
import { ASSETS } from '../assets.js';
import { SocialIcon } from './Icons';

interface ContactTeahouseProps {
  onScreenShake: () => void;
}

export function ContactTeahouse({ onScreenShake }: ContactTeahouseProps) {
  const { contact, owner } = CONTENT;
  const [stamped, setStamped] = useState(false);
  const [craneFlying, setCraneFlying] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const triggerSealAndCrane = () => {
    setStamped(true);
    setCraneFlying(false);
    onScreenShake();
    window.setTimeout(() => {
      setCraneFlying(true);
    }, 260);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    triggerSealAndCrane();

    if (!contact.formspreeEndpoint) {
      setStatus('sent');
      const form = e.currentTarget;
      const data = new FormData(form);
      const msg = String(data.get('message') || '');
      const sender = String(data.get('email') || '');
      const subject = encodeURIComponent(`Portfolio inquiry from ${sender || 'visitor'}`);
      const body = encodeURIComponent(msg);
      window.location.href = `mailto:${owner.email}?subject=${subject}&body=${body}`;
      return;
    }

    const form = e.currentTarget;
    const formData = new FormData(form);
    setStatus('sending');
    try {
      const res = await fetch(contact.formspreeEndpoint, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        setStatus('sent');
        form.reset();
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <article className="hanging-scroll contact-scroll">
      <div className={`contact-stamp-wrap ${stamped ? 'contact-stamp-wrap--pressed' : ''}`}>
        <img
          src={ASSETS.seal.src}
          alt=""
          aria-hidden="true"
          width={ASSETS.seal.width}
          height={ASSETS.seal.height}
          className="contact-stamp"
        />
      </div>

      {/* Folding / flying origami paper crane */}
      <svg
        viewBox="0 0 120 90"
        className={`paper-crane ${craneFlying ? 'paper-crane--flying' : ''}`}
        aria-hidden="true"
      >
        <polygon points="10,56 54,40 44,68" fill="#efe8d8" stroke="#14130f" strokeWidth="2" />
        <polygon points="54,40 104,24 68,54" fill="#e5d7b8" stroke="#14130f" strokeWidth="2" />
        <polygon points="44,68 68,54 88,76" fill="#d9c69e" stroke="#14130f" strokeWidth="2" />
        <polygon points="104,24 116,18 98,32" fill="#b3261e" />
      </svg>

      <p className="contact-message">{contact.message}</p>

      <form className="contact-form" onSubmit={handleSubmit}>
        <div className="contact-form__row">
          <div className="contact-field">
            <label htmlFor="contact-email">Your Email</label>
            <input id="contact-email" name="email" type="email" required placeholder="you@example.com" />
          </div>
          <div className="contact-field">
            <label htmlFor="contact-msg">Message</label>
            <input
              id="contact-msg"
              name="message"
              type="text"
              required
              placeholder="Share a quest, role, or greeting…"
            />
          </div>
        </div>

        <div className="contact-actions">
          <button type="submit" className="seal-button" disabled={status === 'sending'}>
            {status === 'sending' ? 'Folding Crane…' : 'Stamp & Send Crane'}
          </button>
          <a href={`mailto:${owner.email}`} className="seal-button seal-button--ghost">
            {contact.emailCta}
          </a>
          <a
            href={ASSETS.resumePdf}
            target="_blank"
            rel="noopener noreferrer"
            className="seal-button seal-button--ghost"
          >
            {owner.resumeLabel} ↗
          </a>
        </div>

        {status === 'sent' ? (
          <p className="contact-thankyou" role="status">
            Seal stamped — thank you, your crane is on the wind to {owner.name}.
          </p>
        ) : null}
        {status === 'error' ? (
          <p className="contact-status" style={{ color: 'var(--seal)' }}>
            Could not submit directly — use the {contact.emailCta} button above.
          </p>
        ) : null}
      </form>

      <div className="contact-socials-inline" aria-label="Direct contact links">
        {contact.socials.map((social) => (
          <a
            key={social.id}
            href={social.href}
            target={social.id === 'email' || social.id === 'phone' ? undefined : '_blank'}
            rel={social.id === 'email' || social.id === 'phone' ? undefined : 'noopener noreferrer'}
            className="contact-social-chip"
          >
            <SocialIcon id={social.id} />
            <span>{social.label}</span>
          </a>
        ))}
      </div>
    </article>
  );
}

