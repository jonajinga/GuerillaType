#!/usr/bin/env node
/* check-reading-schedules: release 66, group reading schedules
   (plans/social.md, section 6, 66; plans/boards.md, "Release 66, group
   reading schedules"; social/reading.js, social/reading-send.js,
   pages/group-reading-page.js, the Worker's
   src/social/group-readings.ts). The account service's own rules (the
   schedule moves weekly, progress shows only to members, the mark, a
   member who leaves) are tested in
   workers/api/test/group-readings.test.ts.

   Node, always:
     A. The schedule: a chapter opens every Monday 00:00 UTC (66.1 A),
        the week counts from the first Monday, the chapters before stay
        open (66.2 A), and the last opens chapters - 1 weeks after the
        first; the first chapter opens now or next Monday.
     B. The words: "Week 2: chapter 2. The next chapter opens Monday,
        November 23.", "Chapter N of M", "Finished" and "Not started"
        with a bar for each member (66.4 A), a mark's date, and Type
        chapter N's address; a book is typed to its end when the last
        paragraph of its last chapter is.
     C. The account service: the four routes; nothing sends a notice, an
        ask or a message; the list holds only groups the person has
        joined; leaving, removal, Block and closing delete what they
        should; the mark waits for every member there now (66.3 A).
     D. The site: the page is built only with accounts, is an item of
        Groups with the one link back to it (no menu row), each group on
        Groups links to it, a run of a book sends the place, and signing
        out forgets the mark. The privacy page, the guide and 66's entry
        on What's new say what it does, as pinned here (a sentence a
        gate pins changes with the gate).
   The build (when _site is there), in whichever mode it was made:
     E. Accounts off: no page, and no word of it in the guide or on the
        privacy page. Accounts on: the page with its link back to
        Groups, the guide's sentences and the privacy page's.
   Browser (BASE_URL; the service is answered by the gate itself):
     F. Accounts on: signed out, the one Sign in row and nothing asked; a
        member's view of an open book, with each member's chapter and
        bar, the week's line and Type chapter N, and nothing to press but
        that; the maker's sheet, which starts a book with the book's own
        chapter count and the Monday chosen; a mark; Groups' Reading
        together row; an older service is "not ready", said plainly.

   Usage: node scripts/check-reading-schedules.mjs
          BASE_URL=http://localhost:8765 node scripts/check-reading-schedules.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  addWeeks, barShare, chapterHref, dayText, markText, memberText, mondayOf, scheduleAt, scheduleText, startChoices, typedToEnd,
} from "../src/assets/js/social/reading.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { competePart } from "./lib/guide-compete.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const squash = (s) => s.replace(/\s+/g, " ");

/* The sentences the privacy page and the guide hold, accounts on. */
const PRIVACY = [
  "Reading together keeps the book a camp types, its number of chapters and the Monday it began, and for each member the furthest chapter they have reached and whether they typed the book to its end.",
  "Your browser works yours out from your own typing in that book, and sends it after you type in it or open the Reading together page.",
  "Only the camp sees it, and nobody is sent a message.",
  "When everyone in the camp has typed the book to its end, the camp keeps the book and the date as its mark, and everyone's place in it is deleted.",
  "Your place in a book a camp is reading is deleted when you leave the camp, when the person who made it stops the book, or when everyone has finished it, and Block deletes it in the other's camps; a camp's marks stay until the camp is closed.",
];
const GUIDE = [
  "Reading together, in each camp, is a book the camp types one chapter a week: the person who made the camp chooses it, a new chapter opens each Monday (UTC), and the chapters before it stay open.",
  "Each member sees the others' chapter, and when everyone has typed the book to its end, the camp earns a mark.",
];

