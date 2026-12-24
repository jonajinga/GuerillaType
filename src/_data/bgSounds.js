/* Nunjucks view of the background sounds (assets/js/engine/bg-catalog.js),
   so the Settings picker and the /license/ credits cannot list a sound
   that does not exist. One export, the list, with its parts hung on it
   as properties (see soundThemes.js for why). */
import { BG_SOUNDS, bgStationsHere, BG_NOISES, BG_LOOPS, BG_MUSIC } from "../assets/js/engine/bg-catalog.js";
import { BG_HOSTED, bgListsOf } from "../assets/js/engine/bg-running.js";
import { setDataBase } from "../assets/js/engine/data-url.js";
import { dataOrigin } from "../../lib/data-origin.js";
/* The stations' pieces on the data host are here only in a build that names one. */
setDataBase({ origin: dataOrigin() });
const out = BG_SOUNDS.slice();
out.stations = bgStationsHere();
/* The picker's headings, each with its stations. */
out.stationGroups = [...new Set(out.stations.map((s) => s.group))].map((name) => ({ name, stations: out.stations.filter((s) => s.group === name) }));
/* Those a station plays, not all that the host holds. */
const onStations = new Set(out.stations.flatMap((s) => bgListsOf(s.id).flatMap((l) => l.pieces)));
out.hosted = dataOrigin() ? BG_HOSTED.filter((t) => onStations.has(t.id)) : [];
/* The same, by who made them: for the credits on /license/. */
const makers = new Map();
for (const t of out.hosted) {
  const k = `${t.artist}|${t.credit.license}`;
  if (!makers.has(k)) makers.set(k, { by: t.artist, of: new Set(), license: t.credit.license, licenseUrl: t.credit.licenseUrl, pages: new Set(), count: 0 });
  const m = makers.get(k), url = t.credit.url;
  m.count++;
  if (t.composer) m.of.add(t.composer);
  m.pages.add(url.includes("freemusicarchive.org") ? "https://freemusicarchive.org/music/holiznacc0/" : url);
}
out.hostedMakers = [...makers.values()].map((m) => ({ ...m, of: [...m.of], pages: [...m.pages] }));
out.noise = BG_NOISES;
out.loops = BG_LOOPS;
out.music = BG_MUSIC;
out.recorded = [...BG_LOOPS, ...BG_MUSIC];
export default out;
