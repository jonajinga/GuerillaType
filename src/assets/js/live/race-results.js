/* The parts of a race's results page under its list (release RR5a;
   plans/race-results.md, section 5): the gap to the racer beside you, and,
   for your own run, its figures, what each mistake cost and your keys by
   speed. Loaded only at a finish or a past race. Each is worked out from
   the run's own keystroke log by the walk Stats and the replay use
   (engine/metrics.js), so the same run says the same thing everywhere. */
import { analyseRun, mistakeCosts } from "../engine/metrics.js";
import { pressKeyboard } from "../viz/results-keyboard.js";
import { drawnLayout } from "../viz/keyboard-geometry.js";
import { getActive } from "../profiles.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { exactTime, gapTime, spokenTime } from "../util/exact-time.js";
import { accText } from "../social/place-list.js";
import { icon } from "../util/icons.js";

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};
const speed = (w) => speedText(Number(w) || 0, speedUnit());

/* The line under the verdict: how far you were from the racer ahead of you,
   or, first, from the one behind. A time between two runs typed for the
   race; a speed beside a recording, which was not (section 2). "" when
   there is nobody to name. */
export function gapLine(rows) {
  const counted = rows.filter((r) => r.figures !== false && r.counted !== false);
  const me = counted.findIndex((r) => r.you);
  if (me < 0 || counted.length < 2) return "";
  const mine = counted[me];
  if (mine.tied) {
    const level = counted.filter((r) => !r.you && r.place === mine.place).map((r) => r.handle);
    return `Level with ${level.length > 1 ? `${level.slice(0, -1).join(", ")} and ${level[level.length - 1]}` : level[0]}, to the thousandth of a second.`;
  }
  const other = me > 0 ? counted[me - 1] : counted[1];
  const word = me > 0 ? "behind" : "ahead of";
  if (mine.rec || other.rec || !(mine.ms > 0) || !(other.ms > 0)) return `${speed(Math.abs(mine.wpm - other.wpm))} ${word} ${other.handle}`;
  return `${gapTime(Math.abs(mine.ms - other.ms))} ${word} ${other.handle}`;
}

/* Go to the first key, as the room saw it: "0.6 s", and as it is said. */
export const startText = (ms) => secs(ms);
export const startWords = (ms) => `started ${secs(ms).replace(" s", "")} seconds after Go`;

/* The run's own figures. `entries` is the log ([key, ms] pairs). */
export function runFacts({ entries, text, ms }) {
  const o = { mode: "words", ms };
  const run = analyseRun(entries, text, { ...o, keepEvents: true });
  const costs = mistakeCosts(entries, text, o);
  /* Each key's middle time from the key before it, right keys only. */
  const gaps = new Map();
  let prev = null;
  for (const ev of run.events) {
    /* `k` is the key's place in the log. */
    const typed = entries[ev.k] && entries[ev.k][0];
    if (prev !== null && !ev.bs && ev.ok && typeof typed === "string") {
      const k = typed.toLowerCase();
      (gaps.get(k) || gaps.set(k, []).get(k)).push(ev.t - prev);
    }
    prev = ev.t;
  }
  const keys = new Map([...gaps].map(([k, a]) => { a.sort((x, y) => x - y); return [k, a[a.length >> 1]]; }));
  return { raw: run.raw, clean: run.cleanStretch, costs, keys };
}

const secs = (t) => `${(Math.round(t / 100) / 10).toFixed(1)} s`;

/* A row that opens in place: its name, and what it holds. The name stands
   alone (the owner, December 22, 2026: less text on cards). */
function fold(id, name, body) {
  const wrap = el("div", "race-fold");
  const b = el("button", "glist__row race-fold__row");
  b.type = "button";
  b.id = id;
  b.setAttribute("aria-expanded", "false");
  b.setAttribute("aria-controls", `${id}-body`);
  const label = el("span", "glist__label", name);
  const chev = el("span", "glist__chevron");
  chev.innerHTML = icon("chevron-down");
  b.append(label, chev);
  body.id = `${id}-body`;
  body.hidden = true;
  body.classList.add("race-fold__body");
  b.addEventListener("click", () => { body.hidden = !body.hidden; b.setAttribute("aria-expanded", body.hidden ? "false" : "true"); });
  wrap.append(b, body);
  return wrap;
}

