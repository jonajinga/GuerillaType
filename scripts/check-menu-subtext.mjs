/* The menus list their pages by label alone.

   The owner: the one-line descriptions under every menu item were information
   overload. They are gone from the header's section panels and the
   phone menu alike (plans/navigation.md, sections 5 and 6). The words
   they held still find their pages: src/_data/navigation.js keeps them
   as each link's keywords, and the site search reads them (the menu's
   own filter box went with the old drawer, decision 11).

   What must hold:
     A. No description element is rendered in either menu, on any page:
        a row of a section's menu is an icon and its label and nothing
        else (release 407), and a row of your picture's menu its label
        and a chevron or a switch, with no second line or footnote
        (You's rows, in the menu since release 125, keep their values at
        their right, as on the You page).
     B. Every navigation link carries keywords richer than its label, and
        the site search finds a page by one of its old description words
        (copyright, License; cookies, Privacy; answered, Guide, which
        holds the FAQ since 8 November 2026).
     C. A panel's links (release 407, the menus' contents, the owner,
        December 10, 2026; plans/menu-overhaul.md, sections 13 to 15):
        each at least 44 px tall and wide; a block's row an icon and its
        label, the label the only words (aria-label is for chips alone);
        a label may wrap but is never cut, with no ellipsis and no
        clipped overflow; a chip's visible words are its data words and
        its name is "<row label>, <words>[ <unit>]"; the Practice panel
        holds the links the data lists, counted from the data; and the
        section's page, which the last row opens, holds the menu's links
        and, inside Everything in Practice, the section's page.links.
     D. The phone menu's rows are at least 48 px tall at 375 px, and
        every one of its rows can be reached by scrolling the menu on a
        landscape phone (568x320).
     E. Nothing else in the menus changed: the same labels and hrefs as
        the navigation data, in the same order (the first step, the quick
        choices' title and chips, the sign-in line, the blocks' rows, the
        last row), in the panels and in the phone menu (the section pages, shown only where the bar is not;
        with accounts, the Sign in row; You's rows, since release 125;
        then the footer's links under More: plans/quiet.md, N4).
        A link the header shows as a button of its own (Settings, from
        7 November 2026 to N6, and again since release 125) is that
        button, named by its label, and not in its section's panel.
     F. A block's title (release 407): each panel shows its blocks, the
        data's panelCols in order, each a plain <p> naming its list
        through aria-labelledby, after the first step and the quick
        choices, whose title is a plain <p> naming its choices; no group
        is a button and no group has a line under it.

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
/* Release 407: a row of a section's menu is an icon and its label, and
   nothing else, with no name of its own (aria-label is for chips). */
const ROW = /<a class="mc-row[^"]*"([^>]*)>([\s\S]*?)<\/a>/g;
const ROW_BODY = /^<svg[\s\S]*<\/svg><span class="mc-row__label">[^<]*<\/span>$/;
const notAlone = (h) => [...h.matchAll(ROW)].some((m) => /aria-label/.test(m[1]) || !ROW_BODY.test(m[2].trim()));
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
  if (notAlone(h) || MORE_WORDS.test(menu) || h.includes("mega__desc") || h.includes("nav-panel__item-desc")) { extra++; if (extraOn.length < 3) extraOn.push(f.slice(ROOT.length)); }
}
chk(withPanels > 100 && withMenu > 100, "A. the section panels and your picture's menu are on the pages (sanity)", `${pages.length} pages, panels on ${withPanels}, your picture's menu on ${withMenu}`);
chk(extra === 0, "A. no page renders anything but an icon and the label inside a row of a section's menu, or a second line in a row of your picture's menu", extra ? `${extra} pages, e.g. ${extraOn.join(" ")}` : "");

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
/* Release 407: a panel's links in the order Tab takes them: the first
   step, the quick choices' title, each chip (named "<row label>, <words>
   [<unit>]", at its signed-out address), the sign-in line, the blocks'
   rows (the words the menu shows), then the last row. A link the header
   shows as a button of its own is that button and not in a panel. */
const chipName = (r, c) => `${r.label}, ${c[0]}${r.unit && c[0] !== "Custom" ? " " + r.unit : ""}`;
const panelWant = (s) => {
  const pn = s.page.panel, out = [];
  if (pn.first && !pn.first.pageOnly) out.push([curly(pn.first.label), pn.first.href]);
  if (pn.quick) {
    if (pn.quick.title) out.push([curly(pn.quick.title), pn.quick.href]);
    for (const r of pn.quick.rows) for (const c of r.chips) out.push([curly(chipName(r, c)), c[2] || c[1]]);
    if (pn.quick.join) out.push(["Sign in to get ranked", "/you/account/"]);
  }
  for (const i of pn.blocks.flatMap((b) => b.items).filter((i) => !i.headerButton)) out.push([curly(i.panelLabel || i.label), i.href]);
  out.push([curly(pn.last.label), pn.last.href]);
  /* Release 436: where the last row is not the section's Everything
     page (Practice's is Every mode), one more row leads there. */
  if (pn.more) out.push([curly(pn.more.label), pn.more.href]);
  return out;
};
const expected = panelSections.flatMap(panelWant);
/* The name a link has: a chip's aria-label, the first step's label (the
   mission's count follows it once the browser writes it), else its words. */
