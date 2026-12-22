/* How long a text takes to read and to type (the owner's request of 9
   November 2026). One module for the build (eleventy.config.js, the
   timeLine and typeTime filters) and the browser (util/time-fill.js),
   so the figure in a page's HTML and the one the browser writes over it
   come from the same rule. Nothing here reads a profile.

   Reading: READ_WPM real words a minute, an ordinary pace for silent
   reading of everyday prose. Typing: a typing speed in wpm, where a word
   is five characters, spaces included, as every speed on the site is
   counted. The HTML assumes DEFAULT_WPM, a speed true for nobody in
   particular, and says so ("at 40 wpm"); the browser puts the person's
   own recent speed in its place once they have one (time-fill.js).

   The words are rough on purpose: "about 3 hours", "about 25 minutes",
   "under a minute". A text's time is an estimate, and a figure to the
   minute would claim more than it knows. */

export const READ_WPM = 240;
export const DEFAULT_WPM = 40;

/* Minutes to read `words` words, and to type `chars` characters at `wpm`. */
export const readMinutes = (words) => (Math.max(0, Number(words) || 0)) / READ_WPM;
export const typeMinutes = (chars, wpm) => (Math.max(0, Number(chars) || 0) / 5) / (Number(wpm) > 0 ? Number(wpm) : DEFAULT_WPM);

const group = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/* A number of minutes as words: "under a minute", "about 1 minute",
   "about 25 minutes", "about 1.5 hours", "about 12 hours",
   "about 1,040 hours". Under 20 minutes to the minute, under an hour to
   five minutes, under ten hours to the half hour, then to the hour. */
export function durationText(minutes) {
  const m = Math.max(0, Number(minutes) || 0);
  if (m < 1) return "under a minute";
  if (m < 59.5) {
    const n = m < 20 ? Math.round(m) : Math.round(m / 5) * 5;
    if (n < 60) return `about ${n} minute${n === 1 ? "" : "s"}`;
  }
  if (m < 600) {
    const h = Math.max(1, Math.round(m / 30) / 2);
    return `about ${h} hour${h === 1 ? "" : "s"}`;
  }
  return `about ${group(Math.round(m / 60))} hours`;
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/* The words a text is made of, counted as a reader counts them: runs of
   letters and marks between spaces. For the build, from the text. */
export function countWords(text) {
  const s = String(text || "");
  let n = 0, inWord = false;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    const space = c === 32 || c === 10 || c === 9 || c === 13 || c === 160;
    if (space) inWord = false;
    else if (!inWord) { inWord = true; n++; }
  }
  return n;
}

/* The line a text's page shows, as plain text:
     "About 3 hours to read · about 12 hours to type at 40 wpm"
   `speed` is the speed as written ("40 wpm", "200 cpm"); `own` adds
   ", your recent speed" after it. `left`, when given, is the characters
   still to type from the kept place: "about 9 hours left to type". */
export function timeLine({ chars, words, speed, wpm, own, left }) {
  const read = durationText(readMinutes(words));
  const typeChars = left != null && left >= 0 ? left : chars;
  const type = durationText(typeMinutes(typeChars, wpm));
  const verb = left != null && left >= 0 ? "left to type" : "to type";
  return `${cap(read)} to read · ${type} ${verb} at ${speed}${own ? ", your recent speed" : ""}`;
}

/* One part of a text, for a line that already named the speed:
   "This page: about 2 minutes to read, about 6 minutes to type." */
export function scopedLine({ label, chars, words, wpm }) {
  return `${label}: ${durationText(readMinutes(words))} to read, ${durationText(typeMinutes(chars, wpm))} to type.`;
}

/* The cells of a text's time table (the book details): "About 3 hours"
   to read, "About 12 hours" to type at `wpm`, or "About 9 hours left"
   when `left` characters remain. */
export const readCell = (words) => cap(durationText(readMinutes(words)));
export function typeCell(chars, wpm, left) {
  if (left != null && left >= 0) return cap(durationText(typeMinutes(left, wpm))) + " left";
  return cap(durationText(typeMinutes(chars, wpm)));
}

/* A number of minutes, short, for a list row (the declutter, the owner's
   card rules of 9 December 2026): "under 1 min", "2 min", "25 min",
   "1.5 hr", "12 hr", "1,040 hr". The same rounding as durationText, so
   the short form and the words a screen reader hears always agree. */
export function shortDuration(minutes) {
  const m = Math.max(0, Number(minutes) || 0);
  if (m < 1) return "under 1 min";
  if (m < 59.5) {
    const n = m < 20 ? Math.round(m) : Math.round(m / 5) * 5;
    if (n < 60) return `${n} min`;
  }
  if (m < 600) return `${Math.max(1, Math.round(m / 30) / 2)} hr`;
  return `${group(Math.round(m / 60))} hr`;
}

/* A list row's time, short: "2 min", or "30 hr left". */
export function typeShort(chars, wpm, left) {
  if (left != null && left >= 0) return `${shortDuration(typeMinutes(left, wpm))} left`;
  return shortDuration(typeMinutes(chars, wpm));
}

/* A list row's time as a tooltip says it: "About 2 minutes to type at
   40 wpm". `speed` is the speed as written. */
export const typeTip = (chars, wpm, left, speed) => `${cap(typeTime(chars, wpm, left))} at ${speed}`;

/* A list row's piece: "about 49 hours to type", or "about 30 hours left". */
export function typeTime(chars, wpm, left) {
  if (left != null && left >= 0) return `${durationText(typeMinutes(left, wpm))} left`;
  return `${durationText(typeMinutes(chars, wpm))} to type`;
}

/* A list row's time as HTML, the same as partials/time.njk's type():
   the short form to see, the words for a screen reader, and the
   sentence with its speed in a tooltip (a tap opens it on a phone).
   util/time-fill.js rewrites all three at the person's speed. */
export function typeRowHtml(chars, wpm = DEFAULT_WPM, speed = `${DEFAULT_WPM} wpm`) {
  const n = Number(chars) || 0;
  return `<span class="time-est__row" data-time-wrap data-tip="${typeTip(n, wpm, null, speed)}" data-tip-touch data-tip-quiet>`
    + `<span class="time-est__short" aria-hidden="true">${typeShort(n, wpm)}</span>`
    + `<span class="visually-hidden time-est__type" data-time-type data-time-chars="${n}">${typeTime(n, wpm)}</span></span>`;
}
