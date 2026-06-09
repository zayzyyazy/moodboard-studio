import { useRef, useState } from 'react';
import type { AppSettings, Moodboard } from '../types/moodboard';
import { WorkspaceCanvas } from './Canvas/WorkspaceCanvas';
import { AnalysisPanel } from './AnalysisPanel';
import { BOARD_PURPOSES } from '../data/purposes';
import { analyzeMoodboardWithVision, analysisErrorMessage } from '../services/ai';
import { exportBoardPng, exportCreativeSummary } from '../services/export';

export function WorkspaceView({
  board,
  settings,
  onBack,
  onChange,
  onSettings
}: {
  board: Moodboard;
  settings: AppSettings;
  onBack: () => void;
  onChange: (b: Moodboard) => void;
  onSettings: () => void;
}) {
  const [showAnalysis, setShowAnalysis] = useState(!!board.analysis);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const exportRef = useRef<HTMLDivElement>(null);

  const purposeLine = board.purposes
    .map(id => BOARD_PURPOSES.find(p => p.id === id)?.label)
    .filter(Boolean)
    .join(' · ');

  const emptyHint =
    board.items.length === 0
      ? 'Drop a few images onto the canvas, then ask for a creative reading.'
      : !board.analysis
        ? 'Press Interpret board when you are ready for a reading.'
        : undefined;

  async function interpret() {
    setShowAnalysis(true);
    setError('');

    if (!settings.openaiApiKey.trim()) {
      setError(analysisErrorMessage('MISSING_KEY'));
      return;
    }
    if (!board.items.length) {
      setError(analysisErrorMessage('NO_IMAGES'));
      return;
    }

    setLoading(true);
    try {
      const analysis = await analyzeMoodboardWithVision(settings, board);
      onChange({ ...board, analysis, updatedAt: new Date().toISOString() });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '';
      setError(analysisErrorMessage(msg) || 'The reading could not complete. Try again in a moment.');
    } finally {
      setLoading(false);
    }
  }

  async function exportPng() {
    if (!exportRef.current) return;
    try {
      await exportBoardPng(exportRef.current, board.title);
    } catch {
      alert('Could not export the canvas. Try again.');
    }
  }

  return (
    <div className={`workspace${showAnalysis ? ' with-analysis' : ''}`}>
      <header className="workspace-bar">
        <button type="button" className="ghost" onClick={onBack}>
          ← Boards
        </button>
        <div className="workspace-title">
          <input
            className="title-input"
            value={board.title}
            onChange={e => onChange({ ...board, title: e.target.value, updatedAt: new Date().toISOString() })}
          />
          <span className="purpose-line">{purposeLine}</span>
        </div>
        <div className="workspace-actions">
          <label className="btn ghost" htmlFor="canvas-file-input">
            Add images
          </label>
          <button type="button" className="ghost" onClick={() => setShowAnalysis(v => !v)}>
            {showAnalysis ? 'Hide reading' : 'Show reading'}
          </button>
          <button type="button" className="primary soft" onClick={interpret} disabled={loading}>
            {loading ? 'Reading…' : 'Interpret board'}
          </button>
          <button type="button" className="ghost" onClick={() => void exportPng()}>
            Export PNG
          </button>
          <button type="button" className="ghost" onClick={() => exportCreativeSummary(board, board.analysis)}>
            Export summary
          </button>
          <button type="button" className="ghost" onClick={onSettings}>
            Settings
          </button>
        </div>
      </header>

      <div className="workspace-body">
        <WorkspaceCanvas board={board} onChange={patch => onChange({ ...board, ...patch })} exportRef={exportRef} />
        {showAnalysis && (
          <AnalysisPanel
            analysis={board.analysis}
            loading={loading}
            error={error}
            emptyHint={emptyHint}
            onClose={() => setShowAnalysis(false)}
            onRegenerate={interpret}
            onOpenSettings={onSettings}
          />
        )}
      </div>
    </div>
  );
}
