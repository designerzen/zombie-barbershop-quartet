// Port of Zombies.as (Alastair Dant, 2010) and its views.
import "./style.css";
import { Microphone } from "./microphone";
import { PitchSmoother } from "./pitch";
import { getEvents, parseSong, songTime, type Song } from "./song";
import {
  BEAT_SECONDS,
  PIXEL_SIZE,
  RING_SECONDS,
  SMALL_RADIUS,
  isMatch,
  noteColour,
  pitchAngle,
  ringProgress,
} from "./tunnel";

interface Ring {
  born: number;
  note: number | null; // null: blue beat ring; number: white ring with a note marker
  lyric: string;
}

const canvas = document.getElementById("stage") as HTMLCanvasElement;
const screen = canvas.getContext("2d")!;
// BitmapCanvas: the tunnel and spectrometer are drawn at 1/PIXEL_SIZE and scaled up unsmoothed.
const buffer = document.createElement("canvas");
const pixels = buffer.getContext("2d")!;

const mic = new Microphone();
const smoother = new PitchSmoother();
let song: Song | null = null;
let rings: Ring[] = [];
let readout = "";
let status = "";
let pulse = { at: -Infinity, colour: "#0f0" };
let w = 0;
let h = 0;
let lastTick = Date.now() / 1000;
let nextBeat = 0;
let lastDetection = 0;

const DEG = Math.PI / 180;
const polar = (r: number, degrees: number): [number, number] => [
  r * Math.cos(degrees * DEG),
  r * Math.sin(degrees * DEG),
];

function resize(): void {
  const dpr = window.devicePixelRatio || 1;
  w = window.innerWidth;
  h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  screen.setTransform(dpr, 0, 0, dpr, 0, 0);
  buffer.width = Math.max(1, Math.floor(w / PIXEL_SIZE));
  buffer.height = Math.max(1, Math.floor(h / PIXEL_SIZE));
}

let starting: Promise<void> | null = null;
function startMicrophone(): Promise<void> {
  starting ??= openMicrophone().finally(() => (starting = null));
  return starting;
}

async function openMicrophone(): Promise<void> {
  try {
    await mic.start();
    status = "";
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    status =
      name === "NotAllowedError"
        ? "microphone blocked - use left/right arrows"
        : name === "NotFoundError"
          ? "no microphone found - use left/right arrows"
          : "microphone unavailable - use left/right arrows";
  }
}

