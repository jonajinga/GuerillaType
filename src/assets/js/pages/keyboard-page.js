/* The workbench (release K3, "The workbench, free"; src/keyboard.njk,
   plans/keyboards.md, "The workbench"). Draws the keyboard from the build
   being made, the parts' rows and the list of builds, and keeps every
   change at once in preferences.keyboard (keyboards/build.js says what a
   build holds and how it combines with Settings and the desk).

   Nothing needs saving, and each change can be taken back with Undo, which
   keeps the last twenty in this visit. A build is deleted only through
   the confirmation, since that is gone for good. The line under the
   keyboard is typed with real keys and shows the build at work: the next
   key, a mistake, a press, the light. */

import { getActive, updateActive } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { setSoundPrefs, soundPrefsOf, previewKeyboardKey, playMistake } from "../engine/sounds.js";
import { keyboardLook, drawnLayout } from "../viz/keyboard-geometry.js";
import { mountLiveKeyboard, showLiveKeyboard, highlightChar, markMistake, setKeyboardBuild, setKeyboardSize, setKeyboardStill, setKeyboardSkin, setKeyboardHeat, setKeyboardAlive } from "../viz/live-keyboard.js";
import { heatLetters } from "../viz/key-fade.js";
import { mountFnLayer, mountKnob, FN_ACTIONS } from "../keyboards/fn-layer.js";
import { setSoundOn } from "../util/sound-switch.js";
import { keyboardInfo } from "../keyboards/draw.js";
import { speedUnit, speedValue } from "../util/speed-unit.js";
import { patchKeyboardBox } from "./settings-keyboard.js";
import { itemById, priceOf, GRADE_NAMES, FEATS } from "../engine/depot.js";
import { PART_KINDS, PART_NAMES, OWN_NAMES, LOOK_KINDS, partsOfKind, wornOf, withPart, ownedSet } from "../keyboards/parts.js";
import { skinOf, deskKeyboardId, aliveOf } from "../keyboards/skin.js";
import { quartersShown } from "../util/quarters-switch.js";
/* site.quarters.shown (put away on December 20, 2026): with the room away,
   the words name "your keyboard" and not the desk of your room. What the
   keyboard does is the same: it skins the keyboard under your typing. */
const DESK_WORDS = quartersShown();
import { deskBuildOf, lentWords } from "../keyboards/desk-build.js";
import { knowDeskPartner } from "../keyboards/desk-partner.js";
import {
  FORMS, FEELS, DEPTHS, LEGEND_SIZES, LEGEND_POSITIONS, LIGHT_MODES, LIGHT_COLORS, BRIGHTNESS, BUILDS_MAX, SPEEDS, SOLD_LIGHTS, COLORED_LIGHTS, MOVING_LIGHTS,
  FORM_NAMES, FEEL_NAMES, DEPTH_NAMES, SIZE_NAMES, POSITION_NAMES, LIGHT_NAMES, COLOR_NAMES, BRIGHT_NAMES, SPEED_NAMES, LIGHT_CSS,
  buildsOf, resolveBuild, buildLook, describeBuild, withSetting, withActive, withNewBuild, withoutBuild,
} from "../keyboards/build.js";

const $ = (id) => document.getElementById(id);
const LINE = "Pack my box with five dozen liquor jugs.";
const UNDO_MAX = 20;

const root = document.querySelector("[data-workbench]");
let editId = null;           // the build being made
let undo = [];               // earlier values of preferences.keyboard
let deskId = "";             // the keyboard on the desk of the quarters, if any
let deskBuild = null;        // what a partner keyboard on the desk lends to a build (keyboards/desk-build.js)
let pos = 0;                 // how far along the line to type on
let owned = new Set();       // the ids the person owns, read again at each redraw
let skinRun = 0;
let fnSwitch = false;        // the settings keys' layer, shown by the switch
let fn = null;               // the Fn layer on the drawn keyboard (keyboards/fn-layer.js)
let knob = null;             // the volume knob of a 75 percent keyboard on the desk

