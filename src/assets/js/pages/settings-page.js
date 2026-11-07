/* The settings page's own behavior (the redesign of 1 November 2026;
   notes/settings-redesign.md): the search, the list of categories,
   "Show only changed", the changed markers with their Reset buttons,
   links to any setting (/settings/#<id>), Start here, and the preview.

   The list of categories is the shared contents (contents.js): it marks
   the category in view, opens the list in a sheet on a phone, and takes
   a reader to a category. This page adds what is its own: a category
   hidden by the search or by Show only changed is shown again before
   the list goes to it.

   It saves nothing itself. Reset sets a control back to its default and
   fires the same input and change events a person's own change fires,
   so settings-boot.js saves it and previews it exactly as it would any
   change. Nothing here writes to storage, so a visit still stores
   nothing (check-polish-fixes E).

   settings-boot.js calls mountSettingsPage() once every control shows
   the profile's values, and calls refresh() after a preset has changed
   many of them at once.

   The page also opens over any other page, in the Settings dialog
   (panels.js). There the dialog's box scrolls instead of the window
   (util/scroller.js), and the `signal` settings-boot.js passes takes
   every listener on the window and the document off again, and stops
   every timer, when the dialog closes. */

import { getActive } from "../profiles.js";
import { isCustomThemeChoice } from "../util/custom-theme.js";
import { readableAccent } from "../util/text-look.js";
import { cursorLook, applyCursorLook } from "../util/cursor-look.js";
import { WordEffects, wordEffectOf, MOVING_EFFECTS } from "../engine/word-effects.js";
import { contentsOf } from "../contents.js";
import { scrollerOf, addressHash } from "../util/scroller.js";
import { speedUnit, inputValue } from "../util/speed-unit.js";

/* Each control's default, as the control shows it: what a brand-new
   profile holds (profiles.js, DEFAULT_SETTINGS and DEFAULT_PREFERENCES,
   read through settings-boot.js). check-settings-page opens the page
   with a new profile and fails if any setting shows as changed, so this
   table cannot drift from the profile's defaults unnoticed. A control
   that is not listed simply has no marker and no Reset. */
const AUTO = "auto";   // a size the stylesheet decides; Reset presses Automatic
/* The choice the page's own markup starts on: the option marked
   selected, or the first. For lists whose choices come from data (the
   background's dimming and blur) or are filled in by a script (the
   pace cursor's tag), so the default is never written twice. */
const MARKUP = "markup";
const DEFAULTS = {
  "set-language": "en-1k",
  "set-layout": "qwerty",
  "pref-layoutEmulate": false,
  "pref-typingFont": "jetbrains-mono",
  "pref-typingFontLocal": "",
  "pref-fontSize": AUTO,
  "pref-maxLineWidth": AUTO,
  "set-caret": "line",
  "set-freedom": true,
  "set-live-wpm": false,
  "pref-speedUnit": "wpm",
  "pref-showLiveAccuracy": false,
  "pref-showLiveBurst": false,
  "pref-showAverage": "off",
  "pref-timerStyle": "both",
  "pref-liveStyle": "text",
  "pref-liveColor": "accent",
  "pref-liveFade": "100",
  "pref-showDecimals": false,
  "pref-graphsFromZero": true,
  "set-smooth-caret": true,
  "pref-caretSmoothSpeed": "medium",
  "pref-cursorColor": "accent",
  "pref-cursorColorCustom": "#e8590c",
  "pref-cursorBlink": "normal",
  "pref-cursorThickness": "shape",
  "pref-cursorHeight": "text",
  "pref-cursorLetter": false,
  "pref-cursorShowsErrors": false,
  "pref-cursorTrail": false,
  "pref-tapeMargin": "30",
  "pref-paceCaretStyle": "line",
  "pref-paceCaret": "off",
  "pref-paceCaretWpm": "60",
  "pref-paceCaretTag": MARKUP,
  "pref-paceRepeat": false,
  "pref-stopOnError": false,
  "pref-forgiveErrors": false,
  "pref-spaceSkipsWords": false,
  "pref-ignoreCapitalization": false,
  "pref-skipPunctuation": false,
  "pref-stopOnErrorMode": "off",
  "pref-difficulty": "normal",
  "pref-minWpm": "",
  "pref-minAcc": "",
  "pref-minBurst": "",
  "pref-failRulesAlso": "",   // the row's hidden list of groups: none
  "pref-confidenceMode": "off",
  "pref-lazyMode": false,
  "pref-strictSpace": false,
  "pref-blindMode": false,
  "pref-indicateTypos": "below",
  "pref-quickRestart": "off",
  "pref-physicalKeyboard": false,
  "pref-showVirtualKeyboard": false,
  "pref-keyboardMode": "next",
  "pref-keyboardSize": "100",
  "pref-keyboardShape": "staggered",
  "pref-keyboardLabels": "lower",
  "pref-keyboardKeys": "numbers",
  "pref-mobileKeyboard": false,
  "pref-keyboardFingerColors": true,
  "pref-showTicker": false,
  "pref-hideUI": false,
  "pref-hideToolbar": false,
  "pref-autoScroll": true,
  "pref-capsLockWarning": true,
  "pref-whitespaceMark": "none",
  "pref-smoothLines": false,
  "pref-highlightWord": false,
  "pref-flipColors": false,
  "pref-colorfulWords": false,
  "pref-typedEffect": "off",
  "pref-wordEffect": "keep",
  "pref-showAllLines": false,
  "pref-reportFrequency": "word",
  "pref-readAloud": "words",
  "pref-singleKeyShortcutsOff": false,
  "pref-soundTheme": "off",
  "pref-errorSound": "thud",
  "pref-haptics": false,
  "pref-timeWarning": "0",
  "pref-soundVolume": "50",
  "pref-themeFollowSystem": false,
  "pref-randomTheme": "off",
  "pref-background": "",
  "pref-randomBackground": "off",
  "pref-backgroundDim": MARKUP,
  "pref-backgroundBlur": MARKUP,
  "pref-backgroundBrightness": "100",
  "pref-backgroundSaturation": "100",
  "pref-backgroundOpacity": "100",
  /* The test modifiers (#modifiers; engine/modifiers.js): every switch
     off, and the choices as a new profile holds them (OPTION_DEFAULTS
     there, profiles.js here). check-modifiers holds these to them. */
  "pref-mod-backward": false,
  "pref-mod-randomCaps": false,
  "pref-mod-capitals": false,
  "pref-mod-morePunct": false,
  "pref-mod-moreNumbers": false,
  "pref-mod-madeUp": false,
  "pref-mod-growing": false,
  "pref-mod-shrinking": false,
  "pref-mod-noLetter": false,
  "pref-mod-mixed": false,
  "pref-mod-fade": false,
  "pref-mod-hideAhead": false,
  "pref-mod-oneWord": false,
  "pref-mod-mirror": false,
  "pref-mod-upsideDown": false,
  "pref-mod-readAhead": false,
  "pref-mod-memory": false,
  "pref-mod-layouts": false,
  "pref-modAhead": "1",
  "pref-modReadAhead": "1",
  "pref-modLetter": "e",
  "pref-modList1": "en-1k",
  "pref-modList2": "es-1k",
  "pref-modList3": "fr-1k",
  "pref-modList4": "de-1k",
  "pref-modLayout1": "qwerty",
  "pref-modLayout2": "dvorak",
  "pref-modLayout3": "colemak",
  "pref-modLayout4": "",
  "pref-modLayoutEvery": "10",
};
for (const k of ["time", "words", "quote", "adaptive", "custom", "book", "lesson", "drill", "challenge", "idiom", "poem", "parable"]) {
  DEFAULTS[`pref-autoAdvance-${k}`] = false;
}


