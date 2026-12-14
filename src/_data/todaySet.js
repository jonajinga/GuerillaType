/* The table of the day's set, for the templates (the Today page, the
   guide): assets/js/today/set.js says what it is. A DEFAULT EXPORT ONLY
   (see quotes.js). */
import { SLOTS, KINDS, DEALT, SET_SIZE, SET_SENTENCE, EPOCH, THEME_MIN, dayNumber } from "../assets/js/today/set.js";
import dailyPicks from "./dailyPicks.js";

/* The quote of each themed day near the day of the build (T6): the
   day's number to the file its quote is in and the quote's id, for the
   practice page, where "Today's quote" must be the Today page's quote
   on an author's day too (engine/quotes.js, quoteOfDay; the first
   paint's hand copies in early-data.njk and typing-shell.njk). From two
   days back to 120 days on, so the page carries a few entries, not the
   whole table; the site is built far more often than that. */
function nearThemeQuotes(now = new Date()) {
  const today = dayNumber(`${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}-${String(now.getUTCDate()).padStart(2, "0")}`);
  return Object.fromEntries(Object.entries(dailyPicks.themeQuotes).filter(([day]) => Number(day) >= today - 2 && Number(day) <= today + 120));
}

export default {
  slots: SLOTS,
  kinds: KINDS,
  size: SET_SIZE,
  sentence: SET_SENTENCE,
  epoch: EPOCH,
  /* The kinds of the Library a day's picks are drawn from: every kind
     of a dealt slot, counted from the table. */
  libraryKinds: new Set(DEALT.flatMap((s) => s.kinds)).size,
  themeQuotes: nearThemeQuotes(),
  /* How many picks make an author's day. */
  themeMin: THEME_MIN,
};
