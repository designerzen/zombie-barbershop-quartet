# Zombie Barbershop Quartet

A browser port of the 2010 HackDay Flash game by Alastair Dant and zen. Rings fly out of a pixelated tunnel. When a ring reaches the green circle, sing the note its coloured chevron marks. The white pointer follows your voice around the circle of twelve notes.

The song loops forever against the clock. The original synchronised every player to a server's clock, so everyone sang the same bar at the same moment. This port uses each computer's own clock, which keeps players together as long as those clocks are accurate.

## Play

```sh
pnpm install
pnpm dev
```

Allow the microphone, then click once so the browser starts audio. Any octave counts. With no microphone, hold A W S E D F T G Y H U J for C to B, or use the left and right arrows to move the pointer one note at a time. Microphone input is analysed in the browser and is not played back, recorded or uploaded.

As each song ring lands, a soft four-voice chord plays, so you can hear the harmony your note belongs to. The microphone uses the browser's echo cancellation so those chords aren't scored as your voice; headphones work best.

### Points

These come from the earlier TypeScript remake:

- A note counts if your pitch comes within half a semitone at any time from 200 ms before its ring lands to 200 ms after.
- A hit scores 100 points when dead on and 50 at the edge.
- Consecutive hits raise a multiplier one step every four hits, up to ×4. A miss resets it.
- Your best score is saved in this browser.

The readout in the top-left shows the score, the multiplier for the next hit, and your best.

Live: https://designerzen.github.io/zombie-barbershop-quartet/

## The song

The original loaded `http://murderdeathkitty.net/output/zombie/song.txt`. That file was not in this repository, and no copy has been found. `public/song.txt` is a stand-in four-part song, "When the moon climbs high, we come alive", in the original format:

```text
80                    tempo (BPM)
32                    length (beats)
0:60,64,55,48:When    beat:lead,tenor,baritone,bass (MIDI):lyric
```

Replace that file to sing something else. If the original turns up, drop it in as is.

## What changed from the Flash version

The port keeps the original's look and behaviour and fixes the bugs listed in [REVIEW.md](REVIEW.md):

- Every song event now spawns its ring. The original kept only the first event in each frame, and its random note index was a fraction, so it picked no note.
- A ring's chevron now marks the song's note. The original drew a random note instead.
- An exactly sung note now counts as a match. The original rejected it, and its tolerance was lopsided. A match is now within half a semitone either side.
- Notes no longer drop out at the loop point.
- The pointer and the chevrons now use the same angles. The original placed a sung note three semitones away from its marker.
- The pointer's glow on a match is switched on. The original left that code commented out. The original's `MATCH` readout was never added to the screen; it now shows in the top-left with the lyric.
- The song file loads from this site, and the clock comes from the computer instead of the sync server.
- Pitch detection uses YIN on Web Audio. The original's smoothing is ported unchanged.

## Development

```sh
pnpm test       # pitch detection, smoothing, matching, scoring, song parsing and looping
pnpm test:e2e   # renders in headless Chromium
pnpm build      # type check and production bundle in dist/
```

`app/main.ts` is the port of `Zombies.as`. `app/tunnel.ts` holds its geometry and colours, `app/song.ts` ports `Song.as`, and `app/pitch.ts` and `app/audio.ts` replace `ProcessMicroPhone.as`. Pushes to `main` that pass these checks deploy to GitHub Pages.

The Flash source is unchanged in `src/`, `ext/`, `bin/` and `deploy/`, and on the [`archive/flash-original`](https://github.com/designerzen/zombie-barbershop-quartet/tree/archive/flash-original) branch.
