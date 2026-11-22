/* Everything a visitor can use is one or two clicks from the menu or the
   footer, at every width, in both builds (plans/navigation.md, section 1,
   standard 1; decision 37 of 17 October, unchanged).

   The owner: every page should be reachable from the menus. One click is a link
   the visible menu offers at that width (a header panel link, or a
   header button that is a link, such as Settings, from 768 px; a bottom
   bar tab, which opens its section's page, or a phone menu link below
   it), a footer link, the logo, or
   search's "See all results". Two clicks is that link and then
   any link in the main content of the page it opens. The footer counts
   since it became one line of the site's own pages (decision 41 of 31
   October).

   What must hold:
     A. Every first-click link opens a page that was built, and every link
        to a part of a page (#id) names an element that page has.
     B. Every page in sitemap.xml is reachable in at most two clicks,
        apart from the few listed in EXEMPT with the reason.
     C. With accounts on, Leaderboards and the ranked runs are in
        Compete; with accounts off, no leaderboard link anywhere. (Each mode
        one click from the home page is the mode bar's to prove now:
        modes and lengths left the menu, navigation.md section 4.)
     D. Every lesson, drill and challenge in the data is reachable in at
        most two clicks.
     E. The menu links none of the pages taken off the public site.
     F. No address twice on one surface (the header's panels and its
        buttons, the phone menu, the footer), and no label that leads to
        two places. Settings is a link of You's panel (plans/quiet.md,
        N6, which reverses the request of 7 November 2026 for a button
        of its own), and after You's links come Sound and Dark theme, a
        switch each, with a link under each to its group in Settings.
        The phone menu holds Settings as a row.
     G. At most 41 links in all the panels, or 48 with accounts on (the
        owner's decisions of 8 November 2026: 32 kept both Personal bests
        and Highlights and notes in You and Wikipedia in Library, 34 made
        room for Speeches and Songs in Library, and 33 and 36 make room
        for Rhymes, Self-talk and Facts, notes/rhymes.md and
        plans/navigation.md, section 17; 39 makes room for Site totals in
        Compete, release 19, 35 and 40 for Endurance in Practice,
        release 25, 36 and 41 for Dictation beside it, release 26, and 37 and 42 for
        First and last lines in Library, release 27,
        the owner having allowed the cap to grow, 38 and 43 since
        Settings, one of those links all along, came back into You's
        panel from its button, and 45 with accounts on for Friends and
        Your public page in You, the quiet redesign; 40 and 47 for Today
        at the top of Library and Your collections in You, the owner's
        answers of 14 November 2026, which let You's panel hold 9; 41 and 48
        for Shelves under Today, release 34; and 49 with accounts on for
        Inbox at the top of You, release 35, which lets You's panel hold
        10 with accounts on (the owner's answer of 14 November 2026); and
        50 with accounts on for Groups under Compete and Books together
        in You, release 39, F7 and F10 (before them the panels held 48
        under a cap of 49), and You's panel 11 with accounts on for
        Books together; both caps are the owner's to confirm); 43 and 53
        for Training under Learn's Lessons, release 41d (the owner's
        look-round of 15 November 2026, by exactly its row); 54 with
        accounts on for Group race under Compete, release 41e (the
        owner's answer of 15 November 2026), a row shown only to someone
        in a group, so a new visitor's panels show 55; 56 and 45 with
        Messages under You, release 46, and 57 and 46 with Ideas and
        problems under You, release 47, which lets You's panel hold 14
        with accounts on, by exactly its row, and before them 55 and 44
        with Pinned in You, release 43, which lets You's panel hold 12
        with accounts on, by exactly its row; 58 with accounts on for
        Rival under You, release 60 (the tier 9 board's answers of 15
        November 2026), which lets You's panel hold 15 with accounts
        on, by exactly its row; 59 with accounts on for Most improved
        under Compete, release 54 (54.3 A), by exactly its row; 60 with accounts on for Weekly leagues under
        Compete, release 55, by exactly its row (Compete's panel then
        holds 8, its most); 61 with accounts on for This season's book
        after Library's Today and Shelves, release 64 (Compete's panel
        being full), by exactly its row, which lets Library's top group
        hold 3 and its panel 18 with accounts on.
        Release 76, the menu laid out again (plans/boards.md, M.1 to M.6
        and N.1 to N.4, the owner's answers of 16 November 2026), replaces
        the per-panel caps above (8 rows a panel, 14 in four groups, the
        top group across Library) with one rule for every section: titled
        groups of at most five rows, at most five groups, every page a
        row (M.1, M.2). The total grows by exactly its new rows: 64 with
        accounts on (Weekly hour, Teams, Share my progress and Your
        picture come in, Group race goes to each group's rows inside
        Groups, M.4) and 47 without (Your picture); Rival moves from You
        to Compete and Site totals from Compete to Library, Letter
        practice and Adaptive practice from Practice to Learn's Training
        group, without changing the total. Each section's groups are
        named exactly as the board draws them. The footer is exactly
        Guide, What's new, Contact, Privacy and Site map (N.3, which
        changes the owner's decision of 8 November 2026 on its seven
        links; Terms and License are on the site map and at the foot of
        the privacy page, two clicks away).
     H. A phone (plans/quiet.md, decisions 5 and 6, N4): the bar's tabs
        are the section pages, one for each, and nothing else; the phone
        menu holds what the tabs do not, Settings and the footer's
        links, and where the bar does not show (740x360) the section
        pages first. Every place the header's panels offer is a tab and
        a row away on a phone: since release 76 every section page lists
        all its section's rows, Learn's shortcuts too (M.1). From 768 px
        every width offers the same first clicks: 1440x900, 1024x768 and
        768x1024 through the header's panels.
     I. Breadcrumbs (plans/navigation.md, section 12), read from every
        built page: an item page (an address one level under a page the
        menus link: a book, a quote, a poem, an idiom, a fable, a word
        list) has one link back, to that page, named as the menu names
        it; no other page has a breadcrumb at all. Each item page's
        BreadcrumbList is Home, that page and the item, the same trail,
        and no other page carries one.
     J. The section pages (plans/quiet.md, decisions 5 and 6, and N1 to
        N7): every section with a `page` in the navigation data has its
        page at /menu/<section>/, and only those are built (so
        /menu/compete/ only with accounts on). Each has one h1, the
        section's name; holds exactly the links the data names, in
        order, and no address twice; has no words but its title, its
        group names and its links; and marks its section current in
        the header and the bar. Start typing opens the test and Next
        lesson follows this browser's progress, as the menus' does, and
        goes when every lesson is passed; both are filled buttons above
        the list. A row is a label and a chevron and nothing else, at
        least 44 px tall (48 px on a touch screen) and as wide as its
        list. Nothing scrolls sideways at 320, 390 and 1440 px, and the
        links are there with scripts off. Stats shows the line about
        this browser's runs. The pages are in sitemap.xml and on the
        site map.

   The corpus index pages (quotes, idioms, poetry, parables) draw their
   lists in the browser, so the second click is measured on the rendered
   page, not on the built HTML.

   Usage:
     OG_SKIP=1 npm run build                    # or GT_ACCOUNTS=1 ...
     node scripts/check-menu-coverage.mjs       # same GT_ACCOUNTS as the build
*/
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { sectionOf } from "../src/assets/js/nav-current.js";

