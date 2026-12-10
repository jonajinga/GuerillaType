/* The campaign's dates (plans/support.md, "One campaign a year"), one
   source for the build (src/_data/support.js), the browser
   (assets/support/support.js) and the account service (workers/api, the
   Field Post's letter). Pure: dates are "YYYY-MM-DD" strings in the
   reader's own calendar, so everyone's campaign opens on their own
   Giving Tuesday and closes at the end of their own December 31.

   One campaign a year, the same for everyone: from Giving Tuesday (the
   Tuesday after the fourth Thursday of November) to December 31. The
   owner's desk may open it early or keep it open ("open"), close it
   ("closed"), or leave it to the dates ("auto", the default). The desk
   can never move it into another year: a campaign is the year's own. */

/* The first campaign: Giving Tuesday 2027 (the owner, December 10, 2026:
   "Everything next December"). Nothing about giving shows before it. */
export const FIRST_CAMPAIGN = "2027-11-30";

export function givingTuesday(year) {
  const first = new Date(Date.UTC(year, 10, 1)).getUTCDay();         // 0 Sunday
  const thursday = 1 + ((4 - first + 7) % 7) + 21;                   // the fourth
  return new Date(Date.UTC(year, 10, thursday + 5)).toISOString().slice(0, 10);
}

/* The day as "YYYY-MM-DD" in this machine's own calendar. */
export function localDay(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/* The campaign on `day`: { open, year, late }. `late` is December 28 to
   31, when the appeal may show a second time. `desk` is the owner's
   setting: "auto", "open" or "closed". */
export function campaignOn(day, desk = "auto") {
  const year = Number(String(day).slice(0, 4));
  const byDates = day >= givingTuesday(year) && day <= `${year}-12-31`;
  const open = desk === "closed" ? false : desk === "open" ? true : byDates;
  return { open, year, late: open && day >= `${year}-12-28` };
}
