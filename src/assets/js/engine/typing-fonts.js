/* Typing-surface fonts -- the registry behind the Settings picker.
 *
 * One row per font. src/_data/typingFonts.js re-exports this list to
 * Nunjucks so the <select> on /settings/ is generated from it, and
 * main.js reads it at runtime to (a) build the Bunny Fonts URL for the
 * ONE family the person chose and (b) set --font-typing and
 * --typing-advance on <html>. Before M7a every typing font was listed
 * in the base.njk <link> and bound by a [data-typing-font] rule in
 * tokens.css; with thirty families that would be thirty @font-face
 * blocks on every page load, so the stylesheet for a family is now
 * added only when it is picked (see applyTypingFont in main.js).
 * JetBrains Mono, the default, stays in the base <link> so the first
 * paint of the typing surface never waits on a runtime fetch.
 *
 * Every family was checked against the Bunny API on 2026-10-07
 * (https://fonts.bunny.net/css?family=<slug>:400): the subsets it
 * answers with are what the `scripts` field records, and `advance`
 * is the measured advance width of the letter n at weight 400 as a
 * fraction of the em (the block and underline carets are drawn one
 * cell wide; see --typing-advance in tokens.css). Licences come from
 * the google/fonts repository directory each family lives in
 * (ofl/ = SIL Open Font License 1.1, ufl/ = Ubuntu Font Licence 1.0).
 * Iosevka is the one self-hosted family; Bunny does not carry it
 * (css/partials/fonts.css explains).
 *
 * `scripts` lists what the family covers BEYOND Latin and Latin
 * Extended: "cyrillic" (Russian, Ukrainian, Belarusian, Bulgarian,
 * Serbian, Macedonian), "greek" and "vietnamese". The word lists in
 * those scripts need them, and a family without the glyphs falls back
 * to the system monospace for every such letter, which looks like a
 * different font mid-word. main.js compares the active word list's
 * script with the chosen family and, when they disagree, switches the
 * surface to the fallback family named in FALLBACK_FOR and says so in
 * a notice on the practice page.
 *
 * `lacks` lists the languages whose letters a family is missing even
 * though it covers their script: Azerbaijani ə, the Esperanto
 * circumflexes, Serbian and Macedonian ђ ј љ њ ћ џ ѓ ѕ ќ, Slovak ĺ,
 * Turkish İ. A list in one of those languages is shown in the
 * FALLBACK_FOR.letters family instead, with a notice.
 *
 * "greek" and `lacks` were measured on 2026-11-01, when the languages
 * of plans/parity.md section 3 arrived: every family's weight-400
 * files were read (the WOFF files Bunny serves, and the self-hosted
 * Iosevka and JetBrains Mono) and each language's letters, lower and
 * upper case, looked up in the font's character map. The existing
 * "cyrillic" and "vietnamese" entries all agreed with that reading.
 * Capital ΐ and ΰ have no single code point; the combining marks they
 * decompose to were not required.
 *
 * Two proportional faces are included on purpose, for readers who
 * find monospace hard going: their `advance` is the width of n, which
 * is as good a cell width as a proportional face has. The renderer
 * measures every character individually, so typing works; only the
 * block and underline carets are a cell-width approximation there.
 *
 * Changing an existing row's `advance` moves the caret for everyone
 * who already picked that font. The values for the eleven original
 * families are the ones tokens.css carried (Ubuntu Mono and
 * Inconsolata were deliberately left at .6 there; they are corrected
 * here to their measured .5 because M7a re-measures on font change
 * anyway and a caret 20% wider than its cell was the bug, not the
 * behaviour). */