/* yourRun({ id, wpm, acc, ms, startMs, facts, more }) -> the panel: a row
   that opens on a phone, and open beside the chart from 768 px. `more` is a
   button that opens the run's own card, or null. */
export function yourRun({ id, wpm, acc, ms, startMs = null, facts, more = null }) {
  const dl = el("dl", "race-figs");
  const add = (name, value, spoken) => {
    const d = el("div");
    const dd = el("dd", "", value);
    if (spoken) { dd.setAttribute("aria-label", spoken); dd.setAttribute("role", "text"); }
    d.append(el("dt", "", name), dd);
    dl.append(d);
  };
  add("Speed", speed(wpm));
  add("Raw speed", speed(facts.raw));
  add("Accuracy", accText(acc));
  add("Time", exactTime(ms), spokenTime(ms));
  if (Number.isFinite(startMs) && startMs !== null) add("Start", secs(startMs));
  add("Longest clean stretch", `${facts.clean.toLocaleString("en-US")} ${facts.clean === 1 ? "letter" : "letters"}`);
  const body = el("div");
  body.append(dl);
  if (more) body.append(more);
  const wrap = fold(id, "Your run", body);
  wrap.classList.add("race-your-run");
  wrap.prepend(el("h3", "race-your-run__title", "Your run"));
  return wrap;
}

/* mistakes({ id, facts, onAt }): what each fixed mistake cost, the dearest
   first; a press takes the replay to it. */
export function mistakes({ id, facts, onAt }) {
  const { list, total } = facts.costs;
  const body = el("div");
  if (!list.length) return fold(id, "Mistakes", (body.append(el("p", "race-fold__none", "You fixed no mistakes in this race.")), body));
  const ul = el("ul", "race-slips");
  for (const c of list) {
    const li = el("li");
    const b = el("button", "race-slips__row");
    b.type = "button";
    b.append(el("span", "race-slips__word", c.word), el("span", "race-slips__cost", `${secs(c.notice)} to notice, ${secs(c.fix)} to fix, ${speed(c.cost)}`));
    b.setAttribute("aria-label", `${c.word}: ${secs(c.notice)} to notice, ${secs(c.fix)} to fix, cost ${speed(c.cost)}. Play from there`);
    b.addEventListener("click", () => onAt(c.t));
    li.append(b);
    ul.append(li);
  }
  body.append(el("p", "race-fold__sum", `${list.length} ${list.length === 1 ? "mistake" : "mistakes"} cost you ${speed(total)}.`), ul);
  return fold(id, "Mistakes", body);
}

/* keysBySpeed({ id, facts }): your keys on your own layout, the darker the
   faster, and the slowest three in words, so the tint is never alone. Null
   when the layout has no drawing. */
export function keysBySpeed({ id, facts }) {
  const me = getActive() || {};
  const kb = pressKeyboard(drawnLayout(me.preferences, (me.settings && me.settings.layout) || "qwerty"));
  if (!kb || !facts.keys.size) return null;
  const times = [...facts.keys.values()];
  const fast = Math.min(...times), slow = Math.max(...times);
  const pic = el("div", "race-keys");
  pic.innerHTML = kb.svg;
  const groups = pic.querySelectorAll("svg > g");
  kb.caps.forEach((cap, k) => {
    const t = facts.keys.get(cap.kind === "space" ? " " : String(cap.base || "").toLowerCase());
    if (t === undefined || !groups[k]) return;
    groups[k].style.setProperty("--race-key", (slow > fast ? (slow - t) / (slow - fast) : 1).toFixed(2));
    groups[k].dataset.typed = "";
  });
  const legend = el("p", "race-keys__legend");
  legend.setAttribute("aria-hidden", "true");
  legend.append(el("span", "", "slower"), el("span", "", "faster"));
  const name = (k) => (k === " " ? "space" : k);
  const slowest = [...facts.keys].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const body = el("div");
  body.append(pic, legend, el("p", "race-keys__words", `Your slowest keys: ${slowest.map(([k, t]) => `${name(k)}, ${Math.round(t)} ms`).join("; ")}.`));
  return fold(id, "Keyboard", body);
}
