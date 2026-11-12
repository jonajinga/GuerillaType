/* The two Settings cards social-lite (M9) adds: Presets and Result
   tags. Imported by settings-boot.js, which passes `refresh`, the
   function that repaints every control on the page from the profile,
   so that applying a preset shows its values at once.

   Both cards work the same signed in or out: they are part of the
   profile, saved in this browser, and travel with sync like every
   other setting when the profile is in an account. */

import { getActive } from "../profiles.js";
import { savePreset, deletePreset, applyPreset, setTagEnabled } from "../personal.js";
import { TAGS, TAGS_MAX_ENABLED, enabledTags, presetsOf, practiceLabel, practiceUrl, PRESET_SLOTS } from "../engine/social.js";
import { $ } from "../util/dom.js";
import { confirmModal } from "../util/modal.js";

const NOT_SAVED = "Not saved: this browser has no room left for it. Export a backup in Settings, then delete a profile you no longer need.";

export function mountPersonal({ refresh } = {}) {
  mountPresets(refresh);
  mountTags();
}

/* ---------------- presets ---------------- */

function mountPresets(refresh) {
  const list = $("#preset-list");
  if (!list) return;
  const slotSel = $("#preset-slot");
  const practiceSel = $("#preset-practice");
  const namingSel = $("#preset-naming");
  const status = $("#preset-status");
  const say = (msg) => { status.textContent = msg; };

  /* The slot picker shows which slots are taken, so saving over one is
     never a surprise; the first free slot is picked when the card is
     drawn and after each save. */
  function paintSlots(selectFree) {
    const taken = new Map(presetsOf(getActive()).map((p) => [p.slot, p]));
    for (const o of slotSel.options) o.textContent = taken.has(o.value) ? `${o.value} (has ${taken.get(o.value).name})` : `${o.value} (empty)`;
    if (selectFree) {
      const free = PRESET_SLOTS.find((s) => !taken.has(s));
      if (free) slotSel.value = free;
    }
  }

  function paint() {
    const presets = presetsOf(getActive());
    list.textContent = "";
    if (!presets.length) {
      const li = document.createElement("li");
      li.className = "presets__empty";
      li.textContent = "No presets yet. Set things up the way you like them, then save them here.";
      list.append(li);
    }
    for (const p of presets) {
      const li = document.createElement("li");
      li.className = "presets__item";
      li.dataset.slot = p.slot;
      const name = document.createElement("span");
      name.className = "presets__name";
      const letter = document.createElement("strong");
      letter.textContent = p.slot;
      name.append(letter, document.createTextNode(" " + p.name));
      const what = document.createElement("span");
      what.className = "presets__what";
      const n = Object.keys(p.settings).length + Object.keys(p.preferences).length;
      what.textContent = `${practiceLabel(p.practice)} · ${n} settings · saved ${new Date(p.at).toLocaleDateString()}`;
      const acts = document.createElement("span");
      acts.className = "presets__acts";
      const apply = document.createElement("button");
      apply.type = "button";
      apply.className = "btn btn--small btn--primary";
      apply.textContent = "Apply";
      apply.dataset.presetApply = p.slot;
      apply.addEventListener("click", () => {
        if (!applyPreset(p.slot)) { say(NOT_SAVED); return; }
        if (typeof refresh === "function") refresh();
        say(`${p.name} applied. Its settings are the ones in use now.`);
      });
      const open = document.createElement("a");
      open.className = "btn btn--small";
      open.href = practiceUrl(p.practice);
      open.textContent = `Apply and open ${practiceLabel(p.practice)}`;
      open.dataset.presetOpen = p.slot;
      // Applying first is the point of the link: the practice page reads
      // the settings from the profile when it loads.
      open.addEventListener("click", () => { applyPreset(p.slot); });
      const del = document.createElement("button");
      del.type = "button";
      del.className = "btn btn--small btn--ghost";
      del.textContent = "Delete";
      del.dataset.presetDelete = p.slot;
      del.addEventListener("click", async () => {
        const ok = await confirmModal({ title: `Delete the preset "${p.name}"?`, message: "The settings you are using now stay as they are.", confirmLabel: "Delete preset", danger: true, typed: "delete" });
        if (!ok) return;
        if (!deletePreset(p.slot)) { say(NOT_SAVED); return; }
        say(`${p.name} deleted.`);
        paint();
        paintSlots(false);
      });
      acts.append(apply, open, del);
      li.append(name, what, acts);
      list.append(li);
    }
  }

  $("#preset-save").addEventListener("click", () => {
    const slot = slotSel.value;
    const had = presetsOf(getActive()).find((p) => p.slot === slot);
    const saved = savePreset(slot, practiceSel.value, namingSel.value === "auto");
    if (!saved) { say(NOT_SAVED); return; }
    const now = presetsOf(saved).find((p) => p.slot === slot);
    say(had ? `Slot ${slot} now holds ${now ? now.name : "the settings in use"}, replacing ${had.name}.` : `Saved as ${now ? now.name : "slot " + slot}.`);
    paint();
    paintSlots(true);
  });

  paint();
  paintSlots(true);
}

/* ---------------- result tags ---------------- */

function mountTags() {
  const box = $("#tag-picker");
  if (!box) return;
  const status = $("#tag-picker-status");

  function paint() {
    const on = new Set(enabledTags(getActive()));
    box.textContent = "";
    for (const t of TAGS) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tag-chip";
      b.dataset.tag = t.id;
      b.setAttribute("aria-pressed", on.has(t.id) ? "true" : "false");
      b.textContent = t.label;
      b.addEventListener("click", () => {
        const want = b.getAttribute("aria-pressed") !== "true";
        const res = setTagEnabled(t.id, want);
        if (res === false) {
          status.textContent = `Up to ${TAGS_MAX_ENABLED} tags can be offered. Switch one off first.`;
          return;
        }
        if (!res) { status.textContent = NOT_SAVED; return; }
        paint();
      });
      box.append(b);
    }
    status.textContent = `${on.size} of ${TAGS_MAX_ENABLED} offered on the results card.`;
  }
  paint();
}
