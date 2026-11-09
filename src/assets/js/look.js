/* Look and feel -- the runtime half of M7a.
 *
 * main.js imports this on every page. It applies the appearance
 * preferences that live in the profile (typing font, local font, font
 * size, line width) to <html> as CSS variables, fetches the chosen
 * webfont lazily, and puts the chosen background picture behind the
 * page (backdrop.js, imported only when there is one). (It also drove
 * the header's theme picker until the themes moved to Settings alone,
 * decision 8 of 31 October.)
 * Nothing here touches the share codec or the recorder:
 * every setting is cosmetic, and none changes what a keystroke means.
 *
 * Where each preference lives, and why it is a preference and not a
 * top-level key: sync (M2) merges preferences last-writer-wins per
 * field, so each independent choice is one plain-JSON field written
 * through updateActive. typingFontLocal names a font installed on
 * THIS machine, so it is also listed in DEVICE_PREFERENCES in
 * sync/merge.js and never leaves the device. */

import { TYPING_FONTS, FALLBACK_FOR, SCRIPT_NAMES, SCRIPT_FONTS, LANG_NAMES, fontById, fontStack, fontCssUrl, scriptForWordlist, langForWordlist, fontCovers } from "./engine/typing-fonts.js";

const root = document.documentElement;
/* The line width in characters and the typing font's advance (setLineWidth). */
let lineChars = 0, lineAdvance = 0.6;

/* ---------- typing font ---------- */

/* One <link> per family, added the first time the family is chosen
   and never removed (Bunny serves it immutable, and a second
   stylesheet for the same family would only make the browser check
   its cache). JetBrains Mono is served from this site already
   (partials/fonts-site.css), so it is never fetched from Bunny. */
const loaded = new Set(["jetbrains-mono"]);
function ensureFontLoaded(row) {
  const url = fontCssUrl(row);
  if (!url || loaded.has(row.id)) return;
  loaded.add(row.id);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = url;
  link.setAttribute("data-typing-font-link", row.id);
  document.head.appendChild(link);
}

/* Apply a font choice to the page. `id` is a registry id (or
   "jetbrains-mono" when unset); `localName` wins over it when set.
   Sets the two variables the surface CSS reads, keeps the legacy
   data-typing-font attribute for anything that still keys on it, and
   kicks off the webfont fetch. The renderer notices the swap through
   document.fonts "loadingdone" (see renderer.js) and re-measures. */
export function applyTypingFont(id, localName) {
  const row = fontById(id) || fontById("jetbrains-mono");
  const stack = fontStack(row, localName);
  root.style.setProperty("--font-typing", stack);
  root.style.setProperty("--typing-advance", (localName ? 0.6 : row.advance) + "em");
  lineAdvance = localName ? 0.6 : row.advance;
  setLineWidth();
  if (localName) root.setAttribute("data-typing-font", "local");
  else if (row.id === "jetbrains-mono") root.removeAttribute("data-typing-font");
  else root.setAttribute("data-typing-font", row.id);
  if (!localName) ensureFontLoaded(row);
  root.setAttribute("data-typing-font-id", localName ? "local" : row.id);
}
window.applyTypingFont = applyTypingFont;

/* Font size and line width. Both are plain numbers in the profile:
   fontSize in rem (1.4 to 3.2; the clamp() default in tokens.css is
   roughly 1.4 to 2.05 across viewports) and maxLineWidth in
   characters (40 to 120). Unset means "leave the stylesheet's own
   value alone", which is why these remove the property rather than
   writing a default. */
export function applyTypingSizing(prefs) {
  const size = Number(prefs && prefs.fontSize);
  if (size >= 1 && size <= 4) root.style.setProperty("--fs-typing", size + "rem");
  else root.style.removeProperty("--fs-typing");
  const width = Number(prefs && prefs.maxLineWidth);
  lineChars = width >= 30 && width <= 160 ? width : 0;
  setLineWidth();
}
/* The line width is a length the same in every element: the typing
   font's advance times its size, not "60ch", which each element would
   measure in its own font. The title, the line above the text and the
   caption take the text's width from it (practice.css, --tt-col), so
   their edges stay on the text's edges (plans/design-system.md,
   "Alignment"). For a monospaced face it is the width 60ch gave. */
function setLineWidth() {
  if (lineChars) root.style.setProperty("--typing-max-width", "calc(" + lineChars + " * " + lineAdvance + " * var(--fs-typing))");
  else root.style.removeProperty("--typing-max-width");
}
window.applyTypingSizing = applyTypingSizing;