/* More words a person might search with, beyond a setting's own name,
   hint and choices: other sites' names for it, and plain synonyms. Keyed
   by a control's id or by a group's id. A row may also carry its own
   words in a data-keywords attribute. */
const KEYWORDS = {
  "set-language": "language words vocabulary english code wordlist",
  "set-layout": "keymap dvorak colemak azerty qwertz workman",
  "pref-layoutEmulate": "remap keymap emulation",
  "pref-typingFont": "font family typeface monospace",
  "pref-typingFontLocal": "font installed local",
  "pref-fontSize": "font size zoom bigger larger text size",
  "pref-maxLineWidth": "line length columns wrap width",
  "set-caret": "caret shape block line underline beam bar box bracket glow wedge star spark hidden invisible off",
  "set-smooth-caret": "caret animation glide smooth",
  "pref-caretSmoothSpeed": "caret animation glide",
  "pref-cursorColor": "caret colour color accent",
  "pref-cursorColorCustom": "caret colour color picker contrast",
  "pref-cursorBlink": "caret blink blinking flash flashing fade steady",
  "pref-cursorThickness": "caret width thick thin bold weight",
  "pref-cursorHeight": "caret tall short size",
  "pref-cursorLetter": "caret highlight letter character",
  "pref-cursorShowsErrors": "caret error mistake typo red",
  "pref-cursorTrail": "caret trail afterimage effect ghost",
  "pref-tapeMargin": "caret tape margin ticker position",
  "pref-paceCaretStyle": "pace caret ghost shape style",
  "pref-paceCaret": "pace caret ghost race target",
  "pref-paceCaretWpm": "pace caret wpm speed",
  "set-freedom": "freedom forward",
  "set-live-wpm": "wpm speed live counter",
  "pref-speedUnit": "speed unit units wpm cpm wps cps wph words characters per minute second hour measure",
  "pref-showLiveAccuracy": "accuracy live",
  "pref-showLiveBurst": "burst wpm live",
  "pref-timerStyle": "timer clock countdown progress bar",
  "pref-reportFrequency": "refresh update live numbers",
  "pref-stopOnErrorMode": "stop on letter stop on word strict",
  "pref-stopOnError": "stop on letter strict",
  "pref-indicateTypos": "typo show wrong key",
  "pref-blindMode": "blind hide errors colors",
  "pref-confidenceMode": "backspace confidence",
  "pref-difficulty": "expert master fail hard",
  "pref-minWpm": "minimum fail wpm speed threshold",
  "pref-minAcc": "minimum fail accuracy threshold",
  "pref-minBurst": "minimum fail burst threshold",
  "pref-failRulesAlso": "fail rules lessons drills books poems zen adaptive practice apply strict",
  "pref-forgiveErrors": "forgive autocorrect",
  "pref-ignoreCapitalization": "case capitals shift uppercase",
  "pref-skipPunctuation": "punctuation",
  "pref-lazyMode": "accents diacritics",
  "pref-strictSpace": "space",
  "pref-quickRestart": "restart tab esc enter quick",
  "pref-hideUI": "focus zen hide toolbar distraction minimal",
  "pref-hideToolbar": "mode bar hide toolbar",
  "pref-autoScroll": "scroll",
  "pref-showTicker": "ticker strip",
  "pref-whitespaceMark": "space dot bullet whitespace",
  "settings-theme-row": "color colour palette dark light mode appearance preset favorite star",
  "pref-themeFollowSystem": "system dark mode light mode automatic os appearance",
  "pref-randomTheme": "random shuffle surprise",
  "pref-background": "wallpaper background picture image painting art museum print textile pattern photo gallery",
  "pref-randomBackground": "wallpaper background picture random shuffle surprise change after each run",
  "pref-backgroundDim": "wallpaper background dim darken none full strength no dimming",
  "pref-backgroundBlur": "wallpaper background blur soften",
  "pref-backgroundBrightness": "wallpaper background picture brightness bright dark darken lighten",
  "pref-backgroundSaturation": "wallpaper background picture saturation colour color gray grey grayscale vivid",
  "pref-backgroundOpacity": "wallpaper background picture opacity transparency transparent fade see through",
  "own-picture-choose": "wallpaper background custom image own picture photo upload file my picture",
  "pref-liveColor": "timer color colour live numbers accent text faint readout",
  "pref-liveFade": "timer opacity transparency faint faintness subtle live numbers readout strength",
  "pref-showDecimals": "decimals decimal places precision results numbers wpm accuracy",
  "pref-graphsFromZero": "graph chart axis zero start scale fit",
  "pref-capsLockWarning": "caps lock capitals uppercase warning",
  "pref-showAverage": "average mean recent",
  "pref-liveStyle": "readout style bar corner",
  "pref-paceCaretTag": "pace caret tag",
  "pref-paceRepeat": "pace caret repeat race ghost",
  "pref-smoothLines": "scroll smooth lines slide",
  "pref-highlightWord": "highlight current word",
  "pref-flipColors": "flip invert colors colours",
  "pref-colorfulWords": "color colour accent colorful",
  "pref-typedEffect": "fade glow effect animation",
  "pref-wordEffect": "word effect animation burn explode fade hide dots float shrink disappear vanish typed effect",
  "pref-showAllLines": "all lines whole text",
  "pref-keyboardMode": "keymap react static lights",
  "pref-keyboardSize": "keymap size scale",
  "pref-keyboardShape": "keymap shape split ortholinear matrix columns staggered ergonomic layout",
  "pref-keyboardLabels": "keymap legend labels blank uppercase capitals lowercase shift",
  "pref-keyboardKeys": "keymap number row full size letters only keys",
  "reset-settings": "reset defaults factory restore",
  "pref-showVirtualKeyboard": "keymap virtual keyboard",
  "pref-keyboardFingerColors": "finger colors colours",
  "pref-mobileKeyboard": "phone mobile tablet touch soft keyboard typing keyboard tap dvorak colemak layout custom keyboard",
  "pref-physicalKeyboard": "tablet ipad bluetooth keyboard",
  "pref-soundTheme": "sound click audio noise",
  "pref-errorSound": "sound mistake audio",
  "pref-soundVolume": "sound loud quiet audio",
  "pref-timeWarning": "sound timer",
  "pref-haptics": "vibration vibrate buzz haptic",
  "pref-readAloud": "screen reader speech voiceover nvda jaws talkback",
  "pref-singleKeyShortcutsOff": "shortcuts hotkeys speech input",
  "own-theme": "custom theme colors builder palette",
  "look-preview": "preview sample",
  "profiles": "profile switch rename new",
  "presets": "preset save load",
  "result-tags": "tags label",
  "backup": "export import backup json download transfer storage settings file",
  "account-card": "sign in login sync friends public page handle",
  "modifiers": "funbox modifier modifiers mods",
  "pref-mod-backward": "reverse backwards",
  "pref-mod-randomCaps": "random case uppercase shift",
  "pref-mod-capitals": "capital letter uppercase shift title case",
  "pref-mod-morePunct": "symbols brackets specials",
  "pref-mod-moreNumbers": "digits numbers years prices",
  "pref-mod-madeUp": "gibberish pseudo nonsense fake words",
  "pref-mod-growing": "ascending length longer",
  "pref-mod-shrinking": "descending length shorter",
  "pref-mod-noLetter": "without letter lipogram key held back skip",
  "pref-mod-mixed": "polyglot languages mix multilingual",
  "pref-mod-fade": "fade disappear typed",
  "pref-mod-hideAhead": "plus one plus two hide next words",
  "pref-mod-oneWord": "single word plus zero",
  "pref-mod-mirror": "mirror flip reversed",
  "pref-mod-upsideDown": "upside down flip vertical",
  "pref-mod-readAhead": "read ahead hidden current word",
  "pref-mod-memory": "memory memorize remember",
  "pref-mod-layouts": "layoutfluid layout cycling rotate dvorak colemak",
};
for (const k of Object.keys(DEFAULTS)) if (k.startsWith("pref-autoAdvance-")) KEYWORDS[k] = "auto advance next automatic continue";

