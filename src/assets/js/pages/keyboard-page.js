/* The workbench (release K3, rebuilt December 2026; src/keyboard.njk,
   plans/keyboards.md, "The workbench"). Draws the keyboard from the build
   being made, the nine rows and the sheet of builds, and keeps every change
   at once in preferences.keyboard (social/my-keyboard.js; keyboards/build.js
   and parts.js say what a build holds and how it combines with Settings).

   Nothing needs saving, and each change can be taken back with Undo, which
   keeps the last twenty in this visit. A build is deleted only after a
   question, asked in the same sheet, since that is gone for good. The line
   under the keyboard is typed with real keys and shows the build at work.

   TRYING. Any board, part, light or voice can be chosen, owned or not. One
   that is not owned is a trial: `trial` holds it, for this page alone. It is
   laid over the build for the drawing and the sound (viewer(), shownBuild())
   and is never written to the profile, so it cannot be kept, sent, shown to
   anyone or taken to a test. Buy buys it, by the same road as the Shop, and
   puts it on the build; Put back ends it, and so does choosing something the
   person has of the same kind, another build, or leaving the page. */

import { getActive } from "../profiles.js";
import { writePreference, writeSetting } from "../util/pref-write.js";
import { setSoundPrefs, soundPrefsOf, previewKeyboardKey, playMistake } from "../engine/sounds.js";
import { keyboardLook, drawnLayout } from "../viz/keyboard-geometry.js";
import { mountLiveKeyboard, showLiveKeyboard, highlightChar, markMistake, setKeyboardBuild, setKeyboardSize, setKeyboardStill, setKeyboardSkin, setKeyboardHeat, setKeyboardAlive, dressKeyboard, keyboardChange, seekKeyboard, setKeyboardWear } from "../viz/live-keyboard.js";
import { cleanLife, canPlay } from "../keyboards/life.js";
import { LAYOUT_LIST, LAYOUT_FAMILIES, layoutTitle, getLayout } from "../engine/layouts.js";
import { heatLetters } from "../viz/key-fade.js";
import { mountFnLayer, mountKnob } from "../keyboards/fn-layer.js";
import { JOBS, JOB_GROUPS, KNOBS, MAX_JOBS, keyJobsOf, withKeyJobs, actsAlone, canHold, isKey, keyTitle, jobsText, cleanKeyJobs } from "../keyboards/jobs.js";
import { ownJobs, readKeyJobs, showLayer } from "../keyboards/jobs-keys.js";
import * as jobsMod from "../keyboards/jobs-run.js";
import { setSoundOn } from "../util/sound-switch.js";
import { keyboardInfo, fillKeyboards, isBoard } from "../keyboards/draw.js";
import { speedUnit, speedValue } from "../util/speed-unit.js";
import { patchKeyboardBox } from "./settings-keyboard.js";
import { itemById, priceOf, GRADE_NAMES, FEATS } from "../engine/depot.js";
import { PART_KINDS, PART_NAMES, OWN_NAMES, LOOK_KINDS, BOARDS, partOf, partsOfKind, wornFor, formOf, withPart, withBoard, ownedSet } from "../keyboards/parts.js";
import { buildsNow, saveKeyboard, keyboardMark, restoreKeyboard, buyForKeyboard, coinsNow, readyCoins } from "../social/my-keyboard.js";
import { isFreeId, readPlaces, writePlaces, lineOf, FREE_MAX } from "../viz/free-board.js";
import { placesOf } from "../viz/board-forms.js";
import { freeNow, saveFree, newFreeId } from "../social/my-keyboard.js";
import { wearNow, cleanWear } from "../keyboards/wear.js";
import { motionAllowed } from "../util/motion.js";
import { mountFree } from "./keyboard-free.js";
import { borrow, notYours, kept } from "../keyboards/try-on.js";
import { canFeel, openMeasure } from "../keyboards/hand-measure.js";
import { stripPic, boardPic, lightPic, wearVars } from "../keyboards/swatches.js";
import { soundMuted } from "../util/sound-switch.js";
import { partnerItems } from "../engine/partner-keyboards.js";
import { boardName } from "../keyboards/draw.js";
import { stageFor, colorExtras } from "../keyboards/extras.js";
import { skinOf, skinOfValues, aliveOf } from "../keyboards/skin.js";
import { lentWords } from "../keyboards/desk-build.js";
import { knowDeskPartner } from "../keyboards/desk-partner.js";
import {
  FORMS, FEELS, DEPTHS, LEGEND_SIZES, LEGEND_POSITIONS, LIGHT_MODES, LIGHT_COLORS, BRIGHTNESS, BUILDS_MAX, SPEEDS, SOLD_LIGHTS, COLORED_LIGHTS, MOVING_LIGHTS,
  FORM_NAMES, FEEL_NAMES, DEPTH_NAMES, SIZE_NAMES, POSITION_NAMES, LIGHT_NAMES, COLOR_NAMES, BRIGHT_NAMES, SPEED_NAMES, LIGHT_CSS,
  resolveBuild, buildLook, describeBuild, withSetting, withActive, withNewBuild, withoutBuild, withName, startedOver, namesFor,
} from "../keyboards/build.js";

const $ = (id) => document.getElementById(id);
const LINE = "Pack my box with five dozen liquor jugs.";
const UNDO_MAX = 20;

const root = document.querySelector("[data-workbench]");
let editId = null;           // the build being made
let lifeDay = null;          // a day of the keyboard's life, while it is played
let trial = null;            // what is being tried and not owned: { kind, id }
let undo = [];               // what to put back, newest last (social/my-keyboard.js keyboardMark)
let boardId = "";            // the board of the build being made, or "" for the plain one
let lent = null;             // what a partner keyboard, as the board, lends to the build (keyboards/desk-build.js)
let pos = 0;                 // how far along the line to type on
let owned = new Set();       // the ids the person owns, read again at each redraw
let skinRun = 0;
/* The keyboard as it was last drawn: when a choice changes its colors, they
   cross it; when the board is another one, its keys come up in place. */
let dressed = null;
function dress(board, rec) {
  const now = { board: String(board || ""), colors: JSON.stringify([rec && rec.vars, rec && rec.artisan]) }, was = dressed;
  dressed = now;
  if (was && (was.board !== now.board || was.colors !== now.colors)) dressKeyboard(was.board !== now.board ? "board" : "colors");
}
let fnSwitch = false;        // the settings keys' layer, shown by the switch
let fn = null;               // the Fn layer on the drawn keyboard (keyboards/fn-layer.js)
let knob = null;             // the volume knob of a 75 percent board

const prefs = () => ((getActive() || {}).preferences) || {};
const layoutNow = () => ((getActive() || {}).settings || {}).layout || "qwerty";
const current = () => {
  const k = buildsNow();
  return k.builds.find((b) => b.id === editId) || k.builds.find((b) => b.id === k.active) || k.builds[0];
};
/* The person as the drawing and the sound should see them: with a trial, they
   have it, and Use the plain keyboard does not hide it. A copy; nothing of it
   is ever saved. */
function viewer() {
  const p = getActive() || {};
  if (!trial) return p;
  const at = new Date().toISOString(), lent = Object.fromEntries((trial.kind === "guest" ? trial.pub.parts : [trial.id]).map((id) => [id, { at, price: 0 }])), own = p.preferences || {};
  return { ...p, preferences: { ...own, plainKeyboard: false, ...(trial.kind === "guest" && trial.pub.free ? { freeBoards: { [trial.build.parts[0]]: trial.pub.free } } : {}) }, depot: { ...(p.depot || {}), bought: { ...((p.depot || {}).bought || {}), ...lent } } };
}
/* The build being made, with the trial laid over it. */
function shownBuild() {
  if (lifeDay) return { ...current(), parts: lifeDay.parts, settings: { ...current().settings, form: lifeDay.form || undefined } };
  const b = current();
  if (!trial) return b;
  if (trial.kind === "guest") return { ...b, parts: trial.build.parts, settings: trial.build.settings };
  let k = { active: b.id, builds: [b] };
  if (trial.kind === "board") k = withSetting(withBoard(k, b.id, trial.id), b.id, { keycaps: null });
  else k = withPart(k, b.id, trial.kind, trial.id);
  if (trial.kind === "keycaps") k = withSetting(k, b.id, { keycaps: null });
  if (trial.kind === "lights") k = withSetting(k, b.id, { light: { mode: partOf(trial.id).value } });
  return k.builds[0];
}
const seen = () => wornFor(viewer(), shownBuild());
const seenBuild = () => resolveBuild(viewer().preferences, shownBuild(), seen());
const worn = () => wornFor(getActive(), current());
/* The board and what it lends, read again at each redraw. */
function readBoard() { const w = worn(); boardId = w.ids.board || ""; lent = w.desk; }
const resolved = () => resolveBuild(prefs(), current(), worn());
const n = (v) => Number(v).toLocaleString("en-US");
/* A part's name as its row shows it: "Keycaps, olive and sand" is "Olive
   and sand" under Keycaps. */
const short = (p) => { const t = p.name.replace(/^[^,]+,\s*/, ""); return t.charAt(0).toUpperCase() + t.slice(1); };

function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === "text") e.textContent = v; else e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat()) if (c != null) e.append(c);
  return e;
}
const icon = (name) => {
  const src = $("wb-icons") && $("wb-icons").content.querySelector(`[data-icon="${name}"]`);
  const s = h("span", { class: "glist__check", "aria-hidden": "true" });
  if (src) s.innerHTML = src.innerHTML;
  return s;
};

