import { pitchDistance, type Song, type Part, type Chord } from "./music";

export const APPROACH = 4;
export const HIT_WINDOW = 0.2;
export interface Target {
  chord: Chord;
  at: number;
  end: number;
  midi: number;
  bestError: number;
  judged: boolean;
  hit: boolean;
}
export class Game {
  readonly targets: Target[];
  score = 0;
  combo = 0;
  bestCombo = 0;
  hits = 0;
  judged = 0;
  feedback = "Find your first note";
  readonly duration: number;

  constructor(
    song: Song,
    part: Part,
    readonly tempo: number,
    readonly tolerance: number,
  ) {
    const seconds = 60 / tempo;
    this.targets = song.chords.map((chord) => ({
      chord,
      at: APPROACH + chord.beat * seconds,
      end: APPROACH + (chord.beat + chord.duration) * seconds,
      midi: chord.notes[part],
      bestError: Infinity,
      judged: false,
      hit: false,
    }));
    this.duration = APPROACH + song.beats * seconds;
  }

  update(time: number, pitch: number | null): Target[] {
    const results: Target[] = [];
    for (const target of this.targets) {
      if (target.judged) continue;
      // Capture pitch inside a symmetric timing window; octave is intentionally ignored.
      if (
        pitch !== null &&
        time >= target.at - HIT_WINDOW &&
        time <= target.at + HIT_WINDOW
      ) {
        target.bestError = Math.min(
          target.bestError,
          pitchDistance(pitch, target.midi),
        );
      }
      if (time < target.at + HIT_WINDOW) continue;
      target.judged = true;
      target.hit = target.bestError <= this.tolerance;
      this.judged++;
      if (target.hit) {
        this.hits++;
        this.combo++;
        this.bestCombo = Math.max(this.bestCombo, this.combo);
        const points = Math.round(
          100 * (1 - target.bestError / (this.tolerance * 2)),
        );
        this.score +=
          points * Math.min(4, 1 + Math.floor((this.combo - 1) / 4));
        this.feedback = target.bestError <= 20 ? "Dead on!" : "In harmony";
      } else {
        this.combo = 0;
        this.feedback = "Keep singing";
      }
      results.push(target);
    }
    return results;
  }

  next(time: number): Target | undefined {
    return this.targets.find(
      (target) => !target.judged && target.at + HIT_WINDOW >= time,
    );
  }
  get accuracy(): number {
    return this.judged ? Math.round((this.hits / this.judged) * 100) : 0;
  }
}
