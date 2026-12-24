import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUpRight, FileText } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

interface HeroProps {
  onOpenResume: () => void;
}

const GREETINGS = [
  { text: 'Hello!', lang: 'en', label: 'English' },
  { text: 'नमस्ते!', lang: 'hi', label: 'Hindi' },
  { text: 'こんにちは!', lang: 'ja', label: 'Japanese' },
  { text: 'Привет!', lang: 'ru', label: 'Russian' },
  { text: '¡Hola!', lang: 'es', label: 'Spanish' },
];

function splitGraphemes(text: string): string[] {
  const intlWithSeg = Intl as unknown as {
    Segmenter?: new (
      locales?: string,
      options?: { granularity: 'grapheme' }
    ) => { segment: (input: string) => Iterable<{ segment: string }> };
  };
  if (typeof intlWithSeg.Segmenter === 'function') {
    const segmenter = new intlWithSeg.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

export function Hero({ onOpenResume }: HeroProps) {
  const roles = PORTFOLIO.developer.rotatingRoles;
  const [roleIdx, setRoleIdx] = useState(0);

  const segmentedGreetings = useMemo(
    () => GREETINGS.map((g) => ({ ...g, chars: splitGraphemes(g.text) })),
    []
  );

  const [greetIdx, setGreetIdx] = useState(0);
  const [charCount, setCharCount] = useState(segmentedGreetings[0].chars.length);
  const [isDeleting, setIsDeleting] = useState(false);

  // Multilingual typewriter effect: English -> Hindi -> Japanese -> Russian -> Spanish
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setGreetIdx(0);
      setCharCount(segmentedGreetings[0].chars.length);
      return;
    }

    const current = segmentedGreetings[greetIdx];
    const total = current.chars.length;
    let delay = isDeleting ? 55 : 105;

    if (!isDeleting && charCount >= total) {
      delay = 1550;
    } else if (isDeleting && charCount === 0) {
      delay = 260;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting) {
        if (charCount < total) {
          setCharCount((c) => c + 1);
        } else {
          setIsDeleting(true);
        }
      } else if (charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setIsDeleting(false);
        setGreetIdx((i) => (i + 1) % segmentedGreetings.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charCount, greetIdx, isDeleting, segmentedGreetings]);

  const activeGreeting = segmentedGreetings[greetIdx];
  const typedGreeting = activeGreeting.chars.slice(0, charCount).join('');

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
          <h2 className="hero-greeting" aria-label="Hello, I am">
            <span className="typed-greeting" lang={activeGreeting.lang}>
              {typedGreeting}
            </span>
            <span className="typed-cursor" aria-hidden="true" />
            <span className="greeting-suffix"> I&apos;m</span>
          </h2>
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
