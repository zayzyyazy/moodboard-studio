import type { Moodboard } from '../types/moodboard';
import { BOARD_PURPOSES } from '../data/purposes';

function BoardThumb({ board }: { board: Moodboard }) {
  const previews = board.items.slice(0, 3);
  if (!previews.length) {
    return <span className="thumb-empty">Empty board</span>;
  }
  if (previews.length === 1) {
    return <img src={previews[0].src} alt="" />;
  }
  return (
    <div className={`thumb-collage count-${previews.length}`}>
      {previews.map((item, i) => (
        <img key={item.id} src={item.src} alt="" style={{ zIndex: previews.length - i }} />
      ))}
    </div>
  );
}

export function HomeView({
  boards,
  onNew,
  onOpen,
  onDelete,
  onSettings
}: {
  boards: Moodboard[];
  onNew: () => void;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onSettings: () => void;
}) {
  return (
    <div className="home">
      <header className="home-head">
        <div>
          <p className="eyebrow">Moodboard Studio</p>
          <h1>A calm place for visual thinking</h1>
          <p className="sub">Collect fragments. Build atmosphere. Let AI read your taste.</p>
        </div>
        <div className="row">
          <button type="button" className="ghost" onClick={onSettings}>
            Settings
          </button>
          <button type="button" className="primary" onClick={onNew}>
            New moodboard
          </button>
        </div>
      </header>

      {boards.length === 0 ? (
        <div className="home-empty">
          <p>No boards yet.</p>
          <button type="button" className="primary" onClick={onNew}>
            Begin your first board
          </button>
        </div>
      ) : (
        <div className="board-grid">
          {boards.map(b => {
            const labels = b.purposes
              .map(id => BOARD_PURPOSES.find(p => p.id === id)?.label)
              .filter(Boolean)
              .slice(0, 3);
            return (
              <article key={b.id} className="board-card">
                <button type="button" className="board-open" onClick={() => onOpen(b.id)}>
                  <div className="board-thumb">
                    <BoardThumb board={b} />
                  </div>
                  <div className="board-meta">
                    <h3>{b.title}</h3>
                    <p>{labels.join(' · ') || 'Open board'}</p>
                    <span className="count">{b.items.length} visual{b.items.length === 1 ? '' : 's'}</span>
                  </div>
                </button>
                <button
                  type="button"
                  className="board-delete"
                  onClick={() => onDelete(b.id)}
                  aria-label="Delete"
                >
                  ×
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
