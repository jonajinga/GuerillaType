/* Settings, Profile and data, Presets (release 518): your presets, each
   with Apply and Delete, and a name field with Save these settings.
   Imported by settings-boot.js, which hands it the way it reloads the
   page after settings change, so every control shows the preset's
   values (as Import settings does). */

import { getActive } from "../profiles.js";
import { settingPresetsOf, saveSettingPreset, applySettingPreset, deleteSettingPreset, SETTING_PRESETS_MAX, PRESET_NAME_MAX } from "../setting-presets.js";
import { $ } from "../util/dom.js";

export function mountSettingPresets({ beforeApply = () => {}, afterApply = () => location.reload() } = {}) {
  const list = $("#setting-presets");
  const field = $("#setting-preset-name");
  const saveBtn = $("#setting-preset-save");
  const status = $("#setting-presets-status");
  if (!list || !field || !saveBtn) return;
  const say = (msg) => { if (status) status.textContent = msg || ""; };

  function paint() {
    const all = settingPresetsOf(getActive());
    list.textContent = "";
    for (const p of all) {
      const row = document.createElement("div");
      row.className = "glist__row setting-preset";
      row.setAttribute("role", "listitem");
      const name = document.createElement("span");
      name.className = "glist__label setting-preset__name";
      name.textContent = p.name;
      const acts = document.createElement("span");
      acts.className = "setting-preset__acts";
      const apply = document.createElement("button");
      apply.type = "button";
      apply.className = "btn btn--small";
      apply.dataset.apply = p.name;
      apply.textContent = "Apply";
      apply.setAttribute("aria-label", `Apply ${p.name}`);
      const del = document.createElement("button");
      del.type = "button";
      del.className = "btn btn--small btn--ghost";
      del.dataset.delete = p.name;
      del.textContent = "Delete";
      del.setAttribute("aria-label", `Delete ${p.name}`);
      acts.append(apply, del);
      row.append(name, acts);
      list.append(row);
    }
    list.hidden = !all.length;
  }

  list.addEventListener("click", (e) => {
    const a = e.target.closest("[data-apply]");
    if (a) {
      const name = a.dataset.apply;
      beforeApply();
      if (!applySettingPreset(name)) { say("Not applied: this browser has no room left for it."); return; }
      afterApply(`Applied ${name}.`);
      return;
    }
    const d = e.target.closest("[data-delete]");
    if (d) {
      const name = d.dataset.delete;
      if (!deleteSettingPreset(name)) { say("Not saved: this browser has no room left for it."); return; }
      say(`${name} is deleted.`);
      paint();
      field.focus();
    }
  });
  function save() {
    if (!field.value.trim()) { say(`Name the preset first, up to ${PRESET_NAME_MAX} characters.`); return; }
    const got = saveSettingPreset(field.value);
    if (got.error) { say(got.error); return; }
    field.value = "";
    say(got.replaced
      ? `${got.name} now holds your settings as they are.`
      : `${got.name} is saved: ${settingPresetsOf(getActive()).length} of ${SETTING_PRESETS_MAX}.`);
    paint();
  }
  saveBtn.addEventListener("click", save);
  field.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); save(); } });
  paint();
}