const TASK = "menu-coverage";
const PORT = Number(process.env.PORT) || 8100 + ([...TASK].reduce((a, c) => a + c.charCodeAt(0), 0) % 600);
const ROOT = resolve("_site");

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err && err.message ? err.message : err}`);
  console.log("\nRUN ABORTED, the counts below are partial.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
});

/* Pages that are fine to leave out of the menu, and why. */
const EXEMPT = {
  "/": "the home page: the logo on every page links it",
  "/404.html": "shown for a missing page, never linked",
  "/contact-thanks/": "shown after the contact form is sent",
};
/* Taken off the public site (owner decision, 2026-10-08), and the blog
   with its feed (owner decision, 31 October 2026). The changelog came
   back as What's new in release 42 (owner, 15 November 2026), with its
   own feed at /changelog/feed.xml, and the roadmap in release 49. */
const REMOVED = ["/analytics/", "/community-stats/", "/cost/", "/tech-stack/", "/style-guide/", "/blog/", "/feed.xml",
  /* The owner's decisions of 8 November 2026: about and the FAQ joined
     the guide, the support pages went because the site takes no payments,
     the inbox with its announcements. */
  "/about/", "/faq/", "/support/", "/supporters/", "/inbox/"];

// ---------------------------------------------------------------- server
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".ico": "image/x-icon",
  ".xml": "application/xml; charset=utf-8",
};
try { await stat(join(ROOT, "index.html")); } catch {
  console.log("  FAIL  _site/index.html is missing: build first");
  console.log("\n0 passed, 1 failed"); process.exit(1);
}
const fileOf = (p) => normalize(join(ROOT, decodeURIComponent(p.endsWith("/") ? p + "index.html" : p)));
const server = createServer(async (req, res) => {
  const file = fileOf(new URL(req.url, "http://x").pathname);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end("not found"); }
});
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
const B = `http://127.0.0.1:${PORT}`;

// ------------------------------------------------------------------ data
const imp = (f) => import(pathToFileURL(resolve(f)).href).then((m) => m.default);
const nav = await imp("src/_data/navigation.js");
const site = await imp("src/_data/site.js");
const lessons = await imp("src/_data/lessons.js");
const drills = await imp("src/_data/drills.js");
const challenges = await imp("src/_data/challenges.js");
/* Library's links: Today and Shelves, then fifteen collections; with
   accounts on, This season's book after Shelves (release 64), by exactly
   its row, and Site totals after it (release 76, N.1). */
const LIBRARY_MAX = site.accounts.enabled ? 19 : 17;

/* A link as a site path plus query, without the #part. Off-site links,
   mail links and links to a part of the same page are null. */
