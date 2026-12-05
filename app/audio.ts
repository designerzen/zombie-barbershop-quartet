import { PitchDetector, type Pitch } from "./pitch";

const midiToHz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/**
 * One audio context for microphone input and quartet playback.
 * The microphone is analysed only: never played back, recorded, or uploaded.
 */
export class Audio {
  private context: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private readonly samples = new Float32Array(4096);
  private readonly detector = new PitchDetector();

  get running(): boolean {
    return this.context?.state === "running";
  }

  get listening(): boolean {
    return this.running && this.analyser !== null;
  }

  async startMicrophone(): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("microphone needs https or localhost");
    }
    if (!this.stream) {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          // Removes the quartet's own chords from the microphone signal.
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
    }
    const context = this.open();
    if (!this.analyser) {
      this.analyser = context.createAnalyser();
      this.analyser.fftSize = this.samples.length;
      context.createMediaStreamSource(this.stream).connect(this.analyser);
    }
    this.resume();
  }

  /** Audio only starts after a user gesture, so this is retried on clicks and keys. */
  resume(): void {
    void this.open().resume().catch(() => {});
  }

  read(): Pitch | null {
    if (!this.listening) return null;
    this.analyser!.getFloatTimeDomainData(this.samples);
    return this.detector.detect(this.samples, this.context!.sampleRate);
  }

  /** A soft four-voice chord, as in the remake's synthesised quartet. */
  playChord(notes: number[], seconds: number): void {
    if (!this.running) return;
    const context = this.context!;
    const start = context.currentTime + 0.005;
    const length = Math.min(3, Math.max(0.15, seconds - 0.04));
    for (const note of notes) {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = midiToHz(note);
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(0.06, start + 0.04);
      envelope.gain.setValueAtTime(0.045, start + length * 0.7);
      envelope.gain.linearRampToValueAtTime(0, start + length);
      oscillator.connect(envelope).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + length + 0.01);
      oscillator.onended = () => envelope.disconnect();
    }
  }

  stop(): void {
    this.stream?.getTracks().forEach((track) => track.stop());
    void this.context?.close().catch(() => {});
    this.stream = null;
    this.context = null;
    this.analyser = null;
  }

  private open(): AudioContext {
    this.context ??= new AudioContext();
    return this.context;
  }
}
