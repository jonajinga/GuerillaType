/* Your phone as a pad for the computer beside it, /pad/ (src/pad.njk;
   keyboards/pad-link.js). A knob, what it turns, and keys that do jobs. */
import { joinPad, TURNS } from "../keyboards/pad-link.js";
import { mountKnob } from "../keyboards/fn-layer.js";
import { JOBS, KNOBS } from "../keyboards/jobs.js";

export const KEYS = ["play", "skip", "mute", "fresh", "again", "theme", "hide", "small", "large"];
const WORDS = { "": "Joining.", waiting: "Waiting for your computer. On its workbench, under Single keys, press Use your phone as a pad.", joined: "Joined to your computer.", over: "The pad has ended. Join again to go on.", lost: "The account service could not be reached. Check your connection and join again." };
export function mountPad(root, make) {
  const $ = (q) => root.querySelector(q), line = $("[data-pad-line]"), again = $("[data-pad-again]"), turns = $("[data-pad-turns]"), keys = $("[data-pad-keys]"), at = { volume: 0.5, bg: 0.3, text: 0.3 };
  let link = null, what = "volume", on = false;
  const btn = (text, press) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn pad__key"; b.textContent = text; b.addEventListener("click", press); return b; };
  const knob = mountKnob({ host: $("[data-pad-knob]"), label: () => KNOBS[what], get: () => at[what], set: (v) => { at[what] = v; if (link) link.say({ t: "turn", what, v }); } });
  knob.draw();
  const show = (s) => { on = s === "joined"; line.textContent = WORDS[s]; again.hidden = s !== "over" && s !== "lost"; root.dataset.on = on ? "1" : ""; for (const b of keys.children) b.disabled = !on; };
  for (const w of TURNS) { const b = btn(KNOBS[w], () => { what = w; for (const x of turns.children) x.setAttribute("aria-pressed", String(x === b)); knob.refresh(); }); b.setAttribute("aria-pressed", String(w === what)); turns.append(b); }
  for (const j of KEYS) keys.append(btn(JOBS[j].name, () => { if (link) link.say({ t: "do", job: j }); if (navigator.vibrate) navigator.vibrate(8); }));
  const hear = (m) => { if (m.t !== "now") return; for (const w of TURNS) if (typeof m[w] === "number") at[w] = m[w]; knob.refresh(); if (m.said) line.textContent = m.said; };
  const join = () => { show(""); link = joinPad("phone", { hear, state: show }, make); };
  again.addEventListener("click", join); join();
  return { get link() { return link; } };
}
const root = document.querySelector("[data-phone-pad]");
if (root) mountPad(root);
