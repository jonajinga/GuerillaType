#!/usr/bin/env node
/* check-apple: every page the Apple way (plans/apple-sitewide.md, "Every
   page"; the parts are partials/apple.njk and pages/apple.css, described
   in notes/apple-parts.md).

   It reads the built site and lists, page by page, what each page uses.
   A page is a kind of page: the body's data-page (one for the 1,560
   books, one for each section's menu page), or its folder where there
   is none. Each page is held to five rules, in every built file of it:

     T. The large title: the page's <h1> stands in the title part, a
        <header> with ap-title (a list or section page) or ap-head (an
        item page's head, a book's).
     C. No chips: no class named chip or chips (tag-chip, mods__chips).
        Names inside a drawing do not count: sparks may be chips.
     B. No boxed lists: no class that ends in -card or -cards (a list of
        boxes, such as drill-card or lesson-card). The tiles of large
        numbers are ap-tile, and a cover is author-book.
        These are named and allowed, each built as the owner approved
        it drawn: story-cards, the picture stories, and unit-card, a
        subject's units (plans/stories-and-courses.md); fig-card, a
        figure in Stats that was a paragraph (plans/plain-to-seen.md;
        all three December 23, 2026); trading-cards, the things on offer in Trades,
        each a picture as on the Shop's shelves (December 22, 2026), and
        tog-cards, Together's card for each group (plans/groups.md,
        together-a; December 23, 2026).
     S. The same sheet everywhere (the board's B1 to B4, family B): every
        <dialog> but the phone menu is the site's dialog or sheet (class
        dialog, sheet, or a name dialog.css gives the same frame: the
        Sections sheet's tab-sheet and shortcuts-overlay). The test's
        mode sheet, Test rules and Modifiers carry the shared classes
        themselves since the last pages moved (24 November 2026); an
        information
        sheet has its title and its round Close in one row at the top; a
        confirmation (ap-confirm) puts Cancel first and the action after
        it (the owner's answer of 23 November 2026). S holds every page,
        those still on STILL too: family B moved every sheet at once.
        One is no sheet and is named: class-lesson, the lesson that
        fills a projector's screen (plans/classes.md, "The lesson";
        check-class-lesson.mjs holds its look).
     A. No arrows in words: no link or button whose text has an arrow
        character (→ › » ⟶); a row that opens a page ends in the
        chevron, drawn by the row.

   With BASE_URL, two more for each page that is the Apple way, on one
   address of it, at 390 by 844 and at 1440 by 900:

     W. The page does not scroll sideways.
     P. Every link, button and switch option inside a part (ap-title,
        ap-rows, ap-tiles, ap-seg, ap-shelf, ap-pair, ap-empty)
        is at least 44 px tall, or 24 px for a link inside a sentence.

   STILL lists the pages not yet moved, each with the family that moves
   it (A to H in the plan). They are reported and not failed, but for S; the gate
   fails when a page that is not on the list breaks a rule, and it says
   when a page on the list already keeps every rule, so it can come off.
   Each family's helper takes its pages off the list. The last line is
   how many pages remain.

   Usage: node scripts/check-apple.mjs (after any build; npm run apple)
          BASE_URL=http://127.0.0.1:PORT node scripts/check-apple.mjs (the browser half)
          --list prints every page's row, not only the failures. */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = process.env.SITE_DIR ? resolve(process.env.SITE_DIR) : join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const ON = process.env.GT_ACCOUNTS === "1";
const LIST = process.argv.includes("--list");
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  " + String(detail).slice(0, 400) : ""}`); ok ? pass++ : fail++; };

/* The pages not yet moved, by family (plans/apple-sitewide.md, "The
   families, in order"). A page that only the build with accounts has is
   listed all the same; a name neither build has is said, not failed. */
const STILL = {
  /* Every family has moved. The last pages came off on task/apple-still
     (24 November 2026): Settings and its group pages, Games and the
     seven games, Learn's pages (family D), Compete's (family E) and the
     reader (NO_TITLE, below). A page added to this list again needs its
     family's letter and the reason. */
};

/* The typing test (the home page and /practice/) has no large title by
   the board's H1 and H3 (family H, 23 November 2026): the text is the
   page, and its h1, which names the test, is for a screen reader. Every
   other rule holds for it. */
/* The reader (/read/) has none either (task/apple-still, 24 November
   2026): the page is the text. The reader draws the text's own title
   as the page's h1 at the head of the text (reader/reader.js,
   reader__title; for a quote or an idiom, which show no title, one for
   a screen reader), as a book's page has its ap-head. A large title
   over it would push the text down and name it twice.
   A child's two screens, First keys and the child's place, have none:
   each is a room of its own, with its own h1 drawn large
   (plans/families.md; December 24, 2026).
   The welcome (plans/home-page.md) is meant to take the front page's
   place, and has none for its reason: the text to type is the page, and
   its h1 is for a screen reader. */
const NO_TITLE = new Set(["home", "practice", "read", "first-keys", "child", "welcome"]);