async function loadSong(): Promise<void> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}song.txt`);
    if (!response.ok) throw new Error(`song.txt ${response.status}`);
    song = parseSong(await response.text());
  } catch (error) {
    readout = error instanceof Error ? error.message : "song.txt failed";
  }
}

function spawn(born: number, note: number | null, lyric = ""): void {
  rings.unshift({ born, note, lyric }); // tunnel.addChildAt(circle, 0)
}

function arrive(ring: Ring): void {
  if (ring.note === null) return;
  const hit = isMatch(smoother.pitch, ring.note);
  readout = hit ? `${ring.lyric}  MATCH` : ring.lyric;
  if (hit) pulse = { at: performance.now() / 1000, colour: noteColour(ring.note) };
}

function update(now: number): void {
  // Beat rings: new Timer(250) spawning blue circles.
  if (now - nextBeat > 1) nextBeat = now;
  while (now >= nextBeat) {
    spawn(nextBeat, null);
    nextBeat += BEAT_SECONDS;
  }

  // Song rings: the song loops against the wall clock, as it did against the
  // original sync server, so everyone playing sings the same bar at once.
  const tick = Date.now() / 1000;
  if (song && tick - lastTick < 1) {
    const events = getEvents(song, songTime(song, lastTick), songTime(song, tick));
    for (const event of events) {
      const note = event.notes[Math.floor(Math.random() * event.notes.length)]!;
      spawn(now, ((note % 12) + 12) % 12, event.lyric);
    }
  }
  lastTick = tick;

  if (now - lastDetection >= 0.05 && mic.running) {
    lastDetection = now;
    smoother.push(mic.read());
  }

  rings = rings.filter((ring) => {
    if (now - ring.born < RING_SECONDS) return true;
    arrive(ring);
    return false;
  });
}

function drawTunnel(now: number): void {
  const cx = w / 2;
  const cy = h / 2;
  const largeRadius = Math.min(cx, cy) - 30;
  pixels.setTransform(1, 0, 0, 1, 0, 0);
  pixels.fillStyle = "#000";
  pixels.fillRect(0, 0, buffer.width, buffer.height);
  pixels.setTransform(1 / PIXEL_SIZE, 0, 0, 1 / PIXEL_SIZE, 0, 0);

  // ExpandingCircle: starts above centre at SMALL_RADIUS, grows to the spectrometer.
  for (const ring of rings) {
    const { eased, alpha } = ringProgress(now - ring.born);
    const scale = 1 + (largeRadius / SMALL_RADIUS - 1) * eased;
    const x = cx;
    const y = cy - SMALL_RADIUS * (1 - eased);
    pixels.globalAlpha = alpha;
    pixels.lineWidth = PIXEL_SIZE; // LineScaleMode.NONE: always one pixel
    pixels.strokeStyle = ring.note === null ? "#00f" : "#fff";
    pixels.beginPath();
    pixels.arc(x, y, SMALL_RADIUS * scale, 0, Math.PI * 2);
    pixels.stroke();
    if (ring.note !== null) {
      // addNoteIndicatorTo: an inward chevron on the ring at the note's angle.
      const r = SMALL_RADIUS * scale;
      const angle = pitchAngle(ring.note);
      const [lx, ly] = polar(r, angle - 15);
      const [mx, my] = polar(r * 0.8, angle);
      const [rx, ry] = polar(r, angle + 15);
      pixels.strokeStyle = noteColour(ring.note);
      pixels.beginPath();
      pixels.moveTo(x + lx, y + ly);
      pixels.lineTo(x + mx, y + my);
      pixels.lineTo(x + rx, y + ry);
      pixels.stroke();
    }
  }
  pixels.globalAlpha = 1;

  // Spectrometer: green circle at the large radius.
  pixels.strokeStyle = "#0f0";
  pixels.lineWidth = 2;
  pixels.beginPath();
  pixels.arc(cx, cy, largeRadius, 0, Math.PI * 2);
  pixels.stroke();

  // Pointer: white triangle outside the circle, rotated by pitch * 30.
  pixels.save();
  pixels.translate(cx, cy);
  pixels.rotate(smoother.pitch * 30 * DEG);
  const glow = now - pulse.at;
  if (glow < 0.7) {
    // Pointer.pulse: the glow tween the original left commented out.
    const strength = glow < 0.5 ? glow / 0.5 : 1 - (glow - 0.5) / 0.2;
    pixels.shadowColor = pulse.colour;
    pixels.shadowBlur = (1 + 49 * strength) / PIXEL_SIZE;
  }
  pixels.strokeStyle = "#fff";
  pixels.lineWidth = 1;
  pixels.beginPath();
  pixels.moveTo(0, largeRadius);
  pixels.lineTo(-20, largeRadius + 20);
  pixels.lineTo(20, largeRadius + 20);
  pixels.closePath();
  for (let i = glow < 0.7 ? 3 : 1; i > 0; i--) pixels.stroke();
  pixels.restore();

  screen.imageSmoothingEnabled = false;
  screen.drawImage(buffer, 0, 0, buffer.width * PIXEL_SIZE, buffer.height * PIXEL_SIZE);

  // Grid lines sit on the stage above the bitmap, so they stay full resolution.
  screen.strokeStyle = "rgba(255,255,255,0.2)";
  screen.lineWidth = 1;
  screen.beginPath();
  for (let i = 0; i < 12; i++) {
    const angle = (360 * (i + 0.5)) / 12;
    const [ix, iy] = polar(SMALL_RADIUS, angle);
    const [ox, oy] = polar(largeRadius, angle);
    screen.moveTo(cx + ix, cy + iy - SMALL_RADIUS);
    screen.lineTo(cx + ox, cy + oy);
  }
  screen.stroke();
}

function drawReadout(): void {
  // The original's white Courier readout TextField.
  screen.fillStyle = "#fff";
  screen.font = "12px Courier, monospace";
  screen.textBaseline = "top";
  const hint = status || (mic.running ? "" : "click to sing");
  [readout, hint].filter(Boolean).forEach((line, i) => {
    screen.fillText(line, 2, 2 + i * 14);
  });
}

function frame(ms: number): void {
  const now = ms / 1000;
  update(now);
  screen.fillStyle = "#000";
  screen.fillRect(0, 0, w, h);
  drawTunnel(now);
  drawReadout();
  canvas.dataset.rings = String(rings.length);
  requestAnimationFrame(frame);
}

window.addEventListener("resize", resize);
window.addEventListener("keydown", (event) => {
  // handleKeyPress: left/right rotate the pointer by 30 degrees.
  if (event.key === "ArrowLeft") smoother.nudge(-1);
  else if (event.key === "ArrowRight") smoother.nudge(1);
  else return;
  event.preventDefault();
});
// Browsers only start audio after a gesture; Flash showed its own permission dialog.
for (const type of ["pointerdown", "keydown"] as const) {
  window.addEventListener(type, () => {
    if (mic.running) return;
    mic.resume();
    void startMicrophone();
  });
}
window.addEventListener("pagehide", () => mic.stop());

resize();
nextBeat = performance.now() / 1000;
void startMicrophone();
void loadSong();
requestAnimationFrame(frame);
