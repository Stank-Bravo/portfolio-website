import { PORTFOLIO } from '../data/portfolio';

export function Education() {
  return (
    <section className="education-section" id="education">
      <div className="section-container">
        <h2 className="education-heading reveal-up">
          Education <span>&amp;</span> Credentials
        </h2>

        <div className="edu-grid">
          <div className="edu-panel reveal-up">
            <h3>Academic Background</h3>
            <div className="edu-list">
              {PORTFOLIO.education.map((edu) => (
                <div className="edu-item" key={edu.degree}>
                  <div>
                    <h4>{edu.degree}</h4>
                    <p>{edu.institution}</p>
                  </div>
                  <div className="edu-right">
                    <div className="edu-score">{edu.score}</div>
                    <div className="edu-period">{edu.period}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="edu-panel reveal-up">
            <h3>Certifications</h3>
            <div className="cert-list">
              {PORTFOLIO.certifications.map((cert) => (
                <div className="cert-item" key={cert.title}>
                  <span>{cert.title}</span>
                  <span className="year">{cert.year}</span>
                </div>
              ))}
            </div>

            <h3>Languages</h3>
            <div className="lang-chips">
              {PORTFOLIO.languages.map((lang) => (
                <span className="lang-chip" key={lang.name}>
                  {lang.name} <strong>· {lang.level}</strong>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
