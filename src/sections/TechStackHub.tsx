import { useState } from 'react';
import { PortalCanvas } from '../components/PortalCanvas';
import { PORTFOLIO, type TechItem } from '../data/portfolio';

function TechTile({ item }: { item: TechItem }) {
  const [failed, setFailed] = useState(false);
  const initials = (item.label || item.name).slice(0, 2).toUpperCase();

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`techstack-item ${item.invertAtRest ? 'invert-rest' : ''}`}
      title={item.note ? `${item.name} — ${item.note}` : item.name}
      aria-label={item.name}
      data-cursor="disable"
    >
      {failed ? (
        <span className="techstack-fallback" aria-hidden="true">
          {initials}
        </span>
      ) : (
        <img
          src={item.icon}
          alt={item.name}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
      <span>{item.label || item.name}</span>
    </a>
  );
}

export function TechStackHub() {
  return (
    <section className="techstack-new" id="techstack" aria-labelledby="techstack-heading">
      <div className="techstack-portal-container">
        <PortalCanvas />
        <div className="techstack-overlay" />
      </div>

      <div className="techstack-content reveal-up">
        <h2 id="techstack-heading">Tech Stack</h2>
        <p className="techstack-sub">
          Big Data Engineering · Game Development · UI/UX Design &amp; Motion
        </p>

        <div className="techstack-pyramid">
          {PORTFOLIO.techPyramid.map((row, rIdx) => (
            <div className="techstack-row" key={rIdx}>
              {row.map((item) => (
                <TechTile key={item.name} item={item} />
              ))}
            </div>
          ))}
        </div>

        <p className="techstack-footnote">
          *Kafka is marked with an asterisk to match the original resume notation. Hover any tile
          for its full-color brand mark, or click to visit official documentation.
        </p>
      </div>
    </section>
  );
}
