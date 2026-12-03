import { ASSETS } from '../assets.js';

interface MistTransitionProps {
  boundaryCount?: number;
}

export function MistTransition({ boundaryCount = 4 }: MistTransitionProps) {
  return (
    <>
      {Array.from({ length: boundaryCount }, (_, idx) => (
        <div
          key={idx}
          className={`mist-transition-overlay mist-boundary mist-boundary--${idx}`}
          aria-hidden="true"
          style={{ visibility: 'hidden', opacity: 0 }}
        >
          <div className="mist-transition-backdrop" />
          <img
            src={ASSETS.mist.src}
            alt=""
            width={ASSETS.mist.width}
            height={ASSETS.mist.height}
            decoding="async"
            className="mist-transition-image"
          />
        </div>
      ))}
    </>
  );
}

