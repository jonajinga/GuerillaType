/* Pin, on a page that starts something outside the typing page: a
   game's start screen, a leaderboard and a list's Filters (release 43;
   pins-ui.js, wirePinHere). Loaded by those templates only. */
import { wirePinHere } from "./pins-ui.js";

try { wirePinHere(); } catch (e) { console.warn("[pins]", e); }
