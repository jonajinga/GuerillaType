/* Nunjucks view of the typing-font groups, the headings of the Settings
   picker (assets/js/engine/typing-fonts.js, GROUPS). */
import { GROUPS } from "../assets/js/engine/typing-fonts.js";
export default GROUPS.map(([id, label]) => ({ id, label }));
