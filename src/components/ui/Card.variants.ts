import { variants } from '../../lib/cx';

/**
 * Card tones. A card sits on paper or on mist and takes the other one, so it
 * stays visible against its section without a shadow (DESIGN_SYSTEM.md →
 * Spacing, radius, shadow: no shadow by default).
 */
export const cardTones = variants({
  paper: 'bg-paper',
  mist: 'bg-mist',
});

export type CardTone = (typeof cardTones.keys)[number];
