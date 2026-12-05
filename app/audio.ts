import { midiToHz, type Part } from "./music";
import { PitchDetector, type Pitch } from "./pitch";
import type { Game } from "./game";

export class AudioEngine {
  context: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private samples = new Float32Array(4096);
  private detector = new PitchDetector();
  private master: GainNode | null = null;
  private voices: GainNode[] = [];
  private oscillators = new Set<OscillatorNode>();
  private nextChord = 0;
  private epoch = 0;
  private selected: Part = 0;
  private generation = 0;
  volume = 0.4;
  guide = true;

  async open(): Promise<void> {
    if (!this.context || this.context.state === "closed") {
      this.context = new AudioContext({ latencyHint: "interactive" });
      this.master = this.context.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.context.destination);
      this.voices = Array.from({ length: 4 }, () => {
        const gain = this.context!.createGain();
        gain.connect(this.master!);
        return gain;
      });
    }
    await this.context.resume();
  }

  async microphone(): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia)
      throw new Error(
        "Microphone access requires HTTPS or localhost and a browser with microphone support.",
      );
    const generation = this.generation;
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
      video: false,
    });
    if (generation !== this.generation) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    this.stream = stream;
    this.source = this.context!.createMediaStreamSource(stream);
    this.analyser = this.context!.createAnalyser();
    this.analyser.fftSize = 4096;
    this.source.connect(this.analyser); // Never monitor the microphone through the speakers.
  }

  get microphoneEnded(): boolean {
    return (
      !!this.stream &&
      this.stream
        .getAudioTracks()
        .every((track) => track.readyState === "ended")
    );
  }
  read(): Pitch | null {
    if (!this.analyser || !this.context) return null;
    this.analyser.getFloatTimeDomainData(this.samples);
    return this.detector.detect(this.samples, this.context.sampleRate);
  }

  begin(part: Part): void {
    this.stopNotes();
    this.selected = part;
    this.epoch = this.context!.currentTime + 0.1;
    this.nextChord = 0;
    this.setMix(this.volume, this.guide);
  }
  get time(): number {
    return this.context ? this.context.currentTime - this.epoch : 0;
  }
  setMix(volume: number, guide: boolean): void {
    this.volume = volume;
    this.guide = guide;
    if (!this.context) return;
    this.master!.gain.setTargetAtTime(volume, this.context.currentTime, 0.02);
    this.voices.forEach((voice, i) =>
      voice.gain.setTargetAtTime(
        i === this.selected ? (guide ? 0.75 : 0) : 0.5,
        this.context!.currentTime,
        0.02,
      ),
    );
  }

  schedule(game: Game): void {
    if (!this.context) return;
    while (
      this.nextChord < game.targets.length &&
      game.targets[this.nextChord]!.at < this.time + 0.18
    ) {
      const target = game.targets[this.nextChord++]!;
      // A late frame never plays an entire backlog at once.
      if (target.end <= this.time) continue;
      const start = Math.max(
        this.context.currentTime + 0.005,
        this.epoch + target.at,
      );
      const length = Math.max(0.04, this.epoch + target.end - start - 0.04);
      target.chord.notes.forEach((note, part) =>
        this.tone(note, start, length, this.voices[part]!),
      );
    }
  }

  async reference(midi: number): Promise<void> {
    await this.open();
    this.tone(midi, this.context!.currentTime + 0.01, 1.1, this.master!);
  }

  private tone(
    midi: number,
    start: number,
    duration: number,
    output: AudioNode,
  ): void {
    const context = this.context!;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = midiToHz(midi);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(
      0.17,
      start + Math.min(0.04, duration / 4),
    );
    envelope.gain.setValueAtTime(0.13, start + duration * 0.7);
    envelope.gain.linearRampToValueAtTime(0, start + duration);
    oscillator.connect(envelope).connect(output);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.01);
    this.oscillators.add(oscillator);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
      this.oscillators.delete(oscillator);
    };
  }

  async pause(): Promise<void> {
    await this.context?.suspend();
  }
  async resume(): Promise<void> {
    await this.context?.resume();
  }
  private stopNotes(): void {
    for (const oscillator of this.oscillators) {
      try {
        oscillator.stop();
      } catch {
        /* Already ended. */
      }
      oscillator.disconnect();
    }
    this.oscillators.clear();
  }
  stop(): void {
    this.generation++;
    this.stopNotes();
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    this.source?.disconnect();
    this.source = null;
    this.analyser?.disconnect();
    this.analyser = null;
    if (this.context) void this.context.close().catch(() => {});
    this.context = null;
    this.master = null;
    this.voices = [];
  }
}
