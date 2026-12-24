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

   A station's name is in engine/bg-catalog.js.

   Plain data and arithmetic, safe to import at build time. */
export const EPOCH = Date.UTC(2026, 0, 1) / 1000;

const LOFI = ["m-washed-up", "m-calm-currents", "m-peaceful-drift", "m-tokyo-sunset", "m-into-the-mist", "m-down-time", "m-yet-again", "m-still-life", "m-infinite-echoes", "m-reminders", "m-ease-into-night"];
const QUIET = ["m-goldberg-aria", "m-goldberg-13", "m-nocturne-9-2", "m-nocturne-15-2", "m-calm-piano"];

export const STATIONS = [
  { id: "st-lofi", lists: [
    { from: EPOCH, pieces: LOFI },
    /* December 27, 2026, 06:13 UTC: the pieces on the data host join. */
    { from: 1798352011.382, pieces: [...LOFI,
      "h-fractured", "h-canon-event", "h-when-time-called-me-darling", "h-birds", "h-tranquil-mindscape", "h-ghost-town",
      "h-moon-unit", "h-doodles", "h-warm-fuzz", "h-nine-to-death", "h-walking-away", "h-when-i-was-human",
      "h-before-everything", "h-one-good-day", "h-color-of-a-soul", "h-break-from-reality", "h-saturation", "h-ocean-breeze",
      "h-on-the-other-side-of-bad", "h-wave-maker", "h-complicated-feelings", "h-orbs-in-a-photo", "h-projector-screen", "h-wetlands",
      "h-dreamshifter", "h-tetrapod", "h-orchid", "h-dreamy-reverie", "h-summer-break", "h-the-best-of-times",
      "h-never-sleeping", "h-everything-you-ever-dreamed", "h-pretty-little-lies", "h-small-towns-smaller-lives", "h-mundane", "h-glad-to-be-stuck-inside",
      "h-vintage", "h-morning-coffee", "h-a-little-shade", "h-all-the-way-sad", "h-ghosts", "h-shut-up-or-shut-in",
      "h-whatever", "h-yesterday", "h-letting-go-of-the-past", "h-cellar-door", "h-you-loved-me-once", "h-happy-but-a-little-off",
      "h-busted-jazz", "h-autumn", "h-clouds", "h-new-shoes", "h-foggy-headed", "h-ramen",
      "h-static", "h-creature-comforts", "h-plants", "h-seasons-change", "h-cold-salt-water", "h-currents-we-used-to-know",
      "h-i-don-t-understand-a-thing", "h-roof-tops", "h-summer-felt-longer-then", "h-the-last-long-day", "h-august-never-lasts", "h-faded-in-the-sunlight",
      "h-kids", "h-spring-at-last", "h-sense-of-purpose", "h-april-showers", "h-poor-but-happy", "h-keeping-cool",
      "h-come-again", "h-so-broke"] },
  ] },
  { id: "st-quiet-piano", lists: [
    { from: EPOCH, pieces: QUIET },
    /* December 29, 2026, 06:19 UTC: the slow Chopin and Schubert join. */
    { from: 1798525187.68, pieces: [...QUIET,
      "c-schubert-568-andante-molto", "c-schubert-664-allegro-moderato", "c-schubert-664-andante", "c-schubert-845-andante-poco-mosso", "c-nocturne-op-9-no-1", "c-nocturne-op-9-no-2",
      "c-nocturne-op-9-no-3", "c-nocturne-op-48-no-2", "c-nocturne-op-55-no-1", "c-nocturne-op-55-no-2", "c-nocturne-op-62-no-2", "c-nocturne-op-72-no-1",
      "c-nocturne-b-108", "c-waltz-op-34-no-2", "c-waltz-op-69-no-1-farewell", "c-waltz-op-69-no-2", "c-waltz-op-70-no-2", "c-waltz-b-150",
      "c-prelude-op-28-no-9", "c-prelude-op-28-no-13", "c-mazurka-op-17-no-3", "c-mazurka-op-24-no-4", "c-mazurka-op-56-no-3", "c-mazurka-op-59-no-1",
      "c-wiosna-spring", "c-canon"] },
  ] },
  { id: "st-lively-piano", lists: [{ from: EPOCH, pieces: [
    "c-schubert-568-allegro-moderato", "c-schubert-568-menuetto", "c-schubert-568-allegro-moderato-2", "c-schubert-850-allegro-vivace", "c-schubert-850-rondo", "c-schubert-958-allegro",
    "c-schubert-958-menuetto", "c-schubert-959-scherzo", "c-grande-valse-brillante-op-18", "c-waltz-op-64-no-1-minute", "c-waltz-op-64-no-2", "c-waltz-op-64-no-3",
    "c-waltz-op-70-no-1", "c-waltz-op-70-no-3", "c-waltz-b-56", "c-waltz-b-21", "c-waltz-b-46", "c-waltz-b-133",
    "c-prelude-op-28-no-1", "c-prelude-op-28-no-3", "c-prelude-op-28-no-5", "c-prelude-op-28-no-10", "c-prelude-op-28-no-12", "c-prelude-op-28-no-14",
    "c-prelude-op-28-no-16", "c-prelude-op-28-no-18", "c-prelude-op-28-no-22", "c-prelude-op-28-no-23", "c-prelude-op-28-no-24", "c-impromptu-no-1-op-29",
    "c-impromptu-no-3-op-51", "c-mazurka-op-7-no-4", "c-mazurka-op-24-no-2", "c-mazurka-op-24-no-3", "c-mazurka-op-50-no-1", "c-mazurka-op-50-no-2",
    "c-mazurka-op-56-no-1", "c-mazurka-op-56-no-2", "c-mazurka-op-59-no-2", "c-mazurka-op-59-no-3", "c-polonaise-op-53-heroic", "c-polonaise-op-40-no-2",
    "c-polonaise-op-71-no-1", "c-polonaise-op-71-no-2", "c-polonaise-b-1", "c-polonaise-b-5", "c-polonaise-b-6", "c-polonaise-b-13",
    "c-polonaise-b-36", "c-tarantelle-op-43", "c-allegro-de-concert-op-46", "c-fugue-b-144"] }] },
  { id: "st-bach", lists: [{ from: EPOCH, pieces: [
    "c-musopen-goldberg-aria", "c-musopen-goldberg-1", "c-musopen-goldberg-2", "c-musopen-goldberg-3-canon-on-the-unison", "c-musopen-goldberg-4", "c-musopen-goldberg-5",
    "c-musopen-goldberg-6-canon-on-the-second", "c-musopen-goldberg-8", "c-musopen-goldberg-9-canon-on-the-third", "c-musopen-goldberg-10-fughetta", "c-musopen-goldberg-11", "c-musopen-goldberg-12-canon-on-the-fourth",
    "c-musopen-goldberg-13", "c-musopen-goldberg-14", "c-musopen-goldberg-16-overture", "c-musopen-goldberg-17", "c-musopen-goldberg-18-canon-on-the-sixth", "c-musopen-goldberg-19",
    "c-musopen-goldberg-20", "c-musopen-goldberg-21-canon-on-the-seventh", "c-musopen-goldberg-22", "c-musopen-goldberg-23", "c-musopen-goldberg-24-canon-on-the-octave", "c-musopen-goldberg-26",
    "c-musopen-goldberg-27-canon-on-the-ninth", "c-musopen-goldberg-28", "c-musopen-goldberg-29", "c-musopen-goldberg-30-quodlibet", "c-goldberg-1", "c-goldberg-2",
    "c-goldberg-3-canon", "c-goldberg-4", "c-goldberg-5", "c-goldberg-6-canon", "c-goldberg-7", "c-goldberg-8",
    "c-goldberg-9-canon", "c-goldberg-10-fughetta", "c-goldberg-11", "c-goldberg-12-canon", "c-goldberg-14", "c-goldberg-15-canon",
    "c-goldberg-17", "c-goldberg-18-canon", "c-goldberg-19", "c-goldberg-20", "c-goldberg-21-canon", "c-goldberg-22",
    "c-goldberg-23", "c-goldberg-24-canon", "c-goldberg-26", "c-goldberg-variations-27", "c-goldberg-29", "c-goldberg-30-quodlibet",
    "c-goldberg-aria-da-capo", "c-wtc1-prelude-no-1", "c-wtc1-fugue-no-1", "c-wtc1-prelude-no-2", "c-wtc1-fugue-no-2", "c-wtc1-prelude-no-3",
    "c-wtc1-fugue-no-3", "c-wtc1-prelude-no-4", "c-wtc1-fugue-no-4", "c-wtc1-prelude-no-5", "c-wtc1-fugue-no-5", "c-wtc1-prelude-no-6",
    "c-wtc1-fugue-no-6", "c-wtc1-prelude-no-7", "c-wtc1-fugue-no-7", "c-wtc1-prelude-no-8", "c-wtc1-fugue-no-8", "c-wtc1-prelude-no-9",
    "c-wtc1-fugue-no-9", "c-wtc1-prelude-no-10", "c-wtc1-fugue-no-10", "c-wtc1-prelude-no-11", "c-wtc1-fugue-no-11", "c-wtc1-prelude-no-12",
    "c-wtc1-fugue-no-12", "c-wtc1-prelude-no-13", "c-wtc1-fugue-no-13", "c-wtc1-prelude-no-14", "c-wtc1-fugue-no-14", "c-wtc1-prelude-no-15",
    "c-wtc1-fugue-no-15", "c-wtc1-prelude-no-16", "c-wtc1-fugue-no-16", "c-wtc1-prelude-no-17", "c-wtc1-fugue-no-17", "c-wtc1-prelude-no-18",
    "c-wtc1-fugue-no-18", "c-wtc1-prelude-no-19", "c-wtc1-fugue-no-19", "c-wtc1-prelude-no-20", "c-wtc1-fugue-no-20", "c-wtc1-prelude-no-21",
    "c-wtc1-fugue-no-21", "c-wtc1-prelude-no-22", "c-wtc1-fugue-no-22", "c-wtc1-prelude-no-23", "c-wtc1-fugue-no-23", "c-wtc1-prelude-no-24",
    "c-wtc1-fugue-no-24", "c-fugue-contrapunctus-1", "c-fugue-contrapunctus-2", "c-fugue-contrapunctus-3", "c-fugue-contrapunctus-4", "c-fugue-contrapunctus-5",
    "c-fugue-contrapunctus-6-a-4-in-french-style", "c-fugue-contrapunctus-7-a-4-per-augmentationem", "c-fugue-contrapunctus-8-a-3", "c-fugue-contrapunctus-9-a-4-alla-duodecima", "c-fugue-contrapunctus-10-a-4-alla-decima", "c-fugue-contrapunctus-11-a-4",
    "c-fugue-contrapunctus-inversus-12-a-4-forma-inversa", "c-fugue-contrapunctus-inversus-a-4-forma-recta", "c-fugue-contrapunctus-inversus-a-3-forma-inversa", "c-fugue-contrapunctus-inversus-a-3-forma-recta", "c-fugue-canon-per-augmentationem-in-contrario-motu", "c-fugue-canon-alla-ottava",
    "c-fugue-canon-alla-decima-in-contrapunto-alla-terza", "c-fugue-canon-alla-duodecima-in-contrapunto-alla-quinta", "c-fugue-fugue-on-three-subjects"] }] },
  { id: "st-strings", lists: [{ from: EPOCH, pieces: [
    "c-borodin-1-moderato", "c-borodin-1-andante-con-moto", "c-borodin-1-scherzo", "c-borodin-2-allegro-moderato", "c-borodin-2-scherzo", "c-borodin-2-finale",
    "c-dvorak-10-allegro-ma-non-troppo", "c-dvorak-10-finale", "c-dvorak-12-allegro-ma-non-troppo", "c-dvorak-12-molto-vivace", "c-haydn-lark-allegro-moderato", "c-haydn-lark-adagio-cantabile",
    "c-haydn-lark-menuetto", "c-haydn-lark-finale", "c-mendelssohn-6-allegro-vivace-assai", "c-mendelssohn-6-allegro-assai", "c-mendelssohn-6-adagio", "c-mozart-15-andante",
    "c-mozart-15-menuetto", "c-mozart-15-allegretto-ma-non-troppo", "c-mozart-19-allegro-molto", "c-chopin-cello-largo", "c-chopin-cello-finale"] }] },
  { id: "st-long-still", lists: [{ from: EPOCH, pieces: [
    "h-cosmic-waves", "h-too-brief-a-time-to-be-anything", "h-20-minute-meditation-1", "h-20-minute-meditation-2", "h-20-minute-meditation-3", "h-20-minute-meditation-5",
    "h-20-minute-meditation-7", "h-20-minute-meditation-8", "h-20-minute-meditation-10", "h-20-minute-meditation-11", "h-20-minute-meditation-12", "h-dreamscape",
    "h-20-minute-meditation-9"] }] },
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
  let k = 0;
  while (k + 1 < station.lists.length && station.lists[k + 1].from <= now) k++;
  const list = station.lists[k];
  let pieces = list.pieces.map(rows).filter(Boolean);
  if (!pieces.length) return null;
  const whole = pieces.reduce((s, p) => s + p.seconds, 0);
  const since = Math.max(0, now - list.from);
  let n = Math.floor(since / whole), at = since - n * whole, i = 0;
  let order = roundOf(station.id, pieces, n);
  while (i < order.length - 1 && at >= order[i].seconds) { at -= order[i].seconds; i++; }
  const piece = order[i], next = [];
  while (next.length < ahead) {
    if (++i >= order.length) {
      n++; i = 0;
      /* The round after this one may be the first of a new list. */
      const after = station.lists[k + 1], held = after && after.from <= list.from + n * whole + 0.05 ? after.pieces.map(rows).filter(Boolean) : [];
      if (held.length) { k++; pieces = held; n = 0; }
      order = roundOf(station.id, pieces, n);
    }
    next.push(order[i]);
  }
  return { piece, at: Math.min(at, piece.seconds), left: Math.max(0, piece.seconds - at), next };
}
