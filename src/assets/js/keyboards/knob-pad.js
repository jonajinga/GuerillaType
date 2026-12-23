/* A pad of knobs made for music, turning the site's own (plans/
   keyboards-free.md, release 12). The browser hears one through Web MIDI, after
   asking the person, and only in browsers that offer it.

   preferences.pad says what each knob and button does:

     { knobs: { "<channel>:<number>": "volume" | "bg" | "text" },
       pads:  { "<channel>:<note>": "<job>" } }

   The person teaches it: choose what to turn, then turn a knob. Only what was
   taught is acted on, and nothing it plays is kept or sent. In a run, a button
   does only a job that may be done in one (keyboards/jobs.js).

   readPad(bytes) reads one message: { kind: "knob" | "pad", at, value } or null. */
import { getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { JOBS, KNOBS } from "./jobs.js";

export const TURNS = ["volume", "bg", "text"], MOST = 32;
const AT = /^(?:\d|1[0-5]):(?:\d{1,2}|1[01]\d|12[0-7])$/, obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
export function readPad(d) {
  if (!d || d.length < 3) return null;
  const what = d[0] & 0xf0, at = `${d[0] & 15}:${d[1] & 127}`;
  if (what === 0xb0 && d[1] < 120) return { kind: "knob", at, value: (d[2] & 127) / 127 };
  return what === 0x90 && d[2] > 0 ? { kind: "pad", at, value: 1 } : null;
}
export function cleanPad(raw) {
  const take = (o, ok) => Object.fromEntries(Object.entries(obj(o)).filter(([k, v]) => AT.test(k) && ok(v)).slice(0, MOST));
  return { knobs: take(obj(raw).knobs, (v) => TURNS.includes(v)), pads: take(obj(raw).pads, (v) => Object.hasOwn(JOBS, v)) };
}
/* One thing is turned by one knob, and one button does one job. */
export function taught(pad, m, what) {
  const p = cleanPad(pad), list = m.kind === "knob" ? p.knobs : p.pads;
  for (const k of Object.keys(list)) if (list[k] === what) delete list[k];
  list[m.at] = what; return p;
}

let access = null, waiting = null, onTaught = null, timer = 0; const last = new Map();
const now = () => cleanPad(((getActive() || {}).preferences || {}).pad);
const runner = () => import("./jobs-run.js");
/* A turning knob sends a stream; the last of it is kept, eight times a second at most. */
function turn(what, value) {
  last.set(what, value); if (timer) return;
  timer = setTimeout(async () => { timer = 0; const all = [...last]; last.clear(); const m = await runner(); for (const [w, v] of all) await m.KNOB[w].set(v); }, 120);
}
function hear(e) {
  const m = readPad(e.data); if (!m) return;
  if (waiting && (waiting.kind === m.kind)) { const w = waiting; waiting = null; writePreference("pad", taught(now(), m, w.what)); if (onTaught) onTaught(w, m); return; }
  const p = now();
  if (m.kind === "knob") { if (p.knobs[m.at]) turn(p.knobs[m.at], m.value); return; }
  const job = p.pads[m.at]; if (job) runner().then((r) => r.runJobs([job], { running: document.body.hasAttribute("data-running") })).catch(() => {});
}
function listen(a) { access = a; const all = () => { for (const i of a.inputs.values()) i.onmidimessage = hear; }; all(); a.onstatechange = all; return true; }
/* Ask the browser, after a press. */
export async function askPad() { if (access) return true; try { return listen(await navigator.requestMIDIAccess({ sysex: false })); } catch { return false; } }
/* On any page: only where the person has said yes before, so no page asks by itself. */
export async function startPad() {
  const p = now(); if (access || !(Object.keys(p.knobs).length + Object.keys(p.pads).length)) return;
  try { if ((await navigator.permissions.query({ name: "midi" })).state === "granted") await askPad(); } catch { /* the workbench asks */ }
}
export const padNames = () => (access ? [...access.inputs.values()].map((i) => i.name || "A pad") : []);

/* The choices on the workbench, under Single keys. */
let job = "";
export function padField({ h, say, select, options, redraw }) {
  const p = now(), at = (list, what) => Object.keys(list).find((k) => list[k] === what);
  const teach = (kind, what, name) => { waiting = waiting && waiting.what === what ? null : { kind, what }; onTaught = () => { say(`${name}: taught.`); redraw(); }; say(waiting ? (kind === "knob" ? "Turn the knob now." : "Press the button now.") : "Stopped listening."); redraw(); };
  const row = (kind, what, name, has) => { const on = !!waiting && waiting.what === what, b = h("button", { type: "button", class: "btn wb-listen", "data-pad": what, "aria-pressed": on ? "true" : "false", text: on ? (kind === "knob" ? "Turn the knob now" : "Press the button now") : `${name}: ${has ? `${kind === "knob" ? "knob" : "button"} ${has.split(":")[1]}` : kind === "knob" ? "choose a knob" : "choose a button"}` }); b.addEventListener("click", () => teach(kind, what, name)); return b; };
  const out = h("div", { class: "wb-field", role: "group", "aria-label": "A pad of knobs", id: "wb-pad-field" }, h("p", { class: "wb-field__name", text: "A pad of knobs", "aria-hidden": "true" }),
    h("p", { class: "wb-note", text: "Press a line, then turn a knob or press a button on the pad." }), ...TURNS.map((t) => row("knob", t, KNOBS[t], at(p.knobs, t))),
    ...Object.entries(p.pads).map(([k, j]) => row("pad", j, JOBS[j].name, k)), select("wb-pad-job", "A button does", options("Choose a job"), job, (v) => { job = v; if (v) teach("pad", v, JOBS[v].name); }));
  if (Object.keys(p.knobs).length + Object.keys(p.pads).length) { const b = h("button", { type: "button", class: "btn wb-listen", id: "wb-pad-forget", text: "Forget the pad" }); b.addEventListener("click", () => { waiting = null; job = ""; writePreference("pad", { knobs: {}, pads: {} }); say("The pad does nothing now."); redraw(); }); out.append(b); }
  return out;
}
