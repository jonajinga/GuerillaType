/* The day's set (plans/todays-picks.md, section 2; the owner, December
   12, 2026): six picks, shortest first, the same for everyone on a
   date. Five come from the Library, each slot turning through its kinds
   by the day, and the sixth is the daily text. This table is the one
   place that says which kinds a slot holds: the data that deals the
   picks (src/_data/dailyPicks.js), the page (src/today.njk,
   assets/js/today.js), the guide and the gate all read it, so a count
   of kinds is computed, never written by hand.

   No DOM here: the build imports this file too. */

/* The first day of the deal. The picks of a day are counted from here,
   so nothing comes twice until its kind has been all used, and a year
   later brings a different set. It is before the day the calm gate
   opens every page at (scripts/lib/calm/measure.mjs), so that day has a
   set. */
export const EPOCH = "2026-11-01";

/* A kind of pick: the word on its row, what one of it is in a sentence
   ("a paragraph of a book"), its icon (the one its list has), and its list in the
   Library, which the row opens until the day's pick is known. */
export const KINDS = {
  proverb: { label: "Proverb", one: "a proverb", icon: "proverbs", list: "/proverbs/" },
  idiom: { label: "Idiom", one: "an idiom", icon: "idioms", list: "/idioms/" },
  riddle: { label: "Riddle", one: "a riddle", icon: "riddles", list: "/riddles/" },
  twister: { label: "Tongue twister", one: "a tongue twister", icon: "twisters", list: "/tongue-twisters/" },
  fact: { label: "Fact", one: "a fact", icon: "facts", list: "/facts/" },
  selftalk: { label: "Self-talk", one: "a line of self-talk", icon: "selftalk", list: "/self-talk/" },
  quote: { label: "Quote", one: "a quote", icon: "quotes", list: "/quotes/" },
  poem: { label: "Poem", one: "a poem", icon: "poetry", list: "/poetry/" },
  song: { label: "Song", one: "a song", icon: "songs", list: "/songs/" },
  rhyme: { label: "Rhyme", one: "a rhyme", icon: "rhymes", list: "/rhymes/" },
  book: { label: "Book", one: "a paragraph of a book", icon: "books", list: "/library/" },
  story: { label: "Story", one: "a paragraph of a story", icon: "stories", list: "/stories/" },
  myth: { label: "Myth", one: "a myth", icon: "myths", list: "/myths/" },
  parable: { label: "Fable or parable", one: "a fable or a parable", icon: "parables", list: "/parables/" },
  letter: { label: "Letter", one: "a letter", icon: "letter", list: "/letters/" },
  speech: { label: "Speech", one: "a speech", icon: "speeches", list: "/speeches/" },
  daily: { label: "Daily text", one: "the daily text", icon: "dailytext", list: "/practice/?mode=words&words=50&lang=en-1k&daily=1" },
};

/* The slots, in the order of the page. `cap` is the longest a pick may
   be, in words; `say` names the slot in a sentence ("The day's six
   picks: something short, a quote, ..."), and `the` names the day's
   pick of it ("the quote, the prose, and the speech"). */
export const SLOTS = [
  { id: "short", label: "Something short", say: "something short", the: "the short piece", kinds: ["proverb", "idiom", "riddle", "twister", "fact", "selftalk"], cap: 60 },
  { id: "passage", label: "Quote", say: "a quote", the: "the quote", kinds: ["quote"], cap: 400 },
  { id: "verse", label: "Verse", say: "verse", the: "the verse", kinds: ["poem", "song", "rhyme"], cap: 400 },
  { id: "prose", label: "Prose", say: "prose", the: "the prose", kinds: ["book", "story", "myth", "parable", "letter"], cap: 400 },
  { id: "speech", label: "Speech", say: "a speech", the: "the speech", kinds: ["speech"], cap: 400 },
  { id: "daily", label: "Daily text", say: "the daily text", the: "the daily text", kinds: ["daily"], cap: 50 },
];

/* The slots dealt from the Library: all but the daily text. */
export const DEALT = SLOTS.filter((s) => s.id !== "daily");
/* How many picks a day has, and how many kinds they are drawn from. */
export const SET_SIZE = SLOTS.length;
export const KIND_COUNT = new Set(SLOTS.flatMap((s) => s.kinds)).size;
/* "something short, a quote, verse, prose, a speech, and the daily text" */
export const SET_SENTENCE = `${SLOTS.slice(0, -1).map((s) => s.say).join(", ")}, and ${SLOTS[SLOTS.length - 1].say}`;

/* A themed day (T6): an author's day. On a date a speech was given, or
   an author was born or died, every slot that author can fill is
   theirs. It is a theme only where that is at least this many of the
   five slots dealt from the Library; fewer, and the day deals as any
   other. */
export const THEME_MIN = 3;
/* "the quote, the prose, and the speech", from slot ids in the page's
   order, with the serial comma. */
export function slotsPhrase(ids) {
  const names = SLOTS.filter((x) => ids.includes(x.id)).map((x) => x.the);
  return names.length <= 2 ? names.join(" and ") : `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}
/* The line of a themed day, short enough for one line at 390 px: "A day
   of Abraham Lincoln". Which picks are theirs is in its tooltip, and
   read to a screen reader: "The quote, the prose, and the speech are
   by Abraham Lincoln." */
export const themeLine = (who) => `A day of ${who}`;
export const themeTip = (who, ids) => { const p = slotsPhrase(ids); return `${p[0].toUpperCase()}${p.slice(1)} are by ${who}.`; };

/* A reason is one short line: at most this many characters, so it sits
   on one line at 390 px (check-today measures it). */
export const REASON_MAX = 28;

const pad = (n) => String(n).padStart(2, "0");
/* A date's day, "2026-12-12", by its own calendar fields: the reader's
   own day when the Date is the reader's clock. */
export const dayKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
/* A day's number: whole days since 1970, with no time zone in it. */
export const dayNumber = (key) => { const [y, m, d] = String(key).split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
/* Days since the first day of the deal; negative before it. */
export const dayIndex = (key) => dayNumber(key) - dayNumber(EPOCH);
/* The file that holds a day's month, and the day's place in it. */
export const monthFileOf = (key) => `/data/daily/${String(key).slice(0, 7)}.json`;
export const dayOfMonth = (key) => Number(String(key).slice(8, 10));
/* A real day written "2026-12-12", or null. */
export function parseDay(text) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(text || ""));
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getFullYear() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3]) ? d : null;
}
