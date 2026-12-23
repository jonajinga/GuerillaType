/* The stations (plans/music-and-radio.md, section 3): each a list of
   pieces in a running order that keeps to the clock, so that everyone
   who tunes in hears the same moment of the same piece. No server takes
   part. The seconds since EPOCH, divided by the length of the whole
   list, give the round now playing and the place in it; the round's
   number and the station's name shuffle the list. Every browser works
   out the same answer.

   A change to a list is a change to what is on now, so give a changed
   station a new entry in `lists` whose `from` is at least two days
   ahead, at the end of a round of the entry before it, and never edit
   one that has begun (check-background-sound, U, holds both): a page opened before the change then agrees with one opened
   after it. The first entry's `from` is EPOCH.

   Plain data and arithmetic, safe to import at build time. */
export const EPOCH = Date.UTC(2026, 0, 1) / 1000;

export const STATIONS = [
  { id: "st-lofi", name: "Lo-fi", lists: [{ from: EPOCH, pieces: ["m-washed-up", "m-calm-currents", "m-peaceful-drift", "m-tokyo-sunset", "m-into-the-mist", "m-down-time", "m-yet-again", "m-still-life", "m-infinite-echoes", "m-reminders", "m-ease-into-night"] }] },
  { id: "st-quiet-piano", name: "Quiet piano", lists: [{ from: EPOCH, pieces: ["m-goldberg-aria", "m-goldberg-13", "m-nocturne-9-2", "m-nocturne-15-2", "m-calm-piano"] }] },
];

/* A number from words (FNV-1a), and an even stream of numbers from it
   (mulberry32's mixing, written out here). */
function seedOf(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
}
function stream(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* The pieces of round `n`, shuffled. A round never opens with the piece
   the round before it closed with. */
function shuffleOf(id, pieces, n) {
  const r = stream(seedOf(`${id}:${n}`)), a = pieces.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function roundOf(id, pieces, n) {
  const a = shuffleOf(id, pieces, n);
  if (a.length > 2 && a[0] === lastOf(id, pieces, n - 1)) [a[0], a[1]] = [a[1], a[0]];
  return a;
}
/* The swap above never touches a round's last piece. */
const lastOf = (id, pieces, n) => shuffleOf(id, pieces, n)[pieces.length - 1];

/* What is on at `now` (seconds since 1970): the piece, the second it has
   reached, and the ones to come. `rows` gives a piece by its id, with
   its length in `seconds`. */
export function onAir(station, now, rows, ahead = 4) {
  const list = station.lists.filter((l) => l.from <= now).pop() || station.lists[0];
  const pieces = list.pieces.map(rows).filter(Boolean);
  if (!pieces.length) return null;
  const whole = pieces.reduce((s, p) => s + p.seconds, 0);
  const since = Math.max(0, now - list.from);
  let n = Math.floor(since / whole), at = since - n * whole, i = 0;
  let order = roundOf(station.id, pieces, n);
  while (i < order.length - 1 && at >= order[i].seconds) { at -= order[i].seconds; i++; }
  const piece = order[i], next = [];
  while (next.length < ahead) {
    if (++i >= order.length) { n++; i = 0; order = roundOf(station.id, pieces, n); }
    next.push(order[i]);
  }
  return { piece, at: Math.min(at, piece.seconds), left: Math.max(0, piece.seconds - at), next };
}
