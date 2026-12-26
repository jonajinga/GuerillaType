/* Look and feel -- the runtime half of M7a.
 *
 * main.js imports this on every page. It applies the appearance
 * preferences that live in the profile (typing font, local font, font
 * size, line width, text layout) to <html> as CSS variables, fetches the chosen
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

import { dailyOn } from "./engine/daily-picture.js";
import { oneOfMix } from "./engine/list-mix.js";
import { FALLBACK_FOR, SCRIPT_NAMES, SCRIPT_FONTS, LANG_NAMES, OWN_FONT_FAMILY, fontById, fontStack, fontCssUrl, fallbackCss, selfParts, scriptForWordlist, langForWordlist, fontCovers } from "./engine/typing-fonts.js";

const root = document.documentElement;
/* The line width in characters, the typing font's advance and the
   letter spacing (setLineWidth). `shownAdv` is the font on the page now
   (a stand-in for a word list's script, for one visit, included);
   `chosenAdv` the font the person chose, which the first paint of the
   next page draws (remember). */
let lineChars = 0, shownAdv = 0.6, chosenAdv = 0.6, letterSp = 0;

/* ---------- what the next page's first paint draws ----------

   Every value this file puts on <html> for the typing font, its size,
   the line width and the text layout is also kept in tt:look, and the
   early script in base.njk puts it back before the page first paints.
   Without it a chosen font, size or line height arrived with this
   module, after the first paint, and the text moved. Only the person's
   choices are kept: a font shown in place of the chosen one for a word
   list's script is not (`keep` false). */
const LOOK_KEY = "tt:look";
const mem = { p: {}, a: {}, f: "" };
/* A variable is written on <html> only when the page would change: the
   default font and its advance are the stylesheet's own (tokens.css),
   and writing the same value again restyles every element of the page,
   a quarter of a second and more on a phone on the Library's long
   lists (December 13, 2026). */
