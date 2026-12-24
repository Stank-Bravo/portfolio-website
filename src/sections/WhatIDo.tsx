import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

export function WhatIDo() {
  const [expandedId, setExpandedId] = useState<string>(PORTFOLIO.disciplines[0].id);

  return (
    <section className="whatIDO" id="whatido">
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
        </div>

        <div className="what-box-in">
          {PORTFOLIO.disciplines.map((card) => {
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
