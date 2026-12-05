import { test } from "node:test";
import assert from "node:assert/strict";
import { PitchDetector, PitchSmoother, frequencyToPitch } from "../app/pitch";
import { eventSeconds, getEvents, parseSong, songTime } from "../app/song";
import { hsb2rgb, isMatch, multiplier, noteDifference, points, ringProgress } from "../app/tunnel";
import { readFileSync } from "node:fs";

const midiToHz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const hzToMidi = (hz: number) => 69 + 12 * Math.log2(hz / 440);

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

test("matching is symmetric, octave independent, and wraps B to C", () => {
  assert.ok(isMatch(0, 0));
  assert.ok(isMatch(0.45, 0));
  assert.ok(isMatch(11.6, 0));
  assert.ok(!isMatch(0.55, 0));
  assert.ok(!isMatch(11.4, 0));
  assert.ok(!isMatch(3, 0));
  assert.equal(noteDifference(11, 0), -1);
  assert.equal(noteDifference(1, 11), 2);
  assert.equal(frequencyToPitch(440), 9);
  assert.ok(Math.abs(frequencyToPitch(midiToHz(72)) - 0) < 1e-9);
});

test("hsb2rgb matches the original colour wheel", () => {
  assert.equal(hsb2rgb(0, 1, 1), "rgb(255,0,0)");
  assert.equal(hsb2rgb(120, 1, 1), "rgb(0,255,0)");
  assert.equal(hsb2rgb(240, 1, 1), "rgb(0,0,255)");
  assert.equal(hsb2rgb(330, 1, 1), "rgb(255,0,127)");
});

test("rings ease in from 30% to full alpha over four seconds", () => {
  assert.deepEqual(ringProgress(0), { eased: 0, alpha: 0.3 });
  assert.equal(ringProgress(2).eased, 0.25);
  assert.deepEqual(ringProgress(4), { eased: 1, alpha: 1 });
  assert.deepEqual(ringProgress(9), { eased: 1, alpha: 1 });
});

test("smoothing follows a held note, wraps B to C, and holds still in silence", () => {
  const smoother = new PitchSmoother();
  for (let i = 0; i < 10; i++)
    smoother.push({ frequency: midiToHz(71), confidence: 1, level: 0.1 });
  assert.ok(Math.abs(smoother.pitch - 11) < 1e-6);
  smoother.push({ frequency: midiToHz(72), confidence: 1, level: 0.1 });
  assert.ok(smoother.pitch > 11 || smoother.pitch < 0.5, String(smoother.pitch));
  for (let i = 0; i < 10; i++)
    smoother.push({ frequency: midiToHz(72), confidence: 1, level: 0.1 });
  const held = smoother.pitch;
  for (let i = 0; i < 10; i++) smoother.push(null);
  assert.ok(Math.abs(smoother.pitch - held) < 1e-9);
  assert.ok(smoother.confidence < 0.001);
  smoother.nudge(-1);
  assert.ok(Math.abs(smoother.pitch - ((held + 11) % 12)) < 1e-9);
});

test("song format parses lyrics with colons and rejects bad metadata", () => {
  const song = parseSong("80\r\n8\r\n\r\n0:60,64,55,48:hello\r\n4:62:stay:alive\r\n");
  assert.equal(song.tempo, 80);
  assert.equal(song.length, 8);
  assert.deepEqual(song.events[0]!.notes, [60, 64, 55, 48]);
  assert.equal(song.events[1]!.lyric, "stay:alive");
  for (const bad of ["0\n8\n0:60:x", "80\n0\n0:60:x", "80\n8\n0:no:x", "80\n8\n8:60:x", "80\n8\n0::x"])
    assert.throws(() => parseSong(bad));
});

test("song loops against the clock and keeps every event across the loop boundary", () => {
  const song = parseSong("60\n4\n0:60:a\n0:64:b\n3.5:67:c");
  assert.equal(songTime(song, 5), 1);
  assert.equal(songTime(song, 3.75), 3.75);
  assert.deepEqual(getEvents(song, 3.25, 0.25).map((e) => e.lyric), ["c", "a", "b"]);
  assert.deepEqual(getEvents(song, 0, 0.1).map((e) => e.lyric), ["a", "b"]);
  assert.deepEqual(getEvents(song, 1, 3), []);
});

test("bundled song.txt is valid four-part harmony", () => {
  const song = parseSong(readFileSync(new URL("../public/song.txt", import.meta.url), "utf8"));
  assert.ok(song.events.length > 0);
  for (const event of song.events) assert.equal(event.notes.length, 4);
});

test("points: 100 dead on, 50 at the edge, streak multiplier steps every four hits to x4", () => {
  assert.deepEqual([1, 4, 5, 8, 9, 13, 40].map(multiplier), [1, 1, 2, 2, 3, 4, 4]);
  assert.equal(points(0, 1), 100);
  assert.equal(points(0.25, 1), 75);
  assert.equal(points(0.5, 1), 50);
  assert.equal(points(0, 5), 200);
  assert.equal(points(0.1, 20), 360);
});

test("chords hold until the next event, wrapping round the loop", () => {
  const song = parseSong("120\n8\n0:60:a\n0:64:b\n2:67:c\n6:72:d");
  assert.equal(eventSeconds(song, song.events[0]!), 1);
  assert.equal(eventSeconds(song, song.events[2]!), 2);
  assert.equal(eventSeconds(song, song.events[3]!), 1);
  const single = parseSong("60\n4\n1:60:x");
  assert.equal(eventSeconds(single, single.events[0]!), 4);
});

test("a held note key sets the pointer at full confidence", () => {
  const smoother = new PitchSmoother();
  smoother.set(14);
  assert.equal(smoother.pitch, 2);
  assert.equal(smoother.confidence, 1);
});