const rendered = await page.$$eval("[data-section-panel] .section-panel__link", (els) => els.map((a) => [a.getAttribute("aria-label") || (a.querySelector(".mc-lead__label") || a).textContent.trim(), a.getAttribute("href")]));
chk(expected.length >= 20 && rendered.length === expected.length, "E. the section panels render the links the data flags for them (the rest are on each section's page, inside Everything: check-menu-coverage, G)", `${rendered.length} links of ${expected.length}`);
chk(JSON.stringify(rendered) === JSON.stringify(expected), "E. same names and hrefs, same order, in the panels", rendered.length === expected.length ? JSON.stringify(rendered.filter((r, n) => JSON.stringify(r) !== JSON.stringify(expected[n])).slice(0, 3)) : "");
{
  /* Release 407: each panel's blocks are the data's panelCols, each a
     plain <p> naming its list; the quick choices' title likewise. */
  const titlesWant = panelSections.flatMap((s) => s.page.panel.blocks.map((g) => curly(g.label)));
  const titles = await page.$$eval("[data-section-panel] .mc-group", (els) => els.map((g) => {
    const t = g.querySelector(":scope > .mc-group__title");
    const list = g.querySelector(":scope > ul");
    return { title: t ? t.textContent.trim() : "", tag: t ? t.tagName : "", named: !!t && !!list && list.getAttribute("aria-labelledby") === t.id && g.getAttribute("aria-labelledby") === t.id, kids: g.children.length };
  }));
  chk(JSON.stringify(titles.map((t) => t.title)) === JSON.stringify(titlesWant) && titles.every((t) => t.tag === "P" && t.named && t.kids === 2),
    "F. each panel's blocks are its data's panelCols, in order, each a plain <p> naming its list of links (release 407)", `${titles.length} of ${titlesWant.length}`);
  const startWant = panelSections.filter((s) => s.page.panel.quick && s.page.panel.quick.title).map((s) => curly(s.page.panel.quick.title));
  const starts = await page.$$eval("[data-section-panel] .mc-start", (els) => els.map((e) => { const t = e.querySelector(".mc-start__title"); return { title: t ? t.textContent.trim() : "", tag: t ? t.tagName : "", named: !!t && e.getAttribute("aria-labelledby") === t.id }; }).filter((x) => x.title));
  chk(JSON.stringify(starts.map((t) => t.title)) === JSON.stringify(startWant) && starts.every((t) => t.tag === "P" && t.named), "F. a quick choices' title is a plain <p> naming its choices (release 407)", JSON.stringify(starts));
  chk(await page.evaluate(() => !document.querySelector("[data-panel-head], .section-panel__line, .section-panel__head, [data-panel-links], [data-section-panel] :is(h1, h2, h3, h4, h5, h6)")), "F. no group is a button, no group has a line under it, and the panel holds no heading");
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
const phoneRendered = await page.$$eval("#picture-menu li:not([data-kids-only]) > a.pm-row", (els) => els.map((a) => [a.querySelector(".pm-row__label").textContent.trim(), a.getAttribute("href")]));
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
for (const [word, label] of [["copyright", "License"], ["cookies", "Privacy"], ["answered", "Guide"], ["changelog", "What's new"], ["contact", "Contact"], ["sitemap", "Sitemap"]]) {
  await page.fill("#site-search .site-search__input", word);
  await page.waitForTimeout(250);
  const titles = await page.$$eval("#site-search .site-search__title", (els) => els.map((e) => e.textContent.trim()));
  chk(titles.slice(0, 5).includes(label), `B. searching an old description word (${word}) finds ${label}`, JSON.stringify(titles.slice(0, 5)));
}
await page.keyboard.press("Escape");

// C. the Practice panel's links (release 407)
await page.click("#section-button-practice");
await page.waitForTimeout(250);
const geom = await page.evaluate(() => [...document.querySelectorAll("#section-panel-practice .section-panel__link")].filter((a) => a.getClientRects().length > 0).map((a) => {
  const r = a.getBoundingClientRect();
  const isRow = a.classList.contains("mc-row"), isChip = a.classList.contains("mc-pick");
  /* A label may wrap but is never cut: no ellipsis, and no overflow
     hidden or clipped that hides any of it. */
  const cut = [a, ...a.querySelectorAll("*")].some((e) => {
    const cs = getComputedStyle(e);
    const clips = /hidden|clip/.test(cs.overflowX) || /hidden|clip/.test(cs.overflowY);
    /* A visually hidden span (the mission's " tasks done") is 1 px by design. */
    const sr = e.clientWidth <= 1 || e.clientHeight <= 1;
    return cs.textOverflow === "ellipsis" || (clips && !sr && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1));
  });
  const label = a.querySelector(".mc-row__label");
  return { w: r.width, h: r.height, row: isRow, chip: isChip, cut, kids: a.children.length, svgs: a.querySelectorAll(":scope > svg").length, label: label ? label.textContent.trim() : "", aria: a.getAttribute("aria-label"), text: a.textContent.trim().replace(/\s+/g, " ") };
}));
chk(geom.length > 0, "C. the Practice panel opens on a click", `${geom.length} links`);
chk(geom.every((g) => g.h >= 43.5 && g.w >= 43.5), "C. every link of the panel is at least 44 px tall and wide (release 407)", JSON.stringify(geom.filter((g) => !(g.h >= 43.5 && g.w >= 43.5)).map((g) => [g.text, Math.round(g.w), Math.round(g.h)])));
chk(geom.every((g) => !g.cut), "C. no label is cut: no ellipsis and no clipped overflow, a label may wrap onto another line (release 407)", JSON.stringify(geom.filter((g) => g.cut).map((g) => g.text)));
chk(geom.filter((g) => g.row).length > 0 && geom.filter((g) => g.row).every((g) => g.kids === 2 && g.svgs === 1 && g.label !== "" && g.text === g.label && g.aria === null), "C. a block's row is an icon and its label, the label the only words, with no aria-label of its own (release 407)");
chk(geom.filter((g) => g.aria !== null).every((g) => g.chip), "C. aria-label is used only on chips (release 407)");
/* Release 185 (art/more-modes/plan.md, decision 16): the modes brought
   forward are links like the rest, opening their mode in the typing
   test. Release 407: what the panel holds is counted from the data. */
{
  const practice = nav.sections.find((s) => s.id === "practice");
  const pn = practice.page.panel;
  const want = panelWant(practice);
  const got = await page.$$eval("#section-panel-practice .section-panel__link", (els) => els.filter((a) => a.getClientRects().length > 0).map((a) => [a.getAttribute("aria-label") || (a.querySelector(".mc-lead__label") || a).textContent.trim(), a.getAttribute("href")]));
  const chips = await page.$$eval("#section-panel-practice .mc-pick", (els) => els.filter((a) => a.getClientRects().length > 0).map((a) => [a.textContent.trim(), a.getAttribute("aria-label")]));
  const chipsWant = pn.quick.rows.flatMap((r) => r.chips.map((c) => [curly(c[0]), curly(chipName(r, c))]));
  chk(JSON.stringify(got) === JSON.stringify(want) && want.length === 1 + 1 + pn.quick.rows.reduce((n, r) => n + r.chips.length, 0) + pn.blocks.reduce((n, b) => n + b.items.length, 0) + 2 && want[want.length - 2][1] === "/modes/" && want[want.length - 1][1] === "/menu/practice/all/",
    "C. the Practice panel holds the first step, the quick title, every chip, every block row and, last, Every mode and Everything in Practice, counted from the data (releases 407 and 436; the 911 dispatcher is on the page of everything, release 265)", `${got.length} links of ${want.length}`);
  chk(JSON.stringify(chips) === JSON.stringify(chipsWant) && chips.length > 0, "C. a chip's visible words are its data words, and its name is \"<row label>, <words>[ <unit>]\" (release 407)", JSON.stringify(chips.slice(0, 4)));
  const html = await (await fetch(`${B}/menu/practice/`)).text();
  const main = (html.match(/<main\b[\s\S]*?<\/main>/) || [""])[0];
  const hrefsOf = (t) => [...t.matchAll(/<a\b[^>]*?\bhref=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map((m) => (m[1] ?? m[2] ?? m[3]).replace(/&amp;/g, "&"));
  /* Release 436: the page is the menu alone, and Everything in Practice
     is a page of its own, /menu/practice/all/. */
  const everyPage = await (await fetch(`${B}/menu/practice/all/`)).text();
  const everyMain = (everyPage.match(/<main\b[\s\S]*?<\/main>/) || [""])[0];
  const menuHrefs = hrefsOf(main), everyHrefs = hrefsOf(everyMain);
  const menuWant = [pn.first.href, pn.quick.href, ...pn.quick.rows.flatMap((r) => r.chips.map((c) => c[1])), ...pn.blocks.flatMap((b) => b.items.map((i) => i.href)), pn.last.href, pn.more.href];
  const isMode = (h) => /^\/practice\/\?mode=[a-z0-9]+$/.test(h) && !/mode=(quote|dialogue)\b/.test(h);
  const modesWant = practice.page.links.filter((i) => isMode(i.href)).length;
  chk(JSON.stringify(menuHrefs) === JSON.stringify(menuWant) && !/<details\b/.test(main) && practice.page.links.every((i) => everyHrefs.includes(i.href)) && everyHrefs.filter(isMode).length >= modesWant && modesWant > 0,
    "C. Practice's page holds the menu's links from the data and no other, and Everything in Practice, the page its last row opens, holds each of the section's page.links, every mode opening in the typing test (releases 185, 407 and 436)", `${practice.page.links.length} links, ${modesWant} modes, menu ${menuHrefs.length}, everything ${everyHrefs.length}`);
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
