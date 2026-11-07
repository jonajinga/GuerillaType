/* Test modifiers on the page (plans/parity.md, section 2): the view they
   ask for, and the Modifiers dialog beside the test. The list, the
   rules for combining and the changes to the words are in
   engine/modifiers.js; saving is util/mods-pref.js, which the Modifiers
   group in Settings uses too.

   THE VIEW. The text carries data-mods with the view modifiers in force
   ("fade mirror"), and css/partials/components/modifiers.css draws them.
   Nothing there changes the size of a letter or a line, so the
   renderer's positions stay good and a keystroke pays nothing for it:
   words are hidden with visibility or opacity, which keep their room,
   and a mirrored or upside-down text is a transform on the text box,
   which the renderer measures around (renderer.js, tt-text--flipped).
   The words the view needs marked (the one the cursor is in, the ones
   it has left) are the renderer's own marks (_markWord), so the page
   asks for them whenever such a modifier is on. What a screen reader
   reads is the engine's text, not the drawing (a11y/test-reader.js),
   so a mirrored or hidden view leaves its words line as it was.

   Motion: words that fade and words that Memory hides go over a short
   fade; with reduced motion they go at once (modifiers.css, and
   base.css cuts every transition then). Nothing else moves. Nothing
   flashes or shakes, by design (notes/modifiers.md). */

import { MODIFIERS, modifierById, idleReason, clashText, modsWords, memorySeconds } from "../engine/modifiers.js";
import { profileMods, writeModifier, writeModOption, slotValues, fillSlotSelect } from "../util/mods-pref.js";

const VIEW = new Set(MODIFIERS.filter((m) => m.kind === "view").map((m) => m.id));
/* The view modifiers that need the renderer to mark words. */
const MARKS = new Set(["fade", "hideAhead", "oneWord", "readAhead", "memory"]);
export const needsWordMarks = (ids) => (ids || []).some((id) => MARKS.has(id));

let memoryTimer = 0;
/* Draw the view of these modifiers on a text element. Called as each
   run starts, before the engine draws its words. */
export function paintView(textEl, ids, set) {
  if (!textEl) return;
  clearTimeout(memoryTimer);
  const view = (ids || []).filter((id) => VIEW.has(id));
  if (view.length) textEl.dataset.mods = view.join(" ");
  else delete textEl.dataset.mods;
  if (view.includes("hideAhead")) textEl.dataset.ahead = String(set.ahead);
  else delete textEl.dataset.ahead;
  if (view.includes("readAhead")) textEl.dataset.read = String(set.hidden);
  else delete textEl.dataset.read;
  textEl.classList.toggle("tt-text--flipped", view.includes("mirror") || view.includes("upsideDown"));
  delete textEl.dataset.memory;
}

/* Memory: the words show, then hide. Returns the seconds they show. */
export function startMemory(textEl, wordCount) {
  clearTimeout(memoryTimer);
  const secs = memorySeconds(wordCount);
  textEl.dataset.memory = "shown";
  memoryTimer = setTimeout(() => { if (textEl.dataset.memory === "shown") textEl.dataset.memory = "gone"; }, secs * 1000);
  return secs;
}
export function stopMemory() { clearTimeout(memoryTimer); }

/* "backward, mirrored" for a button or a line; "none" for none. */
export function modsList(set, ids = null) {
  const w = modsWords(set, ids);
  return w.length ? w.join(", ") : "";
}

/* ── The dialog ──────────────────────────────────────────────────────
   mountModsDialog({ dialog, form, mode, current, adopt, onClose })
     mode()     the test's mode, for "Not for this test" notes;
     current()  the set in force (the address's, for this visit, or the
                profile's);
     adopt()    called before the first change when the set in force is
                the address's, to store it as the person's own, as a
                toggle of the extras does (practice-boot.js);
     onClose({ words, any })  after it closes: whether a change touched
                the words, and whether anything changed at all.
   Returns { open(opener, viaKeyboard), sync() }. */
