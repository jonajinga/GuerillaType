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
import { mountLiveKeyboard, showLiveKeyboard, highlightChar, markMistake, setKeyboardBuild, setKeyboardSize, setKeyboardStill, setKeyboardSkin } from "../viz/live-keyboard.js";
import { patchKeyboardBox } from "./settings-keyboard.js";
import {
  FORMS, FEELS, DEPTHS, LEGEND_SIZES, LEGEND_POSITIONS, LIGHT_MODES, LIGHT_COLORS, BRIGHTNESS, BUILDS_MAX,
  FORM_NAMES, FEEL_NAMES, DEPTH_NAMES, SIZE_NAMES, POSITION_NAMES, LIGHT_NAMES, COLOR_NAMES, BRIGHT_NAMES, LIGHT_CSS,
  buildsOf, resolveBuild, buildLook, keepsPlain, describeBuild, withSetting, withActive, withNewBuild, withoutBuild,
} from "../keyboards/build.js";

const $ = (id) => document.getElementById(id);
const LINE = "Type this line to feel the keys.";
const UNDO_MAX = 20;

const root = document.querySelector("[data-workbench]");
let editId = null;           // the build being made
let undo = [];               // earlier values of preferences.keyboard
let deskId = "";             // the keyboard on the desk of the quarters, if any
let pos = 0;                 // how far along the line to type on
let skin = null;

const prefs = () => ((getActive() || {}).preferences) || {};
const layoutNow = () => ((getActive() || {}).settings || {}).layout || "qwerty";
const current = () => {
  const k = buildsOf(prefs());
  return k.builds.find((b) => b.id === editId) || k.builds.find((b) => b.id === k.active) || k.builds[0];
};
const resolved = () => resolveBuild(prefs(), current());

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
  if (!saved) { say("This browser has no room left, so that change was not kept."); return false; }
  undo = canUndo ? [...undo, before].slice(-UNDO_MAX) : [];
  patchKeyboardBox();
  return true;
}
function say(text) { const s = $("wb-status"); if (s) s.textContent = text; }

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
function swatches(value, onPick, label) {
  const ul = h("ul", { class: "wb-swatches" });
  for (const v of LIGHT_COLORS) {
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
  keycaps: {
    value: (r) => (deskId && r.keycaps !== "ink" && prefs().plainKeyboard !== true ? "Desk keyboard" : "Ink and paper"),
    body: (r) => {
      const onDesk = !!deskId && r.keycaps !== "ink" && prefs().plainKeyboard !== true;
      const names = { ink: "Ink and paper", desk: "Desk keyboard" };
      const list = deskId ? ["ink", "desk"] : ["ink"];
      const pick = (v) => set({ keycaps: v === "ink" ? "ink" : null }, `Keycaps: ${names[v]}.`, v === "desk" && prefs().plainKeyboard === true ? () => writePreference("plainKeyboard", false, { quiet: true }) : null);
      return [
        choiceRows(list, onDesk ? "desk" : "ink", names, pick, "Keycaps"),
        deskId ? null : h("p", { class: "wb-note", text: "The colors of a keyboard on your desk show here when you have one." }),
      ];
    },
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
      h("p", { class: "wb-note", text: "A key stays still when your device asks for less motion, or when Keep the keyboard still is on in Settings." }),
    ],
  },
  lights: {
    value: (r) => LIGHT_NAMES[r.light.mode],
    body: (r) => {
      const lit = ["steady", "press", "trail"].includes(r.light.mode);
      return [
        choiceRows(LIGHT_MODES, r.light.mode, LIGHT_NAMES, (v) => set({ light: { mode: v } }, `Lights: ${LIGHT_NAMES[v]}.`), "Light"),
        lit ? swatches(r.light.color, (v) => set({ light: { color: v } }, `Light color: ${COLOR_NAMES[v]}.`), "Color") : null,
        lit ? segField(BRIGHTNESS, r.light.brightness, BRIGHT_NAMES, (v) => set({ light: { brightness: v } }, `Brightness: ${BRIGHT_NAMES[v]}.`), "Brightness") : null,
      ];
    },
  },
};

/* Rows keep their open state while a choice redraws them. */
function drawParts() {
  const r = resolved();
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
  /* Every legend shows here: the fading keyboard needs a run's learning. */
  const look = { ...buildLook(p, base, b), labels: base.labels === "fading" ? "lower" : base.labels };
  mountLiveKeyboard(drawnLayout(p, layoutNow()), look);
  setKeyboardBuild(r);
  setKeyboardSize(1);
  setKeyboardStill(p.keyboardStill === true);
  setKeyboardSkin(p.plainKeyboard === true || r.keycaps === "ink" ? null : skin);
  showLiveKeyboard(true);
  highlightChar(LINE[pos] || null);
  const text = describeBuild(r, { keys: "Press keys on the line below to see it at work." });
  $("wb-describe").textContent = text;
  const svg = $("tt-live-keyboard-svg");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-labelledby", "wb-describe");
}

function drawLine() {
  const line = $("wb-line");
  line.replaceChildren(h("span", { class: "is-done", text: LINE.slice(0, pos) }), h("span", { class: "is-cur", text: LINE[pos] || "" }), h("span", { text: LINE.slice(pos + 1) }));
}
/* The sound of the build being made (release K4), when Sound is on: the
   feel is the build's and the case is the desk keyboard's. The code that
   reads the desk loads here, once, and the case is read again as the page
   redraws. */
let caseKind = "plastic", feelNow = "linear", voiceMod = null;
const heard = () => ({ feel: feelNow, material: caseKind });
function readCase() {
  if (voiceMod) { try { caseKind = voiceMod.voiceOf().material; } catch { caseKind = "plastic"; } }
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
  $("wb-builds-note").textContent = full ? "You have six builds, the most you can keep. Delete one to make another." : "";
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
  $("wb-show-kb").addEventListener("change", (e) => { writePreference("showVirtualKeyboard", e.target.checked); patchKeyboardBox(); say(e.target.checked ? "The keyboard shows under your typing text." : "The keyboard is off under your typing text."); });
  wireTry();
}

/* The keyboard on the desk lends its colors unless the build or Settings
   says plain; its code loads after the first paint. */
async function loadDesk() {
  try {
    const m = await import("../keyboards/skin.js");
    deskId = m.deskKeyboardId(getActive());
    /* Worked out as if the person wore it, so the preview can show it
       whenever the build being made asks for it; what is kept for the
       first paint of the typing page then follows the real choice. */
    const s = await m.skinLater({ ...(getActive() || {}), preferences: { ...prefs(), plainKeyboard: false, keyboard: undefined } });
    skin = s || null;
    if (keepsPlain(prefs())) { try { localStorage.removeItem("tt:kb-skin"); } catch { /* none */ } }
  } catch { /* no desk keyboard */ }
  drawKeyboard(); drawParts();
}

wire();
drawLine();
refresh();
loadDesk();
