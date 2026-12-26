/* The modes on /modes/ (release 114 on): each a short run with a text of
   its own, typed on the practice page at /practice/?mode=<id>. Some show
   their text as any test does (a proverb); some show a prompt and hide
   the text, which is the answer (a riddle's answer, a number written
   out, the letters of Morse code), as a dictation hides its text.

   This module holds what each mode is, with no page in it, so the
   engine, the gates and the scripts can import it. pages/puzzle-run.js
   runs a mode on the practice page.

   A mode's runs are practice in the test rules' sense (engine/
   test-rules.js): saved, counted toward stats, XP and the streak like a
   poem or an idiom, and kept as their own mode in history. Each mode
   keeps a personal best of its own (profile.puzzleBests, by bestKey),
   set by a run typed to its end with no answer shown.

   `hides`   the text is hidden and a prompt is shown instead.
   `assists` capitals do not count and punctuation is passed over
             (the engine's two assists), so the run is "assisted".
   `literary` the text is a book's, shown as a quote's is.
   `srPrompt` the text is shown but one part of it is hidden (a blank):
             the prompt is for a screen reader only, and the text is
             kept from it.
   `one`     the prompt shows one item at a time, the one the cursor
             is in (mental math's problem).
   `noun`    one of them, in a sentence; `nouns` several.
   `pd`      a public-domain text kept in a few files by id (Correspondence
             and Myths, release 262; puzzles/pd-texts.js): the run sets
             the text's title over it and its writer under it, as a poem
             does, and a run typed to its end marks it typed on its list. */

export const KINDS = {
  proverb: {
    id: "proverb", name: "Proverbs", noun: "proverb", nouns: "proverbs", label: "A proverb",
    blurb: "type an old proverb, then see where Preston files it.",
    hides: false, assists: false, literary: true, data: "/data/proverbs.json",
  },
  riddle: {
    id: "riddle", name: "Riddles", noun: "riddle", nouns: "riddles", label: "A riddle",
    blurb: "read a riddle, type its answer, then see it as the book prints it.",
    hides: true, assists: true, literary: false, data: "/data/riddles.json",
    promptLabel: "Riddle", startLine: "Type the answer. Capitals and punctuation do not count.",
  },
  numbers: {
    id: "numbers", name: "Numbers and dates", noun: "set of numbers", nouns: "numbers and dates", label: "Numbers and dates",
    blurb: "see numbers, years, and dates in figures, and type them in words.",
    hides: true, assists: false, literary: false, keep: ["numbers"],
    promptLabel: "Write each in words", startLine: "Type each in words, with one space between them.",
  },
  morse: {
    id: "morse", name: "Morse code", noun: "set of Morse", nouns: "Morse code", label: "Morse code",
    blurb: "read or hear words in Morse code, and type their letters.",
    hides: true, assists: true, literary: false, keep: ["morse", "speed", "how"],
    promptLabel: "Morse code", startLine: "Type the letters of each word, with one space between words.",
  },
  blank: {
    id: "blank", name: "Fill in the blank", noun: "sentence", nouns: "blanks", label: "Fill in the blank",
    blurb: "type a sentence from a quote, with the word that is missing.",
    hides: false, srPrompt: true, assists: false, literary: true, data: "/data/blanks.json",
    promptLabel: "Fill in the blank",
  },
  /* One problem at a time (`one`): the prompt shows the problem the
     cursor is in, and the next once its answer and space are typed. */
  math: {
    id: "math", name: "Mental math", noun: "set of problems", nouns: "mental math", label: "Mental math",
    blurb: "see a problem, such as 17 × 6, type its answer, and the next one follows.",
    hides: true, assists: false, literary: false, one: true, keep: ["ops", "size", "neg", "len"],
    promptLabel: "Problem", startLine: "Type each answer in figures, then a space.",
    showLabel: "Show the answer",
  },
  /* Figures for the number pad (release 217; puzzles/numpad.js), one a
     line, each ended with Enter. `enter`: Enter types the break between
     lines, and a space there is a wrong key. The text is shown, in
     columns, and keeps the three-line window (`window`), since a timed
     run draws hundreds of lines. `badges: false`: no achievements of
     its own yet, though Every mode on More modes counts it. */
  numpad: {
    id: "numpad", name: "Number pad", noun: "run", nouns: "number pad figures", label: "Number pad",
    blurb: "type figures as data-entry tests set them, each ended with Enter.",
    hides: false, assists: false, literary: false, enter: true, window: true, badges: false, keep: ["figures", "len"],
    startLine: "Type each figure, then Enter or Space.",
  },
  /* Famous letters in the public domain, each whole (release 262;
     plans/modes.md, item 3), and Bulfinch's tellings of the myths
     (item 6). Named Correspondence so it is not taken for Letter
     practice. No achievements of their own yet (`badges: false`). */
  correspondence: {
    id: "correspondence", name: "Correspondence", noun: "letter", nouns: "letters", label: "A letter",
    blurb: "type a famous letter, whole, as its edition prints it.",
    hides: false, assists: false, literary: true, pd: true, badges: false,
  },
  myth: {
    id: "myth", name: "Myths", noun: "myth", nouns: "myths", label: "A myth",
    blurb: "type a myth as Thomas Bulfinch told it: Greek and Roman, Norse, or Arthurian.",
    hides: false, assists: false, literary: true, pd: true, badges: false,
  },
  /* Recipes (release 263; scripts/import-recipes.mjs): a recipe from
     Fannie Merritt Farmer's cookbook, its title, its ingredients one to
     a line, and its method, typed as the book prints them: practice for
     figures, fractions and measures. `chapter` in the address draws from
     one of the book's chapters (the list at /recipes/). The recipes are
     in one file for each chapter, so a test fetches only its own. */
  recipe: {
    id: "recipe", name: "Recipes", noun: "recipe", nouns: "recipes", label: "A recipe",
    blurb: "type a recipe from an old cookbook, with its fractions and measures.",
    hides: false, assists: false, literary: true, badges: false, keep: ["chapter"],
    data: "/data/recipes/index.json", dir: "/data/recipes/",
  },
};

