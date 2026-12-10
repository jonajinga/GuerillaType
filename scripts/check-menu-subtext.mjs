/* The menus list their pages by label alone.

   The owner: the one-line descriptions under every menu item were information
   overload. They are gone from the header's section panels and the
   phone menu alike (plans/navigation.md, sections 5 and 6). The words
   they held still find their pages: src/_data/navigation.js keeps them
   as each link's keywords, and the site search reads them (the menu's
   own filter box went with the old drawer, decision 11).

   What must hold:
     A. No description element is rendered in either menu, on any page:
        a panel link holds its label and nothing else, and a row of the
        phone menu its label and a chevron or a switch, with no second
        line or footnote (You's rows, in the menu since release 125,
        keep their values at their right, as on the You page).
     B. Every navigation link carries keywords richer than its label, and
        the site search finds a page by one of its old description words
        (copyright, License; cookies, Privacy; answered, Guide, which
        holds the FAQ since 8 November 2026).
     C. A panel link is one line, its label alone, with no icon in it:
        a large place at 22 px or more, every other link of a section's
        panel in small type, each a 44 px target (the Apple way, 22
        November 2026).
     D. The phone menu's rows are at least 48 px tall at 375 px, and
        every one of its rows can be reached by scrolling the menu on a
        landscape phone (568x320).
     E. Nothing else in the menus changed: the same labels and hrefs as
        the navigation data, in the same order, in the panels and in the
        phone menu (the section pages, shown only where the bar is not;
        with accounts, the Sign in row; You's rows, since release 125;
        then the footer's links under More: plans/quiet.md, N4).
        A link the header shows as a button of its own (Settings, from
        7 November 2026 to N6, and again since release 125) is that
        button, named by its label, and not in its section's panel.
     F. A group's title (release 125, back to release 76's columns, M.6):
        each panel shows all its groups side by side, each a plain title
        over its links, as the data names them, in order, after the
        section's large places under their own title (the Apple way); no
        group is a button and no group has a line under it (release
        119's lines went with its two-pane panels; the data keeps them).

   Usage:
     OG_SKIP=1 npm run build                    # or GT_ACCOUNTS=1 ...
     node scripts/check-menu-subtext.mjs        # same GT_ACCOUNTS as the build
*/
import { smartQuotes } from "../src/assets/js/util/typeset.js";
import { createServer } from "node:http";
import { readFile, stat, readdir } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";

const TASK = "menu-subtext";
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

// ---------------------------------------------------------------- server
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".ico": "image/x-icon",
};
try { await stat(join(ROOT, "index.html")); } catch {
  console.log("  FAIL  _site/index.html is missing: build first");
  console.log("\n0 passed, 1 failed"); process.exit(1);
}
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const file = normalize(join(ROOT, p));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end("not found"); }
});
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
const B = `http://127.0.0.1:${PORT}`;

const site = (await import(pathToFileURL(resolve("src/_data/site.js")).href)).default;
const nav = (await import(pathToFileURL(resolve("src/_data/navigation.js")).href)).default;
const items = nav.sections.flatMap((s) => s.groups.flatMap((g) => g.items));

// --------------------------------------------------- A. static, every page
async function walk(dir, out = []) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) await walk(p, out);
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}
const pages = await walk(ROOT);
let withPanels = 0, withMenu = 0, extra = 0;
const extraOn = [];
/* A menu link whose text is followed by an element before </a>. */
/* Release 188: the last row of a section's panel has a chevron after its label. */
const NOT_ALONE = /<a class="section-panel__link"[^>]*>[^<]*<(?!\/a>|svg)/;
/* The phone menu, whole: its rows are the grouped list's, and none has
   the list's second line or footnote. Since release 125 it holds You's
   rows, whose values (the Inbox's count, Stats' line, who is signed
   in) sit at their right, as on the You
   page: a value, not a second line. */
/* Your picture's menu took the phone menu's place in release 200, at
   every width. */
const PHONE_MENU = /<dialog\b[^>]*\bid="?picture-menu\b[\s\S]*?<\/dialog>/;
const MORE_WORDS = /glist__(?:sub|footnote)/;
for (const f of pages) {
  const h = await readFile(f, "utf8");
  if (h.includes("section-panel__link")) withPanels++;
  const menu = (h.match(PHONE_MENU) || [""])[0];
  if (menu.includes("pm-row")) withMenu++;
  if (NOT_ALONE.test(h) || MORE_WORDS.test(menu) || h.includes("mega__desc") || h.includes("nav-panel__item-desc")) { extra++; if (extraOn.length < 3) extraOn.push(f.slice(ROOT.length)); }
}
chk(withPanels > 100 && withMenu > 100, "A. the section panels and your picture's menu are on the pages (sanity)", `${pages.length} pages, panels on ${withPanels}, your picture's menu on ${withMenu}`);
chk(extra === 0, "A. no page renders anything but the label inside a panel link, or a second line in a row of your picture's menu", extra ? `${extra} pages, e.g. ${extraOn.join(" ")}` : "");

