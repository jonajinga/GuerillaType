/* Settings > Text and cursor (src/settings.njk; the owner's requests of
   9 November 2026, "add as many fonts as you can" and "text layout
   settings: justified text, indents, line height"):

   - Find a font: a box above the typing font's list that leaves in it
     only the fonts whose name, note, group or scripts hold every word
     typed. The list keeps the font in use, whatever is typed.
   - Your font file (own-font.js): chosen, replaced and deleted here,
     kept in this browser for the profile. Choosing one picks "Your font
     file" in the list, as a press on a background card picks it.
   - Text layout: Justify (a switch), Paragraph indent (a list), and Line
     height, Paragraph spacing and Letter spacing (sliders with
     Automatic, as the typing font size has). Each is saved as a
     preference and put on the page at once (util/pref-write.js,
     look.js applyTextLayout), so the preview above and the page under
     the Settings dialog show it.

   The Reading section's two (the font for long texts and the reader's
   width) are settings-reading.js's. */

import { getActive, getActiveId } from "../profiles.js";
import { writePreference, applyPreference } from "../util/pref-write.js";
import { confirmModal } from "../util/modal.js";

/* The sliders: the preference, how its value is shown, the value the
   slider rests on while Automatic, and the range a saved value must be
   in (look.js reads the same). */
export const LAYOUT_RANGES = [
  ["lineHeight", (v) => v.toFixed(2), 1.55, 1, 3],
  ["paraGap", (v) => v.toFixed(2) + " em", 1, 0, 4],
  ["letterSpacing", (v) => v.toFixed(2) + " em", 0, -0.1, 0.5],
];
const INDENTS = ["0", "1.5", "3"];