const prefs = () => ((getActive() || {}).preferences) || {};
const layoutNow = () => ((getActive() || {}).settings || {}).layout || "qwerty";
const current = () => {
  const k = buildsOf(prefs());
  return k.builds.find((b) => b.id === editId) || k.builds.find((b) => b.id === k.active) || k.builds[0];
};
const worn = () => ({ ...wornOf(current(), owned), desk: deskBuild });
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
  const before = (prefs().keyboard === undefined ? null : JSON.parse(JSON.stringify(prefs().keyboard)));
  const saved = updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.keyboard = next; return p; });
  if (!saved) { say("This browser has no room left, so that change was not kept.", true); return false; }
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
  const next = withSetting(prefs().keyboard, current().id, patch);
  if (!next) return;
  if (extra) extra();
  if (!keep(next)) return;
  say(announce || "");
  refresh();
}

/* ---- the parts ---- */
function choiceRows(list, value, names, onPick, label) {
  const ul = h("ul", { class: "wb-choices" });
  for (const v of list) {
    const b = h("button", { type: "button", class: "glist__row wb-choice", "aria-pressed": v === value ? "true" : "false", "data-v": v },
      h("span", { class: "glist__label", text: names[v] }), icon("check"));
    b.addEventListener("click", () => onPick(v));
    ul.append(h("li", {}, b));
  }
  return h("div", { class: "wb-field", role: "group", "aria-label": label }, h("p", { class: "wb-field__name", text: label, "aria-hidden": "true" }), ul);
}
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
  return h("div", { class: "wb-field", role: "group", "aria-label": label }, h("p", { class: "wb-field__name", text: label, "aria-hidden": "true" }), ul);
}
function switchRow(id, label, on, onChange) {
  const input = h("input", { type: "checkbox", id, "aria-labelledby": id + "-name" });
  input.checked = on;
  input.addEventListener("change", () => onChange(input.checked));
  return h("ul", { class: "wb-choices" }, h("li", {}, h("label", { class: "glist__row", for: id }, h("span", { class: "glist__label", id: id + "-name", text: label }), h("span", { class: "switch" }, input, h("span", { class: "switch__track" })))));
}

const PARTS = {
  form: {
    value: (r) => FORM_NAMES[r.form],
    body: (r) => [choiceRows(FORMS, r.form, FORM_NAMES, (v) => set({ form: v }, `Form: ${FORM_NAMES[v]}.`), "Form")],
  },
  legends: {
    value: (r) => `${SIZE_NAMES[r.legend.size]}, ${POSITION_NAMES[r.legend.position].toLowerCase()}`,
    body: (r) => [
      segField(LEGEND_SIZES, r.legend.size, SIZE_NAMES, (v) => set({ legend: { size: v } }, `Legend size: ${SIZE_NAMES[v]}.`), "Size"),
      segField(LEGEND_POSITIONS, r.legend.position, POSITION_NAMES, (v) => set({ legend: { position: v } }, `Legend position: ${POSITION_NAMES[v]}.`), "Position"),
      switchRow("wb-shifted", "Shift marks", r.legend.shifted, (on) => set({ legend: { shifted: on } }, `Shift marks ${on ? "on" : "off"}.`)),
    ],
  },
  switches: {
    value: (r) => `${FEEL_NAMES[r.feel]}, ${DEPTH_NAMES[r.depth].toLowerCase()}`,
    body: (r) => [
      segField(FEELS, r.feel, FEEL_NAMES, (v) => set({ feel: v }, `Feel: ${FEEL_NAMES[v]}.`), "Feel"),
      segField(DEPTHS, r.depth, DEPTH_NAMES, (v) => set({ depth: v }, `Depth: ${DEPTH_NAMES[v]}.`), "Depth"),
    ],
  },
  lights: {
    value: (r) => LIGHT_NAMES[r.light.mode],
    body: (r) => {
      const m = r.light.mode;
      const glow = m !== "off" && m !== "next";
      return [
        lightRows(m),
        COLORED_LIGHTS.includes(m) ? swatches(r.light.color, (v) => set({ light: { color: v } }, `Light color: ${COLOR_NAMES[v]}.`), m === "wave" ? "First color" : "Color") : null,
        m === "wave" ? swatches(r.light.color2, (v) => set({ light: { color2: v } }, `Second color: ${COLOR_NAMES[v]}.`), "Second color") : null,
        glow ? segField(BRIGHTNESS, r.light.brightness, BRIGHT_NAMES, (v) => set({ light: { brightness: v } }, `Brightness: ${BRIGHT_NAMES[v]}.`), "Brightness") : null,
        MOVING_LIGHTS.includes(m) ? segField(SPEEDS, r.light.speed, SPEED_NAMES, (v) => set({ light: { speed: v } }, `Speed: ${SPEED_NAMES[v]}.`), "Speed") : null,
        switchRow("wb-under", "Underglow", !!r.underglow, (on) => set({ underglow: on ? (r.underglow || "accent") : null }, `Underglow ${on ? "on" : "off"}.`)),
        r.underglow ? swatches(r.underglow, (v) => set({ underglow: v }, `Underglow color: ${COLOR_NAMES[v]}.`), "Underglow color") : null,
        switchRow("wb-fn", "Show the settings keys", fnSwitch, (on) => { fnSwitch = on; fn.setSwitch(on); say(on ? "Settings keys shown on the number row." : "Settings keys hidden."); }),
      ];
    },
  },
};

