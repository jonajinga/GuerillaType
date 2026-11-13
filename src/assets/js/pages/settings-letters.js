/* Settings > Typing test > Letter practice (engine/letters.js): the
   target speed and accuracy every unlocked letter must reach, and the
   progress of the language of the word list chosen on this page, on the
   layout chosen under Keyboard, with Unlock every letter and Reset
   letter progress.

   The speed is typed in the person's unit and kept in wpm, as the pace
   cursor's is. A reset leaves a note (profiles.js markReset) so the
   progress it cleared does not come back from another device through
   sync (sync/merge.js, mergeLetters). */

import { getActive, updateActive, markReset } from "../profiles.js";
import { writePreference } from "../util/pref-write.js";
import { confirmModal } from "../util/modal.js";
import { toast } from "../util/dom.js";
import { speedUnit, inputValue, inputWpm, setSpeedInput } from "../util/speed-unit.js";
import * as Letters from "../engine/letters.js";

const $ = (id) => document.getElementById(id);
const prefs = () => ((getActive() || {}).preferences) || {};

/* The order of letters for a language and layout, worked out once from
   the language's 1k list. */
const orders = {};
async function orderFor(lang, layout) {
  const k = `${lang}|${layout}`;
  if (!orders[k]) {
    orders[k] = fetch(`/data/words/${Letters.orderListFor(lang)}.json`, { cache: "default" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`list ${r.status}`))))
      .then((j) => Letters.letterOrder(Array.isArray(j) ? j : (j && j.words) || [], layout));
    orders[k].catch(() => { delete orders[k]; });
  }
  return orders[k];
}

function languageName(lang) {
  try { return new Intl.DisplayNames(["en"], { type: "language" }).of(lang) || lang; } catch { return lang; }
}
function where() {
  const p = getActive() || {};
  const list = ($("set-language") && $("set-language").value) || (p.settings || {}).language || "en-1k";
  const lang = Letters.letterLanguage(list) || "en";
  const laySel = $("set-layout");
  const layout = (laySel && laySel.value) || (p.settings || {}).layout || "qwerty";
  const layoutName = laySel && laySel.selectedOptions[0] ? laySel.selectedOptions[0].textContent.trim() : layout;
  return { list, lang, layout, layoutName, key: Letters.progressKey(lang, layout), fellBack: !Letters.letterLanguage(list) };
}

export function mountLettersSettings() {
  const wpm = $("pref-lettersWpm");
  const acc = $("pref-lettersAcc");
  const secs = $("pref-lettersSeconds");
  const status = $("letters-status");
  const unlock = $("letters-unlock-all");
  const reset = $("letters-reset");
  if (!wpm || !acc) return null;

  const sync = () => {
    const t = Letters.lettersTarget(prefs());
    setSpeedInput(wpm, speedUnit(), Letters.WPM_MIN, Letters.WPM_MAX);
    if (document.activeElement !== wpm) wpm.value = inputValue(t.wpm, speedUnit());
    acc.value = String(t.acc);
    if (secs) secs.value = String(Letters.lessonSeconds(prefs()));
  };
  /* Typed in the person's speed unit, kept in wpm. */
  const saveWpm = () => {
    const v = inputWpm(parseFloat(wpm.value), speedUnit());
    if (!Number.isFinite(v) || v <= 0) return;
    writePreference("lettersWpm", Math.max(Letters.WPM_MIN, Math.min(Letters.WPM_MAX, Math.round(v))), { quiet: true });
    paint();
  };
  wpm.addEventListener("input", saveWpm);
  wpm.addEventListener("change", () => { saveWpm(); sync(); });
  acc.addEventListener("change", () => { writePreference("lettersAcc", Number(acc.value)); paint(); });
  /* Training's lesson length (release 24). */
  if (secs) secs.addEventListener("change", () => { writePreference("lettersSeconds", Number(secs.value)); });

  let painting = 0;
  async function paint() {
    if (!status) return;
    const w = where();
    const n = ++painting;
    let order = null;
    try { order = await orderFor(w.lang, w.layout); } catch { /* below */ }
    if (n !== painting) return;
    const p = getActive() || {};
    const stored = p.letters && p.letters[w.key];
    const forList = w.fellBack ? "English (letter practice needs a language's word list)" : languageName(w.lang);
    if (!order) {
      status.textContent = `${forList} on ${w.layoutName}: the letters could not be loaded. Check your connection, then reload this page.`;
      if (unlock) unlock.disabled = true;
      return;
    }
    const rec = Letters.cleanProgress(stored, order);
    const open = [...rec.open].length;
    const rows = Letters.letterRows(rec, order, Letters.lettersTarget(p.preferences));
    const ready = rows.filter((r) => r.state !== "locked" && r.ready).length;
    status.textContent = stored
      ? `${forList} on ${w.layoutName}: ${open} of ${order.length} letters unlocked, ${ready} of them at your target.`
      : `${forList} on ${w.layoutName}: not started. The first run starts with ${Letters.START} of ${order.length} letters.`;
    if (unlock) unlock.disabled = open >= order.length;
    if (reset) reset.disabled = !stored;
  }

  if (unlock) unlock.addEventListener("click", async () => {
    const w = where();
    let order;
    try { order = await orderFor(w.lang, w.layout); } catch { toast("The letters could not be loaded. Check your connection, then try again."); return; }
    const saved = updateActive((p) => {
      const all = p.letters && typeof p.letters === "object" && !Array.isArray(p.letters) ? p.letters : {};
      p.letters = { ...all, [w.key]: Letters.unlockAll(Letters.cleanProgress(all[w.key], order), order) };
      return p;
    });
    if (saved) toast(`Every letter is unlocked for ${w.fellBack ? "English" : languageName(w.lang)} on ${w.layoutName}.`);
    paint();
  });
  if (reset) reset.addEventListener("click", async () => {
    const w = where();
    const ok = await confirmModal({
      title: "Reset letter progress?",
      message: `Letter practice for ${w.fellBack ? "English" : languageName(w.lang)} on ${w.layoutName} starts again from ${Letters.START} letters, and each letter's speed and accuracy start again. Your runs, stats and XP stay as they are.`,
      confirmLabel: "Reset",
      danger: true,
      typed: "reset",
    });
    if (!ok) return;
    const saved = updateActive((p) => {
      if (p.letters && typeof p.letters === "object") {
        const next = { ...p.letters };
        delete next[w.key];
        p.letters = next;
      }
      markReset(p, `letters:${w.key}`);
      return p;
    });
    if (saved) toast(`Letter progress reset for ${w.fellBack ? "English" : languageName(w.lang)} on ${w.layoutName}.`);
    paint();
  });
  for (const id of ["set-language", "set-layout"]) {
    const el = $(id);
    if (el) el.addEventListener("change", () => paint());
  }
  sync();
  paint();
  return { sync: () => { sync(); paint(); } };
}
