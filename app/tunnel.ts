// Constants and geometry from Zombies.as, ExpandingCircle.as and utils/Colour.as.

export const PIXEL_SIZE = 3;
export const RING_SECONDS = 4; // spawnCircle(..., 4)
export const BEAT_SECONDS = 0.25; // new Timer(250)
export const SMALL_RADIUS = 30;

/** utils.Colour.hsb2rgb, returned as a CSS colour. */
export function hsb2rgb(h: number, s: number, v: number): string {
  h /= 60;
  const i = Math.floor(h) % 6;
  const f = h - Math.floor(h);
  const p = v * (1 - s);
  const q = v * (1 - s * f);
  const t = v * (1 - s * (1 - f));
  const [r, g, b] = [
    [v, t, p],
    [q, v, p],
    [p, v, t],
    [p, q, v],
    [t, p, v],
    [v, p, q],
  ][i]!;
  return `rgb(${Math.floor(r * 255)},${Math.floor(g * 255)},${Math.floor(b * 255)})`;
}

/** colours[i] = hsb2rgb(angles[i], 1, 1), with angles[i] = 30 * i. */
export const noteColour = (note: number): string =>
  hsb2rgb(30 * (((Math.round(note) % 12) + 12) % 12), 1, 1);

/**
 * Screen angle in degrees (clockwise, Flash convention) of a pitch class.
 * The pointer is drawn below the centre, so rotation 0 sits at 90 degrees.
 * The original drew note markers without that offset, so a sung note
 * landed three semitones away from its marker; both now share this angle.
 */
export const pitchAngle = (pitch: number): number => pitch * 30 + 90;

/** Signed circular distance in semitones, in [-6, 6). */
export function noteDifference(pitch: number, note: number): number {
  return ((((pitch - note + 6) % 12) + 12) % 12) - 6;
}

/** handleNoteArrival: a match is within half a semitone either side, any octave. */
export const isMatch = (pitch: number, note: number): boolean =>
  Math.abs(noteDifference(pitch, note)) < 0.5;

/** ExpandingCircle tween: Quad.easeIn over RING_SECONDS, alpha 0.3 to 1. */
export function ringProgress(elapsed: number): { eased: number; alpha: number } {
  const t = Math.min(1, Math.max(0, elapsed / RING_SECONDS));
  const eased = t * t;
  return { eased, alpha: 0.3 + 0.7 * eased };
}

/** From the remake: pitch is checked from 200 ms before a ring lands to 200 ms after. */
export const HIT_WINDOW = 0.2;

/** Streak multiplier from the remake: x1, then one step every four hits, up to x4. */
export const multiplier = (streak: number): number =>
  Math.min(4, 1 + Math.floor(Math.max(0, streak - 1) / 4));

/**
 * Points for a hit, given the closest the voice came (in semitones, under 0.5)
 * and the streak including this hit: 100 when dead on, 50 at the edge.
 */
export const points = (error: number, streak: number): number =>
  Math.round(100 * (1 - Math.abs(error))) * multiplier(streak);