// ------------------------------------------------------------ browser
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
page.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 160)));
await page.route("**/*", (r) => (r.request().url().startsWith(B) ? r.continue() : r.abort()));
await page.goto(`${B}/privacy/`, { waitUntil: "load" });

// E. labels and hrefs match the navigation data, in order
/* Labels as the build sets them: curly quotes (eleventy.config.js
   curly-copy; plans/copy.md, Typography). The rows after You's links
   (Sound, Dark theme and the link under each; plans/quiet.md, N6) are
   not links of the navigation data: check-keyboard-paths, K, has them. */
/* Release 125: each panel's groups, in the data's order, as columns;
   since the Apple way (22 November 2026) after the section's large
   places and the small link under them (page.panel.lead). */
const curly = (t) => smartQuotes(" " + t).slice(1);
/* The sections of the header's row; You's is your picture's menu
   (release 200), checked below. */
const panelSections = nav.sections.filter((s) => s.page && !s.tool);
const leadLinks = (l) => (l ? [...l.items, ...(l.under ? [l.under] : [])] : []);
/* Release 188 (the owner, November 28, 2026): a section of the header's
   row shows titled columns of up to four links and its last row; You's
   panel keeps its groups. */
const expected = panelSections.flatMap((s) => (s.page.panel.blocks ? [...s.page.panel.blocks.flatMap((b) => b.items), s.page.panel.last] : [...leadLinks(s.page.panel.lead), ...s.page.panel.groups.flatMap((g) => g.items)]))
  .filter((i) => !i.headerButton).map((i) => [curly(i.label), i.href]);
const rendered = await page.$$eval(":is(.section-panel__lead, .section-panel__groups) .section-panel__link", (els) => els.map((a) => [a.textContent.trim(), a.getAttribute("href")]));
chk(expected.length >= 20 && rendered.length === expected.length, "E. the section panels render the links the data flags for them (the rest are on each section's page: check-menu-coverage, G)", `${rendered.length} links of ${expected.length}`);
chk(JSON.stringify(rendered) === JSON.stringify(expected), "E. same labels and hrefs, same order, in the panels");
{
  /* Release 188: a section of the row shows columns, each a plain title over
     its list of links, as the data names them; You's panel keeps its groups
     (it is made again in a later release). */
  const titlesWant = panelSections.flatMap((s) => (s.page.panel.blocks ? s.page.panel.blocks : [...(s.page.panel.lead ? [s.page.panel.lead] : []), ...s.page.panel.groups]).map((g) => curly(g.label)));
  const titles = await page.$$eval("[data-section-panel] :is(.section-panel__lead, .section-panel__group)", (els) => els.map((g) => {
    const t = g.querySelector(":scope > .section-panel__label");
    const list = g.querySelector(":scope > .section-panel__list");
    return { title: t ? t.textContent.trim() : "", tag: t ? t.tagName : "", named: !!t && !!list && list.getAttribute("aria-labelledby") === t.id, kids: g.children.length };
  }));
  chk(JSON.stringify(titles.map((t) => t.title)) === JSON.stringify(titlesWant) && titles.every((t) => t.tag === "P" && t.named && t.kids === 2),
    "F. each panel's columns are its data's, in order, each a plain title naming its list of links (M.6, back since release 125; release 188)", `${titles.length} of ${titlesWant.length}`);
  chk(await page.evaluate(() => !document.querySelector("[data-panel-head], .section-panel__line, .section-panel__head, [data-panel-links]")), "F. no group is a button, and no group has a line under it");
}
const buttonsRendered = await page.$$eval("[data-header-link]", (els) => els.map((a) => [a.getAttribute("aria-label"), a.getAttribute("href")]));
chk(buttonsRendered.length === 0 && items.filter((i) => i.headerButton).length === 0, "E. the header has no link of its own: Settings is a button in your picture's menu (release 200)", JSON.stringify(buttonsRendered));
/* Your picture's menu (release 200): the sections (shown only where the
   phone's bar is not), what has arrived, You's groups Progress, People
   and Gear and, with accounts, Account, each row its icon and its label
   (release 367). Everything in You is the card's picture (release 381). */
