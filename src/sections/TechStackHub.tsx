import { lazy, Suspense, useState, type CSSProperties } from 'react';
import { PORTFOLIO, type TechItem } from '../data/portfolio';

const PortalCanvas = lazy(() =>
  import('../components/PortalCanvas').then((m) => ({ default: m.PortalCanvas }))
);

function TechTile({
  item,
  style,
  className = '',
}: {
  item: TechItem;
  style?: CSSProperties;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const initials = (item.label || item.name).slice(0, 2).toUpperCase();
  const mergedStyle = {
    '--brand-rgb': item.brandRgb,
    '--brand2-rgb': item.brand2Rgb,
    ...style,
  } as CSSProperties;

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`techstack-item ${item.invertAtRest ? 'invert-rest' : ''} ${className}`}
      style={mergedStyle}
      title={item.name}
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
  // Flatten all 24 verified technologies cleanly:
  // Outer clock ring: 16 tools (Big Data, Languages & Core Engineering)
  // Inner clock ring: 8 tools (Game Dev, 3D & UI/UX Design)
  const allItems = PORTFOLIO.techPyramid.flat();
  const outerItems = allItems.slice(0, 16);
  const innerItems = allItems.slice(16, 24);

  return (
    <section className="techstack-new" id="techstack" aria-labelledby="techstack-heading">
      {/* Seamless top & bottom vignette fades into #0b080c */}
      <div className="tech-chamber-fade" aria-hidden="true" />

      <div className="techstack-header reveal-up">
        <h2 id="techstack-heading">Tech Stack</h2>
        <p className="techstack-sub">
          Big Data Engineering · Game Development · UI/UX Design &amp; Motion
        </p>
      </div>

      {/* Desktop/Tablet Circular Clock Dial centered perfectly over the 3D Arc Reactor */}
      <div className="tech-clock-stage">
        <div className="tech-clock-reactor">
          <Suspense fallback={null}>
            <PortalCanvas />
          </Suspense>
        </div>
        <div className="tech-clock-overlay" aria-hidden="true" />

        {/* Faint concentric dial rings & subtle 12-hour tick markers */}
        <div className="tech-dial-ring tech-dial-ring-outer" aria-hidden="true" />
        <div className="tech-dial-ring tech-dial-ring-inner" aria-hidden="true" />
        <div className="tech-dial-ticks" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              className="tech-dial-tick"
              style={{ transform: `rotate(${i * 30}deg)` }}
            />
          ))}
        </div>

        {/* Outer Ring: 16 tiles evenly spaced around 360° (22.5° intervals) */}
        <div className="tech-ring-outer">
          {outerItems.map((item, i) => {
            const angleRad = ((i / outerItems.length) * Math.PI * 2) - Math.PI / 2;
            const rPct = 44.5;
            const left = 50 + Math.cos(angleRad) * rPct;
            const top = 50 + Math.sin(angleRad) * rPct;
            return (
              <TechTile
                key={item.name}
                item={item}
                className="is-dial-tile is-outer-tile"
                style={{ left: `${left.toFixed(2)}%`, top: `${top.toFixed(2)}%` }}
              />
            );
          })}
        </div>

        {/* Inner Ring: 8 tiles evenly spaced at compass positions (45° intervals) */}
        <div className="tech-ring-inner">
          {innerItems.map((item, i) => {
            const angleRad = ((i / innerItems.length) * Math.PI * 2) - Math.PI / 2;
            const rPct = 28.5;
            const left = 50 + Math.cos(angleRad) * rPct;
            const top = 50 + Math.sin(angleRad) * rPct;
            return (
              <TechTile
                key={item.name}
                item={item}
                className="is-dial-tile is-inner-tile"
                style={{ left: `${left.toFixed(2)}%`, top: `${top.toFixed(2)}%` }}
              />
            );
          })}
        </div>

        {/* Mobile Fallback Grid (<760px) keeping clean wrapping & zero overlap */}
        <div className="tech-mobile-grid">
          {allItems.map((item) => (
            <TechTile key={item.name} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
