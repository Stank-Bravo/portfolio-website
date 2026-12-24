import { FileText, Mail, Phone } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

interface SocialDockProps {
  onOpenResume: () => void;
}

export function SocialDock({ onOpenResume }: SocialDockProps) {
  return (
    <>
      <div className="social-icons" aria-label="Social links">
        <a
          href={PORTFOLIO.contact.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub profile"
          title="GitHub"
          data-cursor="icons"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
          </svg>
        </a>
        <a
          href={PORTFOLIO.contact.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn profile"
          title="LinkedIn"
          data-cursor="icons"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
          </svg>
        </a>
        <a
          href="https://www.figma.com/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Figma"
          title="Figma"
          data-cursor="icons"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8.5 2a3.5 3.5 0 0 0 0 7H12V2H8.5zm0 7a3.5 3.5 0 0 0 0 7H12V9H8.5zm0 7A3.5 3.5 0 1 0 12 19.5V16H8.5zM12 2v7h3.5a3.5 3.5 0 1 0 0-7H12zm3.5 7a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" />
          </svg>
        </a>
        <a
          href={`mailto:${PORTFOLIO.contact.email}`}
          aria-label="Send email"
          title="Email"
          data-cursor="icons"
        >
          <Mail size={18} />
        </a>
        <a
          href={PORTFOLIO.contact.phoneHref}
          aria-label="Call phone"
          title="Phone"
          data-cursor="icons"
        >
          <Phone size={18} />
        </a>
      </div>

      <button
        type="button"
        className="resume-button"
        onClick={onOpenResume}
        data-cursor="disable"
      >
        <span>Resume</span>
        <FileText size={16} />
      </button>
    </>
  );
}
