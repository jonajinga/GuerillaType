/* Modifiers in Settings (partials/settings/modifiers.njk, #modifiers,
   one level down from Typing test): the picker the Modifiers dialog
   beside a test has (partials/mods-picker.njk, pages/mods-picker.js),
   with a switch for each test modifier and, under one that is on, the
   choices it takes. Saved through util/mods-pref.js, as the dialog
   saves them, so the two cannot disagree.

   Mounted by settings-boot.js before it mounts the page script
   (settings-page.js), so every control shows the profile's value, and
   the slot lists have their choices, before the changed markers are
   worked out. A switch turned on that cannot go with another turns
   that one off; the other's switch follows, with a change event so its
   changed marker follows too, and the page says so. The row in Typing
   test that opens the picker says how many are on. */

import { MODIFIERS, clashText } from "../engine/modifiers.js";
import { profileMods, writeModifier, writeModOption, slotValues, fillSlotSelect } from "../util/mods-pref.js";
import { mountModsPicker } from "./mods-picker.js";
import { mountTypingSettings, syncTypingSettings } from "./settings-typing.js";

const boxes = () => [...document.querySelectorAll("#modifiers input[data-mod]")];
const options = () => [...document.querySelectorAll("#modifiers select[data-mod-option]")];

/* Every control from the profile. Called at load, and by settings-boot.js
   after something changed many settings at once (a preset, a reset). */
export function syncModControls() {
  for (const sel of document.querySelectorAll("#modifiers select[data-fill]")) fillSlotSelect(sel);
  const set = profileMods();
  for (const box of boxes()) box.checked = set.on.includes(box.dataset.mod);
  const value = {
    modAhead: set.ahead, modReadAhead: set.hidden, modLetter: set.letter, modLayoutEvery: set.every,
  };
  slotValues(set.lists).forEach((v, i) => { value[`modList${i + 1}`] = v; });
  slotValues(set.layouts).forEach((v, i) => { value[`modLayout${i + 1}`] = v; });
  for (const sel of options()) {
    const v = value[sel.dataset.modOption];
    if (v != null && sel.value !== String(v)) sel.value = String(v);
  }
  if (picker) picker.refresh();
  paintOpener(set);
  syncTypingSettings();
}

/* The row in Typing test that opens the picker: "None", or how many. */
function paintOpener(set) {
  const out = document.getElementById("modifiers-now");
  if (!out) return;
  const n = set.on.length;
  const text = n ? `${n} on` : "None";
  if (out.textContent !== text) out.textContent = text;
}

let picker = null;
let quiet = false;
function bind() {
  for (const box of boxes()) {
    box.addEventListener("change", () => {
      if (quiet) return;
      const id = box.dataset.mod;
      const off = writeModifier(id, box.checked);
      paintOpener(profileMods());
      if (!off.length) { if (picker) picker.say(""); return; }
      quiet = true;
      for (const x of off) {
        const other = document.querySelector(`#modifiers input[data-mod="${x}"]`);
        if (other && other.checked) { other.checked = false; other.dispatchEvent(new Event("change", { bubbles: true })); }
      }
      quiet = false;
      if (picker) picker.say(clashText(id, off));
    });
  }
  for (const sel of options()) {
    sel.addEventListener("change", () => {
      writeModOption(sel.dataset.modOption, sel.value);
      /* A slot left empty closes up: show the list as it was kept. */
      if (/^mod(List|Layout)\d$/.test(sel.dataset.modOption)) syncModControls();
    });
  }
}

/* Called by settings-boot.js each time the settings markup is wired:
   once on /settings/, and each time the Settings dialog opens over a
   page (panels.js), which holds a fresh copy of the markup. */
export function mountModControls() {
  const root = document.querySelector("#modifiers [data-mods]");
  if (root && MODIFIERS.length) {
    /* A fresh copy of the markup each time Settings opens over a page. */
    picker = mountModsPicker(root);
    syncModControls();
    bind();
  }
  mountTypingSettings();
}
