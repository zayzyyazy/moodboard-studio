export const BOARD_PURPOSES = [
  { id: 'app', label: 'App', emoji: '◇' },
  { id: 'website', label: 'Website', emoji: '◈' },
  { id: 'brand', label: 'Brand Identity', emoji: '◎' },
  { id: 'poster', label: 'Poster', emoji: '▣' },
  { id: 'interior', label: 'Interior', emoji: '⌂' },
  { id: 'fashion', label: 'Fashion', emoji: '✦' },
  { id: 'personal', label: 'Personal Vision', emoji: '☽' },
  { id: 'photography', label: 'Photography', emoji: '◐' },
  { id: 'direction', label: 'Creative Direction', emoji: '→' },
  { id: 'album', label: 'Album Aesthetic', emoji: '♪' },
  { id: 'film', label: 'Short Film', emoji: '▶' },
  { id: 'ui', label: 'UI Inspiration', emoji: '▢' },
  { id: 'packaging', label: 'Packaging', emoji: '▤' },
  { id: 'architecture', label: 'Architecture', emoji: '△' },
  { id: 'editorial', label: 'Editorial', emoji: '¶' },
  { id: 'research', label: 'Creative Research', emoji: '∞' },
  { id: 'social', label: 'Social Media Aesthetic', emoji: '◉' }
] as const;

export type PurposeId = (typeof BOARD_PURPOSES)[number]['id'];
