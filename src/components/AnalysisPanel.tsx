import type { MoodAnalysis } from '../types/moodboard';
import { formatGeneratedDate, normalizeHex } from '../utils/analysisFormat';

export function AnalysisPanel({
  analysis,
  loading,
  error,
  emptyHint,
  onClose,
  onRegenerate,
  onOpenSettings
}: {
  analysis?: MoodAnalysis;
  loading: boolean;
  error: string;
  emptyHint?: string;
  onClose: () => void;
  onRegenerate: () => void;
  onOpenSettings?: () => void;
}) {
  const showEmpty = !loading && !analysis && !error && emptyHint;
  const needsKey = error.includes('Settings') || error.includes('API key');

  return (
    <aside className="analysis-panel">
      <header className="analysis-head">
        <div>
          <p className="eyebrow">Interpretation</p>
          <h2>Creative reading</h2>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
          ×
        </button>
      </header>

      {loading && (
        <div className="analysis-state">
          <p className="analysis-loading">Observing your board…</p>
          <p className="analysis-state-sub">Reading atmosphere, color, and visual rhythm.</p>
        </div>
      )}

      {error && !loading && (
        <div className="analysis-state analysis-error-box">
          <p>{error}</p>
          <div className="row wrap">
            {needsKey && onOpenSettings && (
              <button type="button" className="btn-sm primary-soft" onClick={onOpenSettings}>
                Open Settings
              </button>
            )}
            <button type="button" className="btn-sm ghost" onClick={onRegenerate}>
              Try again
            </button>
          </div>
        </div>
      )}

      {showEmpty && (
        <div className="analysis-state">
          <p>{emptyHint}</p>
        </div>
      )}

      {analysis && !loading && (
        <div className="analysis-scroll">
          {analysis.generatedAt && (
            <p className="analysis-date">Read on {formatGeneratedDate(analysis.generatedAt)}</p>
          )}
          <section>
            <h3>Mood</h3>
            <p>{analysis.moodInterpretation || '—'}</p>
          </section>
          <section>
            <h3>Color Palette</h3>
            <p>{analysis.colorDirection || '—'}</p>
            {analysis.colorSwatches.length > 0 && (
              <div className="swatches labeled">
                {analysis.colorSwatches.map(c => {
                  const hex = normalizeHex(c);
                  return (
                    <div key={hex} className="swatch-labeled">
                      <span className="swatch-dot" style={{ background: hex }} />
                      <span className="swatch-hex">{hex}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
          <section>
            <h3>Typography</h3>
            <p>{analysis.typographyDirection || '—'}</p>
          </section>
          <section>
            <h3>Visual Patterns</h3>
            <p>{analysis.visualPatterns || '—'}</p>
          </section>
          <section>
            <h3>Keywords</h3>
            {analysis.keywords.length ? (
              <div className="keyword-cloud">
                {analysis.keywords.map(k => (
                  <span key={k}>{k}</span>
                ))}
              </div>
            ) : (
              <p className="muted-inline">—</p>
            )}
          </section>
          <section className="summary-block">
            <h3>Creative Direction</h3>
            <p className="summary-text">{analysis.creativeDirectionSummary || '—'}</p>
          </section>
        </div>
      )}

      <footer className="analysis-foot">
        <button type="button" className="ghost" onClick={onRegenerate} disabled={loading}>
          Re-interpret
        </button>
      </footer>
    </aside>
  );
}
