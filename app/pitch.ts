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
