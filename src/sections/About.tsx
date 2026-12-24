import { PORTFOLIO } from '../data/portfolio';

export function About() {
  return (
    <section className="about-section" id="about">
      <div className="about-inner">
        <div className="about-me reveal-up">
          <h3>{PORTFOLIO.about.eyebrow}</h3>
          <p>{PORTFOLIO.about.description}</p>
          <div className="about-meta-row">
            <span className="about-meta-chip">NIIT University (2024–2028)</span>
            <span className="about-meta-chip">CGPA 9.11</span>
            <span className="about-meta-chip">Big Data · UI/UX · Game Dev</span>
            <span className="about-meta-chip">{PORTFOLIO.developer.location}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
