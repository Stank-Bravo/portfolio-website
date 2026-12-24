import { useEffect, useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'techstack', label: 'Stack' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar() {
  const [active, setActive] = useState('');

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: '-35% 0px -50% 0px' }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="header">
      <a
        href="#hero"
        onClick={(e) => handleNavClick(e, 'hero')}
        className="navbar-title"
        data-cursor="disable"
        aria-label="Back to top"
      >
        <span className="navbar-title-dot" aria-hidden="true" />
        <span>{PORTFOLIO.developer.initials}</span>
      </a>

      <a
        href={`mailto:${PORTFOLIO.contact.email}`}
        className="navbar-connect"
        data-cursor="disable"
      >
        {PORTFOLIO.contact.email}
      </a>

      <nav aria-label="Primary navigation">
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(e) => handleNavClick(e, item.id)}
                className={`hover-link ${active === item.id ? 'is-active' : ''}`}
                data-cursor="disable"
              >
                <span className="hover-in">
                  <span>{item.label}</span>
                  <span className="hover-clone" aria-hidden="true">
                    {item.label}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
