/* The background sounds (notes/reading-features-plan.md, part C; the
   owner's answers of 7 November 2026): one list for Settings, Quick
   settings, the player, the /license/ page (src/_data/bgSounds.js) and
   the gate. Plain data and small helpers, safe to import at build time.

   Kinds:
     off      nothing plays
     noise    made in the browser (engine/bg-noise.js); downloads nothing
     loop     a recorded ambience loop, downloaded whole when played
     station  music that keeps to the clock (engine/bg-stations.js)
     shuffle  every music track, in a shuffled order
     music    one music track, streamed when played

   The recorded rows come from engine/bg-tracks.js, which
   scripts/make-bg-audio.mjs writes from scripts/bg-audio-sources.json:
   change the music there. */
import { BG_TRACKS } from "./bg-tracks.js";
import { HOSTED } from "./bg-hosted.js";
import { STATIONS, onAir } from "./bg-stations.js";
import { dataBase, dataUrl } from "./data-url.js";

export const BG_DEFAULT_VOLUME = 0.3;

export const BG_NOISES = [
  { id: "brown", kind: "noise", name: "Brown noise", note: "a deep, soft rumble" },
  { id: "pink", kind: "noise", name: "Pink noise", note: "softer than white, like steady wind" },
  { id: "white", kind: "noise", name: "White noise", note: "an even hiss" },
  { id: "rain", kind: "noise", name: "Rain", note: "drops and a soft hiss" },
  { id: "fan", kind: "noise", name: "Fan", note: "a low hum" },
  { id: "waves", kind: "noise", name: "Waves", note: "slow swells" },
];

export const BG_OFF = { id: "off", kind: "off", name: "Off" };
export const BG_SHUFFLE = { id: "music", kind: "shuffle", name: "All music, shuffled" };

export const BG_LOOPS = BG_TRACKS.filter((t) => t.kind === "loop");
export const BG_MUSIC = BG_TRACKS.filter((t) => t.kind === "music");

/* The pieces on the data host (scripts/music-sources.json), for the
   stations alone. A build that names no data host has none of them, and
   its stations play the site's own. */
const ZERO = "https://creativecommons.org/publicdomain/zero/1.0/";
export const BG_HOSTED = HOSTED.flatMap((s) => s.pieces.map(([id, version, name, seconds, page]) => ({
  id, kind: "music", hosted: true, name: s.work ? `${s.work}: ${name}` : name, artist: s.artist, ...(s.composer ? { composer: s.composer } : {}), seconds,
  get file() { return dataUrl(`/audio/${id}-${version}.m4a`); },
  credit: { title: name, by: s.artist, url: `${s.base}${page}/`, license: s.license, licenseUrl: s.license === "CC0" ? ZERO : "https://creativecommons.org/publicdomain/mark/1.0/" },
})));
const byId = new Map([...BG_MUSIC, ...BG_HOSTED].map((t) => [t.id, t]));
/* The pieces a station plays here. At build time src/_data/bgSounds.js
   says whether there is a data host (setDataBase). */
const track = (id) => { const t = byId.get(id); return t && (!t.hosted || dataBase().origin) ? t : undefined; };
export const bgPiece = (id) => byId.get(id) || null;
/* A station with none of its pieces here is no station here. */
export const bgStationsHere = () => STATIONS.filter((s) => s.lists.some((l) => l.pieces.some(track))).map((s) => ({ ...s, kind: "station" }));
export const BG_STATIONS = bgStationsHere();
/* What is on now, and what comes next. `now` is in seconds. */
export const bgOnAir = (row, now) => (row && row.kind === "station" ? onAir(row, now, track) : null);

export const BG_SOUNDS = [BG_OFF, ...BG_STATIONS, ...BG_NOISES, ...BG_LOOPS, ...(BG_MUSIC.length ? [BG_SHUFFLE] : []), ...BG_MUSIC];

export const bgById = (id) => BG_SOUNDS.find((s) => s.id === id) || null;

/* A name that tells two of the same name apart: the Rain made in the
   browser and the recorded one. */
export function bgName(row) {
  if (!row) return "";
  const twin = BG_SOUNDS.some((s) => s !== row && s.name === row.name);
  return twin && row.kind === "loop" ? `${row.name}, recorded` : row.name;
}

/* Stop after: the minutes it may be set to, 0 for off. */
export const BG_STOPS = ["0", "15", "30", "60", "120"];

/* The background choices in a profile's preferences, with their
   defaults: off, 30%, "Start with my first key" off, and no time to
   stop at. */
export function bgPrefsOf(prefs) {
  const p = prefs || {};
  const sound = typeof p.bgSound === "string" && bgById(p.bgSound) ? p.bgSound : "off";
  const v = Number(p.bgVolume);
  return {
    sound,
    volume: typeof p.bgVolume === "number" && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : BG_DEFAULT_VOLUME,
    firstKey: p.bgFirstKey === true,
    stopAfter: BG_STOPS.includes(String(p.bgStopAfter)) ? Number(p.bgStopAfter) : 0,
  };
}

/* What plays, and who made it, as parts the page puts together: plain
   text, and a link where a source page exists. */
export function bgCreditParts(row) {
  if (!row || row.kind === "off") return [];
  if (row.kind === "noise") return [`${row.name}, made in your browser.`];
  if (row.kind === "shuffle") return ["All music, shuffled."];
  if (row.kind === "station") return [`${row.name}, a station that keeps to the clock.`];
  const c = row.credit || {};
  const lic = c.license === "CC0" ? "CC0" : c.license === "Public domain" ? "Public domain" : c.license;
  if (row.kind === "music") {
    const what = row.composer ? `${row.name} (${row.composer})` : row.name;
    return [`${what} by `, { href: c.url, text: row.artist || c.by }, `. ${lic}.`];
  }
  return [`${row.name}, recorded by `, { href: c.url, text: c.by }, ` (${c.site}). ${lic}.`];
}

export const bgCreditText = (row) => bgCreditParts(row).map((p) => (typeof p === "string" ? p : p.text)).join("");

/* The file sizes, for a person who asked the browser to save data. */
export const bgSizeText = (row) => (row && row.bytes ? `${(row.bytes / 1e6).toFixed(1)} MB` : "");