/* The light modes: the free ones are choices; a sold one the person owns is
   a choice that also wears its part; one they do not own is a link to the
   Supply Depot with its price. A build keeps the id of a light it no longer
   owns, so buying it back wears it again (keyboards/parts.js). */
/* Where a part is in the Supply Depot: its card, or for a part that is earned and not on sale, its shelf (it waits under See all with how it is earned). */
const depotHref = (id) => (FEATS[id] ? `/you/shop/#depot-sec-k-${(itemById(id) || {}).group}` : `/you/shop/#item-${id}`);
const soldPart = (mode) => partsOfKind("lights").find((p) => p.value === mode) || null;
/* The light a partner keyboard on the desk names plays with it, owned or not, while the build leaves its light unset. */
const deskLight = (mode) => !!(deskBuild && deskBuild.lights && deskBuild.lights.mode === mode && soldPart(mode));
function chooseLight(mode, text) {
  const b = current(), part = soldPart(mode);
  /* Choosing the desk keyboard's own light, which is not bought, hands the choice back to the desk: the build leaves its light unset and follows it. */
  const fromDesk = !!part && !owned.has(part.id) && deskLight(mode);
  let next = withSetting(prefs().keyboard, b.id, { light: { mode: fromDesk ? null : mode } });
  if (next) next = withPart(next, b.id, "lights", part && !fromDesk ? part.id : null);
  if (!next) return;
  if (!keep(next)) return;
  say(text || `Lights: ${LIGHT_NAMES[mode]}.`);
  refresh();
}
function lightRows(value) {
  const ul = h("ul", { class: "wb-choices" });
  for (const v of LIGHT_MODES) {
    const part = soldPart(v);
    if (part && !owned.has(part.id) && !deskLight(v)) {
      const it = itemById(part.id), price = it ? priceOf(it) : null;
      const price$ = price ? `${GRADE_NAMES[part.grade] || part.grade}, ${n(price)} GuerillaCoin` : FEATS[part.id] ? FEATS[part.id].how : GRADE_NAMES[part.grade] || part.grade;
      ul.append(h("li", {}, h("a", { class: "glist__row wb-unowned", href: depotHref(part.id), "data-v": v, "aria-label": `${LIGHT_NAMES[v]}. Not yours yet. ${price$}. Opens the Shop.` },
        h("span", { class: "glist__label", text: LIGHT_NAMES[v] }), h("span", { class: "glist__value", text: price$ }))));
      continue;
    }
    const b = h("button", { type: "button", class: "glist__row wb-choice", "aria-pressed": v === value ? "true" : "false", "data-v": v },
      h("span", { class: "glist__label", text: LIGHT_NAMES[v] }), icon("check"));
    b.addEventListener("click", () => chooseLight(v));
    ul.append(h("li", {}, b));
  }
  return h("div", { class: "wb-field", role: "group", "aria-label": "Light" }, h("p", { class: "wb-field__name", text: "Light", "aria-hidden": "true" }), ul);
}

/* ---- parts (release K5; keyboards/parts.js) ----
   Each part is a choice among the site's own, which is free, and the parts
   the person owns. A part they do not own is listed with its grade, its
   price and a link to its place in the Supply Depot, and cannot be chosen
   here. Wearing one writes its id into the build's list and takes out the
   other of its kind; the id is never taken out when a part is sold, since
   a part not owned simply reads as the site's own. */
