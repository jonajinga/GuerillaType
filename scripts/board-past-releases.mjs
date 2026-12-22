#!/usr/bin/env node
/* The releases already live, as Live posts on the board and the roadmap
   (TODO.md, "Past releases on the board"; the owner's ask of 21 November
   2026). One feature to a post, each linked to its What's new entry.

   The board's posts are rows in the account service's database
   (board_posts and board_updates, migration 0027), not files of the
   site: src/_data/boardPosts.js copies them at build time. So this
   writes two seed files for the owner to apply by hand (TODO.md):

     workers/api/seeds/board-past-releases.sql
       Every feature a visitor of either build can use: a Live post for
       each, and posts 2, 4, 5, 6 and 8 to 11 (releases 91 to 94 and 99)
       moved to Live with their entries.
     workers/api/seeds/board-past-releases-accounts.sql
       The features of accounts alone, and posts 3, 7 and 12 to 17
       (releases 95 to 98), for the day accounts launch (TODO.md,
       section 5): until then the build visitors see has no such feature
       and no such entry on What's new.

   Each post's summary is its entry's own lines, so it says what What's
   new says; its date, and the date of its Live line, is the entry's.
   Both files can be applied twice: a post is added only when no post
   links the same entry under the same title, and a post is moved only
   while it is not Live yet. Applying them sends no notice and no push.

   npm run release-check runs this before its builds, so the files are
   always current there; commit them when it says it wrote them again.

   Usage: node scripts/board-past-releases.mjs           writes both files
          node scripts/board-past-releases.mjs --check   fails if either is stale
                                                          or a post breaks a rule */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "src/changelog");
const OUT = path.join(ROOT, "workers/api/seeds");
const FILE_OFF = path.join(OUT, "board-past-releases.sql");
const FILE_ON = path.join(OUT, "board-past-releases-accounts.sql");

/* Posts already on the board for releases 91 to 99 (CHANGELOG.md,
   releases 91 to 99): moved to Live, not written again. */
const EXISTING = {
  "release-91": [5], "release-92": [4], "release-93": [2], "release-94": [8, 9, 10, 11],
  "release-95": [3, 7], "release-96": [13, 14, 15, 16], "release-97": [17], "release-98": [12], "release-99": [6],
};

/* An entry not listed is one post: its title and all its lines. A list
   splits an entry into its features, each [title, line numbers] (its
   bullet lines, from 0, in order); a line no post names is left out.
   An empty list means the entry has no post of its own here. */
