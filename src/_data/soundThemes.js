/* Nunjucks view of the synthesised sound themes (assets/js/engine/
   sounds.js), so the Settings picker cannot list a theme that does
   not exist. sounds.js touches window only inside functions, so it is
   safe to import at build time. */
import { SOUND_THEMES } from "../assets/js/engine/sounds.js";
export default function () { return SOUND_THEMES; }