function wear(kind, id, text) {
  const b = current();
  let next = withPart(prefs().keyboard, b.id, kind, id);
  if (kind === "keycaps") next = withSetting(next, b.id, { keycaps: id === "ink" ? "ink" : null });
  if (!next) return;
  /* A part that changes how the keys look shows at once, so it also puts
     the plain keyboard of Settings aside, as choosing the desk's does. */
  const unplain = (id && id !== "ink" && LOOK_KINDS.includes(kind)) || (kind === "keycaps" && id === "desk");
  if (unplain && prefs().plainKeyboard === true) writePreference("plainKeyboard", false, { quiet: true });
  if (!keep(next)) return;
  say(text);
  refresh();
}
function partRows(kind, r) {
  const w = worn().ids[kind] || "";
  const ul = h("ul", { class: "wb-choices" });
  const row = (label, value, on, onPick) => {
    const b = h("button", { type: "button", class: "glist__row wb-choice", "aria-pressed": on ? "true" : "false", "data-v": value },
      h("span", { class: "glist__label", text: label }), icon("check"));
    b.addEventListener("click", onPick);
    ul.append(h("li", {}, b));
  };
  if (kind === "keycaps") {
    const onDesk = !!deskId && r.keycaps !== "ink" && prefs().plainKeyboard !== true;
    row("Ink and paper", "ink", !w && !onDesk, () => wear("keycaps", "ink", "Keycaps: ink and paper."));
    if (deskId) row(DESK_WORDS ? "Desk keyboard" : "Your keyboard", "desk", !w && onDesk, () => wear("keycaps", "desk", DESK_WORDS ? "Keycaps: the keyboard on your desk." : "Keycaps: the keyboard you use."));
  } else row(OWN_NAMES[kind], "own", !w, () => wear(kind, null, `${PART_NAMES[kind]}: ${OWN_NAMES[kind].toLowerCase()}.`));
  const items = partsOfKind(kind);
  for (const p of items.filter((x) => owned.has(x.id))) row(short(p), p.id, w === p.id, () => wear(kind, p.id, `${PART_NAMES[kind]}: ${short(p)}.`));
  for (const p of items.filter((x) => !owned.has(x.id))) {
    const it = itemById(p.id), price = it ? priceOf(it) : null;
    const price$ = price ? `${GRADE_NAMES[p.grade] || p.grade}, ${n(price)} GuerillaCoin` : FEATS[p.id] ? FEATS[p.id].how : GRADE_NAMES[p.grade] || p.grade;
    ul.append(h("li", {}, h("a", { class: "glist__row wb-unowned", href: depotHref(p.id), "aria-label": `${short(p)}. Not yours yet. ${price$}. Opens the Shop.` },
      h("span", { class: "glist__label", text: short(p) }), h("span", { class: "glist__value", text: price$ }))));
  }
  return ul;
}
for (const kind of PART_KINDS) {
  PARTS[kind] = {
    value: (r) => {
      const w = worn().ids[kind];
      if (w) return short(partsOfKind(kind).find((p) => p.id === w));
      if (kind === "keycaps") return deskId && r.keycaps !== "ink" && prefs().plainKeyboard !== true ? (DESK_WORDS ? "Desk keyboard" : "Your keyboard") : "Ink and paper";
      if (kind === "voice" && deskBuild && deskBuild.voice) { const vp = partsOfKind("voice").find((x) => x.value === deskBuild.voice); if (vp) return `${short(vp)}, from ${DESK_WORDS ? "your desk" : "your keyboard"}`; }
      return OWN_NAMES[kind];
    },
    body: (r) => [
      h("div", { class: "wb-field", role: "group", "aria-label": PART_NAMES[kind] }, h("p", { class: "wb-field__name", text: PART_NAMES[kind], "aria-hidden": "true" }), partRows(kind, r)),
    ],
  };
}

/* One line, under the build's name, when a partner keyboard on the desk lends
   this build something it leaves unset (release K9). The keyboard's name is
   the partner's data, set here as text. */
function drawDeskNote() {
  const note = $("wb-desk-note");
  if (!note) return;
  const lent = lentWords(deskBuild, current().settings, worn());
  note.hidden = !lent.length;
  note.textContent = lent.length ? `Unset parts follow the ${deskBuild.name} ${DESK_WORDS ? "on your desk" : "you use"}.` : "";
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
  const key = had ? (had.dataset.v ? `[data-v="${had.dataset.v}"]` : had.id ? `#${had.id}` : "") : "";
  body.replaceChildren(...part.body(r).flat().filter(Boolean));
  d.dataset.drawn = "1"; delete d.dataset.stale;
  if (key) { const again = body.querySelector(`${key}`); if (again) again.focus(); }
}
for (const d of root.querySelectorAll("details[data-part]")) {
  d.addEventListener("toggle", () => { if (d.open && d.dataset.stale === "1") fillPart(d, PARTS[d.dataset.part], resolved()); });
}

