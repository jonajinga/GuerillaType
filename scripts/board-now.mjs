#!/usr/bin/env node
/* The board brought up to date (release 613; the owner, December 22,
   2026: "update the board so it is also extremely thorough"): a Live
   post for each feature a visitor can use now, and a few Planned ones
   for work already decided.

   The posts are written and reviewed by hand in one file,
   workers/api/seeds/board-now.json, each true of the site as it is:
     { title, summary, board, labels, status, entry, accounts, date }
   `entry` is the What's new entry a Live post links to, and gives its
   date; a Planned post has no entry and a `date` of its own. `accounts`
   marks a feature only a build with accounts has, and its summary says
   so. The posts of releases 91 to 99 are on the board already (ALREADY).

   This writes workers/api/seeds/board-now.sql from it, for the account
   service's database. The file is safe to apply twice: a post is added
   only when no post has its title, and nothing already there changes.
   Adding a post this way sends no notice.

   It replaces the seeds of past releases, one post for each What's new
   entry: 702 of them, where the board lists 500 (MAX_POSTS,
   workers/api/src/board/routes.ts), many of them no longer true.

   Usage: node scripts/board-now.mjs           writes the SQL
          node scripts/board-now.mjs --check   fails if it is stale, a post
                                               breaks a rule, or the SQL
                                               applied twice is not the
                                               same as once
   (check-board runs the check.) */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BOARDS, LABEL_IDS, MAX_LABELS, CHANGELOG_RE } from "../src/assets/js/board/fields.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DATA = join(ROOT, "workers/api/seeds/board-now.json");
const OUT = join(ROOT, "workers/api/seeds/board-now.sql");
const ENTRIES = join(ROOT, "src/changelog");

/* On the board before this file, by title. */
const ALREADY = [
  "A reset countdown on the leaderboards page", "Star the leaderboards you use", "Vote and follow counts on every post",
  "Time typed today on the results card", "On this day", "A notice when a starred board resets", "A share card that shows your whole result",
  "Share cards in three sizes", "See the card before you share it", "Copy the card as an image", "Richer link previews",
  "Invite a friend with a link", "A QR code and a friend code for your invite", "People you have met", "People your friends know",
  "Open duels anyone can take from a link",
];
/* Shorter than the service allows (fields.js), so a row and a post read
   at a glance; and room on the board for what comes next. */
const TITLE = 60, SUMMARY = [60, 320], TOTAL = 400, PLANNED = 8;

const frontMatter = (slug) => {
  const f = join(ENTRIES, `${slug}.md`);
  if (!existsSync(f)) return null;
  const fm = /^---\n([\s\S]*?)\n---/.exec(readFileSync(f, "utf8").replace(/\r\n/g, "\n"));
  const get = (k) => ((new RegExp(`^${k}:\\s*(.*)$`, "m").exec(fm ? fm[1] : "") || [])[1] || "").trim();
  return { date: get("date"), order: Number(get("order")), accounts: get("accounts") === "true" };
};

const { posts } = JSON.parse(readFileSync(DATA, "utf8"));
const problems = [];
const titles = new Set(ALREADY.map((t) => t.toLowerCase()));
const rows = posts.map((p, i) => {
  const bad = (m) => problems.push(`"${p.title || `post ${i + 1}`}": ${m}`);
  const t = String(p.title || "").trim(), s = String(p.summary || "").trim();
  if (!t || t.length > TITLE) bad(`a title of 1 to ${TITLE} characters`);
  if (s.length < SUMMARY[0] || s.length > SUMMARY[1]) bad(`a summary of ${SUMMARY.join(" to ")} characters, not ${s.length}`);
  if (/[\u2013\u2014\u2018\u2019\u201c\u201d]/.test(t + s)) bad("a dash or a curly quote");
  if (titles.has(t.toLowerCase())) bad("its title is on the board already, or here twice");
  titles.add(t.toLowerCase());
  if (!Object.hasOwn(BOARDS, p.board)) bad(`no board named ${p.board}`);
  if (!Array.isArray(p.labels) || !p.labels.length || p.labels.length > MAX_LABELS || new Set(p.labels).size !== p.labels.length || p.labels.some((l) => !LABEL_IDS.includes(l))) bad("1 to 4 labels, from What's new's list, each once");
  if (typeof p.accounts !== "boolean") bad("accounts is true or false");
  if (p.accounts && !/\b(accounts?|sign(?:ed)? in|signed-in)\b/i.test(s)) bad("a feature of accounts says so in its summary");
  let at = null;
  if (p.status === "live") {
    const e = CHANGELOG_RE.test(p.entry || "") ? frontMatter(p.entry) : null;
    if (!e) bad(`no What's new entry named ${p.entry}`);
    else at = { date: e.date, order: e.order };
    if (e && e.accounts && !p.accounts) bad(`${p.entry} is an entry only a build with accounts shows, so the post is a feature of accounts`);
  } else if (p.status === "planned") {
    if (p.entry) bad("a Planned post has no entry");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date || "")) bad("a Planned post has a date");
    else at = { date: p.date, order: Infinity };
  } else bad("live or planned");
  return { ...p, title: t, summary: s, ...(at || { date: "", order: 0 }) };
});
if (rows.filter((p) => p.status === "planned").length > PLANNED) problems.push(`more than ${PLANNED} Planned posts`);
if (rows.length + ALREADY.length >= TOTAL) problems.push(`${rows.length + ALREADY.length} posts with those already there: keep it under ${TOTAL}`);