/* ================================================================ A */
console.log("## A. The schedule");
{
  const at = (iso) => scheduleAt("2026-11-16", 3, Date.parse(iso));
  chk(mondayOf(Date.parse("2026-11-22T23:59:59Z")) === "2026-11-16" && mondayOf(Date.parse("2026-11-23T00:00:00Z")) === "2026-11-23", "a week turns at Monday 00:00 UTC (66.1 A)");
  chk(JSON.stringify(at("2026-11-15T23:59:59Z")) === JSON.stringify({ week: 0, open: 0, next: "2026-11-16", last: "2026-11-30" }), "before its first Monday nothing is open", JSON.stringify(at("2026-11-15T23:59:59Z")));
  chk(at("2026-11-16T00:00:00Z").open === 1 && at("2026-11-23T00:00:00Z").open === 2 && at("2026-11-23T00:00:00Z").next === "2026-11-30", "a new chapter opens each Monday, and the one before stays open (66.2 A)");
  chk(at("2027-01-04T12:00:00Z").week === 8 && at("2027-01-04T12:00:00Z").open === 3 && at("2027-01-04T12:00:00Z").next === null, "after the last, every chapter stays open and nothing more opens");
  chk(addWeeks("2026-12-28", 1) === "2027-01-04" && scheduleAt("2026-11-16", 12).last === "2027-02-01", "the last chapter opens chapters - 1 weeks after the first");
  const ch = startChoices(Date.parse("2026-11-18T09:00:00Z"));
  chk(JSON.stringify(ch) === JSON.stringify([{ value: "2026-11-16", label: "Now" }, { value: "2026-11-23", label: "Monday, November 23" }]), "the first chapter opens now or next Monday", JSON.stringify(ch));
  const svc = read("workers/api/src/social/group-readings.ts");
  chk(/const WEEK_MS = 7 \* DAY_MS;/.test(svc) && /Math\.floor\(\(Date\.parse\(weekOf\(ms\) \+ "T00:00:00Z"\) - Date\.parse\(starts \+ "T00:00:00Z"\)\) \/ WEEK_MS\) \+ 1/.test(svc) && /const open = Math\.min\(week, chapters\);/.test(svc),
    "the account service counts the weeks the same way, from the groups' own Monday (weekOf)");
}

/* ================================================================ B */
console.log("\n## B. The words");
{
  const r = { starts: "2026-11-16", chapters: 10, week: 2, open: 2, next: "2026-11-23" };
  chk(scheduleText(r) === "Week 2: chapter 2. The next chapter opens Monday, November 23.", "the week's line", scheduleText(r));
  chk(scheduleText({ ...r, week: 0, open: 0, starts: "2026-11-23" }) === "Chapter 1 opens Monday, November 23.", "before it starts");
  chk(scheduleText({ ...r, week: 12, open: 10, next: null }) === "Every chapter is open.", "after the last chapter opens");
  chk(memberText({ ch: 2 }, 10) === "Chapter 3 of 10" && memberText({ ch: 2 }, 10, true) === "Chapter 3/10" && memberText({ ch: 40 }, 10, true) === "Chapter 10/10" && memberText({ ch: 2, done: true }, 10, true) === "Finished" && memberText({ ch: 2, done: true }, 10) === "Finished" && memberText({ ch: null }, 10) === "Not started" && memberText({ ch: 40 }, 10) === "Chapter 10 of 10",
    "each member: Chapter N of M, Finished or Not started (66.4 A)");
  chk(barShare({ ch: 2 }, 10) === 0.3 && barShare({ ch: 9 }, 10) === 1 && barShare({ ch: 0, done: true }, 10) === 1 && barShare({ ch: null }, 10) === 0, "and a bar to match");
  chk(markText("2026-11-30T10:00:00Z") === "Finished November 30, 2026" && dayText("2026-11-23") === "Monday, November 23", "a mark's date and a Monday, as the site writes dates");
  chk(chapterHref("39-steps", 2) === "/practice/?book=39-steps&ch=1", "Type chapter N opens the book at that chapter");
  const outline = [{ n: 4 }, { n: 3 }];
  chk(typedToEnd({ typed: { "1:p2": {} } }, outline) && !typedToEnd({ typed: { "1:p1": {}, "0:p3": {} } }, outline) && !typedToEnd(null, outline) && !typedToEnd({ typed: { "1:p2": {} } }, null),
    "a book is typed to its end when the last paragraph of its last chapter is");
  const api = read("src/assets/js/net/groups-api.js");
  chk(api.includes('"Reading together is not ready yet. Try again later."') && api.includes('"Reading together needs two people. Invite a friend first."'), "an older service is not ready, said plainly; a group alone is told to invite a friend");
}

