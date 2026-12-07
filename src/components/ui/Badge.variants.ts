import { variants } from '../../lib/cx';

/**
 * Badge tones. All three carry text, so all three are measured: ink on yellow
 * is 9.64:1, paper on leaf is 6.23:1, ink on mist is 14.08:1.
 *
 * The neutral badge keeps a `line` border because mist on paper is nearly
 * invisible, and a badge has to read as a badge.
 */
export const badgeTones = variants({
  yellow: 'bg-yellow text-ink',
  leaf: 'bg-leaf text-paper',
  neutral: 'border border-line bg-mist text-ink',
});

export type BadgeTone = (typeof badgeTones.keys)[number];
