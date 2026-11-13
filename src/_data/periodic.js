/* The month's goal, the year's ladders and the text of the year as they
   stand on the day of the build (engine/periodic.js), so the challenges
   page has their words, and their room, before its script brings them
   up to the visitor's own date and progress (pages/challenges-boot.js).
   A default export only (see src/_data/quotes.js). */
import fs from "node:fs";
import { monthKey, yearKey, monthlyGoal, goalText, doneText, YEARLY_LADDERS, endsText, monthEnd, yearEnd } from "../assets/js/engine/periodic.js";

const now = new Date();
const year = yearKey(now);
const texts = JSON.parse(fs.readFileSync("src/_data/yearTexts.json", "utf8"));
const quotes = JSON.parse(fs.readFileSync("src/data/quotes.json", "utf8"));
const list = Array.isArray(quotes) ? quotes : quotes.quotes || [];
const byId = new Map(list.map((x) => [x.id, x]));
const q = byId.get(texts[year]) || null;
/* /data/year-texts.json (src/year-texts-data.njk): each year's passage. */
const OPEN = 6;
const textsFile = Object.fromEntries(Object.entries(texts).filter(([, id]) => byId.has(id)).map(([y, id]) => {
  const x = byId.get(id);
  const words = x.text.trim().split(/\s+/);
  return [y, { id, author: x.author || "", source: x.source || "", part: x.sourceKind === "part", chars: x.text.length, opening: words.slice(0, OPEN).join(" ") + (words.length > OPEN ? "..." : "") }];
}));
const goal = monthlyGoal(monthKey(now));

export default {
  year,
  month: { text: goalText(goal), done: doneText(goal.kind, 0, goal.amount), ends: endsText(monthEnd(now), now) },
  yearEnds: endsText(yearEnd(now), now),
  /* The tiers of each ladder, for the guide. */
  tiers: Object.fromEntries(YEARLY_LADDERS.map((l) => [l.kind, l.tiers])),
  ladders: YEARLY_LADDERS.map((l) => ({ kind: l.kind, done: doneText(l.kind, 0, l.tiers[0]), tiers: l.tiers.length })),
  textsJson: JSON.stringify(textsFile),
  text: q ? { id: q.id, author: q.author || "", source: q.source || "", part: q.sourceKind === "part" } : null,
};
