/* Change your layout (src/bridge.njk; engine/bridge.js, bridge-progress.js).
   The page keeps nothing of its own: the crossing is preferences.bridge, the
   layout typed on is settings.layout, and each is written by the site's one
   way of saving. */
import { getActive } from "../profiles.js";
import { writePreference, writeSetting } from "../util/pref-write.js";
import { LAYOUT_LIST, LAYOUT_FAMILIES, getLayout } from "../engine/layouts.js";
import { canCross, stepsBetween, stepId, isStep } from "../engine/bridge.js";
import { baseOf } from "../engine/own-layout.js";
import { bridgeOf, begin, newLetters, waitingLetters, standing, stepReady, toStep, PRESSES } from "../engine/bridge-progress.js";
import { mountLiveKeyboard, showLiveKeyboard } from "../viz/live-keyboard.js";
import { mountOwn } from "./own-layout-page.js";
import { patchKeyboardBox } from "./settings-keyboard.js";

const $ = (id) => document.getElementById(id);
const room = $("br-room");
const prefs = () => ((getActive() || {}).preferences) || {};
const layoutNow = () => ((getActive() || {}).settings || {}).layout || "qwerty";
const title = (id) => (getLayout(id) || {}).name || id;
const short = (id) => title(id).replace(/\s*\(.*\)\s*$/, "");
const list = (cs) => { const u = cs.map((c) => c.toLocaleUpperCase()); return u.length < 2 ? u.join("") : `${u.slice(0, -1).join(", ")}${u.length > 2 ? "," : ""} and ${u[u.length - 1]}`; };
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) { if (v == null || v === false) continue; if (k === "text") e.textContent = v; else if (k === "on") e.addEventListener(...v); else e.setAttribute(k, v === true ? "" : v); }
  for (const c of kids.flat()) if (c) e.append(c);
  return e;
}
const say = (t) => { $("br-line").textContent = t; };
const NO_ROOM = "This browser has no room left, so that was not kept.";

