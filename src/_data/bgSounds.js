/* Nunjucks view of the background sounds (assets/js/engine/bg-catalog.js),
   so the Settings picker and the /license/ credits cannot list a sound
   that does not exist. One export, the list, with its parts hung on it
   as properties (see soundThemes.js for why). */
import { BG_SOUNDS, BG_STATIONS, BG_NOISES, BG_LOOPS, BG_MUSIC } from "../assets/js/engine/bg-catalog.js";
const out = BG_SOUNDS.slice();
out.stations = BG_STATIONS;
out.noise = BG_NOISES;
out.loops = BG_LOOPS;
out.music = BG_MUSIC;
out.recorded = [...BG_LOOPS, ...BG_MUSIC];
export default out;
