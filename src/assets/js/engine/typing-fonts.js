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
 * of plans/options.md section 3 arrived: every family's weight-400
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
 * behaviour).
 *
 * Seventy-one more families arrived on 2026-11-09 (the owner's request:
 * "add as many fonts as you can"), each under the SIL Open Font
 * License 1.1 or the Apache License 2.0 (`licence`; THIRD-PARTY-
 * NOTICES.md and /licenses/ list them). Measured the same way: every
 * weight-400 file read, `advance` from the n, and every language's
 * letters looked up (scripts/subset-typing-fonts.py says how the
 * self-hosted ones were made). Three ways a family arrives:
 *   slug   from Bunny Fonts, its stylesheet added when it is chosen;
 *   self   from this site (assets/fonts/typing/), the families Bunny
 *          does not carry: one FontFace per part named here, built by
 *          look.js when the family is chosen. "all" is one whole file;
 *          "latin", "ext" and "cg" (Cyrillic and Greek) are cut on
 *          the unicode ranges in SELF_RANGES, so the browser fetches
 *          only the parts a text needs;
 *   cssFamily alone (Inter, EB Garamond, JetBrains Mono): a face the
 *          site already serves, so nothing more is fetched.
 *
 * `group` is the heading the family is listed under in Settings
 * (GROUPS). `proportional` marks a family whose letters differ in
 * width; its `advance` is the n, as for the two above. */

export const GROUPS = [
  ["mono", "Monospace"],
  ["read", "Made to be easy to read"],
  ["sans", "Sans serif"],
  ["serif", "Serif"],
  ["hand", "Handwriting and informal"],
];

/* The unicode ranges of the self-hosted parts (scripts/subset-typing-
   fonts.py cuts the files on the same ones). */
export const SELF_RANGES = {
  latin: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
  ext: "U+0100-024F,U+0259,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0300-0303,U+0309,U+0323,U+1EA0-1EF9,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF",
  cg: "U+0370-03FF,U+0400-052F,U+1C80-1C8F,U+1F00-1FFF,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F",
};

