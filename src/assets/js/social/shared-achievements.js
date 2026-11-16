/* Shared achievements (release 62; plans/social.md, section 6, and
   plans/boards.md, "Release 62, shared achievements"): achievements two
   friends earn together, from duels they both finished (release 35) and
   from a book they type together (release 39). Both earn one at the same
   moment, once, and nothing is taken away once earned.

   The catalog is this list, four achievements (62.2 A), shared,
   unchanged, by the account service (workers/api/src/social/shared.ts,
   which judges and keeps them) and the site (the Achievements report in
   Stats and the inbox, which name them). It is apart from the catalog
   of engine/achievements.js, which a profile judges for itself: these
   are judged by the account service from what both friends did, so a
   profile never holds them and they are not in its count. Pure: no DOM.

   `need` is how many duels finished with the same friend (62.3 A);
   every kind of duel counts, plain or handicap (62.5). A chapter or a
   book counts when each of you has typed every paragraph of it after
   you both joined the book together. */

export const SHARED_ACHIEVEMENTS = [
  { id: "duel-first", name: "First duel", desc: "Finish a duel with this friend, both of you typing it.", kind: "duels", need: 1 },
  { id: "duel-ten", name: "Ten duels finished", desc: "Finish ten duels with this friend.", kind: "duels", need: 10 },
  { id: "book-chapter", name: "A chapter side by side", desc: "Each type every paragraph of a chapter of a book you type together.", kind: "chapter" },
  { id: "book-whole", name: "A book side by side", desc: "Each type every paragraph of a book you type together.", kind: "book" },
];

export const SHARED_IDS = SHARED_ACHIEVEMENTS.map((a) => a.id);
export const sharedById = (id) => SHARED_ACHIEVEMENTS.find((a) => a.id === id) || null;

/* The duel achievements a count of duels finished with one friend has
   reached. */
export const duelAchievements = (count) =>
  SHARED_ACHIEVEMENTS.filter((a) => a.kind === "duels" && Number(count) >= a.need).map((a) => a.id);

/* The book achievements a book typed together has reached: `pair` holds
   when the two joined (`at`), and for each of the two the time they last
   finished a whole chapter of it (`aWhole`, `bWhole`) and the time they
   finished the whole book (`aDone`, `bDone`), as ISO times or null. A
   time before the two joined is something one of them typed alone. */
export function bookAchievements(pair) {
  const after = (t) => typeof t === "string" && typeof pair.at === "string" && t >= pair.at;
  const out = [];
  if (after(pair.aWhole) && after(pair.bWhole)) out.push("book-chapter");
  if (after(pair.aDone) && after(pair.bDone)) out.push("book-whole");
  return out;
}

/* ---- the words, for the site ---- */

const listText = (names) => (names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`);

/* The line on a duel's result, and in the inbox: "You and SteadyHeron208
   earned First duel." Empty for no ids. */
export function earnedLine(ids, handle) {
  const names = (ids || []).map(sharedById).filter(Boolean).map((a) => a.name);
  if (!names.length) return "";
  return `You and ${handle || "your friend"} earned ${listText(names)}.`;
}

/* A group's heading in Achievements. */
export const togetherTitle = (handle) => `Together with ${handle || "a former friend"}`;

/* The date an achievement was earned, "November 15, 2026". */
export function earnedDate(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

/* What one friend's group shows (62's drawing): every achievement while
   more can be earned with them, else only those earned. Each row is
   { a, earned, state }: "Earned November 15, 2026", "4 of 10" for a
   count of duels on its way, or "Not yet". */
export function groupRows(friend) {
  const got = new Map(((friend && friend.earned) || []).map((e) => [e.id, e.at]));
  const open = !!(friend && friend.open);
  return SHARED_ACHIEVEMENTS.filter((a) => open || got.has(a.id)).map((a) => {
    if (got.has(a.id)) {
      const day = earnedDate(got.get(a.id));
      return { a, earned: true, state: day ? `Earned ${day}` : "Earned" };
    }
    const n = Number(friend.duels) || 0;
    if (a.kind === "duels" && a.need > 1 && n > 0) return { a, earned: false, state: `${Math.min(n, a.need)} of ${a.need}` };
    return { a, earned: false, state: "Not yet" };
  });
}

/* From a profile's typed marks for one book (bookProgress[slug].typed,
   keys "<chapter>:p<paragraph>", each with the ISO time `at` it was
   typed) and the book's outline (its chapters, each with `n`
   paragraphs): the time the latest whole chapter was finished, and the
   time the whole book was, each null when there is none. A chapter is
   finished when its last paragraph still missing is typed: the latest
   time among its paragraphs. */
export function wholeTimes(typed, chapters) {
  const marks = typed && typeof typed === "object" ? typed : {};
  let whole = null, done = null, all = Array.isArray(chapters) && chapters.length > 0;
  (chapters || []).forEach((c, ch) => {
    const n = Number(c && c.n) || 0;
    if (n <= 0) return;
    let last = "";
    for (let i = 0; i < n; i++) {
      const m = marks[`${ch}:p${i}`];
      const at = m && typeof m.at === "string" ? m.at : null;
      if (!at) { last = null; break; }
      if (at > last) last = at;
    }
    if (last) {
      if (!whole || last > whole) whole = last;
      if (all && (!done || last > done)) done = last;
    } else all = false;
  });
  return { whole, done: all ? done : null };
}
