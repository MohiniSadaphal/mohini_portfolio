import React, { useState } from 'react';
import { CONTENT } from '../../content.js';
import { ASSETS } from '../../assets.js';
import { SocialIcon } from '../Icons';
import './Scenes.css';

export function ContactScene() {
  const { contact, owner } = CONTENT;
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!contact.formspreeEndpoint) return;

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
    <section
      id="contact"
      className="scene scene--contact"
      aria-labelledby="contact-heading"
      data-scene="contact"
    >
      <div className="scene-content">
        <div className="scene-header" style={{ textAlign: 'center' }}>
          <p className="eyebrow" data-reveal-line>
            {contact.eyebrow}
          </p>
          <h2 id="contact-heading" className="font-display scene-heading" data-reveal-line>
            {contact.heading}
          </h2>
        </div>

        <div className="contact-layout">
          <article className="hanging-scroll contact-scroll" data-reveal-panel>
            <img
              src={ASSETS.seal.src}
              alt=""
              aria-hidden="true"
              width={ASSETS.seal.width}
              height={ASSETS.seal.height}
              loading="lazy"
              decoding="async"
              className="contact-stamp"
              data-seal-stamp
            />

            <p className="contact-message" data-reveal-line>
              {contact.message}
            </p>

            <div className="contact-actions" data-reveal-line>
              <a href={`mailto:${owner.email}`} className="seal-button">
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

            {contact.formspreeEndpoint ? (
              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="contact-field">
                  <label htmlFor="contact-email">Your Email</label>
                  <input id="contact-email" name="email" type="email" required placeholder="you@example.com" />
                </div>
                <div className="contact-field">
                  <label htmlFor="contact-msg">Message</label>
                  <textarea id="contact-msg" name="message" rows={3} required placeholder="Tell me about your quest..." />
                </div>
                <div>
                  <button type="submit" className="seal-button" disabled={status === 'sending'}>
                    {status === 'sending' ? 'Dispatching…' : 'Send Scroll'}
                  </button>
                </div>
                {status === 'sent' ? (
                  <p className="contact-status">Scroll received. I will reply soon.</p>
                ) : null}
                {status === 'error' ? (
                  <p className="contact-status" style={{ color: 'var(--seal)' }}>
                    Could not send form — please use the email button above.
                  </p>
                ) : null}
              </form>
            ) : null}

            <div className="contact-socials-mobile" aria-label="Social links">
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
        </div>
      </div>
    </section>
  );
}
