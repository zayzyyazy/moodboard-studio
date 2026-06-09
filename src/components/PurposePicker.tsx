import { useState } from 'react';
import { BOARD_PURPOSES } from '../data/purposes';

export function PurposePicker({
  onConfirm,
  onCancel
}: {
  onConfirm: (purposes: string[], title: string) => void;
  onCancel: () => void;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [title, setTitle] = useState('');

  function toggle(id: string) {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="overlay">
      <div className="purpose-panel">
        <p className="eyebrow">New moodboard</p>
        <h2>What is this moodboard for?</h2>
        <p className="sub">Choose one or more — this helps the AI understand your intention.</p>

        <div className="purpose-grid">
          {BOARD_PURPOSES.map(p => (
            <button
              key={p.id}
              type="button"
              className={`purpose-chip${selected.has(p.id) ? ' on' : ''}`}
              onClick={() => toggle(p.id)}
            >
              <span className="chip-emoji">{p.emoji}</span>
              <span>{p.label}</span>
            </button>
          ))}
        </div>

        <label className="field">
          <span>Name (optional)</span>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Untitled moodboard"
          />
        </label>

        <div className="row end">
          <button type="button" className="ghost" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="primary"
            disabled={!selected.size}
            onClick={() => onConfirm([...selected], title.trim() || 'Untitled moodboard')}
          >
            Enter studio
          </button>
        </div>
      </div>
    </div>
  );
}
