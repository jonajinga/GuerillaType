/* The fixed result tags (engine/social.js TAGS), for the first paint of
   the line above the test (partials/practice/typing-shell.njk), which
   names the tags chosen before a test before any module has loaded. */
import { TAGS } from "../assets/js/engine/social.js";

export default Object.fromEntries(TAGS.map((t) => [t.id, t.label]));
