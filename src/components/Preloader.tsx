import { useEffect, useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [percent, setPercent] = useState(0);
  const [expanding, setExpanding] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPercent(100);
      setHidden(true);
      onComplete();
      return;
    }

    document.body.classList.add('preloader-lock');
    const timer = window.setInterval(() => {
      setPercent((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          return 100;
        }
        return Math.min(100, prev + Math.ceil(Math.random() * 11 + 6));
      });
    }, 55);

    return () => {
      window.clearInterval(timer);
      document.body.classList.remove('preloader-lock');
    };
  }, [onComplete]);

  useEffect(() => {
    if (percent < 100) return;
    const t1 = window.setTimeout(() => setExpanding(true), 220);
    const t2 = window.setTimeout(() => {
      setHidden(true);
      document.body.classList.remove('preloader-lock');
      onComplete();
    }, 680);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [percent, onComplete]);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  if (hidden) return null;

  return (
    <div className={`loading-screen ${expanding ? 'is-leaving' : ''}`} role="status" aria-live="polite">
      <div className="loading-header">
        <span className="loader-title">{PORTFOLIO.developer.fullName}</span>
        <div className="loaderGame-container" aria-hidden="true">
          <div className="loaderGame-in">
            {Array.from({ length: 24 }).map((_, i) => (
              <div key={i} className="loaderGame-line" />
            ))}
          </div>
          <div className="loaderGame-ball" />
        </div>
      </div>

      <div className="loading-marquee-track" aria-hidden="true">
        <div className="loading-marquee-inner">
          <span>Big Data Engineer</span>
          <span>UI/UX Designer</span>
          <span>Game Developer</span>
          <span>Big Data Engineer</span>
          <span>UI/UX Designer</span>
          <span>Game Developer</span>
        </div>
      </div>

      <button
        type="button"
        className={`loading-wrap ${expanding ? 'is-expanding' : ''}`}
        onMouseMove={handleMouseMove}
        onClick={() => setPercent(100)}
        aria-label="Enter portfolio"
      >
        <div className="loading-hover" />
        <div className="loading-button">
          <span>{percent >= 100 ? 'Welcome' : `Loading ${percent}%`}</span>
          {percent < 100 && <span className="loading-cursor-block" aria-hidden="true" />}
        </div>
      </button>
    </div>
  );
}
