/* Training on the Learn page (release 24; plans/adaptive-training.md,
   sections 1 and 3): the switch between the Course and Training, and
   Training's keyboard map, which shows each letter of the person's
   layout as focus, unlocked with its confidence, or locked, from the
   letters mode's own progress (engine/letters.js).

   The language is the word list chosen for tests, or the layout's own
   when the list is in a script the layout does not type, and the
   layout the one chosen under Keyboard, as the letters mode itself
   uses them (engine/letters.js, trainingList). */

import { getActive } from "../profiles.js";
import * as Letters from "../engine/letters.js";
import { lessonsToNextLetter, nextLetterLine } from "../engine/next-letter.js";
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
/* The Course on a layout it cannot be typed on (release 32): its
   sentence and Training's button in place of the lessons. */
{
  const lay = ((getActive() || {}).settings || {}).layout || "qwerty";
  const off = !Letters.courseTypes(lay);
  const box = document.getElementById("course-latin");
  if (box) box.hidden = !off;
  if (off) root.setAttribute("data-course-latin", "no"); else root.removeAttribute("data-course-latin");
}
choose(root.getAttribute("data-learn") === "training" ? "training" : "course", false);

async function drawMap() {
  if (drawn) return;
  drawn = true;
  const map = document.getElementById("train-map");
  const status = document.getElementById("train-status");
  if (!map || !status) return;
  const p = getActive() || {};
  const layout = (p.settings || {}).layout || "qwerty";
  /* The language the layout types (release 32): the word list's, or
     the layout's own when the list is in another script. */
  const t = Letters.trainingList((p.settings || {}).language || "en-1k", layout);
  const lang = t.lang;
  let T;
  try {
    const j = await (await fetch(`/data/words/${Letters.orderListFor(lang)}.json`)).json();
    T = Letters.trainingState(Array.isArray(j) ? j : (j && j.words) || [], layout, lang, p.preferences, p.letters && p.letters[Letters.progressKey(lang, layout)]);
  } catch { status.textContent = "Your letters could not be loaded. Try again in a moment."; return; }
  const { order, rec, target } = T;
  const all = Letters.letterRows(rec, order, target);
  const stage = Letters.currentStage(rec, order, target);
  const rows = Letters.stageRows(all, stage);
  /* The keys of the map: a letter by its cap, and any other key of the
     stages switched on (a digit, a mark) by its own character. */
  const by = new Map(all.map((r) => [r.ch, r]));
  const esc = (c) => String(c).replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]);
  map.innerHTML = layoutRows(layout).map((row) => `<div class="train-map__row">${row.map((k) => {
    const r = by.get(String(k.ch || "")) || by.get(String(k.ch || "").toLowerCase());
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
  const [one, many] = Letters.STAGE_NOUN[stage];
  const lead = stage === "letters" ? "" : "Every letter is unlocked. ";
  const switched = t.switched ? ` This layout does not type ${languageName(t.from)}, so Training is in ${languageName(lang)}.` : "";
  /* A right-to-left letter is set apart, so the sentence around it
     keeps its order. */
  const iso = (c) => (/[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(c) ? `\u2068${c}\u2069` : c);
  /* The next-unlock estimate (release 40, P9; engine/next-letter.js):
     "Next letter in about 3 lessons.", once five lessons since the last
     letter opened give a rise to go on. */
  const est = next && Letters.keyStage(next) === "letters" ? nextLetterLine(lessonsToNextLetter(rec && rec.r)) : "";
  status.textContent = `${lead}${open.length} of ${rows.length} ${many} unlocked${focus ? `; the focus ${one} is ${iso(focus.ch)}` : ""}. ${next ? `${iso(next)} unlocks when the newest unlocked ${one} reaches ${sp(target.wpm)} and every unlocked ${one} ${target.acc}% accuracy.` : `Every ${one} is unlocked.`}${est ? ` ${est}` : ""} A lesson lasts ${len}.${switched}`;
}

function languageName(lang) {
  try { return new Intl.DisplayNames(["en"], { type: "language" }).of(lang) || lang; } catch { return lang; }
}
