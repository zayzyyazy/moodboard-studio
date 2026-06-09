import type { MoodAnalysis, Moodboard } from '../types/moodboard';
import { formatGeneratedDate, normalizeHex, purposeLabels } from '../utils/analysisFormat';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function purposeChips(labels: string[]): string {
  if (!labels.length) return '';
  return labels
    .map(
      l =>
        `<span class="chip">${escapeHtml(l)}</span>`
    )
    .join('');
}

function colorPaletteHtml(analysis: MoodAnalysis): string {
  if (!analysis.colorSwatches.length) return '';
  const items = analysis.colorSwatches
    .map(hex => {
      const safe = escapeHtml(normalizeHex(hex));
      return `<div class="swatch-item">
        <span class="swatch-dot" style="background:${safe}"></span>
        <span class="swatch-hex">${safe}</span>
      </div>`;
    })
    .join('');
  return `<div class="palette-grid">${items}</div>`;
}

function keywordsHtml(keywords: string[]): string {
  if (!keywords.length) return '<p class="muted">—</p>';
  return `<div class="keywords">${keywords.map(k => `<span>${escapeHtml(k)}</span>`).join('')}</div>`;
}

function section(title: string, body: string): string {
  if (!body.trim()) return '';
  return `<section class="block">
    <h2>${escapeHtml(title)}</h2>
  ${body.includes('<') ? body : `<p>${escapeHtml(body)}</p>`}
  </section>`;
}

function previewStrip(board: Moodboard): string {
  const imgs = board.items.slice(0, 4);
  if (!imgs.length) return '';
  return `<div class="preview-strip">${imgs
    .map(
      item =>
        `<figure><img src="${item.src.replace(/"/g, '&quot;')}" alt="" /></figure>`
    )
    .join('')}</div>`;
}

const PRINT_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=DM+Sans:opsz,wght@9..40,400;9..40,500&display=swap');

:root {
  --ink: #2a2622;
  --muted: #8a8278;
  --line: #e4ddd4;
  --paper: #faf7f3;
  --accent: #6b5c52;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  font-family: 'DM Sans', system-ui, sans-serif;
  font-size: 15px;
  line-height: 1.65;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.sheet {
  max-width: 680px;
  margin: 0 auto;
  padding: 56px 48px 72px;
}

.eyebrow {
  font-size: 11px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--muted);
  margin: 0 0 12px;
}

h1 {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-weight: 400;
  font-size: 2.75rem;
  line-height: 1.08;
  margin: 0 0 16px;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0 0 20px;
}

.chip {
  display: inline-block;
  padding: 6px 14px;
  border-radius: 999px;
  background: #efeae4;
  color: var(--accent);
  font-size: 12px;
  letter-spacing: 0.02em;
}

.meta {
  color: var(--muted);
  font-size: 13px;
  margin: 0 0 36px;
  padding-bottom: 28px;
  border-bottom: 1px solid var(--line);
}

.preview-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-bottom: 40px;
}

.preview-strip figure {
  margin: 0;
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  background: #ebe4dc;
}

.preview-strip img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.block {
  margin-bottom: 36px;
  page-break-inside: avoid;
}

.block h2 {
  font-family: 'DM Sans', sans-serif;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted);
  margin: 0 0 12px;
}

.block p {
  margin: 0;
  color: #3f3934;
}

.palette-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 16px;
  margin-top: 16px;
}

.swatch-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.swatch-dot {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: 1px solid rgba(42, 38, 34, 0.08);
  box-shadow: 0 4px 16px rgba(42, 38, 34, 0.06);
}

.swatch-hex {
  font-size: 11px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

.keywords {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.keywords span {
  padding: 6px 14px;
  border-radius: 999px;
  background: #efeae4;
  font-size: 13px;
  color: var(--accent);
}

.direction {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 1.35rem;
  line-height: 1.5;
  font-style: italic;
  padding-left: 18px;
  border-left: 2px solid #c4b8a8;
  color: #3f3934;
}

.notice {
  padding: 20px 22px;
  border-radius: 12px;
  background: #f0ebe5;
  color: var(--muted);
  font-size: 14px;
  margin-bottom: 32px;
}

.muted { color: var(--muted); font-style: italic; }

.footer {
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
  font-size: 12px;
  color: var(--muted);
  text-align: center;
}

@media print {
  body { background: white; }
  .sheet { padding: 40px 36px; max-width: none; }
  @page { margin: 18mm; }
}
`;

export function buildSummaryHtml(board: Moodboard, analysis?: MoodAnalysis): string {
  const labels = purposeLabels(board.purposes);
  const date = formatGeneratedDate(analysis?.generatedAt);
  const title = escapeHtml(board.title || 'Untitled moodboard');

  const noAnalysisNotice = !analysis
    ? `<div class="notice">No AI interpretation has been generated yet. Add images and use <strong>Interpret board</strong> in Moodboard Studio, then export again.</div>`
    : '';

  const moodBlock = analysis?.moodInterpretation
    ? section('Mood', analysis.moodInterpretation)
    : analysis
      ? section('Mood', '—')
      : '';

  const colorBody = analysis
    ? `${analysis.colorDirection ? `<p>${escapeHtml(analysis.colorDirection)}</p>` : ''}${colorPaletteHtml(analysis)}`
    : '';
  const colorBlock = analysis ? section('Color Palette', colorBody || '<p class="muted">—</p>') : '';

  const typoBlock = analysis
    ? section('Typography', analysis.typographyDirection || '—')
    : '';
  const patternsBlock = analysis
    ? section('Visual Patterns', analysis.visualPatterns || '—')
    : '';
  const keywordsBlock = analysis
    ? `<section class="block"><h2>Keywords</h2>${keywordsHtml(analysis.keywords)}</section>`
    : '';

  const directionBlock = analysis?.creativeDirectionSummary
    ? `<section class="block"><h2>Creative Direction</h2><p class="direction">${escapeHtml(analysis.creativeDirectionSummary)}</p></section>`
    : analysis
      ? section('Creative Direction', '—')
      : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${title} — Creative Direction</title>
  <style>${PRINT_STYLES}</style>
</head>
<body>
  <article class="sheet">
    <p class="eyebrow">Creative direction</p>
    <h1>${title}</h1>
    ${labels.length ? `<div class="chips">${purposeChips(labels)}</div>` : ''}
    <p class="meta">${board.items.length} visual reference${board.items.length === 1 ? '' : 's'} · ${escapeHtml(date)}</p>
    ${previewStrip(board)}
    ${noAnalysisNotice}
    ${moodBlock}
    ${colorBlock}
    ${typoBlock}
    ${patternsBlock}
    ${keywordsBlock}
    ${directionBlock}
    <footer class="footer">Moodboard Studio · ${escapeHtml(date)}</footer>
  </article>
  <script>window.onload = () => { setTimeout(() => window.print(), 400); };</script>
</body>
</html>`;
}

export function exportCreativeSummary(board: Moodboard, analysis?: MoodAnalysis) {
  const html = buildSummaryHtml(board, analysis);
  const win = window.open('', '_blank');
  if (!win) {
    alert('Allow pop-ups to export the summary, or try again.');
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}
