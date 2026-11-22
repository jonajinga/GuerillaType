/* On this day (release 99, board post 6; plans/sharing-friends-duels.md,
   release 99): the library's speeches by the day of the year they were
   given, for the Today page's row. Only a speech with a full date, as
   "June 4, 2009", is on it; one with a year alone is not. Each carries
   what to type, as the day's speech does (dailyPicks.js speechPick): the
   whole speech where it fits, else one paragraph of it.

   [{ md: "06-04", year: 2009, date: "June 4, 2009", slug, title, author,
      whole, ch, p?, words, chars }], by day of the year, then year.
   /data/on-this-day.json (src/on-this-day-data.njk); assets/js/today.js
   picks by the reader's own date. Authors' birth and death dates, for
   the days with no speech near, are src/_data/authorDays.js, a draft
   the owner reviews (notes/authors-dates.md). */
import speeches from "./speeches.js";
import dailyPicks from "./dailyPicks.js";
const speechPick = (s) => dailyPicks.speechPick(s);

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DATE_RE = /^([A-Z][a-z]+) (\d{1,2}), (\d{3,4})$/;
const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function dayOf(dateText) {
  const m = DATE_RE.exec(String(dateText || ""));
  if (!m) return null;
  const month = MONTHS.indexOf(m[1]);
  const day = Number(m[2]);
  if (month < 0 || day < 1 || day > DAYS_IN[month]) return null;
  return { md: `${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`, year: Number(m[3]) };
}

function load() {
  const out = [];
  for (const s of speeches) {
    const d = dayOf(s.dateText);
    if (!d) continue;
    const at = speechPick(s);
    if (!at) continue;
    out.push({ md: d.md, year: d.year, date: s.dateText, slug: s.slug, title: s.title, author: s.author, whole: at.whole, ch: at.ch, ...(at.whole ? {} : { p: at.p }), words: at.words, chars: at.chars });
  }
  out.sort((a, b) => (a.md < b.md ? -1 : a.md > b.md ? 1 : a.year - b.year));
  /* One export for Eleventy; the date reader rides along for the gate. */
  return Object.defineProperty(out, "dayOf", { value: dayOf });
}

export default load();
