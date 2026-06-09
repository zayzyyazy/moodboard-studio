import { useState } from 'react';
import type { AppState, Moodboard } from '../types/moodboard';
import { deleteBoard, loadState, newId, saveState, upsertBoard } from '../services/storage';
import { HomeView } from '../components/HomeView';
import { PurposePicker } from '../components/PurposePicker';
import { WorkspaceView } from '../components/WorkspaceView';
import { SettingsModal } from '../components/SettingsModal';

type Screen = 'home' | 'purpose' | 'workspace';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [screen, setScreen] = useState<Screen>('home');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const persist = (next: AppState) => {
    setState(next);
    saveState(next);
  };

  const activeBoard = state.boards.find(b => b.id === activeId);

  function openBoard(id: string) {
    setActiveId(id);
    setScreen('workspace');
  }

  function createBoard(purposes: string[], title: string) {
    const now = new Date().toISOString();
    const board: Moodboard = {
      id: newId(),
      title,
      purposes,
      items: [],
      camera: { x: 80, y: 60, scale: 1 },
      createdAt: now,
      updatedAt: now
    };
    persist(upsertBoard(state, board));
    setActiveId(board.id);
    setScreen('workspace');
  }

  function updateBoard(board: Moodboard) {
    persist(upsertBoard(state, board));
  }

  return (
    <div className="app-shell">
      {screen === 'home' && (
        <HomeView
          boards={state.boards}
          onNew={() => setScreen('purpose')}
          onOpen={openBoard}
          onDelete={id => persist(deleteBoard(state, id))}
          onSettings={() => setSettingsOpen(true)}
        />
      )}

      {screen === 'purpose' && (
        <PurposePicker
          onCancel={() => setScreen('home')}
          onConfirm={(purposes, title) => createBoard(purposes, title)}
        />
      )}

      {screen === 'workspace' && activeBoard && (
        <WorkspaceView
          board={activeBoard}
          settings={state.settings}
          onBack={() => {
            setScreen('home');
            setActiveId(null);
          }}
          onChange={updateBoard}
          onSettings={() => setSettingsOpen(true)}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          settings={state.settings}
          onChange={s => persist({ ...state, settings: s })}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
