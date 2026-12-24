import { useState } from 'react';
import { UserRound } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

export function About() {
  const [photoMissing, setPhotoMissing] = useState(false);

  return (
    <section className="about-section" id="about">
      <div className="section-container about-grid">
        <div className="about-photo-col reveal-up">
          <div className="about-photo-ring">
            <div className="about-photo-frame">
              {photoMissing ? (
                <div className="about-photo-fallback" aria-label={`${PORTFOLIO.developer.fullName} portrait placeholder`}>
                  <div className="about-photo-fallback-icon" aria-hidden="true">
                    <UserRound size={48} strokeWidth={1.35} />
                  </div>
                  <span className="about-photo-initials">{PORTFOLIO.developer.initials}</span>
                </div>
              ) : (
                <img
                  src="/profile.jpg"
                  alt={PORTFOLIO.developer.fullName}
                  className="about-photo-img"
                  loading="lazy"
                  decoding="async"
                  onError={() => setPhotoMissing(true)}
                />
              )}
            </div>
          </div>
          <div className="about-photo-caption">
            <strong>{PORTFOLIO.developer.fullName}</strong>
            <span>B.Tech CSE (Big Data) · &apos;28</span>
          </div>
        </div>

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
