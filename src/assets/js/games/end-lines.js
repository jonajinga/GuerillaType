/* The end card's line and strip (plans/games.md, section 5): one sentence
   of what to try next, worked out from the round, and a drawing of the
   speed through it. Pure, so the gate reads it in Node. */

const LONG = 8;
const times = (n) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
/* A mark too small to read in a sentence goes by its name. */
const NAMES = { " ": "Space", ",": "the comma", ".": "the period", "'": "the apostrophe", '"': "the quotation mark", "-": "the hyphen", "_": "the underscore", ":": "the colon", ";": "the semicolon", "`": "the backtick" };
const show = (ch) => NAMES[ch] || ch.toUpperCase();

/* round: { right, wrong, lost: [{ t, text }], missed: { key: times }, won }
   -> a sentence, or "" when the round has nothing to teach. */
export function tipFor({ right = 0, wrong = 0, lost = [], missed = {}, won = false }) {
  const keys = right + wrong;
  if (keys < 10) return "";
  const words = lost.filter((l) => l.text);
  const long = words.filter((l) => [...l.text].length >= LONG).length;
  if (words.length >= 2 && long >= 2 && long * 2 > words.length) return `${long} of the ${words.length} you lost had eight letters or more. Start the long ones first.`;
  if (keys >= 30 && wrong / keys > 0.1) return `${wrong} of your ${keys} keys were wrong. Type a little slower, and more of them count.`;
  const worst = Object.entries(missed).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
  if (worst && worst[1] >= 2) return `You missed ${show(worst[0])} ${times(worst[1])}. Look for it early next time.`;
  if (wrong === 0) return won ? "Not one wrong key. Try it faster." : "Not one wrong key. You have room to go faster.";
  return "";
}

/* The strip: right keys in each of `parts` equal parts of the round, as
   speeds, and where something was lost.
   -> { bars: [{ from, to, wpm }], marks: [0 to 1], top } */
export function strip({ rights = [], lost = [], ms = 0, parts = 24 }) {
  if (!(ms >= 5000) || rights.length < 10) return null;
  const n = Math.max(5, Math.min(parts, Math.floor(ms / 1000)));
  const each = ms / n;
  const count = new Array(n).fill(0);
  for (const t of rights) count[Math.min(n - 1, Math.max(0, Math.floor(t / each)))]++;
  const bars = count.map((c, i) => ({ from: i * each, to: (i + 1) * each, wpm: (c / 5) / (each / 60000) }));
  return { bars, marks: lost.map((l) => Math.max(0, Math.min(1, l.t / ms))), top: Math.max(...bars.map((b) => b.wpm)) };
}
