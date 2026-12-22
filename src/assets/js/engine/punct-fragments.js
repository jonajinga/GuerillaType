/* Punctuation Storm -- the fragment pool and the scoring rule.

   Lives here rather than inside pages/storm-boot.js (where boss-boot
   keeps FALLBACK_WORDS) for one reason: storm-boot.js queries the DOM
   at module scope, so importing it anywhere but the game page throws.
   The pool and the score formula are the two things a check script most
   needs to read directly, so they sit in a module with no DOM contact.

   SITE RULE, load-bearing here: typeable content is ASCII only. There
   is no smart punctuation anywhere in this file -- no em-dash, no curly
   quote, no ellipsis character. See the asciify() note in
   engine/import-parsers.js. A fragment a user cannot type without
   hunting option-key combinations is not a typing target, it is a
   trick. isTypeable() below is the machine-checkable form of that rule
   and scripts/check-punctuation-storm.mjs runs it over the whole pool. */

/* Every fragment is punctuation-heavy on purpose: the whole point of
   the game is the characters most typists are weakest on. Grouped by
   the shape of the punctuation so the pool is easy to extend without
   accidentally producing forty variations of the same thing. */

// Quoted speech -- straight quotes and the apostrophe.
const QUOTED = [
  '"Don\'t!"',
  '"Why?"',
  '"No," I said.',
  '"Stop!" -- Ann',
  '"Wait," he said',
  '"It\'s fine."',
  '"Who? Me?"',
  '"Yes; and no."',
];

// Parentheses and citation shorthand.
const PARENS = [
  '("wait,")',
  '(cf. p. 9)',
  '(see n. 4);',
  '(a, b, c)',
  '(1999--2001)',
  '(ibid., 12)',
  '(sic!)',
  '(e.g. this)',
];

// Square brackets -- editorial marks and indexing.
const BRACKETS = [
  '[see p. 12];',
  '[sic]',
  '[...]',
  '[ed. note]',
  'arr[i] += 2;',
  'a[0], a[1]',
  '[Ch. 3, s. 2]',
];

// Code punctuation -- braces, operators, paths.
const CODE = [
  'x = {a: 1};',
  'if (x != y)',
  'foo(bar, baz);',
  'a && b || c',
  'n /= 2;',
  'x <= y ? 1 : 0',
  '#include <t.h>',
  '~/.bashrc',
  's = "ok";',
  'p->next = 0;',
  'i++; j--;',
  '{ "k": [1] }',
];

// Ordinary prose that is mostly punctuation.
const PROSE = [
  "it's --",
  'well, then...',
  'no; not yet.',
  'wait -- what?',
  'Mr. & Mrs. J',
  'yes/no?',
  '50% off!',
  're: your note',
  'A.M. / P.M.',
  '$0.99 + tax',
  '#1 (again!)',
  'a -> b -> c',
  'e-mail: a@b.c',
  'one, two, ...',
  'half-past 2:15',
];

// Figures, for the Numbers mode: sums, times, prices, fractions, dates.
const NUMBERS = [
  '7 + 8 = 15',
  '12 x 4 = 48',
  '90 / 6 = 15',
  '100 - 37 = 63',
  '(6 + 3) x 2',
  '8:45',
  '10:30 a.m.',
  '6:15 p.m.',
  '23:59:59',
  '7:00-9:30',
  '$4.99',
  '$1,250.00',
  '2 for $5',
  '$19.95 each',
  '25% off',
  '1/2',
  '3/4 cup',
  '2 1/3',
  '5/8 + 1/8',
  '0.625',
  '3.14159',
  '7/4/1976',
  '12/31',
  'May 8, 1945',
  'No. 10',
  '#42',
  '555-0142',
  '98.6 F',
  '-40',
  '1,000,000',
];

export const FRAGMENT_GROUPS = { QUOTED, PARENS, BRACKETS, CODE, PROSE };

export const FRAGMENTS = [...QUOTED, ...PARENS, ...BRACKETS, ...CODE, ...PROSE];

/* Printable ASCII only, and at least one character that is neither a
   letter, a digit nor a space -- otherwise it is a word, not a
   punctuation fragment, and it does not belong in this game. */
export function isTypeable(frag) {
  const s = String(frag);
  return /^[\x20-\x7E]+$/.test(s) && punctuationCount(s) > 0;
}

export function punctuationCount(frag) {
  return (String(frag).match(/[^A-Za-z0-9 ]/g) || []).length;
}

/* THE SCORING RULE, stated once and shown on the page:
     base   = 10 points per punctuation character + 1 per character
     combo  = +10% per fragment already cleared in this streak
   The first clear of a streak therefore scores exactly its base, which
   is what makes the rule checkable against a hand-computed number. */
export function baseScore(frag) {
  return 10 * punctuationCount(frag) + String(frag).length;
}

export function scoreFor(frag, streakAfterClear) {
  const n = Math.max(1, streakAfterClear | 0);
  return Math.round(baseScore(frag) * (1 + 0.1 * (n - 1)));
}

/* The fragment sets of the three modes (notes/games-review.md). Code
   is the code group and the bracket fragments that are code; Prose is
   everything else. */
const isCodeLike = (f) => CODE.includes(f) || /\w\[|\+=|->|[{}]/.test(f);
export const MODE_POOLS = {
  mixed: FRAGMENTS,
  prose: FRAGMENTS.filter((f) => !isCodeLike(f)),
  code: FRAGMENTS.filter(isCodeLike),
  numbers: NUMBERS,
};

/* Pick a fragment, avoiding whatever is already on screen and any
   fragment that starts another on screen or is started by one, so the
   player never has two targets the same keys could clear. */
export function pickFragment(excluded = [], pool = FRAGMENTS, rand = Math.random) {
  const taken = [...excluded];
  const clash = (f) => taken.some((t) => t === f || t.startsWith(f) || f.startsWith(t));
  const free = pool.filter((f) => !clash(f));
  if (!free.length) return null;
  return free[Math.floor(rand() * free.length)];
}
