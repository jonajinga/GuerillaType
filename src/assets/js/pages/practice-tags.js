/* Tags before a test, and Save results (the owner, December 13, 2026).

   Tags: the tags turned on here go on every run finished until they
   are turned off (preferences.runTags; session-recorder.js puts them on
   the run). The rows are the tags offered in Settings, After a run,
   then your own, which you write in the field at the foot, up to 16
   characters. Your own tags are private: they stay in the profile and
   travel only in the account's sync copy, which the service cannot
   read, and nobody else ever sees them (engine/social.js).

   Save results: on unless turned off (preferences.saveResults). Off, a
   run finished on this page is shown and then forgotten
   (practice-boot.js, handleUnsaved). One plain line above the test says
   so while it is off, with a button that turns saving back on, and so
   does the top of the results card.

   Neither applies to a ranked run, a duel, or a race, which always
   count: there the rows are hidden and the line says nothing of saving.

   Everything is drawn with DOM calls; every word is fixed here or is a
   tag's own label, set as text, never as markup. */

import { getActive, updateActive } from "../profiles.js";
import { setRunTags, addOwnTag, removeOwnTag } from "../personal.js";
import { enabledTags, ownTagsOf, runTagsOf, tagLabel, TAGS_PER_RUN, OWN_TAG_MAX } from "../engine/social.js";
import { iconNode } from "../util/icons.js";

const prefsOf = () => ((getActive() || {}).preferences || {});
export const savingPref = () => prefsOf().saveResults !== false;

/* The tags shown as rows: those offered, your own, and any tag on now
   that is neither (switched off in Settings since), so it can be
   turned off. */
function rowTags(p) {
  const on = runTagsOf(p);
  return [...new Set([...enabledTags(p), ...ownTagsOf(p), ...on])];
}

