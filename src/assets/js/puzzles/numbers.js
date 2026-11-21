/* Numbers and dates written out (release 116): the house rule, written
   for this site. It is told in the guide (partials/guide/more-modes.md,
   Numbers and dates), and scripts/check-numbers.mjs holds it to examples.

   Counts, as American English says them:
     - no "and": 1,947 is "one thousand nine hundred forty-seven";
     - a hyphen joins tens and ones, from twenty-one to ninety-nine;
     - thousands and millions are named in turn: 2,300,015 is "two
       million three hundred thousand fifteen";
     - a count is shown with commas between thousands (1,947).
   Years, shown without a comma (1912), are said in pairs:
     - 1912 is "nineteen twelve", 1905 "nineteen oh five", 1900
       "nineteen hundred";
     - 2000 to 2009 are "two thousand", "two thousand one" and so on;
       2010 on are pairs again, "twenty ten", "twenty twenty-six".
   Dates, shown as "March 3, 1912", keep the month's name and its
   capital, say the day as an ordinal and the year as a year, with the
   comma: "March third, nineteen twelve".

   Pure functions, with a seeded random draw, so a round can be opened
   again by its seed and the gates can run them in Node. */

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const SCALES = [[1e9, "billion"], [1e6, "million"], [1e3, "thousand"]];
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ORD = { one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth", twelve: "twelfth" };

function under100(n) {
  if (n < 20) return ONES[n];
  return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "");
}
function under1000(n) {
  const h = Math.floor(n / 100), r = n % 100;
  return [h ? `${ONES[h]} hundred` : "", r ? under100(r) : ""].filter(Boolean).join(" ");
}

/* A whole number from 0 to 999,999,999,999 in words. */
export function cardinal(n) {
  n = Math.floor(Number(n));
  if (!Number.isFinite(n) || n < 0 || n >= 1e12) throw new RangeError(`cardinal: ${n}`);
  if (n === 0) return "zero";
  const out = [];
  let rest = n;
  for (const [size, name] of SCALES) {
    if (rest >= size) { out.push(`${under1000(Math.floor(rest / size))} ${name}`); rest %= size; }
  }
  if (rest) out.push(under1000(rest));
  return out.join(" ");
}

/* "third", "twenty-first", "thirtieth". */
export function ordinal(n) {
  const w = cardinal(n);
  const m = /^(.*?)([a-z]+)$/.exec(w);
  const last = m[2];
  let o;
  if (ORD[last]) o = ORD[last];
  else if (last.endsWith("y")) o = `${last.slice(0, -1)}ieth`;
  else o = `${last}th`;
  return m[1] + o;
}

/* A year as it is said: "nineteen twelve", "nineteen oh five". */
export function yearWords(y) {
  y = Math.floor(Number(y));
  if (!(y >= 1000 && y <= 9999)) return cardinal(y);
  if (y >= 2000 && y <= 2009) return cardinal(y);
  const hi = Math.floor(y / 100), lo = y % 100;
  if (lo === 0) return `${under100(hi)} hundred`;
  return `${under100(hi)} ${lo < 10 ? `oh ${ONES[lo]}` : under100(lo)}`;
}

/* 1947 as "1,947". */
export const withCommas = (n) => String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
export const daysIn = (m, y) => (m === 1 && !leap(y) ? 28 : DAYS[m]);

export function dateShown(m, d, y) { return `${MONTHS[m]} ${d}, ${y}`; }
export function dateWords(m, d, y) { return `${MONTHS[m]} ${ordinal(d)}, ${yearWords(y)}`; }

/* A small seeded draw (mulberry32), so a seed gives the same round. */
export function seeded(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const NUMBER_CHOICES = ["counts", "years", "dates", "mixed"];
export const ITEMS = 5;

/* A count: mostly under ten thousand, now and then larger. */
function drawCount(r) {
  const band = r();
  if (band < 0.3) return Math.floor(r() * 100);
  if (band < 0.6) return 100 + Math.floor(r() * 900);
  if (band < 0.9) return 1000 + Math.floor(r() * 99000);
  return 100000 + Math.floor(r() * 9900000);
}
const drawYear = (r) => 1100 + Math.floor(r() * 940);

/* One item: { shown, words, said }, said being how a screen reader
   should read what is shown. */
export function drawItem(kind, r) {
  if (kind === "years") {
    const y = drawYear(r);
    return { shown: String(y), words: yearWords(y), said: `the year ${y}` };
  }
  if (kind === "dates") {
    const y = drawYear(r), m = Math.floor(r() * 12), d = 1 + Math.floor(r() * daysIn(m, y));
    return { shown: dateShown(m, d, y), words: dateWords(m, d, y), said: dateShown(m, d, y) };
  }
  const n = drawCount(r);
  return { shown: withCommas(n), words: cardinal(n), said: withCommas(n) };
}

/* A round: ITEMS items of the kind ("mixed" draws each kind in turn),
   the text typed (their words, one space between), and each item's
   place in it. */
export function numbersRound(choice, seed) {
  const kind = NUMBER_CHOICES.includes(choice) ? choice : "mixed";
  const r = seeded(seed);
  const items = [];
  let at = 0;
  const parts = [];
  for (let i = 0; i < ITEMS; i++) {
    const k = kind === "mixed" ? ["counts", "years", "dates"][Math.floor(r() * 3)] : kind;
    const it = drawItem(k, r);
    const start = at;
    const end = start + Array.from(it.words).length;
    items.push({ ...it, start, end: end + (i < ITEMS - 1 ? 1 : 0) });
    parts.push(it.words);
    at = end + 1;
  }
  return { id: String(seed >>> 0), choice: kind, text: parts.join(" "), items };
}
