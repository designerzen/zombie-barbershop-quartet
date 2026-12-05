# Original Flash project review

Static review of the local project before its initial GitHub commit. Source and existing binaries are preserved unchanged. Findings below are observed in source; no compiler or Flash runtime verification was possible because `mxmlc` and Ant are unavailable on PATH. Bundled third-party libraries were inventoried, not exhaustively audited.

## Findings

1. **High: microphone startup can dereference null, and stopping does not reliably release capture.** `src/controller/MicroPhone.as:84-85` attaches a listener after `setMicrophone()` even when device lookup failed. Recording state is only enabled by `onStartingRecording()`, whose invocation in the activity handler is commented out. Consequently `stopRecording()` can return immediately; its sample-data listener removal is also commented out (`:100-113`). A rewrite needs explicit permission/device failure states and reliable capture cleanup.

2. **High: network failures prevent startup from completing.** `src/model/sync/SyncRequest.as:31` and `src/model/sync/Song.as:36` register only completion handlers. Neither has I/O/security error handling or a timeout. `src/Zombies.as:75-88` requires successful synchronisation and song loading before starting the game. The server implementation and song file are absent locally. Provide local song data and failure handling in the replacement.

3. **High: generated targets do not follow the song's notes.** `src/Zombies.as:332-334` takes only the first event in a frame and indexes its notes with an unfloored random floating-point value, which generally yields `undefined`. Separately, `spawnCircle()` ignores its `note` argument and `addNoteIndicatorTo()` chooses a new random pitch (`:208-236`). Events sharing a frame are lost, and displayed targets are unrelated to the selected song note. Process every due event and pass an explicit pitch through rendering.

4. **High: exact pitch matches fail the hit test.** In `src/Zombies.as:271-275`, a zero note difference produces `closeness = 0.5`, but success requires `closeness < 0.5`. The accepted interval is also asymmetric around the target. Define a symmetric circular pitch tolerance, including octave wrap, for the replacement.

5. **Medium: startup can run twice with the Main entry point.** `src/Main.as:16-32` calls `super.start()` from its initialisation, while `src/Zombies.as:68-69` independently starts immediately or subscribes to `ADDED_TO_STAGE`. Neither `start()` nor `startGame()` guards against repeat invocation. Multiple sync chains can create duplicate timers, canvases, and microphone processors. Use one startup owner and an explicit lifecycle.

6. **Medium: song-loop boundaries lose events.** `src/model/sync/Song.as:75` accepts events only between increasing bounds, while `systemTimeToSongTime()` wraps with modulo (`:82-85`). When a frame crosses the end of the loop, the next time becomes smaller and the query returns no events. Zero or invalid parsed song length also makes timing invalid. Validate song metadata and split wrapped intervals.

7. **Medium: scoring helpers contain compile errors and an uninitialised player.** `src/model/ScoreBoard.as:38` declares `subtract n`, and the setters in `src/model/ScoreBoard.as:15` and `src/model/Player.as:14` return non-void types. `ScoreBoard`'s constructor also never assigns its `player` argument to `user`, so score operations would dereference null. These helpers are not referenced by the main game, so this finding does not establish that the active entry point fails compilation.

8. **Medium: build configurations are incomplete and inconsistent.** `build.xml:13-17` refers to absent sibling sources and omits bundled `ext` sources; its compiler invocation lacks `failonerror="true"`, allowing an unsuccessful compiler process to be followed by deployment of an older SWF. The Makefile, Ant project, and IDE use different entry points and output settings. SDK paths and launch/deployment commands depend on the original macOS/Eclipse environment. Existing SWFs are historical artifacts, not evidence of a passing current build.

9. **Low: loading animation remains active after game startup.** `src/Main.as:33-36` comments out loader cleanup. `src/view/LoaderView.as:20-37` continues per-frame noise generation, nested pixel reads, and trace output. Dispose/remove the loader when startup completes.

## Additional archive notes

- The conflicted `Zombies` source copy is retained as found; it is not a second supported entry point.
- Experimental components are incomplete: `src/view/components/tree/TrackerTree.as` imports an absent `bitmap.BitmapCanvas`, accesses `buffer`, and leaves `branches`/`twigs` uninitialised. Do not assume all source files compile together.
- Historical GreenSock and SWFObject code retains its existing notices. No new project-wide license has been inferred or added.
- A targeted scan for common credential markers found no obvious embedded credentials in project text files. This is not a full secrets audit or a binary audit.

## Verification performed

- Inspected Git state, remote references, build configurations, application startup, microphone/pitch processing, note generation/matching, song synchronisation, scoring, and rendering helpers.
- Confirmed the GitHub remote initially advertised no refs.
- Inventoried original files and existing SWF/HTML artifacts.
- Checked build-tool availability; no compile or runtime tests were run.
- Git commit, push, archive-reference equality, and final clean-`main` checks are performed as the archive is created.