export const PUZZLE_MODES = new Set(Object.keys(KINDS));
export const isPuzzleMode = (m) => PUZZLE_MODES.has(m);
export const kindOf = (m) => KINDS[m] || null;

/* An id in an address: letters, digits and hyphens. */
export const PUZZLE_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/* The key a run's best is kept under: the mode, the choice made on
   /modes/ where a mode has one, and the run's rules in one word
   (engine/test-rules.js, ruleWord), as a test's setup keeps them. */
export function bestKey(kind, choice, rule) {
  return [kind, choice || "", rule || "standard"].filter(Boolean).join(":");
}

/* One of a list at random, not the one just typed when there is another. */
export function pickOne(list, lastId, rand = Math.random) {
  if (!Array.isArray(list) || !list.length) return null;
  const pool = list.length > 1 && lastId ? list.filter((x) => x && x.id !== lastId) : list;
  return pool[Math.floor(rand() * pool.length)] || null;
}

/* A proverb as it is typed, and what the card says after it. */
export function proverbRound(item, source) {
  if (!item || typeof item.text !== "string") return null;
  const who = source && source.by ? source.by.split(" ").pop() : "The book";
  const g = item.gloss && item.gloss.word && item.gloss.means ? item.gloss : null;
  return {
    id: item.id,
    text: item.text,
    /* Preston gives no meanings: the word he files it under, and the
       old words he explains, are all the book says about it. */
    reveal: [
      item.subject ? `${who} files it under ${item.subject.toLowerCase()}.` : "",
      g ? `${who} explains one old word in it: ${g.word}, meaning ${g.means}.` : "",
    ].filter(Boolean),
    source,
  };
}

/* A recipe as it is typed: its title, each ingredient, and each
   paragraph of its method, a block each, the ingredients drawn close
   together as a list (`joins`, the renderer's verse lines: a joined
   block sits close to the block after it, so every ingredient but the
   last is joined, and a blank line parts the list from the method).
   Its chapter line is kept with the round; the results card no longer
   shows it (release 457). */
export function recipeRound(item, chapter, source) {
  if (!item || typeof item.title !== "string" || !Array.isArray(item.ingredients) || !Array.isArray(item.method)) return null;
  const text = [item.title, ...item.ingredients, ...item.method];
  const joins = text.map((_, i) => i >= 1 && i < item.ingredients.length);
  Object.defineProperty(text, "joins", { value: joins, enumerable: false });
  return {
    id: item.id,
    title: item.title,
    text,
    reveal: chapter ? [`From chapter ${chapter.roman}, ${chapter.title}.`] : [],
    source,
  };
}

/* The chapter a recipe's id names ("31-quick-cake" is in chapter 31). */
export const recipeChapter = (id) => { const m = /^(\d{1,2})-/.exec(String(id || "")); return m ? Number(m[1]) : 0; };

/* A riddle: the riddle is shown, its answer typed (the book's answer in
   lower case, without its article; scripts/import-riddles.mjs), and the
   round keeps the answer as the book prints it; the results card no
   longer shows it (release 457). */
export function riddleRound(item, source) {
  if (!item || typeof item.typed !== "string" || typeof item.text !== "string") return null;
  return {
    id: item.id,
    text: item.typed,
    promptText: item.text,
    verse: item.text,
    reveal: [`The answer: ${item.answer}`],
    source,
  };
}

/* A letter or a myth as it is typed (release 262): its paragraphs, its
   title, and what the card says after it. `source` is its edition, as
   meta.json lists it. `meta` is what the practice page shows over and
   under the text, as it shows a poem's. */
export function pdRound(kind, id, r, source) {
  if (!r || !Array.isArray(r.paras) || !r.paras.length) return null;
  const letter = kind === "correspondence";
  const src = source || {};
  return {
    id,
    text: r.paras.length > 1 ? r.paras.slice() : r.paras[0],
    title: letter ? "Correspondence" : "Myths",
    reveal: letter
      ? [`${r.writer} to ${r.recipient}, ${r.dateText}.`]
      : [`${r.title}, from ${r.chapter}.`],
    source: { title: src.title || "", by: letter ? "" : src.by || "", printed: [letter ? src.credit : "", src.printed].filter(Boolean).join(", "), rights: src.rights || "", host: src.host || "", url: src.url || "" },
    meta: {
      kind, sourceId: id,
      title: letter ? `To ${r.recipient}` : r.title,
      author: letter ? r.writer : "Thomas Bulfinch",
      year: letter ? r.dateText : null,
      source: src.title || "",
      /* A myth whose text changed under its id (release 392): a typed
         mark records which text was typed (engine/stale-marks.js). */
      ...(r.changed ? { changed: r.changed } : {}),
    },
  };
}