const youSec = nav.sectionPages.find((s) => s.id === "you");
const phoneExpected = [
  ...nav.barSections.map((s) => [s.label, s.page.href]),
  /* The Field Post, with accounts (release 227). */
  ...youSec.page.panel.news.map((i) => [curly(i.label), i.href]),
  ...youSec.page.panel.blocks.flatMap((b) => b.items).map((i) => [curly(i.label), i.href]),
  /* Account, for someone signed in (release 367). Sign in is
     no row any more: it stands in the card, in the name's place. */
  ...(youSec.page.panel.account ? [[youSec.page.panel.account.label, youSec.page.panel.account.href]] : []),
];
const phoneRendered = await page.$$eval("#picture-menu a.pm-row", (els) => els.map((a) => [a.querySelector(".pm-row__label").textContent.trim(), a.getAttribute("href")]));
chk(JSON.stringify(phoneRendered) === JSON.stringify(phoneExpected), `E. and in your picture's menu: the section pages, what has arrived, You's groups${site.accounts.enabled ? " and Account" : ""}`, `${phoneRendered.length} of ${phoneExpected.length}: ${JSON.stringify(phoneRendered)}`);
const phoneWords = await page.$$eval("#picture-menu .pm-row", (els) => els.filter((r) => r.textContent.replace(/\s+/g, " ").trim() !== r.querySelector(".pm-row__label").textContent.trim()).map((r) => r.textContent.trim()));
chk(phoneWords.length === 0, "A. a row of your picture's menu holds no words but its label", phoneWords.join(" | "));

// B. the old description words find their pages through the site search
const thin = items.concat(nav.footer).filter((i) => !(typeof i.keywords === "string" && i.keywords.length > i.label.length + 2));
chk(thin.length === 0, "B. every navigation link keeps keywords richer than its label", thin.map((i) => i.label).join(", "));
await page.evaluate(() => window.openSearch && window.openSearch());
await page.waitForSelector("#site-search .site-search__input", { timeout: 8000 });
await page.waitForTimeout(800);
/* The owner's renames of 22 November 2026: each old name still finds
   its page under the new one. */
for (const [word, label] of [["copyright", "License"], ["cookies", "Privacy"], ["answered", "Field Manual"], ["changelog", "The Wire"], ["contact", "Dead Drop"], ["sitemap", "Terrain"]]) {
  await page.fill("#site-search .site-search__input", word);
  await page.waitForTimeout(250);
  const titles = await page.$$eval("#site-search .site-search__title", (els) => els.map((e) => e.textContent.trim()));
  chk(titles.slice(0, 5).includes(label), `B. searching an old description word (${word}) finds ${label}`, JSON.stringify(titles.slice(0, 5)));
}
await page.keyboard.press("Escape");

