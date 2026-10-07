/* Nunjucks view of the typing-font registry. The registry itself is
   an ES module under assets/js (the browser needs it too); this file
   only re-exports it so /settings/ can generate its <select>. */
import { TYPING_FONTS } from "../assets/js/engine/typing-fonts.js";
export default function () { return TYPING_FONTS; }
