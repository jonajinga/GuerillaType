/* The computer's side of a phone used as a pad (keyboards/pad-link.js). Asked for
   on the workbench, it goes on for half an hour, on each page this tab opens, and
   does only what a key with a job may do (keyboards/jobs-run.js). */
import { joinPad, STAY_MS } from "./pad-link.js";
import { runJobs, KNOB } from "./jobs-run.js";

const KEY = "gt:pad-until", until = () => { try { return Number(sessionStorage.getItem(KEY)) || 0; } catch { return 0; } };
let link = null, watch = null, state = "";
export const padState = () => state, watchPad = (f) => { watch = f; };
const now = (said) => { if (link) link.say({ t: "now", volume: KNOB.volume.get(), bg: KNOB.bg.get(), text: KNOB.text.get(), ...(said ? { said } : {}) }); };
let last = null, timer = 0;
async function hear(m) {
  if (m.t === "do") { now(await runJobs([m.job], { running: document.body.hasAttribute("data-running") })); return; }
  /* A knob sends a stream; the last of it is kept, eight times a second at most. */
  if (m.t === "turn") { last = m; if (!timer) timer = setTimeout(() => { timer = 0; KNOB[last.what].set(last.v); }, 120); }
}
export function openPad(make) {
  try { sessionStorage.setItem(KEY, String(Date.now() + STAY_MS)); } catch { /* this page only */ }
  if (link) link.close();
  const mine = joinPad("desk", { hear, state: (s) => { if (link && link !== mine) return; state = s; if (s === "joined") setTimeout(() => now(), 300); if (s === "over" || s === "lost") link = null; if (watch) watch(s); } }, make);
  link = mine; return mine;
}
export function closePad() { try { sessionStorage.removeItem(KEY); } catch { /* none */ } if (link) link.close(); link = null; }
export const goOn = () => { if (until() > Date.now()) openPad(); };
