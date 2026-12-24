import { useEffect, useRef } from 'react';
import { PORTFOLIO } from '../data/portfolio';

export function Experience() {
  const sectionRef = useRef<HTMLElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const fill = fillRef.current;
    if (!section || !fill) return;

    const update = () => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const total = Math.max(rect.height - vh * 0.35, 1);
      const passed = vh * 0.65 - rect.top;
      const pct = Math.max(0, Math.min(100, (passed / total) * 100));
      fill.style.height = `${pct.toFixed(1)}%`;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <section className="career-section section-container" id="experience" ref={sectionRef}>
      <h2 className="reveal-up">
        My career <span>&amp;</span>
        <br />
        experience
      </h2>

      <div className="career-info">
        <div className="career-timeline" aria-hidden="true">
          <div className="career-timeline-fill" ref={fillRef}>
            <div className="career-dot" />
          </div>
        </div>

        {PORTFOLIO.experiences.map((exp) => (
          <article className="career-info-box reveal-up" key={`${exp.position}-${exp.company}`}>
            <div className="career-info-in">
              <div className="career-role">
                <h4>{exp.position}</h4>
                <h5>{exp.company}</h5>
                <div className="career-period">{exp.period}</div>
              </div>
              <h3 className="career-year">{exp.yearLabel}</h3>
            </div>

            <div className="career-desc">
              <p>{exp.description}</p>
              <div className="career-tags">
                {exp.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