const SKIP_TEXT = "select, option, script, style, textarea, output, .settings-reset";
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const wide = window.matchMedia("(min-width: 1024px)");
const normalize = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim();
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/* Text an element shows, without what its lists and readouts hold. */
function visibleText(root) {
  let out = "";
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement && n.parentElement.closest(SKIP_TEXT) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  while (walker.nextNode()) out += " " + walker.currentNode.data;
  return out;
}

/* Settings that are not one control. The theme grid: changed when the
   theme in use is not the site's own Light or Dark (or is one you
   built); Reset presses the Light or Dark card of the same kind, so the
   grid itself puts it on and saves it, as a person's press would. */
const themeNow = () => document.documentElement.getAttribute("data-theme") || "light";
function themeCard(id) { return document.querySelector(`#theme-grid .theme-card[data-theme-id="${CSS.escape(id)}"]`); }
function themeName() {
  try { if (isCustomThemeChoice(getActive().preferences || {})) return "Your own"; } catch {}
  const card = themeCard(themeNow());
  return card ? card.querySelector(".theme-card__name").textContent.trim() : themeNow();
}
const CUSTOM = {
  "settings-theme-row": {
    name: "Theme",
    changed: () => {
      try { if (isCustomThemeChoice(getActive().preferences || {})) return true; } catch {}
      return !["light", "dark"].includes(themeNow());
    },
    reset: () => {
      const card = themeCard(themeNow());
      const side = card && card.dataset.mode === "dark" ? "dark" : "light";
      const target = themeCard(side);
      const pick = target && target.querySelector(".theme-card__pick");
      if (pick) pick.click();
      return pick;
    },
  },
};

