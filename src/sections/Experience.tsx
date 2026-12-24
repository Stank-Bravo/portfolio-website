import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function Experience() {
  const sectionRef = useRef<HTMLElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const fill = fillRef.current;
    if (!section || !fill) return;

    // Synced directly with GSAP ScrollTrigger + Lenis — eliminates raw scroll layout thrashing
    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top 65%',
      end: 'bottom 35%',
      scrub: true,
      onUpdate: (self) => {
        fill.style.height = `${(self.progress * 100).toFixed(1)}%`;
      },
    });

    return () => st.kill();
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
