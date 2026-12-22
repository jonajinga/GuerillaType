/* Settings, Typing test and While you type (plans/quiet.md, decisions 2
   and 3, S9): the two small things their rows need beyond a control
   that saves itself.

   ONE CONTROL FOR ONE THING. "Hide UI" and "Hide the mode bar" were two
   switches for the bar above the text. They are one list now, Test bar
   (#pref-testBar): Shown, Without the modes, Hidden. The two old
   controls stay on the page, hidden, in the same row, under their old
   ids, and still hold the two preferences (hideUI, hideToolbar), so a
   stored setting, a preset, a settings file and a link to either id
   work as before. The list sets them and fires their change, and
   settings-boot.js saves them as it always has. (Stop on error keeps
   its two older controls the same way; settings-boot.js already keeps
   those three in step.)

   THE LEVEL. A test is judged at one of five levels (engine/
   test-rules.js), which follows the assists, the difficulty and
   Opposite-hand Shift. Level (#pref-ruleLevel) shows it, and choosing
   one sets those rules, as Test rules beside a test does: each rule's
   own control is set and fires its change, so it is saved the way a
   press on it is saved. Assisted can be kept and left, not chosen:
   which assist to turn on is the person's to say.

   A ROW THAT OPENS A SUB-PAGE SHOWS THE VALUE INSIDE. Restart shows the
   restart key, Minimums whether any is set, Typing font the font. Each
   is read from the profile, so it is right before the controls are
   filled in, and again after any change.

   Mounted through settings-mods.js (mountModControls), which
   settings-boot.js calls each time the settings markup is wired: on
   /settings/, and each time Settings opens over a page. */

import { getActive, testConfig } from "../profiles.js";
import { ruleWord, levelRules } from "../engine/test-rules.js";

const prefs = () => { try { return getActive().preferences || {}; } catch { return {}; } };
const put = (id, text) => {
  const out = document.getElementById(id);
  if (out && out.textContent !== text) out.textContent = text;
};
/* The words of the choice a list would show for a value. */
function choiceText(selectId, value) {
  const sel = document.getElementById(selectId);
  const o = sel && [...sel.options].find((x) => x.value === String(value));
  return o ? o.textContent.trim() : "";
}

const barValue = (p) => (p.hideUI ? "hidden" : p.hideToolbar ? "modes" : "shown");
/* The level the profile's rules make for a test. */
function levelNow(p) {
  let cfg = {};
  try { cfg = testConfig(getActive()); } catch {}
  return ruleWord({ ...cfg, forgiveErrors: !!p.forgiveErrors, spaceSkipsWords: !!p.spaceSkipsWords, ignoreCapitalization: !!p.ignoreCapitalization, skipPunctuation: !!p.skipPunctuation });
}

export function syncTypingSettings() {
  const p = prefs();
  const bar = document.getElementById("pref-testBar");
  if (bar && bar.value !== barValue(p)) bar.value = barValue(p);
  const level = document.getElementById("pref-ruleLevel");
  if (level) {
    const now = levelNow(p);
    if (level.value !== now) level.value = now;
    const assisted = [...level.options].find((o) => o.value === "assisted");
    if (assisted) assisted.disabled = now !== "assisted";
  }
  put("restart-now", choiceText("pref-quickRestart", p.quickRestart || "off"));
  let cfg = null;
  try { cfg = testConfig(getActive()); } catch {}
  put("minimums-now", cfg && (cfg.minWpm || cfg.minAcc || cfg.minBurst) ? "On" : "Off");
  /* "JetBrains Mono: the default" names the font before the colon. */
  put("typing-font-now", p.typingFontLocal ? String(p.typingFontLocal) : choiceText("pref-typingFont", p.typingFont || "jetbrains-mono").split(":")[0]);
}

export function mountTypingSettings() {
  const bar = document.getElementById("pref-testBar");
  if (bar && bar.dataset.bound !== "true") {
    bar.dataset.bound = "true";
    bar.addEventListener("change", () => {
      const want = { "pref-hideUI": bar.value === "hidden", "pref-hideToolbar": bar.value === "modes" };
      for (const [id, on] of Object.entries(want)) {
        const box = document.getElementById(id);
        if (!box || box.checked === on) continue;
        box.checked = on;
        box.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  }
  const level = document.getElementById("pref-ruleLevel");
  if (level && level.dataset.bound !== "true") {
    level.dataset.bound = "true";
    level.addEventListener("change", () => {
      const want = levelRules(level.value);
      if (!want) { syncTypingSettings(); return; }
      for (const [key, value] of Object.entries(want)) {
        const el = document.getElementById(`pref-${key}`);
        if (!el) continue;
        if (el.type === "checkbox") { if (el.checked === value) continue; el.checked = value; }
        else { if (el.value === String(value)) continue; el.value = String(value); }
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  }
  const main = document.getElementById("settings-main");
  if (main && main.dataset.typingBound !== "true") {
    main.dataset.typingBound = "true";
    /* After the control's own listener has saved the change. */
    main.addEventListener("change", () => setTimeout(syncTypingSettings, 0));
  }
  syncTypingSettings();
}