export function mountSettingsPage({ signal } = {}) {
  const main = document.getElementById("settings-main");
  const bar = document.getElementById("settings-bar");
  if (!main || !bar) return { refresh() {}, settle() {} };
  const scroller = scrollerOf(main);
  const on = (target, type, fn, opts = {}) => target.addEventListener(type, fn, { ...(typeof opts === "boolean" ? { capture: opts } : opts), signal });
  /* Timers that outlive a closed dialog would paint markup that is gone. */
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  if (signal) signal.addEventListener("abort", () => { for (const t of timers) clearTimeout(t); timers.clear(); });
  const search = document.getElementById("settings-search");
  const status = document.getElementById("settings-search-status");
  const announcer = document.getElementById("settings-announce");
  const empty = document.getElementById("settings-empty");
  const emptyText = document.getElementById("settings-empty-text");
  const emptyButton = document.getElementById("settings-empty-clear");
  const changedButton = document.getElementById("settings-changed-only");
  const clearButton = document.getElementById("settings-search-clear");
  const showAll = document.getElementById("settings-show-all");
  const changedCount = document.getElementById("settings-changed-count");
  const contents = contentsOf(bar);
  const toggle = contents.toggle;
  const start = document.getElementById("start-here");
  const sections = [...main.querySelectorAll(".settings-section")];

  /* ---------------- the settings, one item each ---------------- */

  /* An item is a row, or a box that is one thing (a card of its own
     controls, the theme builder, the preview), or a link under Easier
     to read. */
  const items = [];
  for (const section of sections) {
    const sectionTitle = (section.querySelector("h2") || {}).textContent || "";
    const els = [...section.querySelectorAll(".settings__row, .settings-card, #own-theme, #look-preview, .settings-links > li")]
      .filter((el) => el.matches(".settings-card") || !el.closest(".settings-card"));
    for (const el of els) {
      const group = el.closest(".settings-group, .settings__group") || el;
      const groupTitle = (group.querySelector(".settings-group__title") || {}).textContent || "";
      const control = CUSTOM[el.id] ? null : [...el.querySelectorAll("input, select, textarea")].find((c) => c.id in DEFAULTS) || null;
      if (el.matches(".settings__row") && el.querySelector(":scope > label.toggle")) el.dataset.kind = "toggle";
      items.push({ el, section, group, control, custom: CUSTOM[el.id] || null, sectionTitle, groupTitle, reset: null, changed: false, note: null });
    }
  }
  const groupsOf = new Map();
  for (const it of items) {
    if (!groupsOf.has(it.group)) groupsOf.set(it.group, []);
    groupsOf.get(it.group).push(it);
  }
  const present = (it) => !(it.el.hidden || it.el.closest("[hidden]:not(details)"));

  function nameOf(it) {
    if (it.custom) return it.custom.name;
    const label = it.el.querySelector(".field > label");
    if (label) {
      /* Without the live value a slider's label carries ("2.2 rem"),
         or the speed unit a speed's label names, which can change while
         the page is open: "Pace cursor speed", not "(cpm)". */
      const c = label.cloneNode(true);
      c.querySelectorAll("output, [data-speed-unit]").forEach((x) => x.remove());
      return c.textContent.replace(/\s*\(\s*\)/g, "").replace(/\s+/g, " ").trim();
    }
    const named = it.el.querySelector('[id$="-name"]');
    if (named) return named.textContent.trim();
    const h = it.el.querySelector("h2, h3, a");
    if (h) return h.textContent.trim();
    return (it.el.textContent || "").trim().split(/\s{2,}/)[0];
  }
  function keywordsOf(it) {
    return [KEYWORDS[it.control && it.control.id] || "", KEYWORDS[it.el.id] || "", it.el.dataset.keywords || ""]
      .concat([...it.el.querySelectorAll("input, select, button")].map((c) => KEYWORDS[c.id] || "")).join(" ");
  }
  function optionsOf(it) {
    return [...it.el.querySelectorAll("select option")].map((o) => o.textContent.replace(/\s+/g, " ").trim()).filter(Boolean);
  }

  /* ---------------- changed markers and Reset ---------------- */

  function profilePrefs() {
    try { return getActive().preferences || {}; } catch { return {}; }
  }
  function defaultOf(c) {
    const d = DEFAULTS[c.id];
    /* A speed input shows the person's unit; its default is kept in wpm. */
    if (c.dataset && c.dataset.speedInput !== undefined && d !== "" && d !== MARKUP) return inputValue(d, speedUnit());
    if (d !== MARKUP) return d;
    const o = [...c.options].find((x) => x.defaultSelected) || c.options[0];
    return o ? o.value : "";
  }
  function isChanged(c) {
    const d = defaultOf(c);
    if (d === AUTO) return !!profilePrefs()[c.id.replace(/^pref-/, "")];
    if (c.type === "checkbox") return c.checked !== d;
    if (c.type === "number") return !["", "0"].includes(String(c.value).trim()) && String(c.value).trim() !== d;
    return String(c.value) !== String(d);
  }
  function fire(c) {
    c.dispatchEvent(new Event("input", { bubbles: true }));
    c.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function resetItem(it) {
    if (it.custom) {
      const f = it.custom.reset();
      announce(`${nameOf(it)} is back to its default.`);
      try { if (f) f.focus({ preventScroll: true }); } catch {}
      return;
    }
    const c = it.control;
    const d = defaultOf(c);
    if (d === AUTO) {
      const auto = document.querySelector(`[data-pref-auto="${c.id.replace(/^pref-/, "")}"]`);
      if (auto) auto.click();
    } else if (c.type === "checkbox") {
      c.checked = d;
      fire(c);
    } else {
      c.value = d;
      fire(c);
    }
    refresh();
    announce(`${nameOf(it)} is back to its default.`);
    /* With "Show only changed" on, the setting has just left the list:
       focus goes to the next one still in it, or to the search. */
    let f = c;
    if (it.el.closest("[data-settings-hidden]")) {
      const next = items.slice(items.indexOf(it) + 1).concat(items).find((x) => x.changed && x.reset && !x.el.closest("[data-settings-hidden]"));
      f = next ? next.reset : search;
    }
    try { f.focus({ preventScroll: true }); } catch {}
  }
  function resetButton(it) {
    if (it.reset) return it.reset;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "settings-reset";
    b.hidden = true;
    b.append("Reset");
    const sr = document.createElement("span");
    sr.className = "visually-hidden";
    sr.textContent = ` ${nameOf(it)} to its default`;
    b.append(sr);
    b.addEventListener("click", () => resetItem(it));
    it.el.append(b);
    it.reset = b;
    return b;
  }
  function paintChanged() {
    let n = 0;
    for (const it of items) {
      if (!it.control && !it.custom) continue;
      const changed = (it.custom ? it.custom.changed() : isChanged(it.control)) && present(it);
      it.changed = changed;
      if (changed) n++;
      if (changed) it.el.dataset.changed = "";
      else delete it.el.dataset.changed;
      if (changed || it.reset) resetButton(it).hidden = !changed;
    }
    changedCount.textContent = `(${n})`;
    return n;
  }

  /* ---------------- search and "Show only changed" ---------------- */

  let changedOnly = false;
  const openedByFilter = new Set();
  let announceTimer = 0;

  function clearMarks() {
    for (const m of main.querySelectorAll("mark.settings-mark")) {
      const parent = m.parentNode;
      m.replaceWith(document.createTextNode(m.textContent));
      parent.normalize();
    }
    for (const it of items) if (it.note) { it.note.remove(); it.note = null; }
  }
  function mark(root, re) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement && n.parentElement.closest(SKIP_TEXT) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const text = node.data;
      re.lastIndex = 0;
      if (!re.test(text)) continue;
      re.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let last = 0;
      for (let m = re.exec(text); m; m = re.exec(text)) {
        if (!m[0]) { re.lastIndex++; continue; }
        if (m.index > last) frag.append(text.slice(last, m.index));
        const el = document.createElement("mark");
        el.className = "settings-mark";
        el.textContent = m[0];
        frag.append(el);
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.append(text.slice(last));
      node.replaceWith(frag);
    }
  }
  function noteFor(it, choices) {
    const note = document.createElement("span");
    note.className = "settings-match-note";
    const shown = choices.slice(0, 3).map((t) => t.split(":")[0].trim());
    const more = choices.length - shown.length;
    note.textContent = `${choices.length === 1 ? "Matching choice" : "Matching choices"}: ${shown.join(", ")}${more > 0 ? ` and ${more} more` : ""}`;
    (it.el.querySelector(".field") || it.el).append(note);
    it.note = note;
  }

  function apply({ announceNow = false } = {}) {
    const raw = search.value.replace(/\s+/g, " ").trim();
    const words = normalize(raw).split(" ").filter(Boolean);
    const filtering = words.length > 0 || changedOnly;
    clearMarks();
    const re = words.length ? new RegExp(words.map(escapeRe).join("|"), "gi") : null;
    let shown = 0;
    for (const it of items) {
      let ok = present(it);
      let onlyChoices = null;
      if (ok && words.length) {
        const seen = normalize(visibleText(it.el));
        const own = seen + " " + normalize([keywordsOf(it), it.groupTitle, it.sectionTitle].join(" "));
        const opts = optionsOf(it);
        const optsN = opts.map(normalize);
        ok = words.every((w) => own.includes(w) || optsN.some((o) => o.includes(w)));
        /* A word the setting does not show, but one of its choices
           holds: say which choice, since it cannot be highlighted. */
        const unseen = words.filter((w) => !seen.includes(w));
        if (ok && unseen.length) onlyChoices = opts.filter((o, i) => unseen.every((w) => optsN[i].includes(w)));
      }
      if (ok && changedOnly) ok = it.changed;
      if (ok) {
        delete it.el.dataset.settingsHidden;
        shown++;
        if (re) {
          mark(it.el, re);
          if (onlyChoices && onlyChoices.length) noteFor(it, onlyChoices);
        }
      } else if (present(it)) {
        it.el.dataset.settingsHidden = "";
      }
    }
    /* A box or a category with nothing left in it goes too. */
    for (const [group, list] of groupsOf) {
      if (list.some((it) => it.el === group)) continue;
      const any = list.some((it) => present(it) && !("settingsHidden" in it.el.dataset));
      if (filtering && !any) group.dataset.settingsHidden = "";
      else delete group.dataset.settingsHidden;
      if (re && any) for (const t of group.querySelectorAll(":scope > .settings-group__title")) mark(t, re);
    }
    for (const section of sections) {
      const any = items.some((it) => it.section === section && present(it) && !("settingsHidden" in it.el.dataset));
      if (filtering && !any) section.dataset.settingsHidden = "";
      else delete section.dataset.settingsHidden;
    }
    /* Folds open while a match is inside them, and close again after;
       a fold with no match in it is hidden while the page is filtered. */
    for (const d of main.querySelectorAll("details.settings-more")) {
      delete d.dataset.settingsHidden;
      const hasMatch = filtering && [...d.querySelectorAll(".settings__row, .theme-builder")].some((el) => !el.closest("[data-settings-hidden]"))
        && !d.closest("[data-settings-hidden]");
      if (hasMatch && !d.open) { d.open = true; openedByFilter.add(d); }
      if (!filtering && openedByFilter.has(d)) { d.open = false; }
      if (filtering && !hasMatch && !d.closest(".settings-card, #own-theme")) d.dataset.settingsHidden = "";
      else delete d.dataset.settingsHidden;
    }
    if (!filtering) openedByFilter.clear();
    start.hidden = filtering;
    clearButton.hidden = !search.value;
    showAll.hidden = !changedOnly || !shown;

    /* What the status line and the empty box say. */
    const q = `“${raw}”`;
    let line = "";
    if (words.length && changedOnly) line = shown ? `${shown} changed ${shown === 1 ? "setting matches" : "settings match"} ${q}.` : `No changed settings match ${q}.`;
    else if (words.length) line = shown ? `${shown} ${shown === 1 ? "setting matches" : "settings match"} ${q}.` : `No settings match ${q}.`;
    else if (changedOnly) line = shown ? `${shown} ${shown === 1 ? "setting is" : "settings are"} changed from ${shown === 1 ? "its default" : "their defaults"}.` : "Every setting is at its default.";
    if (filtering && !shown) {
      emptyText.textContent = words.length
        ? `${line} Try a shorter word, or another word for the same thing, such as font, sound or keyboard.`
        : "Every setting is at its default. Change one and it shows here.";
      emptyButton.textContent = words.length ? "Clear search" : "Show all settings";
      empty.hidden = false;
    } else {
      empty.hidden = true;
    }
    clearTimeout(announceTimer);
    const say = () => { status.textContent = line; };
    if (announceNow || !line) say();
    else announceTimer = later(say, 450);
    /* Categories came or went: the list marks the one now in view. */
    contents.update();
    return shown;
  }

  function clearFilters() {
    let changed = false;
    if (search.value) { search.value = ""; changed = true; }
    if (changedOnly) { changedOnly = false; changedButton.setAttribute("aria-pressed", "false"); changed = true; }
    if (changed) apply({ announceNow: true });
  }

  search.addEventListener("input", () => apply());
  search.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && search.value) {
      e.preventDefault();
      e.stopPropagation();
      search.value = "";
      apply({ announceNow: true });
    } else if (e.key === "Enter") {
      e.preventDefault();
      const first = items.find((it) => present(it) && !it.el.closest("[data-settings-hidden]"));
      if (!first || !search.value.trim()) return;
      const target = first.el.querySelector("input:not([type=hidden]):not([hidden]), select, textarea, button:not(.settings-reset), a[href]") || first.el;
      reveal(target, { flash: true });
    }
  });
  changedButton.addEventListener("click", () => {
    changedOnly = !changedOnly;
    changedButton.setAttribute("aria-pressed", String(changedOnly));
    apply({ announceNow: true });
    /* On a phone the list covers the page: close it, so the result shows. */
    if (contents.isOpen()) contents.close();
    contents.update();
  });
  clearButton.addEventListener("click", () => {
    search.value = "";
    apply({ announceNow: true });
    search.focus();
  });
  showAll.addEventListener("click", () => {
    clearFilters();
    changedButton.focus({ preventScroll: true });
    if (!wide.matches) toggle.focus();
  });
  emptyButton.addEventListener("click", () => {
    clearFilters();
    search.focus();
  });

  /* "/" puts focus in the search on this page, as Ctrl+K opens the
     site's own. A one-key shortcut, so the switch that turns those off
     turns this off too (WCAG 2.1.4). Registered on window, in the
     capture phase, so it runs before shortcuts.js. */
  const singleKeyOff = () => !!(document.getElementById("pref-singleKeyShortcutsOff") || {}).checked;
  const keyHint = document.getElementById("settings-search-key");
  function paintKeyHint() {
    const off = singleKeyOff();
    if (keyHint) keyHint.hidden = off;
    if (off) search.removeAttribute("aria-keyshortcuts");
    else search.setAttribute("aria-keyshortcuts", "/");
  }
  /* Not over another dialog; in the Settings dialog, not over one other
     than itself. */
  const overDialog = () => [...document.querySelectorAll("dialog[open]")].some((d) => !d.contains(main));
  on(window, "keydown", (e) => {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    const tag = (t && t.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
    if (singleKeyOff() || overDialog()) return;
    e.preventDefault();
    e.stopPropagation();
    search.focus();
    search.select();
  }, true);

  /* ---------------- the list of categories ---------------- */

  /* A category the search or Show only changed hides is shown again
     before the list goes to it. */
  bar.addEventListener("gt:contents-go", (e) => {
    const el = e.detail && e.detail.target;
    if (el && el.closest("[data-settings-hidden]")) clearFilters();
  });
  /* The header, and the bar while it stays in view. */
  const obscuredTop = () => contents.obscuredTop();
  const markCurrent = () => contents.update();

  /* ---------------- links to a setting ---------------- */

  let flashTimer = 0;
  function flash(el) {
    for (const f of main.querySelectorAll(".settings-flash")) f.classList.remove("settings-flash");
    clearTimeout(flashTimer);
    void el.offsetWidth;
    el.classList.add("settings-flash");
    flashTimer = later(() => el.classList.remove("settings-flash"), 2600);
  }
  /* Open what hides it, scroll it clear of the header and the bar, put
     focus on it and, for a setting or a box, light it up briefly. */
  function reveal(target, { focus = true, flash: doFlash = true, smooth = false } = {}) {
    if (!target || !document.contains(target)) return;
    if (target.closest("[data-settings-hidden]")) clearFilters();
    for (let d = target.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;
    const section = target.matches(".settings-section") ? target : null;
    const box = section ? null : target.closest(".settings__row, .settings-links > li, .settings-card, .settings-group, .settings-start, .settings-section");
    const anchor = section || box || target;
    const y = anchor.getBoundingClientRect().top + scroller.top - obscuredTop() - 12;
    scroller.to(y, smooth && !reduceMotion() ? "smooth" : "auto");
    if (focus) {
      const FOCUSABLE = "input:not([type=hidden]):not([hidden]), select, textarea, button:not(.settings-reset), a[href], summary";
      let f = target;
      if (section || !target.matches(FOCUSABLE + ", [tabindex]")) {
        f = (box && box.matches(".settings__row, .settings-links > li") && box.querySelector(FOCUSABLE))
          || anchor.querySelector("h2[tabindex], h3, h2") || anchor;
        if (!f.matches(FOCUSABLE + ", [tabindex]")) f.setAttribute("tabindex", "-1");
      }
      try { f.focus({ preventScroll: true }); } catch {}
    }
    if (doFlash && box && !box.matches(".settings-section")) flash(box);
    markCurrent();
  }
  const byHash = (hash) => {
    if (!hash || hash.length < 2) return null;
    try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch { return null; }
  };
  const ours = (el) => !!el && (main.contains(el) || bar.contains(el));
  on(document, "click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !ours(a) || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = byHash(a.hash);
    if (!ours(el)) return;
    e.preventDefault();
    addressHash(a.hash, main);
    if (contents.isOpen()) contents.close({ focusToggle: false });
    reveal(el, { smooth: true });
  });
  on(window, "hashchange", () => { const el = byHash(location.hash); if (ours(el)) reveal(el); });
  on(window, "popstate", () => { const el = byHash(location.hash); if (ours(el)) reveal(el, { flash: false }); });

  /* A focused control is never left under the bar (WCAG 2.4.11); the
     scroll padding covers Tab, and this covers focus moved by a script,
     such as the site search's same-page results. */
  main.addEventListener("focusin", (e) => {
    requestAnimationFrame(() => {
      const r = e.target.getBoundingClientRect();
      const top = obscuredTop();
      if (r.height && r.top < top) scroller.by(r.top - top - 12);
      const row = e.target.closest(".settings__row");
      if (row && location.hash === "#" + e.target.id && !row.dataset.flashedFor) {
        row.dataset.flashedFor = location.hash;
        flash(row);
      }
    });
  });

  /* ---------------- Start here ---------------- */

  function shortValue(c) {
    if (!c) return "";
    if (c.type === "checkbox") return c.checked ? "On" : "Off";
    if (c.tagName === "SELECT") {
      const o = c.options[c.selectedIndex];
      return o ? o.textContent.split(":")[0].replace(/\s+/g, " ").trim() : "";
    }
    return String(c.value || "");
  }
  function paintStart() {
    for (const v of main.querySelectorAll("[data-start-for]")) {
      v.textContent = v.dataset.startFor === "theme" ? themeName() : shortValue(document.getElementById(v.dataset.startFor));
    }
    const now = document.getElementById("settings-theme-name");
    if (now) now.textContent = themeName();
  }

  /* ---------------- the preview ---------------- */

  const preview = mountPreview({ signal, later });

  /* ---------------- one place that repaints ---------------- */

  function announce(msg) {
    announcer.textContent = "";
    later(() => { announcer.textContent = msg; }, 30);
  }
  let queued = false;
  function refresh() {
    queued = false;
    paintChanged();
    paintStart();
    paintKeyHint();
    preview.paint();
    if (search.value.trim() || changedOnly) apply();
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(refresh); } };
  main.addEventListener("change", queue);
  main.addEventListener("input", (e) => { if (e.target !== search) queue(); });
  main.addEventListener("click", (e) => { if (e.target.closest("[data-pref-auto], .toggle")) later(queue, 0); });

  /* Somebody with themes of their own sees them without opening the fold. */
  const saved = document.getElementById("theme-builder-saved");
  const builderFold = document.getElementById("theme-builder-more");
  if (saved && builderFold && !saved.hidden) builderFold.open = true;

  refresh();
  markCurrent();
  /* A link to a setting (/settings/#result-tags): the page is still
     filling in when it opens (presets and tags, rows that show only for
     another choice, the fonts), and what grows above the target would
     push it under the header. Put it back each time something has
     filled in, until the reader moves the page themselves. */
  const first = byHash(location.hash);
  let settle = () => {};
  if (ours(first)) {
    reveal(first);
    let moved = false;
    for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"]) on(window, ev, () => { moved = true; }, { once: true, passive: true });
    if (signal) signal.addEventListener("abort", () => { moved = true; });
    settle = () => requestAnimationFrame(() => { if (!moved && document.contains(first)) reveal(first, { focus: false, flash: false }); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
    if (document.readyState === "complete") later(settle, 300);
    else on(window, "load", () => later(settle, 300), { once: true });
  }

  /* A theme put on by the grid, the header's button or Follow my
     system changes the marker, Start here and the preview's colors. */
  const themeWatch = new MutationObserver(queue);
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  if (signal) signal.addEventListener("abort", () => themeWatch.disconnect());

  return { refresh, reveal, items, settle: () => settle() };
}

/* A few words drawn with the practice page's own classes (.tt-char,
   .tt-caret--<style>), in the typing font and size, so a change to the
   font, size, line width, cursor, whitespace mark or typo display shows
   here as it will there. After a change to the cursor it types a few
   letters, for about two seconds, so the glide can be seen; Play runs it
   again. With reduced motion it holds still. */
function mountPreview({ signal, later = setTimeout } = {}) {
  const box = document.getElementById("settings-preview-text");
  const play = document.getElementById("settings-preview-play");
  if (!box) return { paint() {} };
  const SAMPLE = "the quick brown fox jumps over the lazy dog";
  const WRONG = SAMPLE.indexOf("brown") + 2;   // the "o" of brown, typed as "i"
  const TYPED_WRONG = "i";
  const REST = SAMPLE.indexOf("fox");          // where the cursor waits
  const chars = [];
  let word = null;
  for (const ch of SAMPLE) {
    const s = document.createElement("span");
    s.className = "tt-char";
    s.textContent = ch;
    if (ch === " ") {
      s.classList.add("tt-char--space");
      box.append(s);
      word = null;
    } else {
      if (!word) { word = document.createElement("span"); word.className = "tt-word"; box.append(word); }
      word.append(s);
    }
    chars.push(s);
  }
  const caret = document.createElement("span");
  box.append(caret);
  let pos = REST;
  let timer = 0;
  let rest = 0;
  const val = (id) => { const el = document.getElementById(id); return el ? (el.type === "checkbox" ? el.checked : el.value) : null; };
  /* The cursor's look as the controls show it now (util/cursor-look.js),
     whether or not it has been saved yet. */
  const cursorNow = () => cursorLook({
    cursorColor: val("pref-cursorColor"), cursorColorCustom: val("pref-cursorColorCustom"),
    cursorBlink: val("pref-cursorBlink"), cursorThickness: val("pref-cursorThickness"), cursorHeight: val("pref-cursorHeight"),
    cursorLetter: val("pref-cursorLetter"), cursorShowsErrors: val("pref-cursorShowsErrors"), cursorTrail: val("pref-cursorTrail"),
  }, { caret: val("set-caret") });
  /* The trail, as the practice page draws it (engine/renderer.js). */
  const trail = [];
  let trailNext = 0;
  function leaveTrail() {
    if (!cursorNow().trail || reduceMotion() || !caret.style.left) return;
    if (!trail.length) for (let k = 0; k < 4; k++) { const t = document.createElement("span"); box.append(t); trail.push(t); }
    const t = trail[trailNext];
    trailNext = (trailNext + 1) % trail.length;
    t.className = caret.className.replace(/\s*tt-caret--wrong/, "") + " tt-caret--trail";
    t.style.left = caret.style.left;
    t.style.top = caret.style.top;
    if (t.animate) t.animate([{ opacity: 0.45 }, { opacity: 0 }], { duration: 320, easing: "ease-out" });
  }

  /* Finished words, as the practice page plays them (engine/word-effects.js):
     the words before the cursor are finished, and during Play each one
     plays its effect as the space after it is typed. The effect reads
     the letters' places from a small stand-in for the renderer. */
  const fxNow = () => wordEffectOf(val("pref-wordEffect"));
  let fx = null;
  function fxRenderer() {
    const p = new Float32Array(chars.length * 4);
    chars.forEach((c, i) => { p[i * 4] = c.offsetLeft; p[i * 4 + 1] = c.offsetTop; p[i * 4 + 2] = c.offsetWidth; p[i * 4 + 3] = c.offsetHeight; });
    return { inner: box, chars: chars.map((el) => ({ el, isSpace: el.classList.contains("tt-char--space") })), _pos: p, _dirty: false };
  }
  function paintWords(played) {
    const eff = fxNow();
    box.querySelectorAll(".tt-word").forEach((w) => {
      const letters = [...w.querySelectorAll(".tt-char")];
      const space = chars.indexOf(letters[letters.length - 1]) + 1;   // the space after the word
      const done = eff !== "keep" && pos > space;
      if (done && played && pos === space + 1 && MOVING_EFFECTS.includes(eff) && !reduceMotion()) {
        if (!fx) fx = new WordEffects(fxRenderer(), eff);
        fx.r = fxRenderer();
        fx.setEffect(eff);
        fx.finish(w, chars.indexOf(letters[0]), space - 1, space, false);
        return;
      }
      w.classList.toggle("tt-word--done", done);
      w.classList.toggle("tt-word--wrong", done && letters.includes(chars[WRONG]));
    });
  }

  function place() {
    const c = chars[Math.min(pos, chars.length - 1)];
    caret.style.left = c.offsetLeft + "px";
    caret.style.top = c.offsetTop + "px";
  }
  /* The cursor holds still while letters arrive, and blinks again a
     second after the last, as on the practice page. */
  function typing() {
    caret.setAttribute("data-typing", "");
    clearTimeout(rest);
    rest = setTimeout(() => caret.removeAttribute("data-typing"), 1000);
  }
  function paintChars() {
    const typos = val("pref-indicateTypos") || "below";
    /* Blind mode paints a wrong key as a right one, as the test does
       (engine/renderer.js, setIncorrect). */
    const blind = !!val("pref-blindMode");
    const current = chars[Math.min(pos, chars.length - 1)].closest(".tt-word");
    for (const w of box.querySelectorAll(".tt-word")) w.classList.toggle("tt-word--current", w === current);
    /* The next character, and a mistake in the word being typed. */
    const l = cursorNow();
    chars.forEach((c, i) => c.classList.toggle("tt-char--cursor", l.letter && i === pos));
    const wrongWord = chars[WRONG].closest(".tt-word");
    caret.classList.toggle("tt-caret--wrong", l.wrong && pos > WRONG && current === wrongWord);
    chars.forEach((c, i) => {
      const done = i < pos;
      const wrong = done && i === WRONG && !blind;
      c.classList.toggle("tt-char--correct", done && !wrong);
      c.classList.toggle("tt-char--incorrect", wrong);
      c.textContent = wrong && typos === "replace" ? TYPED_WRONG : SAMPLE[i];
      if (wrong) c.dataset.typed = TYPED_WRONG;
      else delete c.dataset.typed;
    });
  }
  function paint() {
    box.dataset.typos = val("pref-indicateTypos") || "below";
    box.dataset.smooth = val("set-smooth-caret") === false ? "off" : (val("pref-caretSmoothSpeed") || "medium");
    const l = cursorNow();
    caret.className = "tt-caret tt-caret--" + l.shape;
    applyCursorLook(box, l);
    /* How the text looks: the same tokens the practice page puts on its
       stage (util/text-look.js), and the accent colorful words use. */
    const look = [];
    if (val("pref-highlightWord")) look.push("word");
    if (val("pref-flipColors")) look.push("flip");
    if (val("pref-colorfulWords")) look.push("colorful");
    const fx = val("pref-typedEffect");
    if (fx === "fade" || fx === "glow") look.push("fx-" + fx);
    box.dataset.look = look.join(" ");
    if (val("pref-colorfulWords")) {
      const cs = getComputedStyle(document.documentElement);
      const v = (k) => cs.getPropertyValue(k).trim();
      const c = readableAccent(v("--accent"), v("--fg-0"), [v("--bg-0"), v("--bg-1"), v("--bg-2")]);
      if (c) box.style.setProperty("--tt-colorful", c);
      else box.style.removeProperty("--tt-colorful");
    }
    /* The practice page reads the whitespace mark from <html> (main.js
       sets it from the profile on every page); set here too, so the
       preview follows the choice before the next page load. */
    const ws = val("pref-whitespaceMark");
    if (ws) document.documentElement.setAttribute("data-whitespace", ws);
    const eff = fxNow();
    if (eff === "keep") delete box.dataset.wordFx;
    else box.dataset.wordFx = eff;
    paintChars();
    paintWords(false);
    place();
  }
  function run() {
    clearTimeout(timer);
    if (reduceMotion()) { pos = REST; paint(); return; }
    pos = 0;
    paint();
    const step = () => {
      leaveTrail();
      pos++;
      paintChars();
      paintWords(true);
      place();
      typing();
      if (pos < REST) timer = later(step, 120);
    };
    timer = later(step, 250);
  }
  if (play) play.addEventListener("click", run);
  for (const id of ["set-caret", "set-smooth-caret", "pref-caretSmoothSpeed", "pref-cursorColor", "pref-cursorBlink", "pref-wordEffect",
    "pref-cursorThickness", "pref-cursorHeight", "pref-cursorLetter", "pref-cursorShowsErrors", "pref-cursorTrail"]) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", () => requestAnimationFrame(run));
  }
  /* Your own color shows as it is picked, without the letters typing. */
  const own = document.getElementById("pref-cursorColorCustom");
  if (own) own.addEventListener("input", () => requestAnimationFrame(paint));
  /* A theme changes what your own color is drawn as. */
  const lookWatch = new MutationObserver(() => requestAnimationFrame(paint));
  lookWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-backdrop-dim"] });
  if (signal) signal.addEventListener("abort", () => lookWatch.disconnect());
  /* A new font or size moves the letters: put the cursor back on its own. */
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(() => place());
    ro.observe(box);
    if (signal) signal.addEventListener("abort", () => ro.disconnect());
  }
  if (document.fonts) document.fonts.addEventListener("loadingdone", () => place(), { signal });
  return { paint };
}
