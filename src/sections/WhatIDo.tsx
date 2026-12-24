import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function WhatIDo() {
  const sectionRef = useRef<HTMLElement>(null);
  const [expandedId, setExpandedId] = useState<string>(PORTFOLIO.disciplines[0].id);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setExpandedId(PORTFOLIO.disciplines[0].id);
      return;
    }

    const mm = gsap.matchMedia();
    const ids = PORTFOLIO.disciplines.map((d) => d.id);

    // Desktop (>=960px): Pin section briefly and step boxes open/closed smoothly with scroll
    mm.add('(min-width: 960px)', () => {
      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=1350',
        pin: true,
        anticipatePin: 1,
        scrub: 0.25,
        refreshPriority: 2,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          setProgress(p);
          if (p < 0.08) {
            setExpandedId('');
          } else if (p < 0.39) {
            setExpandedId(ids[0]);
          } else if (p < 0.70) {
            setExpandedId(ids[1]);
          } else {
            setExpandedId(ids[2]);
          }
        },
        onLeaveBack: () => {
          setProgress(0);
          setExpandedId('');
        },
      });
      return () => st.kill();
    });

    // Mobile/Tablet (<960px): Non-pinned scroll-linked reveal/collapse as you scroll up/down
    mm.add('(max-width: 959px)', () => {
      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top 65%',
        end: 'bottom 35%',
        scrub: 0.2,
        onUpdate: (self) => {
          const p = self.progress;
          setProgress(p);
          if (p < 0.08) setExpandedId('');
          else if (p < 0.4) setExpandedId(ids[0]);
          else if (p < 0.72) setExpandedId(ids[1]);
          else setExpandedId(ids[2]);
        },
        onLeaveBack: () => setExpandedId(''),
      });
      return () => st.kill();
    });

    return () => mm.revert();
  }, []);

  const activeIndex = PORTFOLIO.disciplines.findIndex((d) => d.id === expandedId);

  return (
    <section className="whatIDO" id="whatido" ref={sectionRef}>
      <div className="section-container what-inner">
        <div className="what-box reveal-up">
          <h2>
            W<span className="hat-h2">hat</span>
            <br />
            I <span className="do-h2">Do</span>
          </h2>
          <p className="what-lead">
            Combining distributed data engineering with user-centered interface design and interactive
            3D game development workflows.
          </p>

          <div className="what-scroll-meta" aria-live="polite">
            <span className="what-scroll-count">
              {activeIndex >= 0 ? `0${activeIndex + 1}` : '00'} / 0{PORTFOLIO.disciplines.length}
            </span>
            <div className="what-scroll-bar" aria-hidden="true">
              <div
                className="what-scroll-fill"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <span className="what-scroll-hint">Scroll to open &amp; close</span>
          </div>
        </div>

        <div className="what-box-in">
          {PORTFOLIO.disciplines.map((card, idx) => {
            const isOpen = expandedId === card.id;
            return (
              <button
                key={card.id}
                type="button"
                className={`what-content ${isOpen ? 'is-expanded' : ''}`}
                onClick={() => setExpandedId(isOpen ? '' : card.id)}
                aria-expanded={isOpen}
                data-cursor="disable"
              >
                <span className="what-corner-tl" aria-hidden="true" />
                <span className="what-corner-tr" aria-hidden="true" />
                <span className="what-corner-bl" aria-hidden="true" />
                <span className="what-corner-br" aria-hidden="true" />

                <div className="what-head">
                  <div>
                    <span className="what-index">0{idx + 1}</span>
                    <h3>{card.title}</h3>
                    <h4>{card.subtitle}</h4>
                  </div>
                  <span className="what-arrow" aria-hidden="true">
                    <ChevronDown />
                  </span>
                </div>

                <div className="what-body">
                  <div className="what-body-inner">
                    <p>{card.description}</p>
                    <div className="what-label">{card.label}</div>
                    <div className="what-content-flex">
                      {card.tools.map((tool) => (
                        <span key={tool} className="what-tags">
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