/* Script coverage. Called by the practice page with the active word
   list id; when the chosen family lacks the script, or some letters of
   the list's language (typing-fonts.js, `lacks`), the surface is
   switched to the covering fallback for this visit and the practice
   page shows a notice. Returns the notice text, or null when the
   chosen font is fine. A local font is assumed to cover everything,
   because there is no way to ask. */
export function reconcileFontForWordlist(wordlistId, prefs) {
  const script = scriptForWordlist(wordlistId);
  const lang = langForWordlist(wordlistId);
  const localName = prefs && prefs.typingFontLocal;
  const id = (prefs && prefs.typingFont) || "jetbrains-mono";
  const row = fontById(id);
  /* Arabic or Hebrew script: the chosen font stays, and the script's
     own face goes first in the stack for this visit (SCRIPT_FONTS). */
  const sf = SCRIPT_FONTS[script];
  if (sf) {
    applyTypingFont(id, localName);
    if (!loaded.has(sf.slug)) {
      loaded.add(sf.slug);
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `https://fonts.bunny.net/css?family=${sf.slug}:400&display=swap`;
      link.setAttribute("data-typing-font-link", sf.slug);
      document.head.appendChild(link);
    }
    root.style.setProperty("--font-typing", `"${sf.family}", ${fontStack(row, localName)}`);
    return null;
  }
  if (localName || !row || fontCovers(row, script, lang)) {
    applyTypingFont(id, localName);
    return null;
  }
  const noScript = script && !fontCovers(row, script);
  const fb = fontById(noScript ? FALLBACK_FOR[script] : FALLBACK_FOR.letters);
  applyTypingFont(fb.id, null);
  const family = row.family || "The chosen font";
  if (noScript) {
    const name = SCRIPT_NAMES[script];
    return `${family} has no ${name} letters, so this list is shown in ${fb.family}. Pick a font marked ${name} in Settings to keep your choice.`;
  }
  return `${family} is missing some ${LANG_NAMES[lang] || "of this list's"} letters, so this list is shown in ${fb.family}.`;
}
window.reconcileFontForWordlist = reconcileFontForWordlist;

/* ---------- background picture ---------- */

/* Off by default. With a picture chosen, backdrop.js is imported and
   puts it behind the page, with its dimming layer and the text colors
   that keep their contrast over it. Without one, nothing is imported
   and no image is asked for, unless a picture was on earlier in this
   page's life (Settings switching it off), when backdrop.js takes it
   away again. */
let backdropUsed = false;
export function applyBackground(prefs) {
  const on = !!(prefs && prefs.background);
  if (!on && !backdropUsed) return Promise.resolve();
  backdropUsed = true;
  return import("./backdrop.js").then((m) => m.applyBackdrop(prefs || {})).catch(() => {});
}
window.applyBackground = applyBackground;

/* A random picture after each run (preferences.randomBackground; see
   RANDOM_BACKGROUND_SETS in engine/backgrounds.js). When a run is saved
   (session-recorder.js announces gt:run-recorded), a picture is picked
   at random from the chosen set, never the one showing, saved as the
   person's choice, as the random theme after each run saves its theme
   (theme-auto.js), and put behind the page. The dimming and blur stay
   as they are, and only the one new picture is downloaded. Repeat saves
   a run like any other, so it changes the picture too, as it changes
   the random theme. Nothing more is imported unless the setting is on. */
window.addEventListener("gt:run-recorded", () => {
  import("./profiles.js").then((P) => {
    const before = ((P.getActive() || {}).preferences) || {};
    if (!before.randomBackground || before.randomBackground === "off") return null;
    return Promise.all([import("./engine/backgrounds.js"), import("./util/pref-write.js")]).then(async ([B, W]) => {
      const prefs = ((P.getActive() || {}).preferences) || {};
      /* A set with the covers needs their list first (about 20 KB, then
         cached); without it, a set of covers only picks nothing. */
      const keys = B.randomTakesCovers(prefs.randomBackground)
        ? await import("./engine/cover-backgrounds.js").then((C) => C.coverKeys()).catch(() => [])
        : [];
      const pick = B.pickRandomBackground(prefs.randomBackground, prefs.background, Math.random, keys);
      if (!pick) return null;
      /* Quiet: the site made this change, not the person, so it is not
         counted as a choice. */
      if (!W.writePreference("background", pick.id, { quiet: true })) return null;
      return applyBackground({ ...prefs, background: pick.id });
    });
  }).catch(() => {});
});

/* Everything the page needs at boot. Called once from main.js with
   the active profile's preferences. */
export function applyLook(prefs) {
  prefs = prefs || {};
  applyTypingFont(prefs.typingFont || "jetbrains-mono", prefs.typingFontLocal || "");
  applyTypingSizing(prefs);
  applyBackground(prefs);
}
