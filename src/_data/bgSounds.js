/* Nunjucks view of the background sounds (assets/js/engine/bg-catalog.js),
   so the Settings picker and the /license/ credits cannot list a sound
   that does not exist. One export, the list, with its parts hung on it
   as properties (see soundThemes.js for why). */
import { BG_SOUNDS, bgStationsHere, BG_NOISES, BG_LOOPS, BG_MUSIC, BG_HOSTED } from "../assets/js/engine/bg-catalog.js";
import { setDataBase } from "../assets/js/engine/data-url.js";
import { dataOrigin } from "../../lib/data-origin.js";
/* The stations' pieces on the data host are here only in a build that names one. */
setDataBase({ origin: dataOrigin() });
const out = BG_SOUNDS.slice();
out.stations = bgStationsHere();
/* Those a station plays, not all that the host holds. */
const onStations = new Set(out.stations.flatMap((s) => s.lists.flatMap((l) => l.pieces)));
out.hosted = dataOrigin() ? BG_HOSTED.filter((t) => onStations.has(t.id)) : [];
out.noise = BG_NOISES;
out.loops = BG_LOOPS;
out.music = BG_MUSIC;
out.recorded = [...BG_LOOPS, ...BG_MUSIC];
export default out;
