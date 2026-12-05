import { PitchDetector, type Pitch } from "./pitch";

/** Microphone input only. Nothing is played, recorded, or uploaded. */
export class Microphone {
  private context: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private readonly samples = new Float32Array(4096);
  private readonly detector = new PitchDetector();

  get running(): boolean {
    return this.context?.state === "running" && this.analyser !== null;
  }

  async start(): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("microphone needs https or localhost");
    }
    if (!this.stream) {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
    }
    if (!this.context) {
      this.context = new AudioContext();
      this.analyser = this.context.createAnalyser();
      this.analyser.fftSize = this.samples.length;
      // Analysed only; never connected to the speakers.
      this.context.createMediaStreamSource(this.stream).connect(this.analyser);
    }
    this.resume();
  }

  /** Audio only starts after a user gesture, so this is retried on clicks and keys. */
  resume(): void {
    void this.context?.resume().catch(() => {});
  }

  read(): Pitch | null {
    if (!this.running) return null;
    this.analyser!.getFloatTimeDomainData(this.samples);
    return this.detector.detect(this.samples, this.context!.sampleRate);
  }

  stop(): void {
    this.stream?.getTracks().forEach((track) => track.stop());
    void this.context?.close().catch(() => {});
    this.stream = null;
    this.context = null;
    this.analyser = null;
  }
}