// C. one row, label alone, no icon
await page.click("#section-button-practice");
await page.waitForTimeout(250);
const geom = await page.evaluate(() => [...document.querySelectorAll("#section-panel-practice .section-panel__link")].filter((a) => a.offsetParent !== null).map((a) => {
  const r = a.getBoundingClientRect();
  const lh = parseFloat(getComputedStyle(a).lineHeight) || 20;
  const range = document.createRange(); range.selectNodeContents(a.querySelector(".section-panel__text") || a);
  const lines = new Set([...range.getClientRects()].map((x) => Math.round(x.top / 4))).size;
  return { h: r.height, lines, lh, icons: a.querySelectorAll("svg, img, .icon").length, kids: a.children.length, big: !!a.closest(".section-panel__row--big"), px: parseFloat(getComputedStyle(a).fontSize) };
}));
chk(geom.length > 0, "C. the Practice panel opens on a click", `${geom.length} links`);
chk(geom.every((g) => (g.h >= 35.5 || (g.px <= 12 && g.h >= 16)) && g.h <= 52 && g.px <= 16), "C. every link of the panel is a 36 px row in small type, 15 px (the owner's drawing, release 188)", JSON.stringify(geom.map((g) => [Math.round(g.h), g.px])));
chk(geom.every((g) => g.lines === 1), "C. and its label is on one line", JSON.stringify(geom.map((g) => g.lines)));
chk(geom.every((g) => g.kids === 0 || (g.icons === 1 && g.kids === 1)) && geom.filter((g) => g.icons).length === 1, "C. a panel link is its label alone, but the last, which has its chevron (release 188)");
/* Release 185 (art/more-modes/plan.md, decision 16): the modes brought
   forward are links like the rest, each its label alone, opening its
   mode in the typing test. */
{
  const practice = nav.sections.find((s) => s.id === "practice");
  const pn = practice.page.panel;
  const want = [...pn.blocks.flatMap((b) => b.items), pn.last].map((i) => [curly(i.label), i.href]);
  const got = await page.$$eval("#section-panel-practice .section-panel__link", (els) => els.filter((a) => a.offsetParent !== null).map((a) => [a.textContent, a.getAttribute("href")]));
  chk(JSON.stringify(got) === JSON.stringify(want) && want.length === 19 && want[18][1] === "/menu/practice/", "C. the Practice panel holds its nineteen links, the last Everything in Practice (release 188; Proverbs and Riddles went to the Library as lists in release 215; the 911 dispatcher, release 265)", `${got.length} links`);
  const pageHrefs = [...(((await (await fetch(`${B}/menu/practice/`)).text()).match(/<main\b[\s\S]*?<\/main>/) || [""])[0]).matchAll(/<a\b[^>]*?\bhref=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map((m) => (m[1] ?? m[2] ?? m[3]).replace(/&amp;/g, "&"));
  const modes = pageHrefs.filter((h) => /^\/practice\/\?mode=[a-z0-9]+$/.test(h) && !/mode=(quote|dialogue)\b/.test(h));
  chk(practice.page.links.length === 24 && practice.page.links.every((i) => pageHrefs.includes(i.href)) && modes.length === 16,
    "C. its section page, which that row opens, holds the 24 links, 16 of them modes, each opening the mode in the typing test (release 185; less Proverbs and Riddles, release 215; Number pad, release 217; Word ladder, release 263; the 911 dispatcher, release 265)", `${practice.page.links.length} links, ${modes.length} modes`);
}
await page.close();

// D. the phone menu at 375 px and on a landscape phone
const phone = await browser.newPage({ viewport: { width: 375, height: 800 }, serviceWorkers: "block", hasTouch: true, isMobile: true });
phone.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 160)));
await phone.route("**/*", (r) => (r.request().url().startsWith(B) ? r.continue() : r.abort()));
await phone.goto(`${B}/`, { waitUntil: "load" });
await phone.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
/* Release 400: on a phone in portrait the bar's You tab opens the menu. */
await phone.click("#you-tab");
await phone.waitForTimeout(400);
const rows = await phone.$$eval("#picture-menu .pm-row", (els) => els.filter((a) => a.getClientRects().length > 0).map((a) => Math.round(a.getBoundingClientRect().height)));
/* You's groups; Everything in You is the card's picture (release 381). */
/* Signed out, the rows that need an account are not offered (release 367). */
const youShown = [...nav.youSection.page.panel.news, ...nav.youSection.page.panel.blocks.flatMap((b) => b.items)].filter((i) => !i.signedIn);
chk(rows.length === youShown.length && rows.every((h) => h >= 48), "D. every row of your picture's menu is at least 48 px tall at 375 px", `${rows.length} rows, smallest ${Math.min(...rows)}`);
await phone.close();

const land = await browser.newPage({ viewport: { width: 568, height: 320 }, serviceWorkers: "block", hasTouch: true, isMobile: true });
await land.route("**/*", (r) => (r.request().url().startsWith(B) ? r.continue() : r.abort()));
await land.goto(`${B}/`, { waitUntil: "load" });
await land.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
const btn = await land.$("#section-button-you");
chk(!!btn && await btn.isVisible(), "D. on a landscape phone the header has your picture");
if (btn) {
  await btn.click();
  await land.waitForTimeout(300);
  const unreachable = await land.evaluate(async () => {
    const menu = document.getElementById("picture-menu");
    const top = menu.querySelector(".pm__top").getBoundingClientRect().bottom;
    const out = [];
    for (const a of [...menu.querySelectorAll(".pm-row")].filter((e) => e.getClientRects().length > 0)) {
      a.scrollIntoView({ block: "center" });
      await new Promise((r) => requestAnimationFrame(r));
      const r = a.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (r.top < top - 1 || r.bottom > innerHeight + 1 || !(hit && (hit === a || a.contains(hit)))) out.push(a.textContent.trim());
    }
    return out;
  });
  chk(unreachable.length === 0, "D. at 568x320 every row of your picture's menu can be scrolled to and pressed", unreachable.join(", "));
}

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