const norm = (v) => String(v).trim().replace(/\s+/g, " ").replace(/(^|[\s,(])\.(\d)/g, "$10.$2");
function putProp(name, value) {
  const cur = root.style.getPropertyValue(name);
  if (cur === value) return;
  if (!cur && norm(getComputedStyle(root).getPropertyValue(name)) === norm(value)) return;
  root.style.setProperty(name, value);
}
function setProp(name, value, keep = true) {
  if (value == null || value === "") root.style.removeProperty(name);
  else putProp(name, value);
  if (!keep) return;
  if (value == null || value === "") delete mem.p[name];
  else mem.p[name] = value;
}
function setAttr(name, value, keep = true) {
  if (value == null || value === "") root.removeAttribute(name);
  else root.setAttribute(name, value);
  if (!keep) return;
  if (value == null || value === "") delete mem.a[name];
  else mem.a[name] = value;
}
/* Nothing is written for a visitor who chose nothing (the default font
   at its own size, no layout): a visit stores nothing, and the
   stylesheet already draws that first paint. */
function isDefaultLook() {
  const props = Object.keys(mem.p).filter((k) => k !== "--font-typing" && k !== "--typing-advance");
  const attrs = Object.keys(mem.a).filter((k) => k !== "data-typing-font-id");
  return !props.length && !attrs.length && !mem.f && (mem.a["data-typing-font-id"] || "jetbrains-mono") === "jetbrains-mono" && mem.p["--typing-advance"] === "0.6em";
}
let batching = false;
function remember() {
  if (batching) return;
  try {
    if (isDefaultLook()) { if (localStorage.getItem(LOOK_KEY) != null) localStorage.removeItem(LOOK_KEY); return; }
    const next = JSON.stringify({ v: 1, p: mem.p, a: mem.a, f: mem.f });
    if (localStorage.getItem(LOOK_KEY) !== next) localStorage.setItem(LOOK_KEY, next);
  } catch {}
}

/* ---------- typing font ---------- */

/* One <link> per Bunny family, or one FontFace per part of a family
   served from this site, added the first time the family is chosen and
   never removed (Bunny serves it immutable, and a second stylesheet for
   the same family would only make the browser check its cache). A face
   is fetched only when text on the page needs it: choosing a family
   downloads that family, and only the parts of it the text uses.
   JetBrains Mono, Inter and EB Garamond are served from this site
   already (partials/fonts-site.css), so they are never fetched again. */
const loaded = new Set(["jetbrains-mono"]);
function ensureFontLoaded(row) {
  if (!row || loaded.has(row.id)) return;
  const url = fontCssUrl(row);
  if (url) {
    loaded.add(row.id);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = url;
    link.setAttribute("data-typing-font-link", row.id);
    document.head.appendChild(link);
    return;
  }
  const parts = selfParts(row);
  if (!parts.length || typeof FontFace !== "function" || !document.fonts) return;
  loaded.add(row.id);
  for (const { url: u, range } of parts) {
    try {
      const face = new FontFace(row.cssFamily || row.family, `url("${u}") format("woff2")`, range ? { unicodeRange: range, display: "swap" } : { display: "swap" });
      document.fonts.add(face);
    } catch {}
  }
}

/* Local faces scaled to a monospaced family's advance (typing-fonts.js,
   fallbackCss): what the text is drawn in while the family downloads,
   so its lines break where the family's will. One style element, its
   rules replaced when the family changes. */
function setFallbackFaces(css, keep) {
  let el = document.getElementById("gt-typing-fallback");
  if (css && !el) {
    el = document.createElement("style");
    el.id = "gt-typing-fallback";
    document.head.appendChild(el);
  }
  if (el && el.textContent !== css) el.textContent = css || "";
  if (keep) mem.f = css || "";
}

/* The advance the cursor and the line width use: the font's, plus the
   letter spacing (Text layout), which widens every cell by as much. */
const cell = (adv) => Math.round((adv + letterSp) * 10000) / 10000;
function syncAdvance() {
  putProp("--typing-advance", cell(shownAdv) + "em");
  mem.p["--typing-advance"] = cell(chosenAdv) + "em";
  setLineWidth();
}

function setFont(stack, adv, idAttr, keep) {
  setProp("--font-typing", stack, keep);
  shownAdv = adv;
  if (keep) chosenAdv = adv;
  syncAdvance();
  setAttr("data-typing-font", idAttr === "jetbrains-mono" ? null : idAttr, keep);
  setAttr("data-typing-font-id", idAttr, keep);
}

/* Your own font file (own-font.js): its face is read from this
   browser's store and added to the page. Until it is there, and on a
   device that keeps no file for the profile, the text is in JetBrains
   Mono, the next family in the stack. */
let ownToken = 0;
let ownAdv = 0.6;
function applyOwnFont(keep) {
  const tok = ++ownToken;
  const stack = `"${OWN_FONT_FAMILY}", ${fontStack(fontById("jetbrains-mono"))}`;
  setFallbackFaces("", keep);
  setFont(stack, ownAdv, "file", keep);
  if (keep) remember();
  return Promise.all([import("./own-font.js"), import("./profiles.js")]).then(async ([O, P]) => {
    const rec = await O.loadOwnFont(P.getActiveId());
    if (tok !== ownToken) return null;
    const got = rec ? await O.useOwnFont(rec) : null;
    if (tok !== ownToken) return null;
    ownAdv = got ? got.advance : 0.6;
    setFont(stack, ownAdv, "file", keep);
    if (keep) remember();
    return got;
  }).catch(() => null);
}

/* Apply a font choice to the page. `id` is a registry id, "file" for
   your own font file, or "jetbrains-mono" when unset; `localName` wins
   over it when set. Sets the two variables the surface CSS reads, keeps
   the legacy data-typing-font attribute for anything that still keys on
   it, and kicks off the webfont fetch. The renderer notices the swap
   through document.fonts "loadingdone" (see renderer.js) and
   re-measures. `temporary`: shown for this visit only, not kept for the
   next first paint (a stand-in for a word list's script). */
export function applyTypingFont(id, localName, { temporary = false } = {}) {
  const keep = !temporary;
  if (!localName && id === "file") return applyOwnFont(keep);
  ownToken++;
  const row = fontById(id) || fontById("jetbrains-mono");
  setFallbackFaces(localName ? "" : fallbackCss(row), keep);
  setFont(fontStack(row, localName), localName ? 0.6 : row.advance, localName ? "local" : row.id, keep);
  if (!localName) ensureFontLoaded(row);
  if (keep) remember();
  return Promise.resolve(null);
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
  setProp("--fs-typing", size >= 1 && size <= 4 ? size + "rem" : null);
  const width = Number(prefs && prefs.maxLineWidth);
  lineChars = width >= 30 && width <= 160 ? width : 0;
  setLineWidth();
  remember();
}
/* The line width is a length the same in every element: the typing
   font's advance times its size, not "60ch", which each element would
   measure in its own font. The title, the line above the text and the
   caption take the text's width from it (practice.css, --tt-col), so
   their edges stay on the text's edges (plans/design-system.md,
   "Alignment"). For a monospaced face it is the width 60ch gave. */
function setLineWidth() {
  const w = (adv) => "calc(" + lineChars + " * " + cell(adv) + " * var(--fs-typing))";
  if (lineChars) root.style.setProperty("--typing-max-width", w(shownAdv));
  else root.style.removeProperty("--typing-max-width");
  if (lineChars) mem.p["--typing-max-width"] = w(chosenAdv);
  else delete mem.p["--typing-max-width"];
}
window.applyTypingSizing = applyTypingSizing;

/* ---------- text layout (Settings > Text and cursor > Text layout) ----------

   For the text you type and the text you read in the reader, every one
   of them unset by default, which leaves the stylesheet's own value:
     lineHeight     a multiple of the size (1 to 3)          --text-lh
     paraGap        the room after a paragraph, in em (0 to 4) --text-para-gap
     textIndent     the first line's indent, in em (0 is none)  --text-indent
     letterSpacing  in em (-0.1 to 0.5)                      --text-ls
     textJustify    true: both edges of a line straight       data-text-justify
   And for long texts:
     readingFont    "typing": the reader's text in the typing font too;
                    "site": a book, a quote, or a poem typed on the
                    practice page in the book face, EB Garamond, as
                    in the reader (unset or "test": the typing font
                    as you type, EB Garamond in the reader)
                                                              data-reading-font
     readerWidth    the reader's column: narrow, wide or wider
                    (medium, 26, is the stylesheet's)    --reader-cols
   Display only, as everything here: none changes what a key means.
   typing-surface.css and pages/reader.css read them. */
export const READER_WIDTHS = { narrow: "22", wide: "32", wider: "38" };
const inRange = (v, lo, hi) => { const n = Number(v); return v != null && v !== "" && Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
export function applyTextLayout(prefs) {
  const p = prefs || {};
  const lh = inRange(p.lineHeight, 1, 3);
  setProp("--text-lh", lh == null ? null : String(lh));
  const gap = inRange(p.paraGap, 0, 4);
  setProp("--text-para-gap", gap == null ? null : gap + "em");
  const ind = inRange(p.textIndent, 0.1, 6);
  setProp("--text-indent", ind == null ? null : ind + "em");
  setAttr("data-text-indent", ind == null ? null : "on");
  const ls = inRange(p.letterSpacing, -0.1, 0.5);
  setProp("--text-ls", ls == null ? null : ls + "em");
  letterSp = ls || 0;
  setAttr("data-text-justify", p.textJustify === true ? "on" : null);
  setAttr("data-reading-font", p.readingFont === "typing" || p.readingFont === "site" ? p.readingFont : null);
  setProp("--reader-cols", READER_WIDTHS[p.readerWidth] || null);
  syncAdvance();
  remember();
}
window.applyTextLayout = applyTextLayout;

/* Script coverage. Called by the practice page with the active word
   list id; when the chosen family lacks the script, or some letters of
   the list's language (typing-fonts.js, `lacks`), the surface is
   switched to the covering fallback for this visit and the practice
   page shows a notice. Returns the notice text, or null when the
   chosen font is fine. */
export function reconcileFontForWordlist(asked, prefs) {
  /* In a mix, the first list the chosen font cannot draw. */
  const chosen = fontById((prefs && prefs.typingFont) || "jetbrains-mono");
  const wordlistId = oneOfMix(asked, (x) => SCRIPT_FONTS[scriptForWordlist(x)] || !fontCovers(chosen, scriptForWordlist(x), langForWordlist(x)));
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
  /* A font of your own, by name or from a file, is assumed to cover
     everything, because there is no way to ask. */
  if (localName || id === "file" || !row || fontCovers(row, script, lang)) {
    applyTypingFont(id, localName);
    return null;
  }
  const noScript = script && !fontCovers(row, script);
  const fb = fontById(noScript ? FALLBACK_FOR[script] : FALLBACK_FOR.letters);
  applyTypingFont(fb.id, null, { temporary: true });
  const family = row.family || "The chosen font";
  if (noScript) {
    const name = SCRIPT_NAMES[script];
    return `${family} has no ${name} letters, so this list is shown in ${fb.family}. Pick a font marked ${name} in Settings to keep your choice.`;
  }
  return `${family} is missing some ${LANG_NAMES[lang] || "of this list's"} letters, so this list is shown in ${fb.family}.`;
}
window.reconcileFontForWordlist = reconcileFontForWordlist;

/* ---------- background picture ---------- */

/* A person who has never chosen a picture gets a new one each day
   (engine/daily-picture.js); None turns it off. With a picture on, backdrop.js is imported and
   puts it behind the page, with its dimming layer and the text colors
   that keep their contrast over it. Without one, nothing is imported
   and no image is asked for, unless a picture was on earlier in this
   page's life (Settings switching it off), when backdrop.js takes it
   away again. */
let backdropUsed = false;
/* Once loaded, backdrop.js is called in the same task as the choice:
   a dynamic import resolves a task or more later even when the module
   is in, and on a busy page that left the old picture up for a quarter
   of a second after None was chosen (check-sounds-backgrounds). */
let backdropModule = null;
let lookAsked = 0;
export function applyBackground(prefs, how) {
  const mine = ++lookAsked;
  /* The day's picture (daily.js): found first, then shown as any picture
     is. A page that laid it in place before the first frame keeps it. */
  root.removeAttribute("data-daily-plain");
  if (dailyOn(prefs)) {
    /* A page where a test, a game or a race is typed stays plain until the
       person chooses a picture (the owner, December 23, 2026: "Every page
       but the test"). The page says so itself: `typed: true` in its front
       matter puts data-typing-page on <html>. */
    if (root.hasAttribute("data-typing-page")) {
      root.setAttribute("data-daily-plain", "");
      return Promise.resolve(showBackground({ ...prefs, background: "" }));
    }
    return import("./daily.js").then((m) => m.dailyPicture(prefs, how)).then((daily) => {
      if (mine !== lookAsked) return null;
      return showBackground(daily ? { ...prefs, background: "daily", daily } : { ...prefs, background: "" });
    }).catch(() => {});
  }
  return showBackground(prefs);
}
function showBackground(prefs) {
  const on = !!(prefs && prefs.background);
  /* A picture laid in place before the first frame from the copy of the
     last page (util/paint-mirror.js) that is no longer chosen is taken
     away by backdrop.js too. */
  if (!on && !backdropUsed && !document.documentElement.hasAttribute("data-backdrop")) return Promise.resolve();
  backdropUsed = true;
  if (backdropModule) {
    try { return backdropModule.applyBackdrop(prefs || {}).catch(() => {}); } catch { return Promise.resolve(); }
  }
  return import("./backdrop.js").then((m) => { backdropModule = m; return m.applyBackdrop(prefs || {}); }).catch(() => {});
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
    if (!before.randomBackground || before.randomBackground === "off" || dailyOn(before)) return null;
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
  /* Kept for the next first paint once, when all three are on. */
  batching = true;
  applyTypingFont(prefs.typingFont || "jetbrains-mono", prefs.typingFontLocal || "");
  applyTypingSizing(prefs);
  applyTextLayout(prefs);
  batching = false;
  remember();
  applyBackground(prefs);
}