/* ---- keeping a change ---- */
function keep(next, { canUndo = true } = {}) {
  const before = keyboardMark();
  if (!saveKeyboard(next)) { say("This browser has no room left, so that change was not kept.", true); return false; }
  undo = canUndo ? [...undo, before].slice(-UNDO_MAX) : [];
  patchKeyboardBox();
  return true;
}
/* What a change did, for a screen reader: the line is visually hidden, since the
   control that was pressed already shows the new value. An error is the one
   thing it shows (a second argument true). */
function say(text, error) { const s = $("wb-status"); if (!s) return; s.textContent = text; s.classList.toggle("visually-hidden", !error); }

/* Change one part of the build being made. */
function set(patch, announce, extra) {
  const next = withSetting(buildsNow(), current().id, patch);
  if (!next) return;
  if (extra) extra();
  if (!keep(next)) return;
  say(announce || "");
  refresh();
}

/* ---- the rows ---- */
function segField(list, value, names, onPick, label) {
  const seg = h("div", { class: "seg seg--full ap-seg", role: "group", "aria-label": label });
  for (const v of list) {
    const b = h("button", { type: "button", class: "seg__opt", "aria-pressed": v === value ? "true" : "false", "data-v": v, text: names[v] });
    b.addEventListener("click", () => onPick(v));
    seg.append(b);
  }
  return h("div", { class: "wb-field" }, h("p", { class: "wb-field__name", text: label, "aria-hidden": "true" }), seg);
}
function swatches(value, onPick, label, ids = LIGHT_COLORS) {
  const ul = h("ul", { class: "wb-swatches" });
  for (const v of ids) {
    const b = h("button", { type: "button", class: "wb-swatch", "aria-pressed": v === value ? "true" : "false", "aria-label": COLOR_NAMES[v], "data-v": v });
    const dot = h("span", { class: "wb-swatch__dot", "aria-hidden": "true" });
    dot.style.setProperty("--wb-dot", LIGHT_CSS[v]);
    b.append(dot);
    b.addEventListener("click", () => onPick(v));
    ul.append(h("li", {}, b));
  }
  return h("div", { class: "wb-field", role: "group", "aria-label": label }, h("p", { class: "wb-field__name", text: `${label}: ${COLOR_NAMES[value]}`, "aria-hidden": "true" }), ul);
}
function switchRow(id, label, on, onChange) {
  const input = h("input", { type: "checkbox", id, "aria-labelledby": id + "-name" });
  input.checked = on;
  input.addEventListener("change", () => onChange(input.checked));
  return h("ul", { class: "wb-choices" }, h("li", {}, h("label", { class: "glist__row", for: id }, h("span", { class: "glist__label", id: id + "-name", text: label }), h("span", { class: "switch" }, input, h("span", { class: "switch__track" })))));
}

/* A CHOICE is a picture with its name and how it stands: Free, Yours, In use,
   its price, or how it is earned. `c`: { v (its value or id), name, id (the
   thing in the Shop, or none for the site's own), on, pic (a node), pick() }. */
let coins = 0;
/* The coin's drawing cuts itself with ids of its own, so each copy gets its own. */
const coinMark = () => {
  const s = h("span", { class: "wb-pic__coin", "aria-hidden": "true" }), src = $("wb-icons").content.querySelector('[data-icon="coin"]'), id = `wb${++coins}`;
  if (src) s.innerHTML = src.innerHTML.replace(/\b(coin-[gc])-[a-z0-9]+\b/g, `$1-${id}`);
  return s;
};
const priceFor = (id) => { const it = itemById(id); return it ? priceOf(it) : null; };
const isTrial = (id) => !!trial && trial.id === id;
function standing(c) {
  const price = c.id && !owned.has(c.id) ? priceFor(c.id) : null;
  if (c.on && !(c.id && isTrial(c.id))) return { text: "In use" };
  if (c.id && !owned.has(c.id)) return price ? { text: `${n(price)}`, coin: true, said: `${n(price)} GuerillaCoin`, trying: isTrial(c.id) } : { text: FEATS[c.id] ? FEATS[c.id].how : "Not on sale", trying: isTrial(c.id) };
  return { text: c.id ? "Yours" : "Free" };
}
function choice(c, tag = "wb-pic") {
  const st = standing(c), state = h("span", { class: "wb-pic__state" });
  if (st.trying) state.append("Trying. ");
  if (st.coin) state.append(coinMark());
  state.append(st.text);
  const b = h("button", { type: "button", class: `${tag} wb-choice`, "aria-pressed": c.on ? "true" : "false", "data-v": c.v, "data-k": `${c.kind || ""}:${c.v}`, "aria-label": `${c.name}. ${st.trying ? "Trying. " : ""}${st.said || st.text}` },
    h("span", { class: "wb-pic__art", "aria-hidden": "true" }, c.pic || null), h("span", { class: "wb-pic__name", text: c.name }), state);
  if (c.id && !owned.has(c.id)) b.dataset.unowned = "";
  b.addEventListener("click", c.pick);
  return b;
}
function grid(label, list, cols = "") {
  const ul = h("ul", { class: `wb-grid${cols ? ` wb-grid--${cols}` : ""}` });
  for (const c of list) ul.append(h("li", {}, choice(c)));
  return h("div", { class: "wb-field", role: "group", "aria-label": label }, h("p", { class: "wb-field__name", text: label, "aria-hidden": "true" }), ul);
}
const portrait = (id) => h("span", { class: "kb-art wb-portrait", "data-kb": id, "data-kb-view": "portrait", "data-kb-width": "64" });
const nothing = () => h("span", { class: "wb-none" });

/* Choose a thing of a kind: what is the site's own or the person's is kept at
   once; anything else is tried. `keep` does the keeping. */
function choose(kind, id, name, keepIt) {
  if (id && !owned.has(id)) { startTrial(kind, id); return; }
  if (trial && (trial.kind === kind || trial.kind === "guest")) trial = null;
  keepIt();
}

/* Boards. A board of the person's own is built key by key (pages/keyboard-free.js). */
const boardRow = () => root.querySelector('details[data-part="board"]');
const free = mountFree({
  h, say, svg: $("tt-live-keyboard-svg"), layout: () => drawnLayout(prefs(), layoutNow()), buildId: () => current().id, mark: () => keyboardMark(),
  keep: (before) => { undo = [...undo, before].slice(-UNDO_MAX); patchKeyboardBox(); }, refresh: () => refresh(), redraw: () => drawParts(),
  open: () => boardRow().open && !trial, picker: selectField, seg: segField,
  measure: (on) => {
    if (!canFeel()) return h("p", { class: "wb-note", text: "On a tablet or a large phone, you can lay your hands on the screen here and have the keys set to your fingers." });
    const b = h("button", { type: "button", class: "btn wb-listen", id: "wb-hand-measure", text: "Measure my hands" });
    b.addEventListener("click", () => openMeasure({ h, dialog: $("wb-hands"), onDone: on }));
    return b;
  },
});
/* A board the person made has no name of its own: they are told apart by their order. */
const freeTitle = (id) => { const i = Object.keys(freeNow()).indexOf(id); return i > 0 ? `Your board ${i + 1}` : "Your board"; };
const boardShort = (id) => (isFreeId(id) ? freeTitle(id) : boardName(itemById(id)));
function boardChoices() {
  const now = trial && trial.kind === "board" ? trial.id : boardId;
  const one = (it) => ({ kind: "board", v: it.id, id: it.id, name: boardName(it), on: now === it.id, pic: boardPic(formOf(it.id)), pick: () => choose("board", it.id, boardName(it), () => pickBoard(it.id)) });
  const all = [...BOARDS, ...partnerItems()], mine = all.filter((x) => owned.has(x.id)), more = all.filter((x) => !owned.has(x.id) && (priceFor(x.id) || FEATS[x.id]));
  const plain = { kind: "board", v: "plain", name: OWN_NAMES.board, on: !now, pic: boardPic("", resolved().form), pick: () => choose("board", null, "", () => pickBoard(null)) };
  const own = Object.keys(freeNow()).map((id) => ({ kind: "board", v: id, id, name: freeTitle(id), on: now === id, pic: boardPic(id), pick: () => choose("board", id, freeTitle(id), () => pickBoard(id)) }));
  return [layoutField(), changeField(), ...free.fields(), grid("Your boards", [plain, ...own, ...mine.map(one)]),
    /* A whole keyboard has a form of its own; the plain one takes any of the seven shapes. */
    boardId ? null : grid("Shape", FORMS.map((f) => ({ kind: "form", v: f, name: FORM_NAMES[f], on: resolved().form === f, pic: boardPic("", f), pick: () => set({ form: f }, `Shape: ${FORM_NAMES[f]}.`) }))),
    more.length ? grid("More boards", more.map(one)) : null,
    root.dataset.shelf !== undefined ? h("a", { class: "wb-note wb-link", id: "wb-shelf", href: "/keyboard/shelf/", text: "Keyboards people made" }) : null];
}
/* The layout is a person's, not a build's: this is the choice Settings,
   Keyboard layout keeps, shown here because here the keys can be seen to go
   to their new places (viz/morph.js). */