const fold = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function mountTextLayoutSettings({ signal } = {}) {
  const prefs = () => ((getActive() || {}).preferences || {});
  const on = (el, ev, fn) => { if (el) el.addEventListener(ev, fn, signal ? { signal } : undefined); };

  /* ── Find a font ── */
  const find = document.getElementById("font-find");
  const pick = document.getElementById("pref-typingFont");
  const count = document.getElementById("font-find-count");
  function filter() {
    if (!find || !pick) return;
    const words = fold(find.value).split(/\s+/).filter(Boolean);
    let shown = 0, first = null;
    for (const g of pick.querySelectorAll("optgroup")) {
      let any = false;
      for (const o of g.querySelectorAll("option")) {
        const hay = fold(`${o.textContent} ${o.dataset.find || ""} ${g.label}`);
        const hit = !words.length || words.every((w) => hay.includes(w)) || o.value === pick.value;
        /* hidden alone leaves an option in Safari's list; disabled as
           well keeps it from being chosen by the keys. The one in use
           stays, so the list never shows a font that is not chosen. */
        o.hidden = !hit;
        o.disabled = !hit;
        if (hit) { any = true; if (o.value !== pick.value) { shown++; if (!first) first = o; } }
      }
      g.hidden = !any;
    }
    if (count) count.textContent = !words.length ? "" : shown ? `${shown} ${shown === 1 ? "font matches" : "fonts match"}. Open the list to choose.` : "No font matches. Try another word.";
    return first;
  }
  on(find, "input", filter);
  /* Enter in the box picks the first font found, as a search does. */
  on(find, "keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const first = filter();
    if (!first || !pick) return;
    pick.value = first.value;
    pick.dispatchEvent(new Event("input", { bubbles: true }));
    pick.dispatchEvent(new Event("change", { bubbles: true }));
    if (count) count.textContent = `${first.textContent.split(":")[0]} is your typing font.`;
  });
  on(pick, "change", () => { if (find && find.value) filter(); });

  /* ── Your font file ── */
  const fileInput = document.getElementById("own-font-file");
  const chooseBtn = document.getElementById("own-font-choose");
  const deleteBtn = document.getElementById("own-font-delete");
  const status = document.getElementById("own-font-status");
  const mod = () => import("../own-font.js");
  let kept = null;
  function showOwn(rec) {
    kept = rec || null;
    if (deleteBtn) deleteBtn.hidden = !rec;
    if (chooseBtn) chooseBtn.textContent = rec ? "Choose another font file" : "Choose a font file";
    if (!status) return;
    if (rec) status.textContent = `${rec.name} is kept in this browser.${pick && pick.value === "file" ? " It is your typing font." : " Choose Your font file in the list above to type in it."}`;
    else if (pick && pick.value === "file") status.textContent = "This browser keeps no font file for this profile, so the default font is shown. Choose a file to use your own.";
    else status.textContent = "";
  }
  const readOwn = () => mod().then((m) => m.loadOwnFont(getActiveId())).then(showOwn).catch(() => showOwn(null));
  readOwn();
  on(pick, "change", () => showOwn(kept));
  on(chooseBtn, "click", () => { if (fileInput) fileInput.click(); });
  on(fileInput, "change", async () => {
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = "";
    if (!file) return;
    if (status) status.textContent = "Reading the font.";
    const m = await mod();
    const res = await m.saveOwnFont(getActiveId(), file);
    if (!res.ok) {
      if (status) status.textContent = res.message;
      return;
    }
    /* A new file under the same choice: the face on the page is
       replaced (look.js reads the store again). */
    if (pick && pick.value !== "file") {
      pick.value = "file";
      pick.dispatchEvent(new Event("input", { bubbles: true }));
      pick.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      applyPreference("typingFont");
    }
    showOwn(res.record);
  });
  on(deleteBtn, "click", async () => {
    const ok = await confirmModal({
      title: "Delete your font file?",
      message: "It is deleted from this browser. The file on your device stays where it is.",
      confirmLabel: "Delete it",
      danger: true,
      typed: "delete",
    });
    if (!ok) return;
    const m = await mod();
    await m.removeOwnFont(getActiveId());
    m.dropOwnFont();
    /* With it gone, the default font, as the list will show. */
    if (pick && pick.value === "file") {
      pick.value = "jetbrains-mono";
      pick.dispatchEvent(new Event("input", { bubbles: true }));
      pick.dispatchEvent(new Event("change", { bubbles: true }));
    }
    showOwn(null);
    if (status) status.textContent = "Your font file is deleted from this browser.";
    if (chooseBtn) chooseBtn.focus();
  });

  /* ── Text layout ── */
  const justify = document.getElementById("pref-textJustify");
  const indent = document.getElementById("pref-textIndent");
  on(justify, "change", () => { writePreference("textJustify", justify.checked); applyPreference("textJustify"); });
  on(indent, "change", () => { writePreference("textIndent", Number(indent.value) || 0); applyPreference("textIndent"); });
  const sliders = LAYOUT_RANGES.map(([key, fmt, rest, lo, hi]) => {
    const el = document.getElementById("pref-" + key);
    const out = document.getElementById("pref-" + key + "-out");
    const valid = () => { const v = prefs()[key]; const n = Number(v); return v != null && v !== "" && Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
    const show = () => { const v = valid(); if (out) out.textContent = v == null ? "auto" : fmt(v); };
    const sync = () => { const v = valid(); if (el) el.value = String(v == null ? rest : v); show(); };
    const save = () => {
      writePreference(key, Number(el.value), { quiet: true });
      applyPreference(key);
      show();
    };
    on(el, "input", save);
    on(el, "change", save);
    /* Back to the page's own value. */
    on(document.querySelector(`[data-pref-auto="${key}"]`), "click", () => {
      writePreference(key, null, { quiet: true });
      applyPreference(key);
      sync();
    });
    return sync;
  });

  function sync() {
    const p = prefs();
    if (justify) justify.checked = p.textJustify === true;
    if (indent) indent.value = INDENTS.includes(String(p.textIndent)) ? String(p.textIndent) : "0";
    sliders.forEach((s) => s());
    readOwn();
    filter();
  }
  sync();
  return { sync };
}
