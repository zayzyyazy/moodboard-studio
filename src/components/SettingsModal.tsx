import type { AppSettings } from '../types/moodboard';

export function SettingsModal({
  settings,
  onChange,
  onClose
}: {
  settings: AppSettings;
  onChange: (s: AppSettings) => void;
  onClose: () => void;
}) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="settings-panel" onClick={e => e.stopPropagation()}>
        <h2>Settings</h2>
        <p className="sub">Your API key stays on this device (local storage).</p>
        <label className="field">
          <span>OpenAI API key</span>
          <input
            type="password"
            value={settings.openaiApiKey}
            onChange={e => onChange({ ...settings, openaiApiKey: e.target.value })}
            placeholder="sk-…"
          />
        </label>
        <label className="field">
          <span>Model</span>
          <select value={settings.model} onChange={e => onChange({ ...settings, model: e.target.value })}>
            <option value="gpt-4o-mini">gpt-4o-mini</option>
            <option value="gpt-4o">gpt-4o (vision)</option>
            <option value="gpt-4.1-mini">gpt-4.1-mini</option>
          </select>
        </label>
        <div className="row end">
          <button type="button" className="primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
