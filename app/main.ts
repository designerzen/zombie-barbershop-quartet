import "./style.css";
import { AudioEngine } from "./audio";
import { Game, APPROACH } from "./game";
import {
  hzToMidi,
  mod,
  noteName,
  PARTS,
  MIDNIGHT,
  parseSong,
  type Part,
  type Song,
} from "./music";

const skull = (variant: number) =>
  `<svg viewBox="0 0 100 100" aria-hidden="true"><path class="hat" d="M18 30h64v8H18zM29 10h42v21H29z"/><path class="face" d="M24 48q0-22 26-22t26 22v20L65 80H35L24 68z"/><path class="eyes" d="m32 47 13 3-4 10-10-3z m24 3 13-3 1 10-10 3z"/><path class="nose" d="m50 59-4 7h8z"/><path class="mouth" d="M36 72h28M43 68v9m8-9v9m8-9v9"/><path class="tie" d="m50 88-14-6v14l14-8 14 8V82z"/><path class="scar" d="M${27 + variant * 8} 33l7 8m-10-4 10-2"/></svg>`;
document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
  <header class="masthead"><a href="./" class="brand" aria-label="Zombie Barbershop Quartet home"><span class="brand-mark">♮</span><span>ZOMBIE<br>BARBERSHOP QUARTET</span></a><span class="edition">EST. 2010 <span> / </span> REANIMATED FOR THE WEB</span><a class="archive" href="https://github.com/designerzen/zombie-barbershop-quartet/tree/archive/flash-original" target="_blank" rel="noreferrer">The original ↗</a></header>
  <main><section class="intro"><div><p class="eyebrow"><span class="live-dot"></span> THE MIDNIGHT REHEARSAL</p><h1>Stay dead.<br><em>Sing alive.</em></h1></div><p class="intro-copy">Four lost souls. One perfect harmony.<br>Pick a part, find your pitch, and give this<br class="desktop"> quartet a little life.</p><span class="issue">VOL. 02<br>♫ &nbsp; C MAJOR</span></section>
  <section class="studio" aria-label="Harmony game">
    <div class="stage-panel"><div class="stage-top"><span><i class="live-dot"></i> <span id="stage-status">READY WHEN YOU ARE</span></span><span id="song-title">WE COME ALIVE · 32 BEATS</span></div>
      <div class="scoreboard"><div><span>SCORE</span><strong id="score">0000</strong></div><div><span>STREAK</span><strong id="combo">0<span>×</span></strong></div><div><span>ACCURACY</span><strong id="accuracy">—</strong></div><div class="personal"><span>PERSONAL BEST</span><strong id="best">0000</strong></div></div>
      <div class="arena"><canvas id="canvas" aria-label="Twelve-note pitch circle. Expanding targets reach the outer ring when it is time to sing."></canvas><span class="arena-label">THE HARMONY CIRCLE</span><div id="results" class="results" hidden role="dialog" aria-modal="true" aria-labelledby="results-title"><p class="eyebrow">REHEARSAL COMPLETE</p><h2 id="results-title" tabindex="-1">Back from the dead.</h2><p id="result-copy"></p><button id="again" class="primary">One more chorus ↗</button><button id="dismiss" class="quiet">Back to the rehearsal</button></div></div>
      <div class="stage-bottom"><span id="feedback" role="status">Your next note is waiting.</span><span id="progress-text">00:00 / 00:00</span></div><progress id="progress" value="0" max="1" aria-label="Song progress"></progress>
    </div>
    <aside class="console"><div class="console-heading"><span class="eyebrow">YOUR REHEARSAL</span><span class="small-number">01—04</span></div>
      <h2>Find your voice.</h2><p class="muted">Sing the highlighted note as its ring reaches the edge. Any octave counts.</p>
      <label class="field">INPUT <select id="mode"><option value="microphone">Microphone · sing along</option><option value="keyboard">Keyboard · play the notes</option><option value="demo">Demo · hear the quartet</option></select></label>
      <div class="two-fields"><label class="field">TEMPO <select id="tempo"><option value="64">64 BPM · slow</option><option value="80" selected>80 BPM</option><option value="100">100 BPM · brisk</option></select></label><label class="field">TUNING <select id="difficulty"><option value="75">Relaxed · ±75¢</option><option value="50" selected>Normal · ±50¢</option><option value="25">Strict · ±25¢</option></select></label></div>
      <div class="pitch-monitor"><span class="eyebrow">LIVE PITCH</span><div><strong id="pitch">—</strong><span id="frequency">Waiting for a voice</span></div><div class="level-track"><span id="level"></span></div><span id="confidence" class="monitor-note">Headphones help keep the quartet out of your mic.</span></div>
      <label class="check"><input id="guide" type="checkbox" checked> Play my part as a guide</label><label class="volume" for="volume">QUARTET VOLUME <input id="volume" type="range" min="0" max="100" value="40"><output id="volume-label">40%</output></label>
      <button id="start" class="primary">Start singing <span>↗</span></button><div class="transport"><button id="pause" disabled>Ⅱ Pause</button><button id="stop" disabled>■ Stop</button><button id="reference">♪ First note</button></div>
      <p id="message" role="status" class="message">Your microphone stays on this device. No audio is recorded or uploaded.</p>
    </aside>
  </section>
  <section class="quartet" aria-label="Choose your singing part"><div class="section-label"><span class="eyebrow">MEET YOUR BANDMATES</span><span>Choose your part ↓</span></div><div class="voices">${PARTS.map((name, i) => `<button class="voice ${i === 0 ? "selected" : ""}" data-part="${i}" aria-pressed="${i === 0}"><div class="portrait portrait-${i}">${skull(i)}</div><div class="voice-info"><span class="voice-number">0${i + 1} / ${["THE STORYTELLER", "THE HIGH SPIRIT", "THE MIDDLE MAN", "THE DEEP SLEEPER"][i]}</span><h3>${name}</h3><span class="voice-range">${["The melody. Front and centre.", "A little closer to the heavens.", "The glue between the ghosts.", "A voice six feet under."][i]}</span></div><span class="voice-choice">${i === 0 ? "YOU" : "+"}</span></button>`).join("")}</div></section>
  <section class="instructions"><details><summary>New to the afterlife? How to play <span>+</span></summary><div class="instruction-body"><p><b>01. Choose a voice.</b> Lead carries the melody; the other three parts build the harmony. Use “First note” to find your starting pitch.</p><p><b>02. Follow the rings.</b> You get a four-second lead-in. Each coloured marker shows the note to sing when its expanding ring reaches the outer edge. Hold a steady vowel. Notes in any octave count.</p><p><b>03. Keep the quartet together.</b> Match within 200 ms either side of arrival. Streaks raise your multiplier, up to 4×. Turn off the guide for a harder rehearsal.</p><p><b>No microphone?</b> Choose Keyboard and hold <kbd>A W S E D F T G Y H U J</kbd> for C through B. Left/right arrows step through notes. Demo plays automatically and does not save a personal best. Microphone mode needs HTTPS or localhost.</p><p>Pause freezes the song. Switching tabs pauses automatically. Stop and the end of a round release the microphone. Use headphones to avoid scoring the accompaniment.</p></div></details><details><summary>Bring back an original song <span>+</span></summary><div class="instruction-body"><p>Import a local text file: tempo on the first line, total beats on the second, then <code>beat:lead,tenor,baritone,bass:lyric</code>. Use MIDI notes 24–96 and unique beat positions. A single note is shared by all parts.</p><label class="file-label">Choose song text <input id="song-file" type="file" accept=".txt,text/plain"></label><button id="reset-song" class="quiet">Restore “We come alive”</button></div></details></section>
  <footer><span>GOOD HARMONY NEVER DIES.</span><span>TypeScript · Web Audio · A second life for a 2010 experiment.</span></footer></main>`;

function element<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}
const startButton = element<HTMLButtonElement>("start");
const pauseButton = element<HTMLButtonElement>("pause");
const stopButton = element<HTMLButtonElement>("stop");
const modeSelect = element<HTMLSelectElement>("mode");
const tempoSelect = element<HTMLSelectElement>("tempo");
const difficultySelect = element<HTMLSelectElement>("difficulty");
const guide = element<HTMLInputElement>("guide");
const volume = element<HTMLInputElement>("volume");
const canvas = element<HTMLCanvasElement>("canvas");
const ctx = canvas.getContext("2d")!;
const audio = new AudioEngine();
let song: Song = MIDNIGHT;
let part: Part = 0;
let game: Game | null = null;
let state: "idle" | "starting" | "playing" | "paused" | "complete" = "idle";
let transportBusy = false;
let session = 0;
let currentPitch: number | null = null;
let shownPitch: number | null = null;
let confidence = 0;
let inputLevel = 0;
let keyboardPitch = 60;
const heldKeys = new Map<string, number>();
let lastDetection = 0;
let roundTime = 0;
let lastResultTime = -10;
let best = 0;
try {
  best = Number(localStorage.getItem("zbq-best") || 0) || 0;
} catch {
  /* Storage may be disabled. */
}
element("best").textContent = String(best).padStart(4, "0");
const colors = ["#b9d47b", "#d5ad75", "#d78370", "#8ebbb0"];
const timeLabel = (seconds: number) =>
  `${String(Math.floor(Math.max(0, seconds) / 60)).padStart(2, "0")}:${String(Math.floor(Math.max(0, seconds) % 60)).padStart(2, "0")}`;
const message = (text: string) => {
  element("message").textContent = text;
};
const setText = (id: string, text: string) => {
  const node = element(id);
  if (node.textContent !== text) node.textContent = text;
};

function controls(): void {
  const locked =
    state === "playing" || state === "paused" || state === "starting";
  [
    modeSelect,
    tempoSelect,
    difficultySelect,
    element<HTMLInputElement>("song-file"),
    element<HTMLButtonElement>("reset-song"),
  ].forEach((control) => {
    control.disabled = locked;
  });
  document.querySelectorAll<HTMLButtonElement>(".voice").forEach((button) => {
    button.disabled = locked;
  });
  startButton.disabled = locked;
  element<HTMLButtonElement>("reference").disabled = locked;
  pauseButton.disabled =
    transportBusy || (state !== "playing" && state !== "paused");
  stopButton.disabled = !locked;
  pauseButton.textContent = state === "paused" ? "▶ Resume" : "Ⅱ Pause";
  setText(
    "stage-status",
    state === "playing"
      ? `${modeSelect.value.toUpperCase()} REHEARSAL`
      : state === "paused"
        ? "REHEARSAL PAUSED"
        : state === "starting"
          ? "CONNECTING YOUR MICROPHONE"
          : state === "complete"
            ? "REHEARSAL COMPLETE"
            : "READY WHEN YOU ARE",
  );
}

function clearInput(): void {
  currentPitch = shownPitch = null;
  confidence = inputLevel = 0;
  heldKeys.clear();
}

async function start(): Promise<void> {
  if (state === "starting" || state === "playing" || state === "paused") return;
  const token = ++session;
  audio.stop();
  clearInput();
  game = null;
  state = "starting";
  element("results").hidden = true;
  controls();
  message(
    modeSelect.value === "microphone"
      ? "Allow microphone access in your browser to join the quartet."
      : "Warming up the quartet…",
  );
  try {
    await audio.open();
    if (token !== session) return;
    if (modeSelect.value === "microphone") await audio.microphone();
    if (token !== session) return;
    game = new Game(
      song,
      part,
      Number(tempoSelect.value),
      Number(difficultySelect.value),
    );
    roundTime = 0;
    audio.begin(part);
    state = "playing";
    lastDetection = 0;
    lastResultTime = -10;
    message(
      modeSelect.value === "demo"
        ? "Demo is playing automatically. Scores are for demonstration only."
        : modeSelect.value === "keyboard"
          ? "Hold A W S E D F T G Y H U J for C through B. Arrows step through notes."
          : "Microphone connected. Sing steadily and follow the rings. Headphones recommended.",
    );
    controls();
  } catch (error) {
    if (token !== session) return;
    audio.stop();
    state = "idle";
    controls();
    const name = error instanceof Error ? error.name : "";
    message(
      name === "NotAllowedError"
        ? "Microphone permission was denied. Allow it in your browser’s site settings and retry, or choose Keyboard or Demo."
        : name === "NotFoundError"
          ? "No microphone found. Connect one and retry, or choose Keyboard or Demo."
          : name === "NotReadableError"
            ? "The microphone is unavailable or in use. Close other audio apps and retry, or choose Keyboard or Demo."
            : error instanceof Error
              ? error.message
              : "Audio could not start. Please try again.",
    );
  }
}

function stop(): void {
  session++;
  transportBusy = false;
  audio.stop();
  state = "idle";
  clearInput();
  game = null;
  roundTime = 0;
  element("results").hidden = true;
  controls();
  setText("feedback", "Your next note is waiting.");
  message("Rehearsal stopped. Microphone released. Ready for another chorus.");
}

async function togglePause(): Promise<void> {
  if (transportBusy || (state !== "playing" && state !== "paused")) return;
  transportBusy = true;
  const wasPlaying = state === "playing";
  const token = session;
  state = "paused";
  clearInput();
  controls();
  try {
    if (wasPlaying) await audio.pause();
    else {
      await audio.resume();
      if (token === session) state = "playing";
    }
  } catch {
    if (token === session)
      message(
        "Audio could not resume. Press Stop and start another rehearsal.",
      );
  } finally {
    if (token === session) {
      transportBusy = false;
      controls();
    }
  }
}

function finish(): void {
  if (!game) return;
  state = "complete";
  audio.stop();
  clearInput();
  if (modeSelect.value !== "demo" && game.score > best) {
    best = game.score;
    try {
      localStorage.setItem("zbq-best", String(best));
    } catch {
      /* Optional persistence. */
    }
    setText("best", String(best).padStart(4, "0"));
  }
  setText(
    "result-copy",
    `${modeSelect.value === "demo" ? "Demo · " : ""}${game.score.toLocaleString()} points · ${game.hits}/${game.targets.length} notes · ${game.accuracy}% accuracy · best streak ${game.bestCombo}.`,
  );
  element("results").hidden = false;
  element("results-title").focus();
  message(
    "Chorus complete. Microphone released. Choose another part or sing again.",
  );
  controls();
}

startButton.addEventListener("click", () => void start());
element("again").addEventListener("click", () => void start());
element("dismiss").addEventListener("click", () => {
  stop();
  startButton.focus();
});
pauseButton.addEventListener("click", () => void togglePause());
stopButton.addEventListener("click", stop);
element("reference").addEventListener("click", () => {
  void audio
    .reference(song.chords[0]!.notes[part])
    .catch((error) =>
      message(error instanceof Error ? error.message : "Audio unavailable."),
    );
});
modeSelect.addEventListener("change", () => {
  startButton.innerHTML =
    modeSelect.value === "demo"
      ? "Listen to the demo <span>↗</span>"
      : modeSelect.value === "keyboard"
        ? "Start playing <span>↗</span>"
        : "Start singing <span>↗</span>";
});
const mix = () => {
  audio.setMix(Number(volume.value) / 100, guide.checked);
  element("volume-label").textContent = `${volume.value}%`;
};
volume.addEventListener("input", mix);
guide.addEventListener("change", mix);
document.querySelectorAll<HTMLButtonElement>(".voice").forEach((button) =>
  button.addEventListener("click", () => {
    part = Number(button.dataset.part) as Part;
    document
      .querySelectorAll<HTMLButtonElement>(".voice")
      .forEach((voice, i) => {
        voice.classList.toggle("selected", i === part);
        voice.setAttribute("aria-pressed", String(i === part));
        voice.querySelector(".voice-choice")!.textContent =
          i === part ? "YOU" : "+";
      });
  }),
);

function loadSong(next: Song, tempo: number): void {
  song = next;
  if (
    ![...tempoSelect.options].some((option) => Number(option.value) === tempo)
  )
    tempoSelect.add(new Option(`${tempo} BPM`, String(tempo)));
  tempoSelect.value = String(tempo);
  element("song-title").textContent =
    `${song.title.toUpperCase()} · ${song.beats} BEATS`;
  game = null;
  message(`Loaded “${song.title}”. Choose a part and start your rehearsal.`);
}
element<HTMLInputElement>("song-file").addEventListener(
  "change",
  async (event) => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 262144) {
      message("Please choose a song text file smaller than 256 KB.");
      input.value = "";
      return;
    }
    try {
      const { song: imported, tempo } = parseSong(await file.text());
      if (state === "idle" || state === "complete") {
        loadSong(imported, tempo);
        element("results").hidden = true;
        state = "idle";
        controls();
      }
    } catch (error) {
      message(
        error instanceof Error ? error.message : "The song could not be read.",
      );
    }
    input.value = "";
  },
);
element("reset-song").addEventListener("click", () => {
  loadSong(MIDNIGHT, 80);
  element("results").hidden = true;
  state = "idle";
  controls();
});

const keys = ["a", "w", "s", "e", "d", "f", "t", "g", "y", "h", "u", "j"];
window.addEventListener("keydown", (event) => {
  if (state === "complete" && !element("results").hidden) {
    if (event.key === "Escape") {
      stop();
      startButton.focus();
    }
    if (event.key === "Tab") {
      const again = element("again");
      const dismiss = element("dismiss");
      if (
        event.shiftKey &&
        (document.activeElement === again ||
          document.activeElement === element("results-title"))
      ) {
        event.preventDefault();
        dismiss.focus();
      } else if (!event.shiftKey && document.activeElement === dismiss) {
        event.preventDefault();
        again.focus();
      }
    }
    return;
  }
  if (
    state !== "playing" ||
    modeSelect.value !== "keyboard" ||
    /^(INPUT|SELECT|TEXTAREA)$/.test((event.target as HTMLElement).tagName)
  )
    return;
  const key = event.key.toLowerCase();
  if (keys.includes(key)) {
    keyboardPitch = 60 + keys.indexOf(key);
    heldKeys.set(key, keyboardPitch);
    event.preventDefault();
  }
  if (key === "arrowleft" || key === "arrowright") {
    if (!event.repeat)
      keyboardPitch =
        60 + mod(keyboardPitch - 60 + (key === "arrowleft" ? -1 : 1));
    heldKeys.set(key, keyboardPitch);
    event.preventDefault();
  }
});
window.addEventListener("keyup", (event) => {
  heldKeys.delete(event.key.toLowerCase());
});
window.addEventListener("blur", () => {
  heldKeys.clear();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state === "playing") void togglePause();
});
window.addEventListener("pagehide", () => {
  session++;
  audio.stop();
});

function resize(): void {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
new ResizeObserver(resize).observe(canvas);
function draw(now: number): void {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2,
    cy = h / 2,
    radius = Math.min(w * 0.36, h * 0.35);
  const point = (pitch: number, r: number): [number, number] => {
    const angle = (pitch / 12) * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };
  const circle = (r: number, color: string, width = 1) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  };
  for (let i = 1; i <= 4; i++) circle((radius * i) / 4, "#ffffff09");
  const next = game?.next(roundTime);
  for (let i = 0; i < 12; i++) {
    const [x, y] = point(i, radius);
    ctx.beginPath();
    ctx.moveTo(...point(i + 0.5, radius * 0.23));
    ctx.lineTo(...point(i + 0.5, radius));
    ctx.strokeStyle = "#ffffff0b";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, i % 2 ? 2 : 3, 0, Math.PI * 2);
    ctx.fillStyle = "#748174";
    ctx.fill();
    const [tx, ty] = point(i, radius + 24);
    ctx.font = `500 ${w < 420 ? 11 : 13}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = next && mod(next.midi) === i ? colors[part]! : "#889384";
    ctx.fillText(noteName(60 + i), tx, ty);
  }
  circle(
    radius,
    now / 1000 - lastResultTime < 0.35 ? colors[part]! : "#68745d",
    1.5,
  );
  if (game && (state === "playing" || state === "paused")) {
    for (const target of game.targets) {
      const remaining = target.at - roundTime;
      if (remaining > APPROACH || remaining < -0.2) continue;
      const progress = Math.max(0, Math.min(1, 1 - remaining / APPROACH));
      const r = radius * (0.14 + 0.86 * progress ** 1.6);
      circle(
        r,
        `${colors[part]}${Math.round(45 + progress * 100)
          .toString(16)
          .padStart(2, "0")}`,
        1,
      );
      const [x, y] = point(mod(target.midi), r);
      ctx.beginPath();
      ctx.arc(x, y, 5 + progress * 3, 0, Math.PI * 2);
      ctx.fillStyle = colors[part]!;
      ctx.fill();
      const [lx, ly] = point(mod(target.midi), r - 18);
      ctx.font = "11px monospace";
      ctx.fillText(noteName(target.midi), lx, ly);
    }
  } else if (state === "idle") {
    for (let i = 0; i < 3; i++)
      circle(radius * (0.25 + ((now / 18000 + i / 3) % 0.75)), "#b9d47b10");
  }
  if (shownPitch !== null) {
    const angle = (mod(shownPitch) / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(radius - 5, 0);
    ctx.lineTo(radius + 15, -9);
    ctx.lineTo(radius + 15, 9);
    ctx.closePath();
    ctx.fillStyle = colors[part]!;
    ctx.shadowColor = colors[part]!;
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#151d17";
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#929d88";
  ctx.font = "10px monospace";
  const countdown = state === "playing" && roundTime < APPROACH;
  ctx.fillText(
    state === "paused"
      ? "TAKE A BREATH"
      : countdown
        ? "GET READY"
        : next
          ? "SING"
          : "YOUR NOTE",
    cx,
    cy - 24,
  );
  ctx.font = `italic ${Math.max(30, radius * 0.28)}px Georgia`;
  ctx.fillStyle = "#edeedb";
  ctx.fillText(
    state === "paused"
      ? "Ⅱ"
      : countdown
        ? String(Math.ceil(APPROACH - Math.max(0, roundTime)))
        : next
          ? noteName(next.midi)
          : "♮",
    cx,
    cy + 8,
  );
  ctx.font = "12px Georgia";
  ctx.fillStyle = colors[part]!;
  ctx.fillText(
    next && !countdown
      ? next.chord.lyric.slice(0, 24)
      : PARTS[part].toUpperCase(),
    cx,
    cy + 40,
  );
}

function frame(now: number): void {
  if (state === "playing" && game) {
    if (audio.context && audio.context.state !== "running") {
      state = "paused";
      clearInput();
      controls();
      message("Audio was interrupted. Press Resume to continue.");
    } else if (audio.microphoneEnded) {
      stop();
      message(
        "Your microphone was disconnected. Reconnect it and start again, or choose Keyboard.",
      );
    } else {
      roundTime = Math.max(0, audio.time);
      audio.schedule(game);
      if (modeSelect.value === "demo") {
        currentPitch = game.next(roundTime)?.midi ?? null;
        confidence = 1;
        inputLevel = 0.35;
      } else if (modeSelect.value === "keyboard") {
        currentPitch = [...heldKeys.values()].at(-1) ?? null;
        confidence = currentPitch === null ? 0 : 1;
        inputLevel = currentPitch === null ? 0 : 0.4;
      } else if (now - lastDetection >= 45) {
        lastDetection = now;
        const pitch = audio.read();
        currentPitch =
          pitch && pitch.confidence >= 0.85 ? hzToMidi(pitch.frequency) : null;
        confidence = pitch?.confidence ?? 0;
        inputLevel = pitch?.level ?? 0;
      }
      if (currentPitch === null) shownPitch = null;
      else if (shownPitch === null) shownPitch = currentPitch;
      else shownPitch += (mod(currentPitch - shownPitch + 6) - 6) * 0.35;
      const results = game.update(roundTime, currentPitch);
      if (results.length) {
        lastResultTime = now / 1000;
        setText("feedback", game.feedback);
      }
      if (roundTime >= game.duration + 0.25) finish();
    }
  }
  setText("score", String(game?.score ?? 0).padStart(4, "0"));
  setText("combo", `${game?.combo ?? 0}×`);
  setText("accuracy", game?.judged ? `${game.accuracy}%` : "—");
  setText("pitch", currentPitch === null ? "—" : noteName(currentPitch));
  setText(
    "frequency",
    currentPitch === null
      ? state === "paused"
        ? "Rehearsal paused"
        : "Waiting for a voice"
      : modeSelect.value === "microphone"
        ? `${Math.round(440 * 2 ** ((currentPitch - 69) / 12))} Hz · ${Math.round((currentPitch - Math.round(currentPitch)) * 100)}¢`
        : modeSelect.value === "demo"
          ? "Automatic demo"
          : "Keyboard input",
  );
  element("level").style.width = `${Math.min(100, inputLevel * 250)}%`;
  if (state === "playing")
    setText(
      "confidence",
      confidence > 0.85
        ? `${Math.round(confidence * 100)}% pitch confidence`
        : "Sing a steady vowel to find your pitch.",
    );
  else
    setText("confidence", "Headphones help keep the quartet out of your mic.");
  const duration = game
    ? game.duration - APPROACH
    : (song.beats * 60) / Number(tempoSelect.value);
  const elapsed = Math.max(0, Math.min(duration, roundTime - APPROACH));
  element<HTMLProgressElement>("progress").value = duration
    ? elapsed / duration
    : 0;
  setText("progress-text", `${timeLabel(elapsed)} / ${timeLabel(duration)}`);
  draw(now);
  requestAnimationFrame(frame);
}
controls();
requestAnimationFrame(frame);
