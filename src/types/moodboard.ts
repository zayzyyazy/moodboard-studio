export interface CanvasItem {
  id: string;
  type: 'image';
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  rotation?: number;
  /** Stacking order — higher appears above */
  zIndex?: number;
}

export interface Camera {
  x: number;
  y: number;
  scale: number;
}

export interface MoodAnalysis {
  moodInterpretation: string;
  colorDirection: string;
  colorSwatches: string[];
  typographyDirection: string;
  visualPatterns: string;
  keywords: string[];
  creativeDirectionSummary: string;
  generatedAt: string;
}

export interface Moodboard {
  id: string;
  title: string;
  purposes: string[];
  items: CanvasItem[];
  camera: Camera;
  analysis?: MoodAnalysis;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  openaiApiKey: string;
  model: string;
}

export interface AppState {
  boards: Moodboard[];
  settings: AppSettings;
}
