export interface Pitch {
  frequency: number;
  confidence: number;
  level: number;
}

/** YIN difference function with cumulative mean normalisation and sub-sample refinement. */
export class PitchDetector {
  private readonly difference = new Float32Array(2048);

  detect(samples: Float32Array, sampleRate: number): Pitch | null {
    let mean = 0;
    for (const sample of samples) mean += sample;
    mean /= samples.length;
    let energy = 0;
    for (const sample of samples) energy += (sample - mean) ** 2;
    const level = Math.sqrt(energy / samples.length);
    if (level < 0.008) return null;

    const min = Math.max(2, Math.floor(sampleRate / 1100));
    const max = Math.min(
      this.difference.length - 2,
      Math.floor(sampleRate / 65),
      samples.length >> 1,
    );
    const window = Math.min(samples.length - max, 2048);
    this.difference[0] = 1;
    let cumulative = 0;
    for (let tau = 1; tau <= max; tau++) {
      let sum = 0;
      for (let i = 0; i < window; i++)
        sum += (samples[i]! - samples[i + tau]!) ** 2;
      cumulative += sum;
      this.difference[tau] = cumulative ? (sum * tau) / cumulative : 1;
    }
    for (let tau = min; tau < max - 1; tau++) {
      if (this.difference[tau]! > 0.15) continue;
      while (tau + 1 < max && this.difference[tau + 1]! < this.difference[tau]!)
        tau++;
      const left = this.difference[tau - 1]!;
      const middle = this.difference[tau]!;
      const right = this.difference[tau + 1]!;
      const denominator = 2 * (2 * middle - left - right);
      const correction = denominator ? (right - left) / denominator : 0;
      return {
        frequency: sampleRate / (tau + correction),
        confidence: 1 - middle,
        level,
      };
    }
    return null;
  }
}

const PITCH_SMOOTHING = 0.3;

/** Hz to pitch class 0-12, C = 0 (ProcessMicroPhone.frequencyToPitch). */
export const frequencyToPitch = (frequency: number): number =>
  (((45 + 12 * Math.log2(frequency / 440)) % 12) + 12) % 12;

/**
 * The original's smoothing: pitch and confidence are treated as a polar point
 * (angle = pitch class, radius = confidence) and interpolated, so the pointer
 * wraps B to C smoothly and holds still when the voice falls silent.
 */
export class PitchSmoother {
  pitch = 0;
  confidence = 0;

  push(detected: Pitch | null): void {
    const confidence = detected ? detected.confidence : 0;
    const note = detected ? frequencyToPitch(detected.frequency) : 0;
    const angle = (Math.PI * 2 * note) / 12;
    const oldAngle = (Math.PI * 2 * this.pitch) / 12;
    // Flash Point.interpolate(old, new, f) = old * f + new * (1 - f).
    const x =
      this.confidence * Math.cos(oldAngle) * PITCH_SMOOTHING +
      confidence * Math.cos(angle) * (1 - PITCH_SMOOTHING);
    const y =
      this.confidence * Math.sin(oldAngle) * PITCH_SMOOTHING +
      confidence * Math.sin(angle) * (1 - PITCH_SMOOTHING);
    this.confidence = Math.hypot(x, y);
    if (this.confidence > 0) {
      this.pitch = (((12 * Math.atan2(y, x)) / (Math.PI * 2)) + 12) % 12;
    }
  }

  /** A held note key places the pointer on that note at full confidence. */
  set(pitch: number): void {
    this.pitch = ((pitch % 12) + 12) % 12;
    this.confidence = 1;
  }

  /** Left/right arrow keys step the pointer by one note (30 degrees). */
  nudge(semitones: number): void {
    this.pitch = (((this.pitch + semitones) % 12) + 12) % 12;
  }
}
