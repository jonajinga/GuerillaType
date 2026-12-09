/* The Settings card social-lite (M9) adds: Result tags. Imported by
   settings-boot.js. Presets were the other card until release 43, when
   they became pins (engine/pins.js): the Presets group is one line to
   You, then Pinned, and needs no script.

   The card works the same signed in or out: it is part of the profile,
   saved in this browser, and travels with sync like every other
   setting when the profile is in an account. */

import { countHtml } from "../util/short-count.js";
import { getActive } from "../profiles.js";
import { setTagEnabled } from "../personal.js";
import { TAGS, TAGS_MAX_ENABLED, enabledTags } from "../engine/social.js";
import { $ } from "../util/dom.js";
import { iconNode } from "../util/icons.js";

const NOT_SAVED = "Not saved: this browser has no room left for it. Export a backup in Settings, then delete a profile you no longer need.";

export function mountPersonal() {
  mountTags();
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
    status.innerHTML = `${countHtml(on.size, TAGS_MAX_ENABLED, "")} offered on the results card.`;
  }
  paint();
}