if (!existsSync(join(SITE, "index.html"))) { console.log(`check-apple: no built site at ${relative(ROOT, SITE) || SITE}; run npm run build first`); process.exit(1); }

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (!/^(og|assets|data|_)/.test(e.name) || dir !== SITE) walk(p, out); }
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}

const attrOf = (tag, name) => {
  const m = new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`).exec(tag);
  return m ? (m[1] ?? m[2] ?? m[3]) : null;
};
const classes = (html) => {
  const out = new Set();
  for (const m of html.matchAll(/\sclass=(?:"([^"]*)"|'([^']*)'|([^\s>"']+))/g)) for (const c of (m[1] ?? m[2] ?? m[3]).split(/\s+/)) if (c) out.add(c);
  return out;
};
const hasClass = (tag, c) => (attrOf(tag, "class") || "").split(/\s+/).includes(c);
const strip = (h) => h.replace(/<script\b[\s\S]*?<\/script>/gi, "").replace(/<style\b[\s\S]*?<\/style>/gi, "").replace(/<template\b[\s\S]*?<\/template>/gi, "");

/* Named one by one (B and S, above): nothing else of either kind passes. */
const CARDS_DRAWN = ["trading-cards", "tog-cards", "story-cards", "unit-card", "fig-card"];
function rules(raw) {
  const html = strip(raw);
  const main = (/<main\b[\s\S]*<\/main>/.exec(html) || [html])[0];
  const out = {};
  /* T: the h1 inside a header with ap-title or ap-head. */
  let titled = false;
  for (const m of main.matchAll(/<header\b[^>]*>/g)) {
    if (!hasClass(m[0], "ap-title") && !hasClass(m[0], "ap-head")) continue;
    const end = main.indexOf("</header>", m.index);
    if (/<h1\b/.test(main.slice(m.index, end))) { titled = true; break; }
  }
  out.T = titled ? "" : "no large title";
  const cls = classes(main.replace(/<svg\b[\s\S]*?<\/svg>/gi, ""));
  const chips = [...cls].filter((c) => /(^|[-_])chips?($|[-_])/.test(c));
  out.C = chips.length ? chips.slice(0, 3).join(" ") : "";
  const boxes = [...cls].filter((c) => /-cards?$/.test(c) && !CARDS_DRAWN.includes(c));
  out.B = boxes.length ? boxes.slice(0, 3).join(" ") : "";
  const sheets = [...html.matchAll(/<dialog\b[^>]*>/g)].map((m) => m[0])
    /* Your picture's menu and its two windows (release 200) are sheets
       on a phone and hang from the header from 768 px, drawn by
       navigation.css. */
    .filter((t) => !hasClass(t, "picture-menu") && !hasClass(t, "pm-window") && !hasClass(t, "dialog") && !["sheet", "tab-sheet", "shortcuts-overlay", "class-lesson"].some((c) => hasClass(t, c)))
    .map((t) => (attrOf(t, "class") || "(no class)").split(/\s+/)[0]);
  /* An information sheet: its title and Close in the head row. */
  for (const m of html.matchAll(/<dialog\b[^>]*class="[^"]*\binfo-sheet\b[^"]*"[^>]*>([\s\S]*?)<\/dialog>/g)) {
    const head = (/<div\b[^>]*class="[^"]*\binfo-sheet__head\b[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(m[1]) || [])[1] || "";
    if (!/info-sheet__title/.test(head) || !/info-sheet__close/.test(head)) { sheets.push("info-sheet without its head row"); break; }
  }
  /* A confirmation: Cancel first, then the action. */
  for (const m of html.matchAll(/<dialog\b[^>]*class="[^"]*\bap-confirm\b[^"]*"[^>]*>([\s\S]*?)<\/dialog>/g)) {
    const btns = [...m[1].matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)];
    if (!btns.length || !/data-closes/.test(btns[0][1]) || btns[0][2].replace(/<[^>]+>/g, "").trim() !== "Cancel") { sheets.push("ap-confirm with the action before Cancel"); break; }
  }
  out.S = sheets.length ? [...new Set(sheets)].join(" ") : "";
  const arrows = [...main.matchAll(/<(a|button)\b[^>]*>([\s\S]*?)<\/\1>/g)].filter((m) => /[→›»⟶]|&rarr;|&rsaquo;|&raquo;/.test(m[2].replace(/<[^>]+>/g, "")));
  out.A = arrows.length ? `${arrows.length} with an arrow` : "";
  return out;
}

console.log(`\ncheck-apple: ${relative(ROOT, SITE) || SITE}${ON ? " (accounts on)" : ""}`);
const files = walk(SITE);
const pages = new Map();
for (const f of files) {
  const raw = readFileSync(f, "utf8");
  if (/^\s*<!doctype html>[\s\S]{0,400}http-equiv="?refresh/i.test(raw) || !/<main\b/.test(raw)) continue; // redirects and fragments
  const body = /<body\b[^>]*>/.exec(raw);
  const url = "/" + relative(SITE, f).replace(/\\/g, "/").replace(/index\.html$/, "");
  const key = (body && attrOf(body[0], "data-page")) || `path:${url.replace(/[^/]*\.html$/, "")}`;
  const r = rules(raw);
  if (NO_TITLE.has(key)) r.T = "";
  const p = pages.get(key) || { key, n: 0, url, faults: {} };
  p.n++;
  for (const [k, v] of Object.entries(r)) if (v && !p.faults[k]) p.faults[k] = `${v} (${url})`;
  pages.set(key, p);
}

const RULES = ["T", "C", "B", "S", "A"];
const rows = [...pages.values()].sort((a, b) => a.key.localeCompare(b.key));
const moved = rows.filter((p) => !(p.key in STILL));
const still = rows.filter((p) => p.key in STILL);
const mark = (p) => RULES.map((k) => (p.faults[k] ? k.toLowerCase() : k)).join("");

console.log(`\n${rows.length} pages in this build (${files.length} files). Capital letter: the rule is kept; small: broken.`);
console.log("  T title, C no chips, B no boxed lists, S the one sheet, A no arrows\n");
console.log("The Apple way:");
for (const p of moved) console.log(`  ${mark(p)}  ${p.key}${p.n > 1 ? ` (${p.n} files)` : ""}`);
if (LIST) {
  console.log("\nStill to move:");
  for (const p of still) console.log(`  ${mark(p)}  ${STILL[p.key]}  ${p.key}${p.n > 1 ? ` (${p.n} files)` : ""}`);
}

console.log("\nA. Every page that is the Apple way keeps every rule");
for (const p of moved) {
  const bad = RULES.filter((k) => p.faults[k]).map((k) => `${k}: ${p.faults[k]}`);
  chk(bad.length === 0, `${p.key}`, bad.join("; "));
}
chk(moved.length >= 8, `at least eight pages are the Apple way (${moved.length})`);
/* S holds the pages still to move too (family B). */
for (const p of still) if (p.faults.S) chk(false, `${p.key} (still to move, ${STILL[p.key]}) keeps the one sheet`, `S: ${p.faults.S}`);
chk(still.every((p) => !p.faults.S), `every page still to move keeps the one sheet too (${still.length})`);

console.log("\nB. The list of pages still to move");
const ready = still.filter((p) => RULES.every((k) => !p.faults[k]));
for (const p of ready) console.log(`  NOTE  ${p.key} keeps every rule now and can come off the list`);
const absent = Object.keys(STILL).filter((k) => !pages.has(k));
if (absent.length) console.log(`  NOTE  not in this build${ON ? "" : " (some are built with accounts only)"}: ${absent.join(", ")}`);
const byFam = {};
for (const p of still) byFam[STILL[p.key]] = (byFam[STILL[p.key]] || 0) + 1;
chk(true, `the list names ${Object.keys(STILL).length} pages; ${still.length} of them are in this build`, Object.entries(byFam).sort().map(([f, n]) => `${f} ${n}`).join(", "));

if (B) {
  console.log("\nC. In a browser, at 390 and 1440: no sideways scroll, every target in a part 44 px");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  try {
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      for (const p of moved) {
        const addr = p.key.startsWith("path:") ? p.key.slice(5) : p.url;
        try { await page.goto(B + addr, { waitUntil: "load", timeout: 30000 }); } catch (e) { chk(false, `${p.key} at ${w}: opens`, e.message); continue; }
        await page.waitForTimeout(300);
        const r = await page.evaluate(() => {
          const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
          const small = [];
          const parts = document.querySelectorAll(".ap-title, .ap-rows, .ap-tiles, .ap-seg, .ap-shelf, .ap-pair, .ap-empty");
          for (const part of parts) for (const el of part.querySelectorAll("a[href], button, label.glist__row")) {
            const b = el.getBoundingClientRect();
            if (!b.width || !b.height || getComputedStyle(el).visibility === "hidden") continue;
            if (el.closest("[aria-hidden='true']")) continue;
            const inText = el.tagName === "A" && el.parentElement && /^(P|LI|DD|SPAN)$/.test(el.parentElement.tagName) && el.parentElement.textContent.trim() !== el.textContent.trim();
            /* A link inside a sentence is exempt, as WCAG 2.5.8 exempts
               inline targets: its size is the text's. */
            if (inText) continue;
            if (b.height < 44 - 0.5) small.push(`${(el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 24)} ${Math.round(b.height)} px`);
          }
          return { wide, small };
        });
        const bad = [];
        if (r.wide > 1) bad.push(`scrolls ${r.wide} px sideways`);
        if (r.small.length) bad.push(`small: ${r.small.slice(0, 4).join(", ")}`);
        chk(bad.length === 0, `${p.key} at ${w}`, bad.join("; "));
      }
      await ctx.close();
    }
  } finally { await browser.close(); }
}

console.log(`\n${still.length} of ${rows.length} pages in this build remain to move to the Apple way; ${moved.length} are done.`);
console.log(`check-apple: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
