/* The typing keyboard's keys, for a layout (engine/virtual-keyboard.js
   draws them). No DOM here, so the gate checks the same arrangement the
   page shows.

   A phone's screen holds about ten keys across, so the typing keyboard
   is a phone keyboard in the chosen layout, not a picture of a desk
   one:

     - the letter layer holds every key of the layout's three letter
       rows that carries a letter, in the layout's order, each typing the
       layout's own unshifted or Shift character (the table layout
       emulation types from), plus Shift and Backspace beside the bottom
       row when they fit there, and on the bottom row when they do not
       (Dvorak's bottom row has nine letters);
     - a row may hold eleven keys at most; a letter that does not fit
       (Russian ъ, Ukrainian ї and ґ) moves under a long press of the
       key a phone keyboard puts it on;
     - the number and symbol pages hold the digits, every other
       character the layout's keys carry, and anything the text needs
       that no key has, a page at a time;
     - a letter the text needs that the layout has no key for (é on
       QWERTY, ё on the Russian board) is under a long press of its base
       letter, and on the last symbol page as well, so a screen reader,
       which cannot long-press, reaches it too.

   Dead keys are not dead here: a tap types what the key shows, and the
   accented letters are a long press away. */

import { layoutRows, getLayout } from "./layouts.js";

export const MAX_ROW = 11;
/* A letter with a capital and a small form: not º or ª, which the
   Spanish number row carries and which are typed as symbols. */
const isLetter = (c) => typeof c === "string" && /^[\p{Ll}\p{Lu}]$/u.test(c);

/* Letters a phone keyboard keeps under another letter, where the
   alphabet has no rule to find it by. */
const HOME_OF = { "ъ": "ь", "ґ": "г", "ѓ": "г", "ќ": "к", "ў": "у", "ĳ": "i" };
/* Letters with no Unicode decomposition that a typist still finds
   under a plain one (the same list engine/layouts.js keeps). */
const BASE_LETTER = { "ł": "l", "ø": "o", "đ": "d", "ß": "s", "æ": "a", "œ": "o", "ı": "i", "ð": "d", "þ": "t", "ə": "e", "ŋ": "n", "ſ": "s", "ħ": "h", "ŧ": "t" };
export function baseOf(c) {
  const lower = String(c).toLowerCase();
  if (HOME_OF[lower]) return HOME_OF[lower];
  if (BASE_LETTER[lower]) return BASE_LETTER[lower];
  const stripped = lower.normalize("NFD").replace(/\p{M}+/gu, "");
  return stripped && stripped !== lower ? Array.from(stripped)[0] : null;
}

/* The symbols a phone's first page leads with, when the layout has them. */
const COMMON = Array.from("-/:;()$&@\".,?!'");
const DIGITS = Array.from("1234567890");

/* layers(layoutId, needed) -> {
     rows: [[key...], ...]   the letter layer, three rows (four when the
       number row carries letters of its own),
       key = { code, base, shift, alts: [lowercase letters] };
     modsBelow: true when Shift and Backspace sit on the bottom row;
     width: keys across, the widest row;
     pages: [[[ch...], [ch...], [ch...]], ...]  number and symbol pages;
     reach(ch) -> where ch is: { layer: "letters", code, shift, alt }
                  or { layer: page index, row, col } or null
   }
   `needed` is any iterable of characters the text may ask for. */
