import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

export function PipelineChart() {
  const [view, setView] = useState<'metrics' | 'fare'>('metrics');
  const { metrics } = PORTFOLIO.featuredProject;

  // Strictly derived from verified resume figures ($18.61 weekday vs $17.84 weekend)
  const weekdayPct = 100;
  const weekendPct = (17.84 / 18.61) * 100;

  return (
    <div className="pipeline-viz" aria-label="Verified NYC Yellow Taxi Analytics Pipeline metrics">
      <div className="pipeline-viz-top">
        <span className="pipeline-viz-badge">Verified Resume Metrics</span>
        <div className="pipeline-tabs" role="tablist" aria-label="Pipeline metric views">
          <button
            type="button"
            role="tab"
            aria-selected={view === 'metrics'}
            className={`pipeline-tab ${view === 'metrics' ? 'is-active' : ''}`}
            onClick={() => setView('metrics')}
            data-cursor="disable"
          >
            KPI Summary
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'fare'}
            className={`pipeline-tab ${view === 'fare' ? 'is-active' : ''}`}
            onClick={() => setView('fare')}
            data-cursor="disable"
          >
            Avg Fare
          </button>
        </div>
      </div>

      {view === 'metrics' ? (
        <>
          <div className="pipeline-kpi-grid">
            {metrics.map((m) => (
              <div key={m.label} className="pipeline-kpi">
                <div className="pipeline-kpi-value">{m.value}</div>
                <div className="pipeline-kpi-label">{m.label}</div>
                <div className="pipeline-kpi-sub">{m.sub}</div>
              </div>
            ))}
          </div>
          <div className="pipeline-flow" aria-label="Pipeline stages">
            <span className="pipeline-stage">NYC TLC Parquet</span>
            <ArrowRight size={13} aria-hidden="true" />
            <span className="pipeline-stage">PySpark 3.4.3 Clean</span>
            <ArrowRight size={13} aria-hidden="true" />
            <span className="pipeline-stage">Feature Eng.</span>
            <ArrowRight size={13} aria-hidden="true" />
            <span className="pipeline-stage">Streamlit + Plotly</span>
          </div>
        </>
      ) : (
        <div className="fare-bars">
          <div className="fare-bar-row">
            <div className="fare-bar-head">
              <span>Weekday Average Fare</span>
              <strong>$18.61</strong>
            </div>
            <div className="fare-bar-track">
              <div className="fare-bar-fill" style={{ width: `${weekdayPct}%` }} />
            </div>
          </div>
          <div className="fare-bar-row">
            <div className="fare-bar-head">
              <span>Weekend Average Fare</span>
              <strong>$17.84</strong>
            </div>
            <div className="fare-bar-track">
              <div className="fare-bar-fill" style={{ width: `${weekendPct.toFixed(1)}%` }} />
            </div>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--textMuted)' }}>
            Peak trip demand recorded at <strong style={{ color: 'var(--accentColor)' }}>6 PM (195k+ trips)</strong>{' '}
            across <strong style={{ color: '#fff' }}>2,721,041</strong> validated records.
          </p>
        </div>
      )}
    </div>
  );
}
