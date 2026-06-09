import type { MoodAnalysis } from '../types/moodboard';
import { BOARD_PURPOSES } from '../data/purposes';

export function normalizeHex(raw: string): string {
  const c = raw.trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(c)) return c.toUpperCase();
  if (/^[0-9a-fA-F]{6}$/.test(c)) return `#${c.toUpperCase()}`;
  return c;
}

/** Normalize API JSON into consistent analysis sections. */
export function normalizeAnalysis(raw: Record<string, unknown>): Omit<MoodAnalysis, 'generatedAt'> {
  const mood =
    String(raw.moodInterpretation || raw.mood || raw.mood_interpretation || '').trim();
  const colorDirection = String(
    raw.colorDirection || raw.color_direction || raw.colorPalette || raw.color_palette || ''
  ).trim();
  const swatchesRaw =
    raw.colorSwatches || raw.color_swatches || raw.palette || raw.colors || [];
  const typography = String(
    raw.typographyDirection || raw.typography || raw.typography_direction || ''
  ).trim();
  const patterns = String(
    raw.visualPatterns || raw.visual_patterns || raw.patterns || ''
  ).trim();
  const keywordsRaw = raw.keywords || raw.themes || raw.tags || [];
  const summary = String(
    raw.creativeDirectionSummary ||
      raw.creative_direction ||
      raw.creativeDirection ||
      raw.summary ||
      ''
  ).trim();

  return {
    moodInterpretation: mood,
    colorDirection,
    colorSwatches: Array.isArray(swatchesRaw)
      ? swatchesRaw.map(c => normalizeHex(String(c))).filter(Boolean).slice(0, 10)
      : [],
    typographyDirection: typography,
    visualPatterns: patterns,
    keywords: Array.isArray(keywordsRaw) ? keywordsRaw.map(String).slice(0, 16) : [],
    creativeDirectionSummary: summary
  };
}

export function purposeLabels(ids: string[]): string[] {
  return ids.map(id => BOARD_PURPOSES.find(p => p.id === id)?.label || id);
}

export function formatGeneratedDate(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export const ANALYSIS_SECTIONS = [
  { key: 'mood', label: 'Mood' },
  { key: 'color', label: 'Color Palette' },
  { key: 'typography', label: 'Typography' },
  { key: 'patterns', label: 'Visual Patterns' },
  { key: 'keywords', label: 'Keywords' },
  { key: 'direction', label: 'Creative Direction' }
] as const;
