# Zombie Barbershop Quartet

A working TypeScript / Web Audio remake of the original 2010 Flash experiment. Sing into your microphone, follow expanding note targets around a twelve-note circle, and join a synthesised four-part quartet.

## Run

Requires Node.js 22.12+ (or 24+) and pnpm 12.

```sh
pnpm install
pnpm dev
```

Open the localhost address printed by Vite. Microphone access requires **localhost or HTTPS**. Audio starts after a user gesture. Allow microphone permission and use headphones so accompaniment does not enter the microphone. No microphone audio is recorded, monitored through the speakers, or uploaded.

```sh
pnpm build        # TypeScript check and production bundle in dist/
pnpm preview      # serve the production build locally
pnpm test         # pitch, scoring, timing, arrangement, and parser tests
pnpm exec playwright install chromium
pnpm test:e2e     # browser gameplay and Web Audio integration tests
```

Publish `dist/` to an HTTPS static host to play remotely. No backend, Flash runtime, audio downloads, or original synchronisation server is needed. Google Fonts enhance typography when available; system fonts work without that request.

## GitHub Pages

Play at **https://designerzen.github.io/zombie-barbershop-quartet/**.

The **Test and deploy GitHub Pages** workflow runs the core tests, production build, and browser tests on pushes to `main`. Only successful runs upload `dist/` and deploy it to the `github-pages` environment. Pull requests run validation without publishing. The workflow can also be started manually from Actions on `main`.

The repository's Pages publishing source is **GitHub Actions**. Vite receives the Pages base path from `actions/configure-pages`, so built asset URLs include the repository subdirectory. Local development continues to use `/`. No deployment secret is required; the workflow uses GitHub's scoped token and OpenID Connect.

## Play

1. Choose Lead, Tenor, Baritone, or Bass. **First note** plays your starting pitch.
2. Choose **Microphone**, **Keyboard**, or **Demo**, then start. There is a four-second lead-in.
3. Sing the target note when its coloured marker reaches the outer ring. Any octave counts. The live triangle follows your voice; the centre shows the next note and lyric.
4. Match within ±200 ms and the selected tolerance: relaxed ±75 cents, normal ±50 cents, or strict ±25 cents. Exact matches earn 100 base points, with streak multipliers up to 4×. Accuracy measures notes hit, rather than duration held.

Keyboard: hold `A W S E D F T G Y H U J` for `C C♯ D D♯ E F F♯ G G♯ A A♯ B`. Left/right arrows step through notes. Releasing a key stops its input. Demo plays automatically and never saves a personal best. Personal best is stored locally for microphone and keyboard rounds combined.

The guide checkbox controls your selected part's playback. Other parts remain as accompaniment. Volume affects synthesis only. Pause freezes the audio clock; switching tabs pauses automatically. Stop, completion, and navigation release microphone tracks and close the audio context. Permission denial, missing/busy/disconnected devices, and audio interruptions have recovery messages.

## Songs

The included **We come alive** is an original 32-beat exercise. The original server's song file was absent, so this is a replacement arrangement, not a reconstruction of that missing melody. Backing voices use synthesised triangle tones, not recorded singers.

**Bring back an original song** imports local text in the legacy format:

```text
80
8
0:60,64,55,48:When
2:64,67,60,48:the
4:67,72,64,48:moon
6:60,64,55,48:shines.
```

Line 1 is tempo (40–200 BPM); line 2 is total length (1–2048 beats). Events contain `beat:lead,tenor,baritone,bass:lyric`. Beats must be unique and within the song. Pitches are MIDI integers from 24–96. One pitch is shared by all parts; missing later parts fall back to the lead. Events are sorted and sustained until the next event or song end. Limits: 256 KB and 4096 events. Songs play as a finite chorus and can be replayed without loop-boundary event loss.

## Implementation and validation

- `app/main.ts`: interface, lifecycle, input, and canvas renderer.
- `app/audio.ts`: Web Audio graph, microphone lifecycle, synthesis scheduling, and pause/resume.
- `app/pitch.ts`: YIN pitch estimation, confidence gating, and silence rejection at the actual sample rate.
- `app/game.ts`: timing, symmetric circular pitch matching, scoring, and results.
- `app/music.ts`: arrangement, note conversions, and legacy song parsing.
- `tests/`: numerical/audio tests and headless Chromium integration tests.

Synthesis and gameplay use `AudioContext.currentTime`, avoiding the missing remote clock. An analyser reads microphone samples without routing them to the output. Pitch analysis runs roughly 22 times per second; rendering follows animation frames. No deprecated ScriptProcessorNode is used.

Tests cover harmonic-rich signals at 44.1/48/96 kHz, silence/noise rejection, pitch/timing boundaries, all four parts, permission rejection, pending permission cancellation, generated microphone input through a real Web Audio graph, track cleanup, demo completion, keyboard scoring, and pause/resume. Desktop and mobile layouts were visually inspected. Physical microphone performance and non-Chromium browsers still need real-device acceptance testing; hardware latency varies.

## Original archive

[`archive/flash-original`](https://github.com/designerzen/zombie-barbershop-quartet/tree/archive/flash-original) preserves the reviewed Flash baseline. Its source, bundled GreenSock files, settings, HTML wrappers, and existing SWFs also remain unchanged on `main` in their original paths (`src/`, `ext/`, `bin/`, `deploy/`, etc.). They are excluded from the modern build. Historical binaries have not been rebuilt or validated.

[REVIEW.md](REVIEW.md) records the original issues. The modern game fixes startup ownership, device cleanup, network dependencies, arbitrary note selection, asymmetric hit detection, scoring, and build reproducibility. Incomplete experimental Flash components remain for reference. Third-party notices and terms remain intact; no project-wide license is inferred.
