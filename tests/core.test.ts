import { test } from "node:test";
import assert from "node:assert/strict";
import { Game, APPROACH } from "../app/game";
import { PitchDetector } from "../app/pitch";
import {
  MIDNIGHT,
  hzToMidi,
  midiToHz,
  parseSong,
  pitchDistance,
} from "../app/music";

test("pitch distance is symmetric, octave independent, and handles B/C wrap", () => {
  assert.equal(pitchDistance(60, 60), 0);
  assert.equal(pitchDistance(72, 60), 0);
  assert.ok(Math.abs(pitchDistance(59.8, 60) - 20) < 0.0001);
  assert.ok(Math.abs(pitchDistance(60.2, 60) - 20) < 0.0001);
  assert.equal(pitchDistance(59, 60), 100);
  assert.equal(hzToMidi(440), 69);
});

for (const sampleRate of [44100, 48000, 96000]) {
  for (const midi of [36, 43, 48, 60, 69, 76, 84]) {
    test(`detects MIDI ${midi} at ${sampleRate} Hz, with harmonics and DC offset`, () => {
      const samples = Float32Array.from({ length: 4096 }, (_, i) => {
        const phase = (2 * Math.PI * midiToHz(midi) * i) / sampleRate;
        return (
          0.04 +
          0.3 * Math.sin(phase) +
          0.12 * Math.sin(phase * 2) +
          0.04 * Math.sin(phase * 3)
        );
      });
      const pitch = new PitchDetector().detect(samples, sampleRate);
      assert.ok(pitch, "finds a pitch");
      assert.ok(
        Math.abs(hzToMidi(pitch.frequency) - midi) * 100 < 8,
        `frequency ${pitch.frequency}`,
      );
      assert.ok(pitch.confidence > 0.85);
    });
  }
}

test("silence, low-level input, DC input, and deterministic noise do not become sung notes", () => {
  const detector = new PitchDetector();
  assert.equal(detector.detect(new Float32Array(4096), 48000), null);
  assert.equal(detector.detect(new Float32Array(4096).fill(0.2), 48000), null);
  assert.equal(
    detector.detect(
      Float32Array.from({ length: 4096 }, (_, i) => 0.001 * Math.sin(i / 10)),
      48000,
    ),
    null,
  );
  let seed = 123;
  const noise = Float32Array.from({ length: 4096 }, () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return (seed / 2 ** 32 - 0.5) * 0.5;
  });
  assert.equal(detector.detect(noise, 48000), null);
});

test("exact match and both sides of tuning tolerance score; silence and wrong pitch miss", () => {
  for (const offset of [0, 0.45, -0.45, 12]) {
    const game = new Game(MIDNIGHT, 0, 80, 50);
    game.update(APPROACH, 60 + offset);
    game.update(APPROACH + 0.21, null);
    assert.equal(game.hits, 1);
    assert.equal(game.combo, 1);
  }
  for (const pitch of [null, 61, 59.4]) {
    const game = new Game(MIDNIGHT, 0, 80, 50);
    game.update(APPROACH, pitch);
    game.update(APPROACH + 0.21, null);
    assert.equal(game.hits, 0);
  }
});

test("timing window is symmetric; every overdue note is judged once after a frame gap", () => {
  for (const offset of [-0.19, 0.19]) {
    const game = new Game(MIDNIGHT, 0, 80, 50);
    game.update(APPROACH + offset, 60);
    game.update(APPROACH + 0.21, null);
    assert.equal(game.hits, 1);
  }
  const game = new Game(MIDNIGHT, 0, 80, 50);
  assert.equal(
    game.update(game.duration + 1, null).length,
    MIDNIGHT.chords.length,
  );
  assert.equal(game.update(game.duration + 2, null).length, 0);
  assert.equal(game.judged, MIDNIGHT.chords.length);
});

test("all four parts retain the exact arrangement and a perfect run receives increasing multipliers", () => {
  for (const part of [0, 1, 2, 3] as const) {
    const game = new Game(MIDNIGHT, part, 80, 50);
    game.targets.forEach((target, i) => {
      assert.equal(target.midi, MIDNIGHT.chords[i]!.notes[part]);
      game.update(target.at, target.midi);
      game.update(target.at + 0.21, null);
    });
    assert.equal(game.accuracy, 100);
    assert.equal(game.bestCombo, MIDNIGHT.chords.length);
    assert.ok(game.score > MIDNIGHT.chords.length * 100);
    assert.equal(game.duration, 28);
  }
});

test("original song format imports blank lines, CRLF, lyrics containing colons, and unsorted events", () => {
  const { song, tempo } = parseSong(
    "80\r\n8\r\n4:62,67,59,43:stay:alive\r\n\r\n0:60:hello\r\n",
  );
  assert.equal(tempo, 80);
  assert.equal(song.chords[0]!.duration, 4);
  assert.deepEqual(song.chords[0]!.notes, [60, 60, 60, 60]);
  assert.equal(song.chords[1]!.lyric, "stay:alive");
  for (const bad of [
    "0\n8\n0:60:x",
    "80\n0\n0:60:x",
    "80\n8\n0:no:x",
    "80\n8\n0:60:x\n0:64:y",
    "80\n8",
    "80\n8\n8:60:x",
  ])
    assert.throws(() => parseSong(bad));
});
