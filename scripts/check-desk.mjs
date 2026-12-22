#!/usr/bin/env node
/* The owner's desk, designed again (release 77; plans/boards.md, "Release
   77, the desk designed again", D.1 A to D.7 A and the owner's notes).
   The account service's own rules for the archive, the count of new
   threads and the owner's notice are tested in
   workers/api/test/desk.test.ts.

   Release 190 (the owner approved the design on November 28, 2026): Today
   is the first place and opens by default, Write a post is a button above
   the places, and Stats is a full-width page with a period and sections;
   see O (Today) and N (Stats) below, and the places in A.

   Node only, on the source and the built site (_site):
     A. The shape (D.1 A, then 190): Write a post as a button, then the
        places (Today, Messages, Chat, Board, Planner, Keyboards, Test coins, Badges, Stats), the list and the
        open item, the places as quiet rows; the lists'
        filters and sort are segmented switches on one line (.seg,
        role="group"); the figures of Stats and of a post are tiles
        (ap-tiles), and the title is the large title (ap-title).
     B. A post's page (D.2 A to D.5 A): the sections The post, Your
        response, Priorities, Linked messages and History, in that order;
        one submit button, Save, in a bar at the foot, with Discard and
        the line that counts the changes, and none of the old four saves;
        every hint a line of its own under its field, named by the
        field's aria-describedby, and none inside a label; the four
        figures; Open on the board a link under the title; Take it down
        last in the post's ⋯ sheet, marked as deleting, and confirmed
        with the typed word delete; Archive in both ⋯ sheets and on the
        thread.
     C. The desk stays off the public site: no page but /desk/ links to
        it, holds a piece of it (data-desk, a desk- id or class, a Desk
        row) or a word of the Desk row; /desk/ is noindex and not in the
        sitemap; the Desk row is drawn at run time only (desk-row.js,
        loaded by social/notice-dot.js), and no template names it.
     D. The service: migration 0048 adds the archive and the owner's
        read mark, and a desk-only board_archive that the public answer
        never reads; the inbox knows the notice "desk"; /inbox/count
        carries `desk` for the owner alone.
     E. What's new has no entry for 77 (check-changelog's NO_ENTRY), and
        CHANGELOG.md records it.
     I. Stats (release 109): a place of its own, with its four figures,
        the chart, the totals and the newest accounts, every number from
        the service: the page holds none and names no email; the service
        answers GET /desk/insights through requireOwner, and reads no
        email or provider's id; no public What's new entry for 109.
     J. Planner (release 126): a place of its own, its week drawn at run
        time and no draft in the page or any script of the site; the
        drafts (workers/api/src/planner/drafts.json) are what
        scripts/build-planner.mjs makes now, 365 days from December 1,
        2026, a theme each by weekday, no emoji, dash or exclamation
        mark, every body ending in a question with its link before it,
        and every link a page of this build (an accounts-only draft, in
        the build with accounts); the service answers through
        requireOwner, and migration 0059 makes one table that names no
        account; no public What's new entry for 126.

   In a browser (BASE_URL), against a stand-in service that answers as
   the owner (never the real one), in either build:
     L. On a computer (1440 x 900) the three columns sit side by side; a
        message opens on the right with the list still beside it, and
        reads as opened; Archive moves it from Open to Archived, and
        Unarchive puts it back.
     P. A post's page: the sections in order; the four figures, each the
        true count (no "under 10" since 22 November 2026); Save off and "Everything is
        saved." until something changes, then "2 changes, not saved.";
        Not planned with no response turns the response's hint into the
        error in place (aria-invalid, and the error is what
        aria-describedby names) and sends nothing; once fixed, one Save
        sends the post and the update, and the bar is back to saved;
        Discard puts back what was loaded.
     T. The post's ⋯ sheet: Archive, Merge, then Take it down last and in
        red; Take it down asks for the typed word delete, stays off for a
        near miss, and takes the post down once typed.
     S. The board: a switch to sort; sorted by Votes each row leads with its
        votes, 3 as 3, and a post past its estimate is
        marked Late; Archive on a post moves it to Archived and
        nothing is sent to the public board.
     W. Write a post shows the board's card for it as it is typed.
     M. On a phone (390 x 844): one screen at a time, the list then the
        item with a way back; every switch is one line (each option's top
        the same) and scrolls inside itself, and the page never scrolls
        sideways; rows are at least 44 px and the text 16 px.
     R. With accounts on, signed in: /inbox/count with `desk` draws a
        Desk row with its count under You (the section page), and a Desk
        section in your picture's menu (Today, and Messages with the
        count); one without `desk` draws neither.
     N. Stats: the stand-in's numbers, at 1440 and at 390, with no
        email and no sideways scroll; for another account the desk's 404
        draws no Stats and no number at all.
     Q. Planner: at 1440 and at 390, a week of the stand-in's drafts with
        their days and themes, Previous off on the first week, controls
        44 px and labeled, and no sideways scroll; Save sends the edit,
        Copy puts "title, blank line, post" on the clipboard, Mark posted
        marks it and Mark not posted takes it back, a draft for accounts
        says so, and Next moves a week on; for another account the
        desk's 404 draws no draft.

   Usage: node scripts/check-desk.mjs
          BASE_URL=http://127.0.0.1:8895 node scripts/check-desk.mjs */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const BASE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, "") : "";

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail && !ok ? "  " + String(detail).slice(0, 400) : ""}`);
}
function die(msg) { console.error("\n" + msg + "\n"); process.exit(2); }
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err && err.message ? err.message : err}`);
  console.log(`\nRUN ABORTED, the counts are partial.\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
});
const src = (rel) => readFileSync(join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const site = (rel) => { try { return readFileSync(join(SITE, rel), "utf8"); } catch { return null; } };

const deskHtml = site("desk/index.html");
if (!deskHtml) die("_site/desk/index.html is missing. Build first.");
const njk = src("src/desk.njk");
const js = src("src/assets/js/pages/desk-page.js");

/* The built page is minified (attributes unquoted and reordered), so it
   is read as a list of tags with their attributes, in order. */
const TAGS = [...deskHtml.matchAll(/<(\/?)([a-zA-Z][\w-]*)\b([^>]*)>/g)].map((m) => {
  const attrs = {};
  for (const a of m[3].matchAll(/([\w:-]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'>]+))?/g)) attrs[a[1].toLowerCase()] = a[2] == null ? "" : a[2].replace(/^["']|["']$/g, "");
  return { close: !!m[1], name: m[2].toLowerCase(), attrs, index: m.index, end: m.index + m[0].length };
});
const byId = (id) => TAGS.find((t) => !t.close && t.attrs.id === id);
const hasClass = (t, c) => !!t && (" " + (t.attrs.class || "") + " ").includes(` ${c} `);
/* The HTML of an element, from its tag to its matching close. */
function inner(t) {
  if (!t) return "";
  let depth = 0;
  for (let i = TAGS.indexOf(t); i < TAGS.length; i++) {
    const x = TAGS[i];
    if (x.name !== t.name) continue;
    if (!x.close) depth++;
    else if (--depth === 0) return deskHtml.slice(t.end, x.index);
  }
  return deskHtml.slice(t.end);
}
const within = (t) => { const s = t ? t.end : 0, e = s + inner(t).length; return TAGS.filter((x) => !x.close && x.index >= s && x.index < e); };
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
/* An element's own words, up to the next tag: the minifier drops the
   optional end tags of p, dt and li. */
const own = (t) => (t ? deskHtml.slice(t.end, deskHtml.indexOf("<", t.end)).replace(/\s+/g, " ").trim() : "");

/* ================================================================ A */
console.log("## A. The shape (D.1 A)");
{
  const [pl, li, it] = ["desk-places", "desk-list-pane", "desk-item-pane"].map(byId);
  chk(!!pl && !!li && !!it && pl.index < li.index && li.index < it.index, "the places, the list and the open item, in that order");
  const placeNames = within(pl).filter((t) => hasClass(t, "desk-place")).map((t) => text(inner(t)));
  chk(placeNames.join(" ") === "Today Messages Chat Board Planner Keyboards Test coins Badges Stats", "the places are Today, Messages, Chat, Board, Planner, Keyboards, Test coins, Badges and Stats, in that order (releases 190 and 307, and the Contributor badge)", placeNames.join(" "));
  const write = byId("desk-write");
  chk(!!write && write.name === "a" && write.attrs.href === "#new" && hasClass(write, "btn") && text(inner(write)) === "Write a post" && !within(pl).some((t) => hasClass(t, "desk-place") && t.attrs["data-place"] === "new") && write.index < within(pl).find((t) => hasClass(t, "desk-place")).index,
    "Write a post is a button above the places, not a place (release 190)");
  const pick = byId("desk-placepick");
  chk(!!pick && pick.name === "button" && pick.attrs["data-opens"] === "desk-places-sheet" && !!byId("desk-places-sheet") && within(byId("desk-places-sheet")).filter((t) => t.attrs["data-sheet-place"]).map((t) => t.attrs["data-sheet-place"]).join() === "today,messages,chat,board,planner,keyboards,testcoins,badges,stats",
    "on a phone the places are one button that opens a list, Today first (no chips)");
  for (const id of ["desk-status-chips", "desk-board-sort", "desk-board-show"]) {
    const t = byId(id);
    chk(hasClass(t, "seg") && hasClass(t, "ap-seg") && t.attrs.role === "group", `${id} is a segmented switch (.seg, ap-seg, one line)`);
  }
  const status = within(byId("desk-status-chips")).filter((t) => t.attrs["data-status"]).map((t) => t.attrs["data-status"]);
  chk(status.join() === "open,answered,closed,archived", "the messages' switch: Open, Answered, Closed and Archived", status.join());
  const sorts = within(byId("desk-board-sort")).filter((t) => t.attrs["data-sort"]).map((t) => t.attrs["data-sort"]);
  chk(sorts.join() === "new,votes,asks,age,size", "the board's sort: Newest, Votes, Asks, Age and Size", sorts.join());
  chk(!TAGS.some((t) => t.name === "select" && t.attrs.id === "desk-board-sort"), "and no Sort by menu");
  /* The Apple way, last of all (24 November 2026). */
  const head = TAGS.find((t) => !t.close && t.name === "header" && hasClass(t, "ap-title"));
  chk(!!head && within(head).some((t) => t.name === "h1" && t.attrs.id === "desk-title"), "the large title holds Desk (ap-title)");
  const placeRows = within(pl).filter((t) => hasClass(t, "desk-place"));
  chk(hasClass(byId("desk-places").parent || within(pl).find((t) => hasClass(t, "desk-places__list")), "glist") && placeRows.length === 9 && placeRows.every((t) => hasClass(t, "glist__row")), "the places are quiet rows (glist)", placeRows.length);
  {
    const t = byId("desk-figures");
    const tiles = within(t).filter((x) => hasClass(x, "ap-tile"));
    chk(!!t && hasClass(t, "ap-tiles") && tiles.length === 4, "desk-figures: four tiles (ap-tiles)", tiles.length);
    chk(hasClass(byId("desk-stats-figures"), "ap-tiles") && within(byId("desk-stats-figures")).every((x) => x === byId("desk-stats-figures")), "the stats' tiles are drawn at run time: none in the page");
  }
  const todayShow = within(byId("desk-today-show")).filter((t) => t.attrs["data-show"]).map((t) => t.attrs["data-show"]);
  chk(hasClass(byId("desk-today-show"), "seg") && hasClass(byId("desk-today-show"), "ap-seg") && byId("desk-today-show").attrs.role === "group" && todayShow.join() === "all,messages,posts" && text(inner(byId("desk-today-title"))) === "Needs you",
    "Today: Needs you, with a three-part segmented control All, Messages and Posts", todayShow.join());
  const css = src("src/assets/css/partials/pages/desk.css");
  chk(/@media \(min-width:64rem\)\{[\s\S]*grid-template-columns:var\(--desk-places\) var\(--desk-list\)/.test(css), "three columns from 64rem");
  chk(/\.desk-seg\{[^}]*grid-auto-flow:column[^}]*grid-auto-columns:minmax\(0,1fr\)/.test(css) && !/\.desk-seg[^{]*\{[^}]*text-overflow/.test(css), "a choice is one line in equal parts across the list, whole (owner, 16 November 2026); a row, a tile and a bar's name show every word, wrapping rather than cut off (owner, November 29, 2026, in place of one line cut with an ellipsis of 28 November)");
  chk(!/\.desk-row__title,\.desk-row__sub\{[^}]*(white-space:nowrap|text-overflow)/.test(css) && !/\.desk-hbar__name\{[^}]*(white-space:nowrap|text-overflow)/.test(css) && !/\.desk-stats \.ap-tile dt[^{]*\{[^}]*(white-space:nowrap|text-overflow)/.test(css), "rows, bars and tiles wrap their words, never cut off");
}

/* ================================================================ B */
console.log("\n## B. A post's page (D.2 A to D.5 A)");
{
  const form = byId("desk-post-form");
  const inForm = within(form);
  const titles = inForm.filter((t) => hasClass(t, "desk-block__title")).map((t) => text(inner(t)));
  chk(titles.join("|") === "The post|Your response|Priorities|Linked messages|How it shows on the board|History",
    "sections: The post, Your response, Priorities, Linked messages, then History (and the card while writing)", titles.join("|"));
  const submits = inForm.filter((t) => t.name === "button" && t.attrs.type === "submit");
  chk(submits.length === 1 && submits[0].attrs.id === "desk-post-save" && text(inner(submits[0])) === "Save", "one submit button, Save", submits.map((s) => s.attrs.id).join());
  const ids = inForm.map((t) => t.attrs.id).filter(Boolean);
  const bar = byId("desk-savebar");
  const barIds = within(bar).map((t) => t.attrs.id);
  chk(!!bar && barIds.join() === "desk-unsaved,desk-discard,desk-post-save" && ids.indexOf("desk-savebar") > ids.indexOf("desk-history"),
    "in a bar at the foot, with the line of changes and Discard", barIds.join());
  chk(!/Add the update|Save the priorities|Add the message/.test(deskHtml), "none of the old saves: Add the update, Save the priorities, Add the message");
  chk(!/field__opt/.test(deskHtml) && !/<label\b(?:(?!<\/label>)[\s\S])*?desk-hint/.test(njk), "no hint inside a label");
  const hints = TAGS.filter((t) => !t.close && hasClass(t, "desk-hint")).map((t) => t.attrs.id);
  const described = new Set(TAGS.flatMap((t) => (t.attrs["aria-describedby"] || "").split(/\s+/)));
  chk(hints.length >= 10 && hints.every((h) => described.has(h)), "every hint is a line of its own, named by its field's aria-describedby", hints.filter((h) => !described.has(h)).join(", "));
  for (const [id, hint] of [["desk-plan-estimate", "Shows on the board and the roadmap."], ["desk-plan-size", "Only you see it."], ["desk-post-response", "Not planned needs one: it is the reason."]]) {
    const field = byId(id);
    const h = byId(field && field.attrs["aria-describedby"]);
    chk(!!h && h.index > field.index && own(h) === hint && h.name === "p", `${id}: "${hint}" on its own line under the field`, own(h));
  }
  const dts = within(byId("desk-figures")).filter((t) => t.name === "dt").map(own);
  chk(dts.join() === "Votes,Asks,Age,Estimate", "four figures: Votes, Asks, Age and Estimate", dts.join());
  const open = byId("desk-post-open");
  chk(!!open && open.name === "a" && text(inner(open)) === "Open on the board" && open.index < byId("desk-figures").index && open.index < form.index, "Open on the board is a link under the title");
  const rows = within(byId("desk-post-more")).filter((t) => hasClass(t, "glist__row"));
  chk(rows.map((r) => r.attrs.id).join() === "desk-post-archive,desk-merge-open,desk-post-delete", "the post's ⋯ sheet: Archive, Merge, then Take it down last", rows.map((r) => r.attrs.id).join());
  chk(hasClass(rows[2], "glist__row--danger") && !rows.slice(0, 2).some((r) => hasClass(r, "glist__row--danger")), "Take it down alone is marked as deleting (red)");
  const take = (/\$\("desk-post-delete"\)\.addEventListener[\s\S]*?confirmModal\(\{([\s\S]*?)\}\);/.exec(js) || [])[1] || "";
  chk(/typed: "delete"/.test(take) && /danger: true/.test(take), "Take it down asks for the typed word delete", take.slice(0, 200));
  const rep = src("src/assets/js/desk/reports.js");
  const rm = (/title: "Remove this run\?"([\s\S]*?)\}\);/.exec(rep) || [])[1] || "";
  chk(/This cannot be undone\./.test(rm) && /typed: "remove"/.test(rm) && /danger: true/.test(rm) && /if \(ok\) remove\(b\);/.test(rep), "Remove on a reported run cannot be undone, so it asks for the typed word remove", rm.slice(0, 200));
  const msgRows = within(byId("desk-more")).filter((t) => hasClass(t, "glist__row"));
  chk(msgRows.some((r) => r.attrs.id === "desk-archive") && !!byId("desk-archive-btn"), "Archive in a message's ⋯ sheet and on the thread");
  const last = msgRows[msgRows.length - 1];
  chk(last && last.attrs.id === "desk-delete" && hasClass(last, "glist__row--danger"), "Delete is last in a message's sheet, marked");
}

/* ================================================================ C */
console.log("\n## C. The desk stays off the public site");
{
  const offenders = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir)) {
      const p = join(dir, e);
      if (statSync(p).isDirectory()) { walk(p); continue; }
      if (!e.endsWith(".html")) continue;
      const rel = relative(SITE, p).replace(/\\/g, "/");
      if (rel === "desk/index.html") continue;
      const h = readFileSync(p, "utf8");
      if (/href="?\/desk\/|data-desk\b|\bid="desk-|class="[^"]*\bdesk-|>\s*Desk\s*</.test(h)) offenders.push(rel);
    }
  };
  walk(SITE);
  chk(offenders.length === 0, "no page but /desk/ links to the desk, holds a piece of it or a Desk row", offenders.slice(0, 5).join(", "));
  const robots = (deskHtml.match(/<meta\b[^>]*\bname=["']?robots["']?[^>]*>/i) || [""])[0];
  chk(/noindex/.test(robots) && !/\/desk\//.test(site("sitemap.xml") || ""), "/desk/ is noindex and not in the sitemap");
  const row = src("src/assets/js/desk-row.js");
  chk(/a\[href="\/you\/messages\/"\]/.test(row) && /data-desk-row/.test(row) && /WHERE IT HOOKS/.test(row), "desk-row.js draws the Desk row after Messages, and says where it hooks");
  chk(/import\("\.\.\/desk-row\.js"\)/.test(src("src/assets/js/social/notice-dot.js")), "loaded only by the dot on You, signed in");
  const templates = [];
  const walkSrc = (dir) => {
    for (const e of readdirSync(dir)) {
      const p = join(dir, e);
      if (statSync(p).isDirectory()) { if (e !== "assets") walkSrc(p); continue; }
      if (/\.(njk|md|js|json)$/.test(e) && !/desk\.njk$/.test(e) && /desk-row|\/desk\//.test(readFileSync(p, "utf8"))) templates.push(relative(ROOT, p));
    }
  };
  walkSrc(join(ROOT, "src"));
  chk(templates.length === 0, "no template or data file names the desk or its row", templates.join(", "));
}

/* ================================================================ D */
console.log("\n## D. The service");
{
  const mig = join(ROOT, "workers/api/migrations/0048_desk_archive.sql");
  const sql = existsSync(mig) ? src("workers/api/migrations/0048_desk_archive.sql") : "";
  chk(/ALTER TABLE messages ADD COLUMN archived_at TEXT/.test(sql) && /ALTER TABLE messages ADD COLUMN owner_read_at TEXT/.test(sql) && /CREATE TABLE IF NOT EXISTS board_archive/.test(sql),
    "migration 0048: the archive and the read mark on messages, and board_archive");
  const board = src("workers/api/src/board/routes.ts");
  const pub = board.slice(board.indexOf("function publicPost"), board.indexOf("async function updatesFor"));
  chk(pub.length > 0 && !/archiv/i.test(pub), "the public answer never reads the archive");
  const inbox = src("workers/api/src/social/inbox.ts");
  chk(/"desk"[^\]]*\] as const/.test(inbox) && /isOwner\(env, user\.id\) \? \{ desk: await unreadCount\(env\) \} : \{\}/.test(inbox), "the inbox's notice \"desk\", and `desk` in its count for the owner alone");
  chk(/case "desk":/.test(src("src/assets/js/pages/inbox-page.js")) && /\/desk\/#\$\{encodeURIComponent\(n\.desk\)\}/.test(src("src/assets/js/pages/inbox-page.js")), "the inbox page says it and opens the thread on the desk");
}

/* ================================================================ E */
console.log("\n## E. What's new and CHANGELOG.md");
{
  chk(!existsSync(join(ROOT, "src/changelog/release-77.md")) && /const NO_ENTRY = \[[^\]]*\b77\b/.test(src("scripts/check-changelog.mjs")), "no public entry for 77, by check-changelog's NO_ENTRY");
  chk(/## Release 77\b/.test(src("CHANGELOG.md")), "CHANGELOG.md records release 77");
}

/* ================================================================ I */
console.log("\n## I. Stats (release 109)");
{
  const view = byId("desk-stats-view");
  chk(!!view && "hidden" in view.attrs && within(byId("desk-cols")).includes(view), "a section of its own in the desk's columns, hidden until the service answers");
  const secs = within(view).filter((t) => t.name === "section" && /^desk-s-/.test(t.attrs.id || "")).map((t) => t.attrs.id);
  chk(secs.join() === "desk-s-accounts,desk-s-activity,desk-s-back,desk-s-first,desk-s-features,desk-s-signin,desk-s-off,desk-s-competing,desk-s-together,desk-s-newest",
    "the sections, in the design's order: Accounts, Activity, Do they come back?, First week, Features used, How people sign in, Switches turned off, Competing, Together, Newest accounts (release 190)", secs.join());
  const per = within(byId("desk-stats-period")).filter((t) => t.attrs["data-days"]).map((t) => `${t.attrs["data-days"]}:${text(inner(t))}`);
  chk(hasClass(byId("desk-stats-period"), "seg") && byId("desk-stats-period").attrs.role === "group" && per.join() === "7:7 days,30:30 days,90:90 days,365:Year", "a period switch: 7 days, 30 days, 90 days, Year", per.join());
  chk(!!byId("desk-joined-chart") && !!byId("desk-active-chart") && !!byId("desk-cohort") && !!byId("desk-newest"), "the charts (new accounts, active accounts), the cohort table and the newest accounts");
  chk(!/email|@/i.test(text(inner(view))), "the section names no email");
  const ins = src("workers/api/src/messages/insights.ts") + "\n" + src("workers/api/src/messages/insights-use.ts");
  const code = ins.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  chk(/await requireOwner\(request, env, ctx\)/.test(code) && /pathname === "\/desk\/insights"\) return deskInsights\(/.test(src("workers/api/src/index.ts")), "GET /desk/insights answers the owner alone (requireOwner, 404 to anyone else)");
  /* Release 190 counts the ways in by the provider's name (identities.provider), as a number
     of accounts: never an address or a provider's id (the owner approved the design on 28 November 2026). */
  chk(!/provider_user_id|\bu\.email\b|\bemail\s*(,|\bFROM\b)|SELECT\s+email/i.test(code), "and reads no email or provider's id: only a provider's name, counted");
  chk(!existsSync(join(ROOT, "src/changelog/release-190.md")) && /const NO_ENTRY = \[[^\]]*\b190\b/.test(src("scripts/check-changelog.mjs")) && /## Release 190\b/.test(src("CHANGELOG.md")), "release 190: no public What's new entry (the desk stays off the public site), and CHANGELOG.md records it");
  chk(!existsSync(join(ROOT, "src/changelog/release-109.md")) && /const NO_ENTRY = \[[^\]]*\b109\b/.test(src("scripts/check-changelog.mjs")), "no public What's new entry for 109, by check-changelog's NO_ENTRY (the desk stays off the public site)");
  chk(/## Release 109\b/.test(src("CHANGELOG.md")), "CHANGELOG.md records release 109");
  const insJs = js.slice(js.indexOf("---- stats"), js.indexOf("---- the address"));
  chk(insJs.length > 0 && !/innerHTML/.test(insJs), "the handles are drawn with textContent only");
}

/* ================================================================ J */
console.log("\n## J. Planner (release 126)");
const DRAFTS = JSON.parse(src("workers/api/src/planner/drafts.json"));
const ACCOUNTS_BUILD = /<meta\b[^>]*\bname=["']?gt-api["']?/i.test(site("settings/index.html") || "");
{
  const view = byId("desk-planner-view");
  chk(!!view && "hidden" in view.attrs && within(byId("desk-cols")).includes(view), "a section of its own in the desk's columns, hidden until the service answers");
  chk(!!byId("desk-plan-days") && inner(byId("desk-plan-days")).trim() === "", "its list of days is empty in the page: the week is drawn from the service");
  const nav = ["desk-plan-prev", "desk-plan-now", "desk-plan-next"].map((id) => text(inner(byId(id))));
  chk(nav.join("|") === "Previous|Today|Next", "Previous, Today and Next move a week at a time", nav.join("|"));
  /* No draft in the page, nor in any script the site serves. */
  const sample = [0, 1, 2, 3, 4, 5, 6, 100, 200, 364].map((i) => DRAFTS[i].title);
  const scripts = [];
  const walk = (dir) => { for (const f of readdirSync(dir)) { const p = join(dir, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(m?js|json|html)$/.test(f)) scripts.push(p); } };
  walk(join(SITE, "assets"));
  walk(join(SITE, "data"));
  const leaked = [join(SITE, "desk/index.html"), ...scripts].filter((f) => { const t = readFileSync(f, "utf8"); return sample.some((x) => t.includes(x)); });
  chk(!leaked.length, "no draft is in the desk page or in any script or data file the site serves", leaked.map((f) => relative(ROOT, f)).join(", "));

  const r = spawnSync(process.execPath, [join(ROOT, "scripts/build-planner.mjs"), "--check"], { encoding: "utf8" });
  chk(r.status === 0, "drafts.json is what scripts/build-planner.mjs makes now (npm run build-planner)", (r.stderr || r.stdout).trim());
  const start = Date.parse("2026-12-01T00:00:00Z");
  const want = { 1: ["challenge"], 2: ["tip"], 3: ["text"], 4: ["know"], 5: ["new"], 6: ["thread"], 0: ["hour", "poll"] };
  const bad = [];
  DRAFTS.forEach((d, i) => {
    if (d.day !== new Date(start + i * 86400000).toISOString().slice(0, 10)) bad.push(`${d.day}: out of order`);
    if (!want[new Date(`${d.day}T12:00:00Z`).getUTCDay()].includes(d.theme)) bad.push(`${d.day}: theme ${d.theme}`);
    for (const t of [d.title, d.body]) if (/\p{Extended_Pictographic}|[\u2013\u2014!]/u.test(t)) bad.push(`${d.day}: an emoji, a dash or an exclamation mark`);
    const parts = d.body.split("\n\n");
    if (!/\?$/.test(d.body) || parts[parts.length - 2] !== `https://guerillatype.com${d.link}`) bad.push(`${d.day}: not words, link, question`);
    if (d.theme === "hour" && !d.accounts) bad.push(`${d.day}: the weekly hour not marked for accounts`);
  });
  chk(DRAFTS.length === 365 && !bad.length, "365 drafts from December 1, 2026, a theme each by weekday, each its words, its link and a question, with no emoji, dash or exclamation mark", bad.slice(0, 5).join(" | "));
  /* Every link a page of this build, and its anchor there. */
  const missing = [];
  for (const d of DRAFTS) {
    if (d.accounts && !ACCOUNTS_BUILD) continue;
    const u = new URL(d.link, "https://guerillatype.com");
    const html = site(u.pathname.replace(/^\//, "") + (u.pathname.endsWith("/") ? "index.html" : ""));
    if (html == null) missing.push(`${d.day} ${d.link}`);
    else if (u.hash && !new RegExp(`\\bid="?${u.hash.slice(1)}["\\s>]`).test(html)) missing.push(`${d.day} ${d.link} (no anchor)`);
  }
  chk(!missing.length, `every link is a page of this build${ACCOUNTS_BUILD ? ", the accounts-only ones included" : " (the accounts-only ones are checked in the build with accounts)"}`, [...new Set(missing)].slice(0, 6).join(" | "));

  const routes = src("workers/api/src/planner/routes.ts");
  const code = routes.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  const handlers = [...code.matchAll(/export async function (\w+)\([^)]*\)[^{]*\{([\s\S]*?)\n\}/g)];
  const index = src("workers/api/src/index.ts");
  chk(handlers.length === 3 && handlers.every((h) => /await requireOwner\(request, env, ctx\)/.test(h[2])) &&
    /pathname === "\/desk\/planner"\) return deskPlanner\(/.test(index) && /"\/desk\/planner\/:day"/.test(index) && /"\/desk\/planner\/:day\/posted"/.test(index),
  "GET, PUT and posted answer the owner alone (requireOwner, 404 to anyone else)", handlers.map((h) => h[1]).join(", "));
  chk(!/email|identities|provider|users/i.test(code), "and read no account, email or provider's id");
  const mig = src("workers/api/migrations/0059_planner.sql").replace(/--.*$/gm, "");
  chk(/CREATE TABLE IF NOT EXISTS planner_days/.test(mig) && (mig.match(/CREATE TABLE/g) || []).length === 1 && !/user|account|email/i.test(mig), "migration 0059 makes planner_days alone, which names no account");
  chk(!existsSync(join(ROOT, "src/changelog/release-126.md")) && /const NO_ENTRY = \[[^\]]*\b126\b/.test(src("scripts/check-changelog.mjs")), "no public What's new entry for 126, by check-changelog's NO_ENTRY");
  chk(/## Release 126\b/.test(src("CHANGELOG.md")), "CHANGELOG.md records release 126");
  const planJs = js.slice(js.indexOf("---- planner"), js.indexOf("---- the address"));
  chk(planJs.length > 0 && !/innerHTML/.test(planJs), "the drafts are drawn with textContent and value only");
}

if (!BASE) {
  console.log(`\n${pass} passed, ${fail} failed   (node only; set BASE_URL for the browser half)`);
  process.exit(fail ? 1 : 0);
}

/* ================================================================ browser */
const { chromium } = await import("./lib/gate-browser.mjs");
const MSG_API = ((/data-messages-api="?([^"\s>]+)/.exec(deskHtml) || [])[1] || "").replace(/\/$/, "");
const apiTag = ((site("settings/index.html") || "").match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0] || "";
const API = ((/\bcontent=["']?([^"'\s>]+)/.exec(apiTag) || [])[1] || "").replace(/\/$/, "");
if (!MSG_API) die("/desk/ names no account service (data-messages-api).");
const browser = await chromium.launch();
const errors = [];
const DAY = 86400000;
/* With SHOTS set, the pages are drawn dark at twice the size, for the screenshots. */
const SHOT_LOOK = process.env.SHOTS ? { colorScheme: "dark", deviceScaleFactor: 2 } : {};
const iso = (ms) => new Date(Date.now() - ms).toISOString();

/* A stand-in service that answers as the owner, and keeps what is sent. */
function standIn() {
  const s = {
    sent: [],
    messages: [
      { id: "msgAAAAAAAA1", ref: "M-4821", topic: "problem", title: "The cursor jumps back after Space", status: "open", at: iso(2 * 3600000), updated: iso(2 * 3600000), fields: { what_happened: "The cursor jumps back after Space." }, posts: [], left: 5, handle: null, unread: true, archived: false, security: false },
      { id: "msgBBBBBBBB2", ref: "M-4817", topic: "idea", title: "Dictation more slowly", status: "open", at: iso(5 * 3600000), updated: iso(5 * 3600000), fields: { idea: "Dictation more slowly." }, posts: [], left: 5, handle: null, unread: false, archived: false, security: false },
    ],
    posts: [
      { n: 14, board: "ideas", title: "Dvorak lessons", summary: "Lessons for the Dvorak layout.", status: "planned", labels: ["lessons"], response: "", changelog: null, at: iso(21 * DAY), updated: iso(DAY), votes: 34, asks: 12, responded: false, followers: 3, size: "medium", estimate: "2026-12", estimatePassed: false, message: null, archived: false, askMessages: [], updates: [{ at: iso(2 * DAY), status: "planned", body: null }] },
      { n: 15, board: "problems", title: "Caret jumps in Zen mode", summary: "It jumps.", status: "building", labels: [], response: "", changelog: null, at: iso(9 * DAY), updated: iso(DAY), votes: 21, asks: 3, responded: true, followers: 0, size: "small", estimate: "2026-01", estimatePassed: true, message: null, archived: false, askMessages: [], updates: [] },
      { n: 16, board: "type", title: "More sea shanties", summary: "Shanties.", status: "review", labels: [], response: "", changelog: null, at: iso(40 * DAY), updated: iso(DAY), votes: 3, asks: 0, responded: false, followers: 0, size: null, estimate: null, estimatePassed: false, message: null, archived: false, askMessages: [], updates: [] },
    ],
  };
  /* GET /desk/insights, as the service answers it (release 109, and 190's fields). */
  const today = new Date();
  const dayStr = (n) => new Date(today.getTime() - n * DAY).toISOString().slice(0, 10);
  const mondayOf = (ms) => new Date(ms - ((new Date(ms).getUTCDay() + 6) % 7) * DAY).toISOString().slice(0, 10);
  const statsFor = (days) => ({
    at: today.toISOString(),
    days,
    accounts: 1234,
    joined: Array.from({ length: days }, (_, i) => ({ day: dayStr(days - 1 - i), n: i === days - 3 ? 17 : i % 5 })),
    active: { day: 87, week: 412, month: 905 },
    activePeriod: 1000 + days,
    accountsMore: { newDay: 7, newWeek: 31, newPeriod: 96, publicPage: 1102, notifying: 388 },
    totals: { runs: 5678, duels: 41, openDuels: 9, groups: 23, invitesUsed: 31, pushDevices: 12, boardVotes: 345, leagues: 402, inbox: { race: 1100, reactions: 210, runs: 98, duels: 77, suggestions: 15, posts: 1150, boards: 8 } },
    retention: {
      daily: Array.from({ length: 90 }, (_, i) => ({ day: dayStr(89 - i), n: 100 + (i % 17) * 5 })),
      weekly: Array.from({ length: 13 }, (_, i) => ({ week: mondayOf(today.getTime() - (12 - i) * 7 * DAY), n: 400 + i * 10 })),
      back: { nextDay: { n: 120, share: 0.38 }, week: { n: 100, share: 0.52 }, after30: { n: 80, share: 0.073 } },
      daysPerWeek: 2.4,
      cohorts: Array.from({ length: 8 }, (_, i) => ({ week: mondayOf(today.getTime() - (7 - i) * 7 * DAY), n: i === 3 ? 0 : 40 + i, shares: Array.from({ length: 8 }, (_, k) => (k > 7 - i ? null : k === 0 ? 1 : Math.max(0.05, 0.5 - k * 0.06))) })),
    },
    firstWeek: { days: Math.min(days, 30), n: 200, items: [{ key: "run", n: 82 }, { key: "friend", n: 44 }, { key: "camp", n: 28 }, { key: "duel", n: 22 }, { key: "notifications", n: 18 }, { key: "vote", n: 10 }] },
    features: { days: Math.min(days, 30), n: 800, items: [{ key: "boards", n: 384 }, { key: "friends", n: 232 }, { key: "duels", n: 144 }, { key: "camps", n: 128 }, { key: "trading", n: 56 }, { key: "votes", n: 70 }] },
    signIn: { google: 714, github: 136, link: 296, passkey: 86 },
    off: { optOuts: { public_page: 111, rating: 74, known: 30, leagues: 49, boards: 49, camp_totals: 12 }, inbox: { race: 134, reactions: 20, runs: 10, duels: 8, suggestions: 3, posts: 80, boards: 2 } },
    together: { friendships: 1920, camps: 88, trades: 131, votes: 2406 },
    newest: [
      { handle: "BraveFinch", joined: iso(DAY).slice(0, 10), synced: iso(2 * 3600000) },
      { handle: "QuietOtter", joined: iso(3 * DAY).slice(0, 10), synced: null },
    ],
  });
  s.stats = statsFor(30);
  s.statsFor = statsFor;
  const full = (p) => ({ ...p, plan: { size: p.size, notes: p.notes || "", estimate: p.estimate, estimatePassed: p.estimatePassed } });
  s.plan = {};
  const planned = (d) => {
    const e = s.plan[d.day] || {};
    const title = e.title ?? d.title, body = e.body ?? d.body;
    return { ...d, accounts: !!d.accounts, title, body, edited: title !== d.title || body !== d.body, draft: { title: d.title, body: d.body }, posted: e.posted || null };
  };
  s.handle = async (r) => {
    const req = r.request();
    const u = new URL(req.url());
    const h = { "access-control-allow-origin": new URL(BASE).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
    if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: h });
    const body = req.postData() ? JSON.parse(req.postData()) : null;
    const m = req.method(), p = u.pathname;
    s.sent.push(`${m} ${p}`);
    const ok = (b) => r.fulfill({ status: 200, contentType: "application/json", headers: h, body: JSON.stringify(b) });
    const no = () => r.fulfill({ status: 404, contentType: "application/json", headers: h, body: '{"error":"not_found","message":"No such endpoint."}' });
    let x;
    if (p === "/auth/me") return ok({ user: s.notOwner ? { id: "other-2", handle: "Other-002" } : { id: "owner-1", handle: "Owner-001" } });
    if (s.notOwner && p.startsWith("/desk/")) return no();
    if (p === "/desk/insights") {
      const d = Number(u.searchParams.get("days") || 30);
      if (s.asked) s.asked.push(d);
      if (s.noMore) { const { accountsMore, firstWeek, features, signIn, off, together, retention, activePeriod, ...old } = statsFor(d); return ok(old); }
      return ok(d === 30 ? s.stats : statsFor(d));
    }
    if (p === "/desk/count") return ok({ unread: s.messages.filter((q) => q.unread && !q.archived).length, open: 2, ...(s.review ? { review: s.review.length } : {}) });
    if (p === "/desk/messages") {
      const st = u.searchParams.get("status") || "active";
      const list = s.messages.filter((q) => (st === "archived" ? q.archived : !q.archived && (st === "active" ? q.status !== "closed" : st === "all" || q.status === st)));
      const counts = { open: 0, answered: 0, closed: 0, archived: 0 };
      for (const q of s.messages) counts[q.archived ? "archived" : q.status]++;
      return ok({ messages: list, counts });
    }
    if ((x = /^\/desk\/messages\/([^/]+)(\/archive)?$/.exec(p))) {
      const q = s.messages.find((y) => y.id === x[1]);
      if (!q) return no();
      if (x[2]) q.archived = m === "POST";
      else q.unread = false;
      return ok({ message: q });
    }
    if (p === "/desk/board") return ok({ posts: s.posts.map((q) => ({ ...q, summary: undefined })) });
    if ((x = /^\/desk\/board\/(\d+)(\/[a-z]+)?$/.exec(p))) {
      const q = s.posts.find((y) => y.n === Number(x[1]));
      if (!q) return r.fulfill({ status: 404, contentType: "application/json", headers: h, body: '{"error":"no_post","message":"That post is not on the board."}' });
      if (!x[2] && m === "DELETE") { s.posts = s.posts.filter((y) => y !== q); return ok({ ok: true }); }
      if (!x[2] && m === "PUT") Object.assign(q, body);
      if (x[2] === "/archive") q.archived = m === "POST";
      if (x[2] === "/updates") q.updates.unshift({ at: new Date().toISOString(), status: null, body: body.text });
      if (x[2] === "/plan") Object.assign(q, { size: body.size, notes: body.notes, estimate: body.estimate });
      return ok({ post: full(q) });
    }
    /* The Planner (release 126), as the service answers it: the real
       drafts, with what was saved here. */
    if (p === "/desk/planner") {
      /* Today asks for this week from its Monday on the real date; pinned, the answer is the week of the stand-in's own today. */
      const from = s.pinWeek || u.searchParams.get("from"), n = Number(u.searchParams.get("days") || 7);
      const to = new Date(Date.parse(`${from}T00:00:00Z`) + (n - 1) * DAY).toISOString().slice(0, 10);
      return ok({ today: "2026-12-03", from, days: n, first: DRAFTS[0].day, last: DRAFTS[DRAFTS.length - 1].day, drafts: DRAFTS.filter((d) => d.day >= from && d.day <= to).map(planned) });
    }
    if ((x = /^\/desk\/planner\/(\d{4}-\d{2}-\d{2})(\/posted)?$/.exec(p))) {
      const d = DRAFTS.find((y) => y.day === x[1]);
      if (!d) return r.fulfill({ status: 404, contentType: "application/json", headers: h, body: '{"error":"no_draft","message":"There is no draft for that day."}' });
      const e = s.plan[d.day] || (s.plan[d.day] = {});
      if (x[2]) e.posted = m === "POST" ? e.posted || new Date().toISOString() : null;
      else Object.assign(e, { title: body.title.trim(), body: body.body.trim() });
      return ok({ draft: planned(d) });
    }
    /* Runs to review (release 246, workers/api/src/lb/review.ts). */
    if (p === "/desk/review") return ok({ runs: s.review || [] });
    if ((x = /^\/desk\/review\/([^/]+)$/.exec(p)) && m === "POST") {
      s.review = (s.review || []).filter((y) => y.id !== x[1]);
      return ok({ ok: true, cleared: !!body.clear });
    }
    if (p === "/inbox/count") return ok({ unseen: 0, groups: 0, ...(s.desk != null ? { desk: s.desk } : {}) });
    return no();
  };
  return s;
}

const onDesk = async (p, hash = "") => {
  await p.goto(BASE + "/desk/" + hash, { waitUntil: "load" });
  await p.waitForFunction(() => !document.getElementById("desk-cols").hidden, null, { timeout: 10000 });
};
const box = (p, sel) => p.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });

