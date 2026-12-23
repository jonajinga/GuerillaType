/* The keys set to a person's hands, /keyboard/your-hands/ (src/keyboard-hands.njk;
   keyboards/any-hand.js does it). */
import { getActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { cleanHands, listen, onHands, HOLD, QUIET } from "../keyboards/any-hand.js";

const $ = (id) => document.getElementById(id), LINE = "The quick brown fox can type.", now = () => cleanHands(((getActive() || {}).preferences || {}).hands);
let at = 0, slips = 0; const line = $("hands-line"), box = $("hands-try"), status = $("hands-status");
const words = (ms, none) => (ms ? `${ms / 1000} ${ms === 1000 ? "second" : "seconds"}` : none);
function draw() {
  const o = now(); $("hands-over").checked = o.over; $("hands-shift").checked = o.shift;
  for (const [id, list, v, none] of [["hands-hold", HOLD, o.hold, "No time: a touch types"], ["hands-quiet", QUIET, o.quiet, "No time: it always counts"]]) $(id).replaceChildren(...list.map((ms) => { const e = document.createElement("option"); e.value = ms; e.textContent = words(ms, none); e.selected = ms === v; return e; }));
}
function set(patch) { if (!writePreference("hands", { ...now(), ...patch })) { status.textContent = "This browser has no room left, so that was not kept."; draw(); return; } listen(); status.textContent = "Kept. Try it on the line."; }
$("hands-over").addEventListener("change", (e) => set({ over: e.target.checked }));
$("hands-shift").addEventListener("change", (e) => set({ shift: e.target.checked }));
$("hands-hold").addEventListener("change", (e) => set({ hold: Number(e.target.value) }));
$("hands-quiet").addEventListener("change", (e) => set({ quiet: Number(e.target.value) }));
function paint() { const s = (c, t) => { const e = document.createElement("span"); if (c) e.className = c; e.textContent = t; return e; }; line.replaceChildren(s("is-done", LINE.slice(0, at)), s("is-cur", LINE[at] || ""), s("", LINE.slice(at + 1))); }
/* The box never holds text: each key is matched against the line, as on the workbench. */
box.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
  e.preventDefault(); if (at >= LINE.length) { at = 0; slips = 0; }
  if (e.key === LINE[at]) at++; else slips++;
  paint(); if (at === LINE.length) status.textContent = slips ? `Done, with ${slips} ${slips === 1 ? "slip" : "slips"}. Type again to start over.` : "Done, with no slips. Type again to start over.";
});
box.addEventListener("input", () => { for (const ch of box.value) { if (at >= LINE.length) { at = 0; slips = 0; } if (ch === LINE[at]) at++; else slips++; } box.value = ""; paint(); });
onHands((s) => { box.dataset.over = s.over ? "1" : ""; box.placeholder = s.shifted ? "The next letter is a capital" : s.over ? "Space is held: the keys are across" : "Type the line here"; });
draw(); paint(); listen();
