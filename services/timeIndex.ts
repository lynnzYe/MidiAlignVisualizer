import type { MidiNote } from "../types";

// The first element whose key is >= target (or > target for an upper bound).
export function timeBound<T>(
  items: readonly T[], target: number, key: (item: T) => number, upper = false,
): number {
  let lo = 0, hi = items.length;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const value = key(items[mid]);
    if (value < target || (upper && value === target)) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

// MIDI notes are ordered by onset. Prefix maximum end times retain long notes
// that started before the viewport (including sustained overlapping notes).
export function createNoteTimeIndex(notes: readonly MidiNote[]) {
  const ordered = [...notes].sort((a, b) => a.start - b.start);
  const ends = new Float64Array(ordered.length);
  let maxEnd = -Infinity;
  ordered.forEach((note, i) => {
    maxEnd = Math.max(maxEnd, note.start + note.duration);
    ends[i] = maxEnd;
  });
  const range = (from: number, to: number) => {
    let lo = 0, hi = ends.length;
    while (lo < hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      if (ends[mid] < from) lo = mid + 1;
      else hi = mid;
    }
    const end = timeBound(ordered, to, (note) => note.start, true);
    return ordered.slice(lo, end).filter((note) => note.start + note.duration >= from);
  };
  return { range };
}