const layoutName = layoutTitle;
function layoutField() {
  const sel = h("select", { id: "wb-layout", class: "wb-select" });
  for (const fam of LAYOUT_FAMILIES) {
    const list = LAYOUT_LIST.filter((l) => l.family === fam && l.id !== "numpad");
    if (list.length) sel.append(h("optgroup", { label: fam }, list.map((l) => h("option", { value: l.id, text: l.name }))));
  }
  /* A step of the bridge is not in the list, so it is shown by its own name. */
  if (![...sel.options].some((o) => o.value === layoutNow())) sel.prepend(h("option", { value: layoutNow(), text: layoutTitle(layoutNow()) }));
  sel.value = layoutNow();
  sel.addEventListener("change", () => {
    if (!writeSetting("layout", sel.value)) { say("This browser has no room left, so that change was not kept.", true); sel.value = layoutNow(); return; }
    patchKeyboardBox();
    refresh();
    const c = keyboardChange();
    say(`Layout: ${layoutName(sel.value)}.${c && c.layout ? ` ${movedWords(c)}` : ""}`);
  });
  return h("div", { class: "wb-field" }, h("label", { class: "wb-field__name", for: "wb-layout", text: "Layout you type on" }), sel, h("a", { class: "wb-note wb-link", id: "wb-bridge", href: "/lessons/layout/", text: "Learn a new one a few letters at a time" }));
}
const movedWords = (c) => (c.moved ? `${n(c.moved)} ${c.moved === 1 ? "key" : "keys"} moved, and ${n(c.stayed)} stayed.` : c.stayed ? "Every key stayed." : "Every key is new.");
/* After a change, what moved, and a slider back and forth through it. */
function changeField() {
  const c = keyboardChange();
  /* Not for each key moved on a board being built. */
  if (!c || (!c.layout && !trial && isFreeId(boardId))) return null;
  const input = h("input", { type: "range", id: "wb-change", min: "0", max: "100", value: "100", class: "wb-range" });
  input.addEventListener("input", () => { if (!seekKeyboard(Number(input.value) / 100)) input.disabled = true; });
  return h("div", { class: "wb-field" }, h("label", { class: "wb-field__name", for: "wb-change", text: "Back and forth through the change" }), input, c.layout ? h("p", { class: "wb-note", text: movedWords(c) }) : null);
}
/* A board has its own colors, so choosing one puts aside the plain keyboard
   of Settings and the build's ink and paper, as choosing its keycaps does. */
function pickBoard(id) {
  const b = current();
  let next = withBoard(buildsNow(), b.id, id);
  if (id) next = withSetting(next, b.id, { keycaps: null });
  if (id && prefs().plainKeyboard === true) writePreference("plainKeyboard", false, { quiet: true });
  if (!keep(next)) return;
  say(`Board: ${(id ? boardShort(id) : OWN_NAMES.board).toLowerCase()}.`);
  refresh();
}

/* Parts: each a choice among the site's own, which is free, and every part
   the Shop has. A part the person sold reads as the site's own, with its id
   kept in the build, so buying it again puts it back (keyboards/parts.js). */
function wear(kind, id, text) {
  const b = current();
  let next = withPart(buildsNow(), b.id, kind, id);
  if (kind === "keycaps") next = withSetting(next, b.id, { keycaps: id === "ink" ? "ink" : null });
  if (!next) return;
  /* A part that changes how the keys look shows at once, so it also puts
     the plain keyboard of Settings aside, as choosing a board does. */
  const unplain = (id && id !== "ink" && LOOK_KINDS.includes(kind)) || (kind === "keycaps" && id === "board");
  if (unplain && prefs().plainKeyboard === true) writePreference("plainKeyboard", false, { quiet: true });
  if (!keep(next)) return;
  say(text);
  refresh();
}
/* The keycaps a board came with. */
const BOARD_CAPS = "The board's own";
const nowOf = (kind) => (trial && trial.kind === kind ? trial.id : worn().ids[kind] || "");
const ownCaps = (r) => !!boardId && r.keycaps !== "ink" && prefs().plainKeyboard !== true;
function partChoices(kind, r, picOf) {
  const now = nowOf(kind), out = [];
  if (kind === "keycaps") {
    out.push({ kind, v: "ink", name: "Ink and paper", on: !now && !ownCaps(r), pic: picOf(null, "ink"), pick: () => choose(kind, null, "", () => wear(kind, "ink", "Keycaps: ink and paper.")) });
    if (boardId) out.push({ kind, v: "board", name: BOARD_CAPS, on: !now && ownCaps(r), pic: picOf(null, "board"), pick: () => choose(kind, null, "", () => wear(kind, "board", "Keycaps: the board's own.")) });
  } else out.push({ kind, v: "own", name: OWN_NAMES[kind], on: !now, pic: picOf(null), pick: () => choose(kind, null, "", () => wear(kind, null, `${PART_NAMES[kind]}: ${OWN_NAMES[kind].toLowerCase()}.`)) });
  const all = partsOfKind(kind);
  for (const p of [...all.filter((x) => owned.has(x.id)), ...all.filter((x) => !owned.has(x.id))]) out.push({ kind, v: p.id, id: p.id, name: short(p), on: now === p.id, pic: picOf(p), pick: () => choose(kind, p.id, short(p), () => wear(kind, p.id, `${PART_NAMES[kind]}: ${short(p)}.`)) });
  return out;
}
/* The build as a solid thing, turned in the light (keyboards/depth.js), in the
   colors the drawing has now. Its code loads when it is asked for. */
let depth = null;
const DEPTH_VIEWS = { above: [0, 1.5], typing: [0, 0.62], side: [-1.15, 0.32] };
function depthButton() {
  const b = h("button", { type: "button", class: "btn wb-listen", id: "wb-depth-open", text: "See it in the light" });
  b.addEventListener("click", openDepth);
  return b;
}
/* What the solid is made from: the keys, their colors, and the stuff of the case. */
function solidNow() {
  const svg = $("tt-live-keyboard-svg"), who = viewer(), p = who.preferences || {}, w = seen(), base = keyboardLook(p);
  const fill = (sel, dflt) => { const e = svg.querySelector(sel); return e ? getComputedStyle(e).fill : dflt; };
  const a = fill(".live-kb__key--char .live-kb__cap"), colors = { a, m: fill(".live-kb__key--mod .live-kb__cap", a), s: fill(".live-kb__key--space .live-kb__cap", a), x: fill('.live-kb__key[data-accent] .live-kb__cap, .live-kb__key[data-key="_enter"] .live-kb__cap', a), case: fill(".live-kb__case", "#888") };
  const look = { ...buildLook(p, { ...base, keys: base.keys === "letters" ? "numbers" : base.keys }, shownBuild(), w), labels: "lower" };
  readCase();
  return { layout: drawnLayout(p, layoutNow()), look, colors, material: caseKind, mat: w.values.mat ? getComputedStyle($("tt-live-keyboard")).getPropertyValue("--kb-mat").trim() || "#444" : "", ground: matchMedia("(prefers-color-scheme: dark)").matches || /dark/.test(getComputedStyle(document.documentElement).colorScheme.split(" ")[0]) ? 0.16 : 0.8 };
}
async function openDepth() {
  const dlg = $("wb-depth"), solid = solidNow();
  dlg.showModal();
  let mod = null;
  try { mod = await import("../keyboards/depth.js"); } catch { /* said below */ }
  if (!dlg.open) return;
  depth = mod && mod.mountDepth($("wb-depth-glass"), solid, { still: !motionAllowed() });
  if (!depth) { dlg.close(); say("This browser cannot draw it in depth. The flat drawing shows every color.", true); return; }
  $("wb-depth-glass").focus({ preventScroll: true });
}
/* Make it real (pages/make-real.js): the keyboard's files, for paper, a printer
   and a phone. */
let real = null;
async function openReal() {
  $("wb-builds").close();
  if (trial) putBack();
  try { real = real || await import("./make-real.js").then((m) => { m.mountReal({ $, say, name: () => current().name, places: placesNow, solid: () => { const b = solidNow(); return { ...b, look: { ...b.look, keys: "full" } }; }, picture: () => ({ host: $("tt-live-keyboard"), svg: $("tt-live-keyboard-svg") }), take: takeBoard }); return m; }); } catch { say("That could not be opened. Check your connection and try again.", true); return; }
  $("wb-real-note").textContent = "";
  $("wb-real").showModal();
}
/* Where the keys of the board on the workbench stand. */
function placesNow() { const f = seen().form; return (isFreeId(f) && readPlaces(lineOf(f))) || placesOf(f, drawnLayout(prefs(), layoutNow())); }
/* A board from a file, worn at once and kept with the person's own. Says what went wrong, or nothing. */
function takeBoard(places) {
  const before = keyboardMark();
  if (!saveFree(newFreeId(), writePlaces(places), current().id)) return Object.keys(freeNow()).length >= FREE_MAX ? `You have ${FREE_MAX} boards of your own. Delete one to open another.` : "That board has too few keys, too many, or keys far from the rest. A board has 10 to 120.";
  undo = [...undo, before].slice(-UNDO_MAX); patchKeyboardBox(); refresh();
  return "";
}
$("wb-depth").addEventListener("close", () => { if (depth) depth.close(); depth = null; const old = $("wb-depth-glass"), fresh = old.cloneNode(false); old.replaceWith(fresh); });
for (const b of document.querySelectorAll("[data-depth-view]")) b.addEventListener("click", () => depth && depth.view(...DEPTH_VIEWS[b.dataset.depthView]));
/* Its life, from the first day it was changed to now: each day's keyboard in
   turn, moving into the next (keyboards/life.js, viz/morph.js). */
