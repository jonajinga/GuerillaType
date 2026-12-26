/* What the welcome's inline script (src/welcome.njk) has of the test's own
   engine: how typing lines up at each space, which key types which mark, and
   how speed and accuracy are counted. eleventy.config.js bundles this file
   into the page (welcomeEngine), so a line there is judged and counted by the
   very code a test is, before any script has loaded. */
export { WordLine } from "../src/assets/js/engine/word-line.js";
export { plainKey, typesAs } from "../src/assets/js/engine/plain-keys.js";
export { accuracy, netWpm, wordCredit } from "../src/assets/js/engine/metrics.js";
