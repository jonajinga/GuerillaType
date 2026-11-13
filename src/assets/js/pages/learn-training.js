/* Training on the Learn page (release 24; plans/adaptive-training.md,
   sections 1 and 3): the switch between the Course and Training, and
   Training's keyboard map, which shows each letter of the person's
   layout as focus, unlocked with its confidence, or locked, from the
   letters mode's own progress (engine/letters.js).

   The language is the word list chosen for tests, and the layout the
   one chosen under Keyboard, as the letters mode itself uses them. */

import { getActive } from "../profiles.js";
import * as Letters from "../engine/letters.js";
import { layoutRows } from "../engine/layouts.js";
import { speedUnit, speedText } from "../util/speed-unit.js";

const root = document.documentElement;
const KEY = "tt:learn-view";
const buttons = [...document.querySelectorAll("[data-learn]")];
let drawn = false;

function choose(view, remember = true) {
  if (view === "training") root.setAttribute("data-learn", "training");
  else root.removeAttribute("data-learn");
  for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.learn === (view === "training" ? "training" : "course")));
  if (remember) {
    try { localStorage.setItem(KEY, view); } catch {}
    try {
      const q = new URLSearchParams(location.search);
      if (view === "training") q.set("view", "training"); else q.delete("view");
      history.replaceState(history.state, "", `${location.pathname}${q.toString() ? "?" + q : ""}${location.hash}`);
    } catch {}
  }
  if (view === "training") drawMap();
}
for (const b of buttons) b.addEventListener("click", () => choose(b.dataset.learn));
choose(root.getAttribute("data-learn") === "training" ? "training" : "course", false);

async function drawMap() {
  if (drawn) return;
  drawn = true;
  const map = document.getElementById("train-map");
  const status = document.getElementById("train-status");
  if (!map || !status) return;
  const p = getActive() || {};
  const list = (p.settings || {}).language || "en-1k";
  const lang = Letters.letterLanguage(list) || "en";
  const layout = (p.settings || {}).layout || "qwerty";
  let order = [];
  try {
    const j = await (await fetch(`/data/words/${Letters.orderListFor(lang)}.json`)).json();
    order = Letters.letterOrder(Array.isArray(j) ? j : (j && j.words) || [], layout);
  } catch { status.textContent = "Your letters could not be loaded. Try again in a moment."; return; }
  const rec = Letters.cleanProgress(p.letters && p.letters[Letters.progressKey(lang, layout)], order);
  const target = Letters.lettersTarget(p.preferences);
  const rows = Letters.letterRows(rec, order, target);
  const by = new Map(rows.map((r) => [r.ch, r]));
  const esc = (c) => String(c).replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]);
  map.innerHTML = layoutRows(layout).map((row) => `<div class="train-map__row">${row.map((k) => {
    const r = by.get(String(k.ch || "").toLowerCase());
    if (!r) return `<span class="train-key train-key--other"><span class="train-key__ch">${esc(k.ch || "")}</span></span>`;
    const conf = r.conf == null ? 0 : r.conf;
    const pct = r.state === "locked" ? "" : r.conf == null ? "new" : `${Math.round(conf * 100)}%`;
    return `<span class="train-key train-key--${r.state}" style="--conf:${conf.toFixed(2)}"><span class="train-key__fill"></span><span class="train-key__ch">${esc(r.ch)}</span><span class="train-key__pct">${pct}</span></span>`;
  }).join("")}</div>`).join("");
  const open = rows.filter((r) => r.state !== "locked");
  const focus = rows.find((r) => r.state === "focus");
  const next = Letters.nextLetter(rec, order);
  const sp = (w) => speedText(w, speedUnit(p));
  const secs = Letters.lessonSeconds(p.preferences);
  const len = secs < 60 ? `about ${secs} seconds` : secs === 60 ? "about a minute" : secs === 90 ? "about a minute and a half" : "about two minutes";
  status.textContent = `${open.length} of ${rows.length} letters unlocked${focus ? `; the focus letter is ${focus.ch}` : ""}. ${next ? `${next} unlocks when every unlocked letter reaches ${sp(target.wpm)} at ${target.acc}% accuracy.` : "Every letter is unlocked."} A lesson lasts ${len}.`;
}