let lifeRun = 0;
async function playLife() {
  const mine = ++lifeRun, days = cleanLife(prefs().keyboardLife), wait = (ms) => new Promise((r) => setTimeout(r, ms)), told = (d) => new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  $("wb-life").setAttribute("aria-pressed", "true");
  for (const day of days) { if (mine !== lifeRun) return; lifeDay = day; drawKeyboard(); say(`${told(day.d)}.`, false); $("wb-life-day").textContent = told(day.d); await wait(1500); }
  if (mine === lifeRun) stopLife("That is your keyboard today.");
}
function stopLife(words) { lifeRun++; lifeDay = null; drawKeyboard(); const b = $("wb-life"); if (b) { b.setAttribute("aria-pressed", "false"); $("wb-life-day").textContent = ""; } if (words) say(words); }
function lifeField() {
  if (!canPlay(prefs().keyboardLife)) return null;
  const b = h("button", { type: "button", class: "btn wb-listen", id: "wb-life", "aria-pressed": lifeDay ? "true" : "false", text: "Play its life" });
  b.addEventListener("click", () => (lifeDay ? stopLife("Stopped.") : playLife()));
  return h("div", { class: "wb-pair" }, b, h("span", { class: "wb-note wb-life-day", id: "wb-life-day", "aria-hidden": "true" }));
}
/* The same caps, new again. */
function freshCaps() {
  const b = h("button", { type: "button", class: "btn wb-listen", id: "wb-wear-new", text: "Make them new again" });
  b.addEventListener("click", () => { writePreference("capWear", null, { quiet: true }); say("Your keycaps are new again."); refresh(); });
  return b;
}
/* A strip of three caps in a case, in the colors the choice would give. */
function capsStrip(over) {
  const v = seen().values, r = seenBuild(), pic = stripPic();
  skinOfValues({ board: r.keycaps === "ink" && !v.keycaps ? "" : v.board, keycaps: v.keycaps, case: v.case, ...over }).then((rec) => { wearVars(pic, rec); pic.classList.toggle("wb-mini--plain", !rec || !Object.keys(rec.vars).length); }).catch(() => {});
  return pic;
}
const valueOf = (kind) => { const w = worn().ids[kind]; return w ? short(partOf(w)) : OWN_NAMES[kind]; };
const lowFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);

const PARTS = {
  board: { value: (r) => (boardId ? boardShort(boardId) : r.form === "staggered" ? OWN_NAMES.board : FORM_NAMES[r.form]), body: () => boardChoices() },
  case: { value: () => valueOf("case"), body: (r) => [grid("Case", partChoices("case", r, (p) => capsStrip({ case: p ? p.value : "" }))), h("div", { class: "wb-pair" }, depthButton()), lifeField()] },
  keycaps: {
    value: (r) => (worn().ids.keycaps ? valueOf("keycaps") : ownCaps(r) ? BOARD_CAPS : "Ink and paper") + (worn().ids.profile ? `, ${lowFirst(valueOf("profile"))}` : ""),
    body: (r) => [
      grid("Colors", partChoices("keycaps", r, (p, own) => capsStrip(p ? { keycaps: p.value } : { keycaps: "", board: own === "board" ? boardId : "" }))),
      grid("Profile", partChoices("profile", r, (p) => (p ? portrait(p.id) : nothing()))),
      switchRow("wb-wear", "Let the keycaps wear", prefs().capWearOff !== true, (on) => { writePreference("capWearOff", !on, { quiet: true }); say(on ? "Your keycaps take a slight shine where you type most." : "Your keycaps stay as new."); refresh(); }),
      Object.keys(cleanWear(prefs().capWear).n).length ? h("div", { class: "wb-pair" }, freshCaps()) : null,
    ],
  },
  legends: {
    value: (r) => `${SIZE_NAMES[r.legend.size]}, ${POSITION_NAMES[r.legend.position].toLowerCase()}`,
    body: (r) => [
      segField(LEGEND_SIZES, r.legend.size, SIZE_NAMES, (v) => set({ legend: { size: v } }, `Legend size: ${SIZE_NAMES[v]}.`), "Size"),
      segField(LEGEND_POSITIONS, r.legend.position, POSITION_NAMES, (v) => set({ legend: { position: v } }, `Legend position: ${POSITION_NAMES[v]}.`), "Position"),
      switchRow("wb-shifted", "Shift marks", r.legend.shifted, (on) => set({ legend: { shifted: on } }, `Shift marks ${on ? "on" : "off"}.`)),
    ],
  },
  keys: {
    value: () => (worn().ids.artisan ? `${valueOf("artisan")} on Escape` : "None"),
    body: (r) => [...jobFields(), grid("On Escape", partChoices("artisan", r, (p) => (p ? portrait(p.id) : nothing())))],
  },
  lights: {
    value: (r) => LIGHT_NAMES[r.light.mode],
    body: () => {
      const r = seenBuild(), m = r.light.mode, glow = m !== "off" && m !== "next";
      return [
        grid("Light", LIGHT_MODES.map((v) => {
          const part = soldPart(v), id = part && !deskLight(v) ? part.id : "";
          return { kind: "lights", v, id, name: LIGHT_NAMES[v], on: v === m, pic: lightPic(v), pick: () => choose("lights", id, LIGHT_NAMES[v], () => chooseLight(v)) };
        }), "four"),
        COLORED_LIGHTS.includes(m) ? swatches(r.light.color, (v) => set({ light: { color: v } }, `Light color: ${COLOR_NAMES[v]}.`), m === "wave" ? "First color" : "Color") : null,
        m === "wave" ? swatches(r.light.color2, (v) => set({ light: { color2: v } }, `Second color: ${COLOR_NAMES[v]}.`), "Second color") : null,
        glow ? segField(BRIGHTNESS, r.light.brightness, BRIGHT_NAMES, (v) => set({ light: { brightness: v } }, `Brightness: ${BRIGHT_NAMES[v]}.`), "Brightness") : null,
        MOVING_LIGHTS.includes(m) ? segField(SPEEDS, r.light.speed, SPEED_NAMES, (v) => set({ light: { speed: v } }, `Speed: ${SPEED_NAMES[v]}.`), "Speed") : null,
        switchRow("wb-under", "Underglow", !!r.underglow, (on) => set({ underglow: on ? (r.underglow || "accent") : null }, `Underglow ${on ? "on" : "off"}.`)),
        r.underglow ? swatches(r.underglow, (v) => set({ underglow: v }, `Underglow color: ${COLOR_NAMES[v]}.`), "Underglow color") : null,
      ];
    },
  },
  voice: {
    value: () => {
      if (!worn().ids.voice && lent && lent.voice) { const vp = partsOfKind("voice").find((x) => x.value === lent.voice); if (vp) return `${short(vp)}, from the board`; }
      return valueOf("voice");
    },
    body: (r) => {
      const ul = h("ul", { class: "wb-voices" });
      for (const c of partChoices("voice", r, () => null)) {
        const hear = h("button", { type: "button", class: "btn wb-hear", "aria-label": `Hear ${c.name}`, "data-hear": c.v }, h("span", { text: "Hear it" }));
        hear.prepend(iconOf("volume-2"));
        hear.addEventListener("click", () => hearVoice(c.id ? partOf(c.id).value : (lent && lent.voice) || "", c.name));
        ul.append(h("li", { class: "wb-voice" }, choice(c, "wb-voice__pick"), hear));
      }
      return [h("div", { class: "wb-field", role: "group", "aria-label": "Voice" }, h("p", { class: "wb-field__name", text: "Voice", "aria-hidden": "true" }), ul),
        h("p", { class: "wb-note", text: "Hear it plays a few keys in that voice, with Sound on or off." }),
        keysHeard() ? switchRow("wb-inTests", "Hear it in your tests too", prefs().soundTheme === "keyboard", soundInTests) : null];
    },
  },
  extras: {
    value: () => { const on = ["cable", "rest", "mat"].filter((k) => worn().ids[k]).map((k) => `${lowFirst(valueOf(k))} ${k}`); return on.length ? on.join(", ").replace(/^./, (c) => c.toUpperCase()) : "None"; },
    body: (r) => [...["cable", "rest", "mat"].map((k) => grid(PART_NAMES[k], partChoices(k, r, (p) => (p ? portrait(p.id) : nothing())))),
      h("p", { class: "wb-note", text: "Extras show here, on your public page, and in a saved picture. Under your typing text there is the keyboard alone." })],
  },
  feel: {
    value: (r) => `${FEEL_NAMES[r.feel]}, ${DEPTH_NAMES[r.depth].toLowerCase()}`,
    body: (r) => [
      h("a", { class: "wb-note wb-link", id: "wb-hands-link", href: "/keyboard/your-hands/", text: "Set the keys to your hands" }),
      segField(FEELS, r.feel, FEEL_NAMES, (v) => set({ feel: v }, `Feel: ${FEEL_NAMES[v]}.`), "Feel"),
      segField(DEPTHS, r.depth, DEPTH_NAMES, (v) => set({ depth: v }, `Depth: ${DEPTH_NAMES[v]}.`), "Depth"),
    ],
  },
};
const iconOf = (name) => { const s = h("span", { class: "wb-ico", "aria-hidden": "true" }), src = $("wb-icons").content.querySelector(`[data-icon="${name}"]`); if (src) s.innerHTML = src.innerHTML; return s; };

