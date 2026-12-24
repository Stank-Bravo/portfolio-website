import { useEffect } from 'react';
import { Printer, X, Mail, Phone, MapPin } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="resume-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="resume-modal">
        <div className="resume-modal-head">
          <div>
            <h3 id="resume-modal-title">{PORTFOLIO.developer.fullName}</h3>
            <p>{PORTFOLIO.developer.headline} · {PORTFOLIO.developer.academicBadge}</p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close resume modal"
            data-cursor="disable"
          >
            <X size={18} />
          </button>
        </div>

        <div className="resume-modal-body">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, color: 'var(--textMuted)', fontSize: 12 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Mail size={13} /> {PORTFOLIO.contact.email}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Phone size={13} /> {PORTFOLIO.contact.phone}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <MapPin size={13} /> {PORTFOLIO.developer.location}
            </span>
          </div>

          <div className="resume-modal-section">
            <h4>Profile</h4>
            <p style={{ margin: 0 }}>{PORTFOLIO.about.description}</p>
          </div>

          <div className="resume-modal-section">
            <h4>Education</h4>
            {PORTFOLIO.education.map((edu) => (
              <div key={edu.degree} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, gap: 10 }}>
                <span>
                  <strong>{edu.degree}</strong> — {edu.institution}
                </span>
                <span style={{ color: 'var(--accentColor)', whiteSpace: 'nowrap' }}>
                  {edu.score} ({edu.period})
                </span>
              </div>
            ))}
          </div>

          <div className="resume-modal-section">
            <h4>Project</h4>
            <strong>{PORTFOLIO.featuredProject.title}</strong> ({PORTFOLIO.featuredProject.period})
            <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              {PORTFOLIO.featuredProject.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>

          <div className="resume-modal-section">
            <h4>Experience</h4>
            {PORTFOLIO.experiences.map((exp) => (
              <div key={`${exp.position}-${exp.company}`} style={{ marginBottom: 8 }}>
                <strong>{exp.position}</strong> — {exp.company}{' '}
                <span style={{ color: 'var(--textSubtle)' }}>({exp.period})</span>
                <div style={{ color: 'var(--textMuted)' }}>{exp.description}</div>
              </div>
            ))}
          </div>

          <div className="resume-modal-section">
            <h4>Certifications</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {PORTFOLIO.certifications.map((c) => (
                <span key={c.title} className="what-tags">
                  {c.title} ({c.year})
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="resume-modal-actions">
          <button
            type="button"
            className="cta-btn cta-btn-hire"
            onClick={() => window.print()}
            data-cursor="disable"
          >
            <Printer size={16} />
            Print / Save as PDF
          </button>
          <a
            href={PORTFOLIO.contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-btn cta-btn-secondary"
            data-cursor="disable"
          >
            LinkedIn Profile
          </a>
          <a
            href={PORTFOLIO.contact.github}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-btn cta-btn-secondary"
            data-cursor="disable"
          >
            GitHub Profile
          </a>
        </div>
        <p className="resume-modal-note">
          Summary rendered directly from your verified resume. To offer a direct PDF file download, place your PDF at{' '}
          <code>public/resume.pdf</code> and link it here.
        </p>
      </div>
    </div>
  );
}