/* ================================================================ C */
console.log("\n## C. The account service");
{
  const svc = read("workers/api/src/social/group-readings.ts");
  const index = read("workers/api/src/index.ts");
  chk(['pathname === "/groups/readings") return groupReadings.list', 'pathname === "/groups/reading/progress") return groupReadings.putProgress',
    'groupReading && m === "POST") return groupReadings.start', 'groupReading && m === "DELETE") return groupReadings.stop'].every((s) => index.includes(s)), "GET /groups/readings, PUT /groups/reading/progress, POST and DELETE /groups/:id/reading");
  chk(!/putNotice|putAsk|spendSend|INSERT INTO notices|INSERT INTO messages|sendMail|sendEmail/.test(svc), "nothing in it sends a notice, an ask or a message");
  chk(/WHERE m\.user_id = \? AND m\.joined = 1/.test(svc) && /JOIN group_members m ON m\.group_id = r\.group_id AND m\.user_id = \? AND m\.joined = 1/.test(svc), "it lists, and keeps progress for, only groups the person has joined");
  chk(/if \(g\.owner_id !== user\.id\) throw notOwner\(\);[\s\S]*?"alone"[\s\S]*?"open"/.test(svc), "only the maker starts one, with two members, one at a time");
  chk(/NOT EXISTS \(SELECT 1 FROM group_members m[\s\S]*?m\.joined = 1[\s\S]*?p\.done = 1/.test(svc), "the mark waits for every member there now (66.3 A)");
  const groups = read("workers/api/src/social/groups.ts");
  const routes = read("workers/api/src/social/routes.ts");
  chk((groups.match(/dropReadingProgress\(env, id, /g) || []).length === 2 && /DELETE FROM group_readings WHERE group_id = \?/.test(groups), "leaving and removal delete a member's place; closing deletes the group's readings");
  chk((routes.match(/DELETE FROM group_reading_progress WHERE user_id = \?/g) || []).length === 2, "a block deletes each one's place in the other's groups");
  const mig = read("workers/api/migrations/0038_group_readings.sql");
  chk(/CREATE TABLE group_readings/.test(mig) && /CREATE TABLE group_reading_progress/.test(mig) && !/\b(ALTER|DROP)\b/.test(mig), "migration 0038 only adds its two tables");
}

/* ================================================================ D */
console.log("\n## D. The site");
{
  const tpl = read("src/groups-reading.njk");
  chk(/permalink: \(data\) => \(data\.site && data\.site\.accounts && data\.site\.accounts\.enabled \? "\/camps\/reading\/" : false\)/.test(tpl), "the page is built only with accounts");
  chk(!/hideBreadcrumbs/.test(tpl) && !/page-title__back/.test(tpl), "it is an item of Groups: the breadcrumb is its one link back, as drawn");
  const nav = read("src/_data/navigation.js");
  chk(!nav.includes("/camps/reading/"), "no menu row names it");
  const groupsPage = read("src/assets/js/pages/groups-page.js");
  chk(/ra\.href = `\/camps\/reading\/#reading-\$\{encodeURIComponent\(g\.id\)\}`/.test(groupsPage) && groupsPage.includes('rl.textContent = "Reading together";'), "each group on Groups has Reading together, to its part of the page");
  const feed = read("src/assets/js/social/feed-share.js");
  chk(/import\("\.\/reading-send\.js"\)\.then\(\(m\) => m\.sendReadingProgress\(\)\)/.test(feed), "a run of a book sends the place");
  chk(read("src/assets/js/auth/session.js").includes('localStorage.removeItem("gt:reading")'), "signing out forgets which books the groups are reading");
  const priv = squash(read("src/privacy.md"));
  const missing = PRIVACY.filter((s) => !priv.includes(s));
  chk(!missing.length, "the privacy page's sentences on reading together are as pinned", missing.join(" | "));
  const on = priv.indexOf("**Camps.**");
  const before = priv.lastIndexOf("{% if site.accounts.enabled %}", on);
  chk(on > 0 && before > 0 && priv.indexOf("{% endif %}", before) > on, "and they sit in the part only the build with accounts has");
  const guide = squash(competePart("camps"));
  chk(GUIDE.every((s) => guide.includes(s)), "the guide's sentences are as pinned", GUIDE.filter((s) => !guide.includes(s)).join(" | "));
  const entry = read("src/changelog/release-66.md");
  chk(/^accounts: true$/m.test(entry) && /^order: 81$/m.test(entry), "66's entry on What's new is about accounts, order 81");
}

/* ================================================================ E */
const built = existsSync(join(SITE, "index.html"));
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
let API = null;
if (!built) {
  console.log("\n(no _site: the build checks E and the browser checks F are skipped)");
} else {
  const site = (p) => readFileSync(join(SITE, p), "utf8");
  API = apiOf(site("index.html"));
  console.log(`\n## E. The build, with accounts ${API ? "on" : "off"}`);
  const text = (html) => squash(html.replace(/<[^>]+>/g, " ")
    .replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/[‘’]/g, "'"));
  const guide = text(site(GUIDE_ALL_FILE));
  const priv = text(site("privacy/index.html"));
  const page = join(SITE, "camps", "reading", "index.html");
  if (!API) {
    chk(!existsSync(page), "no Reading together page");
    chk(!/Reading together/.test(guide) && !/Reading together/.test(priv), "the guide and the privacy page say nothing of it");
  } else {
    chk(existsSync(page), "the page is built");
    const html = existsSync(page) ? site("camps/reading/index.html") : "";
    const crumbs = [...html.matchAll(/<nav\b[^>]*aria-label="?Breadcrumb"?[^>]*>([\s\S]*?)<\/nav>/g)];
    chk(crumbs.length === 1 && /href="?\/camps\/"?/.test(crumbs[0][1]) && /Camps/.test(crumbs[0][1]), "with one link back, to Camps");
    chk(/id="?reading-set"?/.test(html) && /id="?reading-book"?/.test(html) && /id="?reading-starts"?/.test(html), "and the maker's sheet");
    chk(GUIDE.every((s) => guide.includes(s)), "the guide's sentences are there", GUIDE.filter((s) => !guide.includes(s)).join(" | "));
    chk(PRIVACY.every((s) => priv.includes(s)), "and the privacy page's", PRIVACY.filter((s) => !priv.includes(s)).join(" | "));
  }
}

/* ================================================================ F */
if (B && built && API) {
  console.log("\n## F. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const ME = { id: "u-1", handle: "QuietOtter" };
  const session = () => JSON.stringify({ user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });
  const monday = mondayOf();
  const BOOK = "39-steps";
  const outlinePath = join(SITE, "data", "books", BOOK, "index.json");
  const CHAPTERS = existsSync(outlinePath) ? JSON.parse(readFileSync(outlinePath, "utf8")).chapters.length : 10;
  const member = (handle, ch, done = false, me = false) => ({ handle, pic: null, ch, done, me });
  const reading = (extra = {}) => ({
    id: "r1", book: BOOK, chapters: CHAPTERS, starts: addWeeks(monday, -1), ...scheduleAt(addWeeks(monday, -1), CHAPTERS),
    members: [member("QuietOtter", 1, false, true), member("BraveFinch", 4), member("CalmHeron", null), member("DeftWren", CHAPTERS - 1, true)], ...extra,
  });

  async function open(handler, { signedIn = true, url = "/camps/reading/" } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const asked = [];
    await p.route(`${API}/**`, async (r) => {
      if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(r.request().url());
      if (u.pathname === "/auth/me") {
        return signedIn
          ? r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString() }) })
          : r.fulfill({ status: 401, contentType: "application/json", headers: cors, body: '{"error":"unauthenticated"}' });
      }
      const req = { method: r.request().method(), path: u.pathname, body: r.request().postDataJSON ? (() => { try { return r.request().postDataJSON(); } catch { return null; } })() : null };
      asked.push(req);
      const out = handler(req) || { status: 404, body: { error: "not_found", message: "No such endpoint." } };
      return r.fulfill({ status: out.status || 200, contentType: "application/json", headers: cors, body: JSON.stringify(out.body) });
    });
    if (signedIn) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
    }
    await p.goto(`${B}${url}`, { waitUntil: "load" });
    return { ctx, p, asked };
  }
  const settled = (p) => p.waitForFunction(() => document.getElementById("reading-list")?.getAttribute("aria-busy") === "false", null, { timeout: 15000 }).catch(() => {});
  const section = (p) => p.evaluate(() => {
    const sec = document.querySelector("#reading-list section");
    if (!sec) return null;
    const vis = (e) => !!e && !e.hidden && e.offsetParent !== null;
    return {
      title: sec.querySelector(".glist__title").textContent,
      book: (sec.querySelector("[data-reading-book] i") || {}).textContent || "",
      type: (() => { const a = sec.querySelector('[data-reading-action="type"]'); return a ? { label: a.textContent.trim(), href: a.getAttribute("href") } : null; })(),
      members: [...sec.querySelectorAll(".reading-member")].map((li) => ({
        label: li.querySelector(".glist__label").textContent, value: ((e) => { const a = e.querySelector(':scope > [aria-hidden="true"]'), w = e.querySelector(":scope > .visually-hidden"); return a && w ? a.textContent + " | " + w.textContent : e.textContent; })(li.querySelector(".glist__value")),
        bar: li.querySelector(".reading-bar__fill").style.width, hidden: li.querySelector(".reading-bar").getAttribute("aria-hidden"),
      })),
      buttons: [...sec.querySelectorAll("button")].filter(vis).map((b) => b.textContent.trim()),
      marks: [...sec.querySelectorAll("[data-reading-mark]")].map((r) => r.textContent.trim()),
      note: (sec.querySelector(".glist__footnote") || {}).textContent || "",
    };
  });
  const groupOf = (mine) => ({ id: "g1", name: "AmberCove", mine, size: 4 });

  {
    const { ctx, p, asked } = await open(() => null, { signedIn: false });
    await p.waitForTimeout(600);
    chk(await p.isVisible("#account-signed-out") && !(await p.isVisible("#account-signed-in")), "signed out: the one Sign in row");
    chk(!asked.some((a) => /\/groups/.test(a.path)), "and nothing asked of the service", JSON.stringify(asked));
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open((q) => (q.method === "GET" && q.path === "/groups/readings" ? { body: { readings: [{ group: groupOf(false), reading: reading(), marks: [] }] } } : null));
    await settled(p);
    const s = await section(p);
    chk(s && s.title === "AmberCove" && s.book === "The Thirty-Nine Steps", "a member sees the group and its book", JSON.stringify(s));
    chk(s && JSON.stringify(s.members.map((m) => [m.label, m.value])) === JSON.stringify([["QuietOtter (you)", `Chapter 2/${CHAPTERS} | Chapter 2 of ${CHAPTERS}`], ["BraveFinch", `Chapter 5/${CHAPTERS} | Chapter 5 of ${CHAPTERS}`], ["CalmHeron", "Not started"], ["DeftWren", "Finished"]]),
      "each member's chapter, you first (66.4 A)", JSON.stringify(s && s.members));
    chk(s && s.members[3].bar === "100%" && s.members[2].bar === "0%" && s.members.every((m) => m.hidden === "true"), "with a bar each, which screen readers skip for the words beside it", JSON.stringify(s && s.members));
    chk(s && s.type && s.type.label === "Type chapter 2" && s.type.href === `/practice/?book=${BOOK}&ch=1`, "Type chapter 2, the week's chapter", JSON.stringify(s && s.type));
    chk(s && s.note === `Week 2: chapter 2. The next chapter opens ${dayText(addWeeks(monday, 1))}. Only members see this. When everyone finishes, the camp earns a mark.`, "the week's line, and that only members see it", s && s.note);
    chk(s && s.buttons.length === 0, "a member who did not make the group has nothing else to press", JSON.stringify(s && s.buttons));
    /* The picture a person wears is sent from any page; it
       says nothing of the book. */
    const sent = asked.filter((a) => a.method !== "GET" && a.path !== "/me/picture");
    chk(sent.length === 0, "a profile that typed none of the book sends nothing of it", JSON.stringify(sent));
    await ctx.close();
  }
  {
    let posted = null;
    const { ctx, p } = await open((q) => {
      if (q.method === "GET" && q.path === "/groups/readings") {
        return { body: { readings: [{ group: groupOf(true), reading: posted ? reading({ starts: posted.starts, ...scheduleAt(posted.starts, posted.chapters), chapters: posted.chapters }) : null, marks: [{ book: BOOK, at: "2026-11-02T08:00:00Z" }] }] } };
      }
      if (q.method === "POST" && q.path === "/groups/g1/reading") { posted = q.body; return { body: reading() }; }
      return null;
    });
    await settled(p);
    let s = await section(p);
    chk(s && JSON.stringify(s.buttons) === JSON.stringify(["Read a book together"]) && s.note === "", "the maker, with no book open, has Read a book together", JSON.stringify(s));
    chk(s && s.marks.length === 1 && s.marks[0] === "The Thirty-Nine StepsFinished November 2, 2026", "and the group's mark", JSON.stringify(s && s.marks));
    await p.click('[data-reading-action="set"]');
    await p.waitForSelector("#reading-set[open]", { timeout: 5000 });
    await p.selectOption("#reading-book", BOOK);
    await p.waitForFunction(() => !document.getElementById("reading-start").disabled, null, { timeout: 10000 }).catch(() => {});
    const starts = await p.$$eval("#reading-starts option", (os) => os.map((o) => [o.value, o.textContent]));
    chk(JSON.stringify(starts) === JSON.stringify([[monday, "Now"], [addWeeks(monday, 1), dayText(addWeeks(monday, 1))]]), "the first chapter opens now or next Monday", JSON.stringify(starts));
    await p.selectOption("#reading-starts", addWeeks(monday, 1));
    chk((await p.textContent("#reading-last")) === dayText(addWeeks(monday, CHAPTERS)), "the Monday the last chapter opens, from the book's own chapters", await p.textContent("#reading-last"));
    await p.click("#reading-start");
    await p.waitForFunction(() => !document.getElementById("reading-set").open, null, { timeout: 10000 }).catch(() => {});
    chk(posted && posted.book === BOOK && posted.chapters === CHAPTERS && posted.starts === addWeeks(monday, 1), "Start reading sends the book, its chapters and the Monday", JSON.stringify(posted));
    /* The page draws the book again once the service answers: a moment later. */
    await p.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => b.textContent.trim() === "Stop reading"), null, { timeout: 8000 }).catch(() => {});
    s = await section(p);
    chk(s && s.buttons.includes("Stop reading") && s.note.startsWith(`Chapter 1 opens ${dayText(addWeeks(monday, 1))}.`), "the page shows the book, waiting for its first Monday, with Stop reading", JSON.stringify(s));
    await ctx.close();
  }
  {
    const { ctx, p } = await open((q) => {
      if (q.path === "/groups") return { body: { groups: [{ id: "g1", name: "AmberCove", mine: false, members: [{ handle: "QuietOtter", pic: null, secs: 60, me: true }] }], invites: [], week: monday } };
      if (q.path === "/friends") return { body: { following: [], followers: [] } };
      if (q.path === "/groups/time") return { body: { ok: true, kept: true } };
      return null;
    }, { url: "/camps/" });
    await p.waitForSelector('#groups-list [data-group-action="reading"]', { timeout: 15000 }).catch(() => {});
    const href = await p.getAttribute('#groups-list [data-group-action="reading"]', "href").catch(() => null);
    chk(href === "/camps/reading/#reading-g1", "Groups: each group has Reading together, to its part of the page", href);
    await ctx.close();
  }
  {
    const { ctx, p } = await open(() => null);
    await settled(p);
    chk(((await p.textContent("#reading-status")) || "").trim() === "Reading together is not ready yet. Try again later." && !(await p.$("#reading-list section")), "a service from before release 66: not ready, said plainly, and nothing else shows");
    await ctx.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (B && built && !API) {
  console.log("\n(accounts off: nothing to open in a browser; E holds that there is no page)");
} else if (built) {
  console.log("\n(BASE_URL not set: the browser checks F are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
