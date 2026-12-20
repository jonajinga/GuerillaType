/* The public-domain year, in one place (plans/rating-and-competition.md,
   P0; the owner, December 20, 2026).

   A work published in the United States enters the public domain on
   January 1 of the 96th year after it was published: on January 1,
   2027, the works of 1931. Every text in the library, the quotes, the
   songs, the poems and the rest was published in PD_LAST_YEAR or
   earlier, and every sentence that says so takes its year from here:
   the pages through src/_data/publicDomain.js, the browser and the
   scripts by importing this module.

   On January 1 of each year, one line moves: PD_LAST_YEAR goes up by
   one. check-pd-year refuses a year ahead of the date, and finds a
   cut-off year written by hand anywhere else. What's new keeps the
   years it was written with, since it is history. */

export const PD_LAST_YEAR = 1930;

/* The first year not yet free: "published before 1931". */
export const PD_BEFORE = PD_LAST_YEAR + 1;

/* The latest year whose works are free on a given day (UTC). */
export function pdLastYearFor(date = new Date()) {
  return date.getUTCFullYear() - 96;
}

/* Fills {pd.lastYear} and {pd.before} in words kept as plain data,
   such as src/_data/pageMeta.json, which no template reads. */
export function pdFill(text) {
  return String(text).replaceAll("{pd.lastYear}", String(PD_LAST_YEAR)).replaceAll("{pd.before}", String(PD_BEFORE));
}