/* ---- the keyboard ---- */
function drawKeyboard() {
  const p = prefs(), r = resolved(), b = current();
  const base = keyboardLook(p);
  /* Every legend shows here: the fading keyboard needs a run's learning.
     The number row always shows, since the settings keys live on it. */
  const look = { ...buildLook(p, { ...base, keys: base.keys === "letters" ? "numbers" : base.keys }, b, worn()), labels: base.labels === "fading" ? "lower" : base.labels };
  const layout = drawnLayout(p, layoutNow());
  mountLiveKeyboard(layout, look);
  /* Heat reads the profile's key numbers once, as a run does. */
  try { setKeyboardHeat(heatLetters(getActive(), layout)); } catch { setKeyboardHeat({}); }
  setKeyboardBuild(r);
  setKeyboardSize(1);
  setKeyboardStill(p.keyboardStill === true);
  /* What the build wears as colors and as an artisan key: the build's parts
     over the desk keyboard over the plain one (keyboards/skin.js). */
  const run = ++skinRun;
  skinOf(getActive(), b).then((rec) => { if (run === skinRun) setKeyboardSkin(rec); }).catch(() => {});
  /* What is alive in the keyboard on the desk (release K8): it plays here between runs. */
  setKeyboardAlive(aliveOf(getActive()));
  drawExtras();
  showLiveKeyboard(true);
  highlightChar(LINE[pos] || null);
  drawFn();
  const wornNames = PART_KINDS.filter((k) => worn().ids[k]).map((k) => `${PART_NAMES[k].toLowerCase()} ${short(partsOfKind(k).find((x) => x.id === worn().ids[k])).toLowerCase()}`);
  const text = describeBuild(r, { keys: "Press keys on the line below to see it at work.", parts: wornNames });
  $("wb-describe").textContent = text;
  const svg = $("tt-live-keyboard-svg");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-labelledby", "wb-describe");
}

/* ---- the settings keys: the Fn layer and the knob (release K6) ----
   Only here: no Fn shortcut exists on the typing page. */
const clamp01 = (v) => Math.max(0, Math.min(1, Math.round(v * 100) / 100));
const volumeNow = () => (typeof prefs().soundVolume === "number" ? prefs().soundVolume : 0.5);
const setVolume = (v) => { writePreference("soundVolume", clamp01(v), { quiet: true }); syncSound(); };
/* The light a person may use, in the list's order: the free ones and the sold ones they own. */
const usableLights = () => LIGHT_MODES.filter((m) => { const part = soldPart(m); return !part || owned.has(part.id) || deskLight(m); });
function doFn(i) {
  const r = resolved(), a = FN_ACTIONS[i];
  if (!a) return;
  if (i === 0 || i === 1) {
    const at = BRIGHTNESS.indexOf(r.light.brightness) + (i === 0 ? -1 : 1);
    const v = BRIGHTNESS[Math.max(0, Math.min(BRIGHTNESS.length - 1, at))];
    set({ light: { brightness: v } }, `Brightness: ${BRIGHT_NAMES[v]}.`);
  } else if (i === 2 || i === 3) {
    const list = usableLights(), at = list.indexOf(r.light.mode);
    const v = list[(Math.max(0, at) + (i === 2 ? list.length - 1 : 1)) % list.length];
    chooseLight(v, `Lights: ${LIGHT_NAMES[v]}.`);
  } else if (i === 4 || i === 5) {
    const v = clamp01(volumeNow() + (i === 4 ? -0.1 : 0.1));
    setVolume(v);
    if (knob) knob.refresh();
    say(`Volume: ${Math.round(v * 100)} percent.`);
  } else if (i === 6) {
    writePreference("soundMuted", true); syncSound(); say("Sound off.");
  } else {
    setSoundOn(true).then(() => { syncSound(); say("Sound on."); });
  }
}
function drawFn() {
  const host = $("tt-live-keyboard"), svg = $("tt-live-keyboard-svg");
  if (!fn) {
    fn = mountFnLayer({ host, svg, onAction: doFn, onHold: () => {}, onShow: (on) => { const s = $("wb-fn-strip"); if (s) s.hidden = !on; } });
    fn.setSwitch(fnSwitch);
    /* With the layer shown, the real keys 1 to 8 do what their second
       legends say. Captured before the line to type on sees them. */
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const i = fn.actionOf(e.code);
      if (i < 0) return;
      e.preventDefault(); e.stopImmediatePropagation();
      doFn(i);
    }, true);
  }
  fn.paint();
  /* The knob belongs to a 75 percent keyboard, which the workbench's own
     forms do not include: it shows when the keyboard on the desk is one. */
  let has75 = false;
  try { const info = deskId && keyboardInfo(deskId); has75 = !!(info && info.def && String(info.def.form) === "75"); } catch {}
  if (has75) {
    if (!knob) knob = mountKnob({ host, label: "Volume", get: volumeNow, set: (v) => { setVolume(v); say(`Volume: ${Math.round(v * 100)} percent.`); } });
    knob.draw();
  } else if (knob) knob.remove();
  host.toggleAttribute("data-knob", has75);
}

