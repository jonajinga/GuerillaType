/* "Similar books" on a book's, a story's and a speech's page (the
   owner's request of 9 November 2026), worked out when the site is
   built from what the site already knows of each text, and nothing
   else: no reading history, no tracking.

   A book is scored against every other book:
     - the same author                                    +4
     - each Standard Ebooks subject tag they share
       (schema:genre, scripts/import-standard-ebooks.mjs),
       Fiction and Nonfiction left out as too broad       +2 each
     - the same genre on the library's list
       (scripts/lib/book-facts.mjs)                       +1.5
     - written in the same years                    up to +1
       (less the further apart, nothing at a century)
     - of a like length (one at most twice the other)     +0.5
   The highest scores win, at most two by the same author (so one
   prolific author does not fill the list); of two with the same score,
   the nearer in years and then in length comes first. A pick
   carries the one reason that counted most, which its row says.

   A story is scored the same way on its author, year and length; a
   speech on its speaker, kind, country, age and length.

   A rule is { prep(item) -> facts, score(fa, fb) -> points,
   why(fa, fb) -> words }: the facts are worked out once per item, so
   scoring every pair of 1,500 books stays well under a second. */

const BROAD = new Set(["Fiction", "Nonfiction"]);

function authorKey(a) {
  return String(a || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]+/g, " ").trim();
}
const yearOf = (y) => { const m = String(y == null ? "" : y).match(/-?\d{1,4}/); return m ? Number(m[0]) : 0; };
const likeLength = (x, y) => x > 0 && y > 0 && Math.max(x, y) / Math.min(x, y) <= 2;
/* Up to 1 for two texts written in the same year, falling to 0 at a
   century apart; 0 when either year is unknown. */
const nearYears = (x, y) => (!x || !y ? 0 : Math.max(0, 1 - Math.abs(x - y) / 100));

/* Between two texts of the same score, the nearer in years, then in
   length, comes first: smaller is nearer. */
function closeness(fa, fb) {
  const y = fa.year && fb.year ? Math.abs(fa.year - fb.year) : 5000;
  const l = fa.len > 0 && fb.len > 0 ? Math.abs(Math.log(fa.len / fb.len)) : 50;
  return y + l;
}

/* Pick `n` for each item. */
export function pickSimilar(items, rule, { n = 6, perAuthor = 2, minPts = 1.5 } = {}) {
  const facts = items.map((it) => ({ it, ak: authorKey(it.author), ...rule.prep(it) }));
  const out = new Map();
  for (const fa of facts) {
    const cand = [];
    for (const fb of facts) {
      if (fb === fa) continue;
      const pts = rule.score(fa, fb);
      if (pts >= minPts) cand.push({ fb, pts, near: closeness(fa, fb) });
    }
    cand.sort((x, y) => (y.pts - x.pts) || (x.near - y.near) || String(x.fb.it.title).localeCompare(String(y.fb.it.title)) || String(x.fb.it.slug).localeCompare(String(y.fb.it.slug)));
    const by = new Map();
    const picks = [];
    for (const c of cand) {
      const seen = by.get(c.fb.ak) || 0;
      if (seen >= perAuthor) continue;
      by.set(c.fb.ak, seen + 1);
      picks.push({ b: c.fb.it, why: rule.why(fa, c.fb) });
      if (picks.length >= n) break;
    }
    out.set(fa.it.slug, picks);
  }
  return out;
}

/* The reason with the most points, as words. */
function topReason(list) {
  let best = null;
  for (const r of list) if (r[0] > 0 && (!best || r[0] > best[0])) best = r;
  return best ? best[1] : "";
}

/* A subject tag as a row says it: "Also horror and mystery". */
const TAG_WORDS = { "Children’s": "children’s books", "Children's": "children’s books", Shorts: "short stories", Drama: "plays" };
const listOf = (tags) => {
  const t = tags.map((s) => TAG_WORDS[s] || s.toLowerCase());
  return t.length > 1 ? `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}` : t[0];
};
const sameAuthor = (fa, fb) => !!fa.ak && fa.ak === fb.ak;

/* Books: `tags` the subject tags, `genre` and `pubYear` as
   book-facts.mjs gives them, `charCount`. `genreName` names a genre. */
export function bookRule(genreName) {
  return {
    prep: (b) => ({ tags: (b.tags || []).filter((t) => !BROAD.has(t)), genre: b.genre || "", year: Number(b.pubYear) || 0, len: Number(b.charCount) || 0 }),
    score(fa, fb) {
      let pts = sameAuthor(fa, fb) ? 4 : 0;
      for (const t of fa.tags) if (fb.tags.includes(t)) pts += 2;
      if (fa.genre && fa.genre === fb.genre) pts += 1.5;
      pts += nearYears(fa.year, fb.year);
      if (likeLength(fa.len, fb.len)) pts += 0.5;
      return pts;
    },
    why(fa, fb) {
      const t = fa.tags.filter((x) => fb.tags.includes(x));
      const y = nearYears(fa.year, fb.year);
      return topReason([
        [sameAuthor(fa, fb) ? 4 : 0, "By the same author"],
        [2 * t.length, t.length ? `Also ${listOf(t)}` : ""],
        [fa.genre && fa.genre === fb.genre ? 1.5 : 0, `Also ${String(genreName(fa.genre) || fa.genre).toLowerCase()}`],
        [y >= 0.75 ? y : 0, "From the same years"],
        [likeLength(fa.len, fb.len) ? 0.5 : 0, "Of a like length"],
      ]);
    },
  };
}

/* Short stories: the author, the year and the length in words. */
export const storyRule = {
  prep: (s) => ({ year: yearOf(s.year), len: Number(s.wordCount) || 0 }),
  score: (fa, fb) => (sameAuthor(fa, fb) ? 4 : 0) + nearYears(fa.year, fb.year) + (likeLength(fa.len, fb.len) ? 0.5 : 0),
  why: (fa, fb) => topReason([
    [sameAuthor(fa, fb) ? 4 : 0, "By the same author"],
    [nearYears(fa.year, fb.year) >= 0.75 ? 1 : 0, "From the same years"],
    [likeLength(fa.len, fb.len) ? 0.5 : 0, "Of a like length"],
  ]),
};

/* Speeches: the speaker, the kind, the country, the age and the length. */
export const speechRule = {
  prep: (s) => ({ kind: s.speechKind || "", country: s.country || "", era: s.era || "", len: Number(s.wordCount) || 0 }),
  score: (fa, fb) => (sameAuthor(fa, fb) ? 4 : 0) + (fa.kind && fa.kind === fb.kind ? 2 : 0) + (fa.country && fa.country === fb.country ? 1 : 0)
    + (fa.era && fa.era === fb.era ? 1 : 0) + (likeLength(fa.len, fb.len) ? 0.5 : 0),
  why: (fa, fb) => topReason([
    [sameAuthor(fa, fb) ? 4 : 0, "Given by the same speaker"],
    [fa.kind && fa.kind === fb.kind ? 2 : 0, "The same kind of speech"],
    [fa.country && fa.country === fb.country ? 1 : 0, "From the same country"],
    [fa.era && fa.era === fb.era ? 0.9 : 0, "From the same age"],
    [likeLength(fa.len, fb.len) ? 0.5 : 0, "Of a like length"],
  ]),
};
