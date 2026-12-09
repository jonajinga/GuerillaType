/* The month's goal, the year's ladders and the text of the year as they
   stand on the day of the build (engine/periodic.js), so the challenges
   page has their words, and their room, before its script brings them
   up to the visitor's own date and progress (pages/challenges-boot.js).
   A default export only (see src/_data/quotes.js). */
import { yearPassage, yearPins } from "../../scripts/lib/year-texts.mjs";
import { monthKey, yearKey, monthlyGoal, goalText, doneText, doneShort, YEARLY_LADDERS, endsText, monthEnd, yearEnd } from "../assets/js/engine/periodic.js";

const now = new Date();
const year = yearKey(now);
/* Each year's passage: a quote, or from 2027 a passage of a book
   (scripts/lib/year-texts.mjs, release 275). */
const pins = yearPins();
const passages = Object.fromEntries(Object.entries(pins).map(([y, pin]) => [y, yearPassage(pin)]).filter(([, p]) => p));
const q = passages[year] || null;
/* /data/year-texts.json (src/year-texts-data.njk): each year's passage. */
const OPEN = 6;
const textsFile = Object.fromEntries(Object.entries(passages).map(([y, x]) => {
  const words = x.text.trim().split(/\s+/);
  return [y, { id: x.id, author: x.author || "", source: x.source || "", part: x.part, chars: x.paragraphs.join(" ").length, opening: words.slice(0, OPEN).join(" ") + (words.length > OPEN ? "..." : "") }];
}));
const goal = monthlyGoal(monthKey(now));

export default {
  year,
  month: { text: goalText(goal), done: doneText(goal.kind, 0, goal.amount), short: doneShort(goal.kind, 0, goal.amount), ends: endsText(monthEnd(now), now) },
  yearEnds: endsText(yearEnd(now), now),
  /* The tiers of each ladder, for the guide. */
  tiers: Object.fromEntries(YEARLY_LADDERS.map((l) => [l.kind, l.tiers])),
  ladders: YEARLY_LADDERS.map((l) => ({ kind: l.kind, done: doneText(l.kind, 0, l.tiers[0]), short: doneShort(l.kind, 0, l.tiers[0]), tiers: l.tiers.length })),
  textsJson: JSON.stringify(textsFile),
  text: q ? { id: q.id, author: q.author || "", source: q.source || "", part: q.part } : null,
};