const SPLIT = {
  "release-1": [["Resuming keeps what you typed", [0]]],
  "release-2": [["Accuracy you can trust", [0, 1]], ["Totals in Stats", [2]]],
  "release-3": [["Letter practice", [0]], ["Music that plays on from page to page", [1]]],
  "release-4": [["Compete in the menu", [1]], ["Sign in from the header", [0]]],
  "release-5": [["A typed word before anything is deleted", [0, 1, 2]], ["Text message on the share sheet", [3]], ["Share your profile", [4]]],
  "release-7": [["More typing fonts", [0]], ["Your own font file", [1]], ["Text layout", [2]]],
  "release-8": [["Reading and typing times", [0]], ["A daily goal", [1]], ["Larger covers", [2]]],
  "release-9": [["Search quotes", [0]], ["Repeat quotes", [1]], ["Your own word lists", [2]]],
  "release-10": [["Authors", [0]], ["Links to where a text comes from", [1, 2]]],
  "release-11": [["A Privacy group in Settings", [0]], ["More settings", [1, 2, 3]]],
  "release-13": [["Slovenian, Albanian and Bosnian", [0]], ["More keyboard layouts", [1]], ["A layout for the on-screen keyboard", [2]], ["Three more keyboard shapes", [3]]],
  "release-14": [["Similar books", [0]], ["Recommended for you", [1]]],
  "release-16": [["More modifiers", [0]], ["No restart", [1]], ["Teasing remarks", [2]]],
  "release-17": [["The hand guide", [0, 1]]],
  "release-18": [["A goal for the month", [0, 3]], ["Ladders for the year", [1]], ["The text of the year", [2]]],
  "release-20": [["This month, in Stats", [0]], ["Progress over time", [1]], ["Timeline of records", [2]], ["Summary in words", [3]]],
  "release-21": [["A Sound panel in the header", [0]], ["A Theme panel in the header", [1]]],
  "release-22": [["A daily board for each language", [0, 2, 3]], ["A board for the text of the year", [1]]],
  "release-27": [["First lines and last lines", [0]], ["Daily picks", [1]]],
  "larger-targets": [["Larger things to press", [0, 1, 2]], ["No text under 12 px", [3]]],
  "quieter-site": [["A quieter site", [0, 1, 2, 3, 4, 5, 6]], ["Pages of their own for your account", [7]]],
  "quiet-sweep": [["Every page brought to the same quiet", [0, 1, 2, 3, 5, 6]], ["Favorites and ratings for poems, idioms and parables", [4]]],
  "small-fixes-november-14": [["Training's keyboard map stays still", [0]], ["A book's way back clear of Pause", [1]], ["Focus comes back to More after Share", [2]], ["Typing times on the lists of poems and parables", [3]]],
  "release-31": [["Leaderboards for the week, the month and the season", [0, 2]], ["A board for each language and layout", [1]], ["More ranked runs", [3, 4]], ["How many on the board you were faster than", [5]]],
  "release-30": [["Errors, in Stats", [0]], ["Habits, in Stats", [1]], ["By kind of typing, in Stats", [2]], ["Library, in Stats", [3]]],
  "release-34": [["Shelves", [0]], ["Play beside every leaderboard", [1]]],
  "release-35": [["The inbox", [0, 4]], ["Duels", [1]], ["Send to a friend", [2]], ["Reactions", [3]]],
  "release-36": [["Your endurance on your public page", [0]], ["Your places on your public page", [1, 2]]],
  "release-40": [["Break reminders", [0, 1]], ["Endurance training", [2]], ["A Training report in Stats", [3, 4]]],
  "release-37": [["A board for every quote", [0, 1]], ["The rating", [2, 3]]],
  "release-38": [["Pictures", [0, 1]], ["The mascot", [2]]],
  "release-39": [["The friends feed", [0, 1]], ["Groups", [2]], ["Study partners", [3]], ["Books together", [4]], ["Send a phrase", [5]]],
  "release-41b": [["Your picture on the You button", [0]], ["Your picture, level and streak on You", [1]], ["Your picture on a run you share", [2, 3]], ["Your handle on a run you share", [4]]],
  "release-41d": [["Covers on the shelves", [0]], ["Start lessons, then Next lesson", [1]], ["Dropdowns in the theme's colors", [2]], ["The tagline under the site's name", [3]], ["The words stay in view while you type", [4]]],
  "release-42": [["What's new", [0, 2]], ["A feed of What's new", [1]]],
  "release-43": [["Pinned", [0, 1, 2, 3, 5, 7]], ["Pins on every device", [6]]],
  "release-44": [["Collections of every kind", [0, 1, 2]], ["Sharing a collection", [3]]],
  "release-46": [["Messages kept on the site", [0, 1, 2, 4]], ["Replies in the inbox", [3]], ["Reviews and thanks, as soon as they are published", [5]]],
  "release-48": [["Votes on posts", [0, 2]], ["Following a post", [1]], ["How many asked for the same thing", [3, 4]]],
  "release-50": [["Similar posts while you write", [0, 1, 3]], ["Vote from the contact page", [2]], ["When a planned post is expected", [4]]],
  "release-59": [["The daily text for everyone", [0]], ["A crowd of ghosts on the daily text", [1, 2]]],
  "release-61": [["People like you", [0, 1, 3]], ["What most people share, on Site totals", [2]]],
  "release-68": [["Brackets of duels", [0, 1, 2, 4, 5]], ["Relays", [3]]],
  "release-76": [["The whole menu, laid out again", [0, 1, 2, 6]], ["Compete in three groups", [3, 4, 5]]],
  "small-fixes-november-16": [["Search keeps up with your typing", [0]], ["Weekly leagues laid out like the other lists", [1]]],
  "release-80": [["A quieter test header", [0, 1, 2, 3, 4, 5]], ["Suggest to a friend on the results card", [6]]],
  "small-fixes-november-17": [["Search never holds up a key", [0, 3]], ["An empty list says one thing", [1]], ["Plays in the Library menu", [2]]],
  "release-90": [["Dictionary mode", [0, 1, 2, 3]], ["Word lists from Webster's dictionary", [4, 5]], ["Cleaner English 20k and 50k", [6, 7]]],
  "release-107": [["More fairy tales", [0, 1, 3]], ["All of Shakespeare's sonnets", [2]]],
  "release-111": [["More background music", [0]], ["New modifiers", [1, 2, 3]]],
  "small-fixes-november-21": [["Truer answers in the guide", [0]], ["Endurance and Dictation open sooner", [1]], ["Search engines find every list", [2]]],
  "release-112": [["The maker's cursor in an open duel", [0]], ["Rematch", [1]], ["Best of three", [2]]],
  "release-114": [["More modes", [0]], ["Proverbs", [1]]],
  /* Releases 91 to 99 have their posts already (EXISTING). */
  ...Object.fromEntries(Object.keys(EXISTING).map((k) => [k, []])),
  /* Still to go live with this branch. */
  "release-119": [],
};