const norm = (u, base = "/") => {
  if (!u || /^(https?:|mailto:|tel:|javascript:|#)/i.test(u) && !u.startsWith(B)) return null;
  const x = new URL(u, B + base);
  if (x.origin !== B) return null;
  let p = x.pathname;
  if (!p.endsWith("/") && !/\.[a-z0-9]+$/i.test(p)) p += "/";
  return p + x.search;
};
const pathOf = (u) => u.split("?")[0];
const params = (u) => new URLSearchParams(u.split("?")[1] || "");

const panelItems = nav.sections.flatMap((s) => s.groups.flatMap((g) => g.items.map((i) => ({ ...i, section: s.id }))));
/* Rows shown only to someone signed in who is in a group (only: "group";
   Group race, release 41e): in the panel and on the section's page for
   everyone, hidden from a new visitor by html:not([data-in-group]),
   before the first paint. check-group-race shows them in a group. */
const GROUP_ONLY = panelItems.filter((i) => i.only === "group").map((i) => i.href);

// ------------------------------- the first clicks, as each width shows them
const browser = await chromium.launch();
const WIDTHS = [
  { name: "1440x900", viewport: { width: 1440, height: 900 }, how: "panels" },
  { name: "1024x768", viewport: { width: 1024, height: 768 }, how: "panels" },
  { name: "768x1024", viewport: { width: 768, height: 1024 }, touch: true, how: "panels" },
  { name: "390x844", viewport: { width: 390, height: 844 }, touch: true, how: "bar" },
  { name: "740x360", viewport: { width: 740, height: 360 }, touch: true, how: "header-menu" },
];
const firstByWidth = {};
const surfaces = {};
for (const w of WIDTHS) {
  const ctx = await browser.newContext({ viewport: w.viewport, hasTouch: !!w.touch, isMobile: !!w.touch, serviceWorkers: "block" });
  await ctx.route("**/*", (r) => (r.request().url().startsWith(B) ? r.continue() : r.abort()));
  const page = await ctx.newPage();
  await page.goto(B + "/privacy/", { waitUntil: "load" });
  const got = { menu: [], tabs: [], footer: [], logo: [], search: [], header: [] };
  got.logo = await page.$$eval(".site-brand", (els) => els.filter((e) => e.offsetParent !== null).map((a) => a.getAttribute("href")));
  got.footer = await page.$$eval(".site-footer a[href]", (els) => els.map((a) => a.getAttribute("href")));
  if (w.how === "panels") {
    /* The header's buttons that are links: none since plans/quiet.md,
       N6 (Settings is in You's panel). */
    /* Sign in, by name (release 106), is the way to the account, which
       You's panel also links; it is not a place of the menu. */
    got.header = await page.$$eval(".site-header__tools > a[href]:not(#header-signin)", (els) => els.filter((a) => a.offsetParent !== null).map((a) => a.getAttribute("href")));
    /* What follows You's links: Sound and Dark theme, a switch each,
       and a link under each to its group in Settings. */
    got.tools = await page.$$eval("#section-panel-you .section-panel__list--tools .section-panel__link", (els) => els.map((e) => `${e.getAttribute("role") || "link"}:${e.textContent.trim()}:${e.getAttribute("href") || ""}`));
    const buttons = await page.$$("[data-section-button]");
    for (const b of buttons) {
      if (!(await b.isVisible())) continue;
      await b.click();
      await page.waitForTimeout(120);
      const id = await b.getAttribute("aria-controls");
      got.menu.push(...await page.$$eval(`#${id} .section-panel__groups a[href]`, (els) => els.filter((a) => a.offsetParent !== null).map((a) => a.getAttribute("href"))));
      await page.keyboard.press("Escape");
    }
  } else {
    /* The bar's tabs are plain links, each to its section's page. */
    if (w.how === "bar") got.tabs = await page.$$eval(".tab-bar a.tab-bar__tab", (els) => els.filter((a) => a.offsetParent !== null).map((a) => a.getAttribute("href")));
    got.barButtons = await page.$$eval(".tab-bar button, dialog[data-tab-sheet]", (els) => els.length);
    /* The Menu button, at the top right of the phone's header. */
    const m = await page.$("#header-menu");
    if (m && await m.isVisible()) await m.click();
    await page.waitForTimeout(250);
    got.menu = await page.$$eval("#phone-menu[open] a[href]", (els) => els.filter((a) => a.getClientRects().length > 0).map((a) => a.getAttribute("href")));
  }
  /* Search's "See all results" opens the search page. */
  await page.evaluate(() => { if (document.getElementById("phone-menu")?.open) document.getElementById("phone-menu").close(); window.openSearch && window.openSearch(); });
  await page.waitForTimeout(150);
  got.search = await page.$$eval("#site-search .site-search__see-all", (els) => els.map((a) => a.getAttribute("href")));
  firstByWidth[w.name] = got;
  surfaces[w.how] = surfaces[w.how] || got;
  await ctx.close();
}

const allFirst = (g) => [...g.menu, ...g.header, ...g.tabs, ...g.footer, ...g.logo, ...g.search];
const one = new Set(Object.values(firstByWidth).flatMap(allFirst).map((u) => norm(u)).filter(Boolean));

// ------------------------------------------------- A. every link is built
const menuLinks = [...new Set(Object.values(firstByWidth).flatMap(allFirst))];
const missing = [], badHash = [];
for (const u of menuLinks) {
  const n = norm(u);
  if (!n) continue;
  let html = "";
  try { html = await readFile(fileOf(pathOf(n)), "utf8"); } catch { missing.push(u); continue; }
  const hash = u.includes("#") ? u.split("#")[1] : "";
  if (hash && !new RegExp(`id=["']?${hash.replace(/[-]/g, "\\-")}["'\\s>]`).test(html)) badHash.push(u);
}
chk(menuLinks.length >= 30, "A. the menus and the footer have their links (sanity)", `${menuLinks.length} links, ${one.size} distinct pages`);
chk(missing.length === 0, "A. every first-click link opens a built page", missing.join(" "));
chk(badHash.length === 0, "A. every #part a first-click link names is on its page", badHash.join(" "));

// ------------------------------------------ the second click, rendered
const ctx = await browser.newContext({ serviceWorkers: "block" });
/* Nothing here may reach the network beyond this server. */
await ctx.route("**/*", (r) => (r.request().url().startsWith(B) ? r.continue() : r.abort()));
const page = await ctx.newPage();
const two = new Set(one);
/* The links in each opened page's main content, for H. */
const linksOf = new Map();
const hubs = [...new Set([...one].filter((u) => !u.includes("?")))];
for (const u of hubs) {
  await page.goto(B + u, { waitUntil: "load" });
  await page.waitForLoadState("networkidle", { timeout: 4000 }).catch(() => {});
  /* The library's lists are in their pages' HTML since 1 November 2026;
     they were drawn by a script, which this waited for. */
  const hrefs = await page.evaluate(() => [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")));
  linksOf.set(u, new Set());
  for (const h of hrefs) { const n = norm(h, u); if (n) { two.add(n); linksOf.get(u).add(n); } }
}
/* The pages a section page's rows open (Learn's Challenges, Drills and
   the rest), read too, for H's third press. Until 14 November the empty
   search page listed every place, so a shortcut was found there; search
   now lists nothing until something is typed (the quiet sweep), and a
   phone reaches a Learn shortcut by its own path: the tab, a row, then
   the shortcut on that row's page. */
async function readLinks(u) {
  await page.goto(B + u, { waitUntil: "load" });
  await page.waitForLoadState("networkidle", { timeout: 4000 }).catch(() => {});
  const hrefs = await page.evaluate(() => [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")));
  linksOf.set(u, new Set());
  for (const h of hrefs) { const n = norm(h, u); if (n) linksOf.get(u).add(n); }
}
for (const u of (nav.sectionPages || []).map((s) => s.page.href)) if (!linksOf.has(u)) await readLinks(u);
const rowPages = [...new Set([...linksOf].filter(([u]) => u.startsWith("/menu/")).flatMap(([, s]) => [...s]))]
  .filter((u) => !u.includes("?") && !linksOf.has(u));
for (const u of rowPages) await readLinks(u);
// ------------------------------------------------- J. the section pages
{
  const { readdir } = await import("node:fs/promises");
  const secPages = nav.sectionPages || [];
  const built = (await readdir(join(ROOT, "menu"), { withFileTypes: true }).catch(() => []))
    .filter((d) => d.isDirectory()).map((d) => `/menu/${d.name}/`).sort();
  const want = secPages.map((s) => s.page.href).sort();
  chk(secPages.length === (site.accounts.enabled ? 5 : 4) && JSON.stringify(built) === JSON.stringify(want),
    `J. a page for each of the ${site.accounts.enabled ? "five" : "four"} sections, and no other, is built under /menu/`, `built ${built.join(" ")}; the data names ${want.join(" ")}`);
  chk(secPages.every((s) => s.page.href === `/menu/${s.id}/`) && built.includes("/menu/compete/") === site.accounts.enabled,
    `J. each is at /menu/<section>/, and /menu/compete/ is ${site.accounts.enabled ? "built with accounts on" : "not built with accounts off"}`);

  /* What the data says a page holds: the filled button, then the rows. */
  const expected = (s) => s.page.links.map((i) => [i.label, i.href]);
  const primaryOf = (s) => (s.page.primary ? [s.page.primary.label, s.page.primary.href] : null);
  /* You, with accounts on, as a visitor who is not signed in sees it
     (plans/quiet.md, the profiles board; partials/you/header.njk): one
     quiet Sign in row, marked Optional, where the header would name
     them, and no Friends, Your public page or Account row, which have
     nothing to open until somebody signs in. The rows are in the page
     and not shown. Signed in, check-account-card reads the page. The
     Inbox row (release 35) is hidden with them: an inbox belongs to an
     account (check-inbox S). */
  const SIGNED_IN_ROWS = ["/you/inbox/", "/you/friends/", "/you/books/", "/you/page/", "/you/account/"];
  const signedOutYou = (s) => s.id === "you" && site.accounts.enabled;
  /* The rows the data marks signedIn (src/menu.njk hides them, and a
     group of them alone, signed out) are exactly these, in the build
     with accounts; none without. Your rival left You for Compete in
     release 76, where every row shows signed out. */
  const marked = panelItems.filter((i) => i.signedIn).map((i) => i.href);
  chk(JSON.stringify(marked) === JSON.stringify(site.accounts.enabled ? SIGNED_IN_ROWS : []) && panelItems.filter((i) => i.signedIn).every((i) => i.section === "you"),
    "J. the rows only someone signed in sees are You's Inbox, Friends, Books together, Your public page and Account", marked.join(" "));
  const shownItems = (s, g) => g.items.filter((i) => !(signedOutYou(s) && SIGNED_IN_ROWS.includes(i.href)) && !GROUP_ONLY.includes(i.href));
  /* Your picture (release 38, A5) is a row of You's Yours group since
     release 76, in both builds; on the You page it shows the picture and
     names it, and a new visitor's row says None. Signed out, with
     accounts, one Sign in row comes first (partials/you/header.njk). */
  const listedShown = (s) => (signedOutYou(s) ? [["Sign in", "/you/account/"], ...expected(s).filter(([, h]) => !SIGNED_IN_ROWS.includes(h))] : expected(s).filter(([, h]) => !GROUP_ONLY.includes(h)));
  const expectedShown = (s) => listedShown(s);
  const byId = Object.fromEntries(secPages.map((s) => [s.id, s]));
  chk(JSON.stringify(primaryOf(byId.practice)) === JSON.stringify(["Start typing", "/"]) && byId.learn.page.primary.id === "next-lesson" && secPages.filter((s) => s.page.primary).length === 2,
    "J. Start typing, to the test, and the lesson button (Start lessons, then Next lesson) are the two filled buttons in the data (N1)", secPages.map((s) => `${s.id}: ${s.page.primary ? s.page.primary.label : "none"}`).join(", "));
  /* Every section's page lists every row of its section under the
     group names, as the panel does (release 76, M.1): Learn's too, so
     its shortcuts are rows of the page (N2's five links gave way). */
  chk(secPages.every((s) => JSON.stringify(expected(s)) === JSON.stringify(s.groups.flatMap((g) => g.items).map((i) => [i.label, i.href])) && s.page.groups.every((g) => !!g.label)),
    "J. every section page lists all its section's rows, in the panel's order, under its titled groups (M.1)", secPages.map((s) => `${s.id} ${expected(s).length}`).join(", "));
  chk(JSON.stringify(expected(byId.learn)) === JSON.stringify([["Start lessons", byId.learn.page.primary.href], ["All lessons", "/lessons/"], ["Letter practice", "/practice/?mode=letters"], ["Adaptive practice", "/practice/?mode=adaptive"], ["Training", "/lessons/?view=training"], ["Home row", "/practice/?drill=home-row"], ["Top row", "/practice/?drill=top-row"], ["Bottom row", "/practice/?drill=bottom-row"], ["All drills", "/drills/"], ["Sprint", "/practice/?mode=time&duration=60&challenge=sp-60-60"], ["All challenges", "/challenges/"], ["Catch the Word", "/practice/game/"], ["Typing Race", "/practice/race/"], ["Boss Battle", "/practice/boss/"], ["All games", "/games/"]]),
    "J. Learn's page: Start lessons, then Lessons, Training (Letter practice, Adaptive practice and Training), Drills, Challenges and Games (N.2)", expected(byId.learn).map(([l]) => l).join(", "));
  /* The whole site comes first (N.1): Today, Shelves and, with
     accounts, This season's book and Site totals. */
  chk(JSON.stringify(byId.library.page.groups.map((g) => g.label)) === JSON.stringify(["The whole site", "Long texts", "Short texts", "Poems and songs", "Words and facts"]) && byId.library.page.links.length === LIBRARY_MAX && byId.library.page.links[0].href === "/today/" && byId.library.page.links[1].href === "/shelves/" && (!site.accounts.enabled || (byId.library.page.links[2].href === "/site-book/" && byId.library.page.links[3].href === "/totals/")),
    `J. Library's page lists The whole site (Today, Shelves${site.accounts.enabled ? ", This season's book and Site totals" : ""}), then its fifteen collections under their four group names (N.1, N.4)`, `${byId.library.page.links.length} in ${byId.library.page.groups.map((g) => g.label).join(", ")}`);
  /* A row may carry its group's name ("Lessons" for "All lessons"), so
     the data is held to the menus by address. */
  const strayData = secPages.flatMap((s) => s.page.links.filter((i) => !panelItems.some((x) => x.section === s.id && x.href === i.href)).map((i) => `${s.id} ${i.href}`));
  chk(strayData.length === 0, "J. every link on a section page is one of its section's own in the menus", strayData.join(" "));

  /* Read one page: its heading, its links and how they are drawn. */
  const readPage = (pg) => pg.evaluate(() => {
    const main = document.querySelector("main");
    const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
    /* The build sets an apostrophe as a curly one ("Today\u2019s quote");
       the data has the plain key. */
    const clean = (t) => t.replace(/\s+/g, " ").replace(/\u2019/g, "'").trim();
    const shown = (e) => e.offsetParent !== null;
    const rows = [...main.querySelectorAll(".glist__row")].map((a) => {
      const list = a.closest(".glist__rows");
      const value = a.querySelector(".glist__value");
      return {
        tag: a.tagName, label: clean(a.querySelector(".glist__label")?.textContent || ""), href: a.getAttribute("href"),
        text: clean(a.textContent), value: value && shown(value) ? clean(value.textContent) : "", ...box(a), listW: list ? list.getBoundingClientRect().width : 0,
        pictures: a.querySelectorAll("svg, img").length, chevrons: a.querySelectorAll(".glist__chevron svg").length,
        visible: shown(a),
      };
    });
    const btn = main.querySelector(".section-page__primary");
    return {
      h1: [...document.querySelectorAll("h1")].map((h) => clean(h.textContent)),
      links: [...main.querySelectorAll("a[href]")].filter(shown).map((a) => [clean(a.querySelector(".glist__label")?.textContent || a.textContent), a.getAttribute("href")]),
      controls: [...main.querySelectorAll("a, button, input, select, textarea, summary, [tabindex]")].filter(shown).length,
      groups: [...main.querySelectorAll(".glist__title")].map((h) => clean(h.textContent)),
      words: clean(main.innerText),
      rows,
      primary: btn ? { label: clean(btn.textContent), href: btn.getAttribute("href"), hidden: btn.hidden || !shown(btn), filled: btn.classList.contains("btn--primary"), ...box(btn) } : null,
      glistW: main.querySelector(".glist")?.getBoundingClientRect().width || 0,
      sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      width: document.documentElement.clientWidth,
      current: {
        header: [...document.querySelectorAll(".section-nav__item")].filter((it) => it.querySelector("[data-section-button][aria-current]")).map((it) => it.dataset.section),
        bar: [...document.querySelectorAll(".tab-bar__tab[aria-current]")].map((t) => t.dataset.tab),
      },
    };
  });

  const SIZES = [
    { name: "320x568", viewport: { width: 320, height: 568 }, touch: true },
    { name: "390x844", viewport: { width: 390, height: 844 }, touch: true },
    { name: "1440x900", viewport: { width: 1440, height: 900 } },
  ];
  const bad = { h1: [], links: [], repeat: [], words: [], rowShape: [], rowSize: [], primary: [], sideways: [], current: [], errors: [] };
  let rowsSeen = 0;
  for (const size of SIZES) {
    const c = await browser.newContext({ viewport: size.viewport, hasTouch: !!size.touch, isMobile: !!size.touch, serviceWorkers: "block" });
    await c.route("**/*", (r) => (r.request().url().startsWith(B) ? r.continue() : r.abort()));
    const pg = await c.newPage();
    pg.on("pageerror", (e) => bad.errors.push(`${size.name} ${e.message}`));
    for (const s of secPages) {
      const where = `${s.page.href} at ${size.name}`;
      const res = await pg.goto(B + s.page.href, { waitUntil: "load" });
      if (!res || res.status() !== 200) { bad.links.push(`${where}: not served`); continue; }
      await pg.waitForTimeout(200);
      const got = await readPage(pg);
      if (!(got.h1.length === 1 && got.h1[0] === s.label)) bad.h1.push(`${where}: ${JSON.stringify(got.h1)}`);
      if (JSON.stringify(got.links) !== JSON.stringify(expectedShown(s)) || got.controls !== got.links.length) bad.links.push(`${where}: ${JSON.stringify(got.links)}, ${got.controls} controls`);
      const hrefs = got.links.map(([, h]) => h);
      if (repeats(hrefs).length) bad.repeat.push(`${where}: ${repeats(hrefs).join(" ")}`);
      /* No explanation: the title, the button, the group names and the
         row labels are every word on the page of a new visitor. */
      /* Your picture's row says None for a new visitor (release 38, A7). */
      const said = (i) => (i.href === "/you/picture/" ? `${i.label} None` : i.label);
      const allowed = [s.label, ...(signedOutYou(s) ? ["Sign in Optional"] : []), ...(s.page.primary ? [s.page.primary.label] : []), ...s.page.groups.filter((g) => shownItems(s, g).length).flatMap((g) => [...(g.label ? [g.label] : []), ...shownItems(s, g).map(said)])].join(" ");
      /* The weekly hour's row counts down from the clock alone, for
         everyone (release 76, M.3; lb/compete-values.js): its value is
         the one word a new visitor sees beside a label on Compete. */
      const words = s.id === "compete" ? got.words.replace(/^(.* Weekly hour) (?:Opens in (?:\d+ d )?\d+ h|Opens in \d+ min|Open now)( .*)$/, "$1$2") : got.words;
      if (words !== allowed || JSON.stringify(got.groups) !== JSON.stringify(s.page.groups.filter((g) => g.label).map((g) => g.label))) bad.words.push(`${where}: "${got.words.slice(0, 160)}"`);
      const least = size.touch ? 48 : 44;
      for (const r of got.rows) {
        rowsSeen++;
        if (!r.visible && signedOutYou(s) && SIGNED_IN_ROWS.includes(r.href) && r.label !== "Sign in") continue;
        if (!r.visible && GROUP_ONLY.includes(r.href)) continue;
        /* A row is its label, and its value where it shows one (Sign in: Optional). */
        if (!(r.tag === "A" && r.visible && r.text === r.label + (r.value ? " " + r.value : "") && r.pictures === 1 && r.chevrons === 1)) bad.rowShape.push(`${where} ${r.label}: ${r.tag}, "${r.text}", ${r.pictures} pictures`);
        if (!(r.h >= least - 0.5 && Math.abs(r.w - r.listW) < 1 && Math.abs(r.listW - got.glistW) < 1 && r.x >= 0 && r.x + r.w <= got.width + 0.5)) bad.rowSize.push(`${where} ${r.label}: ${Math.round(r.w)}x${Math.round(r.h)} in a list ${Math.round(r.listW)} wide`);
      }
      const p = got.primary, wantP = primaryOf(s);
      if (wantP) {
        const firstRow = got.rows[0];
        if (!(p && !p.hidden && p.filled && p.label === wantP[0] && p.href === wantP[1] && p.h >= least - 0.5 && Math.abs(p.w - got.glistW) < 1 && firstRow && p.y + p.h <= firstRow.y)) bad.primary.push(`${where}: ${JSON.stringify(p)}`);
      } else if (p) bad.primary.push(`${where}: a button the data does not name`);
      if (got.sideways > 0) bad.sideways.push(`${where}: ${got.sideways} px`);
      /* The header marks the section from 768 px (You is a button among
         the tools); the bar marks it on a phone. */
      const mark = size.viewport.width >= 768 ? got.current.header : got.current.bar;
      if (JSON.stringify(mark) !== JSON.stringify([s.id])) bad.current.push(`${where}: ${JSON.stringify(mark)}`);
    }
    await c.close();
  }
  chk(bad.h1.length === 0, "J. each section page has one h1, the section's name", bad.h1.slice(0, 3).join(" | "));
  chk(bad.links.length === 0, "J. each holds exactly the links the data names, in order, and no other control", bad.links.slice(0, 2).join(" | "));
  chk(bad.repeat.length === 0, "J. no address twice on a section page", bad.repeat.join(" | "));
  chk(bad.words.length === 0, "J. no words but the title, the button, the group names and the row labels", bad.words.slice(0, 2).join(" | "));
  chk(rowsSeen >= 3 * 28 && bad.rowShape.length === 0, "J. every row is a link holding its label and one chevron, with no icon", `${rowsSeen} rows read; ${bad.rowShape.slice(0, 3).join(" | ")}`);
  chk(bad.rowSize.length === 0, "J. every row is at least 44 px tall (48 px on a touch screen) and as wide as its list", bad.rowSize.slice(0, 3).join(" | "));
  chk(bad.primary.length === 0, "J. Start typing and Next lesson are filled buttons above the list, as wide as it, to the right address", bad.primary.slice(0, 2).join(" | "));
  chk(bad.sideways.length === 0, "J. no sideways scroll at 320, 390 and 1440 px", bad.sideways.join(" | "));
  chk(bad.current.length === 0, "J. each marks its own section, and no other, in the header (from 768 px) and in the bar", bad.current.slice(0, 4).join(" | "));
  chk(bad.errors.length === 0, "J. no page error on a section page", bad.errors.slice(0, 2).join(" | "));
  chk(secPages.every((s) => sectionOf(s.page.href) === s.id) && sectionOf("/menu/") === null && sectionOf("/menu/nothing/") === null,
    "J. nav-current.js puts /menu/<section>/ in its section, and nothing else under /menu/");

  /* With scripts off the pages are the same lists of links. */
  {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, javaScriptEnabled: false, serviceWorkers: "block" });
    await c.route("**/*", (r) => (r.request().url().startsWith(B) ? r.continue() : r.abort()));
    const pg = await c.newPage();
    const off = [];
    for (const s of secPages) {
      await pg.goto(B + s.page.href, { waitUntil: "load" });
      const links = await pg.$$eval("main a[href]", (els) => els.filter((a) => a.offsetParent !== null).map((a) => [(a.querySelector(".glist__label") || a).textContent.replace(/\s+/g, " ").replace(/\u2019/g, "'").trim(), a.getAttribute("href"), a.getBoundingClientRect().height]));
      if (JSON.stringify(links.map(([l, h]) => [l, h])) !== JSON.stringify(expectedShown(s)) || links.some(([, , h]) => h < 44)) off.push(`${s.page.href}: ${JSON.stringify(links)}`);
    }
    chk(off.length === 0, "J. with scripts off, every link shown is there and can be pressed", off.slice(0, 2).join(" | "));
    await c.close();
  }

  /* Next lesson follows this browser's progress, by the menus' own code
     (nav.js), and Stats shows the line about this browser's runs. */
  {
    const order = nav.courseOrder.map(Number);
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: "block" });
    await c.route("**/*", (r) => (r.request().url().startsWith(B) ? r.continue() : r.abort()));
    const pg = await c.newPage();
    const seed = (passed, lifetime) => pg.evaluate(([ids, lt]) => {
      const lessonBests = {};
      for (const id of ids) lessonBests[id] = { wpm: 40, acc: 97, at: "2026-10-15T00:00:00.000Z" };
      localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: lt, preferences: {}, sessions: [], lessonBests }]));
      localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
    }, [passed, lifetime]);
    const state = () => pg.evaluate(() => {
      const a = document.querySelector("main [data-next-lesson]");
      const m = document.querySelector("#section-panel-learn [data-next-lesson]");
      return { href: a.getAttribute("href"), label: a.textContent.trim(), hidden: a.hidden || a.offsetParent === null, menu: m.getAttribute("href"), menuLabel: m.textContent.trim(), h: Math.round(a.getBoundingClientRect().height) };
    });
    await pg.goto(B + "/menu/learn/", { waitUntil: "load" });
    const fresh = await state();
    chk(fresh.href === `/practice/?lesson=${order[0]}` && !fresh.hidden && fresh.label === "Start lessons" && fresh.menuLabel === "Start lessons", "J. for a new visitor the button reads Start lessons and opens the first lesson of the course, as the Learn panel's row does", JSON.stringify(fresh));
    await seed(order.slice(0, 3), {});
    await pg.reload({ waitUntil: "load" });
    await pg.waitForFunction((h) => document.querySelector("main [data-next-lesson]").getAttribute("href") === h, `/practice/?lesson=${order[3]}`, { timeout: 8000 }).catch(() => {});
    const some = await state();
    chk(some.href === `/practice/?lesson=${order[3]}` && some.menu === some.href && !some.hidden, "J. with three lessons passed it is the fourth in teaching order, as the header's Learn panel's is", JSON.stringify(some));
    chk(some.label === "Next lesson" && some.menuLabel === "Next lesson" && some.h === fresh.h, "J. and it reads Next lesson, on the page and in the panel, at the same height", JSON.stringify({ fresh, some }));
    await seed(order, {});
    await pg.reload({ waitUntil: "load" });
    await pg.waitForFunction(() => document.querySelector("main [data-next-lesson]").hidden, null, { timeout: 8000 }).catch(() => {});
    const done = await pg.evaluate(() => ({ hidden: document.querySelector("main [data-next-lesson]").offsetParent === null, first: document.querySelector("main .glist__row .glist__label").textContent.trim(), sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
    chk(done.hidden && done.first === "All lessons" && done.sideways <= 0, "J. with every lesson passed Next lesson goes, and the list stays", JSON.stringify(done));

    await pg.goto(B + "/menu/you/", { waitUntil: "load" });
    await pg.waitForTimeout(200);
    const none = await readPage(pg);
    const lineOf = (r) => (r.rows.find((x) => x.label === "Stats") || {}).value;
    await seed([], { sessions: 12, bestTestWpm: 64 });
    await pg.reload({ waitUntil: "load" });
    await pg.waitForFunction(() => { const e = document.querySelector("main [data-you-summary]"); return e && !e.hidden; }, null, { timeout: 8000 }).catch(() => {});
    const you = await readPage(pg);
    const statsRow = you.rows.find((r) => r.label === "Stats") || {};
    chk(lineOf(none) === "" && /best 64 wpm/.test(lineOf(you) || ""),
      "J. Stats shows its line (streak, level, best speed) once there are runs, and nothing before", JSON.stringify({ before: lineOf(none), after: lineOf(you) }));
    chk(statsRow.h >= 47.5 && Math.abs(statsRow.w - statsRow.listW) < 1 && you.sideways <= 0 && statsRow.chevrons === 1, "J. and the row keeps its size with the line in it", JSON.stringify(statsRow));
    const account = you.rows.find((r) => r.label === "Account");
    chk(site.accounts.enabled ? !!account && account.href === "/you/account/" : !account, `J. You's page ${site.accounts.enabled ? "has the Account row, to the account's own page" : "has no Account row with accounts off"}`);
    await c.close();
  }
}

await browser.close();
server.close();
const reachPaths = new Set([...two].map(pathOf));
console.log(`  ....  ${one.size} pages in one click, ${hubs.length} of them opened, ${reachPaths.size} paths in two clicks`);

// ---------------------------------------------- B. every sitemap page
const sitemap = [...(await readFile(join(ROOT, "sitemap.xml"), "utf8")).matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => new URL(m[1]).pathname);
const lost = sitemap.filter((p) => !reachPaths.has(p) && !EXEMPT[p]);
const byDir = {};
for (const p of lost) { const k = "/" + (p.split("/")[1] || "") + "/"; (byDir[k] = byDir[k] || []).push(p); }
chk(sitemap.length > 1000, "B. the sitemap lists the site (sanity)", `${sitemap.length} pages`);
chk(lost.length === 0, "B. every page in the sitemap is at most two clicks from the menu or the footer",
  Object.entries(byDir).map(([k, v]) => `${k} ${v.length} (e.g. ${v[0]})`).join("; "));

{
  /* J, from the files: the section pages are listed for search engines
     as other index pages are, and the site map links each. */
  const menuPages = (nav.sectionPages || []).map((s) => s.page.href);
  const human = await readFile(join(ROOT, "sitemap/index.html"), "utf8");
  const notListed = menuPages.filter((p) => !sitemap.includes(p));
  const notLinked = menuPages.filter((p) => !new RegExp(`href=["']?${p}["'\\s>]`).test(human));
  chk(notListed.length === 0 && sitemap.filter((p) => p.startsWith("/menu/")).length === menuPages.length, "J. sitemap.xml lists the section pages, and nothing else under /menu/", notListed.join(" "));
  chk(notLinked.length === 0, "J. the site map links every section page", notLinked.join(" "));
}

// ----------------------------------------------------- C. the two builds
const compete = new Set(panelItems.filter((i) => i.section === "compete").map((i) => i.href));
if (site.accounts.enabled) {
  /* The ranked runs are one row, Ranked runs, whose page lists the five
     (plans/quiet.md, section 7, answer 3): each run is two clicks away. */
  chk(compete.has("/ranked/") && compete.has("/leaderboards/") && one.has("/ranked/") && one.has("/leaderboards/") && two.has("/practice/?ranked=daily") && two.has("/practice/?ranked=time-15"),
    "C. with accounts on, Leaderboards and Ranked runs are in Compete, a section of the bar, and each ranked run is on the Ranked runs page");
} else {
  chk(![...one].some((u) => u.startsWith("/leaderboards/") || params(u).has("ranked")), "C. with accounts off, no menu or footer link goes to a leaderboard");
}

// ---------------------------------- D. every lesson, drill and challenge
const reachedBy = (key) => new Set([...two].filter((u) => pathOf(u) === "/practice/").map((u) => params(u).get(key)).filter(Boolean));
const L = reachedBy("lesson"), Dr = reachedBy("drill"), C = reachedBy("challenge");
const noL = lessons.map((l) => String(l.id)).filter((id) => !L.has(id));
const noD = drills.map((d) => d.id).filter((id) => !Dr.has(id));
const noC = challenges.map((c) => c.id).filter((id) => !C.has(id));
chk(noL.length === 0, "D. every lesson is at most two clicks away", `${lessons.length} lessons; missing ${noL.slice(0, 8).join(" ") || "none"}`);
chk(noD.length === 0, "D. every drill is at most two clicks away", `${drills.length} drills; missing ${noD.slice(0, 8).join(" ") || "none"}`);
chk(noC.length === 0, "D. every challenge is at most two clicks away", `${challenges.length} challenges; missing ${noC.slice(0, 8).join(" ") || "none"}`);

// ------------------------------------------------- E. no removed pages
const stray = [...one].filter((u) => REMOVED.includes(pathOf(u)));
chk(stray.length === 0, "E. the menus and the footer link none of the pages taken off the site", stray.join(" "));

// ---------------------------------------- F. no repeats, one label one place
/* A declaration, so that J, above, may use it too. */
function repeats(list) { return list.filter((u, i) => list.indexOf(u) !== i); }
const desk = surfaces.panels || { menu: [], footer: [], header: [] };
const phoneSurf = surfaces.bar || { menu: [] };
chk(repeats([...desk.menu, ...desk.header]).length === 0, "F. no address twice in the header's panels and buttons", repeats([...desk.menu, ...desk.header]).join(" "));
const buttonItems = panelItems.filter((i) => i.headerButton);
chk(desk.header.length === 0 && buttonItems.length === 0 && desk.menu.filter((u) => u === "/settings/").length === 1,
  "F. Settings is a link of You's panel, and no link is a header button of its own (plans/quiet.md, N6)", `${desk.header.join(" ")}; in a panel: ${desk.menu.includes("/settings/")}`);
chk((desk.tools || []).join() === "switch:Sound:,link:Sound settings:/settings/#sound,switch:Dark theme:,link:Look settings:/settings/#theme",
  "F. after You's links: Sound and Dark theme, a switch each, and a link to each one's settings", (desk.tools || []).join(" | "));
chk(repeats(phoneSurf.menu).length === 0, "F. no address twice in the phone menu", repeats(phoneSurf.menu).join(" "));
chk(repeats(desk.footer).length === 0, "F. no address twice in the footer", repeats(desk.footer).join(" "));
const labelTo = new Map();
for (const i of [...panelItems, ...nav.footer]) {
  const set = labelTo.get(i.label) || new Set();
  set.add(i.href);
  labelTo.set(i.label, set);
}
const twoPlaces = [...labelTo].filter(([, v]) => v.size > 1).map(([k]) => k);
chk(twoPlaces.length === 0, "F. no label leads to two places", twoPlaces.join(", "));

// ----------------------------------------------------------- G. counts
const perSection = nav.sections.map((s) => [s.label, s.groups.reduce((n, g) => n + g.items.filter((i) => !i.headerButton).length, 0), s.groups.length, Math.max(...s.groups.map((g) => g.items.length))]);
const total = nav.sections.reduce((n, s) => n + s.groups.reduce((m, g) => m + g.items.length, 0), 0);
/* Before release 76 the total grew row by row under the owner's word
   (see G at the top), to 61 with accounts on and 46 without. Release 76
   (M.1 to M.4, N.1, N.2) adds exactly its new rows: with accounts on
   Weekly hour, Teams, Share my progress and Your picture, less Group
   race, which went to each group's rows inside Groups (64); without
   them Your picture (47). */
/* Releases 75 and 70 add Classes and Families beside Groups (S.7 A, 70.6 A): 66 with accounts on. */
/* Release 82 adds Dialogue to Practice's Type a test, by exactly its
   row, in both builds (plans/boards.md, "Release 82, Dialogue mode"). */
/* Release 90 adds Dictionary to Practice's Type a test, by exactly its
   row, in both builds (plans/boards.md, "Release 90, Webster's words and
   Dictionary mode"). */
/* Release 120 adds Take the tour to You's Account group, after
   Settings, by exactly its row, in both builds. */
const PANEL_MAX = site.accounts.enabled ? 64 + 2 + 1 + 1 + 1 : 46 + 1 + 1 + 1 + 1;
/* M.2: at most five groups in a section, each with a title and at most
   five rows. */
chk(nav.sections.every((s) => s.groups.length >= 1 && s.groups.length <= 5 && s.groups.every((g) => typeof g.label === "string" && g.label && g.items.length >= 1 && g.items.length <= 5)),
  "G. every section is titled groups of at most five rows, at most five groups (M.1, M.2)", perSection.map(([l, c, g, most]) => `${l} ${c} in ${g}, at most ${most}`).join("; "));
/* The groups, named and ordered as the board draws them (Compete, You,
   N.1 to N.4). Classes (75) and Families (70) join Compete's Together
   when they are built. */
const GROUPS = {
  practice: ["Type a test", "Other ways to type"],
  learn: ["Lessons", "Training", "Drills", "Challenges", "Games"],
  library: ["The whole site", "Long texts", "Short texts", "Poems and songs", "Words and facts"],
  ...(site.accounts.enabled ? { compete: ["Boards", "This week", "Together"] } : {}),
  you: site.accounts.enabled ? ["Messages", "Your progress", "People", "Yours", "Account"] : ["Messages", "Your progress", "Yours", "Account"],
};
const groupsNow = Object.fromEntries(nav.sections.map((s) => [s.id, s.groups.map((g) => g.label)]));
chk(JSON.stringify(groupsNow) === JSON.stringify(GROUPS), "G. each section's groups are the board's, in its order", JSON.stringify(groupsNow));
const rowsOf = (sec, grp) => ((nav.sections.find((s) => s.id === sec) || { groups: [] }).groups.find((g) => g.label === grp) || { items: [] }).items.map((i) => i.label);
const ROWS = [
  ["practice", "Type a test", ["Start typing", "Today's quote", "Dialogue", "Dictionary", "Your texts"]],
  ["practice", "Other ways to type", ["Endurance", "Dictation"]],
  ["learn", "Training", ["Letter practice", "Adaptive practice", "Training"]],
  ["library", "The whole site", site.accounts.enabled ? ["Today", "Shelves", "This season's book", "Site totals"] : ["Today", "Shelves"]],
  ...(site.accounts.enabled ? [
    ["compete", "Boards", ["Leaderboards", "Ranked runs", "Rating", "Most improved", "Weekly leagues"]],
    ["compete", "This week", ["Weekly hour", "Your rival"]],
    ["compete", "Together", ["Groups", "Teams", "Classes", "Families"]],
    ["you", "People", ["Friends", "Books together", "Your public page"]],
  ] : []),
  ["you", "Messages", site.accounts.enabled ? ["Inbox", "Messages", "Ideas and problems"] : ["Messages", "Ideas and problems"]],
  ["you", "Your progress", site.accounts.enabled ? ["Stats", "Personal bests", "Achievements", "Highlights and notes", "Share my progress"] : ["Stats", "Personal bests", "Achievements", "Highlights and notes"]],
  ["you", "Yours", ["Pinned", "Your collections", "Your picture"]],
  ["you", "Account", site.accounts.enabled ? ["Account", "Settings", "Take the tour"] : ["Settings", "Take the tour"]],
];
const wrongRows = ROWS.filter(([sec, grp, want]) => JSON.stringify(rowsOf(sec, grp)) !== JSON.stringify(want)).map(([sec, grp]) => `${sec}/${grp}: ${rowsOf(sec, grp).join(", ")}`);
chk(wrongRows.length === 0, "G. the rows of Practice, Training, The whole site, Compete and You are the board's (M.1, N.1, N.2)", wrongRows.join(" | "));
chk(!panelItems.some((i) => ["/groups/race/"].includes(i.href)) && !panelItems.some((i) => i.section === "compete" && i.href === "/totals/") && !panelItems.some((i) => i.section === "you" && i.href === "/you/rival/"),
  "G. Group race is not a menu row (M.4), Site totals left Compete (N.1) and Your rival left You");
/* A link the header showed as a button of its own would not be in a
   panel; none is, so the panels hold all 47 (64 with accounts on). */
const inPanels = total - panelItems.filter((i) => i.headerButton).length;
/* A new visitor is in no group, so the rows only someone in a group sees
   are in the panels and not shown (GROUP_ONLY, above). */
const shownPanels = inPanels - GROUP_ONLY.length;
chk(inPanels <= PANEL_MAX && desk.menu.length === shownPanels && desk.menu.length + desk.header.length + GROUP_ONLY.length === total, `G. at most ${PANEL_MAX} in all the panels together, and the panels and the header's buttons show every link (${GROUP_ONLY.length} only to someone in a group)`, `${total} in the data, ${desk.menu.length} in panels, ${desk.header.length} as buttons`);
const FOOTER = [["Guide", "/guide/"], ["What's new", "/changelog/"], ["Contact", "/contact/"], ["Privacy", "/privacy/"], ["Site map", "/sitemap/"]];
chk(JSON.stringify(nav.footer.map((i) => [i.label, i.href])) === JSON.stringify(FOOTER) && desk.footer.length === nav.footer.length,
  "G. the footer is Guide, What's new, Contact, Privacy and Site map (N.3)", nav.footer.map((i) => i.label).join(", "));
/* Terms and License, off the footer since N.3: on the site map and in
   a line at the foot of the privacy page, both one footer click away. */
{
  const priv = await readFile(join(ROOT, "privacy", "index.html"), "utf8");
  const map = await readFile(join(ROOT, "sitemap", "index.html"), "utf8");
  const main = (h) => (h.match(/<main\b[\s\S]*?<\/main>/) || [""])[0];
  const links = (h) => [...main(h).matchAll(/<a\b[^>]*href="?([^"\s>]+)/g)].map((m) => m[1]);
  const tail = links(priv).slice(-2);
  chk(JSON.stringify(tail) === JSON.stringify(["/terms/", "/license/"]) && links(map).includes("/terms/") && links(map).includes("/license/"),
    "G. Terms and License are the last two links of the privacy page, and on the site map (N.3)", `privacy ends ${tail.join(" ")}`);
}

