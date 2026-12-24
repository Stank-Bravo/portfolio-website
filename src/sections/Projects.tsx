import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { PipelineChart } from '../components/PipelineChart';
import { PORTFOLIO } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const project = PORTFOLIO.featuredProject;

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const bar = progressRef.current;
    if (!section || !viewport || !track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const mm = gsap.matchMedia();

    // Desktop (>=900px): Pin #work so vertical scrolling travels horizontally across all cards first
    mm.add('(min-width: 900px)', () => {
      const getScrollAmount = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(getScrollAmount(), 480)}`,
          pin: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 1,
          onUpdate: (self) => {
            if (bar) bar.style.width = `${(self.progress * 100).toFixed(1)}%`;
          },
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track, { clearProps: 'transform' });
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section className="work-section" id="work" ref={sectionRef}>
      <div className="section-container work-header-wrap">
        <div className="work-header">
          <h2>
            My <span>Work</span>
          </h2>
          <div className="work-header-right">
            <p>Scroll to browse projects · Verified resume highlights</p>
            <div className="work-progress-track" aria-hidden="true">
              <div className="work-progress-fill" ref={progressRef} />
            </div>
          </div>
        </div>
      </div>

      <div className="work-track-wrap" ref={viewportRef}>
        <div className="work-flex" ref={trackRef}>
          {/* Card 01: Featured Verified Resume Project */}
          <article className="work-card work-card-featured">
            <header className="work-card-header">
              <span className="work-index">{project.index}</span>
              <div className="work-card-heading">
                <h3>{project.title}</h3>
                <p>
                  {project.category} · {project.period}
                </p>
              </div>
            </header>

            <div className="work-featured-body">
              <div className="work-featured-copy">
                <p className="work-desc">{project.summary}</p>
                <ul className="work-bullets">
                  {project.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <div className="work-tech-pills">
                  {project.tech.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </div>

              <div className="work-featured-viz">
                <PipelineChart />
              </div>
            </div>

            <footer className="work-card-footer">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="work-card-link"
                data-cursor="disable"
              >
                <span>Explore GitHub Profile</span>
                <ArrowUpRight size={15} />
              </a>
            </footer>
          </article>

          {/* Cards 02–04: Verified Resume Highlights (uniform top-aligned headers) */}
          {PORTFOLIO.verifiedHighlights.map((item) => (
            <article key={item.index} className="work-card work-card-small">
              <header className="work-card-header">
                <span className="work-index">{item.index}</span>
                <div className="work-card-heading">
                  <h3>{item.title}</h3>
                  <p>{item.category}</p>
                </div>
              </header>

              <div className="work-small-body">
                <p className="work-desc">{item.description}</p>
                <div className="work-highlight-box">
                  <div className="work-highlight-label">{item.meta}</div>
                  <div className="work-highlight-tech">{item.tech}</div>
                </div>
              </div>

              <footer className="work-card-footer">
                <a
                  href={item.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="work-card-link"
                  data-cursor="disable"
                >
                  <span>{item.linkLabel}</span>
                  <ArrowUpRight size={15} />
                </a>
              </footer>
            </article>
          ))}

          {/* End CTA Card */}
          <div className="work-card work-card-cta">
            <h3>Want to see more?</h3>
            <p>Follow my upcoming Big Data, UI/UX &amp; Game Dev repositories on GitHub.</p>
            <a
              href={PORTFOLIO.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="see-all-btn"
              data-cursor="disable"
            >
              <span>Visit GitHub</span>
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