const soldPart = (mode) => partsOfKind("lights").find((p) => p.value === mode) || null;
/* The light a partner keyboard names plays with it, owned or not, while the build leaves its light unset. */
const deskLight = (mode) => !!(lent && lent.lights && lent.lights.mode === mode && soldPart(mode));
function chooseLight(mode, text) {
  const b = current(), part = soldPart(mode);
  /* Choosing the board's own light, which is not bought, hands the choice back to the board: the build leaves its light unset and follows it. */
  const fromDesk = !!part && !owned.has(part.id) && deskLight(mode);
  let next = withSetting(buildsNow(), b.id, { light: { mode: fromDesk ? null : mode } });
  if (next) next = withPart(next, b.id, "lights", part && !fromDesk ? part.id : null);
  if (!next || !keep(next)) return;
  say(text || `Lights: ${LIGHT_NAMES[mode]}.`);
  refresh();
}

/* ---- trying ---- */
const nameOfThing = (id) => (isBoard(id) ? boardShort(id) : withKind(partOf(id)));
/* "Case, walnut with dovetails" is "walnut case with dovetails". */
const NOUN = { keycaps: "keycaps", case: "case", profile: "profile", cable: "cable", rest: "wrist rest", mat: "mat", voice: "voice", lights: "light" };
function withKind(p) {
  const t = p.name.replace(/^[^,]+,\s*/, ""), noun = NOUN[p.kind];
  if (!noun) return t;
  const i = t.indexOf(" with ");
  return i > 0 ? `${t.slice(0, i)} ${noun}${t.slice(i)}` : `${t} ${noun}`;
}
const tryName = (id) => { const t = nameOfThing(id); return isBoard(id) && !/keyboard|board$/i.test(t) ? `the ${lowFirst(t)} board` : `the ${lowFirst(t).replace(/^(the|a) /, "")}`; };
function startTrial(kind, id) {
  trial = { kind, id };
  say(`Trying ${tryName(id)}. It is not yours, and nothing is saved.`);
  refresh();
  if (kind === "voice") hearVoice(partOf(id).value);
}
function putBack(text) {
  if (!trial) return;
  trial = null;
  say(text || "Put back. Your build is as it was.");
  refresh();
}
function drawTrying() {
  const box = $("wb-trying");
  box.hidden = !trial;
  $("wb-keep").hidden = !trial || trial.kind !== "guest";
  if (!trial) return;
  if (trial.kind === "guest") {
    const rest = notYours(trial, owned), names = rest.map((id) => nameOfThing(id));
    $("wb-buy").hidden = $("wb-earn").hidden = true;
    $("wb-trying-line").replaceChildren(h("b", { text: `Trying ${guestName()}.` }), rest.length ? ` ${rest.length === 1 ? "One part is" : `${n(rest.length)} parts are`} not yours: ${names.map(lowFirst).join(", ")}. Keep it, and the rest is a build of your own.` : " Keep it, and it is a build of your own.");
    return;
  }
  const price = priceFor(trial.id), feat = FEATS[trial.id], line = $("wb-trying-line"), buy = $("wb-buy"), earn = $("wb-earn");
  const short$ = price ? price - coinsNow() : 0;
  const name = tryName(trial.id);
  line.replaceChildren(h("b", { text: `Trying ${name}.` }), ` ${price ? `${n(price)} coins.${short$ > 0 ? ` You need ${n(short$)} more.` : ""}` : feat ? `${feat.how}, never sold.` : "Not on sale today."}`);
  buy.hidden = !price || short$ > 0;
  buy.textContent = price ? `Buy for ${n(price)}` : "";
  earn.hidden = !price || short$ <= 0;
}
const guestName = () => (trial.by ? `${trial.by}'s keyboard` : "another person's keyboard");
/* Keep a lent keyboard as a build of one's own (keyboards/try-on.js). */
function keepGuest() {
  const g = trial, before = keyboardMark(); if (!g || g.kind !== "guest") return;
  const made = kept(buildsNow(), g, owned);
  if (!made) { say("You have six builds. Delete one to keep this one.", true); return; }
  if (g.pub.free && Object.keys(freeNow()).length >= FREE_MAX) { say(`You have ${FREE_MAX} boards of your own. Delete one to keep this one.`, true); return; }
  if (!saveKeyboard(made.kb) || (g.pub.free && !saveFree(newFreeId(), g.pub.free, made.id))) { restoreKeyboard(before); say("This browser could not save that. Try again.", true); return; }
  trial = null; editId = made.id; undo = [...undo, before].slice(-UNDO_MAX); patchKeyboardBox(); refresh();
  say(`Kept as ${current().name}. It is a build of your own.`); $("wb-name").focus({ preventScroll: true });
}
let buying = false;
async function buyTrial() {
  if (!trial || buying) return;
  const was = trial, name = tryName(was.id);
  buying = true; $("wb-buy").disabled = true;
  let r;
  try { r = await buyForKeyboard(itemById(was.id)); } finally { buying = false; $("wb-buy").disabled = false; }
  if (!r.ok) { say(r.reason === "short" ? "You do not have enough coins for that yet. Nothing was spent." : r.reason === "service" ? `${r.text} Nothing was spent.` : "This browser could not save that, so nothing was spent. Try again.", true); refresh(); return; }
  owned = ownedSet(getActive());
  if (trial === was) trial = null;
  const b = current(), p = partOf(was.id);
  if (was.kind === "board") pickBoard(was.id);
  else if (was.kind === "lights") chooseLight(p.value);
  else wear(was.kind, was.id, "");
  say(`Bought ${name}. It is on ${b.name}. You have ${n(coinsNow())} coins.`);
  const btn = document.querySelector(`#wb-rows [data-k="${was.kind}:${was.kind === "lights" ? p.value : was.id}"]`);
  (btn || $("wb-name")).focus({ preventScroll: true });
}

/* A few keys in a voice, on the drawing and in the ear, with Sound on or off:
   the press asked for it, and it changes nothing that is kept. */
let hearing = 0;
async function hearVoice(tone) {
  const mine = ++hearing;
  readCase();
  try {
    const m = await import("../keyboards/showcase.js");
    await m.sampleHeard({ feel: seenBuild().feel, material: caseKind, tone }, volumeNow() || 0.5, "typing", () => mine === hearing);
  } catch { say("The sound could not be played here.", true); }
  if (mine === hearing) { syncSound(); highlightChar(LINE[pos] || null); }
}
/* The key sound of a person's tests: this keyboard's own, or Click. */
function soundInTests(on) {
  writePreference("soundTheme", on ? "keyboard" : "click");
  syncSound();
  say(on ? "Your tests sound like your keyboard." : "Your tests use the Click sound. Settings, Sound has the rest.");
}
function drawSoundLine() {
  const on = keysHeard();
  $("wb-sound-line").hidden = on;
  $("wb-sound").checked = on;
}

/* One line, under the build's name, when a partner keyboard, as the board, lends
   this build something it leaves unset (release K9). The keyboard's name is
   the partner's data, set here as text. */
function drawDeskNote() {
  const note = $("wb-desk-note");
  if (!note) return;
  const words = lentWords(lent, current().settings, worn());
  note.hidden = !words.length;
  note.textContent = words.length ? `Unset parts follow the ${lent.name}.` : "";
}

/* Rows keep their open state while a choice redraws them. */
function drawParts() {
  const r = resolved();
  drawDeskNote();
  for (const d of root.querySelectorAll("details[data-part]")) {
    const part = PARTS[d.dataset.part];
    d.querySelector("[data-value]").textContent = part.value(r);
    if (!d.open && d.dataset.drawn === "1") { d.dataset.stale = "1"; continue; }
    fillPart(d, part, r);
  }
}
function fillPart(d, part, r) {
  const body = d.querySelector("[data-body]");
  const had = document.activeElement && body.contains(document.activeElement) ? document.activeElement : null;
  const key = had ? (had.dataset.k ? `[data-k="${had.dataset.k}"]` : had.dataset.hear ? `[data-hear="${had.dataset.hear}"]` : had.dataset.v ? `[data-v="${had.dataset.v}"]` : had.id ? `#${had.id}` : "") : "";
  body.replaceChildren(...part.body(r).flat().filter(Boolean));
  d.dataset.drawn = "1"; delete d.dataset.stale;
  if (key) { const again = body.querySelector(`${key}`); if (again) again.focus({ preventScroll: true }); }
  if (body.querySelector("[data-kb]")) fillKeyboards(body);
}
for (const d of root.querySelectorAll("details[data-part]")) {
  if (d.dataset.part === "board") d.addEventListener("toggle", () => free.paint());
  d.addEventListener("toggle", () => { if (d.open && d.dataset.stale === "1") fillPart(d, PARTS[d.dataset.part], resolved()); });
}