export const TYPING_FONTS = [
  { id: "jetbrains-mono", family: "JetBrains Mono", cssFamily: "JetBrains Mono GT", slug: "jetbrains-mono", advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], licence: "OFL-1.1", note: "default" },
  { id: "fira-code", family: "Fira Code", slug: "fira-code", advance: 0.6, scripts: ["cyrillic", "greek"], lacks: ["az"], licence: "OFL-1.1", note: "popular for code" },
  { id: "fira-mono", family: "Fira Mono", slug: "fira-mono", advance: 0.6, scripts: ["cyrillic", "greek"], lacks: ["az"], licence: "OFL-1.1", note: "Fira Code without ligatures" },
  { id: "ibm-plex-mono", family: "IBM Plex Mono", slug: "ibm-plex-mono", advance: 0.6, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", note: "humanist, warmer" },
  { id: "iosevka", family: "Iosevka", slug: null, advance: 0.5, scripts: [], licence: "OFL-1.1", note: "narrow, fits more per line (self-hosted)" },
  { id: "cascadia-code", family: "Cascadia Code", slug: "cascadia-code", advance: 0.586, scripts: ["cyrillic", "greek", "vietnamese"], licence: "OFL-1.1", note: "the Windows Terminal font" },
  { id: "roboto-mono", family: "Roboto Mono", slug: "roboto-mono", advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], lacks: ["az"], licence: "OFL-1.1", note: "neutral, familiar" },
  { id: "source-code-pro", family: "Source Code Pro", slug: "source-code-pro", advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], licence: "OFL-1.1", note: "Adobe classic" },
  { id: "ubuntu-mono", family: "Ubuntu Mono", slug: "ubuntu-mono", advance: 0.5, scripts: ["cyrillic", "greek"], lacks: ["az"], licence: "UFL-1.0", note: "softer geometry" },
  { id: "ubuntu-sans-mono", family: "Ubuntu Sans Mono", slug: "ubuntu-sans-mono", advance: 0.56, scripts: ["cyrillic", "greek"], lacks: ["az"], licence: "UFL-1.0", note: "the 2024 Ubuntu mono" },
  { id: "space-mono", family: "Space Mono", slug: "space-mono", advance: 0.612, scripts: ["vietnamese"], licence: "OFL-1.1", note: "quirky, geometric" },
  { id: "inconsolata", family: "Inconsolata", slug: "inconsolata", advance: 0.5, scripts: ["vietnamese"], licence: "OFL-1.1", note: "slim, elegant" },
  { id: "cousine", family: "Cousine", slug: "cousine", advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], licence: "OFL-1.1", note: "Courier successor" },
  { id: "noto-sans-mono", family: "Noto Sans Mono", slug: "noto-sans-mono", advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], licence: "OFL-1.1", note: "widest script coverage" },
  { id: "geist-mono", family: "Geist Mono", slug: "geist-mono", advance: 0.6, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", note: "modern, even" },
  { id: "victor-mono", family: "Victor Mono", slug: "victor-mono", advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], lacks: ["az"], licence: "OFL-1.1", note: "tall, condensed" },
  { id: "lilex", family: "Lilex", slug: "lilex", advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], licence: "OFL-1.1", note: "IBM Plex Mono with ligatures" },
  { id: "overpass-mono", family: "Overpass Mono", slug: "overpass-mono", advance: 0.616, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", note: "wide, Highway-Gothic roots" },
  { id: "pt-mono", family: "PT Mono", slug: "pt-mono", advance: 0.6, scripts: ["cyrillic"], lacks: ["az"], licence: "OFL-1.1", note: "made for Russian" },
  { id: "anonymous-pro", family: "Anonymous Pro", slug: "anonymous-pro", advance: 0.546, scripts: ["cyrillic", "greek"], lacks: ["az"], licence: "OFL-1.1", note: "terminal classic" },
  { id: "dm-mono", family: "DM Mono", slug: "dm-mono", advance: 0.6, scripts: [], lacks: ["eo"], licence: "OFL-1.1", note: "low contrast, calm" },
  { id: "red-hat-mono", family: "Red Hat Mono", slug: "red-hat-mono", advance: 0.6, scripts: [], lacks: ["az"], licence: "OFL-1.1", note: "open, rounded" },
  { id: "intel-one-mono", family: "Intel One Mono", slug: "intel-one-mono", advance: 0.614, scripts: ["vietnamese"], licence: "OFL-1.1", note: "designed for low vision" },
  { id: "atkinson-hyperlegible-mono", family: "Atkinson Hyperlegible Mono", slug: "atkinson-hyperlegible-mono", advance: 0.632, scripts: [], lacks: ["az", "eo"], licence: "OFL-1.1", note: "Braille Institute, distinct letterforms" },
  { id: "martian-mono", family: "Martian Mono", slug: "martian-mono", advance: 0.7, scripts: ["cyrillic"], lacks: ["eo", "mk", "sr"], licence: "OFL-1.1", note: "very wide" },
  { id: "courier-prime", family: "Courier Prime", slug: "courier-prime", advance: 0.6, scripts: [], lacks: ["az"], licence: "OFL-1.1", note: "screenplay Courier" },
  { id: "lexend", family: "Lexend", slug: "lexend", advance: 0.595, scripts: ["vietnamese"], licence: "OFL-1.1", note: "proportional, reading-friendly", proportional: true },
  { id: "atkinson-hyperlegible", family: "Atkinson Hyperlegible", slug: "atkinson-hyperlegible", advance: 0.546, scripts: [], lacks: ["az", "eo", "sk", "tr"], licence: "OFL-1.1", note: "proportional, low-vision", proportional: true },
  { id: "system", family: null, slug: null, advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], licence: null, note: "your OS default (no download)" },
];

