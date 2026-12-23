#!/usr/bin/env node
/* Settings and Stats open over the page (the owner's request of 7
   November 2026: "The settings should not be a page when it is selected
   but a popup modal that is full screen. That way the user isn't
   disrupted by going to a different page. The same should be done for
   the you (stats) page/feature.").

   The pieces: assets/js/panel-links.js (which clicks open the dialog),
   assets/js/panels.js (the dialog), css/partials/components/panel.css,
   and the two pages' own modules, made safe to mount again
   (pages/settings-boot.js mountSettings, pages/stats-boot.js
   mountStats), with util/scroller.js for the box that scrolls.

   Node half (always):
     S. The source: every page carries the link code and no page carries
        the dialog's; the two modules export their mount; the dialog's
        stylesheet is in CSS_ORDER; the old iframe modal is gone; neither
        page's <main> shares an id with the home, practice, book, guide
        or other page; npm run overlay-panels runs this gate.
   Browser half (with BASE_URL):
     A. Every way in opens the dialog without leaving the page: on the
        practice page, a lesson, a book and the home page, the header's
        Settings button and its You menu's Stats (the owner's request of
        7 November 2026 put both at the top right, Settings as a button
        of its own), the site search, Alt+S (the Settings row of a test's More menu went with that menu in release 80); on a phone the menu's Settings row (the You tab is a
        link to the You page since the quiet redesign, decision 6); the
        results card's All your runs. The page underneath is the same
        document (a mark left on it survives), at the same address
        once the dialog closes.
     B. A run going on is paused, never ended: the keys typed are all
        there after the dialog closes, the test is still going, and a
        key carries on.
     C. Links to a part: /settings/#sound opens Sound's page, and
        /settings/#pref-background the setting, with focus on it; /stats/#achievements-grid at the
        achievements, with focus there.
     D. Close, Escape and Back each close it, with focus back on the
        control that opened it (or on the button of the menu it was
        in), and no history entry left behind; Forward opens it again.
        The header's Settings button is marked current while Settings is
        open and not after, and focus comes back to it.
     E. A reload while it is open loads the real page.
     F. A middle click and a Ctrl click open the page in a new tab; the
        links keep their href.
     G. A change made in Settings applies to the page underneath at once
        (the theme, the typing font), and the cursor once it closes.
     H. Open, close, open again: one change saves as many times as the
        first time (no listener added twice), the window's listeners
        are taken off, and no id is on the page twice.
     I. Phones, 320 and 390 px: the dialog fills the screen, nothing runs
        off its side, the bottom bar is out of sight, and the Sections
        sheet opens over it and goes to a section.
     J. Reduced motion: no animation.
     K. Nothing on the page underneath moves: the same boxes before,
        during and after, and the page keeps its scroll.
     L. Inside: Settings is its list of groups, and a group's page in
        its place (release 128); Find a setting works, Stats draws its charts to the width of
        their boxes.
     M. A book page underneath keeps its page: the arrow keys in the
        dialog turn no page under it and put no hash on its address,
        and they turn pages again once it closes.

   Usage: node scripts/check-overlay-panels.mjs                      (node half)
          BASE_URL=http://127.0.0.1:8765 npm run overlay-panels       (both) */
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { settingsPagesHtml } from "./lib/settings-pages.mjs";
import { GUIDE_ALL, GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
const read = (p) => readFileSync(join(ROOT, p), "utf8");

/* ── S. the source ──────────────────────────────────────────────────── */
console.log("\nS. the source");
{
  const main = read("src/assets/js/main.js");
  chk(/import "\.\/panel-links\.js";/.test(main), "main.js, on every page, imports the link code");
  chk(!/(from|import)\s*\(?\s*"\.\/panels\.js/.test(main) && /import\("\.\/panels\.js" \+ V\)/.test(read("src/assets/js/panel-links.js")), "the dialog's own code is fetched only when one opens");
  chk(/export async function mountSettings\(/.test(read("src/assets/js/pages/settings-boot.js")), "settings-boot.js exports mountSettings");
  chk(/export (async )?function mountStats\(/.test(read("src/assets/js/pages/stats-boot.js")), "stats-boot.js exports mountStats");
  chk(/m\.mountSettings\(\)/.test(main) && /m\.mountStats\(/.test(main), "main.js mounts them on their own pages");
  chk(/"components\/panel\.css",/.test(read("eleventy.config.js")), "the dialog's stylesheet is in CSS_ORDER");
  chk(!/openSettingsModal|tt:pref/.test(main) && !/embed=1/.test(read("src/_includes/layouts/base.njk")) && !/settings-modal/.test(read("src/assets/css/partials/components/info-modal.css")), "the old iframe modal is gone");
  chk(/"overlay-panels":\s*"node scripts\/check-overlay-panels\.mjs"/.test(read("package.json")), "npm run overlay-panels runs this gate");
  const site = join(ROOT, "_site");
  if (existsSync(join(site, "settings/index.html"))) {
    const ids = (html) => new Set([...html.matchAll(/\sid=("([^"]*)"|'([^']*)'|([^\s>]+))/g)].map((m) => m[2] ?? m[3] ?? m[4]));
    const mainOf = (html) => (html.split(/<main[^>]*>/)[1] || "").split("</main>")[0];
    /* Settings is /settings/ and a page for each group since release
       125: the ids of every one of their <main>s. */
    const s = ids(settingsPagesHtml(site).split(/<main[^>]*>/).slice(1).map((x) => x.split("</main>")[0]).join(""));
    const t = ids(mainOf(readFileSync(join(site, "stats/index.html"), "utf8")));
    const pages = ["index.html", "practice/index.html", "library/pinocchio/index.html", "lessons/index.html", GUIDE_ALL_FILE, "custom/index.html", "practice/game/index.html", "quotes/index.html"];
    const clash = [];
    for (const p of pages) {
      if (!existsSync(join(site, p))) continue;
      const html = readFileSync(join(site, p), "utf8");
      const all = ids(html);
      /* The guide's heading ids count too. Those that were Settings'
         ids took new ones on 14 November 2026, with aliases so the old
         addresses still lead there (util/guide-aliases.js). */
      for (const id of [...s, ...t]) if (all.has(id)) clash.push(`${p}#${id}`);
    }
    for (const id of s) if (ids(readFileSync(join(site, "stats/index.html"), "utf8")).has(id)) clash.push(`stats#${id}`);
    for (const id of t) if (ids(settingsPagesHtml(site)).has(id)) clash.push(`settings#${id}`);
    chk(clash.length === 0, "neither page's <main> shares an id with another page it can open over", clash.slice(0, 8).join(" "));
  }
}

if (!B) {
  console.log(`\n${pass} passed, ${fail} failed (node half only; set BASE_URL for the browser half)`);
  process.exit(fail ? 1 : 0);
}

const { chromium, settingsAsBuilt, showInPanel } = await import("./lib/gate-browser.mjs");
/* Settings as a visitor has it: one group at a time. */
settingsAsBuilt();
const browser = await chromium.launch();
const DESK = { width: 1280, height: 900 };
const PHONE = { width: 390, height: 844 };

async function open(url, viewport = DESK, opts = {}) {
  const ctx = await browser.newContext({ viewport, serviceWorkers: "block", hasTouch: viewport.width < 768, ...opts });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("    [pageerror]", e.message));
  await p.goto(B + url, { waitUntil: "load" });
  if (/practice|^\/(\?|$)/.test(url)) await p.waitForSelector("#tt-text .tt-char", { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(300);
  await p.evaluate(() => { window.__ovlMark = 7; });
  return { ctx, p };
}
const ready = (p, kind) => p.waitForSelector(`#gt-panel[open][data-panel="${kind}"][data-ready]`, { timeout: 15000 });
const closed = (p) => p.waitForFunction(() => !document.querySelector("#gt-panel[open]"), null, { timeout: 5000 });
const state = (p) => p.evaluate(() => ({
  address: location.pathname + location.search,
  hash: location.hash,
  open: !!document.querySelector("#gt-panel[open]"),
  kind: (document.querySelector("#gt-panel[open]") || {}).dataset?.panel || "",
  mark: window.__ovlMark,
  page: document.body.dataset.page,
  focus: document.activeElement ? (document.activeElement.id || document.activeElement.className || document.activeElement.tagName) : "",
  gtState: !!(history.state && history.state.gtPanel),
}));
const dupIds = (p) => p.evaluate(() => {
  const seen = new Map();
  for (const el of document.querySelectorAll("[id]")) seen.set(el.id, (seen.get(el.id) || 0) + 1);
  return [...seen].filter(([, n]) => n > 1).map(([id]) => id);
});
async function closeWith(p, how) {
  if (how === "x") await p.click("#gt-panel-close");
  else if (how === "esc") await p.keyboard.press("Escape");
  else await p.goBack();
  await closed(p);
  await p.waitForTimeout(150);
}

/* The ways in. Each answers the kind it should open. */
const WAYS = {
  /* Since release 200: your picture, then Settings, which opens a small
     window, then All settings at its foot (the header's icon button
     from release 125 until then). */
  async headerSettings(p) { await openSettingsWindow(p); await p.click("#pm-settings [data-pm-all]"); return "settings"; },
  async headerStats(p) { await p.click("#section-button-you"); await p.waitForSelector("#picture-menu[open]"); await p.click('#picture-menu a.pm-row[href="/stats/"]'); return "stats"; },
  async search(p) {
    await p.keyboard.press("Control+k");
    await p.waitForSelector("#site-search[open]");
    await p.keyboard.type("settings");
    await p.waitForSelector('#site-search-results a[href="/settings/"]', { timeout: 8000 });
    await p.click('#site-search-results a[href="/settings/"]');
    return "settings";
  },
  async altS(p) { await p.keyboard.press("Alt+s"); return "stats"; },
  /* A phone in portrait (release 400): the bar's You tab opens the menu. */
  async phoneMenuSettings(p) { await openSettingsWindow(p, "#you-tab"); await p.click("#pm-settings [data-pm-all]"); return "settings"; },
};
async function openSettingsWindow(p, opener = "#section-button-you") {
  await p.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
  if (!(await p.evaluate(() => document.getElementById("picture-menu").open))) await p.click(opener);
  await p.waitForSelector("#picture-menu[open] #pm-settings-open");
  await p.click("#pm-settings-open");
  await p.waitForSelector("#pm-settings[open] [data-pm-all]");
}

/* ── A. every way in, on four pages ─────────────────────────────────── */
console.log("\nA. every way in opens the dialog without leaving the page");
const PAGES = [["the practice page", "/practice/"], ["a lesson", "/practice/?lesson=1"], ["a book", "/practice/?book=pinocchio&ch=0&page=0"], ["the home page", "/"]];
for (const [name, url] of PAGES) {
  const desk = ["headerSettings", "headerStats", "search", "altS"];
  const { ctx, p } = await open(url);
  const before = (await state(p)).address;
  for (const way of desk) {
    let kind = null;
    try {
      kind = await WAYS[way](p);
      await ready(p, kind);
      const s = await state(p);
      const html = await p.evaluate(() => document.documentElement.getAttribute("data-panel-open"));
      chk(s.open && s.kind === kind && s.mark === 7 && s.address.startsWith(`/${kind}/`) && html === kind,
        `${name}: ${way} opens ${kind} over the page`, JSON.stringify(s));
      await closeWith(p, "esc");
      const t = await state(p);
      chk(!t.open && t.address === before && t.mark === 7 && !t.gtState, `${name}: after ${way}, the same page at the same address`, JSON.stringify(t));
    } catch (e) {
      chk(false, `${name}: ${way}`, e.message.split("\n")[0]);
      await p.keyboard.press("Escape").catch(() => {});
    }
  }
  await ctx.close();
}
for (const [name, url] of [["the practice page", "/practice/"], ["the home page", "/"]]) {
  for (const vw of [{ width: 390, height: 844 }, { width: 320, height: 640 }]) {
    const { ctx, p } = await open(url, vw);
    const before = (await state(p)).address;
    for (const way of ["phoneMenuSettings"]) {
      try {
        const kind = await WAYS[way](p);
        await ready(p, kind);
        const s = await state(p);
        chk(s.open && s.kind === kind && s.mark === 7, `${name} at ${vw.width} px: ${way} opens ${kind} over the page`, JSON.stringify(s));
        await closeWith(p, "x");
        const t = await state(p);
        chk(!t.open && t.address === before && t.mark === 7, `${name} at ${vw.width} px: after ${way}, the same page`, JSON.stringify(t));
      } catch (e) { chk(false, `${name} at ${vw.width} px: ${way}`, e.message.split("\n")[0]); }
    }
    await ctx.close();
  }
}
/* The results card's All your runs, in Against your record, which a test has
   once three earlier runs of it are kept. */
{
  const { ctx, p } = await open("/practice/?mode=words&words=10");
  const text = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  /* About 120 wpm: a run over 285 wpm is flagged as faster than a person
     types, and kept out of the totals Stats counts (22 November 2026). */
  await p.keyboard.type(text, { delay: 100 });
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js?v=" + (window.__cssVersion || "")); m.updateActive((pr) => { for (const i of [1, 2, 3]) pr.sessions.push({ ...pr.sessions[0], id: `before-${i}`, pb: 0 }); return pr; }); window.ttRestart(); });
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  await p.waitForFunction(() => window.__tt && window.__tt.target && !window.__tt.finished);
  const again = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  await p.keyboard.type(again, { delay: 100 });
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  const before = (await state(p)).address;
  await p.evaluate(() => { const a = document.querySelector('#tt-results a[href="/stats/#history"]'); for (let d = a && a.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; a && a.scrollIntoView(); });
  await p.click('#tt-results a[href="/stats/#history"]');
  await ready(p, "stats");
  const s = await state(p);
  const runs = await p.waitForFunction(() => { const e = document.querySelector("#gt-panel [data-history-count]"); return e && e.textContent; }, null, { timeout: 15000 }).then((h) => h.jsonValue(), () => "");
  chk(s.open && s.kind === "stats" && s.mark === 7 && runs === "5 runs", "the results card's All your runs opens Stats over the card at the list of them, this one among them", `${JSON.stringify(s)} runs=${runs}`);
  await p.evaluate(() => { const b = document.querySelector('#gt-panel a[href="/stats/"], #gt-panel a[href="/stats/#summary"], #gt-panel a[href="#summary"]'); if (b) b.click(); });
  await p.waitForFunction(() => { const e = document.querySelector("#gt-panel #summary-svg"); return e && e.getBoundingClientRect().width > 0; }, null, { timeout: 8000 }).catch(() => {});
  /* Charts drawn to the width of their boxes, measured with the dialog showing. */
  const chart = await p.evaluate(() => {
    const svg = document.querySelector("#gt-panel #summary-svg");
    const box = svg && svg.parentElement;
    return svg ? { w: svg.getBoundingClientRect().width, box: box.getBoundingClientRect().width } : null;
  });
  chk(!!chart && chart.w > 200 && Math.abs(chart.w - chart.box) < 40, "Stats draws its speed chart to the width of its box", JSON.stringify(chart));
  await closeWith(p, "x");
  const t = await state(p);
  const card = await p.evaluate(() => !document.getElementById("tt-results").hidden && document.getElementById("tt-stage").dataset.state);
  chk(!t.open && t.address === before && card === "done", "closed: the results card is still there", JSON.stringify(t) + " " + card);
  await ctx.close();
}

/* ── B. a run going on is paused ────────────────────────────────────── */
console.log("\nB. a run going on is paused, never ended");
for (const [name, url] of [["a timed test", "/practice/?mode=time&duration=15"], ["a lesson", "/practice/?lesson=1"]]) {
  const { ctx, p } = await open(url);
  const text = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  await p.keyboard.type(text.slice(0, 12), { delay: 40 });
  const typed = () => p.evaluate(() => ({ n: document.querySelectorAll("#tt-text .tt-char--correct, #tt-text .tt-char--incorrect").length, state: document.getElementById("tt-stage").dataset.state, paused: !!(window.__tt && window.__tt._pauseAt) }));
  const t0 = await typed();
  await p.keyboard.press("Alt+s");
  await ready(p, "stats");
  const t1 = await typed();
  chk(t1.paused && t1.state === "running", `${name}: opening Stats pauses the run`, JSON.stringify(t1));
  await p.waitForTimeout(1500);
  await closeWith(p, "esc");
  const t2 = await typed();
  chk(t2.n === t0.n && t2.state === "running" && t2.paused, `${name}: closed, the ${t0.n} keys typed are there and the run is still going, paused`, JSON.stringify(t2));
  await p.keyboard.type(text.slice(12, 14), { delay: 40 });
  const t3 = await typed();
  chk(t3.n === t0.n + 2 && !t3.paused && t3.state === "running", `${name}: a key carries on`, JSON.stringify(t3));
  await ctx.close();
}

/* ── C. links to a part ─────────────────────────────────────────────── */
console.log("\nC. links to a part open there, with focus there");
{
  const { ctx, p } = await open("/practice/");
  /* The Sound window of your picture's menu ends in Sound settings, a
     link to that part (release 200). */
  await p.click("#section-button-you");
  await p.click("#pm-sound-open");
  await p.click("#pm-sound [data-pm-all]");
  await ready(p, "settings");
  await p.waitForTimeout(400);
  const s = await p.evaluate(() => {
    const a = document.activeElement;
    const row = document.querySelector("#gt-panel #sound");
    const sc = document.querySelector("#gt-panel [data-panel-scroll]").getBoundingClientRect();
    const r = row.getBoundingClientRect();
    return { path: location.pathname, hash: location.hash, inRow: !!(a && a.closest("#gt-panel")), focus: a && (a.id || a.className), top: Math.round(r.top - sc.top), h: sc.height };
  });
  /* Since release 128 the group's page itself: /settings/sound/. */
  /* A link to Sound's page (release 200), not to a part of Settings' list:
     focus is on the dialog's title or the group's. */
  chk(s.path === "/settings/sound/" && ["sound-title", "gt-panel-title"].includes(s.focus) && s.inRow && s.top >= -4 && s.top < s.h / 2, "the Sound window's Sound settings opens Settings at Sound's page, with focus on a title in the dialog", JSON.stringify(s));
  await closeWith(p, "esc");
  const f = await p.evaluate(() => document.activeElement && document.activeElement.id);
  chk(f === "section-button-you", "closed, focus is back on your picture (the menu its link was in has closed)", f);
  await ctx.close();
}
{
  const { ctx, p } = await open("/practice/");
  await p.click("#section-button-you");
  await p.waitForSelector("#picture-menu[open]");
  await p.click('#picture-menu a.pm-row[href="/stats/#achievements"]');
  await ready(p, "stats");
  await p.waitForTimeout(500);
  const s = await p.evaluate(() => {
    const a = document.activeElement;
    /* Release 390: the link goes to the Achievements view (#achievements), and the focus is on its title. */
    const sec = document.getElementById("achievements"), title = document.getElementById("achievements-title");
    const sc = document.querySelector("#gt-panel [data-panel-scroll]").getBoundingClientRect();
    return { hash: location.hash, focusIn: !!(a && (a === sec || sec.contains(a) || a.closest("#achievements") || (a.id === "achievements"))), focus: a && (a.id || a.className), top: Math.round(sec.getBoundingClientRect().top - sc.top), titleTop: Math.round(title.getBoundingClientRect().top - sc.top), h: sc.height };
  });
  chk(s.hash === "#achievements" && s.focusIn && s.top >= -4 && s.top < s.h / 2 && s.titleTop >= -4 && s.titleTop < s.h / 2, "the You menu's Achievements opens Stats at the achievements, with focus there", JSON.stringify(s));
  await closeWith(p, "x");
  const f = await p.evaluate(() => document.activeElement && document.activeElement.id);
  chk(f === "section-button-you", "closed, focus is back on You (its menu has closed)", f);
  await ctx.close();
}

/* Settings, the header's icon button since release 125 (You's panel's
   link from N6 until then): no panel stays open while Settings is, and
   focus comes back to the button after. */
{
  const { ctx, p } = await open("/practice/");
  await WAYS.headerSettings(p);
  await ready(p, "settings");
  const during = await p.evaluate(() => !document.getElementById("picture-menu").open && !document.getElementById("pm-settings").open);
  await closeWith(p, "esc");
  const after = await p.evaluate(() => ({ hidden: !document.getElementById("picture-menu").open, focus: document.activeElement && document.activeElement.id }));
  chk(during && after.hidden && after.focus === "section-button-you", "All settings opens Settings with the menu and its window closed, and focus comes back to your picture", JSON.stringify({ during, after }));
  await ctx.close();
}

/* With accounts on, the You menu's Account goes to the account's own
   page, /you/account/ (it was the Account card of Settings until the
   quiet redesign): a page, not a dialog over this one, and wired. */
{
  const { ctx, p } = await open("/practice/");
  if (await p.$('meta[name="gt-api"]')) {
    await p.click("#section-button-you");
    await Promise.all([p.waitForURL((u) => u.pathname === "/you/account/", { timeout: 15000 }), p.click("#picture-menu #header-signin")]);
    await p.waitForFunction(() => { const a = document.getElementById("account-signed-out"), b = document.getElementById("account-signed-in"); return a && b && (a.hidden !== b.hidden); }, null, { timeout: 8000 }).catch(() => {});
    const s = await p.evaluate(() => ({ path: location.pathname, dialog: !!document.querySelector("dialog[open]"), painted: !document.getElementById("account-signed-out").hidden || !document.getElementById("account-signed-in").hidden }));
    chk(s.path === "/you/account/" && !s.dialog && s.painted, "accounts on: Sign in in your picture's menu opens the account's page, wired", JSON.stringify(s));
  }
  await ctx.close();
}

/* ── D. closing ─────────────────────────────────────────────────────── */
console.log("\nD. Close, Escape and Back each close it");
for (const how of ["x", "esc", "back"]) {
  const { ctx, p } = await open("/practice/");
  const len0 = await p.evaluate(() => history.length);
  await p.focus("#tt-restart");
  await p.keyboard.press("Alt+s");
  await ready(p, "stats");
  const inside = await p.evaluate(() => document.getElementById("gt-panel").contains(document.activeElement));
  await closeWith(p, how);
  const s = await state(p);
  chk(inside && !s.open && s.address === "/practice/" && !s.gtState && s.focus === "tt-restart", `${how === "x" ? "Close" : how === "esc" ? "Escape" : "Back"}: closed, focus back on the control that opened it, no entry left behind`, JSON.stringify(s));
  if (how !== "back") {
    /* The entry the dialog added is behind us now: Back leaves the page, not into the dialog. */
    const len1 = await p.evaluate(() => history.length);
    chk(len1 === len0 + 1, "the history has the dialog's one entry, after the page, to go Forward to", `${len0} -> ${len1}`);
  } else {
    await p.goForward();
    await ready(p, "stats");
    const f = await state(p);
    chk(f.open && f.kind === "stats" && f.mark === 7, "Forward opens it again", JSON.stringify(f));
    await closeWith(p, "esc");
  }
  await ctx.close();
}

/* ── E. a reload while open ─────────────────────────────────────────── */
console.log("\nE. a reload while it is open loads the real page");
for (const kind of ["settings", "stats"]) {
  const { ctx, p } = await open("/practice/");
  await (kind === "settings" ? WAYS.headerSettings(p) : WAYS.headerStats(p));
  await ready(p, kind);
  await p.reload({ waitUntil: "load" });
  const s = await state(p);
  chk(s.page === kind && !s.open && s.address === `/${kind}/` && s.mark === undefined, `reloaded on ${kind}: the real page`, JSON.stringify(s));
  await ctx.close();
}

/* ── F. a new tab ───────────────────────────────────────────────────── */
console.log("\nF. a middle click and a Ctrl click open a new tab");
{
  const { ctx, p } = await open("/practice/");
  for (const [how, opts] of [["a middle click", { button: "middle" }], ["a Ctrl click", { modifiers: ["Control"] }]]) {
    const link = "#pm-settings [data-pm-all]";
    await openSettingsWindow(p);
    const href = await p.$eval(link, (a) => a.getAttribute("href"));
    const [tab] = await Promise.all([ctx.waitForEvent("page", { timeout: 8000 }).catch(() => null), p.click(link, opts)]);
    /* A new tab starts as about:blank, whose load is over at once: wait
       for the address it was opened for. */
    if (tab) await tab.waitForURL(/\/settings\/$/, { timeout: 15000 }).catch(() => {});
    const s = await state(p);
    chk(!!tab && tab.url().endsWith("/settings/") && !s.open && s.address === "/practice/" && href === "/settings/", `${how} opens Settings in a new tab and leaves this page alone`, `${tab && tab.url()} ${JSON.stringify(s)}`);
    if (tab) await tab.close();
    await p.keyboard.press("Escape");
  }
  await ctx.close();
}

/* ── G. a change applies to the page underneath ─────────────────────── */
console.log("\nG. a change made in Settings applies to the page underneath");
{
  const { ctx, p } = await open("/practice/");
  await WAYS.headerSettings(p);
  await ready(p, "settings");
  /* The themes are one level down: Look, then its Theme row. */
  await p.click("#gt-panel #start-here [data-settings-group='look']");
  await p.click("#settings-theme-open");
  await p.click('#theme-grid .theme-card[data-theme-id="dark"] .theme-card__pick');
  await p.waitForTimeout(200);
  const theme = await p.evaluate(() => document.documentElement.getAttribute("data-theme"));
  chk(theme === "dark", "the theme changes on the whole page at once", theme);
  const fontBefore = await p.evaluate(() => getComputedStyle(document.getElementById("tt-text")).fontFamily);
  /* A control in another group: its address shows its group in the open dialog. */
  const goTo = (id) => p.evaluate((i) => window.gtOpenPanel("/settings/#" + i, null), id).then(() => p.waitForTimeout(200));
  await goTo("pref-typingFont");
  await p.selectOption("#pref-typingFont", "fira-code");
  await p.waitForTimeout(300);
  const fontAfter = await p.evaluate(() => getComputedStyle(document.getElementById("tt-text")).fontFamily);
  chk(fontAfter !== fontBefore && /fira/i.test(fontAfter), "the typing font of the text underneath changes at once", `${fontBefore} -> ${fontAfter}`);
  await goTo("set-caret");
  await p.selectOption("#set-caret", "block");
  await closeWith(p, "x");
  await p.waitForTimeout(600);
  const caret = await p.evaluate(() => { const c = document.querySelector("#tt-stage .tt-caret"); return c ? c.className : ""; });
  chk(/tt-caret--block/.test(caret), "the cursor is the new one once Settings closes, on a test not yet begun", caret);
  await ctx.close();
}

/* ── H. open, close, open again ─────────────────────────────────────── */
console.log("\nH. open, close, open again: nothing twice");
{
  const { ctx, p } = await open("/practice/");
  await p.evaluate(() => {
    window.__ovlSaves = 0;
    window.addEventListener("gt:profiles-saved", () => { window.__ovlSaves++; });
    /* Count what the dialog's modules put on the window and the
       document while it is open. */
    window.__ovlListeners = 0;
    for (const t of [window, document]) {
      const add = t.addEventListener;
      t.addEventListener = function (type, fn, o) {
        if (o && o.signal && document.documentElement.hasAttribute("data-panel-open")) {
          window.__ovlListeners++;
          o.signal.addEventListener("abort", () => { window.__ovlListeners--; });
        }
        return add.call(this, type, fn, o);
      };
    }
  });
  const changeOnce = async (sel, value) => {
    await p.evaluate(() => { window.__ovlSaves = 0; });
    await p.evaluate((h) => window.gtOpenPanel("/settings/" + h, null), sel);
    await p.waitForTimeout(200);
    await p.selectOption(sel, value);
    await p.waitForTimeout(250);
    return p.evaluate(() => window.__ovlSaves);
  };
  /* A modifier's switch, wired by settings-mods.js. */
  const flipMod = async () => {
    await p.evaluate(() => { window.__ovlSaves = 0; const b = document.querySelector("#gt-panel #modifiers input[data-mod]"); if (b) { b.checked = !b.checked; b.dispatchEvent(new Event("change", { bubbles: true })); } });
    await p.waitForTimeout(250);
    return p.evaluate(() => window.__ovlSaves);
  };
  const counts = [], mods = [], dups = [], held = [];
  for (let i = 0; i < 3; i++) {
    await WAYS.headerSettings(p);
    await ready(p, "settings");
    await p.waitForTimeout(300);
    counts.push(await changeOnce("#pref-indicateTypos", i % 2 ? "below" : "replace"));
    mods.push(await flipMod());
    dups.push(...(await dupIds(p)));
    held.push(await p.evaluate(() => window.__ovlListeners));
    await closeWith(p, i === 1 ? "back" : "esc");
  }
  const after = await p.evaluate(() => window.__ovlListeners);
  chk(counts.every((n) => n === counts[0]) && counts[0] > 0, "one change saves as many times on the third open as on the first", counts.join(", "));
  chk(mods.every((n) => n === mods[0]) && mods[0] > 0, "and so does a modifier's switch, wired each time Settings opens", mods.join(", "));
  chk(dups.length === 0, "no id is on the page twice while Settings is open", [...new Set(dups)].join(" "));
  chk(held.every((n) => n === held[0]) && after === 0, "the window's and the document's listeners are taken off on close", `${held.join(", ")} open; ${after} after`);
  for (let i = 0; i < 2; i++) {
    await WAYS.headerStats(p);
    await ready(p, "stats");
    dups.push(...(await dupIds(p)));
    await closeWith(p, "esc");
  }
  chk(dups.length === 0, "nor while Stats is open", [...new Set(dups)].join(" "));
  const gone = await p.evaluate(() => ({ items: document.querySelectorAll("#gt-panel [data-panel-main] > *").length, stray: document.querySelectorAll(".settings-section, .stats-section").length }));
  chk(gone.items === 0 && gone.stray === 0, "closed, the dialog's copy of the page is gone", JSON.stringify(gone));
  await ctx.close();
}
/* The guide's Keyboard heading was #keyboard, as is Settings' Keyboard
   group, until 14 November 2026; it is #keyboard-settings now. Settings
   opens over the guide at its own #keyboard with the id on the page once,
   and the old address into the guide still leads to its heading. */
{
  const { ctx, p } = await open(GUIDE_ALL);
  const had = await p.evaluate(() => !!document.getElementById("keyboard-settings") && !document.getElementById("keyboard") && !document.getElementById("gt-panel"));
  await p.evaluate(() => window.gtOpenPanel("/settings/#keyboard", null));
  await ready(p, "settings");
  await p.waitForTimeout(300);
  const s = await p.evaluate(() => ({ dups: document.querySelectorAll("[id='keyboard']").length, inPanel: document.getElementById("gt-panel").contains(document.getElementById("keyboard")), focus: document.activeElement && document.activeElement.id }));
  await closeWith(p, "esc");
  const back = await p.evaluate(() => !!document.getElementById("keyboard-settings") && !document.getElementById("keyboard"));
  chk(had && s.dups === 1 && s.inPanel && s.focus === "keyboard-title" && back, "Settings opens over the guide at its own #keyboard, the id on the page once, and the guide's heading is #keyboard-settings", JSON.stringify(s) + " back=" + back);
  await p.goto(B + GUIDE_ALL + "#keyboard", { waitUntil: "load" });
  await p.waitForFunction(() => location.hash === "#keyboard-settings", null, { timeout: 5000 }).catch(() => {});
  await p.waitForTimeout(600);
  const old = await p.evaluate(() => ({ hash: location.hash, top: Math.round(document.getElementById("keyboard-settings").getBoundingClientRect().top) }));
  chk(old.hash === "#keyboard-settings" && old.top >= 0 && old.top < 300, "the old address /guide/all/#keyboard leads to the guide's Keyboard heading", JSON.stringify(old));
  await ctx.close();
}

/* ── I. phones ──────────────────────────────────────────────────────── */
console.log("\nI. phones");
for (const vw of [{ width: 320, height: 640 }, { width: 390, height: 844 }]) {
  for (const kind of ["settings", "stats"]) {
    const { ctx, p } = await open("/practice/", vw);
    await p.evaluate((k) => window.gtOpenPanel(`/${k}/`, null), kind);
    await ready(p, kind);
    await p.waitForTimeout(300);
    const m = await p.evaluate(() => {
      const d = document.getElementById("gt-panel").getBoundingClientRect();
      const sc = document.querySelector("#gt-panel [data-panel-scroll]");
      const bar = document.getElementById("tab-bar");
      const atBottom = document.elementFromPoint(innerWidth / 2, innerHeight - 10);
      return {
        fills: Math.round(d.left) === 0 && Math.round(d.top) === 0 && Math.round(d.width) === innerWidth && Math.round(d.height) === innerHeight,
        overflow: sc.scrollWidth - sc.clientWidth,
        barHidden: !bar || getComputedStyle(bar).visibility === "hidden" || getComputedStyle(bar).display === "none",
        covered: !!(atBottom && atBottom.closest("#gt-panel")),
      };
    });
    chk(m.fills && m.overflow <= 0 && m.barHidden && m.covered, `${vw.width} px, ${kind}: fills the screen, nothing off the side, the bottom bar out of sight`, JSON.stringify(m));
    /* Settings in the dialog is its list of groups (since release 128,
       plans/menus.md, answer 3): a row opens its group's page in the
       list's place, and the group's Settings link returns. No sheet
       opens over the dialog, so nothing is deeper than two levels. */
    if (kind === "settings") {
      const list = await p.evaluate(() => ({ list: !!document.querySelector("#gt-panel [data-settings-hub]"), sheet: !!document.getElementById("settings-sheet"), toggle: !!document.getElementById("settings-sections-toggle"), rows: document.querySelectorAll("#gt-panel #start-here [data-settings-group]").length }));
      await p.click("#gt-panel #start-here [data-settings-group='sound']");
      await p.waitForSelector("#gt-panel[data-ready] #settings-pane-sound", { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(300);
      const g = await p.evaluate(() => ({
        url: location.pathname + location.hash,
        shown: [...document.querySelectorAll("#gt-panel [data-settings-pane]")].filter((x) => x.getClientRects().length).map((x) => x.dataset.settingsPane).join(),
        focus: document.activeElement && document.activeElement.id, dialogs: document.querySelectorAll("dialog[open]").length,
      }));
      await p.click("#gt-panel #settings-back");
      await p.waitForSelector("#gt-panel[data-ready] #start-here", { timeout: 8000 }).catch(() => {});
      const b = await p.evaluate(() => ({ list: !!document.querySelector("#gt-panel [data-settings-hub]"), url: location.pathname, open: document.getElementById("gt-panel").open }));
      chk(list.list && !list.sheet && !list.toggle && list.rows >= 9, `${vw.width} px, settings: the dialog shows the list of groups, with no Sections sheet`, JSON.stringify(list));
      chk(g.url === "/settings/sound/" && g.shown === "sound" && g.focus === "sound-title" && g.dialogs === 1, `${vw.width} px, settings: a group's page opens in the list's place, in the same dialog`, JSON.stringify(g));
      chk(b.list && b.url === "/settings/" && b.open, `${vw.width} px, settings: its Settings link returns to the list, and the dialog stays open`, JSON.stringify(b));
    }
    /* The Sections sheet of Stats, over the dialog. */
    const toggle = `#${kind}-sections-toggle`;
    if (await p.$(toggle)) {
      await p.click(toggle);
      await p.waitForSelector(`#${kind}-sheet[open]`, { timeout: 4000 });
      const links = await p.$$(`#${kind}-sheet .contents__link`);
      await links[3].click();
      await p.waitForTimeout(500);
      const g = await p.evaluate((k) => {
        const sheet = document.getElementById(`${k}-sheet`);
        const a = document.activeElement;
        const sc = document.querySelector("#gt-panel [data-panel-scroll]");
        return { sheetOpen: sheet.open, scrolled: sc.scrollTop > 100, focus: a && a.tagName, now: document.querySelector(`#${k}-bar [data-contents-now]`).textContent.trim(), url: location.pathname };
      }, kind);
      chk(!g.sheetOpen && g.scrolled && /^H[23]$/.test(g.focus) && g.url === `/${kind}/`, `${vw.width} px, ${kind}: Sections opens over the dialog and goes to a section`, JSON.stringify(g));
    }
    await ctx.close();
  }
}

/* ── J. reduced motion ──────────────────────────────────────────────── */
console.log("\nJ. reduced motion");
{
  const { ctx, p } = await open("/practice/", DESK, { reducedMotion: "reduce" });
  /* The dialog opens by transitions from a starting style (sheet.css), so
     what moves is read from the transitions running on it. */
  const moving = (d) => d.getAnimations().map((a) => a.transitionProperty || a.animationName).filter((n) => /^(opacity|transform|translate|scale)$/.test(n)).sort().join(" ");
  const watchOpen = (pg) => pg.evaluate((src) => new Promise((res) => {
    const read = new Function("d", `return (${src})(d)`);
    window.gtOpenPanel("/settings/", null);
    const look = () => { const d = document.querySelector("#gt-panel[open]"); if (!d) return requestAnimationFrame(look); const said = read(d); res({ said, slid: new DOMMatrixReadOnly(getComputedStyle(d).transform).m41 }); };
    look();
  }), moving.toString());
  const a = await watchOpen(p);
  chk(a.said === "", "with reduced motion the dialog appears at once", JSON.stringify(a));
  await ctx.close();
  const { ctx: c2, p: p2 } = await open("/practice/");
  const b = await watchOpen(p2);
  chk(/\bopacity\b/.test(b.said) && b.slid === 0, "otherwise it fades in, and does not slide in from the side", JSON.stringify(b));
  await c2.close();
}

/* ── K. nothing underneath moves ────────────────────────────────────── */
console.log("\nK. nothing on the page underneath moves");
for (const [url, vw] of [["/practice/", DESK], [GUIDE_ALL, DESK], ["/", PHONE]]) {
  const { ctx, p } = await open(url, vw);
  await p.evaluate(() => window.scrollTo(0, 240));
  await p.waitForTimeout(200);
  const boxes = () => p.evaluate(() => {
    const out = { y: Math.round(scrollY), w: document.documentElement.clientWidth };
    for (const sel of ["#site-header", "#main", "#tt-stage", "#tt-text", ".site-footer", "#main h1, #main h2"]) {
      const el = document.querySelector(sel);
      if (el) { const r = el.getBoundingClientRect(); out[sel] = [r.x, r.y, r.width, r.height].map(Math.round).join(","); }
    }
    return out;
  });
  const b0 = await boxes();
  await p.evaluate(() => window.gtOpenPanel("/stats/", null));
  await ready(p, "stats");
  await p.mouse.move(vw.width / 2, 20);
  await p.mouse.wheel(0, 400);
  await p.waitForTimeout(300);
  const b1 = await boxes();
  await p.keyboard.press("Escape");
  await closed(p);
  await p.waitForTimeout(200);
  const b2 = await boxes();
  chk(JSON.stringify(b0) === JSON.stringify(b1) && JSON.stringify(b0) === JSON.stringify(b2), `${url} at ${vw.width} px: the same boxes and scroll before, during and after`, `${JSON.stringify(b0)} | ${JSON.stringify(b1)} | ${JSON.stringify(b2)}`);
  await ctx.close();
}

/* ── L. inside the dialog ───────────────────────────────────────────── */
console.log("\nL. inside the dialog");
{
  const { ctx, p } = await open("/practice/");
  await WAYS.headerSettings(p);
  await ready(p, "settings");
  await p.click('#gt-panel #start-here [data-settings-group="keyboard"]');
  await p.waitForSelector("#gt-panel[data-ready] #settings-pane-keyboard", { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(300);
  const go = await p.evaluate(() => ({ hash: location.hash, path: location.pathname, shown: [...document.querySelectorAll("#gt-panel [data-settings-pane]")].filter((x) => x.getClientRects().length).map((x) => x.dataset.settingsPane).join(), top: Math.round(document.getElementById("keyboard").getBoundingClientRect().top - document.querySelector("#gt-panel [data-panel-scroll]").getBoundingClientRect().top), len: history.length }));
  chk(go.path === "/settings/keyboard/" && go.shown === "keyboard" && go.top >= 0 && go.top < 140, "a row of the list opens its group's page in the dialog, without a new history entry", JSON.stringify(go));
  /* On a computer a group's page has the groups beside it and no way
     back to the list (release 155): a link to Settings brings the list
     into the same dialog. On a phone the way back does. */
  if (await p.isVisible("#gt-panel #settings-back")) await p.click("#gt-panel #settings-back");
  else await p.evaluate(() => window.gtOpenPanel("/settings/", null));
  await p.waitForSelector("#gt-panel[data-ready] #settings-search", { timeout: 8000 }).catch(() => {});
  await p.evaluate(() => document.activeElement && document.activeElement.blur());
  await p.keyboard.press("/");
  const f = await p.evaluate(() => document.activeElement && document.activeElement.id);
  await p.keyboard.type("colemak");
  await p.waitForTimeout(900);
  const st = await p.$eval("#settings-search-status", (el) => el.textContent);
  chk(f === "settings-search" && /match/.test(st), "/ goes to Find a setting, and it lists what matches", `${f} "${st}"`);
  await closeWith(p, "back");
  const s = await state(p);
  chk(!s.open && s.address === "/practice/", "Back closes it after moving within it", JSON.stringify(s));
  await ctx.close();
}

/* ── M. a book page underneath ──────────────────────────────────────── */
console.log("\nM. a book page underneath keeps its page");
{
  const { ctx, p } = await open("/library/pinocchio/#ch=0&page=1");
  const label = () => p.$eval("#book-page-label", (el) => el.textContent.trim());
  const l0 = await label();
  await p.evaluate(() => window.gtOpenPanel("/settings/", null));
  await ready(p, "settings");
  await p.keyboard.press("ArrowRight");
  await p.keyboard.press("ArrowRight");
  await p.keyboard.press("ArrowLeft");
  await p.waitForTimeout(300);
  const during = await state(p);
  const l1 = await label();
  chk(l1 === l0 && during.address === "/settings/" && during.hash === "", "the arrow keys in the dialog turn no page underneath and leave its address alone", `${l0} -> ${l1}, ${during.address}${during.hash}`);
  await closeWith(p, "esc");
  const after = await state(p);
  await p.keyboard.press("ArrowRight");
  await p.waitForTimeout(300);
  const l2 = await label();
  chk(after.address === "/library/pinocchio/" && after.hash === "#ch=0&page=1" && l2 !== l0, "closed, the book is at its page and address, and the arrow keys turn its pages again", `${after.address}${after.hash}, ${l0} -> ${l2}`);
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