function drawLine() {
  const line = $("wb-line");
  line.replaceChildren(h("span", { class: "is-done", text: LINE.slice(0, pos) }), h("span", { class: "is-cur", text: LINE[pos] || "" }), h("span", { text: LINE.slice(pos + 1) }));
}
/* The sound of the build being made (release K4), when Sound is on: the
   feel is the build's and the case is the desk keyboard's. The code that
   reads the desk loads here, once, and the case is read again as the page
   redraws. */
let caseKind = "plastic", feelNow = "linear", toneNow = "", voiceMod = null;
const heard = () => ({ feel: feelNow, material: caseKind, tone: toneNow });
/* The case is the build's own where it wears one, else the desk keyboard's;
   the voice is the one the build wears (release K5). */
function readCase() {
  if (voiceMod) { try { const v = voiceMod.voiceOf(getActive(), current()); caseKind = v.material; toneNow = v.tone; } catch { caseKind = "plastic"; toneNow = ""; } }
}
/* The page's sound settings, read again when something changed. */
const syncSound = () => setSoundPrefs(soundPrefsOf(prefs()));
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

/* ---- the name, Undo, the list of builds ---- */
function drawName() {
  const b = current();
  $("wb-name-text").textContent = b.name;
  $("wb-name").setAttribute("aria-label", `${b.name}. Your builds`);
  $("wb-undo").hidden = undo.length === 0;
}
function drawBuilds() {
  const k = buildsOf(prefs());
  const list = $("wb-builds-list");
  list.replaceChildren();
  for (const b of k.builds) {
    const here = b.id === current().id;
    const pick = h("button", { type: "button", class: "glist__row", "aria-pressed": here ? "true" : "false", "data-id": b.id },
      h("span", { class: "glist__label", text: b.name }),
      b.id === k.active ? h("span", { class: "glist__value", text: "In use" }) : null,
      icon("check"));
    pick.querySelector(".glist__check").style.visibility = here ? "visible" : "hidden";
    pick.addEventListener("click", () => { editId = b.id; $("wb-builds").close(); refresh(); say(`Making ${b.name}.`); });
    const row = h("li", { class: "wb-build-row" }, pick);
    if (k.builds.length > 1) {
      const del = h("button", { type: "button", class: "wb-delete", "aria-label": `Delete ${b.name}`, "data-id": b.id });
      del.append(icon("trash-2"));
      del.addEventListener("click", () => askDelete(b));
      row.append(del);
    }
    list.append(row);
  }
  const full = k.builds.length >= BUILDS_MAX;
  $("wb-new").disabled = full;
  $("wb-builds-note").textContent = full ? "Six builds is the most. Delete one to add another." : "";
}
function askDelete(b) {
  const dlg = $("wb-delete");
  $("wb-delete-title").textContent = `Delete ${b.name}?`;
  $("wb-delete-yes").dataset.id = b.id;
  dlg.showModal();
}

/* ---- all of it ---- */
function refresh() {
  if (!current()) return;
  editId = current().id;
  owned = ownedSet(getActive());
  try { deskBuild = deskBuildOf(getActive()); } catch { deskBuild = null; }
  readCase(); syncSound(); feelNow = resolved().feel;
  drawKeyboard(); drawParts(); drawName(); drawBuilds();
  const on = $("wb-show-kb");
  if (on) on.checked = prefs().showVirtualKeyboard === true;
}

