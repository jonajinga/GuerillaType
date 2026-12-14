/* The Settings card social-lite (M9) adds: Result tags. Imported by
   settings-boot.js. Presets were the other card until release 43, when
   they became pins (engine/pins.js): the Presets group is one line to
   You, then Pinned, and needs no script.

   The card works the same signed in or out: it is part of the profile,
   saved in this browser, and travels with sync like every other
   setting when the profile is in an account. */

import { countHtml } from "../util/short-count.js";
import { getActive } from "../profiles.js";
import { setTagEnabled, addOwnTag, removeOwnTag } from "../personal.js";
import { TAGS, TAGS_MAX_ENABLED, enabledTags, ownTagsOf, tagLabel, OWN_TAGS_CAP, OWN_TAG_MAX } from "../engine/social.js";
import { $ } from "../util/dom.js";
import { iconNode } from "../util/icons.js";

const NOT_SAVED = "Not saved: this browser has no room left for it. Export a backup in Settings, then delete a profile you no longer need.";

export function mountPersonal() {
  mountTags();
  mountOwnTags();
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
      b.className = "glist__row tag-row";
      b.dataset.tag = t.id;
      b.setAttribute("aria-pressed", on.has(t.id) ? "true" : "false");
      const label = document.createElement("span");
      label.className = "glist__label";
      label.textContent = t.label;
      const check = document.createElement("span");
      check.className = "tag-row__check";
      check.setAttribute("aria-hidden", "true");
      check.append(iconNode("check"));
      b.append(label, check);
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
    status.innerHTML = `${countHtml(on.size, TAGS_MAX_ENABLED, "")} offered on the results card and in the test's Tags.`;
  }
  paint();
}

/* ---------------- your own tags ----------------

   The owner, December 13, 2026: a tag of your own, up to 16
   characters, private to you (engine/social.js). Written here or in
   the test's Tags; removed here or there. A run that carries one keeps
   it when it is removed from this list. */

function mountOwnTags() {
  const box = $("#own-tags");
  const field = $("#own-tag-new");
  const addBtn = $("#own-tag-add");
  const status = $("#own-tags-status");
  if (!box || !field || !addBtn) return;
  const say = (msg) => { if (status) status.textContent = msg || ""; };

  function paint() {
    const own = ownTagsOf(getActive());
    box.textContent = "";
    for (const id of own) {
      const row = document.createElement("div");
      row.className = "glist__row tag-row own-tag-row";
      const label = document.createElement("span");
      label.className = "glist__label";
      label.textContent = tagLabel(id);
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "btn btn--small btn--ghost own-tag-row__remove";
      rm.dataset.remove = id;
      rm.textContent = "Remove";
      rm.setAttribute("aria-label", `Remove your tag ${tagLabel(id)}`);
      rm.addEventListener("click", () => {
        if (!removeOwnTag(id)) { say(NOT_SAVED); return; }
        say(`${tagLabel(id)} is removed. Runs that carry it keep it.`);
        paint();
        field.focus();
      });
      row.append(label, rm);
      box.append(row);
    }
    box.hidden = !own.length;
  }
  function add() {
    if (!field.value.trim()) { say(`Write a tag first, up to ${OWN_TAG_MAX} characters.`); return; }
    const got = addOwnTag(field.value, false);
    if (got.error) { say(got.error); return; }
    field.value = "";
    say(`${tagLabel(got.id)} is kept. ${ownTagsOf(getActive()).length} of ${OWN_TAGS_CAP} of your own.`);
    paint();
  }
  addBtn.addEventListener("click", add);
  field.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); add(); } });
  paint();
}
