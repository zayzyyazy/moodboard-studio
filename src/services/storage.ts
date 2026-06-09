import type { AppState, Moodboard } from '../types/moodboard';

const KEY = 'moodboard-studio-v1';

export const defaultSettings = (): AppState['settings'] => ({
  openaiApiKey: '',
  model: 'gpt-4o-mini'
});

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      return {
        boards: parsed.boards || [],
        settings: { ...defaultSettings(), ...parsed.settings }
      };
    }
  } catch {
    /* ignore */
  }
  return { boards: [], settings: defaultSettings() };
}

export function saveState(state: AppState) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function upsertBoard(state: AppState, board: Moodboard): AppState {
  const boards = state.boards.some(b => b.id === board.id)
    ? state.boards.map(b => (b.id === board.id ? board : b))
    : [board, ...state.boards];
  return { ...state, boards };
}

export function deleteBoard(state: AppState, id: string): AppState {
  return { ...state, boards: state.boards.filter(b => b.id !== id) };
}

export function newId() {
  return `mb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