function wire() {
  $("wb-undo").addEventListener("click", () => {
    if (!undo.length) return;
    const was = undo[undo.length - 1];
    undo = undo.slice(0, -1);
    updateActive((p) => { p.preferences = p.preferences || {}; if (was === null) delete p.preferences.keyboard; else p.preferences.keyboard = was; return p; });
    patchKeyboardBox();
    say("Undone.");
    refresh();
  });
  $("wb-new").addEventListener("click", () => {
    const made = withNewBuild(prefs().keyboard, current().id);
    if (!made) return;
    if (!keep(made.kb)) return;
    editId = made.id;
    $("wb-builds").close();
    refresh();
    say(`Made ${current().name}, a copy of the build before it.`);
  });
  $("wb-delete-yes").addEventListener("click", (e) => {
    const id = e.currentTarget.dataset.id;
    const gone = (buildsOf(prefs()).builds.find((b) => b.id === id) || {}).name;
    const next = withoutBuild(prefs().keyboard, id);
    $("wb-delete").close();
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
    const k = buildsOf(prefs());
    if (k.active !== current().id) keep(withActive(prefs().keyboard, current().id), { canUndo: false });
    if (prefs().showVirtualKeyboard !== true) { writePreference("showVirtualKeyboard", true); patchKeyboardBox(); }
  });
  /* Save a picture (release K7): the keyboard as it is drawn, as a PNG file. */
  $("wb-save").addEventListener("click", async () => {
    const b = current();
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

/* What the build wears round the keyboard (release K5): a desk mat under
   it, a wrist rest in front and a cable at the back, from the build's
   parts. Pictures only. The colors come from the art's tokens, loaded the
   first time a build wears one. */
let extrasArt = null, extrasRun = 0;
async function drawExtras() {
  const run = ++extrasRun, board = $("tt-live-keyboard"), w = worn().values;
  if (!board) return;
  const clear = () => { board.querySelectorAll(".wb-cable, .wb-rest").forEach((e) => e.remove()); board.removeAttribute("data-mat"); for (const v of ["--wb-mat", "--wb-cable", "--wb-rest"]) board.style.removeProperty(v); };
  if (!w.cable && !w.rest && !w.mat) { clear(); return; }
  if (!extrasArt) {
    try { extrasArt = { tok: await import("../quarters/art/art-tokens.js"), kit: await import("../keyboards/art/kit.js") }; } catch { return; }
  }
  if (run !== extrasRun) return;
  clear();
  const { tok, kit } = extrasArt, svg = $("tt-live-keyboard-svg");
  if (w.mat && kit.MATS[w.mat]) { board.dataset.mat = w.mat; board.style.setProperty("--wb-mat", kit.MATS[w.mat].color); }
  if (w.cable && tok.CABLES[w.cable]) {
    board.style.setProperty("--wb-cable", tok.CABLES[w.cable]);
    const NS = "http://www.w3.org/2000/svg", c = document.createElementNS(NS, "svg");
    c.setAttribute("class", "wb-cable"); c.setAttribute("viewBox", "0 0 100 28"); c.setAttribute("preserveAspectRatio", "none"); c.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(NS, "path"); path.setAttribute("d", "M50 28C50 8 70 2 100 5"); path.setAttribute("vector-effect", "non-scaling-stroke");
    c.append(path); board.insertBefore(c, board.firstChild);
  }
  if (w.rest && tok.RESTS[w.rest]) {
    board.style.setProperty("--wb-rest", tok.RESTS[w.rest].color);
    svg.after(h("span", { class: "wb-rest", "aria-hidden": "true" }));
  }
}

/* The desk keyboard, if any, is read once; what it lends the build shows
   in the keyboard and in the Keycaps row. */
function loadDesk() {
  const read = () => {
    try { deskId = deskKeyboardId(getActive()); } catch { deskId = ""; }
    try { deskBuild = deskBuildOf(getActive()); } catch { deskBuild = null; }
    drawKeyboard(); drawParts();
  };
  read();
  /* A partner's keyboard on the desk is known once the account service has told the page of it; then its voice and lights show. */
  knowDeskPartner(getActive()).then((known) => { if (known) { read(); readCase(); } }).catch(() => {});
}

wire();
drawLine();
refresh();
loadDesk();

/* A part's sheet in Your items leads here with the part's row in the address
   (#wb-part-mat): the row opens and comes into view. */
function openFromHash() {
  const id = location.hash.slice(1);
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
