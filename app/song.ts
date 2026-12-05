// Port of model/sync/Song.as and SongEvent.as.

export interface SongEvent {
  position: number;
  notes: number[];
  lyric: string;
}

export interface Song {
  tempo: number;
  length: number;
  events: SongEvent[];
}

/**
 * Parses the original song.txt format:
 * line 1 tempo, line 2 length in beats, then `beat:note,note,...:lyric`.
 * Unlike the original, invalid metadata throws instead of producing NaN timing.
 */
export function parseSong(text: string): Song {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const tempo = Number(lines[0]);
  const length = Number(lines[1]);
  if (!(tempo > 0) || !(length > 0)) {
    throw new Error("song.txt needs a positive tempo and length");
  }
  const events = lines.slice(2).map((line) => {
    const [position, notes, ...lyric] = line.split(":");
    const event: SongEvent = {
      position: Number(position),
      notes: (notes ?? "").split(",").map(Number),
      lyric: lyric.join(":"),
    };
    if (
      !position?.trim() ||
      !Number.isFinite(event.position) ||
      event.position < 0 ||
      event.position >= length ||
      !notes?.trim() ||
      event.notes.some((note) => !Number.isFinite(note))
    ) {
      throw new Error(`song.txt has an invalid event: ${line}`);
    }
    return event;
  });
  return { tempo, length, events };
}

/** systemTimeToSongTime: the song loops forever against the clock. */
export function songTime(song: Song, seconds: number): number {
  const beats = (seconds * song.tempo) / 60;
  return ((beats % song.length) + song.length) % song.length;
}

/**
 * getEvents: events with lastTime <= position < nextTime.
 * Handles the interval that wraps past the end of the loop, which the original lost.
 */
export function getEvents(
  song: Song,
  lastTime: number,
  nextTime: number,
): SongEvent[] {
  const inRange = (from: number, to: number) =>
    song.events.filter((e) => e.position >= from && e.position < to);
  return nextTime >= lastTime
    ? inRange(lastTime, nextTime)
    : [...inRange(lastTime, song.length), ...inRange(0, nextTime)];
}

/** Seconds until the next event, wrapping round the loop; used to hold the chord. */
export function eventSeconds(song: Song, event: SongEvent): number {
  let beats = song.length;
  for (const other of song.events) {
    const gap = (other.position - event.position + song.length) % song.length;
    if (gap > 0 && gap < beats) beats = gap;
  }
  return (beats * 60) / song.tempo;
}