function board(id, letters = []) {
  mountLiveKeyboard(id, { shape: "staggered", labels: "lower", keys: "numbers", stage: {} });
  showLiveKeyboard(true);
  /* The letters this step moves are the ones marked, however the drawing got here. */
  for (const g of document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key--char")) g.classList.toggle("is-moved", letters.includes(g.dataset.base));
}
/* The crossing and the layout it is typed on, kept together. */
function keep(rec, layout) {
  const ok = writePreference("bridge", rec, { quiet: true }) && writeSetting("layout", layout);
  if (ok) patchKeyboardBox(); else say(NO_ROOM);
  return ok;
}

/* ---- before a crossing ---- */
let from = "", to = "", at = 0;
const crossable = (a) => LAYOUT_LIST.filter((l) => l.id !== a && getLayout(l.id) && canCross(getLayout(a), getLayout(l.id)));
function picker(id, label, choices, value, onPick) {
  const sel = h("select", { id, class: "br-select" });
  for (const f of LAYOUT_FAMILIES) { const ls = choices.filter((l) => l.family === f); if (ls.length) sel.append(h("optgroup", { label: f }, ls.map((l) => h("option", { value: l.id, text: l.name })))); }
  sel.value = value;
  sel.addEventListener("change", () => onPick(sel.value));
  return h("div", { class: "br-field" }, h("label", { for: id, text: label }), sel);
}
function drawStart(focus) {
  if (!from) { const l = baseOf(layoutNow()); from = getLayout(l) && !isStep(l) && crossable(l).length ? l : "qwerty"; }
  const choices = crossable(from);
  if (!choices.some((l) => l.id === to)) to = (choices.find((l) => l.id === "colemak") || choices.find((l) => l.id === "dvorak") || choices[0]).id;
  const steps = stepsBetween(getLayout(from), getLayout(to));
  at = Math.min(at, steps.length);
  const show = () => board(at ? stepId(from, to, at) : from, at ? steps[at - 1].moved : []);
  show();
  const line = () => say(at === 0 ? `${title(from)}, as it is.` : steps[at - 1].marks ? `Step ${at} of ${steps.length}: the marks move, and it is ${short(to)}.` : `Step ${at} of ${steps.length}: ${list(steps[at - 1].moved)} ${steps[at - 1].moved.length > 1 ? "reach their" : "reaches its"} new ${steps[at - 1].moved.length > 1 ? "places" : "place"}.`);
  const range = h("input", { type: "range", id: "br-steps", min: "0", max: String(steps.length), value: String(at) });
  range.addEventListener("input", () => { at = Number(range.value); show(); line(); });
  room.replaceChildren(
    h("div", { class: "br-field" }, h("label", { for: "br-steps", text: `${steps.length} steps, from ${short(from)} to ${short(to)}` }), range),
    h("div", { class: "br-pair" },
      picker("br-from", "You type on", LAYOUT_LIST.filter((l) => getLayout(l.id) && crossable(l.id).length), from, (v) => { from = v; at = 0; drawStart("br-from"); }),
      picker("br-to", "You want to type on", choices, to, (v) => { to = v; at = 0; drawStart("br-to"); })),
    h("button", { type: "button", class: "btn btn--primary br-main", id: "br-start", text: "Start with the first step", on: ["click", () => { if (keep(begin(from, to), stepId(from, to, 1))) draw(); }] }));
  room.append(h("button", { type: "button", class: "btn br-main", id: "br-own", text: "Make a layout of your own", on: ["click", () => drawOwn()] }));
  line();
  if (focus) $(focus).focus({ preventScroll: true });
}

/* ---- a layout of the person's own (pages/own-layout-page.js) ---- */
function drawOwn() {
  mountOwn({
    h, room, say, board, short, title, from: from || "qwerty",
    back: () => drawStart("br-own"),
    type: (id) => { if (writeSetting("layout", id)) { patchKeyboardBox(); return true; } say(NO_ROOM); return false; },
    cross: (a, b) => { if (keep(begin(a, b), stepId(a, b, 1))) draw(); },
  });
}

/* ---- during one ---- */
function stateOf(b, c) {
  const s = standing(b, c);
  if (s.ready) return "Ready";
  if (s.n < PRESSES) return `${s.n} of ${PRESSES} presses`;
  if (s.right < 0.95) return `${Math.round(s.right * 100)} percent right`;
  return "A little slow";
}
function drawCrossing(b, focus) {
  const letters = newLetters(b), wait = waitingLetters(b), marks = !letters.length, ready = stepReady(b), last = b.n === b.steps.length;
  /* A layout chosen elsewhere since: say so, and offer the way back. */
  const away = layoutNow() !== b.id;
  board(b.id, letters);
  say(away ? `You are at step ${b.n} of ${b.steps.length}, but you type on ${title(layoutNow())} now.`
    : marks ? `Step ${b.n} of ${b.steps.length}. Only the marks moved. This is ${short(b.to)}.`
      : `Step ${b.n} of ${b.steps.length}. ${list(letters)} moved.${wait.length ? ` ${list(wait)} ${wait.length > 1 ? "wait" : "waits"} where you see ${wait.length > 1 ? "them" : "it"}, and will move again.` : ""}`);
  const go = (n) => {
    const next = toStep(b, n);
    if (!next) { if (!keep(null, b.to)) return; say(`You have crossed. You type on ${title(b.to)} now.`); board(b.to); room.replaceChildren(h("a", { class: "btn btn--primary br-main", "data-start-key": "", id: "br-type", href: "/practice/", text: "Type on it" })); $("br-type").focus({ preventScroll: true }); return; }
    if (keep(next, stepId(b.from, b.to, n))) draw("br-practice");
  };
  const bar = h("progress", { class: "br-bar", max: String(b.steps.length), value: String(b.n), "aria-label": `Step ${b.n} of ${b.steps.length}` });
  const rows = letters.length ? h("ul", { class: "glist__rows br-letters" }, letters.map((c) => h("li", {}, h("div", { class: "glist__row" }, h("span", { class: "glist__label", text: c.toLocaleUpperCase() }), h("span", { class: "glist__value", text: stateOf(b, c) }))))) : null;
  const practice = away
    ? h("button", { type: "button", class: "btn btn--primary br-main", id: "br-practice", text: `Go back to step ${b.n}`, on: ["click", () => { if (writeSetting("layout", b.id)) { patchKeyboardBox(); draw("br-practice"); } else say(NO_ROOM); }] })
    : h("a", { class: `btn${ready ? "" : " btn--primary"} br-main`, "data-start-key": "", id: "br-practice", href: letters.length ? `/practice/?drill=you-keys&keys=${encodeURIComponent([...letters, ...wait].join(""))}` : "/practice/", text: letters.length ? `Practice ${list(letters)}` : "Practice" });
  const next = h("button", { type: "button", class: `btn${ready && !away ? " btn--primary" : ""} br-main`, id: "br-next", text: last ? `Finish: ${short(b.to)}` : ready ? "Next step" : "Next step anyway", on: ["click", () => go(b.n + 1)] });
  const small = (id, text, f) => h("button", { type: "button", class: "btn", id, text, on: ["click", f] });
  room.replaceChildren(...[bar, rows, h("div", { class: "br-pair" }, practice, next),
    h("div", { class: "br-small" }, b.n > 1 ? small("br-back", "Back a step", () => go(b.n - 1)) : null, small("br-stop", `Stop, and type on ${short(b.from)}`, () => { if (keep(null, b.from)) { from = b.from; to = b.to; at = 0; draw(); } }))].filter(Boolean));
  if (focus && $(focus)) $(focus).focus({ preventScroll: true });
}

function draw(focus) { const b = bridgeOf(prefs()); if (b) drawCrossing(b, focus); else drawStart(focus); }
draw();
window.addEventListener("pageshow", (e) => { if (e.persisted) draw(); });