// ------------------------------------- H. a phone, and every width
{
  const secHrefs = (nav.sectionPages || []).map((s) => s.page.href);
  const menuWant = ["/settings/", ...nav.footer.map((i) => i.href)];
  const bar = firstByWidth["390x844"], side = firstByWidth["740x360"];
  chk(JSON.stringify(bar.tabs) === JSON.stringify(secHrefs) && bar.barButtons === 0,
    "H. the bar's tabs are the section pages, one for each, and no tab is a button or has a sheet", `${bar.tabs.join(" ")}; ${bar.barButtons} buttons or sheets`);
  chk(JSON.stringify(bar.menu) === JSON.stringify(menuWant), "H. with the bar, the phone menu holds Settings and the footer's links, and no section", bar.menu.join(" "));
  chk(side.tabs.length === 0 && JSON.stringify(side.menu) === JSON.stringify([...secHrefs, ...menuWant]), "H. without the bar (740x360), the phone menu lists the section pages first", side.menu.join(" "));

  /* What a phone reaches: its first presses, then a row on a page one
     of those opens, then a link on the page that row opens. */
  const step = (set) => new Set([...set, ...[...set].flatMap((u) => [...(linksOf.get(u) || [])])]);
  const phone1 = new Set(allFirst(bar).map((u) => norm(u)).filter(Boolean));
  const phone2 = step(phone1), phone3 = step(phone2);
  const deskFirst = [...new Set([...desk.menu, ...desk.header, ...desk.footer].map((u) => norm(u)).filter(Boolean))];
  const further = deskFirst.filter((u) => !phone2.has(u));
  void phone3;
  chk(deskFirst.length >= 30 && further.length === 0,
    "H. on a phone every place the header offers is a tab and a row away, Learn's shortcuts too (M.1)", `${deskFirst.length} places, ${further.length} a page further: ${further.join(" ") || "none"}`);
  const sideFirst = new Set(allFirst(side).map((u) => norm(u)).filter(Boolean));
  chk([...phone1].every((u) => sideFirst.has(u)), "H. held sideways the menu and the footer offer every first press the bar and the menu do", [...phone1].filter((u) => !sideFirst.has(u)).join(" "));
}
const key = (g) => [...new Set(allFirst(g).map((u) => norm(u)).filter(Boolean))].sort().join(" ");
const ref = key(firstByWidth["1440x900"]);
for (const w of WIDTHS.filter((x) => x.how === "panels")) {
  const g = firstByWidth[w.name];
  chk(key(g) === ref && g.menu.length > 0, `H. at ${w.name} the visible menu and the footer offer every first click`, `${g.menu.length} menu links, ${g.header.length} header buttons, ${g.footer.length} footer links`);
}

