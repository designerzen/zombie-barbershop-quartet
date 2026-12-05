export const NOTE_NAMES = [
  "C",
  "C♯",
  "D",
  "D♯",
  "E",
  "F",
  "F♯",
  "G",
  "G♯",
  "A",
  "A♯",
  "B",
];
export const PARTS = ["Lead", "Tenor", "Baritone", "Bass"] as const;
export type Part = 0 | 1 | 2 | 3;
export interface Chord {
  beat: number;
  duration: number;
  notes: [number, number, number, number];
  lyric: string;
}
export interface Song {
  title: string;
  beats: number;
  chords: Chord[];
}
export const mod = (n: number, base = 12): number => ((n % base) + base) % base;
export const midiToHz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);
export const hzToMidi = (hz: number): number => 69 + 12 * Math.log2(hz / 440);
export const noteName = (midi: number, octave = false): string =>
  NOTE_NAMES[mod(Math.round(midi))]! +
  (octave ? Math.floor(Math.round(midi) / 12 - 1) : "");
/** Distance in cents, accepting the same note in any octave. */
export const pitchDistance = (midi: number, target: number): number =>
  Math.abs(mod(midi - target + 6) - 6) * 100;

// An original, local four-part exercise. No recordings or external services required.
const phrases: [number, number, number, number, number, string][] = [
  [2, 60, 64, 55, 48, "When"],
  [1, 64, 67, 60, 48, "the"],
  [1, 67, 72, 64, 48, "moon"],
  [2, 69, 72, 65, 41, "climbs"],
  [2, 67, 72, 64, 48, "high,"],
  [2, 65, 69, 60, 41, "we"],
  [1, 64, 67, 60, 48, "come"],
  [1, 62, 67, 59, 43, "a-"],
  [4, 60, 64, 55, 48, "live."],
  [2, 64, 67, 60, 48, "Four"],
  [1, 65, 69, 60, 41, "old"],
  [1, 67, 72, 64, 48, "souls,"],
  [2, 69, 72, 65, 41, "one"],
  [2, 67, 71, 62, 43, "song,"],
  [2, 65, 69, 60, 41, "sing"],
  [1, 64, 67, 60, 48, "all"],
  [1, 62, 65, 59, 43, "night"],
  [4, 60, 64, 55, 48, "long."],
];
let beat = 0;
export const MIDNIGHT: Song = {
  title: "We come alive",
  beats: 32,
  chords: phrases.map(([duration, lead, tenor, baritone, bass, lyric]) => {
    const chord: Chord = {
      beat,
      duration,
      notes: [lead, tenor, baritone, bass],
      lyric,
    };
    beat += duration;
    return chord;
  }),
};

/** Import the original tempo / length / beat:notes:lyric text format. */
export function parseSong(text: string): { song: Song; tempo: number } {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const tempo = Number(lines[0]);
  const beats = Number(lines[1]);
  if (
    !Number.isFinite(tempo) ||
    tempo < 40 ||
    tempo > 200 ||
    !Number.isFinite(beats) ||
    beats < 1 ||
    beats > 2048
  ) {
    throw new Error(
      "Song needs a tempo from 40–200 and a length from 1–2048 beats.",
    );
  }
  const chords: Chord[] = lines
    .slice(2)
    .map((line) => {
      const [position, pitches, ...words] = line.split(":");
      const at = Number(position);
      const notes = pitches?.split(",").map(Number);
      if (
        !position?.trim() ||
        !Number.isFinite(at) ||
        at < 0 ||
        at >= beats ||
        !pitches ||
        !notes?.length ||
        notes.length > 4 ||
        notes.some((n) => !Number.isInteger(n) || n < 24 || n > 96)
      ) {
        throw new Error(
          "Each event needs beat:MIDI notes:lyric, with 1–4 pitches from 24–96.",
        );
      }
      return {
        beat: at,
        duration: 1,
        notes: [
          notes[0]!,
          notes[1] ?? notes[0]!,
          notes[2] ?? notes[0]!,
          notes[3] ?? notes[0]!,
        ] as Chord["notes"],
        lyric: words.join(":"),
      };
    })
    .sort((a, b) => a.beat - b.beat);
  if (
    !chords.length ||
    chords.length > 4096 ||
    chords.some((chord, i) => i > 0 && chord.beat === chords[i - 1]!.beat)
  ) {
    throw new Error(
      "Provide 1–4096 events, with a unique beat for each chord.",
    );
  }
  chords.forEach((chord, i) => {
    chord.duration = (chords[i + 1]?.beat ?? beats) - chord.beat;
  });
  return { song: { title: "Imported song", beats, chords }, tempo };
}
