/* What the stations play: the pieces on the data host and each station's
   running order, put together. Only the player (engine/bg-sound.js)
   loads this, once a sound is chosen. Safe to import at build time. */
import { BG_MUSIC } from "./bg-catalog.js";
import { HOSTED } from "./bg-hosted.js";
import { STATIONS, onAir } from "./bg-stations.js";
import { dataBase, dataUrl } from "./data-url.js";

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
const here = (id) => { const t = byId.get(id); return t && (!t.hosted || dataBase().origin) ? t : undefined; };
export const bgPiece = (id) => byId.get(id) || null;
export const bgListsOf = (id) => (STATIONS.find((s) => s.id === id) || { lists: [] }).lists;
/* What is on now, and what comes next. `now` is in seconds. */
export const bgOnAir = (row, now) => (row && row.kind === "station" ? onAir({ id: row.id, lists: bgListsOf(row.id) }, now, here) : null);
