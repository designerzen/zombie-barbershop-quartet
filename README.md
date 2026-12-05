# Zombie Barbershop Quartet

Historical ActionScript 3 / Flash prototype of a microphone-controlled musical game. It estimates sung pitch, rotates a pointer around a twelve-note circle, and draws expanding note targets against a server-synchronised song timeline.

## Archive and future work

`archive/flash-original` preserves the reviewed original project. `main` starts from the same snapshot and is reserved for the modern equivalent in step 2. No modern implementation has been started.

The original source, conflict copy, bundled libraries, IDE configuration, generated compiler configuration, HTML wrappers, and existing SWF files are intentionally retained for historical reference. Existing binaries have not been rebuilt or verified against the source. Application behavior has not been changed during archiving.

## Project map

- `src/Main.as`: IDE/Makefile entry point and loading view.
- `src/Zombies.as`: game startup, timing, targets, rendering, and pitch pointer.
- `src/controller/`: microphone input and autocorrelation pitch detection.
- `src/model/sync/`: clock synchronisation and song parsing/timing.
- `src/view/` and `src/widgets/`: bitmap canvas, circles, pointer, and experimental visual components.
- `ext/com/greensock/`: bundled historical GreenSock sources; retain their original notices and terms.
- `bin/` and `deploy/`: existing Flash builds and embedding pages.
- `Zombie-barbershop.as3proj`, `build.xml`, and `Makefile`: historical build configurations.

## Build status

There is no automated test suite. The review environment has no `mxmlc` or Ant executable on PATH, so compilation and Flash runtime behavior have not been validated.

The build configurations differ: the IDE and Makefile target `Main.as`, while Ant targets `Zombies.as`. The Makefile hardcodes macOS SDK paths and copies deployment files into `~/Sites/zombie`; Ant references an Eclipse-provided SDK, sibling `logging`/`shared` folders, and macOS `open`. Ant also omits `ext` from its source paths despite GreenSock imports. These configurations require reconciliation before attempting a reproducible rebuild.

Startup references remote `sync.php`, `crossdomain.xml`, and `song.txt` resources under the hardcoded `http://murderdeathkitty.net/output/zombie/` URL. Their implementation and song data are absent from this checkout. Endpoint availability was not tested.

See [REVIEW.md](REVIEW.md) for findings to carry into the modern implementation.
