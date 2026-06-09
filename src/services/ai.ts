import type { MoodAnalysis, Moodboard } from '../types/moodboard';
import type { AppSettings } from '../types/moodboard';
import { BOARD_PURPOSES } from '../data/purposes';
import { normalizeAnalysis } from '../utils/analysisFormat';

const SYSTEM = `You are a calm, perceptive creative director interpreting a visual moodboard.

The person using this tool is exploring taste and atmosphere — not working on a task.
Your voice is observant, artistic, refined, and emotionally intelligent.
Never sound corporate, startup-like, productivity-focused, or robotic.

Return ONLY valid JSON with exactly these keys:
{
  "moodInterpretation": "2–4 sentences: emotional tone, atmosphere, energy, personality, subtle contradictions",
  "colorDirection": "One paragraph: dominant and accent colors, warmth/coolness, contrast, emotional color story",
  "colorSwatches": ["#HEX", ...] (5–8 curated hex codes that reflect the board),
  "typographyDirection": "Font personalities and pairings — explain why they fit emotionally, not just names",
  "visualPatterns": "Layouts, shapes, spacing, framing, image density, visual rhythm",
  "keywords": ["evocative descriptor", ...] (8–14 themes or stylistic words),
  "creativeDirectionSummary": "A cohesive closing paragraph — as if naming an emerging visual identity"
}

Write each section as if speaking quietly to a fellow creative. Be specific and perceptive.`;

function purposeLabels(ids: string[]) {
  return ids
    .map(id => BOARD_PURPOSES.find(p => p.id === id)?.label || id)
    .join(', ');
}

function finishAnalysis(raw: Record<string, unknown>): MoodAnalysis {
  const normalized = normalizeAnalysis(raw);
  return { ...normalized, generatedAt: new Date().toISOString() };
}

function friendlyApiError(status: number, body: string): string {
  if (status === 401) return 'Your API key was not accepted. Check Settings and try again.';
  if (status === 429) return 'Too many requests right now. Wait a moment, then try again.';
  if (body.toLowerCase().includes('model')) return 'This model may be unavailable. Try gpt-4o in Settings.';
  return 'The reading could not complete. Check your connection and try again.';
}

export async function analyzeMoodboard(
  settings: AppSettings,
  board: Moodboard
): Promise<MoodAnalysis> {
  if (!settings.openaiApiKey.trim()) {
    throw new Error('MISSING_KEY');
  }
  if (!board.items.length) {
    throw new Error('NO_IMAGES');
  }

  const imageHints = board.items.slice(0, 12).map((item, i) => ({
    index: i + 1,
    position: { x: Math.round(item.x), y: Math.round(item.y), w: item.width, h: item.height },
    has_image: true
  }));

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.openaiApiKey}`
    },
    body: JSON.stringify({
      model: settings.model || 'gpt-4o-mini',
      temperature: 0.7,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM },
        {
          role: 'user',
          content: JSON.stringify({
            title: board.title,
            purposes: purposeLabels(board.purposes),
            spatial_layout: imageHints,
            instruction:
              'Interpret this moodboard for its stated purposes. Return all JSON sections.'
          })
        }
      ]
    })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(friendlyApiError(res.status, err));
  }

  const data = await res.json();
  const raw = JSON.parse(data.choices?.[0]?.message?.content || '{}') as Record<string, unknown>;
  return finishAnalysis(raw);
}

/** Vision-capable analysis when model supports images */
export async function analyzeMoodboardWithVision(
  settings: AppSettings,
  board: Moodboard
): Promise<MoodAnalysis> {
  if (!settings.openaiApiKey.trim()) throw new Error('MISSING_KEY');
  if (!board.items.length) throw new Error('NO_IMAGES');

  const model = settings.model?.includes('gpt-4') ? settings.model : 'gpt-4o-mini';
  const samples = board.items.slice(0, 6);
  const content: Array<{ type: string; text?: string; image_url?: { url: string } }> = [
    {
      type: 'text',
      text: `Interpret this moodboard visually. Purposes: ${purposeLabels(board.purposes)}. Title: ${board.title}. Return all JSON sections from the system prompt.`
    },
    ...samples.map(item => ({
      type: 'image_url' as const,
      image_url: { url: item.src }
    }))
  ];

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.openaiApiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.65,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content }
      ]
    })
  });

  if (!res.ok) {
    return analyzeMoodboard(settings, board);
  }

  const data = await res.json();
  const raw = JSON.parse(data.choices?.[0]?.message?.content || '{}') as Record<string, unknown>;
  return finishAnalysis(raw);
}

export function analysisErrorMessage(code: string): string {
  if (code === 'MISSING_KEY') {
    return 'Add your OpenAI API key in Settings to interpret this board.';
  }
  if (code === 'NO_IMAGES') {
    return 'Add a few visual references first — drop images or paste a screenshot onto the canvas.';
  }
  return code;
}
