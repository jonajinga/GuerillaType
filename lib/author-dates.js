/* The authors' dates for On this day, read from src/data/author-dates.json
   (src/_data/dailyPicks.js reads them: an author's text takes its slot of
   the day's set on the day the author was born or died). Kept here because
   Eleventy takes a data file's named exports as its data. */
import fs from "node:fs";
import path from "node:path";

export const FLAG = "GT_AUTHOR_DATES";

export function readAuthorDates(all = process.env[FLAG] === "1") {
  let rows = [];
  try { rows = JSON.parse(fs.readFileSync(path.resolve("src/data/author-dates.json"), "utf8")); } catch {}
  return (Array.isArray(rows) ? rows : [])
    .filter((r) => r && (all || !r.review))
    .map(({ md, year, ev, author, title, href }) => ({ md, year, ev, author, title, href }))
    .sort((a, b) => (a.md < b.md ? -1 : a.md > b.md ? 1 : a.year - b.year));
}