export function mountPracticeTags({ counted = () => false, onClose = () => {} } = {}) {
  const dialog = document.getElementById("tt-tags-dialog");
  const rows = document.getElementById("tt-tags-rows");
  const field = document.getElementById("tt-tags-new");
  const addBtn = document.getElementById("tt-tags-add");
  const status = document.getElementById("tt-tags-status");
  const tagsBtn = document.getElementById("tt-tags");
  const saveBtn = document.getElementById("tt-save");
  let opener = null;
  let byKeyboard = false;
  const say = (msg) => { if (status) status.textContent = msg || ""; };

  function paintFlags() {
    const p = getActive() || {};
    const flags = document.getElementById("tt-flags");
    const saveLine = document.getElementById("tt-flags-save");
    const tagLine = document.getElementById("tt-flags-tags");
    const tagText = document.getElementById("tt-flags-tags-text");
    const off = !counted() && !savingPref();
    const names = runTagsOf(p).map(tagLabel);
    if (saveLine) saveLine.hidden = !off;
    if (tagLine) tagLine.hidden = !names.length;
    if (tagText) {
      const t = names.length ? `Tags: ${names.join(", ")}.` : "";
      if (tagText.textContent !== t) tagText.textContent = t;
    }
    if (flags) flags.hidden = !off && !names.length;
    if (saveBtn) {
      saveBtn.hidden = counted();
      saveBtn.setAttribute("aria-checked", savingPref() ? "true" : "false");
    }
    if (tagsBtn) {
      tagsBtn.hidden = false;
      const word = document.getElementById("tt-tags-word");
      const w = names.length ? names.join(", ") : "none";
      if (word && word.textContent !== w) word.textContent = w;
      tagsBtn.setAttribute("aria-label", `Tags: ${w}`);
    }
  }

  function paintRows() {
    if (!rows) return;
    const p = getActive() || {};
    const on = new Set(runTagsOf(p));
    const own = new Set(ownTagsOf(p));
    rows.textContent = "";
    for (const id of rowTags(p)) {
      const row = document.createElement("div");
      row.className = "tags-dialog__row";
      const sw = document.createElement("button");
      sw.type = "button";
      sw.className = "glist__row tags-dialog__switch";
      sw.setAttribute("role", "switch");
      sw.setAttribute("aria-checked", on.has(id) ? "true" : "false");
      sw.dataset.tag = id;
      const label = document.createElement("span");
      label.className = "glist__label";
      label.textContent = tagLabel(id);
      const track = document.createElement("span");
      track.className = "switch__track";
      track.setAttribute("aria-hidden", "true");
      sw.append(label, track);
      row.append(sw);
      if (own.has(id)) {
        const rm = document.createElement("button");
        rm.type = "button";
        rm.className = "tags-dialog__remove";
        rm.dataset.remove = id;
        rm.setAttribute("aria-label", `Remove your tag ${tagLabel(id)}`);
        rm.append(iconNode("x"));
        row.append(rm);
      }
      rows.append(row);
    }
    if (!rows.children.length) {
      const p2 = document.createElement("p");
      p2.className = "tags-dialog__empty";
      p2.textContent = "No tags are offered. Write one of your own below, or choose some in Settings, After a run.";
      rows.append(p2);
    }
  }

  function toggle(id) {
    const cur = runTagsOf(getActive());
    let next;
    if (cur.includes(id)) next = cur.filter((t) => t !== id);
    else if (cur.length >= TAGS_PER_RUN) { say(`A run can carry up to ${TAGS_PER_RUN} tags. Turn one off first.`); return; }
    else next = [...cur, id];
    if (!setRunTags(next)) { say("Not saved: this browser has no room left for it."); return; }
    say("");
    paintRows();
    paintFlags();
    const sw = rows.querySelector(`[data-tag="${CSS.escape(id)}"]`);
    if (sw) sw.focus({ preventScroll: true });
  }

  function add() {
    const words = field ? field.value : "";
    if (!words.trim()) { say(`Write a tag first, up to ${OWN_TAG_MAX} characters.`); return; }
    const got = addOwnTag(words, true);
    if (got.error) { say(got.error); return; }
    field.value = "";
    say(`${tagLabel(got.id)} is on.`);
    paintRows();
    paintFlags();
  }

  if (rows) rows.addEventListener("click", (e) => {
    const rm = e.target.closest("[data-remove]");
    if (rm) {
      const id = rm.dataset.remove;
      if (removeOwnTag(id)) say(`${tagLabel(id)} is removed. Runs that carry it keep it.`);
      paintRows();
      paintFlags();
      field && field.focus({ preventScroll: true });
      return;
    }
    const sw = e.target.closest("[data-tag]");
    if (sw) toggle(sw.dataset.tag);
  });
  if (addBtn) addBtn.addEventListener("click", add);
  if (field) field.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); add(); }
  });
  document.getElementById("tt-tags-none")?.addEventListener("click", () => {
    if (setRunTags([])) say("All tags are off.");
    paintRows();
    paintFlags();
  });
  if (dialog) {
    document.getElementById("tt-tags-close")?.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => {
      for (const b of document.querySelectorAll("[aria-controls='tt-tags-dialog'][aria-expanded]")) b.setAttribute("aria-expanded", "false");
      const back = byKeyboard && opener && opener.isConnected && opener.offsetParent ? opener : null;
      onClose({ back });
    });
  }

  function setSaving(on) {
    updateActive((p) => {
      p.preferences = { ...(p.preferences || {}), saveResults: !!on };
      return p;
    });
    paintFlags();
  }
  if (saveBtn) saveBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    setSaving(!savingPref());
  });
  /* "Turn saving on", above the test and on the card. */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-save-on]");
    if (!b) return;
    setSaving(true);
    const card = b.closest(".results__sub");
    if (!card) return;
    card.textContent = "Saving is on again. The next run you finish is saved.";
    /* The button is gone; the line that took its place has its focus. */
    card.tabIndex = -1;
    card.focus({ preventScroll: true });
  });
  document.getElementById("tt-flags-tags-edit")?.addEventListener("click", (e) => open(e.currentTarget, e.detail === 0));
  window.addEventListener("gt:profiles-saved", () => { paintFlags(); if (dialog && dialog.open) paintRows(); });

  function open(from, viaKeyboard = false) {
    if (!dialog || dialog.open) return;
    opener = from || null;
    byKeyboard = !!viaKeyboard;
    say("");
    paintRows();
    dialog.showModal();
    if (tagsBtn) tagsBtn.setAttribute("aria-expanded", "true");
    const first = rows && rows.querySelector("[data-tag]");
    (first || field)?.focus({ preventScroll: true });
  }

  paintFlags();
  return { open, paint: paintFlags };
}