export const TYPING_FONTS = [
  { id: "jetbrains-mono", family: "JetBrains Mono", cssFamily: "JetBrains Mono GT", slug: "jetbrains-mono", advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], licence: "OFL-1.1", group: "mono", note: "default" },
  { id: "fira-code", family: "Fira Code", slug: "fira-code", advance: 0.6, scripts: ["cyrillic", "greek"], lacks: ["az"], licence: "OFL-1.1", group: "mono", note: "popular for code" },
  { id: "fira-mono", family: "Fira Mono", slug: "fira-mono", advance: 0.6, scripts: ["cyrillic", "greek"], lacks: ["az"], licence: "OFL-1.1", group: "mono", note: "Fira Code without ligatures" },
  { id: "ibm-plex-mono", family: "IBM Plex Mono", slug: "ibm-plex-mono", advance: 0.6, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", group: "mono", note: "humanist, warmer" },
  { id: "iosevka", family: "Iosevka", slug: null, advance: 0.5, scripts: [], licence: "OFL-1.1", group: "mono", note: "narrow, fits more per line (self-hosted)" },
  { id: "cascadia-code", family: "Cascadia Code", slug: "cascadia-code", advance: 0.586, scripts: ["cyrillic", "greek", "vietnamese"], licence: "OFL-1.1", group: "mono", note: "the Windows Terminal font" },
  { id: "roboto-mono", family: "Roboto Mono", slug: "roboto-mono", advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], lacks: ["az"], licence: "OFL-1.1", group: "mono", note: "neutral, familiar" },
  { id: "source-code-pro", family: "Source Code Pro", slug: "source-code-pro", advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], licence: "OFL-1.1", group: "mono", note: "Adobe classic" },
  { id: "ubuntu-mono", family: "Ubuntu Mono", slug: "ubuntu-mono", advance: 0.5, scripts: ["cyrillic", "greek"], lacks: ["az"], licence: "UFL-1.0", group: "mono", note: "softer geometry" },
  { id: "ubuntu-sans-mono", family: "Ubuntu Sans Mono", slug: "ubuntu-sans-mono", advance: 0.56, scripts: ["cyrillic", "greek"], lacks: ["az"], licence: "UFL-1.0", group: "mono", note: "the 2024 Ubuntu mono" },
  { id: "space-mono", family: "Space Mono", slug: "space-mono", advance: 0.612, scripts: ["vietnamese"], licence: "OFL-1.1", group: "mono", note: "quirky, geometric" },
  { id: "inconsolata", family: "Inconsolata", slug: "inconsolata", advance: 0.5, scripts: ["vietnamese"], licence: "OFL-1.1", group: "mono", note: "slim, elegant" },
  { id: "cousine", family: "Cousine", slug: "cousine", advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], licence: "OFL-1.1", group: "mono", note: "Courier successor" },
  { id: "noto-sans-mono", family: "Noto Sans Mono", slug: "noto-sans-mono", advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], licence: "OFL-1.1", group: "mono", note: "widest script coverage" },
  { id: "geist-mono", family: "Geist Mono", slug: "geist-mono", advance: 0.6, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", group: "mono", note: "modern, even" },
  { id: "victor-mono", family: "Victor Mono", slug: "victor-mono", advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], lacks: ["az"], licence: "OFL-1.1", group: "mono", note: "tall, condensed" },
  { id: "lilex", family: "Lilex", slug: "lilex", advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], licence: "OFL-1.1", group: "mono", note: "IBM Plex Mono with ligatures" },
  { id: "overpass-mono", family: "Overpass Mono", slug: "overpass-mono", advance: 0.616, scripts: ["cyrillic", "vietnamese"], licence: "OFL-1.1", group: "mono", note: "wide, Highway-Gothic roots" },
  { id: "pt-mono", family: "PT Mono", slug: "pt-mono", advance: 0.6, scripts: ["cyrillic"], lacks: ["az"], licence: "OFL-1.1", group: "mono", note: "made for Russian" },
  { id: "anonymous-pro", family: "Anonymous Pro", slug: "anonymous-pro", advance: 0.546, scripts: ["cyrillic", "greek"], lacks: ["az"], licence: "OFL-1.1", group: "mono", note: "terminal classic" },
  { id: "dm-mono", family: "DM Mono", slug: "dm-mono", advance: 0.6, scripts: [], lacks: ["eo"], licence: "OFL-1.1", group: "mono", note: "low contrast, calm" },
  { id: "red-hat-mono", family: "Red Hat Mono", slug: "red-hat-mono", advance: 0.6, scripts: [], lacks: ["az"], licence: "OFL-1.1", group: "mono", note: "open, rounded" },
  { id: "intel-one-mono", family: "Intel One Mono", slug: "intel-one-mono", advance: 0.614, scripts: ["vietnamese"], licence: "OFL-1.1", group: "read", note: "designed for low vision" },
  { id: "atkinson-hyperlegible-mono", family: "Atkinson Hyperlegible Mono", slug: "atkinson-hyperlegible-mono", advance: 0.632, scripts: [], lacks: ["az", "eo"], licence: "OFL-1.1", group: "read", note: "Braille Institute, distinct letterforms" },
  { id: "martian-mono", family: "Martian Mono", slug: "martian-mono", advance: 0.7, scripts: ["cyrillic"], lacks: ["eo", "mk", "sr"], licence: "OFL-1.1", group: "mono", note: "very wide" },
  { id: "courier-prime", family: "Courier Prime", slug: "courier-prime", advance: 0.6, scripts: [], lacks: ["az"], licence: "OFL-1.1", group: "mono", note: "screenplay Courier" },
  { id: "lexend", family: "Lexend", slug: "lexend", advance: 0.595, scripts: ["vietnamese"], licence: "OFL-1.1", group: "read", note: "proportional, reading-friendly", proportional: true },
  { id: "atkinson-hyperlegible", family: "Atkinson Hyperlegible", slug: "atkinson-hyperlegible", advance: 0.546, scripts: [], lacks: ["az", "eo", "sk", "tr"], licence: "OFL-1.1", group: "read", note: "proportional, low-vision", proportional: true },
  { id: "system", family: null, slug: null, advance: 0.6, scripts: ["cyrillic", "greek", "vietnamese"], licence: null, group: "mono", note: "your OS default (no download)" },
  { id: "azeret-mono", family: "Azeret Mono", slug: "azeret-mono", advance: 0.65, scripts: [], lacks: ["az"], licence: "OFL-1.1", group: "mono", note: "wide, technical" },
  { id: "chivo-mono", family: "Chivo Mono", slug: "chivo-mono", advance: 0.6, scripts: ["vietnamese"], licence: "OFL-1.1", group: "mono", note: "sturdy grotesque" },
  { id: "cutive-mono", family: "Cutive Mono", slug: "cutive-mono", advance: 0.605, scripts: [], lacks: ["az"], licence: "OFL-1.1", group: "mono", note: "typewriter" },
  { id: "fragment-mono", family: "Fragment Mono", slug: "fragment-mono", advance: 0.618, scripts: [], lacks: ["az","eo"], licence: "OFL-1.1", group: "mono", note: "Helvetica in monospace" },
  { id: "nova-mono", family: "Nova Mono", slug: "nova-mono", advance: 0.562, scripts: ["greek"], lacks: ["az"], licence: "OFL-1.1", group: "mono", note: "rounded, light" },
  { id: "oxygen-mono", family: "Oxygen Mono", slug: "oxygen-mono", advance: 0.6, scripts: [], lacks: ["ro","az"], licence: "OFL-1.1", group: "mono", note: "the KDE mono" },
  { id: "reddit-mono", family: "Reddit Mono", slug: "reddit-mono", advance: 0.562, scripts: ["vietnamese"], licence: "OFL-1.1", group: "mono", note: "open, friendly" },
  { id: "spline-sans-mono", family: "Spline Sans Mono", slug: "spline-sans-mono", advance: 0.6, scripts: [], lacks: ["eo"], licence: "OFL-1.1", group: "mono", note: "soft grotesque" },
  { id: "sometype-mono", family: "Sometype Mono", slug: "sometype-mono", advance: 0.58, scripts: [], lacks: ["az"], licence: "OFL-1.1", group: "mono", note: "plain, even" },
  { id: "kode-mono", family: "Kode Mono", slug: "kode-mono", advance: 0.6, scripts: [], lacks: ["az","eo"], licence: "OFL-1.1", group: "mono", note: "squared, technical" },
  { id: "libertinus-mono", family: "Libertinus Mono", slug: "libertinus-mono", advance: 0.64, scripts: [], lacks: ["ro","az"], licence: "OFL-1.1", group: "mono", note: "typewriter with serifs" },
  { id: "google-sans-code", family: "Google Sans Code", slug: "google-sans-code", advance: 0.6, scripts: ["vietnamese"], lacks: ["eo"], licence: "OFL-1.1", group: "mono", note: "Google's code font" },
  { id: "iosevka-charon-mono", family: "Iosevka Charon Mono", slug: "iosevka-charon-mono", advance: 0.5, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "mono", note: "narrow, with serifs" },
  { id: "xanh-mono", family: "Xanh Mono", slug: "xanh-mono", advance: 0.5, scripts: ["vietnamese"], lacks: ["az","eo"], licence: "OFL-1.1", group: "mono", note: "narrow serif" },
  { id: "vt323", family: "VT323", slug: "vt323", advance: 0.4, scripts: ["vietnamese"], licence: "OFL-1.1", group: "mono", note: "old terminal pixels" },
  { id: "cascadia-mono", family: "Cascadia Mono", slug: "cascadia-mono", advance: 0.586, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "mono", note: "Cascadia Code without ligatures" },
  { id: "m-plus-1-code", family: "M PLUS 1 Code", slug: "m-plus-1-code", advance: 0.5, scripts: ["vietnamese"], licence: "OFL-1.1", group: "mono", note: "narrow, clean" },
  { id: "lekton", family: "Lekton", slug: "lekton", advance: 0.5, scripts: [], lacks: ["ro","lv","az"], licence: "OFL-1.1", group: "mono", note: "narrow, airy" },
  { id: "sono", family: "Sono", slug: "sono", advance: 0.619, scripts: ["vietnamese"], licence: "OFL-1.1", group: "mono", note: "rounded" },
  { id: "ia-writer-mono", family: "iA Writer Mono", cssFamily: "iA Writer Mono GT", slug: null, self: ["all"], advance: 0.6, scripts: ["cyrillic","vietnamese"], licence: "OFL-1.1", group: "mono", note: "the iA Writer face" },
  { id: "maple-mono", family: "Maple Mono", cssFamily: "Maple Mono GT", slug: null, self: ["all"], advance: 0.6, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "mono", note: "rounded corners" },
  { id: "monaspace-neon", family: "Monaspace Neon", cssFamily: "Monaspace Neon GT", slug: null, self: ["all"], advance: 0.62, scripts: [], licence: "OFL-1.1", group: "mono", note: "GitHub's Monaspace, plain" },
  { id: "monaspace-argon", family: "Monaspace Argon", cssFamily: "Monaspace Argon GT", slug: null, self: ["all"], advance: 0.62, scripts: [], licence: "OFL-1.1", group: "mono", note: "Monaspace, humanist" },
  { id: "monaspace-xenon", family: "Monaspace Xenon", cssFamily: "Monaspace Xenon GT", slug: null, self: ["all"], advance: 0.62, scripts: [], licence: "OFL-1.1", group: "mono", note: "Monaspace, slab serif" },
  { id: "monaspace-radon", family: "Monaspace Radon", cssFamily: "Monaspace Radon GT", slug: null, self: ["all"], advance: 0.62, scripts: [], licence: "OFL-1.1", group: "mono", note: "Monaspace, handwritten" },
  { id: "monaspace-krypton", family: "Monaspace Krypton", cssFamily: "Monaspace Krypton GT", slug: null, self: ["all"], advance: 0.62, scripts: [], licence: "OFL-1.1", group: "mono", note: "Monaspace, mechanical" },
  { id: "mononoki", family: "mononoki", cssFamily: "mononoki GT", slug: null, self: ["all"], advance: 0.562, scripts: ["cyrillic"], lacks: ["ro","tr","lv","az","uk","sr","mk","be"], licence: "OFL-1.1", group: "mono", note: "clear, made for code" },
  { id: "iosevka-curly", family: "Iosevka Curly", cssFamily: "Iosevka Curly GT", slug: null, self: ["latin","ext","cg"], advance: 0.5, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "mono", note: "Iosevka with curly letters" },
  { id: "league-mono", family: "League Mono", cssFamily: "League Mono GT", slug: null, self: ["latin","ext"], advance: 0.71, scripts: ["vietnamese"], licence: "OFL-1.1", group: "mono", note: "very wide" },
  { id: "pitagon-sans-mono", family: "Pitagon Sans Mono", cssFamily: "Pitagon Sans Mono GT", slug: null, self: ["latin","ext","cg"], advance: 0.6, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "mono", note: "clean, geometric" },
  { id: "adwaita-mono", family: "Adwaita Mono", cssFamily: "Adwaita Mono GT", slug: null, self: ["latin","ext","cg"], advance: 0.6, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "mono", note: "the GNOME mono" },
  { id: "opendyslexic", family: "OpenDyslexic", cssFamily: "OpenDyslexic GT", slug: null, self: ["all"], advance: 0.815, scripts: ["cyrillic","greek","vietnamese"], lacks: ["eo"], licence: "OFL-1.1", group: "read", note: "proportional, heavy letter bottoms, made with dyslexia in mind", proportional: true },
  { id: "andika", family: "Andika", slug: "andika", advance: 0.579, scripts: ["cyrillic","vietnamese"], licence: "OFL-1.1", group: "read", note: "proportional, made for new readers", proportional: true },
  { id: "atkinson-hyperlegible-next", family: "Atkinson Hyperlegible Next", slug: "atkinson-hyperlegible-next", advance: 0.55, scripts: [], lacks: ["az","eo"], licence: "OFL-1.1", group: "read", note: "proportional, the newer Atkinson", proportional: true },
  { id: "inclusive-sans", family: "Inclusive Sans", slug: "inclusive-sans", advance: 0.587, scripts: ["vietnamese"], licence: "OFL-1.1", group: "read", note: "proportional, made to be legible", proportional: true },
  { id: "inter", family: "Inter", cssFamily: "Inter GT", slug: null, advance: 0.591, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "sans", note: "the site's own sans (no download)", proportional: true },
  { id: "noto-sans", family: "Noto Sans", slug: "noto-sans", advance: 0.618, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "sans", note: "covers many scripts", proportional: true },
  { id: "open-sans", family: "Open Sans", slug: "open-sans", advance: 0.613, scripts: ["cyrillic","greek","vietnamese"], lacks: ["az"], licence: "OFL-1.1", group: "sans", note: "neutral, friendly", proportional: true },
  { id: "source-sans-3", family: "Source Sans 3", slug: "source-sans-3", advance: 0.547, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "sans", note: "Adobe's sans", proportional: true },
  { id: "ibm-plex-sans", family: "IBM Plex Sans", slug: "ibm-plex-sans", advance: 0.568, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "sans", note: "IBM's sans", proportional: true },
  { id: "fira-sans", family: "Fira Sans", slug: "fira-sans", advance: 0.586, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "sans", note: "Mozilla's sans", proportional: true },
  { id: "roboto", family: "Roboto", slug: "roboto", advance: 0.552, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "sans", note: "the Android sans", proportional: true },
  { id: "pt-sans", family: "PT Sans", slug: "pt-sans", advance: 0.547, scripts: ["cyrillic"], lacks: ["az"], licence: "OFL-1.1", group: "sans", note: "made for Russian", proportional: true },
  { id: "nunito", family: "Nunito", slug: "nunito", advance: 0.568, scripts: ["cyrillic","vietnamese"], licence: "OFL-1.1", group: "sans", note: "rounded", proportional: true },
  { id: "public-sans", family: "Public Sans", slug: "public-sans", advance: 0.577, scripts: ["vietnamese"], licence: "OFL-1.1", group: "sans", note: "plain, neutral", proportional: true },
  { id: "golos-text", family: "Golos Text", slug: "golos-text", advance: 0.615, scripts: ["cyrillic"], lacks: ["az","eo"], licence: "OFL-1.1", group: "sans", note: "made for Cyrillic", proportional: true },
  { id: "eb-garamond", family: "EB Garamond", cssFamily: "EB Garamond GT", slug: null, advance: 0.528, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "serif", note: "the site's reading face (no download)", proportional: true },
  { id: "literata", family: "Literata", slug: "literata", advance: 0.661, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "serif", note: "made for e-books", proportional: true },
  { id: "merriweather", family: "Merriweather", slug: "merriweather", advance: 0.663, scripts: ["cyrillic","vietnamese"], licence: "OFL-1.1", group: "serif", note: "made for screens", proportional: true },
  { id: "lora", family: "Lora", slug: "lora", advance: 0.607, scripts: ["cyrillic","vietnamese"], licence: "OFL-1.1", group: "serif", note: "calligraphic", proportional: true },
  { id: "source-serif-4", family: "Source Serif 4", slug: "source-serif-4", advance: 0.643, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "serif", note: "Adobe's serif", proportional: true },
  { id: "pt-serif", family: "PT Serif", slug: "pt-serif", advance: 0.594, scripts: ["cyrillic"], lacks: ["az"], licence: "OFL-1.1", group: "serif", note: "made for Russian", proportional: true },
  { id: "noto-serif", family: "Noto Serif", slug: "noto-serif", advance: 0.645, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "serif", note: "covers many scripts", proportional: true },
  { id: "gentium-book-plus", family: "Gentium Book Plus", slug: "gentium-book-plus", advance: 0.562, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "serif", note: "made for many languages", proportional: true },
  { id: "charis-sil", family: "Charis SIL", slug: "charis-sil", advance: 0.567, scripts: ["cyrillic","vietnamese"], licence: "OFL-1.1", group: "serif", note: "sturdy, like Charter", proportional: true },
  { id: "libre-baskerville", family: "Libre Baskerville", slug: "libre-baskerville", advance: 0.689, scripts: [], licence: "OFL-1.1", group: "serif", note: "Baskerville for screens", proportional: true },
  { id: "crimson-pro", family: "Crimson Pro", slug: "crimson-pro", advance: 0.537, scripts: ["vietnamese"], licence: "OFL-1.1", group: "serif", note: "a book face", proportional: true },
  { id: "alegreya", family: "Alegreya", slug: "alegreya", advance: 0.548, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "serif", note: "lively, literary", proportional: true },
  { id: "vollkorn", family: "Vollkorn", slug: "vollkorn", advance: 0.597, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "serif", note: "dark, a book face", proportional: true },
  { id: "ibm-plex-serif", family: "IBM Plex Serif", slug: "ibm-plex-serif", advance: 0.639, scripts: ["cyrillic","vietnamese"], licence: "OFL-1.1", group: "serif", note: "IBM's serif", proportional: true },
  { id: "libertinus-serif", family: "Libertinus Serif", slug: "libertinus-serif", advance: 0.542, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "serif", note: "a classic book face", proportional: true },
  { id: "newsreader", family: "Newsreader", slug: "newsreader", advance: 0.573, scripts: ["vietnamese"], licence: "OFL-1.1", group: "serif", note: "made for news", proportional: true },
  { id: "bitter", family: "Bitter", slug: "bitter", advance: 0.633, scripts: ["cyrillic","vietnamese"], licence: "OFL-1.1", group: "serif", note: "slab serif for screens", proportional: true },
  { id: "roboto-slab", family: "Roboto Slab", slug: "roboto-slab", advance: 0.656, scripts: ["cyrillic","greek","vietnamese"], licence: "Apache-2.0", group: "serif", note: "slab serif", proportional: true },
  { id: "zilla-slab", family: "Zilla Slab", slug: "zilla-slab", advance: 0.573, scripts: [], licence: "OFL-1.1", group: "serif", note: "slab serif, Mozilla's", proportional: true },
  { id: "comic-neue", family: "Comic Neue", slug: "comic-neue", advance: 0.553, scripts: [], lacks: ["fr","pl","fi","cs","hu","ro","tr","lt","lv","et","sk","hr","az","eo"], licence: "OFL-1.1", group: "hand", note: "Comic Sans, tidied", proportional: true },
  { id: "comic-relief", family: "Comic Relief", slug: "comic-relief", advance: 0.523, scripts: ["cyrillic","greek"], lacks: ["az"], licence: "OFL-1.1", group: "hand", note: "like Comic Sans", proportional: true },
  { id: "shantell-sans", family: "Shantell Sans", slug: "shantell-sans", advance: 0.612, scripts: ["cyrillic","vietnamese"], licence: "OFL-1.1", group: "hand", note: "marker handwriting", proportional: true },
  { id: "playpen-sans", family: "Playpen Sans", slug: "playpen-sans", advance: 0.601, scripts: ["cyrillic","greek","vietnamese"], licence: "OFL-1.1", group: "hand", note: "handwriting for learners", proportional: true },
  { id: "patrick-hand", family: "Patrick Hand", slug: "patrick-hand", advance: 0.452, scripts: ["vietnamese"], lacks: ["az"], licence: "OFL-1.1", group: "hand", note: "narrow handwriting", proportional: true },
  { id: "balsamiq-sans", family: "Balsamiq Sans", slug: "balsamiq-sans", advance: 0.564, scripts: ["cyrillic"], licence: "OFL-1.1", group: "hand", note: "sketchy, informal", proportional: true },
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
export const LANG_NAMES = {
  az: "Azerbaijani", be: "Belarusian", cs: "Czech", eo: "Esperanto", et: "Estonian", fi: "Finnish", fr: "French", hr: "Croatian",
  hu: "Hungarian", lt: "Lithuanian", lv: "Latvian", mk: "Macedonian", pl: "Polish", ro: "Romanian", sk: "Slovak", sr: "Serbian",
  tr: "Turkish", uk: "Ukrainian",
};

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
export const SYSTEM_MONO = 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
const GENERIC = { serif: 'Georgia, "Times New Roman", serif', sans: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', hand: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', read: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' };
/* The family a font file of your own is declared under (look.js,
   own-font.js). */
export const OWN_FONT_FAMILY = "GT Your Font";
export function fontStack(row, localName) {
  if (localName) return `"${String(localName).replace(/["\\]/g, "")}", ui-monospace, monospace`;
  if (!row || row.id === "system") return SYSTEM_MONO;
  /* cssFamily: the name a self-hosted face is declared under, when it
     differs from the name people know it by (fonts-site.css adds " GT"). */
  /* JetBrains Mono, the default, has local fallbacks scaled to its
     metrics (tokens.css), so its text does not move when it arrives.
     Every other monospaced family gets the same from look.js
     (fallbackFaces): three local faces scaled to its advance. */
  const fb = row.id === "jetbrains-mono"
    ? '"JetBrains Mono FB DejaVu", "JetBrains Mono FB Consolas", "JetBrains Mono FB Courier", '
    : row.proportional ? "" : fallbackNames(row).map((n) => `"${n}", `).join("");
  const tail = row.proportional ? GENERIC[row.group] || GENERIC.sans : "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  return `"${row.cssFamily || row.family}", ${fb}${tail}`;
}

/* Local monospace faces whose advance is known (from their own tables,
   checked in Chromium, as tokens.css says for JetBrains Mono): DejaVu
   Sans Mono and Menlo 1233/2048, Consolas 1126/2048, Liberation Mono,
   Cousine and Courier New 1229/2048. Scaled by size-adjust to the
   chosen family's advance, the text drawn while the family downloads
   breaks its lines where the family will, so nothing moves when it
   arrives. */
export const FALLBACK_LOCALS = [
  ["DejaVu", 1233 / 2048, 'local("DejaVu Sans Mono"), local("DejaVuSansMono"), local("Menlo"), local("Menlo-Regular")'],
  ["Consolas", 1126 / 2048, 'local("Consolas")'],
  ["Courier", 1229 / 2048, 'local("Liberation Mono"), local("LiberationMono"), local("Cousine"), local("Courier New"), local("CourierNewPSMT")'],
];
export const fallbackNames = (row) => FALLBACK_LOCALS.map(([n]) => `GT FB ${row.id} ${n}`);
/* The @font-face rules for those faces, as CSS text (the early script
   in base.njk writes them before the first paint, from tt:look). */
export function fallbackCss(row) {
  if (!row || row.proportional || row.id === "jetbrains-mono" || row.id === "system") return "";
  return FALLBACK_LOCALS.map(([n, adv, src]) => `@font-face{font-family:"GT FB ${row.id} ${n}";src:${src};size-adjust:${(row.advance / adv * 100).toFixed(4)}%}`).join("");
}

/* The self-hosted parts of a row, as FontFace sources: [{ url, range }]. */
export function selfParts(row) {
  if (!row || !row.self) return [];
  return row.self.map((p) => ({ url: `/assets/fonts/typing/${row.id}-${p}.woff2`, range: SELF_RANGES[p] || null }));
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