/* ---- the keyboard ---- */
function drawKeyboard() {
  const who = viewer(), p = who.preferences || {}, r = seenBuild(), b = shownBuild(), w = seen();
  const base = keyboardLook(p);
  /* Every legend shows here: the fading keyboard needs a run's learning.
     The number row always shows, since the settings keys live on it. */
  const look = { ...buildLook(p, { ...base, keys: base.keys === "letters" ? "numbers" : base.keys }, b, w), stage: stageFor(w.values), labels: base.labels === "fading" ? "lower" : base.labels };
  const layout = lifeDay && getLayout(lifeDay.layout) ? lifeDay.layout : drawnLayout(p, layoutNow());
  mountLiveKeyboard(layout, look);
  /* Heat reads the profile's key numbers once, as a run does. */
  try { setKeyboardHeat(heatLetters(getActive(), layout)); } catch { setKeyboardHeat({}); }
  setKeyboardBuild(r);
  setKeyboardSize(1);
  setKeyboardStill(p.keyboardStill === true);
  /* What the build wears as colors and as an artisan key: the build's parts
     over its board over the plain one (keyboards/skin.js). */
  const run = ++skinRun;
  skinOf(who, b).then((rec) => { if (run !== skinRun) return; dress(look.board, rec); setKeyboardSkin(rec); wearVars($("wb-rows"), rec); }).catch(() => {});
  /* What is alive in the board (release K8): it plays here between runs. */
  setKeyboardAlive(aliveOf(who, b));
  colorExtras($("tt-live-keyboard"), w.values);
  /* Caps that are only being tried are new. */
  setKeyboardWear(trial && ["board", "keycaps", "profile", "guest"].includes(trial.kind) ? null : wearNow(p, w));
  showLiveKeyboard(true);
  highlightChar(LINE[pos] || null);
  drawFn();
  const names = PART_KINDS.filter((k) => w.ids[k]).map((k) => `${PART_NAMES[k].toLowerCase()} ${short(partOf(w.ids[k])).toLowerCase()}`);
  if (w.ids.board) names.unshift(`board ${boardShort(w.ids.board).toLowerCase()}`);
  $("wb-describe").textContent = `${describeBuild(r, { keys: "Press keys on the line below to see it at work.", parts: names })}${trial ? ` Trying ${trial.kind === "guest" ? guestName() : tryName(trial.id)}.` : ""}`;
  const svg = $("tt-live-keyboard-svg");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-labelledby", "wb-describe");
}

/* ---- the keys with jobs, and the knob (keyboards/jobs.js) ---- */
const clamp01 = (v) => Math.max(0, Math.min(1, Math.round(v * 100) / 100));
const volumeNow = () => (typeof prefs().soundVolume === "number" ? prefs().soundVolume : 0.5);
/* The light a person may use, in the list's order: the free ones and the sold ones they own. */
const usableLights = () => LIGHT_MODES.filter((m) => { const part = soldPart(m); return !part || owned.has(part.id) || deskLight(m); });
const jobsNow = () => keyJobsOf(prefs());
/* Do a key's jobs here: the lights are those of the build being made, and the
   rest is done as on any page (keyboards/jobs-run.js). */
async function doJobs(list) {
  const words = [];
  for (const id of list) {
    const r = seenBuild();
    if (id === "dim" || id === "lit") {
      const at = BRIGHTNESS.indexOf(r.light.brightness) + (id === "dim" ? -1 : 1), v = BRIGHTNESS[Math.max(0, Math.min(BRIGHTNESS.length - 1, at))];
      set({ light: { brightness: v } }, `Brightness: ${BRIGHT_NAMES[v]}.`);
      words.push(`Brightness: ${BRIGHT_NAMES[v].toLowerCase()}.`);
    } else if (id === "prev" || id === "next") {
      const all = usableLights(), at = all.indexOf(r.light.mode), v = all[(Math.max(0, at) + (id === "prev" ? all.length - 1 : 1)) % all.length];
      if (trial && trial.kind === "lights") trial = null;
      chooseLight(v, `Lights: ${LIGHT_NAMES[v]}.`);
      words.push(`Lights: ${LIGHT_NAMES[v].toLowerCase()}.`);
    } else if (id === "on") { await turnSoundOn(true); words.push("Sound on."); }
    else if (id === "off") { writePreference("soundMuted", true, { quiet: true }); syncSound(); drawSoundLine(); if (knob) knob.refresh(); words.push("Sound off."); }
    else {
      const w = await jobsMod.runJobs([id]);
      if (w) words.push(w);
      syncSound(); drawSoundLine(); if (knob) knob.refresh();
    }
  }
  say(words.join(" "));
}
ownJobs({ run: doJobs, onHold: (on) => fn && fn.setSwitch(on || fnSwitch) });

/* The knob turns one thing, chosen under Single keys. */
const knobGet = () => { const k = jobsNow().knob; if (k === "light") return BRIGHTNESS.indexOf(seenBuild().light.brightness) / (BRIGHTNESS.length - 1); return k === "volume" ? volumeNow() : jobsMod.KNOB[k].get(); };
function knobSet(v) {
  const k = jobsNow().knob;
  if (k === "light") { const b = BRIGHTNESS[Math.round(v * (BRIGHTNESS.length - 1))]; if (b !== seenBuild().light.brightness) set({ light: { brightness: b } }, `Brightness: ${BRIGHT_NAMES[b]}.`); return; }
  if (k === "volume") { writePreference("soundVolume", clamp01(v), { quiet: true }); syncSound(); say(`Volume: ${Math.round(v * 100)} percent.`); return; }
  jobsMod.KNOB[k].set(v).then(say);
}

