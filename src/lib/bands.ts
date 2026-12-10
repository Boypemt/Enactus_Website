/**
 * Tones for a page whose bands are not all there.
 *
 * A page that alternates `mist` and `paper` can hard-code the tone of each
 * band only while every band renders. The project page does not: results,
 * photos and recognition appear only if the project has them, so a fixed
 * tone would put two paper bands side by side on a project with no results
 * and the join between them would vanish.
 *
 * So the page lists the bands it will actually render, in order, and asks
 * for each tone by name.
 */
export type BandTone = 'mist' | 'paper';

/**
 * A lookup from band name to tone, alternating along the list.
 *
 * A name that is not in the list gets `start`. That is deliberate rather
 * than an error: a page asks for the tone of an optional band whether or not
 * it is there, and the component it passes it to renders nothing when it is
 * not — so the answer is never seen.
 */
export function alternatingTones(
  bands: readonly string[],
  start: BandTone = 'mist',
): (band: string) => BandTone {
  const other: BandTone = start === 'mist' ? 'paper' : 'mist';

  return (band) => {
    const index = bands.indexOf(band);
    if (index < 0) return start;
    return index % 2 === 0 ? start : other;
  };
}
