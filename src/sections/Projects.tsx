import { ArrowUpRight } from 'lucide-react';
import { PipelineChart } from '../components/PipelineChart';
import { PORTFOLIO } from '../data/portfolio';

export function Projects() {
  const project = PORTFOLIO.featuredProject;

  return (
    <section className="work-section" id="work">
      <div className="section-container work-header reveal-up">
        <h2>
          My <span>Work</span>
        </h2>
        <p>Scroll horizontally on desktop · Verified resume project &amp; leadership highlights</p>
      </div>

      <div className="work-track-wrap">
        <div className="work-flex">
          {/* Card 01: Featured Verified Resume Project */}
          <article className="work-card-featured">
            <div>
              <div className="work-title-row">
                <h3>{project.index}</h3>
                <div className="work-title-meta">
                  <h4>{project.title}</h4>
                  <p>
                    {project.category} · {project.period}
                  </p>
                </div>
              </div>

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

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <PipelineChart />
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
            </div>
          </article>

          {/* Cards 02–04: Verified Resume Highlights (no fabricated projects) */}
          {PORTFOLIO.verifiedHighlights.map((item, idx) => (
            <article
              key={item.index}
              className={`work-card-small ${idx % 2 === 0 ? 'is-reversed' : ''}`}
            >
              <div>
                <div className="work-title-row">
                  <h3>{item.index}</h3>
                  <div className="work-title-meta">
                    <h4>{item.title}</h4>
                    <p>{item.category}</p>
                  </div>
                </div>
                <p className="work-desc">{item.description}</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div
                  style={{
                    padding: '18px 20px',
                    borderRadius: 14,
                    background: 'rgba(194, 164, 255, 0.05)',
                    border: '1px solid rgba(194, 164, 255, 0.18)',
                  }}
                >
                  <div style={{ fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--accentColor)' }}>
                    {item.meta}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--textPrimary)', marginTop: 8, lineHeight: 1.5 }}>
                    {item.tech}
                  </div>
                </div>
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
              </div>
            </article>
          ))}

          {/* End CTA Card matching Red1 */}
          <div className="work-card-cta">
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
