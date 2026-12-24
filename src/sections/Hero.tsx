import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, FileText } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

interface HeroProps {
  onOpenResume: () => void;
}

export function Hero({ onOpenResume }: HeroProps) {
  const roles = PORTFOLIO.developer.rotatingRoles;
  const [roleIdx, setRoleIdx] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setRoleIdx((i) => (i + 1) % roles.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [roles.length]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="landing-section" id="hero">
      <div className="landing-container">
        <div className="landing-intro">
          <h2>Hello! I&apos;m</h2>
          <h1>
            <span>{PORTFOLIO.developer.firstName}</span>
            <span>{PORTFOLIO.developer.lastName}</span>
          </h1>
          <p className="landing-sub">
            3rd Year <strong>B.Tech CSE (Big Data)</strong> student at NIIT University building{' '}
            <strong>distributed data pipelines</strong>, intuitive <strong>UI/UX systems</strong>, and
            exploring <strong>game development</strong>.
          </p>

          <div className="hero-badge-pill">
            <span className="dot" aria-hidden="true" />
            <span>CGPA 9.11 · Kota, Rajasthan</span>
          </div>

          <div className="hero-actions">
            <button
              type="button"
              className="hero-btn-primary"
              onClick={() => scrollTo('work')}
              data-cursor="disable"
            >
              <span>View My Work</span>
              <ArrowUpRight size={16} />
            </button>
            <button
              type="button"
              className="hero-btn-ghost"
              onClick={onOpenResume}
              data-cursor="disable"
            >
              <FileText size={15} />
              <span>Resume</span>
            </button>
          </div>
        </div>

        <div className="landing-info">
          <p className="landing-info-eyebrow">An Aspiring</p>
          <div className="role-swap-window" aria-live="polite">
            {roles.map((role, i) => (
              <div
                key={`${role.top}-${role.bottom}`}
                className={`role-swap-item ${i === roleIdx ? 'is-active' : ''}`}
              >
                <span className="role-swap-top">{role.top}</span>
                <span className="role-swap-bottom">{role.bottom}</span>
              </div>
            ))}
          </div>
          <div className="role-dots" role="tablist" aria-label="Role highlights">
            {roles.map((role, i) => (
              <button
                key={role.top}
                type="button"
                role="tab"
                aria-selected={i === roleIdx}
                aria-label={`${role.top} ${role.bottom}`}
                className={`role-dot ${i === roleIdx ? 'is-active' : ''}`}
                onClick={() => setRoleIdx(i)}
                data-cursor="disable"
              />
            ))}
          </div>
        </div>
      </div>

      <a
        href="#about"
        onClick={(e) => {
          e.preventDefault();
          scrollTo('about');
        }}
        className="scroll-hint"
        data-cursor="disable"
      >
        <span>Scroll</span>
        <ArrowDown size={13} aria-hidden="true" />
      </a>
    </section>
  );
}