/* The choices: a key, its jobs, the key to hold, and what the knob turns. */
let jobKeyAt = "KeyN", listening = "";
function saveJobs(next, words) {
  if (!writePreference("keyJobs", next, { quiet: true })) { say("This browser has no room left, so that change was not kept.", true); return; }
  readKeyJobs();
  say(words);
  drawFn();
  drawParts();
}
/* A drawn key's own letter, where it has one. */
const capOf = (code) => { const g = document.querySelector(`#tt-live-keyboard-svg [data-code="${CSS.escape(code)}"]`); return g ? { drawn: true, base: g.dataset.base || "" } : { drawn: false, base: "" }; };
const titleOf = (code) => keyTitle(code, capOf(code).base);
function selectField(id, label, options, value, onPick) {
  const sel = h("select", { id, class: "wb-select" }, options);
  sel.value = value;
  sel.addEventListener("change", () => onPick(sel.value));
  return h("div", { class: "wb-field" }, h("label", { class: "wb-field__name", for: id, text: label }), sel);
}
const jobOptions = (none) => [h("option", { value: "", text: none }), ...JOB_GROUPS.map(([g, list]) => h("optgroup", { label: g }, Object.entries(list).map(([id, [name]]) => h("option", { value: id, text: name }))))];
function jobFields() {
  const { keys, hold, knob: turns } = jobsNow(), kept = cleanKeyJobs(prefs().keyJobs);
  const drawn = [...document.querySelectorAll("#tt-live-keyboard-svg [data-code]")].map((g) => g.dataset.code).filter((c) => isKey(c) && c !== hold);
  const codes = [...new Set([...drawn, ...Object.keys(kept.keys), jobKeyAt])].filter((c) => isKey(c) && c !== hold);
  if (!codes.includes(jobKeyAt)) jobKeyAt = codes[0];
  const list = keys[jobKeyAt] || [], out = [];
  const opt = (c) => h("option", { value: c, text: `${titleOf(c)}${keys[c] ? `: ${jobsText(keys[c])}` : ""}` });
  out.push(selectField("wb-job-key", "Give a key a job", codes.map(opt), jobKeyAt, (v) => { jobKeyAt = v; drawParts(); }));
  const listen = h("button", { type: "button", class: "btn wb-listen", id: "wb-job-press", "aria-pressed": listening === "key" ? "true" : "false", text: listening === "key" ? "Now press the key" : "Press the key instead" });
  listen.addEventListener("click", () => listenFor("key"));
  out.push(listen);
  for (let i = 0; i <= Math.min(list.length, MAX_JOBS - 1); i++) {
    out.push(selectField(`wb-job-${i}`, i ? "And then" : "Its job", jobOptions(i ? "Nothing more" : "None"), list[i] || "", (v) => {
      const next = [...list]; if (v) next[i] = v; else next.splice(i, 1);
      const done = [...new Set(next)];
      saveJobs(withKeyJobs(prefs(), jobKeyAt, done), done.length ? `${titleOf(jobKeyAt)}: ${jobsText(done)}.` : `${titleOf(jobKeyAt)} has no job.`);
    }));
  }
  out.push(h("p", { class: "wb-note", id: "wb-job-note", text: !list.length ? "" : actsAlone(jobKeyAt) ? `${titleOf(jobKeyAt)} types nothing, so its job works on every page, whenever you press it.` : `Its job works while ${hold ? `you hold ${titleOf(hold)}, on every page, or while ` : ""}the jobs show here, so your typing is never disturbed.` }));
  const holdBtn = h("button", { type: "button", class: "btn wb-listen", id: "wb-hold-press", "aria-pressed": listening === "hold" ? "true" : "false", text: listening === "hold" ? "Now press the key to hold" : hold ? "Choose another key to hold" : "Choose a key to hold" });
  holdBtn.addEventListener("click", () => listenFor("hold"));
  const off = hold ? h("button", { type: "button", class: "btn wb-listen", id: "wb-hold-off", text: `Stop using ${titleOf(hold)}` }) : null;
  if (off) off.addEventListener("click", () => { const k = cleanKeyJobs(prefs().keyJobs); delete k.hold; saveJobs(k, "No key is held for the jobs."); });
  out.push(h("div", { class: "wb-field", role: "group", "aria-label": "A key to hold" }, h("p", { class: "wb-field__name", text: "A key to hold", "aria-hidden": "true" }),
    h("p", { class: "wb-note", text: hold ? `Hold ${titleOf(hold)} on any page, and the keys do their jobs.` : "Hold one key of your own, such as Menu or a spare F key, and the letters do their jobs on every page. A page cannot see a keyboard's own Fn key." }), h("div", { class: "wb-pair" }, holdBtn, off)));
  if (seen().form === "75") out.push(selectField("wb-knob-turns", "The knob turns", Object.entries(KNOBS).map(([v, t]) => h("option", { value: v, text: t })), turns, (v) => saveJobs({ ...cleanKeyJobs(prefs().keyJobs), knob: v }, `The knob turns: ${KNOBS[v].toLowerCase()}.`)));
  if (root.dataset.phonePad !== undefined) out.push(phoneField());
  if (padMod) out.push(padMod.padField({ h, say, select: selectField, options: jobOptions, redraw: () => drawParts() }));
  else if (navigator.requestMIDIAccess) { const b = h("button", { type: "button", class: "btn wb-listen", id: "wb-pad", text: "Use a pad of knobs" }); b.addEventListener("click", openPad); out.push(h("div", { class: "wb-field" }, h("p", { class: "wb-note", text: "A pad of knobs made for music can turn the volume and the text size, and its buttons can do jobs." }), b)); }
  out.push(switchRow("wb-fn", "Show the jobs on the keys", fnSwitch, (on) => { fnSwitch = on; fn.setSwitch(on); say(on ? "The keys show their jobs." : "The keys show their letters."); }));
  return out;
}
/* A phone as a pad for this computer (keyboards/pad-desk.js), where the build has it. */
let phone = null;
const PHONE_WORDS = { "": "", waiting: "Waiting for your phone.", joined: "Your phone is joined. Turn its knob.", over: "The pad has ended.", lost: "The account service could not be reached, or you are not signed in." };
function phoneField() {
  const on = phone && /^(waiting|joined)$/.test(phone.padState()), b = h("button", { type: "button", class: "btn wb-listen", id: "wb-phone", "aria-pressed": on ? "true" : "false", text: on ? "Stop using your phone" : "Use your phone as a pad" });
  b.addEventListener("click", async () => { if (on) { phone.closePad(); drawParts(); return; } try { phone = phone || await import("../keyboards/pad-desk.js"); } catch { say("That could not be opened. Try again.", true); return; } phone.watchPad((s) => { say(PHONE_WORDS[s]); drawParts(); }); phone.openPad(); drawParts(); });
  const box = h("div", { class: "wb-field", role: "group", "aria-label": "Your phone" }, b, h("p", { class: "wb-note", text: on ? `${PHONE_WORDS[phone.padState()]} On your phone, signed in to the same account, open this address:` : phone ? PHONE_WORDS[phone.padState()] : "It becomes a knob and a row of keys for this computer, for half an hour." }));
  if (on && phone.padState() === "waiting") { const url = `${location.origin}/pad/`, code = h("div", { class: "wb-qr", role: "img", "aria-label": `A code for your phone's camera, for ${url}` }); box.append(h("p", { class: "wb-field__name", text: url.replace(/^https?:\/\//, "") }), code); import("../og/qr.js").then(({ qrSvg }) => { code.innerHTML = qrSvg(url, { size: 180, ink: "#111111", paper: "#FFFFFF", margin: 4 }); }).catch(() => {}); }
  return box;
}
/* A pad of knobs made for music (keyboards/knob-pad.js). Its code loads, and the
   browser asks, when the person presses the button. */
let padMod = null;
async function openPad() {
  try { const m = await import("../keyboards/knob-pad.js"); if (!(await m.askPad())) { say("The browser was not allowed to use it. You can allow it in the browser's settings for this site.", true); return; } padMod = m; }
  catch { say("That could not be opened. Try again.", true); return; }
  drawParts(); say(padMod.padNames().length ? `Connected: ${padMod.padNames().join(", ")}.` : "No pad is connected yet. Plug one in.");
}
/* Listen for one key of the person's own: what the browser is told of it is
   what can be used, and some keys never reach a page. */
function listenFor(what) { listening = listening === what ? "" : what; say(listening ? "Press the key now." : "Stopped listening."); drawParts(); }
window.addEventListener("keydown", (e) => {
  if (!listening || e.key === "Tab") return;
  e.preventDefault(); e.stopImmediatePropagation();
  const what = listening, code = e.code;
  if (e.key === "Escape") { listenFor(what); return; }
  if (!isKey(code)) { say("Your computer keeps that key for itself, or a page cannot name it. Try another.", true); return; }
  if (what === "hold" && !canHold(code)) { say(`${titleOf(code)} is needed for typing. Choose a key that types nothing.`, true); return; }
  listening = "";
  if (what === "hold") { saveJobs({ ...cleanKeyJobs(prefs().keyJobs), hold: code }, `Hold ${titleOf(code)} to use the jobs.`); return; }
  jobKeyAt = code;
  drawParts();
  say(`${titleOf(code)} is chosen. Give it a job.`);
  const s = $("wb-job-0"); if (s) s.focus({ preventScroll: true });
}, true);
/* A press on a drawn key chooses it, while its row is open. */
$("tt-live-keyboard-svg").addEventListener("click", (e) => {
  const g = e.target.closest && e.target.closest("[data-code]"), row = root.querySelector('details[data-part="keys"]');
  if (!g || !row || !row.open || (fn && fn.shown) || !isKey(g.dataset.code)) return;
  jobKeyAt = g.dataset.code;
  drawParts();
});

function drawFn() {
  const host = $("tt-live-keyboard"), svg = $("tt-live-keyboard-svg");
  if (!fn) {
    fn = mountFnLayer({ host, svg, onAction: (code) => { const l = jobsNow().keys[code]; if (l) doJobs(l); }, onHold: () => {},
      jobs: () => Object.fromEntries(Object.entries(jobsNow().keys).map(([c, l]) => [c, { short: JOBS[l[0]].short }])),
      onShow: (on) => { showLayer(on); const s = $("wb-fn-strip"); if (s) s.hidden = !on; } });
    fn.setSwitch(fnSwitch);
  }
  /* Each word on a cap again, as text: on a phone it is too small to read there. */
  const strip = $("wb-fn-strip");
  if (strip) strip.textContent = `With the jobs shown: ${Object.entries(jobsNow().keys).filter(([c]) => capOf(c).drawn).map(([c, l]) => `${titleOf(c)} ${JOBS[l[0]].short}`).join(", ")}.`;
  fn.paint();
  /* The knob belongs to a 75 percent board: it is beside the line when the build has one. */
  const has75 = seen().form === "75";
  if (has75) {
    if (!knob) knob = mountKnob({ host: $("wb-line-row"), label: () => KNOBS[jobsNow().knob], get: knobGet, set: knobSet });
    knob.draw();
  } else if (knob) knob.remove();
}

function drawLine() {
  const line = $("wb-line");
  line.replaceChildren(h("span", { class: "is-done", text: LINE.slice(0, pos) }), h("span", { class: "is-cur", text: LINE[pos] || "" }), h("span", { text: LINE.slice(pos + 1) }));
}
/* The sound of the build being made (release K4), when Sound is on: the
   feel is the build's and the case is its board's. The code that reads them
   loads here, once, and the case is read again as the page redraws. */
let caseKind = "plastic", feelNow = "linear", toneNow = "", makeNow = {}, voiceMod = null;
const heard = () => ({ feel: feelNow, material: caseKind, tone: toneNow, make: makeNow });
/* The case is the build's own where it wears one, else its board's;
   the voice is the one the build wears (release K5). */
function readCase() {
  if (voiceMod) { try { const v = voiceMod.voiceOf(viewer(), shownBuild()); caseKind = v.material; toneNow = v.tone; makeNow = v.make; } catch { caseKind = "plastic"; toneNow = ""; } }
}
/* Can the keys be heard here? The games' own sounds do not count. */
function keysHeard() { const p = prefs(); return !soundMuted(p) && !!p.soundTheme && p.soundTheme !== "off"; }
/* The page's sound settings, read again when something changed. */
const syncSound = () => setSoundPrefs(soundPrefsOf(prefs()));
/* Sound on from here: a person who has chosen no key sound hears this
   keyboard's own, here and in their tests. */
function turnSoundOn(on) {
  if (on && (!prefs().soundTheme || prefs().soundTheme === "off")) writePreference("soundTheme", "keyboard", { quiet: true });
  return setSoundOn(on, { typing: true }).then(() => { syncSound(); drawSoundLine(); drawParts(); say(on ? "Sound on." : "Sound off."); });
}
function wireSound() {
  syncSound();
  import("../keyboards/voice.js").then((m) => { voiceMod = m; readCase(); }).catch(() => {});
}
function wireTry() {
  const input = $("wb-try-input");
  wireSound();
  input.addEventListener("keyup", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.key.length !== 1 && !["Enter", "Shift", "Backspace"].includes(e.key))) return;
    previewKeyboardKey(e.key, heard(), true);
  });
  input.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Shift" || e.key === "Backspace" || e.key === "Enter") { if (!e.repeat) { previewKeyboardKey(e.key, heard()); } return; }
    if (e.key.length !== 1) return;
    e.preventDefault();
    const want = LINE[pos];
    if (e.key === want) {
      previewKeyboardKey(e.key, heard());
      pos++;
      if (pos >= LINE.length) { pos = 0; }
      drawLine();
      highlightChar(LINE[pos]);
    } else {
      markMistake(e.key, want);
      playMistake();
    }
  });
  $("wb-try").addEventListener("click", () => input.focus());
}