const WORD_OPTIONS = /^(modList\d|modLetter)$/;
export function mountModsDialog({ dialog, form, mode, current, adopt, onClose }) {
  if (!dialog || !form) return { open() {}, sync() {} };
  const now = dialog.querySelector("#tt-mods-now");
  let opener = null, byKeyboard = false, words = false, any = false;

  const setVal = (name, v) => {
    const el = form.elements.namedItem(name);
    if (el && el.value !== String(v)) el.value = String(v);
  };
  const say = (text) => { if (now) now.textContent = text; };
  const summary = (set) => {
    const w = modsWords(set);
    return w.length ? `On: ${w.join(", ")}.` : "No modifiers are on.";
  };
  function paintRows(set) {
    for (const row of form.querySelectorAll("[data-mod]")) {
      const id = row.dataset.mod;
      const on = set.on.includes(id);
      const box = row.querySelector("input");
      if (box && box.checked !== on) box.checked = on;
      const idle = on ? idleReason(id, mode(), set) : "";
      const el = row.querySelector(".mods-row__idle");
      if (el) { el.textContent = idle; el.hidden = !idle; }
      const opts = form.querySelector(`[data-opts-for="${id}"]`);
      if (opts) opts.hidden = !on;
    }
  }
  function fill() {
    for (const sel of form.querySelectorAll("select[data-fill]")) fillSlotSelect(sel);
    const set = current();
    setVal("modAhead", set.ahead);
    setVal("modReadAhead", set.hidden);
    setVal("modLetter", set.letter);
    setVal("modLayoutEvery", set.every);
    slotValues(set.layouts).forEach((v, i) => setVal(`modLayout${i + 1}`, v));
    slotValues(set.lists).forEach((v, i) => setVal(`modList${i + 1}`, v));
    paintRows(set);
    say(summary(set));
  }

  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("change", (e) => {
    const el = e.target;
    if (!el || !el.name) return;
    if (adopt) adopt();
    if (el.type === "checkbox" && modifierById(el.name)) {
      const off = writeModifier(el.name, el.checked);
      if (modifierById(el.name).kind === "words") words = true;
      any = true;
      const set = profileMods();
      paintRows(set);
      say(off.length ? `${clashText(el.name, off)} ${summary(set)}` : summary(set));
      return;
    }
    if (el.tagName === "SELECT") {
      writeModOption(el.name, el.value);
      if (WORD_OPTIONS.test(el.name)) words = true;
      any = true;
      const set = profileMods();
      /* A slot left empty closes up: show the list as it was kept. */
      if (/^modLayout\d$/.test(el.name)) slotValues(set.layouts).forEach((v, i) => setVal(`modLayout${i + 1}`, v));
      if (/^modList\d$/.test(el.name)) slotValues(set.lists).forEach((v, i) => setVal(`modList${i + 1}`, v));
      paintRows(set);
    }
  });
  dialog.querySelector("#tt-mods-close")?.addEventListener("click", () => dialog.close());
  // A click on the dimmed page around the dialog closes it.
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", async () => {
    for (const b of document.querySelectorAll("[aria-controls='tt-mods-dialog'][aria-expanded]")) b.setAttribute("aria-expanded", "false");
    const changed = { words, any };
    words = any = false;
    const back = opener && opener.isConnected && opener.offsetParent ? opener : null;
    await onClose(changed, { back: byKeyboard ? back : null });
  });

  return {
    open(from, viaKeyboard = false) {
      if (dialog.open) return;
      opener = from || null;
      byKeyboard = !!viaKeyboard;
      words = any = false;
      fill();
      dialog.showModal();
      const btn = document.getElementById("tt-mods");
      if (btn) btn.setAttribute("aria-expanded", "true");
      const first = form.querySelector("input");
      if (first) first.focus({ preventScroll: true });
    },
    sync() { if (dialog.open) fill(); },
  };
}

/* The mode bar's button: the number on, beside the wand, and in the
   phone sheet their names; a screen reader hears the names. */
export function paintModsButton(set) {
  const btn = document.getElementById("tt-mods");
  if (!btn) return;
  const names = modsList(set);
  const n = set.on.length;
  const count = document.getElementById("tt-mods-count");
  const word = document.getElementById("tt-mods-word");
  if (count && count.textContent !== (n ? String(n) : "")) count.textContent = n ? String(n) : "";
  if (word && word.textContent !== (names || "none")) word.textContent = names || "none";
  btn.setAttribute("aria-label", `Modifiers: ${names || "none"}`);
  btn.dataset.on = n ? "true" : "false";
}
