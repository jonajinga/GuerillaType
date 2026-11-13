/* Language names by code, for a public profile's favorite language
   (pages/u-boot.js; release 23). */
import shown from "./languagesShown.js";
const list = typeof shown === "function" ? shown() : shown;
export default { en: "English", ...Object.fromEntries((list || []).map((l) => [l.code, l.name])) };
