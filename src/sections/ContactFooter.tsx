import { ArrowUpRight, Copyright, FileText } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

interface ContactFooterProps {
  onOpenResume: () => void;
}

export function ContactFooter({ onOpenResume }: ContactFooterProps) {
  return (
    <>
      <section className="cta-section" aria-label="Call to action">
        <div className="cta-buttons">
          <button
            type="button"
            className="cta-btn cta-btn-secondary"
            onClick={onOpenResume}
            data-cursor="disable"
          >
            <FileText size={16} />
            <span>View Resume</span>
          </button>
          <a
            href={PORTFOLIO.contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-btn cta-btn-hire"
            data-cursor="disable"
          >
            <span>Connect on LinkedIn</span>
            <ArrowUpRight size={16} />
          </a>
        </div>
      </section>

      <footer className="contact-section" id="contact">
        <div className="section-container">
          <h3>{PORTFOLIO.developer.fullName}</h3>

          <div className="contact-flex">
            <div className="contact-box">
              <h4>Email</h4>
              <p>
                <a href={`mailto:${PORTFOLIO.contact.email}`} data-cursor="disable">
                  {PORTFOLIO.contact.email}
                </a>
              </p>

              <h4>Phone</h4>
              <p>
                <a href={PORTFOLIO.contact.phoneHref} data-cursor="disable">
                  {PORTFOLIO.contact.phone}
                </a>
              </p>

              <h4>Location</h4>
              <p style={{ marginBottom: 0 }}>{PORTFOLIO.developer.location}</p>
            </div>

            <div className="contact-box">
              <h4>Social</h4>
              <a
                href={PORTFOLIO.contact.github}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-social"
                data-cursor="disable"
              >
                <span>GitHub</span>
                <ArrowUpRight size={18} />
              </a>
              <a
                href={PORTFOLIO.contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-social"
                data-cursor="disable"
              >
                <span>LinkedIn</span>
                <ArrowUpRight size={18} />
              </a>
            </div>

            <div className="contact-box">
              <h2>
                Designed and Developed
                <br />
                by <span>{PORTFOLIO.developer.fullName}</span>
              </h2>
              <h5>
                <Copyright size={15} aria-hidden="true" />
                <span>{new Date().getFullYear()} · NIIT University · Big Data</span>
              </h5>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