/* Shorter titles for some entries kept whole. */
const TITLE = {
  "release-28": "Passkeys",
  "release-41c": "Your account keeps more",
  "release-87": "A test with a board's settings is offered for it",
  "release-83": "Add friend, wherever you see someone",
  "release-84": "Ninety minutes before the leaderboards",
  "release-102": "Axes on the share card's chart",
  "release-101": "Link previews in the share card's look",
};

const KINDS = new Set(["new", "better", "fixed"]);

/* An entry: its front matter, and its bullet lines, each with whether it
   shows only in the build with accounts. */
function readEntry(file) {
  const src = fs.readFileSync(path.join(DIR, file), "utf8");
  const [, fmText, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(src) || [];
  const fm = {};
  for (const line of (fmText || "").split("\n")) {
    const m = /^(\w+):\s*(.*)$/.exec(line);
    if (!m) continue;
    let v = m[2].trim();
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(",").map((x) => x.trim()).filter(Boolean);
    else if (/^".*"$/.test(v)) v = v.slice(1, -1);
    fm[m[1]] = v;
  }
  const lines = [];
  let inAcct = false;
  for (const raw of (body || "").split("\n")) {
    if (/\{%-?\s*if site\.accounts\.enabled\s*-?%\}/.test(raw) && !/endif/.test(raw)) { inAcct = true; }
    const text = raw.replace(/\{%-?[^%]*-?%\}/g, "").trim();
    if (/^- (New|Better|Fixed): /.test(text)) {
      const [, kind, words] = /^- (New|Better|Fixed): (.*)$/.exec(text);
      lines.push({ kind: kind.toLowerCase(), words, accounts: inAcct || fm.accounts === "true" });
    }
    if (/\{%-?\s*endif\s*-?%\}/.test(raw)) inAcct = false;
  }
  return { slug: file.replace(/\.md$/, ""), fm, lines };
}

const entries = fs.readdirSync(DIR).filter((f) => f.endsWith(".md")).map(readEntry)
  .sort((a, b) => Number(a.fm.order) - Number(b.fm.order));

/* The posts: { entry, date, title, board, labels, summary, accounts }. */
function postsOf(e) {
  const split = SPLIT[e.slug];
  const groups = split ? split.map(([title, idx]) => ({ title, idx })) : [{ title: TITLE[e.slug] || e.fm.title, idx: e.lines.map((_, i) => i) }];
  return groups.map(({ title, idx }) => {
    const ls = idx.map((i) => e.lines[i]);
    if (ls.some((l) => !l)) throw new Error(`${e.slug}: "${title}" names a line the entry does not have`);
    const labels = (Array.isArray(e.fm.labels) ? e.fm.labels : []).filter((l) => !KINDS.has(l)).slice(0, 4);
    return {
      entry: e.slug, date: e.fm.date, title, labels,
      board: ls.every((l) => l.kind === "fixed") ? "problems" : "ideas",
      summary: ls.map((l) => l.words).join(" "),
      accounts: ls.some((l) => l.accounts),
    };
  });
}
const posts = entries.flatMap(postsOf);

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const at = (date) => `${date}T12:00:00.000Z`;

function insert(p) {
  return [
    `INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)`,
    `  SELECT ${q(p.board)}, ${q(p.title)}, ${q(p.summary)}, 'live', ${q(JSON.stringify(p.labels))}, NULL, NULL, ${q(p.entry)}, 0, NULL, NULL, ${q(at(p.date))}, ${q(at(p.date))}`,
    `  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = ${q(p.entry)} AND title = ${q(p.title)});`,
    `INSERT INTO board_updates (id, post_id, status, body, at)`,
    `  SELECT lower(hex(randomblob(6))), id, 'live', NULL, ${q(at(p.date))} FROM board_posts`,
    `  WHERE changelog = ${q(p.entry)} AND title = ${q(p.title)} AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');`,
  ].join("\n");
}
function move(n, entry, date) {
  return [
    `UPDATE board_posts SET status = 'live', changelog = ${q(entry)}, updated_at = ${q(at(date))} WHERE id = ${n} AND status <> 'live';`,
    `INSERT INTO board_updates (id, post_id, status, body, at)`,
    `  SELECT lower(hex(randomblob(6))), id, 'live', NULL, ${q(at(date))} FROM board_posts`,
    `  WHERE id = ${n} AND changelog = ${q(entry)} AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = ${n} AND u.status = 'live');`,
  ].join("\n");
}

const byEntry = new Map(entries.map((e) => [e.slug, e]));
function file(accounts) {
  const head = accounts
    ? "-- The features of accounts alone, as Live posts (scripts/board-past-releases.mjs; do not edit by hand).\n-- Apply on the day accounts launch (TODO.md, section 5), after board-past-releases.sql:\n--   npx wrangler d1 execute guerillatype --remote --file=seeds/board-past-releases-accounts.sql\n"
    : "-- The releases already live, as Live posts (scripts/board-past-releases.mjs; do not edit by hand).\n-- Apply once, by hand, in workers/api:\n--   npx wrangler d1 execute guerillatype --remote --file=seeds/board-past-releases.sql\n";
  const parts = [head, "-- Posts already on the board, moved to Live."];
  for (const [entry, ns] of Object.entries(EXISTING)) {
    const e = byEntry.get(entry);
    if (!e || (e.fm.accounts === "true") !== accounts) continue;
    for (const n of ns) parts.push(move(n, entry, e.fm.date));
  }
  const mine = posts.filter((p) => p.accounts === accounts);
  parts.push(`\n-- ${mine.length} new posts, one feature each, oldest first.`);
  for (const p of mine) parts.push(insert(p));
  return parts.join("\n") + "\n";
}

/* The rules every post keeps (board/fields.js and the copy guide). */
const problems = [];
for (const p of posts) {
  if (!p.title || p.title.length > 120) problems.push(`${p.entry}: title "${p.title}" is empty or over 120 characters`);
  if (/[–—]/.test(p.title)) problems.push(`${p.entry}: a dash in "${p.title}"`);
  if (!p.summary || p.summary.length > 2000) problems.push(`${p.entry}: "${p.title}" has no summary, or one over 2,000 characters`);
  if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(p.entry)) problems.push(`${p.entry}: not an entry's name`);
}
const seen = new Map();
for (const p of posts) {
  const k = p.title.toLowerCase();
  if (seen.has(k)) problems.push(`"${p.title}" is the title of two posts (${seen.get(k)} and ${p.entry})`);
  seen.set(k, p.entry);
}
for (const slug of Object.keys(SPLIT)) if (!byEntry.has(slug)) problems.push(`SPLIT names ${slug}, which is not an entry`);
const covered = new Set(posts.map((p) => p.entry));
const without = entries.filter((e) => !covered.has(e.slug) && !EXISTING[e.slug] && !(SPLIT[e.slug] && !SPLIT[e.slug].length));
if (without.length) problems.push(`entries with no post: ${without.map((e) => e.slug).join(", ")}`);

const off = file(false), on = file(true);
const counts = `${posts.filter((p) => !p.accounts).length} posts in both builds and ${posts.filter((p) => p.accounts).length} with accounts, from ${entries.length} entries`;

if (process.argv.includes("--check")) {
  const stale = [[FILE_OFF, off], [FILE_ON, on]].filter(([f, t]) => !fs.existsSync(f) || fs.readFileSync(f, "utf8") !== t).map(([f]) => path.relative(ROOT, f));
  if (stale.length) problems.push(`stale: ${stale.join(", ")} (npm run release-check writes them before its builds; or run node scripts/board-past-releases.mjs, and commit them)`);
  console.log(problems.length ? `  FAIL  the seed of past releases: ${problems.join("; ")}` : `  PASS  the seed of past releases is current: ${counts}`);
  process.exit(problems.length ? 1 : 0);
}
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(FILE_OFF, off);
fs.writeFileSync(FILE_ON, on);
console.log(`wrote ${path.relative(ROOT, FILE_OFF)} and ${path.relative(ROOT, FILE_ON)}: ${counts}`);