// --------------------------------------------------- I. breadcrumbs
{
  /* The pages the menus link that hold item pages, with the menu's name. */
  const index = new Map(panelItems.filter((i) => /^\/[a-z-]+\/$/.test(i.href)).map((i) => [i.href, i.label]));
  const pages = [];
  const walk = async (dir, url) => {
    const { readdir } = await import("node:fs/promises");
    for (const d of await readdir(dir, { withFileTypes: true })) {
      if (!d.isDirectory() || ["assets", "data", "og", "_headers"].includes(d.name)) continue;
      const sub = join(dir, d.name);
      const u = url + d.name + "/";
      try { await stat(join(sub, "index.html")); pages.push(u); } catch {}
      if (u.split("/").length < 4) await walk(sub, u);
    }
  };
  await walk(ROOT, "/");
  const text = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const attr = (tag, name) => { const m = tag.match(new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`)); return m ? (m[1] ?? m[2] ?? m[3]) : null; };
  const wrongItem = [], strayCrumb = [], wrongLd = [], strayLd = [];
  let items = 0;
  for (const u of pages) {
    const html = await readFile(join(ROOT, u, "index.html"), "utf8");
    const navs = [...html.matchAll(/<nav\b([^>]*)>([\s\S]*?)<\/nav>/g)].filter((m) => /\bbreadcrumbs\b/.test(attr(m[1], "class") || "") || attr(m[1], "aria-label") === "Breadcrumb");
    const m = /^(\/[a-z-]+\/)[^/]+\/$/.exec(u);
    /* A page a menu links to itself (Group race at /groups/race/, 41e) is a
       section page beside its neighbor, not an item of it. */
    const named = panelItems.some((i) => i.href === u);
    const parent = m && index.has(m[1]) && !named ? { href: m[1], label: index.get(m[1]) } : null;
    let ld = null;
    try { ld = JSON.parse((html.match(/<script type="?application\/ld\+json"?>([\s\S]*?)<\/script>/) || [])[1] || "null"); } catch {}
    const graph = (ld && ld["@graph"]) || [];
    const list = graph.find((x) => x["@type"] === "BreadcrumbList");
    const web = graph.find((x) => x["@type"] === "WebPage");
    if (parent) {
      items++;
      const links = navs.length === 1 ? [...navs[0][2].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)] : [];
      if (!(navs.length === 1 && attr(navs[0][1], "aria-label") === "Breadcrumb" && links.length === 1 && attr(links[0][1], "href") === parent.href && text(links[0][2]) === parent.label)) {
        wrongItem.push(`${u} ${navs.length} trails, ${links.map((l) => `${attr(l[1], "href")}="${text(l[2])}"`).join(" ")}`);
      }
      const e = list && list.itemListElement || [];
      if (!(e.length === 3 && e[0].name === "Home" && e[0].item === "https://guerillatype.com/" && e[1].name === parent.label && e[1].item === `https://guerillatype.com${parent.href}` && e[2].name && !e[2].item
        && web && web.breadcrumb && web.breadcrumb["@id"] === list["@id"])) wrongLd.push(`${u} ${JSON.stringify(e.map((x) => x.name))}`);
    } else {
      if (navs.length) strayCrumb.push(u);
      if (list || (web && web.breadcrumb)) strayLd.push(u);
    }
  }
  chk(items > 1500 && pages.length > items, "I. the item pages and the rest were read (sanity)", `${items} item pages of ${pages.length}`);
  chk(wrongItem.length === 0, "I. every item page has one link back, to its collection, named as the menu names it", wrongItem.slice(0, 4).join(" | "));
  chk(strayCrumb.length === 0, "I. no other page has a breadcrumb", strayCrumb.slice(0, 8).join(" "));
  chk(wrongLd.length === 0, "I. every item page's BreadcrumbList is Home, its collection and the item", wrongLd.slice(0, 4).join(" | "));
  chk(strayLd.length === 0, "I. no other page carries a BreadcrumbList", strayLd.slice(0, 8).join(" "));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