/* When the active word list needs a script the chosen font lacks,
   the surface switches to this family for the run. Noto Sans Mono
   covers every script and every language in the table, and is the
   least surprising stand-in. `letters` is the stand-in for a family
   that covers the script but `lacks` the language. */
export const FALLBACK_FOR = { cyrillic: "noto-sans-mono", greek: "noto-sans-mono", vietnamese: "noto-sans-mono", letters: "noto-sans-mono" };

/* What the notices call a script, and the languages a family can lack.
   scripts/check-word-lists.mjs holds both maps to src/_data/languages.js. */
export const SCRIPT_NAMES = { cyrillic: "Cyrillic", greek: "Greek", vietnamese: "Vietnamese", arabic: "Arabic", hebrew: "Hebrew" };
export const LANG_NAMES = { az: "Azerbaijani", eo: "Esperanto", mk: "Macedonian", sk: "Slovak", sr: "Serbian", tr: "Turkish" };

/* The script each language list needs beyond Latin, by language code. */
export const SCRIPT_BY_LANG = {
  ru: "cyrillic", uk: "cyrillic", be: "cyrillic", bg: "cyrillic", mk: "cyrillic", sr: "cyrillic",
  el: "greek",
  vi: "vietnamese",
  ar: "arabic", fa: "arabic", ur: "arabic",
  he: "hebrew",
};

/* Scripts no monospaced typing font draws (added 2026-11-09 with the
   right-to-left languages). A list in one is not moved to a stand-in
   family with a notice: the chosen font is kept for digits and marks,
   and this face, put first in the stack for the visit (look.js), draws
   the letters. Both are Noto (SIL Open Font License 1.1), served by
   Bunny Fonts like the typing fonts. Noto Naskh Arabic carries the
   whole Arabic block, so it draws Persian and Urdu letters too
   (U+0600 to U+06FF, read from Bunny's unicode-range on 2026-11-09). */
export const SCRIPT_FONTS = {
  arabic: { family: "Noto Naskh Arabic", slug: "noto-naskh-arabic", licence: "OFL-1.1" },
  hebrew: { family: "Noto Sans Hebrew", slug: "noto-sans-hebrew", licence: "OFL-1.1" },
};

export function fontById(id) {
  return TYPING_FONTS.find((f) => f.id === id) || null;
}

/* The CSS font-family stack for a registry row, or for a local font
   name typed in Settings (a device preference: the name only means
   something on the machine it was typed on). */
export function fontStack(row, localName) {
  if (localName) return `"${String(localName).replace(/["\\]/g, "")}", ui-monospace, monospace`;
  if (!row || row.id === "system") return 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
  /* cssFamily: the name a self-hosted face is declared under, when it
     differs from the name people know it by (fonts-site.css adds " GT"). */
  /* JetBrains Mono, the default, has local fallbacks scaled to its
     metrics (tokens.css), so its text does not move when it arrives. */
  const fb = row.id === "jetbrains-mono" ? '"JetBrains Mono FB DejaVu", "JetBrains Mono FB Consolas", "JetBrains Mono FB Courier", ' : "";
  return `"${row.cssFamily || row.family}", ${fb}ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
}

/* Bunny stylesheet URL for one family, weight 400 only (see the
   fonts.css comment: the surface never renders bold). null for the
   self-hosted and system entries, which fetch nothing. */
export function fontCssUrl(row) {
  if (!row || !row.slug) return null;
  return `https://fonts.bunny.net/css?family=${row.slug}:400&display=swap`;
}

/* The language of a word list, from its id ("sr-1k" -> "sr"), or null
   for anything that is not a language list ("code-js", "numbers"). */
export function langForWordlist(id) {
  const m = /^([a-z]{2,3})-\d+k$/.exec(String(id || ""));
  return m ? m[1] : null;
}

/* Which script a word list needs, from its id. The language lists are
   named by language; anything else is Latin. */
export function scriptForWordlist(id) {
  return SCRIPT_BY_LANG[langForWordlist(id)] || null;
}

/* Does this row draw the given script (and, given a language code,
   every letter of that language), or is a fallback needed? */
export function fontCovers(row, script, lang) {
  if (!row) return true;
  if (script && row.scripts.indexOf(script) === -1) return false;
  return !(lang && row.lacks && row.lacks.indexOf(lang) !== -1);
}
