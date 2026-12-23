/* The keys with jobs, on every page (keyboards/jobs.js). One listener in
   shortcuts.js asks this for each key: is it one with a job, now? It costs a
   look in a map, and the code that does a job loads when the first is done.

   The map is read when the page starts and again when it changes, never at a
   keypress. The workbench draws the layer and has its own way to show it
   (keyboards/fn-layer.js); it tells this with showLayer(). */
import { getActive } from "../profiles.js";
import { keyJobsOf, actsAlone, JOBS } from "./jobs.js";

let map = null, down = false, shown = false, doer = null, watcher = null;
/* The workbench draws the layer and does the lights of the build being made
   itself: `run(list)` does the jobs there, `onHold(down)` hears the hold key. */
export function ownJobs({ run, onHold }) { doer = run; watcher = onHold; }
export function readKeyJobs() { map = keyJobsOf(((getActive() || {}).preferences) || {}); return map; }
export const showLayer = (on) => { shown = !!on; };
const running = () => document.body.hasAttribute("data-running");
const doJobs = (list) => doer ? doer(list) : import("./jobs-run.js").then((m) => m.runJobs(list, { running: running() })).catch(() => {});

const elsewhere = (t) => !!document.querySelector("dialog[open]") || (!!t && !(t.dataset && t.dataset.kbTry !== undefined) && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || "")));
/* What a key types with the hold key down, or "". The typing input asks for each key (pages/practice-boot.js). */
export const heldMark = (code) => (down && map && map.types[code]) || "";
/* True when the key was taken. */
export function jobKey(e) {
  if (!map) { if (running()) return false; readKeyJobs(); }
  const code = e.code;
  if (!code || e.ctrlKey || e.metaKey || e.altKey) return false;
  if (code === map.hold) { if (!down) { down = true; if (watcher) watcher(true); } e.preventDefault(); e.stopImmediatePropagation(); return true; }
  /* A mark of the second layer is typed, not done: the typing input asks heldMark(). */
  if (down && map.types[code]) return false;
  const list = map.keys[code];
  if (!list || !(down || shown || actsAlone(code))) return false;
  /* With the layer shown by its switch, a letter meant for a field, a list or
     an open window is still typed. */
  if (!down && !actsAlone(code) && elsewhere(e.target)) return false;
  const go = running() ? list.filter((j) => JOBS[j].run) : list;
  /* In a run a key that acts alone and may not act is left as it is. */
  if (!go.length && !down && !shown) return false;
  e.preventDefault();
  e.stopImmediatePropagation();
  /* Held down, only the jobs that go up or down by steps go on. */
  if (go.length && (!e.repeat || go.every((j) => /^(soft|loud|bgsoft|bgloud|small|large)$/.test(j)))) doJobs(go);
  return true;
}
document.addEventListener("keyup", (e) => { if (map && e.code === map.hold) { up(); e.preventDefault(); } }, true);
window.addEventListener("blur", up);
function up() { if (!down) return; down = false; if (watcher) watcher(false); }
/* Read again in a quiet moment after the profile is saved, so no key waits. */
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
window.addEventListener("gt:profiles-saved", () => idle(readKeyJobs));
idle(readKeyJobs);
/* The keys set to a person's hands (keyboards/any-hand.js), where they chose any of it. At once: the first key may be soon. */
{ const p = ((getActive() || {}).preferences) || {}; if (p.hands && typeof p.hands === "object") import("./any-hand.js").then((m) => m.startHands()).catch(() => {}); }
/* A phone joined as a pad goes on for its half hour, on each page this tab opens (keyboards/pad-desk.js). */
idle(() => { let on = false; try { on = Number(sessionStorage.getItem("gt:pad-until")) > Date.now(); } catch { /* no */ } if (on) import("./pad-desk.js").then((m) => m.goOn()).catch(() => {}); });
/* A pad of knobs the person has set up (keyboards/knob-pad.js) is listened to on every page. */
idle(() => { const p = ((getActive() || {}).preferences) || {}; if (p.pad && typeof p.pad === "object" && navigator.requestMIDIAccess) import("./knob-pad.js").then((m) => m.startPad()).catch(() => {}); });
