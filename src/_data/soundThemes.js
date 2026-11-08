/* Nunjucks view of the sound themes (assets/js/engine/sounds.js), so
   the Settings picker cannot list a theme that does not exist and the
   guide's counts come from the list itself. sounds.js touches window
   only inside functions, so it is safe to import at build time.

   One export, the list, with the two counts and the recorded sets
   (for their credits on /license/) hung on it as properties
   (an extra named export would hand Nunjucks the module namespace;
   see the note at the end of themes.js). */
import { SOUND_THEMES } from "../assets/js/engine/sounds.js";
const out = SOUND_THEMES.slice();
out.synthCount = SOUND_THEMES.filter((t) => t.kind === "synth").length;
out.recordedCount = SOUND_THEMES.filter((t) => t.kind === "recorded").length;
out.recorded = SOUND_THEMES.filter((t) => t.kind === "recorded");
export default out;
