import './Loader.css';

interface LoaderProps {
  progress: number;
  done: boolean;
  initials: string;
}

export function Loader({ progress, done, initials }: LoaderProps) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (Math.min(100, Math.max(0, progress)) / 100) * circumference;

  return (
    <div
      className={`loader-screen ${done ? 'loader-screen--done' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading scene artwork"
      aria-hidden={done}
    >
      <div className="loader-enso">
        <svg className="loader-enso__svg" viewBox="0 0 112 112" aria-hidden="true">
          <circle className="loader-enso__track" cx="56" cy="56" r={radius} />
          <circle
            className="loader-enso__stroke"
            cx="56"
            cy="56"
            r={radius}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <span className="loader-enso__seal">{initials}</span>
      </div>
      <p className="loader-label">Entering the Mist · {Math.round(progress)}%</p>
    </div>
  );
}

