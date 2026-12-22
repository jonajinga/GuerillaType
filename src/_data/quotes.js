/* The quotes (notes/quotes.md; the owner's decisions of 8 November
   2026): one list at /quotes/, and no page of its own for any quote. A
   quote opens in the reader (/read/?quote=<id>) and on the practice page
   (/practice/?mode=quote&quote=id&qid=<id>), by its id.

   Two files hold them, both served as they are:
     src/data/quotes.json          what is typed and shown: { id, text,
                                   author, year?, source? (the work's
                                   title), sourceKind? ("part": a poem,
                                   an essay or a speech, set in quotation
                                   marks) }, in the list's order
     src/data/quote-sources.json   where each was found and why it may be
                                   here: { <id>: { from, where?, link?,
                                   print?, pd, found? } }
   This joins them for the list page, the sitemap and the search's list.

   A DEFAULT EXPORT ONLY. A named export alongside it turns the template
   variable into the module namespace object, and a loop over it then
   sees nothing, with no error. */

import fs from "node:fs";
import path from "node:path";
import { PD_LAST_YEAR } from "../assets/js/engine/public-domain.js";

function read(file, fallback) {
  try { return JSON.parse(fs.readFileSync(path.resolve(file), "utf8")); } catch { return fallback; }
}

/* The years the list's era filter offers, and the one a year falls in.
   The last era ends at the public-domain year (src/assets/js/engine/
   public-domain.js); its keys, "1900-1930" and "after-1930", stay as
   they are, since a saved filter names them. */
function eraOf(year) {
  if (typeof year !== "number") return "";
  if (year < 1500) return "before-1500";
  if (year < 1700) return "1500-1699";
  if (year < 1800) return "1700s";
  if (year < 1850) return "1800-1849";
  if (year < 1900) return "1850-1899";
  if (year <= PD_LAST_YEAR) return "1900-1930";
  return "after-1930";
}

/* "Shakespeare" from "William Shakespeare", for the sort by author. */
const surname = (a) => {
  const w = String(a || "").replace(/\s*\(.*?\)\s*/g, " ").replace(/,? (Jr\.|Sr\.|the Younger|the Elder)$/, "").trim().split(/\s+/);
  return w.length ? w[w.length - 1] : "";
};

/* The first words of a passage, about OPENING characters, cut at a
   word, with an ellipsis. pages/quote-search.js and pages/quotes-boot.js
   show it; /data/quotes-passages.json has the rest for their searches. */
const PASSAGE_MIN = 400;
const OPENING = 180;
function openingOf(text) {
  const t = String(text).replace(/\s+/g, " ").trim();
  if (t.length <= OPENING) return t;
  const cut = t.slice(0, OPENING + 1).replace(/\s+\S*$/, "").replace(/[\s,;:\u2014-]+$/, "");
  return `${cut}\u2026`;
}

function load() {
  const list = read("src/data/quotes.json", []);
  const src = read("src/data/quote-sources.json", {});
  return (Array.isArray(list) ? list : [])
    .filter((q) => q && q.id && q.text)
    .map((q) => {
      const s = src[q.id] || {};
      /* The year to sort and filter by: the work's own, or for a work
         from before the common era, the one its record keeps. */
      const y = typeof q.year === "number" ? q.year : typeof s.y === "number" ? s.y : null;
      return {
        ...q,
        from: s.from || "",
        where: s.where || "",
        link: s.link || "",
        print: s.print || "",
        pd: s.pd || "",
        found: s.found || null,
        batch: s.batch || 0,
        y,
        era: eraOf(y),
        sortAuthor: `${surname(q.author)} ${q.author || ""}`,
        /* A passage (400 characters or more; engine/quotes.js, bucket)
           shows its opening in the list, so the list stays light; the
           reader and the test have it whole. */
        opening: q.text.length >= PASSAGE_MIN ? openingOf(q.text) : "",
      };
    });
}

export default load();