/* ---- the name, Undo, the sheet of builds ---- */
function drawName() {
  const b = current();
  $("wb-name-text").textContent = b.name;
  $("wb-name").setAttribute("aria-label", `Build: ${b.name}. Your builds`);
  $("wb-undo").hidden = undo.length === 0;
}
const showPane = (id) => { for (const p of ["wb-builds-main", "wb-names", "wb-ask"]) $(p).hidden = p !== id; };
const pickRow = (text, value, on, onPick) => {
  const b = h("button", { type: "button", class: "glist__row", "aria-pressed": on ? "true" : "false" }, h("span", { class: "glist__label", text }), value ? h("span", { class: "glist__value", text: value }) : null, icon("check"));
  b.querySelector(".glist__check").style.visibility = on ? "visible" : "hidden";
  b.addEventListener("click", onPick);
  return b;
};
function drawBuilds() {
  const k = buildsNow(), here = current();
  $("wb-builds-list").replaceChildren(...k.builds.map((b) => {
    const row = pickRow(b.name, b.id === k.active ? "In use" : "", b.id === here.id, () => { editId = b.id; trial = null; $("wb-builds").close(); refresh(); say(`Making ${b.name}.`); });
    row.dataset.id = b.id;
    return h("li", { class: "wb-build-row" }, row);
  }));
  const full = k.builds.length >= BUILDS_MAX;
  $("wb-new").disabled = full;
  $("wb-delete").disabled = k.builds.length < 2;
  $("wb-rename").querySelector(".glist__label").textContent = `Rename ${here.name}`;
  $("wb-over").querySelector(".glist__label").textContent = `Start ${here.name} over`;
  $("wb-delete").querySelector(".glist__label").textContent = `Delete ${here.name}`;
  $("wb-builds-note").textContent = full ? "Six builds is the most. Delete one to add another." : "";
}
/* A name is chosen from the site's list and never typed, so nothing typed can
   show on a public page. */
function askName() {
  const b = current();
  $("wb-names-ask").textContent = `A new name for ${b.name}`;
  $("wb-names-list").replaceChildren(...namesFor(buildsNow(), b.id).map((name) => h("li", {}, pickRow(name, "", name === b.name, () => {
    const next = withName(buildsNow(), b.id, name);
    $("wb-builds").close();
    if (name === b.name || !next || !keep(next)) return;
    refresh(); say(`${b.name} is now ${name}.`);
  }))));
  showPane("wb-names"); $("wb-names-ask").focus();
}
function askDelete() {
  const b = current();
  $("wb-ask-line").textContent = `Delete ${b.name}? It is gone for good. Your other builds stay, and so does everything you own.`;
  $("wb-delete-yes").dataset.id = b.id;
  showPane("wb-ask"); $("wb-ask-line").focus();
}

/* ---- all of it ---- */
function refresh() {
  /* A change while its life is played ends the playing. */
  if (lifeDay) { lifeRun++; lifeDay = null; }
  if (!current()) return;
  editId = current().id;
  owned = ownedSet(getActive());
  readBoard(); readCase(); syncSound(); feelNow = seenBuild().feel;
  free.wear(!trial && isFreeId(boardId) ? boardId : "");
  drawKeyboard(); drawParts(); free.paint(); drawName(); drawBuilds(); drawTrying(); drawSoundLine();
  const on = $("wb-show-kb");
  if (on) on.checked = prefs().showVirtualKeyboard === true;
}

function wire() {
  $("wb-undo").addEventListener("click", () => {
    if (!undo.length) return;
    const was = undo[undo.length - 1];
    undo = undo.slice(0, -1);
    trial = null;
    restoreKeyboard(was);
    patchKeyboardBox();
    say("Undone.");
    refresh();
  });
  $("wb-buy").addEventListener("click", buyTrial);
  $("wb-keep").addEventListener("click", keepGuest);
  $("wb-putback").addEventListener("click", () => { const t = trial; putBack(); const b = t && document.querySelector(`#wb-rows .wb-choice[data-k^="${t.kind}:"][aria-pressed="true"]`); (b || $("wb-name")).focus({ preventScroll: true }); });
  $("wb-sound").addEventListener("change", (e) => turnSoundOn(e.target.checked));
  for (const b of document.querySelectorAll("[data-wb-back]")) b.addEventListener("click", () => { showPane("wb-builds-main"); $("wb-rename").focus(); });
  /* The sheet always opens on the builds. */
  $("wb-builds").addEventListener("close", () => showPane("wb-builds-main"));
  $("wb-rename").addEventListener("click", askName);
  $("wb-delete").addEventListener("click", askDelete);
  $("wb-over").addEventListener("click", () => {
    const b = current(), next = startedOver(buildsNow(), b.id);
    $("wb-builds").close();
    trial = null;
    if (!next || !keep(withBoard(next, b.id, null))) return;
    refresh();
    say(`${b.name} is the plain keyboard again. Undo brings it back as it was.`);
  });
  $("wb-new").addEventListener("click", () => {
    const made = withNewBuild(buildsNow(), current().id);
    if (!made) return;
    if (!keep(made.kb)) return;
    editId = made.id; trial = null;
    $("wb-builds").close();
    refresh();
    say(`Made ${current().name}, a copy of the build before it.`);
  });
  $("wb-delete-yes").addEventListener("click", (e) => {
    const id = e.currentTarget.dataset.id;
    const gone = (buildsNow().builds.find((b) => b.id === id) || {}).name;
    const next = withoutBuild(buildsNow(), id);
    $("wb-builds").close();
    trial = null;
    if (!next) return;
    if (!keep(next, { canUndo: false })) return;
    if (editId === id) editId = next.active;
    refresh();
    say(`Deleted ${gone}.`);
  });
  /* Type on it: this build goes under the typing text, and the keyboard
     itself comes on if it was off, since a person who asks to type on it
     wants to see it. */
  $("wb-type").addEventListener("click", () => {
    trial = null;
    const k = buildsNow();
    if (k.active !== current().id) keep(withActive(k, current().id), { canUndo: false });
    if (prefs().showVirtualKeyboard !== true) { writePreference("showVirtualKeyboard", true); patchKeyboardBox(); }
  });
  $("wb-real-go").addEventListener("click", openReal);
  /* Save a picture (release K7): the keyboard as it is drawn, as a PNG file. */
  $("wb-save").addEventListener("click", async () => {
    const b = current();
    $("wb-builds").close();
    /* a picture is of the build, not of something being tried */
    if (trial) putBack();
    say("Making the picture…");
    try {
      await (await import("../keyboards/picture.js")).savePicture($("tt-live-keyboard"), $("tt-live-keyboard-svg"), b.name);
      say(`Saved a picture of ${b.name}.`);
    } catch { say("This browser could not make the picture.", true); }
  });
  wirePlay();
  $("wb-show-kb").addEventListener("change", (e) => { writePreference("showVirtualKeyboard", e.target.checked); patchKeyboardBox(); say(e.target.checked ? "The keyboard shows under your typing text." : "The keyboard is off under your typing text."); });
  wireTry();
}

/* Play my best run (release K7, "The showcase"): the fastest finished test
   whose keystrokes this browser still keeps, typed out on the keyboard being
   made, with its lights and, when Sound is on, its sound. The row shows only
   when there is such a run, and in both builds, since the record is this
   browser's own. */
let playing = null;
async function wirePlay() {
  const row = $("wb-play-row"), btn = $("wb-play"), name = $("wb-play-name");
  const mark = (on) => {
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    name.textContent = on ? "Stop" : "Play my best run";
    const src = $("wb-icons").content.querySelector(`[data-icon="${on ? "square" : "play"}"]`);
    if (src) $("wb-play-icon").innerHTML = src.innerHTML;
  };
  let run = null;
  try { run = await (await import("../keyboards/local-best.js")).bestLocalRun(); } catch { run = null; }
  if (!run) return;
  $("wb-play-value").textContent = `${speedValue(run.wpm, speedUnit())} ${speedUnit()}`;
  row.hidden = false;
  btn.addEventListener("click", async () => {
    if (playing && playing.playing()) { playing.stop(); return; }
    const m = await import("../keyboards/showcase.js");
    const typed = $("wb-typed");
    typed.textContent = ""; typed.hidden = false;
    mark(true); say("Playing your best run.");
    playing = m.play(run.entries, {
      sound: { s: { previewKeyboardKey }, heard: heard() },
      onText: (t) => { typed.textContent = t; },
      onEnd: (done) => { mark(false); say(done ? "Done." : "Stopped."); highlightChar(LINE[pos] || null); },
    });
  });
}

/* A partner's keyboard is known once the account service has told the page of
   it; then its colors, voice and lights show, and its row in the boards. */
const learnPartners = () => knowDeskPartner(getActive()).then((known) => { if (known) refresh(); }).catch(() => {});

wire();
drawLine();
/* A keyboard lent from a public page is tried as soon as the workbench opens. */
trial = borrow();
refresh();
if (trial) say(`Trying ${guestName()}. Nothing is saved until you keep it.`);
learnPartners();
readyCoins().then((kept) => { if (kept && trial) drawTrying(); });

/* A part's sheet in Your items leads here with the part's row in the address
   (#wb-part-mat): the row opens and comes into view. */
function openFromHash() {
  /* rows that were apart before, and are in another now */
  const IN = { "wb-part-profile": "wb-part-keycaps", "wb-part-artisan": "wb-part-keys", "wb-part-cable": "wb-part-extras", "wb-part-rest": "wb-part-extras", "wb-part-mat": "wb-part-extras", "wb-part-form": "wb-part-board", "wb-part-switches": "wb-part-feel" };
  const id = IN[location.hash.slice(1)] || location.hash.slice(1);
  const d = /^wb-part-[a-z]+$/.test(id) ? $(id) : null;
  if (!d || !root.contains(d)) return;
  d.open = true;
  /* The browser goes to the address's own target once the page has loaded and
     takes the focus off anything else, so the focus is put on the row after. */
  const go = () => { d.scrollIntoView({ block: "center" }); d.querySelector("summary").focus({ preventScroll: true }); };
  if (document.readyState === "complete") go(); else window.addEventListener("load", () => setTimeout(go, 0), { once: true });
}
openFromHash();
window.addEventListener("hashchange", openFromHash);
