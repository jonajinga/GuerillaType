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
 * Extended: "cyrillic" (Russian, Ukrainian) and "vietnamese". The
 * word lists added in M7b need those, and a family without the
 * glyphs falls back to the system monospace for every such letter,
 * which looks like a different font mid-word. main.js compares the
 * active word list's script with the chosen family and, when they
 * disagree, switches the surface to the fallback family named in
 * FALLBACK_FOR and says so in a notice on the practice page.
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
  { id: "jetbrains-mono", family: "JetBrains Mono", cssFamily: "JetBrains Mono GT", slug: "jetbrains-mono", advance: 0.6, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", note: "default" },
  { id: "fira-code", family: "Fira Code", slug: "fira-code", advance: 0.6, scripts: ["cyrillic"], licence: "OFL-1.1", note: "popular for code" },
  { id: "fira-mono", family: "Fira Mono", slug: "fira-mono", advance: 0.6, scripts: ["cyrillic"], licence: "OFL-1.1", note: "Fira Code without ligatures" },
  { id: "ibm-plex-mono", family: "IBM Plex Mono", slug: "ibm-plex-mono", advance: 0.6, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", note: "humanist, warmer" },
  { id: "iosevka", family: "Iosevka", slug: null, advance: 0.5, scripts: [], licence: "OFL-1.1", note: "narrow, fits more per line (self-hosted)" },
  { id: "cascadia-code", family: "Cascadia Code", slug: "cascadia-code", advance: 0.586, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", note: "the Windows Terminal font" },
  { id: "roboto-mono", family: "Roboto Mono", slug: "roboto-mono", advance: 0.6, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", note: "neutral, familiar" },
  { id: "source-code-pro", family: "Source Code Pro", slug: "source-code-pro", advance: 0.6, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", note: "Adobe classic" },
  { id: "ubuntu-mono", family: "Ubuntu Mono", slug: "ubuntu-mono", advance: 0.5, scripts: ["cyrillic"], licence: "UFL-1.0", note: "softer geometry" },
  { id: "ubuntu-sans-mono", family: "Ubuntu Sans Mono", slug: "ubuntu-sans-mono", advance: 0.56, scripts: ["cyrillic"], licence: "UFL-1.0", note: "the 2024 Ubuntu mono" },
  { id: "space-mono", family: "Space Mono", slug: "space-mono", advance: 0.612, scripts: ["vietnamese"], licence: "OFL-1.1", note: "quirky, geometric" },
  { id: "inconsolata", family: "Inconsolata", slug: "inconsolata", advance: 0.5, scripts: ["vietnamese"], licence: "OFL-1.1", note: "slim, elegant" },
  { id: "cousine", family: "Cousine", slug: "cousine", advance: 0.6, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", note: "Courier successor" },
  { id: "noto-sans-mono", family: "Noto Sans Mono", slug: "noto-sans-mono", advance: 0.6, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", note: "widest script coverage" },
  { id: "geist-mono", family: "Geist Mono", slug: "geist-mono", advance: 0.6, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", note: "modern, even" },
  { id: "victor-mono", family: "Victor Mono", slug: "victor-mono", advance: 0.6, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", note: "tall, condensed" },
  { id: "lilex", family: "Lilex", slug: "lilex", advance: 0.6, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", note: "IBM Plex Mono with ligatures" },
  { id: "overpass-mono", family: "Overpass Mono", slug: "overpass-mono", advance: 0.616, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", note: "wide, Highway-Gothic roots" },
  { id: "pt-mono", family: "PT Mono", slug: "pt-mono", advance: 0.6, scripts: ["cyrillic"], licence: "OFL-1.1", note: "made for Russian" },
  { id: "anonymous-pro", family: "Anonymous Pro", slug: "anonymous-pro", advance: 0.546, scripts: ["cyrillic"], licence: "OFL-1.1", note: "terminal classic" },
  { id: "dm-mono", family: "DM Mono", slug: "dm-mono", advance: 0.6, scripts: [], licence: "OFL-1.1", note: "low contrast, calm" },
  { id: "red-hat-mono", family: "Red Hat Mono", slug: "red-hat-mono", advance: 0.6, scripts: [], licence: "OFL-1.1", note: "open, rounded" },
  { id: "intel-one-mono", family: "Intel One Mono", slug: "intel-one-mono", advance: 0.614, scripts: ["vietnamese"], licence: "OFL-1.1", note: "designed for low vision" },
  { id: "atkinson-hyperlegible-mono", family: "Atkinson Hyperlegible Mono", slug: "atkinson-hyperlegible-mono", advance: 0.632, scripts: [], licence: "OFL-1.1", note: "Braille Institute, distinct letterforms" },
  { id: "martian-mono", family: "Martian Mono", slug: "martian-mono", advance: 0.7, scripts: ["cyrillic"], licence: "OFL-1.1", note: "very wide" },
  { id: "courier-prime", family: "Courier Prime", slug: "courier-prime", advance: 0.6, scripts: [], licence: "OFL-1.1", note: "screenplay Courier" },
  { id: "lexend", family: "Lexend", slug: "lexend", advance: 0.595, scripts: ["vietnamese"], licence: "OFL-1.1", note: "proportional, reading-friendly", proportional: true },
  { id: "atkinson-hyperlegible", family: "Atkinson Hyperlegible", slug: "atkinson-hyperlegible", advance: 0.546, scripts: [], licence: "OFL-1.1", note: "proportional, low-vision", proportional: true },
  { id: "system", family: null, slug: null, advance: 0.6, scripts: ["cyrillic", "vietnamese"], licence: null, note: "your OS default (no download)" },
];

/* When the active word list needs a script the chosen font lacks,
   the surface switches to this family for the run. Noto Sans Mono
   covers both scripts and is the least surprising stand-in. */
export const FALLBACK_FOR = { cyrillic: "noto-sans-mono", vietnamese: "noto-sans-mono" };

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
  return `"${row.cssFamily || row.family}", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
}

/* Bunny stylesheet URL for one family, weight 400 only (see the
   fonts.css comment: the surface never renders bold). null for the
   self-hosted and system entries, which fetch nothing. */
export function fontCssUrl(row) {
  if (!row || !row.slug) return null;
  return `https://fonts.bunny.net/css?family=${row.slug}:400&display=swap`;
}

/* Which script a word list needs, from its id. The M7b lists are
   named by language; anything else is Latin. */
export function scriptForWordlist(id) {
  const s = String(id || "");
  if (/^(ru|uk|russian|ukrainian)\b/i.test(s) || /ru-|uk-|russian|ukrainian|cyrillic/i.test(s)) return "cyrillic";
  if (/^(vi|vietnamese)\b/i.test(s) || /vi-|vietnamese/i.test(s)) return "vietnamese";
  return null;
}

/* Does this row draw the given script, or is a fallback needed? */
export function fontCovers(row, script) {
  if (!script || !row) return true;
  return row.scripts.indexOf(script) !== -1;
}