try {
  /* ---------------------------------------------------------------- L */
  console.log("\n## L. On a computer: three columns, a message, the archive");
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`desk: ${String(e).slice(0, 200)}`));
  const s = standIn();
  await p.route(`${MSG_API}/**`, s.handle);
  await onDesk(p, "#messages");
  await p.waitForFunction(() => document.querySelectorAll("#desk-list a.desk-row").length === 2, null, { timeout: 8000 }).catch(() => {});
  const [a, b, c] = [await box(p, "#desk-places"), await box(p, "#desk-list-pane"), await box(p, "#desk-item-pane")];
  chk(a.x < b.x && b.x < c.x && Math.abs(a.y - b.y) < 4 && Math.abs(b.y - c.y) < 20 && c.w > 400, "the places, the list and the open item side by side", JSON.stringify([a, b, c]));
  chk(await p.isVisible("#desk-empty"), "with nothing open yet, the right column says to choose");
  if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + "/desk-1440.png" });
  chk(await p.$eval('#desk-list a.desk-row[href="#msgAAAAAAAA1"]', (e) => e.classList.contains("desk-row--new")), "a message not yet opened shows as new");
  await p.click('#desk-list a.desk-row[href="#msgAAAAAAAA1"]');
  await p.waitForFunction(() => document.getElementById("desk-thread").dataset.id === "msgAAAAAAAA1" && !document.getElementById("desk-thread").hidden, null, { timeout: 8000 });
  chk(await p.isVisible("#desk-list-pane") && await p.isVisible("#desk-thread"), "a message opens on the right, with the list still beside it");
  await p.waitForFunction(() => !document.querySelector('#desk-list a.desk-row[href="#msgAAAAAAAA1"]').classList.contains("desk-row--new"), null, { timeout: 5000 }).catch(() => {});
  chk(!(await p.$eval('#desk-list a.desk-row[href="#msgAAAAAAAA1"]', (e) => e.classList.contains("desk-row--new"))), "and reads as opened");
  chk(await p.isVisible("#desk-archive-btn") && (await p.textContent("#desk-archive-btn")).trim() === "Archive", "Archive is an action on the thread");
  await p.click("#desk-archive-btn");
  await p.waitForFunction(() => !document.querySelector('#desk-list a.desk-row[href="#msgAAAAAAAA1"]'), null, { timeout: 5000 }).catch(() => {});
  chk(s.sent.includes("POST /desk/messages/msgAAAAAAAA1/archive") && !(await p.$('#desk-list a.desk-row[href="#msgAAAAAAAA1"]')), "Archive takes it out of Open");
  await p.click('#desk-status-chips [data-status="archived"]');
  await p.waitForFunction(() => !!document.querySelector('#desk-list a.desk-row[href="#msgAAAAAAAA1"]'), null, { timeout: 5000 }).catch(() => {});
  chk(!!(await p.$('#desk-list a.desk-row[href="#msgAAAAAAAA1"]')), "and into Archived");
  await p.click("#desk-more-open");
  await p.waitForSelector("#desk-more[open]", { timeout: 5000 });
  chk((await p.textContent("#desk-archive")).trim() === "Unarchive", "the ⋯ sheet offers Unarchive");
  await p.click("#desk-archive");
  await p.click('#desk-status-chips [data-status="open"]');
  await p.waitForFunction(() => !!document.querySelector('#desk-list a.desk-row[href="#msgAAAAAAAA1"]'), null, { timeout: 5000 }).catch(() => {});
  chk(s.sent.includes("DELETE /desk/messages/msgAAAAAAAA1/archive") && !!(await p.$('#desk-list a.desk-row[href="#msgAAAAAAAA1"]')), "Unarchive puts it back in Open");

  /* ---------------------------------------------------------------- P */
  console.log("\n## P. A post's page: sections, figures, one Save, hints");
  await p.goto(BASE + "/desk/#post=14", { waitUntil: "load" });
  await p.waitForFunction(() => document.getElementById("desk-post-view").dataset.n === "14" && !document.getElementById("desk-post-view").hidden, null, { timeout: 8000 });
  const titles = await p.$$eval("#desk-post-form .desk-block:not([hidden]) .desk-block__title", (hs) => hs.map((h) => h.textContent.trim()));
  chk(titles.join("|") === "The post|Your response|Priorities|Linked messages|History", "the sections, in order", titles.join("|"));
  const figs = await p.$$eval("#desk-figures > div", (ds) => ds.map((d) => `${d.querySelector("dt").textContent}: ${d.querySelector("dd").textContent}`));
  chk(figs[0] === "Votes: 34" && figs[1] === "Asks: 12" && figs[2] === "Age: 3 weeks" && /^Estimate: December 2026$/.test(figs[3]), "the four figures at the top", figs.join(" | "));
  chk(await p.isVisible("#desk-post-open") && (await p.getAttribute("#desk-post-open", "href")) === "/board/14/", "Open on the board, a link under the title");
  const hist = await p.$$eval("#desk-history li", (ls) => ls.map((l) => l.textContent));
  chk(hist.length === 2 && /Status: Planned/.test(hist[0]) && /Published/.test(hist[1]), "History, newest first, at the end", hist.join(" | "));
  chk(await p.isDisabled("#desk-post-save") && (await p.textContent("#desk-unsaved")) === "Everything is saved.", "Save is off, and the bar says everything is saved");
  await p.fill("#desk-post-title", "Dvorak lessons, all of them");
  await p.fill("#desk-update-text", "The home row is done.");
  chk((await p.textContent("#desk-unsaved")) === "2 changes, not saved." && !(await p.isDisabled("#desk-post-save")), "two changes: the bar counts them", await p.textContent("#desk-unsaved"));
  await p.selectOption("#desk-post-status", "not_planned");
  const before = s.sent.length;
  await p.click("#desk-post-save");
  const err = await p.evaluate(() => {
    const r = document.getElementById("desk-post-response");
    const h = document.getElementById(r.getAttribute("aria-describedby"));
    return { invalid: r.getAttribute("aria-invalid"), hint: h.textContent, error: h.classList.contains("desk-hint--error"), focus: document.activeElement === r };
  });
  chk(err.invalid === "true" && err.error && /^Not planned needs a reason\. Write one here\.$/.test(err.hint) && err.focus, "Not planned with no response: the hint turns into the error in place", JSON.stringify(err));
  chk(s.sent.length === before, "and nothing is sent");
  await p.fill("#desk-post-response", "Another layout is not planned this year.");
  const restored = await p.$eval("#desk-post-response-hint", (h) => h.textContent);
  chk(restored === "Not planned needs one: it is the reason.", "writing a response puts the hint back", restored);
  await p.click("#desk-post-save");
  await p.waitForFunction(() => document.getElementById("desk-status").textContent === "Saved.", null, { timeout: 8000 }).catch(() => {});
  const sentNow = s.sent.slice(before);
  chk(sentNow.filter((x) => x === "PUT /desk/board/14").length === 1 && sentNow.includes("POST /desk/board/14/updates") && !sentNow.includes("PUT /desk/board/14/plan"),
    "one Save sends the post and the update, and nothing unchanged", sentNow.join(", "));
  chk((await p.textContent("#desk-unsaved")) === "Everything is saved." && /The home row is done\./.test(await p.textContent("#desk-history")), "then the bar is saved, and the update is in History");
  await p.fill("#desk-plan-notes", "Ask the class.");
  await p.click("#desk-discard");
  await p.waitForFunction(() => document.getElementById("desk-unsaved").textContent === "Everything is saved.", null, { timeout: 5000 }).catch(() => {});
  chk((await p.inputValue("#desk-plan-notes")) === "", "Discard puts back what was loaded");

  /* ---------------------------------------------------------------- T */
  console.log("\n## T. The post's ⋯ sheet, and Take it down");
  await p.click("#desk-more-open");
  await p.waitForSelector("#desk-post-more[open]", { timeout: 5000 });
  const sheet = await p.$$eval("#desk-post-more .glist__row", (rs) => rs.map((r) => ({ t: r.textContent.trim(), color: getComputedStyle(r).color })));
  const ink = await p.$eval("#desk-post-archive", (r) => getComputedStyle(r).color);
  chk(sheet.map((x) => x.t).join("|") === "Archive|Merge into another post|Take it down", "Archive, Merge, then Take it down last", sheet.map((x) => x.t).join("|"));
  chk(sheet[2] && sheet[2].color !== ink && /^rgb\((1[5-9]\d|2\d\d), ?\d{1,2}, ?\d{1,2}\)$|^rgb\((2[0-5]\d), ?1[0-5]\d, ?1[0-5]\d\)$/.test(sheet[2].color), "in red", sheet[2] && sheet[2].color);
  await p.click("#desk-post-delete");
  await p.waitForSelector("#confirm-modal[open]", { timeout: 5000 });
  const armed = await p.evaluate(() => document.querySelector("#confirm-modal [data-ok]").getAttribute("aria-disabled"));
  chk(armed === "true" && /Take down "Dvorak lessons, all of them"\?/.test(await p.textContent("#confirm-modal")), "Take it down asks for the typed word first", armed);
  await p.fill("#confirm-modal-typed", "Delete");
  await p.click("#confirm-modal [data-ok]", { force: true });
  chk(!s.sent.includes("DELETE /desk/board/14"), "a near miss does nothing");
  await p.fill("#confirm-modal-typed", "delete");
  await p.click("#confirm-modal [data-ok]");
  await p.waitForFunction(() => location.hash === "#board", null, { timeout: 8000 }).catch(() => {});
  chk(s.sent.includes("DELETE /desk/board/14") && new URL(p.url()).hash === "#board", "the word typed, the post is taken down");

  /* ---------------------------------------------------------------- S */
  console.log("\n## S. The board: the sort, the figure first, Late, the archive");
  await p.waitForFunction(() => document.querySelectorAll("#desk-board-list a.desk-row").length === 2, null, { timeout: 8000 }).catch(() => {});
  await p.click('#desk-board-sort [data-sort="votes"]');
  const rowsV = await p.$$eval("#desk-board-list a.desk-row", (as) => as.map((a) => ({ lead: a.querySelector(".desk-row__lead").firstChild.textContent, late: !!a.querySelector(".desk-pill--late"), t: a.querySelector(".desk-row__title").textContent })));
  chk(rowsV.length === 2 && rowsV[0].lead === "21" && rowsV[1].lead === "3", "sorted by Votes, each row leads with its votes, 3 as 3", JSON.stringify(rowsV));
  chk(rowsV[0].late && !rowsV[1].late, "a post past its estimate is marked Late");
  chk((await p.getAttribute('#desk-board-sort [data-sort="votes"]', "aria-pressed")) === "true", "the option pressed says which sort");
  await p.click('#desk-board-list a.desk-row[href="#post=16"]');
  await p.waitForFunction(() => document.getElementById("desk-post-view").dataset.n === "16", null, { timeout: 8000 });
  await p.click("#desk-more-open");
  await p.waitForSelector("#desk-post-more[open]", { timeout: 5000 });
  await p.click("#desk-post-archive");
  await p.waitForFunction(() => !document.querySelector('#desk-board-list a.desk-row[href="#post=16"]'), null, { timeout: 5000 }).catch(() => {});
  chk(s.sent.includes("POST /desk/board/16/archive") && !(await p.$('#desk-board-list a.desk-row[href="#post=16"]')), "Archive takes a post out of the desk's list");
  await p.click('#desk-board-show [data-show="archived"]');
  chk(!!(await p.$('#desk-board-list a.desk-row[href="#post=16"]')), "and into Archived");
  chk(!s.sent.some((x) => /^(PUT|POST|DELETE) \/board\//.test(x)), "nothing is sent to the public board");

  /* ---------------------------------------------------------------- W */
  console.log("\n## W. Write a post, with its card");
  await p.click("#desk-write");
  await p.waitForFunction(() => !document.getElementById("desk-preview").hidden, null, { timeout: 5000 });
  await p.fill("#desk-post-title", "A speed graph for each lesson");
  await p.fill("#desk-post-summary", "See how fast you typed each stage.");
  const card = await p.evaluate(() => ({ t: document.getElementById("desk-card-title").textContent, s: document.getElementById("desk-card-summary").textContent, st: document.getElementById("desk-card-status").textContent }));
  chk(card.t === "A speed graph for each lesson" && card.s === "See how fast you typed each stage." && card.st === "Planned", "the board's card shows the post as it is typed", JSON.stringify(card));
  chk((await p.textContent("#desk-post-save")) === "Publish" && (await p.textContent("#desk-unsaved")) === "Not published.", "the bar says Not published, with Publish");
  await ctx.close();

  /* ---------------------------------------------------------------- M */
  console.log("\n## M. On a phone: one screen at a time, switches on one line");
  const pc = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true });
  const q = await pc.newPage();
  q.on("pageerror", (e) => errors.push(`phone: ${String(e).slice(0, 200)}`));
  const s2 = standIn();
  await q.route(`${MSG_API}/**`, s2.handle);
  await onDesk(q, "#messages");
  await q.waitForFunction(() => document.querySelectorAll("#desk-list a.desk-row").length === 2, null, { timeout: 8000 }).catch(() => {});
  const lineOf = (sel) => q.$$eval(`${sel} > *`, (cs) => [...new Set(cs.map((c) => Math.round(c.getBoundingClientRect().top)))].length);
  chk(await q.isVisible("#desk-list-pane") && !(await q.isVisible("#desk-item-pane")), "the list alone");
  /* The owner, 16 November 2026: a choice fills the list's width in
     equal parts on one line, every label whole, and Kind is a row of
     its own under it. */
  const fits = (sel) => q.$eval(sel, (g) => { const r = g.getBoundingClientRect(), p = g.parentElement.getBoundingClientRect(); const opts = [...g.children]; return { fill: Math.abs(r.width - p.width) < 2, whole: opts.every((o) => o.scrollWidth <= o.clientWidth + 1), scroll: g.scrollWidth <= g.clientWidth + 1 }; });
  const st = await fits("#desk-status-chips");
  chk((await lineOf("#desk-status-chips")) === 1 && st.fill && st.whole && st.scroll, "the status switch is one line across the list, every label whole", JSON.stringify(st));
  const kindBelow = await q.evaluate(() => document.getElementById("desk-kind-open").getBoundingClientRect().top >= document.getElementById("desk-status-chips").getBoundingClientRect().bottom);
  chk(kindBelow, "and Kind is a row of its own under them");
  if (process.env.SHOTS) await q.screenshot({ path: process.env.SHOTS + "/desk-list-390.png" });
  const wide = await q.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  chk(wide.doc <= wide.win, "the page never scrolls sideways", JSON.stringify(wide));
  const rowH = await q.$$eval("#desk-list a.desk-row", (as) => Math.min(...as.map((a) => a.getBoundingClientRect().height)));
  const font = await q.$eval("#desk-list .desk-row__title", (e) => parseFloat(getComputedStyle(e).fontSize));
  chk(rowH >= 44 && font >= 16, "rows at least 44 px, text 16 px", `${rowH} ${font}`);
  await q.click('#desk-list a.desk-row[href="#msgBBBBBBBB2"]');
  await q.waitForFunction(() => document.getElementById("desk-thread").dataset.id === "msgBBBBBBBB2" && !document.getElementById("desk-thread").hidden, null, { timeout: 8000 });
  chk(!(await q.isVisible("#desk-list-pane")) && await q.isVisible("#desk-back"), "then the message alone, with a way back");
  await q.click("#desk-back");
  await q.waitForFunction(() => document.querySelector(".desk-page").dataset.screen === "list", null, { timeout: 5000 }).catch(() => {});
  chk(await q.isVisible("#desk-list-pane"), "and back to the list");
  await q.goto(BASE + "/desk/#board", { waitUntil: "load" });
  await q.waitForFunction(() => !document.getElementById("desk-board-sort-row").hidden, null, { timeout: 8000 });
  const so = await fits("#desk-board-sort");
  chk((await lineOf("#desk-board-sort")) === 1 && so.fill && so.whole && so.scroll, "the board's five sorts are one line across the list at 390 px, every label whole, nothing to scroll", JSON.stringify(so));
  if (process.env.SHOTS) await q.screenshot({ path: process.env.SHOTS + "/desk-board-390.png" });
  const wide2 = await q.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  chk(wide2, "the page still never scrolls sideways");
  await q.goto(BASE + "/desk/#post=14", { waitUntil: "load" });
  await q.waitForFunction(() => document.getElementById("desk-post-view").dataset.n === "14", null, { timeout: 8000 });
  const bar = await box(q, "#desk-savebar");
  chk(bar.y + bar.h <= 844 && bar.y > 400, "the Save bar stays at the foot, clear of the tab bar", JSON.stringify(bar));
  await pc.close();

  /* ---------------------------------------------------------------- O */
  console.log("\n## O. Today: what needs the owner, in one list (release 190)");
  /* How many lines a run of text takes, as the rects of its words say. */
  const LINES = `(e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); const tops = new Set(); for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.textContent.trim() || (n.parentElement && n.parentElement.closest(".visually-hidden"))) continue; const r = document.createRange(); r.selectNodeContents(n); for (const x of r.getClientRects()) tops.add(Math.round(x.top / 3)); } return tops.size; }`;
  for (const [w, hgt] of [[1440, 900], [390, 844]]) {
    const tc = await browser.newContext({ viewport: { width: w, height: hgt }, serviceWorkers: "block", hasTouch: w < 500, ...SHOT_LOOK });
    const t = await tc.newPage();
    t.on("pageerror", (e) => errors.push(`today ${w}: ${String(e).slice(0, 200)}`));
    const st = standIn();
    st.pinWeek = "2026-11-30";
    await t.route(`${MSG_API}/**`, st.handle);
    await onDesk(t);
    await t.waitForFunction(() => document.querySelectorAll("#desk-today-list a.desk-row").length >= 1, null, { timeout: 8000 }).catch(() => {});
    const got = await t.evaluate(`(() => {
      const lines = ${LINES};
      const rows = [...document.querySelectorAll("#desk-today-list a.desk-row")].map((a) => ({
        href: a.getAttribute("href"), title: a.querySelector(".desk-row__title").textContent, sub: a.querySelector(".desk-row__sub").textContent,
        age: (a.querySelector(".desk-row__age") || {}).textContent || "", h: a.getBoundingClientRect().height,
        one: [a.querySelector(".desk-row__title"), a.querySelector(".desk-row__sub")].every((e) => getComputedStyle(e).textOverflow !== "ellipsis" && e.scrollWidth <= e.clientWidth + 1),
      }));
      return {
        title: document.getElementById("desk-today-title").textContent,
        place: document.querySelector(".desk-page").dataset.place,
        hash: location.hash,
        shown: !document.getElementById("desk-today-view").hidden,
        rows,
        seg: [...document.querySelectorAll("#desk-today-show [data-show]")].map((b) => b.textContent.trim() + ":" + b.getAttribute("aria-pressed")),
        counts: Object.fromEntries([...document.querySelectorAll("#desk-places [data-count]")].map((e) => [e.dataset.count, e.textContent])),
        wide: document.documentElement.scrollWidth <= window.innerWidth,
      };
    })()`);
    chk(got.shown && got.place === "today" && got.title === "Needs you", `${w}: the desk opens on Today, Needs you`, JSON.stringify([got.place, got.title]));
    const kinds = got.rows.map((r) => r.sub.split(",")[0]);
    chk(got.rows.length === 6 && kinds.filter((k) => k === "Message").length === 1 && kinds.filter((k) => k === "Post").length === 2 && kinds.filter((k) => k === "Planner").length === 3,
      `${w}: one new message, the two posts with votes and no response, and three planner days up to today`, JSON.stringify(got.rows.map((r) => r.sub)));
    chk(got.rows.some((r) => r.href === "#today/msgAAAAAAAA1" && r.sub === "Message, Problem, M-4821" && r.age === "2 h") && got.rows.some((r) => r.href === "#today/post=14" && r.sub === "Post, 34 votes, no response") && !got.rows.some((r) => r.href === "#today/post=15") && !got.rows.some((r) => r.href === "#today/msgBBBBBBBB2"),
      `${w}: each row says its kind and how long it has waited; a read message and a post with a response are not there`, JSON.stringify(got.rows.map((r) => [r.href, r.sub, r.age])));
    chk(got.rows.findIndex((r) => r.href === "#today/post=14") < got.rows.findIndex((r) => r.href === "#today/post=16"), `${w}: the post that has waited less comes first`);
    chk(got.seg.join("|") === "All6:true|Messages1:false|Posts5:false", `${w}: All | Messages | Posts, each with its count`, got.seg.join("|"));
    chk(got.counts.today === "6" && got.counts.messages === "1 new" && got.counts.board === "3" && got.counts.planner === "3", `${w}: each place shows its count`, JSON.stringify(got.counts));
    chk(got.rows.every((r) => r.one && r.h >= 44), `${w}: every row shows all its words and is at least 44 px`, JSON.stringify(got.rows.filter((r) => !r.one || r.h < 44).map((r) => [r.title, r.h])));
    chk(got.wide, `${w}: the page never scrolls sideways`);
    const lone = await t.evaluate(`(() => { const lines = ${LINES}; return [...document.querySelectorAll(".desk-cols button, .desk-cols a.btn, .desk-cols .glist__row:not([hidden]), .desk-cols .seg__opt")].filter((e) => e.getClientRects().length).filter((e) => lines(e) !== 1).map((e) => e.id || e.textContent.trim()); })()`);
    chk(!lone.length, `${w}: every control and place is one line`, lone.join(", "));
    const small = await t.evaluate(`[...document.querySelectorAll(".desk-cols button, .desk-cols a.btn, .desk-cols .glist__row, .desk-cols .seg__opt")].filter((e) => e.getClientRects().length && e.getBoundingClientRect().height < 44).map((e) => e.id || e.textContent.trim())`);
    chk(!small.length, `${w}: every target is 44 px`, small.join(", "));
    await t.click('#desk-today-show [data-show="messages"]');
    chk((await t.$$("#desk-today-list a.desk-row")).length === 1, `${w}: Messages shows the message alone`);
    await t.click('#desk-today-show [data-show="posts"]');
    chk((await t.$$("#desk-today-list a.desk-row")).length === 5, `${w}: Posts shows the posts and the planner days`);
    await t.click('#desk-today-show [data-show="all"]');
    if (w >= 1000) {
      const rail = await t.evaluate(`(() => { const r = (id) => document.getElementById(id).getBoundingClientRect(); const first = document.querySelector('.desk-place[data-place="today"]').getBoundingClientRect(); return { writeAbove: r("desk-write").bottom <= first.top, pick: getComputedStyle(document.getElementById("desk-placepick")).display }; })()`);
      chk(rail.writeAbove && rail.pick === "none", `${w}: Write a post is a button above the places`, JSON.stringify(rail));
      if (process.env.SHOTS) await t.screenshot({ path: `${process.env.SHOTS}/desk-today-${w}.png` });
    } else {
      const ph = await t.evaluate(`(() => { const r = (id) => document.getElementById(id).getBoundingClientRect(); const w = r("desk-write"), p = r("desk-placepick"); return { sameLine: Math.abs(w.top - p.top) < 2, list: getComputedStyle(document.querySelector(".desk-places__list")).display, name: document.getElementById("desk-placepick-name").textContent, n: document.getElementById("desk-placepick-n").textContent, right: p.right <= window.innerWidth }; })()`);
      chk(ph.sameLine && ph.list === "none" && ph.name === "Today" && ph.n === "6" && ph.right, `${w}: the places are one line, Write a post and a button naming Today`, JSON.stringify(ph));
      await t.click("#desk-placepick");
      await t.waitForSelector("#desk-places-sheet[open]", { timeout: 5000 });
      const sheet = await t.$$eval("#desk-places-sheet a.glist__row", (as) => as.map((a) => [...a.querySelectorAll("span")].map((x) => x.textContent.trim()).filter(Boolean).join(" ")));
      chk(sheet.join("|") === "Today 6|Messages 1 new|Chat|Board 3|Planner 3|Keyboards|Test coins|Badges|Stats", `${w}: the list holds Today first, then the others, each with its count`, sheet.join("|"));
      await t.click('#desk-places-sheet a[data-sheet-place="messages"]');
      await t.waitForFunction(() => location.hash === "#messages" && document.getElementById("desk-placepick-name").textContent === "Messages" && !document.getElementById("desk-places-sheet").open, null, { timeout: 5000 }).catch(() => {});
      /* Sheets close with a short animation since Motion (release 442). */
      await t.waitForSelector("#desk-places-sheet", { state: "hidden", timeout: 2000 }).catch(() => {});
      chk((await t.evaluate("document.getElementById('desk-placepick-name').textContent")) === "Messages" && !(await t.isVisible("#desk-places-sheet")), `${w}: choosing Messages closes the list and names it`);
      await t.goto(BASE + "/desk/#today", { waitUntil: "load" });
      await t.waitForFunction(() => document.querySelectorAll("#desk-today-list a.desk-row").length === 6, null, { timeout: 8000 }).catch(() => {});
      if (process.env.SHOTS) await t.screenshot({ path: `${process.env.SHOTS}/desk-today-${w}.png` });
    }
    // A message opens in place; Today stays the place, and it leaves the list once read.
    await t.click('#desk-today-list a.desk-row[href="#today/msgAAAAAAAA1"]');
    await t.waitForFunction(() => document.getElementById("desk-thread").dataset.id === "msgAAAAAAAA1" && !document.getElementById("desk-thread").hidden, null, { timeout: 8000 });
    const open = await t.evaluate(`({ place: document.querySelector(".desk-page").dataset.place, current: document.querySelector('.desk-place[data-place="today"]').getAttribute("aria-current"), back: document.getElementById("desk-back").getAttribute("href"), backText: document.getElementById("desk-back").textContent.trim(), listShown: !!document.getElementById("desk-list-pane").offsetParent })`);
    chk(open.place === "today" && open.current === "page" && open.back === "#today" && open.backText === "Today", `${w}: a message opens in the third column and Today stays the place, with Back to Today`, JSON.stringify(open));
    if (w >= 1000) chk(open.listShown, `${w}: with the list still beside it`);
    await t.waitForFunction(() => document.querySelectorAll("#desk-today-list a.desk-row").length === 5, null, { timeout: 5000 }).catch(() => {});
    chk((await t.$$("#desk-today-list a.desk-row")).length === 5 && (await t.textContent('#desk-places [data-count="today"]')) === "5", `${w}: once read it leaves the list, and the count drops`);
    // A post opens the same way.
    if (w < 500) {
      await t.click("#desk-back");
      await t.waitForFunction(() => document.querySelector(".desk-page").dataset.screen === "list", null, { timeout: 5000 });
    }
    await t.click('#desk-today-list a.desk-row[href="#today/post=14"]');
    await t.waitForFunction(() => document.getElementById("desk-post-view").dataset.n === "14" && !document.getElementById("desk-post-view").hidden, null, { timeout: 8000 });
    const post = await t.evaluate(`({ place: document.querySelector(".desk-page").dataset.place, back: document.getElementById("desk-back").getAttribute("href") })`);
    chk(post.place === "today" && post.back === "#today", `${w}: a post opens the same way`, JSON.stringify(post));
    if (w < 500) {
      await t.click("#desk-back");
      await t.waitForFunction(() => document.querySelector(".desk-page").dataset.screen === "list" && document.querySelector(".desk-page").dataset.place === "today", null, { timeout: 5000 }).catch(() => {});
      chk(await t.isVisible("#desk-today-list"), `${w}: Back returns to Today's list`);
    }
    // A planner row opens the planner at its day.
    await t.goto(BASE + "/desk/#today", { waitUntil: "load" });
    await t.waitForFunction(() => document.querySelectorAll("#desk-today-list a.desk-row").length >= 5, null, { timeout: 8000 }).catch(() => {});
    await t.click('#desk-today-list a.desk-row[href="#planner=2026-12-02"]');
    await t.waitForFunction(() => !document.getElementById("desk-planner-view").hidden, null, { timeout: 8000 }).catch(() => {});
    chk(new URL(t.url()).hash === "#planner=2026-12-02" && (await t.isVisible("#desk-planner-view")), `${w}: a planner row opens the planner at its day`);
    await tc.close();
  }
  {
    /* Runs to review (release 246): hidden with none; with one, its
       codename and speed on Today, and Clear takes it off the list. */
    const rc = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
    const rv = await rc.newPage();
    rv.on("pageerror", (e) => errors.push(`review: ${String(e).slice(0, 200)}`));
    const sr = standIn();
    await rv.route(`${MSG_API}/**`, sr.handle);
    await onDesk(rv, "#today");
    await rv.waitForTimeout(800);
    chk(await rv.evaluate(() => document.getElementById("desk-review").hidden) && !sr.sent.includes("GET /desk/review"), "Runs to review is hidden while no run waits, and an older service's count asks nothing more");
    sr.review = [{ id: "rv1", handle: "SwiftOtter123", board: "words-50", layout: "qwerty", period: "all", wpm: 201.5, raw: 203, acc: 99.2, consistency: 80, ms: 15000, at: new Date().toISOString() }];
    /* The same address again only moves to its hash; a reload asks the
       count again. */
    await rv.reload({ waitUntil: "load" });
    await rv.waitForFunction(() => !document.getElementById("desk-cols").hidden, null, { timeout: 10000 });
    await rv.waitForFunction(() => !document.getElementById("desk-review").hidden, null, { timeout: 8000 }).catch(() => {});
    const row = await rv.evaluate(() => (document.querySelector('#desk-review-list [data-review="rv1"]') || {}).textContent || "");
    chk(/SwiftOtter123, 201\.50 wpm/.test(row) && /Watch/.test(row) && /Clear/.test(row) && /Remove/.test(row), "a run to review shows its codename and speed, with Watch, Clear and Remove", row);
    await rv.click('#desk-review-list [data-review="rv1"] .btn--primary');
    await rv.waitForFunction(() => document.getElementById("desk-review").hidden, null, { timeout: 5000 }).catch(() => {});
    chk(sr.sent.includes("POST /desk/review/rv1") && (await rv.evaluate(() => document.getElementById("desk-review").hidden)), "Clear sends the decision and the list empties");
    await rc.close();
  }
  {
    // An older service, with no `responded` and nothing else new: Today shows what it can, Stats shows what it has.
    const oc = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
    const o = await oc.newPage();
    o.on("pageerror", (e) => errors.push(`today old: ${String(e).slice(0, 200)}`));
    const so = standIn();
    so.posts.forEach((q) => delete q.responded);
    so.noMore = true;
    await o.route(`${MSG_API}/**`, so.handle);
    await onDesk(o);
    await o.waitForFunction(() => document.querySelectorAll("#desk-today-list a.desk-row").length >= 1, null, { timeout: 8000 }).catch(() => {});
    /* Posts only: the planner's coming days show here too once the
       machine's clock nears the stand-in's December dates. */
    const oldRows = (await o.$$eval("#desk-today-list a.desk-row", (as) => as.map((a) => a.getAttribute("href")).filter((h) => h.startsWith("#today/")))).join();
    chk(oldRows === "#today/msgAAAAAAAA1", "a service that does not say which posts have a response shows no post under Needs you", oldRows);
    await o.goto(BASE + "/desk/#stats", { waitUntil: "load" });
    await o.waitForFunction(() => document.getElementById("desk-ins-accounts") && document.getElementById("desk-ins-accounts").textContent !== "", null, { timeout: 8000 }).catch(() => {});
    const vis = await o.evaluate(`[...document.querySelectorAll("#desk-stats-view > section[id^=desk-s-]")].filter((e) => !e.hidden).map((e) => e.id)`);
    chk(vis.join() === "desk-s-accounts,desk-s-activity,desk-s-competing,desk-s-together,desk-s-newest", "a section the service sends nothing for is not shown", vis.join());
    await oc.close();
  }

  /* ---------------------------------------------------------------- N */
  console.log("\n## N. Stats: the service's numbers, for the owner alone (release 190)");
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const nc = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", ...SHOT_LOOK });
    const n = await nc.newPage();
    n.on("pageerror", (e) => errors.push(`stats ${w}: ${String(e).slice(0, 200)}`));
    const sn = standIn();
    sn.asked = [];
    await n.route(`${MSG_API}/**`, sn.handle);
    await onDesk(n, "#stats");
    await n.waitForFunction(() => !document.getElementById("desk-stats-view").hidden && document.getElementById("desk-ins-accounts") && document.getElementById("desk-ins-accounts").textContent !== "", null, { timeout: 8000 }).catch(() => {});
    const snap = () => n.evaluate(`(() => {
      const lines = ${LINES};
      const t = (id) => document.getElementById(id).textContent.trim();
      const v = document.getElementById("desk-stats-view");
      const tiles = (id) => Object.fromEntries([...document.querySelectorAll("#" + id + " > div")].map((d) => [d.querySelector("dt").textContent, d.querySelector("dd").textContent]));
      const bars = (id) => [...document.querySelectorAll("#" + id + " .desk-hbar")].map((b) => b.querySelector(".desk-hbar__name").textContent + "=" + b.querySelector(".desk-hbar__n").textContent);
      const cut = [...v.querySelectorAll(".ap-tile dt, .ap-tile dd, .desk-hbar__name, .desk-hbar__n, .seg__opt, .desk-block__title, .desk-sub, .desk-row__title")].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim());
      const wrapped = [...v.querySelectorAll(".ap-tile dt, .ap-tile dd, .desk-hbar__name, .desk-hbar__n, .seg__opt, .desk-block__title, .desk-sub, .desk-cohort th, .desk-cohort td, .desk-legend span")].filter((e) => e.getClientRects().length && lines(e) > 1).map((e) => e.textContent.trim());
      const small = [...v.querySelectorAll("button, a.btn")].filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.textContent.trim());
      return {
        shown: !!v.offsetParent || v.getClientRects().length > 0,
        sections: [...v.querySelectorAll(":scope > section[id^=desk-s-]")].filter((e) => !e.hidden).map((e) => e.id.replace("desk-s-", "")),
        accounts: tiles("desk-stats-figures"), activity: tiles("desk-activity-figures"), back: tiles("desk-back-figures"),
        competing: tiles("desk-competing"), together: tiles("desk-together"),
        first: bars("desk-first"), features: bars("desk-features"), signin: bars("desk-signin"), off: bars("desk-off"),
        joinedTitles: document.querySelectorAll("#desk-joined-chart title").length,
        joinedBars: document.querySelectorAll("#desk-joined-chart .desk-bars__bar").length,
        sum: t("desk-joined-sum"),
        lineDays: document.querySelectorAll("#desk-active-chart .desk-lines__day").length, lineWeeks: document.querySelectorAll("#desk-active-chart .desk-lines__week").length,
        dots: document.querySelectorAll("#desk-active-chart .desk-lines__dot").length,
        cohortRows: [...document.querySelectorAll("#desk-cohort tbody tr")].map((r) => [...r.children].map((c) => c.textContent).join(",")),
        newest: [...document.querySelectorAll("#desk-newest .desk-person")].map((li) => li.textContent),
        pressed: [...document.querySelectorAll("#desk-stats-period [data-days]")].filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.dataset.days),
        text: v.textContent,
        current: document.querySelector('.desk-place[data-place="stats"]').getAttribute("aria-current"),
        others: ["desk-list-pane", "desk-item-pane"].map((id) => getComputedStyle(document.getElementById(id)).display),
        wide: document.documentElement.scrollWidth <= window.innerWidth,
        cut, wrapped, small,
      };
    })()`);
    const got = await snap();
    chk(got.shown && got.current === "page" && got.others.every((d) => d === "none"), `${w}: Stats is the place shown, in place of the list and the item`, JSON.stringify([got.current, got.others]));
    chk(got.sections.join() === "accounts,activity,back,first,features,signin,off,competing,together,newest", `${w}: every section the service sends is shown, in the design's order`, got.sections.join());
    chk(got.pressed.join() === "30", `${w}: 30 days is the period to start with`);
    chk(got.accounts.Accounts === "1,234" && got.accounts["New today"] === "7" && got.accounts["New in 7 days"] === "31" && got.accounts["New in 30 days"] === "96" && got.accounts["With a public page"] === "1,102" && got.accounts["Notifications on"] === "388", `${w}: Accounts, from the service`, JSON.stringify(got.accounts));
    chk(got.activity["Active in 24 hours"] === "87" && got.activity["Active in 7 days"] === "412" && got.activity["Active in 30 days"] === "905" && got.activity["Today, of the month"] === "9.6%", `${w}: Activity: the three windows, and today's share of the month`, JSON.stringify(got.activity));
    const sum = sn.stats.joined.reduce((a, d) => a + d.n, 0);
    chk(got.joinedTitles === 30 && got.joinedBars === sn.stats.joined.filter((d) => d.n > 0).length && got.sum.startsWith(`${sum} new in the last 30 days, the most 17 on `), `${w}: a bar for each day with new accounts, and the line that says them`, JSON.stringify([got.joinedTitles, got.joinedBars, got.sum]));
    chk(got.lineDays === 1 && got.lineWeeks === 1 && got.dots === 13, `${w}: the 90-day chart has a line for each day, a dashed one for each week and a dot a week`, JSON.stringify([got.lineDays, got.lineWeeks, got.dots]));
    chk(got.back["Back the next day"] === "38%" && got.back["Back within 7 days"] === "52%" && got.back["Active after 30 days"] === "7.3%" && got.back["Days active a week"] === "2.4", `${w}: Do they come back?: the service's shares and days a week`, JSON.stringify(got.back));
    chk(got.cohortRows.length === 7 && got.cohortRows[0].split(",").length === 10 && /^[A-Z][a-z]{2} \d+,\d+,100%,/.test(got.cohortRows[0]), `${w}: the cohort table: a row a week of new accounts (the empty week left out), a share a week after`, got.cohortRows[0]);
    chk(got.first.join("|") === "Made a ranked run=41%|Added a friend=22%|Joined a camp=14%|Played a duel=11%|Turned on notifications=9%|Voted on the board=5%", `${w}: First week of a new account`, got.first.join("|"));
    chk(got.features.join("|") === "Leaderboards=48%|Friends=29%|Duels=18%|Camps=16%|Board votes=8.8%|Trades=7%", `${w}: Features used`, got.features.join("|"));
    chk(got.signin.join("|") === "Google=58%|Link by mail=24%|GitHub=11%|Passkey=7%", `${w}: How people sign in`, got.signin.join("|"));
    chk(got.off[0] === "Race notices=11%" && got.off.includes("Public page=9%") && got.off.includes("Posts you follow=6.5%") && got.off.length === 13, `${w}: Switches turned off, the largest first`, got.off.join("|"));
    chk(got.competing["Ranked runs"] === "5,678" && got.competing.Duels === "41" && got.competing["Open duels"] === "9" && got.competing["In weekly leagues"] === "402", `${w}: Competing`, JSON.stringify(got.competing));
    chk(got.together["Friendships made"] === "1,920" && got.together["Camps made"] === "88" && got.together.Trades === "131" && got.together["Board votes"] === "2,406" && got.together["Invite codes used"] === "31", `${w}: Together`, JSON.stringify(got.together));
    chk(got.newest.length === 2 && /^BraveFinchJoined .+\. Last synced 2 h ago\.$/.test(got.newest[0]) && /^QuietOtterJoined .+\. Never synced\.$/.test(got.newest[1]), `${w}: the newest accounts, each with the day it joined and its last sync`, got.newest.join(" | "));
    chk(!/@|email/i.test(got.text), `${w}: no email anywhere in Stats`);
    chk(got.wide, `${w}: the page never scrolls sideways`);
    chk(!got.wrapped.length, `${w}: no label, figure, bar name or cell wraps`, got.wrapped.slice(0, 6).join(" | "));
    chk(!got.cut.length, `${w}: and none is cut short`, got.cut.slice(0, 6).join(" | "));
    chk(!got.small.length, `${w}: every control is at least 44 px`, got.small.join(", "));
    if (process.env.SHOTS) await n.screenshot({ path: `${process.env.SHOTS}/desk-stats-${w}.png`, fullPage: true });
    // The period: each of the others asks the service, and what has a date follows it.
    await n.click('#desk-stats-period [data-days="90"]');
    await n.waitForFunction(() => document.querySelectorAll("#desk-joined-chart title").length === 90, null, { timeout: 8000 }).catch(() => {});
    const g90 = await snap();
    chk(sn.asked.includes(90) && g90.pressed.join() === "90" && g90.joinedTitles === 90 && g90.activity["Active in 90 days"] === "1,090" && g90.accounts["New in 90 days"] === "96", `${w}: 90 days asks the service, redraws the chart and says its period`, JSON.stringify([sn.asked, g90.pressed, g90.joinedTitles, g90.activity]));
    chk(!g90.wrapped.length && !g90.cut.length && g90.wide, `${w}: and still one line each`, g90.wrapped.concat(g90.cut).slice(0, 4).join(" | "));
    await n.click('#desk-stats-period [data-days="365"]');
    await n.waitForFunction(() => document.querySelectorAll("#desk-joined-chart title").length === 365, null, { timeout: 8000 }).catch(() => {});
    const g365 = await snap();
    chk(g365.pressed.join() === "365" && g365.accounts["New in a year"] === "96" && g365.activity["Active in a year"] === "1,365" && /in the last 365 days/.test(g365.sum), `${w}: Year says a year`, JSON.stringify([g365.accounts, g365.activity]));
    await nc.close();
  }
  {
    const oc = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
    const o = await oc.newPage();
    const so = standIn();
    so.notOwner = true;
    await o.route(`${MSG_API}/**`, so.handle);
    await o.goto(BASE + "/desk/#stats", { waitUntil: "load" });
    await o.waitForFunction(() => !document.getElementById("desk-other").hidden, null, { timeout: 8000 }).catch(() => {});
    const seen = await o.evaluate(() => ({
      other: !document.getElementById("desk-other").hidden,
      shown: document.getElementById("desk-stats-view").getClientRects().length > 0,
      n: document.getElementById("desk-stats-figures").textContent + document.getElementById("desk-newest").textContent + document.getElementById("desk-competing").textContent,
    }));
    chk(seen.other && !seen.shown && seen.n === "", "another account: the desk's 404 draws no Stats and no number", JSON.stringify(seen));
    await oc.close();
  }

  /* ---------------------------------------------------------------- Q */
  console.log("\n## Q. Planner: a week of drafts, for the owner alone");
  for (const [w, hgt] of [[1440, 900], [390, 844]]) {
    const qc = await browser.newContext({ viewport: { width: w, height: hgt }, serviceWorkers: "block" });
    /* The clipboard, caught: what Copy writes is kept on the page. */
    await qc.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__copied = t; } }, configurable: true });
    });
    const q = await qc.newPage();
    q.on("pageerror", (e) => errors.push(`planner ${w}: ${String(e).slice(0, 200)}`));
    const sq = standIn();
    await q.route(`${MSG_API}/**`, sq.handle);
    await onDesk(q, "#planner=2026-12-01");
    await q.waitForFunction(() => document.querySelectorAll("#desk-plan-days > li").length === 7, null, { timeout: 8000 }).catch(() => {});
    const got = await q.evaluate(() => {
      const v = document.getElementById("desk-planner-view");
      const days = [...document.querySelectorAll("#desk-plan-days > li")];
      const small = [...v.querySelectorAll("button, a.btn, input, textarea")].filter((e) => e.getClientRects().length && e.getBoundingClientRect().height < 44).map((e) => e.id || e.textContent.trim());
      const unlabeled = [...v.querySelectorAll("input, textarea")].filter((c) => !document.querySelector(`label[for="${c.id}"]`)).length;
      return {
        shown: v.getClientRects().length > 0,
        current: document.querySelector('.desk-place[data-place="planner"]').getAttribute("aria-current"),
        others: ["desk-list-pane", "desk-item-pane"].map((id) => getComputedStyle(document.getElementById(id)).display),
        heads: days.map((d) => d.querySelector(".desk-plan-day__date").textContent),
        themes: days.map((d) => d.querySelector(".desk-pill").textContent),
        titles: days.map((d) => d.querySelector("input").value),
        named: days.every((d) => document.getElementById(d.getAttribute("aria-labelledby"))),
        status: days.every((d) => d.querySelector('[role="status"]')),
        note: days.map((d) => (d.querySelector(".desk-note") || {}).textContent || ""),
        today: days.map((d) => !!d.querySelector(".desk-pill--today")),
        prev: document.getElementById("desk-plan-prev").getAttribute("aria-disabled"),
        range: document.getElementById("desk-plan-range").textContent,
        small, unlabeled,
        wide: document.documentElement.scrollWidth <= window.innerWidth,
      };
    });
    const week = DRAFTS.slice(0, 7);
    chk(got.shown && got.current === "page" && got.others.every((d) => d === "none"), `${w}: Planner is the place shown, in place of the list and the item`, JSON.stringify([got.current, got.others]));
    chk(got.heads[0] === "Tuesday, December 1" && got.heads[6] === "Monday, December 7" && got.range === "December 1, 2026 to December 7, 2026.", `${w}: a week from the day asked for, each day named`, JSON.stringify([got.heads, got.range]));
    chk(got.titles.join("|") === week.map((d) => d.title).join("|") && got.themes.join("|") === "Tip|Text of the day|Did you know|What's new|Community thread|Weekly hour|Challenge", `${w}: each day's theme and title are the service's`, got.themes.join("|"));
    chk(got.today[2] && got.today.filter(Boolean).length === 1, `${w}: today is marked`);
    chk(/needs accounts/.test(got.note[5]) && got.note.filter(Boolean).length === 1, `${w}: the weekly hour says it needs accounts`, JSON.stringify(got.note));
    chk(got.prev === "true", `${w}: Previous is off on the first week`);
    chk(got.named && got.status && got.unlabeled === 0, `${w}: each day is named by its heading, has a status line, and every field a label`);
    chk(!got.small.length, `${w}: every control is at least 44 px tall`, got.small.slice(0, 6).join(", "));
    chk(got.wide, `${w}: the page never scrolls sideways`);
    if (process.env.SHOTS) await q.screenshot({ path: `${process.env.SHOTS}/desk-planner-${w}.png`, fullPage: false });

    // Edit and Save.
    const day = '#desk-plan-days > li[data-day="2026-12-03"]';
    chk(await q.isDisabled(`${day} .btn--primary`), `${w}: Save is off until something changes`);
    await q.fill(`${day} input`, "A title of my own?");
    await q.click(`${day} .btn--primary`);
    await q.waitForFunction((sel) => document.querySelector(sel + " [role=status]").textContent === "Saved.", day, { timeout: 5000 }).catch(() => {});
    chk(sq.sent.includes("PUT /desk/planner/2026-12-03") && sq.plan["2026-12-03"].title === "A title of my own?" && await q.isDisabled(`${day} .btn--primary`), `${w}: Save sends the edit, and is off again`, sq.sent.filter((x) => /planner/.test(x)).join(", "));
    chk(await q.isVisible(`${day} .desk-actions .btn:nth-child(4)`), `${w}: once edited, Put back the draft is offered`);
    // Copy, by the keyboard.
    await q.focus(`${day} .desk-actions .btn:nth-child(2)`);
    await q.keyboard.press("Enter");
    await q.waitForFunction(() => typeof window.__copied === "string", null, { timeout: 5000 }).catch(() => {});
    const copied = await q.evaluate(() => window.__copied);
    chk(copied === `A title of my own?\n\n${DRAFTS[2].body}`, `${w}: Copy puts the title, a blank line and the post on the clipboard`, String(copied).slice(0, 80));
    // Mark posted, and back.
    await q.click(`${day} .desk-actions .btn:nth-child(3)`);
    await q.waitForFunction((sel) => !document.querySelector(sel + " .desk-pill--posted").hidden, day, { timeout: 5000 }).catch(() => {});
    chk(sq.sent.includes("POST /desk/planner/2026-12-03/posted") && (await q.textContent(`${day} .desk-actions .btn:nth-child(3)`)) === "Mark not posted", `${w}: Mark posted marks the day`);
    await q.click(`${day} .desk-actions .btn:nth-child(3)`);
    await q.waitForFunction((sel) => document.querySelector(sel + " .desk-pill--posted").hidden, day, { timeout: 5000 }).catch(() => {});
    chk(sq.sent.includes("DELETE /desk/planner/2026-12-03/posted") && (await q.textContent(`${day} .desk-actions .btn:nth-child(3)`)) === "Mark posted", `${w}: and Mark not posted takes it back`);
    // Next.
    await q.click("#desk-plan-next");
    await q.waitForFunction(() => (document.querySelector("#desk-plan-days > li") || {}).dataset?.day === "2026-12-08", null, { timeout: 5000 }).catch(() => {});
    chk(await q.evaluate(() => location.hash === "#planner=2026-12-08" && document.querySelectorAll("#desk-plan-days > li").length === 7 && !document.getElementById("desk-plan-prev").getAttribute("aria-disabled")), `${w}: Next moves a week on, and Previous comes on`);
    await qc.close();
  }
  {
    const oc = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
    const o = await oc.newPage();
    const so = standIn();
    so.notOwner = true;
    await o.route(`${MSG_API}/**`, so.handle);
    await o.goto(BASE + "/desk/#planner", { waitUntil: "load" });
    await o.waitForFunction(() => !document.getElementById("desk-other").hidden, null, { timeout: 8000 }).catch(() => {});
    const seen = await o.evaluate(() => ({ other: !document.getElementById("desk-other").hidden, shown: document.getElementById("desk-planner-view").getClientRects().length > 0, n: document.getElementById("desk-plan-days").children.length }));
    chk(seen.other && !seen.shown && seen.n === 0, "another account: the desk's 404 draws no Planner and no draft", JSON.stringify(seen));
    await oc.close();
  }

  /* ---------------------------------------------------------------- R */
  if (API) {
    console.log("\n## R. Accounts on: the Desk row under You, for the owner alone");
    for (const [desk, want] of [[3, true], [null, false]]) {
      const rc = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
      await rc.addInitScript(() => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "owner-1", handle: "Owner-001" }, expiresAt: new Date(Date.now() + 86400000).toISOString(), lastVerifiedAt: new Date().toISOString() })));
      const r = await rc.newPage();
      const s3 = standIn();
      s3.desk = desk;
      await r.route(`${API}/**`, s3.handle);
      await r.goto(BASE + "/menu/you/", { waitUntil: "load" });
      await r.waitForFunction(() => !!document.querySelector('[data-desk-row] a[href="/desk/"]'), null, { timeout: want ? 8000 : 2500 }).catch(() => {});
      const row = await r.evaluate(() => {
        const a = document.querySelector('.section-page [data-desk-row] a[href="/desk/"]');
        const prev = a && a.closest("li").previousElementSibling;
        return a ? { text: a.textContent.replace(/\s+/g, " ").trim(), values: a.querySelectorAll(".glist__value, [data-desk-count]").length, after: prev && prev.querySelector('a[href="/you/messages/"]') ? "messages" : "" } : null;
      });
      /* No row on You has a value (the owner, December 20, 2026): the
         count of new threads is beside Messages in your picture's menu's
         Desk section, checked next. */
      if (want) chk(!!row && row.text === "Desk" && row.values === 0 && row.after === "messages", "the owner sees a Desk row after Messages on You, its name alone, with no count beside it", JSON.stringify(row));
      else chk(!row, "an account that is not the owner sees none", JSON.stringify(row));
      /* Your picture's menu (release 205): a Desk section of its own after
         the groups, its title over Today and Messages, and no second
         Dispatches. */
      const menu = await r.evaluate(() => {
        const sec = document.querySelector("#picture-menu .pm-groups > [data-desk-row]");
        return {
          sec: sec ? { last: sec === sec.parentElement.lastElementChild, title: sec.querySelector(".pm-group__title").textContent, rows: [...sec.querySelectorAll("a.pm-row")].map((a) => [a.getAttribute("href"), [...a.querySelectorAll(".pm-row__label, .pm-row__value")].map((e) => e.textContent.trim()).filter(Boolean).join(" "), a.querySelectorAll("svg").length]) } : null,
          dispatches: document.querySelectorAll('#picture-menu a[href="/you/messages/"]').length,
          stray: document.querySelectorAll("#picture-menu li[data-desk-row]").length,
        };
      });
      if (want) chk(!!menu.sec && menu.sec.last && menu.sec.title === "Desk" && JSON.stringify(menu.sec.rows) === JSON.stringify([["/desk/", "Today", 1], ["/desk/#messages", "Messages 3 new", 1]]) && menu.dispatches === 1 && menu.stray === 0,
        "in your picture's menu the owner sees a Desk section after the groups: Today, and Messages with its count; Dispatches once", JSON.stringify(menu));
      else chk(!menu.sec && menu.stray === 0, "and no Desk section in the menu", JSON.stringify(menu));
      await rc.close();
    }
  }
} finally {
  await browser.close();
}

chk(!errors.length, "no page errors", errors.join(" | "));
console.log(`\n${pass} passed, ${fail} failed   (accounts ${API ? "ON" : "OFF"} build)`);
process.exit(fail ? 1 : 0);