export function typingLayers(layoutId, needed = "") {
  const lay = getLayout(layoutId) || getLayout("qwerty");
  const all = layoutRows(lay.id);
  const asKeys = (r) => r.filter((c) => isLetter(c.ch)).map((c) => ({ code: c.code, base: c.ch, shift: c.shift, alts: [] }));
  let rows = all.slice(1).map(asKeys);
  /* Letters on the number row with no plain letter of their own below
     (the one-handed Dvoraks put p, f, m, l and j there) get a row of
     their own above the others; an accented one (Czech č, French é,
     Russian ё) is under its base letter instead, when the text needs it. */
  const below = new Set(rows.flat().map((k) => k.base));
  const topRow = asKeys(all[0]).filter((k) => !below.has(k.base) && !below.has(baseOf(k.base)));
  if (topRow.length) rows.unshift(topRow);
  const homeless = [];
  /* A row of more than eleven: the letters after the eleventh, from the
     end, move under a long press of their home key. */
  rows = rows.map((r) => {
    if (r.length <= MAX_ROW) return r;
    const keep = r.slice(0, MAX_ROW);
    for (const k of r.slice(MAX_ROW)) homeless.push(k);
    return keep;
  });
  const flat = () => rows.flat();
  const keyFor = (ch) => flat().find((k) => k.base === ch);
  for (const k of homeless) {
    const home = keyFor(baseOf(k.base)) || rows[0][rows[0].length - 1];
    home.alts.push(k.base);
  }
  /* Every character the layout's keys carry, letters aside. */
  const layoutChars = [];
  for (const table of [lay.codes, lay.extra]) {
    for (const code of Object.keys(table)) for (const layer of ["base", "shift"]) {
      const c = table[code][layer];
      if (c && !layoutChars.includes(c)) layoutChars.push(c);
    }
  }
  const onLetters = (c) => flat().some((k) => k.base === c || k.shift === c || k.alts.includes(c) || k.alts.some((a) => a.toUpperCase() === c));
  /* Letters the text needs that no key has: under their base letter's
     key when the layout has it, else on the pages. */
  const extras = [];
  const want = Array.from(new Set(Array.from(needed || "")));
  for (const c of want) {
    if (c === " " || c === "\n" || c === "\t" || onLetters(c)) continue;
    if (isLetter(c)) {
      const lower = c.toLowerCase();
      const home = keyFor(baseOf(lower));
      if (home && !home.alts.includes(lower) && lower !== home.base) { home.alts.push(lower); continue; }
      if (home) continue;
    }
    if (!DIGITS.includes(c) && !layoutChars.includes(c) && !extras.includes(c)) extras.push(c);
  }
  /* The accented letters are on the last page too, for anyone who cannot
     long-press; and a layout's own letters that are not on the letter
     layer (the number row's č, é, ё) reach the pages that way. */
  const accents = flat().flatMap((k) => k.alts).filter((c) => !extras.includes(c));
  const symbols = [];
  const add = (c) => { if (c && !symbols.includes(c) && !DIGITS.includes(c) && c !== " " && !onLetters(c)) symbols.push(c); };
  for (const c of COMMON) if (layoutChars.includes(c)) add(c);
  for (const c of layoutChars) add(c);
  for (const c of extras) add(c);
  for (const c of accents) if (!symbols.includes(c)) symbols.push(c);

  /* Shift and Backspace go beside the bottom letters when the row stays
     as narrow as the board; otherwise on the bottom row. */
  const last = rows[rows.length - 1];
  const top = Math.max(10, ...rows.slice(0, -1).map((r) => r.length));
  const modsBelow = last.length + 2 > top;
  const width = Math.max(top, modsBelow ? last.length : last.length + 2);
  /* Pages: the digits first, then rows of `width`, the third row of each
     page three narrower for its two keys either side. */
  const pages = [];
  let i = 0;
  let first = true;
  while (first || i < symbols.length) {
    const page = [];
    page.push(first ? DIGITS.slice() : symbols.slice(i, i += width));
    page.push(symbols.slice(i, i += width));
    page.push(symbols.slice(i, i += Math.max(1, width - 3)));
    pages.push(page);
    first = false;
  }

  function reach(ch) {
    if (ch == null) return null;
    for (const k of flat()) {
      if (k.base === ch) return { layer: "letters", code: k.code, shift: false, alt: false };
      if (k.shift === ch) return { layer: "letters", code: k.code, shift: true, alt: false };
    }
    for (const k of flat()) {
      if (k.alts.includes(ch)) return { layer: "letters", code: k.code, shift: false, alt: true };
      if (k.alts.some((a) => a.toUpperCase() === ch)) return { layer: "letters", code: k.code, shift: true, alt: true };
    }
    for (let p = 0; p < pages.length; p++) {
      for (let r = 0; r < 3; r++) {
        const col = pages[p][r].indexOf(ch);
        if (col !== -1) return { layer: p, row: r, col };
      }
    }
    return null;
  }

  return { layout: lay.id, rows, modsBelow, width, pages, reach };
}