/* Oldest first, so a newer feature has a newer number, and each a minute
   after the last on its day, so the board's order is always the same. */
rows.sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order || a.title.localeCompare(b.title));
const onDay = new Map();
for (const p of rows) {
  const n = onDay.get(p.date) || 0;
  onDay.set(p.date, n + 1);
  p.at = p.date ? new Date(Date.parse(`${p.date}T12:00:00Z`) + n * 60000).toISOString() : "";
}
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const sql = (p) => [
  `INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)`,
  `  SELECT ${q(p.board)}, ${q(p.title)}, ${q(p.summary)}, ${q(p.status)}, ${q(JSON.stringify(LABEL_IDS.filter((l) => p.labels.includes(l))))}, ${p.status === "live" ? q(p.entry) : "NULL"}, 0, ${q(p.at)}, ${q(p.at)}`,
  `  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower(${q(p.title)}));`,
  `INSERT INTO board_updates (id, post_id, status, body, at)`,
  `  SELECT lower(hex(randomblob(6))), id, ${q(p.status)}, NULL, ${q(p.at)} FROM board_posts`,
  `  WHERE title = ${q(p.title)} AND created_at = ${q(p.at)} AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);`,
].join("\n");
const text = problems.length ? "" : [
  `-- The board brought up to date: ${rows.length} posts (scripts/board-now.mjs, from board-now.json; do not edit by hand).`,
  "-- The account service must be release 613 or newer first: an older one cannot list more than 100 posts.",
  "-- Safe to apply twice. In workers/api:",
  "--   npx wrangler d1 execute guerillatype --remote --file=seeds/board-now.sql",
  ...rows.map(sql),
].join("\n") + "\n";

/* The SQL, against the service's own tables, once and then again. */
async function twice() {
  let DatabaseSync;
  const quiet = process.emitWarning;
  try { process.emitWarning = () => {}; ({ DatabaseSync } = await import("node:sqlite")); } catch { return "not applied here: this Node has no SQLite"; } finally { process.emitWarning = quiet; }
  const db = new DatabaseSync(":memory:");
  const mig = readFileSync(join(ROOT, "workers/api/migrations/0027_board.sql"), "utf8");
  db.exec("PRAGMA foreign_keys = ON; CREATE TABLE users (id TEXT PRIMARY KEY); CREATE TABLE messages (id TEXT PRIMARY KEY);" + mig);
  db.prepare("INSERT INTO board_posts (board, title, summary, status, created_at, updated_at) VALUES ('ideas', ?, 'Kept.', 'planned', '2026-11-18', '2026-11-18')").run(ALREADY[0]);
  const state = () => JSON.stringify([db.prepare("SELECT * FROM board_posts ORDER BY id").all(), db.prepare("SELECT * FROM board_updates ORDER BY id").all()]);
  db.exec(text);
  const once = state();
  const n = db.prepare("SELECT COUNT(*) AS n FROM board_posts").get().n, u = db.prepare("SELECT COUNT(DISTINCT post_id) AS n FROM board_updates").get().n;
  if (n !== rows.length + 1 || u !== rows.length) problems.push(`the SQL made ${n - 1} posts and ${u} with a dated line, not ${rows.length}`);
  db.exec(text);
  if (state() !== once) problems.push("the SQL applied twice is not the same as once");
  return "applied twice, the same as once";
}

const by = (f) => [...rows.reduce((m, p) => m.set(f(p), (m.get(f(p)) || 0) + 1), new Map())].map(([k, n]) => `${n} ${k}`).join(", ");
if (process.argv.includes("--check")) {
  let ran = "";
  if (!problems.length) {
    if (!existsSync(OUT) || readFileSync(OUT, "utf8").replace(/\r\n/g, "\n") !== text) problems.push("workers/api/seeds/board-now.sql is stale: run node scripts/board-now.mjs, and commit it");
    ran = await twice();
  }
  console.log(problems.length ? `  FAIL  the board's posts: ${problems.join("; ")}` : `  PASS  the board's posts: ${rows.length} (${by((p) => p.status)}; ${by((p) => p.board)}); ${ran}`);
  process.exit(problems.length ? 1 : 0);
}
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
writeFileSync(OUT, text);
console.log(`wrote workers/api/seeds/board-now.sql: ${rows.length} posts (${by((p) => p.status)}; ${by((p) => p.board)})`);
