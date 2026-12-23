#!/usr/bin/env node
/* The Settings pages (the quiet redesign of 13 November 2026, plans/
   quiet.md, S1, S2 and decision 3; since release 128 a page for each
   group, plans/menus.md, answer 3; scripts/check-settings-pages.mjs
   holds the pages and their old addresses): rows of a name and a value,
   pickers one level down, Find a setting, changed marks with Reset,
   links to any setting, and a preview.

   Node half (always):
     S. The source: every control the page script names (defaults and
        search words) exists in the parts; the script writes no storage;
        the page says where a new setting goes; the row macro says how
        it is used.
   Browser half (with BASE_URL):
     A. Structure: the list's one h1 and its rows; on each group's page
        one h1, every row in a category, every category named by its
        heading, headings that never skip a level, no hint under a row,
        an information button on each titled group.
     B. A new profile shows no setting as changed, on any page.
     C. Find a setting: lists matches from every group, says how many,
        finds a list by its choices, a setting by other words and by
        what the page used to say under it, says when nothing matches,
        Clear search, Enter opens the first.
     D. A row of the list opens its group's page, with the way back.
     E. Changed marks and Reset, for a list, a switch, the theme and the
        picture; the themes and the pictures open one level down.
     G. Links to a setting: its page opens, focus and scroll land on it
        clear of the header, it is marked; a category that shares a
        page; a sub-page; the address of an id that left the page.
     H. With scripts off every category and sub-page shows.
     I. Keyboard: "/" puts focus in the search unless the one-key
        shortcuts are off; Tab goes from the search into the list.
     J. No layout shift as a page loads, at phone and desktop sizes,
        with a new profile and with changed settings.
     K. 320 px wide: nothing runs off the side.
     L. Reduced motion: the mark on a linked setting holds still; the
        preview does not animate.
     M. The preview follows the cursor, the typo display (from another
        group's page) and the whitespace mark.
     N. A visit, a search and a trip through the pages store nothing.
     O. The pickers: a search finds a theme by name, and a link to the
        grid opens it.
     P. A slow connection, with the scripts held back: "/" is Find a
        setting's before any script has come, and while the page's own is
        still on its way; what is typed and an Enter are kept; with the
        one-key shortcuts off "/" does nothing. And links to settings
        reach their controls with each script late: a modifier in a
        closed group, a group of them, and a setting that waits for
        another, which leads to the one it waits for.

   The gate sees Settings as a visitor does (settingsAsBuilt, in
   lib/gate-browser.mjs).

   Usage: node scripts/check-settings-page.mjs                 (node half)
          BASE_URL=http://127.0.0.1:8765 npm run settings-page  (both) */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { pageSource } from "./lib/page-source.mjs";
import { readUntil, settled } from "./lib/settled.mjs";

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
  /* The modifiers picker is one file that Settings and the test's
     dialog share (partials/mods-picker.njk), not a part of the page, so
     it is read beside it. */
  const page = pageSource("src/settings.njk") + read("src/_includes/partials/mods-picker.njk");
  const js = read("src/assets/js/util/settings-meta.js");
  /* The Modifiers group draws its rows from the modifiers' list
     (src/_data/modifiers.js): its templated ids are read as the ids they
     become, one per modifier and one per slot. */
  const { MODIFIER_IDS, SLOTS, HELD_MODIFIERS = new Set() } = await import(join(ROOT, "src/assets/js/engine/modifiers.js"));
  /* What waits for its own release (src/_data/held.js) is in the tables
     but taken out of them when the module loads (util/settings-meta.js). */
  const { TEASING_RELEASED = true } = await import(join(ROOT, "src/assets/js/engine/teasing.js")).catch(() => ({}));
  const heldId = (id) => HELD_MODIFIERS.has(id.replace(/^pref-mod-/, "")) && id.startsWith("pref-mod-") || (!TEASING_RELEASED && id === "pref-teasing");
  const expand = (id) => (id.includes("{{ m.id }}") ? MODIFIER_IDS.map((x) => id.replace("{{ m.id }}", x))
    : id.includes("{{ n }}") ? Array.from({ length: SLOTS }, (_, i) => id.replace("{{ n }}", String(i + 1))) : [id]);
  /* An id is written out (id="..."), or handed to a macro of
     partials/settings/row.njk, which writes it: row.toggle("pref-x"),
     row.select("pref-x", ...), a part's own part("speed", "pref-x"),
     Text and cursor's slider("pref-x", ...), a range with Automatic,
     and the modifiers picker's opt(), below. */
  const written = [...page.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const byMacro = [...page.matchAll(/\brow\.(?:group|subpage|toggle|select|range|number|text|custom|opens|action)\("([^"]+)"/g)].map((m) => m[1])
    .concat([...page.matchAll(/\{\{ part\("[^"]+", "([^"]+)"\) \}\}/g)].map((m) => m[1]))
    .concat([...page.matchAll(/\{\{ slider\("([^"]+)"/g)].map((m) => m[1]))
    /* the picker's own opt("for", "modAhead") writes pref-modAhead, and
       opt("layouts", "modLayout" + n) one for each slot */
    .concat([...page.matchAll(/\bopt\("[^"]+", "(\w+)"( \+ n)?/g)].map((m) => `pref-${m[1]}${m[2] ? "{{ n }}" : ""}`));
  const ids = new Set([...written, ...byMacro].flatMap((id) => expand(id)).filter((id) => !/[{}]/.test(id)));
  const defaults = js.slice(js.indexOf("const DEFAULTS = {"), js.indexOf("};", js.indexOf("const DEFAULTS = {")));
  const defaultIds = [...defaults.matchAll(/"((?:set|pref)-[^"]+)":/g)].map((m) => m[1]).filter((id) => !heldId(id));
  const autoKinds = ["time", "words", "quote", "adaptive", "letters", "custom", "book", "lesson", "drill", "challenge", "idiom", "poem", "parable"];
  const all = [...defaultIds, ...autoKinds.map((k) => `pref-autoAdvance-${k}`)];
  const missing = all.filter((id) => !ids.has(id));
  chk(defaultIds.length >= 50 && missing.length === 0, `every control with a default is on the page (${all.length})`, missing.join(", "));
  /* The results card's defaults are the Standard layout's (release 222:
     release 201 put the time in the top row and on the card, and the
     table still said errors and hidden, so a new profile showed both as
     changed). */
  {
    const { DEFAULTS } = await import(join(ROOT, "src/assets/js/util/settings-meta.js"));
    const { cardLayout } = await import(join(ROOT, "src/assets/js/util/results-layout.js"));
    const std = cardLayout({});
    const off = [];
    std.head.forEach((m, i) => { if (DEFAULTS[`pref-cardHead${i + 1}`] !== m) off.push(`pref-cardHead${i + 1}: ${DEFAULTS[`pref-cardHead${i + 1}`]} (Standard: ${m})`); });
    for (const p of std.parts) if (DEFAULTS[`pref-cardShow-${p.id}`] !== p.on) off.push(`pref-cardShow-${p.id}: ${DEFAULTS[`pref-cardShow-${p.id}`]} (Standard: ${p.on})`);
    chk(off.length === 0, "the results card's defaults are the Standard layout's top row and parts", off.join(", "));
  }
  const kw = js.slice(js.indexOf("const KEYWORDS = {"), js.indexOf("};", js.indexOf("const KEYWORDS = {")));
  const kwIds = [...kw.matchAll(/"([a-zA-Z][\w-]*)":/g)].map((m) => m[1]).filter((id) => !heldId(id));
  const kwMissing = kwIds.filter((id) => !ids.has(id));
  chk(kwIds.length > 40 && kwMissing.length === 0, `every setting given extra search words is on the page (${kwIds.length})`, kwMissing.join(", "));
  const controls = [...page.matchAll(/<(?:input|select)[^>]*\bid="((?:set|pref)-[^"]+)"/g)].map((m) => m[1])
    .concat([...page.matchAll(/\brow\.(?:toggle|select|range|number|text)\("((?:set|pref)-[^"]+)"/g)].map((m) => m[1]))
    .concat([...page.matchAll(/\{\{ part\("[^"]+", "(pref-[^"]+)"\) \}\}/g)].map((m) => m[1]))
    .flatMap((id) => expand(id));
  const noDefault = controls.filter((id) => !all.includes(id) && !heldId(id));
  chk(noDefault.length === 0, `every setting on the page has a default, so it can show as changed (${controls.length})`, noDefault.join(", "));
  chk(!/localStorage|sessionStorage|updateActive|indexedDB/.test(js + read("src/assets/js/pages/settings-page.js")), "the page script writes no storage of its own: Reset goes through the controls");
  chk(/Where a new setting goes:/.test(page) && /row\.subpage/.test(page), "the page says where a new setting goes, and where a rare one sits: one level down");
  const macro = read("src/_includes/partials/settings/row.njk");
  chk(/HOW TO USE IT/.test(macro) && ["group", "endgroup", "toggle", "select", "range", "number", "text", "opens", "action", "custom", "subpage", "endsubpage"].every((m) => new RegExp(`\\{% macro ${m}\\(`).test(macro)),
    "the row macro has its usage at its top, and every kind of row the parts use");
  chk(!/field__hint/.test(macro), "decision 3: the macro prints a name and a control, and no hint");
  chk(/"settings-page":\s*"node scripts\/check-settings-page\.mjs"/.test(read("package.json")), "npm run settings-page runs this gate");
}

if (!B) {
  console.log("\nBASE_URL is not set: the browser half (A to O) is skipped.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const { chromium, settingsAsBuilt } = await import("./lib/gate-browser.mjs");
/* Settings as a visitor has it: one group at a time. */
settingsAsBuilt();
const browser = await chromium.launch();
const errors = [];
const DESK = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
/* The page is up: its scripts have all come (they load one another, and
   nothing on the page says when the last has run), what they do has come
   to rest, and a link to a setting has put focus where it leads. */
async function ready(p) {
  /* The page's own sign that every control is wired (settings-page.js,
     settings-find.js), so a slow connection is waited for, not failed. */
  await p.waitForSelector("#settings-shell[data-mounted]", { state: "attached", timeout: 30000 }).catch(() => {});
  await p.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
  await settled(p);
  const id = await p.evaluate(() => location.hash.slice(1)).catch(() => "");
  if (/^(pref|set)-/.test(id)) await p.waitForFunction(() => document.activeElement && document.activeElement !== document.body, null, { timeout: 5000 }).catch(() => {});
}
async function open(path = "/settings/", { viewport = DESK, mobile = false, reducedMotion = "no-preference", prefs = null, settings = null } = {}) {
  const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block", reducedMotion });
  /* The mark on a linked setting lasts a moment and goes, so it is noted
     when it is made: which row, and how it was drawn. */
  await ctx.addInitScript(() => {
    new MutationObserver((ms) => { for (const m of ms) if (m.target.classList && m.target.classList.contains("settings-flash")) window.__flashed = { row: m.target, anim: getComputedStyle(m.target).animationName }; })
      .observe(document, { subtree: true, attributes: true, attributeFilter: ["class"] });
  });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`${path}: ${String(e.message || e).slice(0, 160)}`));
  if (prefs || settings) {
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    await p.evaluate(async ([pr, se]) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((q) => { Object.assign(q.preferences, pr || {}); Object.assign(q.settings, se || {}); return q; });
    }, [prefs, settings]);
  }
  await p.goto(B + path, { waitUntil: "load" });
  /* An old address, /settings/#<id>, is sent on to its group's page. */
  if (path.startsWith("/settings/#")) await p.waitForURL((u) => u.pathname !== "/settings/", { timeout: 8000 }).catch(() => {});
  await ready(p);
  return { ctx, p };
}
/* Wait for a scroll (smooth, unless reduced motion) to come to rest. */
async function settle(p) {
  let last = -1;
  for (let i = 0; i < 30; i++) {
    const y = await p.evaluate(() => window.scrollY);
    if (y === last) return;
    last = y;
    await p.waitForTimeout(150);
  }
}
const profile = (p) => p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const a = m.getActive(); return { settings: a.settings, preferences: a.preferences }; });
const { default: SG } = await import(join(ROOT, "src/_data/settingsGroups.js"));
const ACCOUNTS = /<meta\b[^>]*\bname="?gt-api\b/.test(await (await fetch(B + "/settings/")).text());
const GROUPS = SG.all.filter((g) => ACCOUNTS || g !== "account");

try {
  /* ── A. structure ───────────────────────────────────────────────── */
  console.log("\nA. structure");
  {
    const { ctx, p } = await open();
    const hub = await p.evaluate(() => ({
      h1: document.querySelectorAll("main h1").length,
      links: [...document.querySelectorAll("#start-here [data-settings-group]")].map((a) => [a.dataset.settingsGroup, a.getAttribute("href")]),
      search: !!document.querySelector('[role="search"] input#settings-search') && !!document.querySelector('label[for="settings-search"]'),
      nav: (document.querySelector("nav#start-here") || { getAttribute: () => null }).getAttribute("aria-label"),
      status: (document.getElementById("settings-search-status") || { getAttribute: () => null }).getAttribute("role"),
    }));
    chk(hub.h1 === 1, "/settings/: one h1");
    chk(JSON.stringify(hub.links) === JSON.stringify(GROUPS.map((g) => [g, `/settings/${g}/`])) && GROUPS.length === (ACCOUNTS ? 10 : 9), `the groups of S1, in order, each a link to its page: ten with accounts on, nine without (this build: ${GROUPS.length})`, JSON.stringify(hub.links.map((l) => l[0])));
    chk(hub.search && hub.nav === "Settings groups" && hub.status === "status", "a search region with a labelled field, a named navigation, and a status for the count");
    const all = { rows: 0, orphans: 0, info: [], notes: [], hints: 0, skip: [], named: true, firsts: true, h1: true };
    for (const g of GROUPS) {
      await p.goto(`${B}/settings/${g}/`, { waitUntil: "load" });
      const s = await p.evaluate(() => {
        const main = document.getElementById("settings-main");
        const pane = main.querySelector("[data-settings-pane]");
        const sections = [...main.querySelectorAll(".settings-section")];
        const rows = [...document.querySelectorAll(".settings__row")];
        const shown = (el) => el.getClientRects().length > 0;
        const heads = [...document.querySelectorAll("main h1, main h2, main h3, main h4")].filter((h) => !h.closest("dialog") && shown(h));
        let skip = null;
        for (let i = 1; i < heads.length; i++) {
          const a = +heads[i - 1].tagName[1], b = +heads[i].tagName[1];
          if (b > a + 1) { skip = `${heads[i - 1].tagName} ${heads[i - 1].textContent.trim()} -> ${heads[i].tagName} ${heads[i].textContent.trim()}`; break; }
        }
        return {
          h1: document.querySelectorAll("main h1").length,
          first: (pane.querySelector(".settings-section") || {}).id === pane.dataset.settingsPane,
          named: sections.every((x) => { const h = document.getElementById(x.getAttribute("aria-labelledby") || ""); return h && h.tagName === "H2" && x.contains(h) && h.textContent.trim(); }),
          orphans: rows.filter((r) => !r.closest(".settings-section")).length,
          rows: rows.length, skip,
          hints: document.querySelectorAll("#settings-main .field__hint").length,
          /* Release 222: one i button, beside the large title, and none on
             a group of rows; its window holds the notes that left the rows. */
          /* Release 296 (the tidying wave the owner accepted on December 5,
             2026): a credit line may keep its source and license behind
             an i of its own, as the picture viewer does. Those are held
             apart: each must open a sheet, and nothing else may add an i. */
          creditInfo: [...document.querySelectorAll("#settings-main .sound-credit .info-btn")].map((a) => !!(a.dataset.opens && document.getElementById(a.dataset.opens) && document.getElementById(a.dataset.opens).matches("dialog.info-sheet"))),
          info: [...document.querySelectorAll("#settings-main .info-btn:not(.info-btn--tip)")].filter((a) => !a.closest(".sound-credit")).map((a) => [a.getAttribute("href"), a.getAttribute("aria-label"), !!(a.dataset.opens && document.getElementById(a.dataset.opens) && document.getElementById(a.dataset.opens).matches("dialog.info-sheet")), !!a.closest(".settings-group-head")]),
          about: (document.getElementById("settings-about") || {}).textContent || "",
          pageNotes: [...document.querySelectorAll("#settings-main .settings-group__note")].map((x) => x.textContent.replace(/\s+/g, " ").trim()),
          notes: [...document.querySelectorAll("#settings-main .settings-group")].filter((x) => x.querySelectorAll(":scope > .glist__footnote").length > 1).map((x) => x.id),
        };
      });
      all.rows += s.rows; all.orphans += s.orphans; all.info.push(...s.info.map((x) => [...x, g])); all.creditInfo = (all.creditInfo || []).concat(s.creditInfo.map((ok) => [g, ok])); all.notes.push(...s.notes);
      all.abouts = all.abouts || {}; all.abouts[g] = s.about;
      all.pageNotes = all.pageNotes || {}; all.pageNotes[g] = s.pageNotes;
      if (!["typing-test", "while-you-type"].includes(g)) all.hints += s.hints;
      if (s.skip) all.skip.push(`${g}: ${s.skip}`);
      if (!s.named) all.named = false;
      if (!s.first) all.firsts = false;
      if (s.h1 !== 1) all.h1 = false;
    }
    chk(all.h1, "each group's page has one h1");
    chk(all.firsts, "each group's page begins with the category it is named for");
    chk(all.rows >= 66 && all.orphans === 0, `every setting sits in a category (${all.rows} rows)`, `${all.orphans} outside`);
    chk(all.named, "every category is a region named by its h2");
    chk(all.skip.length === 0, "the headings that show never skip a level", all.skip.join("; "));
    chk(all.hints === 0, "decision 3: the rebuilt groups print no hint under a row", String(all.hints));
    const infoOk = ([h, l, sheet, head]) => /^\/guide\/[\w-]+\/(#[\w-]+)?$/.test(h) && /^About [^,]+$/.test(l) && sheet && head;
    const perPage = GROUPS.map((g) => all.info.filter((x) => x[4] === g).length);
    chk(perPage.every((n) => n === 1) && all.info.every(infoOk), `each group's page has one information button, beside its large title, a link to a heading of the guide named for the group, that opens its sheet on the page (${all.info.length} on ${GROUPS.length} pages)`, JSON.stringify(all.info.filter((x) => !infoOk(x)).slice(0, 3)) + " " + perPage.join(","));
    chk((all.creditInfo || []).length === 1 && all.creditInfo.every(([g, ok]) => g === "sound" && ok), "the one credit line with an i of its own is Sound's, and its i opens the sound's source and license", JSON.stringify(all.creditInfo));
    /* Every note that left its rows is in its page's window, and every
       note that stays (a warning, or on a sub-page) is still beside its
       rows: notes[] above counts those. */
    {
      const copy = await import(join(ROOT, "src/assets/js/util/settings-copy.js"));
      const clean = (t) => String(t || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
      const lost = [];
      for (const c of copy.categories) for (const gr of c.groups || []) {
        const note = clean((ACCOUNTS && gr.footnoteAccounts) || gr.footnote);
        if (!note || gr.beside || (gr.accountsOnly && !ACCOUNTS) || (c.accountsOnly && !ACCOUNTS)) continue;
        const page = c.newGroup;
        if (!GROUPS.includes(page)) continue;
        /* in the window's words, or already said by the guide's opening there */
        const said = (t) => clean(t).toLowerCase().replace(/[.!?]$/, "");
        if (!said(all.abouts[page]).includes(said(note))) lost.push(`${page}: ${note}`);
        if (all.pageNotes[page].includes(note)) lost.push(`${page}: still under its rows: ${note}`);
      }
      chk(lost.length === 0, "release 222: each note that left its rows is a line of its page's i box", lost.join("; "));
    }
    chk(all.notes.length === 0, "no group has more than one footnote", all.notes.join(", "));
    await ctx.close();
  }

  /* ── B. a new profile ───────────────────────────────────────────── */
  console.log("\nB. a new profile");
  {
    const { ctx, p } = await open();
    const changed = [];
    for (const g of GROUPS) {
      await p.goto(`${B}/settings/${g}/`, { waitUntil: "load" });
      await ready(p);
      const r = await p.evaluate(() => ({
        changed: [...document.querySelectorAll("[data-changed]")].map((el) => (el.querySelector("[id]") || {}).id),
        resets: [...document.querySelectorAll(".settings-reset")].filter((b) => b.getClientRects().length > 0).length,
      }));
      changed.push(...r.changed.map((id) => `${g}: ${id}`));
      if (r.resets) changed.push(`${g}: ${r.resets} Reset shown`);
    }
    chk(changed.length === 0, "a new profile shows no setting as changed on any group's page: the defaults table matches the profile's", changed.join(", "));
    await p.goto(`${B}/settings/look/`, { waitUntil: "load" });
    await ready(p);
    const v = await readUntil(() => p.evaluate(() => ({ theme: document.getElementById("settings-theme-name").textContent, bg: document.getElementById("pref-background-value").textContent })), (x) => x.theme && x.bg);
    chk(v.theme === "Light" && v.bg === "Daily", "a row that opens a picker shows the choice now made (Light: this browser asks for a light page; a new picture each day)", JSON.stringify(v));
    await p.$eval("#pref-background", (el) => { el.value = ""; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); });
    const none = await readUntil(() => p.evaluate(() => document.getElementById("pref-background-value").textContent), (x) => x === "None");
    chk(none === "None", "and None, once None is chosen", none);
    await ctx.close();
  }

  /* ── C. search ──────────────────────────────────────────────────── */
  console.log("\nC. Find a setting");
  {
    const { ctx, p } = await open();
    const find = async (q) => {
      await p.fill("#settings-search", q);
      await p.waitForFunction(() => document.getElementById("settings-search-status").textContent.length > 0, null, { timeout: 10000 }).catch(() => {});
      await p.waitForTimeout(500);
      return p.evaluate(() => ({
        status: document.getElementById("settings-search-status").textContent,
        list: document.getElementById("start-here").getClientRects().length > 0,
        rows: [...document.querySelectorAll("#settings-results-list a")].map((a) => ({ name: a.querySelector(".glist__label").firstChild.textContent, href: a.getAttribute("href"), where: a.querySelector(".glist__sub").textContent })),
      }));
    };
    const font = await find("font");
    const pages = new Set(font.rows.map((r) => r.href.split("#")[0]));
    chk(font.rows.length >= 4 && pages.size >= 2 && !font.list, `"font" lists ${font.rows.length} settings, from more than one group, in the list's place`, [...pages].join(" "));
    chk(font.status === `${font.rows.length} settings match “font”.`, "the status says how many match", font.status);
    chk(font.rows.every((r) => r.where.trim()), "each match names its group");
    chk(await p.isVisible("#settings-search-clear"), "a Clear search button shows while there is a search");
    const dv = await find("dvorak");
    chk(dv.rows.some((r) => r.href === "/settings/keyboard/#set-layout"), "a match among a list's choices finds the list (Dvorak: Keyboard layout)", JSON.stringify(dv.rows.slice(0, 3)));
    const caret = await find("caret");
    chk(caret.rows.some((r) => r.href.endsWith("#set-caret")), "another word for a setting finds it (caret: the cursor style)");
    const tick = await find("double tick");
    chk(tick.rows.some((r) => r.href.endsWith("#pref-timeWarning")), "a setting is found by what it does, in words the page no longer shows (double tick: Time warning)", JSON.stringify(tick.rows.slice(0, 3)));
    const none = await find("zzqxj");
    const empty = await p.evaluate(() => ({ empty: !document.getElementById("settings-empty").hidden, text: document.getElementById("settings-empty-text").textContent }));
    chk(none.rows.length === 0 && empty.empty && /^No settings match “zzqxj”\. Try /.test(empty.text) && none.status === "No settings match “zzqxj”.", "nothing found says so, and says what to try", JSON.stringify(empty));
    await p.click("#settings-search-clear");
    await p.waitForFunction(() => document.getElementById("settings-search-clear").hidden && document.getElementById("start-here").getClientRects().length > 0, null, { timeout: 5000 }).catch(() => {});
    const cb = await p.evaluate(() => ({ value: document.getElementById("settings-search").value, focus: document.activeElement.id, button: document.getElementById("settings-search-clear").hidden, list: document.getElementById("start-here").getClientRects().length > 0 }));
    chk(cb.value === "" && cb.focus === "settings-search" && cb.button && cb.list, "Clear search empties the field, keeps focus in it, goes, and the list comes back", JSON.stringify(cb));
    await find("volume");
    await Promise.all([p.waitForURL((u) => u.pathname !== "/settings/", { timeout: 8000 }).catch(() => {}), p.keyboard.press("Enter")]);
    chk(await readUntil(() => p.evaluate(() => document.activeElement && document.activeElement.id), (x) => x === "pref-soundVolume") === "pref-soundVolume", "Enter opens the first match's page, at its control");
    await ctx.close();
  }

  /* ── D. a group's page ──────────────────────────────────────────── */
  console.log("\nD. a group's page");
  for (const [vw, mobile] of [[PHONE, true], [DESK, false]]) {
    const { ctx, p } = await open("/settings/", { viewport: vw, mobile });
    await Promise.all([p.waitForURL((u) => u.pathname === "/settings/keyboard/"), p.click("#start-here [data-settings-group='keyboard']")]);
    await ready(p);
    const r = await p.evaluate(() => ({
      panes: [...document.querySelectorAll("[data-settings-pane]")].map((x) => x.dataset.settingsPane),
      back: document.getElementById("settings-back").textContent.trim(), backH: document.getElementById("settings-back").getBoundingClientRect().height,
      top: document.getElementById("keyboard").getBoundingClientRect().top, header: document.querySelector(".site-header").getBoundingClientRect().bottom,
      side: (() => { const s = document.getElementById("settings-side"); return !!s && s.getClientRects().length > 0; })(),
      sideH: Math.min(...[...document.querySelectorAll("#settings-side [data-side-group]")].map((a) => a.getBoundingClientRect().height)),
    }));
    if (mobile) chk(JSON.stringify(r.panes) === '["keyboard"]' && r.back === "Settings" && r.backH >= 44 && r.top >= r.header && !r.side, `${vw.width} px: a row opens its group's page, with Settings, 44 px tall, at its top to go back`, JSON.stringify(r));
    /* On a computer (release 155, plans/apple-sitewide.md, phase 6) every
       group is beside the group's page, and is the way to the others: the
       way back to the list shows only on a sub-page. */
    else chk(JSON.stringify(r.panes) === '["keyboard"]' && r.backH === 0 && r.side && r.sideH >= 44 && r.top >= r.header, `${vw.width} px: a row opens its group's page, with every group beside it, each 44 px tall, in place of the way back (release 155)`, JSON.stringify(r));
    await ctx.close();
  }

  /* ── E. changed marks and Reset ─────────────────────────────────── */
  console.log("\nE. changed marks and Reset");
  {
    const { ctx, p } = await open("/settings/#on-screen-keyboard");
    const rowState = (id) => p.evaluate((i) => {
      const row = document.getElementById(i).closest(".settings__row");
      const b = row.querySelector(".settings-reset");
      return { changed: row.hasAttribute("data-changed"), reset: !!b && b.getClientRects().length > 0, name: b ? b.textContent : "" };
    }, id);
    const reset = (id) => p.click(`#${id} >> xpath=ancestor::*[contains(@class,'settings__row')][1]//button[contains(@class,'settings-reset')]`);
    await p.selectOption("#pref-keyboardShape", "split");
    const s = await readUntil(() => rowState("pref-keyboardShape"), (x) => x.changed && x.reset);
    chk(s.changed, "a list changed from its default is marked", JSON.stringify(s));
    /* The mark is Reset, in words beside the setting, not a color alone;
       no dot before the name, which read as a stray bullet (the owner,
       December 9, 2026). */
    chk(await p.evaluate(() => { const l = document.querySelector('label[for="pref-keyboardShape"]'); const row = l.closest(".settings__row"); const dot = (el, w) => { const cs = getComputedStyle(el, w); if (cs.content === "none" || cs.content === "normal") return false; if (w === "::marker") return true; const W = parseFloat(cs.width), H = parseFloat(cs.height); return cs.content.replace(/"/g, "").trim() !== "" || (W > 1 && W <= 12 && H > 1 && H <= 12); }; return !dot(l, "::before") && !dot(row, "::before") && !dot(row, "::marker"); }), "the mark is Reset in words, with no dot or bullet before the name");
    chk(s.reset && s.name === "Reset Keyboard shape to its default", "and it has a Reset, which names the setting for a screen reader", JSON.stringify(s));
    chk((await profile(p)).preferences.keyboardShape === "split", "(the change itself was saved)");
    await reset("pref-keyboardShape");
    const after = await readUntil(() => p.evaluate(() => ({ value: document.getElementById("pref-keyboardShape").value, changed: document.getElementById("pref-keyboardShape").closest(".settings__row").hasAttribute("data-changed") })), (x) => x.value === "staggered" && !x.changed);
    chk(after.value === "staggered" && !after.changed && (await profile(p)).preferences.keyboardShape === "staggered", "Reset puts the default back and saves it", JSON.stringify(after));
    chk(/Keyboard shape is back to its default\./.test(await readUntil(() => p.textContent("#settings-announce"), (x) => /back to its default/.test(x))), "and a status says so");

    await p.$eval("#pref-showVirtualKeyboard", (el) => el.closest("label").click());
    chk((await readUntil(() => rowState("pref-showVirtualKeyboard"), (x) => x.changed)).changed, "a switch turned on shows as changed");
    const sw = await p.evaluate(() => { const row = document.getElementById("pref-showVirtualKeyboard").closest(".settings__row"); const l = row.querySelector("label.toggle"); const a = getComputedStyle(l, "::after"); return { row: row.getBoundingClientRect().height, cover: a.position === "absolute" && a.content !== "none" }; });
    chk(sw.row >= 44 && sw.cover, "a switch's target is its whole row, at least 44 px tall", JSON.stringify(sw));

    /* The theme is one setting: its row names the theme in use and opens the picker. */
    await p.goto(B + "/settings/look/", { waitUntil: "load" });
    await ready(p);
    const themeRow = () => p.evaluate(() => {
      const row = document.getElementById("settings-theme-row");
      return { changed: row.hasAttribute("data-changed"), name: document.getElementById("settings-theme-name").textContent, attr: document.documentElement.getAttribute("data-theme"), grid: document.getElementById("theme-grid").getClientRects().length > 0 };
    });
    let t = await themeRow();
    chk(!t.changed && t.name === "Light" && !t.grid, "the Theme row names Light, is not marked, and the themes are not on the group's page", JSON.stringify(t));
    await p.click("#settings-theme-open");
    await p.waitForFunction(() => document.activeElement.id === "theme-picker-title", null, { timeout: 8000 }).catch(() => {});
    await settled(p);
    const picker = await p.evaluate(() => ({
      grid: document.getElementById("theme-grid").getClientRects().length > 0, hash: location.hash,
      rest: document.getElementById("background-settings").getClientRects().length, back: document.getElementById("settings-back").textContent.trim(),
      cards: document.querySelectorAll("#theme-grid .theme-card").length, focus: document.activeElement.id,
    }));
    chk(picker.grid && picker.hash === "#theme-picker" && picker.rest === 0 && picker.cards >= 180, "the Theme row opens the picker one level down, in the group's place, with its own address", JSON.stringify(picker));
    chk(picker.back === "Look" && picker.focus === "theme-picker-title", "its back row names the group, and focus is on the picker's title", JSON.stringify(picker));
    await p.click('.theme-card[data-theme-id="nord"] .theme-card__pick');
    await p.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "nord", null, { timeout: 5000 }).catch(() => {});
    await p.click("#settings-back");
    t = await readUntil(themeRow, (x) => x.name === "Nord" && x.changed && !x.grid);
    await p.waitForFunction(() => document.activeElement.id === "settings-theme-open", null, { timeout: 5000 }).catch(() => {});
    chk(t.attr === "nord" && t.changed && t.name === "Nord" && !t.grid, "a theme chosen in the picker applies; back on the group's page its row names it and is marked", JSON.stringify(t));
    chk(await p.evaluate(() => document.activeElement.id === "settings-theme-open" && location.pathname === "/settings/look/"), "back puts focus on the row that opened the picker, on the same page");
    await p.click("#settings-theme-row > .settings-reset");
    await p.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "dark", null, { timeout: 5000 }).catch(() => {});
    const tp = await readUntil(async () => (await profile(p)).preferences.themePreset, (x) => x === "dark");
    t = await readUntil(themeRow, (x) => x.attr === "dark" && !x.changed);
    chk(t.attr === "dark" && tp === "dark" && !t.changed, "Reset puts on the site's own theme of the same kind (Dark for Nord), saved", JSON.stringify({ ...t, tp }));

    /* The picture: a picker one level down too; its rows show only with a picture. */
    await p.goto(B + "/settings/look/", { waitUntil: "load" });
    await ready(p);
    await p.click("#pref-background-open");
    await p.waitForSelector("#bg-grid .bg-card__pick", { timeout: 10000 });
    await p.waitForFunction(() => !!document.querySelector('#bg-grid .bg-grid__open[data-kind="book-covers"]'), null, { timeout: 15000 }).catch(() => {});
    const bgp = await p.evaluate(() => {
      const box = document.getElementById("bg-grid-pictures"), lists = [...box.querySelectorAll(".bg-grid__list")];
      return { hash: location.hash, overflow: getComputedStyle(box).overflowY, rows: lists.length, kinds: document.getElementById("bg-grid-kind").options.length - 1, most: Math.max(...lists.map((u) => u.children.length)), tall: box.getBoundingClientRect().height };
    });
    chk(bgp.hash === "#background-picker" && bgp.overflow === "visible" && bgp.rows === bgp.kinds && bgp.rows > 10 && bgp.most <= 4 && bgp.tall < bgp.rows * 300, "the Picture row opens the chooser one level down: one short row of each kind, scrolling with the page", JSON.stringify(bgp));
    await p.$eval("#pref-background", (el) => { el.selectedIndex = 3; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); });
    await p.click("#settings-back");
    await p.waitForFunction(() => !document.getElementById("pref-backgroundDim-row").closest("[hidden]"), null, { timeout: 8000 }).catch(() => {});
    const bg = await p.evaluate(() => ({ dim: !document.getElementById("pref-backgroundDim-row").closest("[hidden]"), dimChanged: document.getElementById("pref-backgroundDim-row").hasAttribute("data-changed"), changed: document.getElementById("pref-background-row").hasAttribute("data-changed"), value: document.getElementById("pref-background-value").textContent }));
    chk(bg.dim && !bg.dimChanged && bg.changed && bg.value.length > 2 && bg.value !== "None", "a picture chosen shows on its row, and its dimming is offered in the chooser, at its default", JSON.stringify(bg));
    await ctx.close();
  }

  /* ── G. links to a setting ──────────────────────────────────────── */
  console.log("\nG. links to a setting");
  {
    const { ctx, p } = await open("/settings/#pref-haptics");
    const r = await p.evaluate(() => {
      const el = document.getElementById("pref-haptics");
      const row = el.closest(".settings__row");
      return {
        path: location.pathname, focus: document.activeElement.id, flash: !!window.__flashed && window.__flashed.row === row,
        top: row.getBoundingClientRect().top, header: document.querySelector(".site-header").getBoundingClientRect().bottom, inView: row.getBoundingClientRect().bottom <= innerHeight,
      };
    });
    chk(r.path === "/settings/sound/" && r.focus === "pref-haptics", "an old link to a setting opens its group's page and puts focus on its control", JSON.stringify(r));
    chk(r.flash && r.top >= r.header && r.inView, "the setting is marked, in view and clear of the header", JSON.stringify(r));
    await p.evaluate(() => { location.hash = "#pref-readerZen"; });
    await p.waitForURL((u) => u.pathname === "/settings/reading/", { timeout: 8000 }).catch(() => {});
    chk(await readUntil(() => p.evaluate(() => document.activeElement.id + "/" + location.pathname), (x) => x === "pref-readerZen//settings/reading/") === "pref-readerZen//settings/reading/", "an address of a setting on another group's page, followed after the page has loaded, opens that page at it");
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/#pref-haptics", { viewport: PHONE, mobile: true });
    const r = await p.evaluate(() => ({ path: location.pathname, top: document.getElementById("pref-haptics").closest(".settings__row").getBoundingClientRect().top, header: document.querySelector(".site-header").getBoundingClientRect().bottom }));
    chk(r.path === "/settings/sound/" && r.top >= r.header, "on a phone the link opens the group's page, clear of the header", JSON.stringify(r));
    await ctx.close();
  }
  for (const [hash, pane, what] of [["#privacy", "profile-and-data", "Privacy, in Profile and data"], ["#text-and-cursor", "while-you-type", "Text and cursor, in While you type"], ["#modifiers", "typing-test", "Modifiers, in Typing test"]]) {
    const { ctx, p } = await open("/settings/" + hash);
    const r = await p.evaluate((h) => ({ path: location.pathname, inView: document.querySelector(h).getBoundingClientRect().top < innerHeight && document.querySelector(h).getBoundingClientRect().top >= 0 }), hash);
    chk(r.path === `/settings/${pane}/` && r.inView, `S1: an old link to a category that shares a group's page lands on it there (${what})`, JSON.stringify(r));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/#results-card");
    const r = await p.evaluate(() => ({ sub: document.getElementById("results-card-page").hasAttribute("data-current"), shown: document.getElementById("card-parts").getClientRects().length > 0, back: document.getElementById("settings-back").textContent.trim(), rest: document.getElementById("auto-advance").getClientRects().length }));
    chk(r.sub && r.shown && r.back === "After a run" && r.rest === 0, "a link into a sub-page (the results card's layout) opens it, with the way back to its group", JSON.stringify(r));
    await p.click("#settings-back");
    await p.waitForFunction(() => document.getElementById("auto-advance").getClientRects().length > 0, null, { timeout: 5000 }).catch(() => {});
    const b = await p.evaluate(() => ({ path: location.pathname, rest: document.getElementById("auto-advance").getClientRects().length > 0, back: document.getElementById("settings-back").textContent.trim() }));
    chk(b.path === "/settings/after-a-run/" && b.rest && b.back === "Settings", "its back row returns to the group's page, whose own back row then names Settings", JSON.stringify(b));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/#theme-builder");
    chk(await p.evaluate(() => document.getElementById("theme-builder-more").hasAttribute("data-current") && document.getElementById("theme-builder-save").getClientRects().length > 0), "a link to the theme builder opens Your own theme");
    await ctx.close();
  }
  {
    /* Ids that left the page with the hints: each address still leads somewhere. */
    const { ctx, p } = await open("/settings/#pref-haptics-hint");
    chk(await p.evaluate(() => document.activeElement.id) === "pref-haptics", "the address of a hint that has left the page leads to its setting");
    await p.goto(B + "/settings/#settings-sections-toggle", { waitUntil: "load" });
    await ready(p);
    chk(await p.evaluate(() => location.pathname === "/settings/" && document.getElementById("start-here").getClientRects().length > 0), "and the address of the old Sections button leads to the list of groups");
    await ctx.close();
  }

  /* ── H. with scripts off ────────────────────────────────────────── */
  console.log("\nH. with scripts off");
  {
    const ctx = await browser.newContext({ viewport: DESK, javaScriptEnabled: false, serviceWorkers: "block" });
    const p = await ctx.newPage();
    await p.goto(B + "/settings/look/", { waitUntil: "load" });
    const r = await p.evaluate(() => ({
      subs: [...document.querySelectorAll("[data-settings-sub]")].every((x) => x.getClientRects().length > 0),
      sections: [...document.querySelectorAll(".settings-section")].every((x) => x.getClientRects().length > 0),
    }));
    chk(r.subs && r.sections, "a group's page shows every category and every sub-page, one under another", JSON.stringify(r));
    await p.goto(B + "/settings/", { waitUntil: "load" });
    chk(await p.evaluate(() => document.querySelectorAll("#start-here a[href^='/settings/']").length >= 9), "and the list's rows are links to the groups' pages");
    await ctx.close();
  }

  /* ── I. keyboard ────────────────────────────────────────────────── */
  console.log("\nI. keyboard");
  {
    const { ctx, p } = await open();
    await p.evaluate(() => document.activeElement && document.activeElement.blur());
    await p.keyboard.press("/");
    await p.waitForTimeout(100);
    const r = await p.evaluate(() => ({ focus: document.activeElement.id, dialog: !!document.querySelector("dialog[open]"), hint: !document.getElementById("settings-search-key").hidden, keys: document.getElementById("settings-search").getAttribute("aria-keyshortcuts") }));
    chk(r.focus === "settings-search" && !r.dialog, "\"/\" puts focus in Find a setting, not the site search", JSON.stringify(r));
    chk(r.hint && r.keys === "/", "the field shows the key and names it for assistive technology", JSON.stringify(r));
    await p.keyboard.press("Tab");
    chk(await p.evaluate(() => !!document.activeElement.closest("#start-here") && document.activeElement.hasAttribute("data-settings-group")), "Tab goes from the search into the list of groups");
    await Promise.all([p.waitForURL((u) => u.pathname !== "/settings/", { timeout: 8000 }).catch(() => {}), p.keyboard.press("Enter")]);
    chk(await p.evaluate(() => document.querySelectorAll("[data-settings-pane]").length) === 1, "and Enter on a row opens its group's page");
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/", { prefs: { singleKeyShortcutsOff: true } });
    await p.evaluate(() => document.activeElement && document.activeElement.blur());
    await p.keyboard.press("/");
    await p.waitForTimeout(100);
    const r = await p.evaluate(() => ({ focus: document.activeElement.id, hint: !document.getElementById("settings-search-key").hidden }));
    chk(r.focus !== "settings-search" && !r.hint, "with the one-key shortcuts off, \"/\" does nothing and the hint is gone", JSON.stringify(r));
    await ctx.close();
  }

  /* ── J. no layout shift ─────────────────────────────────────────── */
  console.log("\nJ. no layout shift as the page loads");
  for (const [label, viewport, mobile, prefs, settings, path] of [
    ["phone, new profile, the list", PHONE, true, null, null, "/settings/"],
    ["phone, new profile, Typing test", PHONE, true, null, null, "/settings/typing-test/"],
    ["desktop, new profile, While you type", DESK, false, null, null, "/settings/while-you-type/"],
    ["phone, changed settings, Look", PHONE, true, { themePreset: "nord", typingFont: "iosevka", difficulty: "expert" }, { caret: "block", showLiveWPM: true, layout: "dvorak" }, "/settings/look/"],
    ["desktop, changed settings, Typing test", DESK, false, { themePreset: "nord", typingFont: "iosevka", difficulty: "expert" }, { caret: "block", showLiveWPM: true, layout: "dvorak" }, "/settings/typing-test/"],
  ]) {
    const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block" });
    await ctx.addInitScript(() => {
      window.__cls = [];
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__cls.push({ v: e.value, nodes: (e.sources || []).map((s) => s.node && (s.node.id || s.node.className || s.node.nodeName)).join(",") }); })
        .observe({ type: "layout-shift", buffered: true });
    });
    const p = await ctx.newPage();
    if (prefs || settings) {
      await p.goto(B + "/privacy/", { waitUntil: "load" });
      await p.evaluate(async ([pr, se]) => {
        const m = await import("/assets/js/profiles.js");
        m.updateActive((q) => { Object.assign(q.preferences, pr); Object.assign(q.settings, se); return q; });
        localStorage.setItem("tt:theme", pr.themePreset);
      }, [prefs, settings]);
    }
    await p.goto(B + path, { waitUntil: "load" });
    await p.waitForTimeout(2500);
    const shifts = await p.evaluate(() => window.__cls);
    const total = shifts.reduce((a, s) => a + s.v, 0);
    chk(total < 0.001, `${label}: layout shift ${total.toFixed(4)}`, shifts.map((s) => `${s.v.toFixed(4)} ${s.nodes}`).join(" | "));
    await ctx.close();
  }

  /* ── K. narrow screens ──────────────────────────────────────────── */
  console.log("\nK. 320 px");
  for (const path of ["/settings/", "/settings/look/", "/settings/sound/", "/settings/after-a-run/", "/settings/profile-and-data/", "/settings/typing-test/", "/settings/look/#theme-picker", "/settings/look/#background-picker", "/settings/after-a-run/#results-card"]) {
    const { ctx, p } = await open(path, { viewport: { width: 320, height: 640 }, mobile: true });
    const r = await p.evaluate(() => {
      const wide = [...document.querySelectorAll("#main *")].filter((el) => { const b = el.getBoundingClientRect(); return b.width && (b.right > document.documentElement.clientWidth + 1 || b.left < -1) && !el.closest(".visually-hidden, .card-editor__stage, dialog") && getComputedStyle(el).position !== "fixed"; });
      return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, over: wide.slice(0, 4).map((el) => el.id || el.className || el.tagName) };
    });
    chk(r.sw <= r.cw && r.over.length === 0, `at 320 px nothing runs off the side (${path})`, JSON.stringify(r));
    await ctx.close();
  }

  /* ── L. reduced motion ──────────────────────────────────────────── */
  console.log("\nL. reduced motion");
  {
    const { ctx, p } = await open("/settings/sound/#pref-haptics", { reducedMotion: "reduce" });
    const r = await p.evaluate(() => { const row = document.getElementById("pref-haptics").closest(".settings__row"); return { flash: !!window.__flashed && window.__flashed.row === row, anim: (window.__flashed || {}).anim }; });
    chk(r.flash && r.anim === "none", "a linked setting is marked without movement", JSON.stringify(r));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/settings/#settings-preview", { reducedMotion: "reduce" });
    await p.click("#settings-preview-play");
    await p.waitForTimeout(50);
    const pos = await p.evaluate(() => [...document.querySelectorAll("#settings-preview-text .tt-char--correct, #settings-preview-text .tt-char--incorrect")].length);
    chk(pos === "the quick brown ".length, "Play shows the end at once, with no animation", String(pos));
    await ctx.close();
  }

  /* ── M. the preview ─────────────────────────────────────────────── */
  console.log("\nM. the preview");
  {
    /* The typo display is on Typing test's page; the preview, on While
       you type's, shows the profile's choice. */
    const { ctx, p } = await open("/settings/#settings-preview", { prefs: { indicateTypos: "replace" } });
    const set = (id, value) => p.$eval("#" + id, (el, v) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }, value);
    await set("set-caret", "underline");
    await set("pref-whitespaceMark", "bullet");
    await p.waitForTimeout(3200);
    const r = await p.evaluate(() => ({
      caret: document.querySelector("#settings-preview-text .tt-caret").className,
      wrong: (document.querySelector("#settings-preview-text .tt-char--incorrect") || {}).textContent,
      typos: document.getElementById("settings-preview-text").dataset.typos,
      ws: document.documentElement.getAttribute("data-whitespace"),
      font: getComputedStyle(document.getElementById("settings-preview-text")).fontFamily === getComputedStyle(document.documentElement).getPropertyValue("--font-typing").trim() || /JetBrains/.test(getComputedStyle(document.getElementById("settings-preview-text")).fontFamily),
    }));
    chk(/tt-caret--underline/.test(r.caret), "the preview's cursor follows Cursor style", r.caret);
    chk(r.typos === "replace" && r.wrong === "i", "a wrong key shows the way its setting says, though that setting is on another group's page", JSON.stringify(r));
    chk(r.ws === "bullet" && r.font, "the whitespace mark and the typing font follow too", JSON.stringify(r));
    chk(await p.evaluate(() => document.getElementById("settings-preview").getAttribute("aria-hidden")) === "true", "the preview is hidden from screen readers: the controls say it all");
    await ctx.close();
  }

  /* ── N. nothing stored ──────────────────────────────────────────── */
  console.log("\nN. a visit stores nothing");
  {
    const { ctx, p } = await open();
    await p.fill("#settings-search", "sound");
    await p.waitForTimeout(600);
    await p.keyboard.press("Escape");
    await Promise.all([p.waitForURL((u) => u.pathname === "/settings/look/"), p.click("#start-here [data-settings-group='look']")]);
    await p.waitForTimeout(400);
    await p.click("#settings-theme-open");
    await p.click("#settings-back");
    await p.waitForTimeout(300);
    const keys = await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("tt:")));
    chk(keys.length === 0, "searching, and moving through the list, a group's page and a picker, store nothing", keys.join(", "));
    await ctx.close();
  }

  /* ── O. the pickers ─────────────────────────────────────────────── */
  console.log("\nO. the pickers one level down");
  {
    const { ctx, p } = await open();
    await p.fill("#settings-search", "nord");
    await p.waitForFunction(() => /match/.test(document.getElementById("settings-search-status").textContent), null, { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(300);
    const found = await p.evaluate(() => [...document.querySelectorAll("#settings-results-list a")].map((a) => a.getAttribute("href")));
    chk(found.includes("/settings/look/#settings-theme-open"), "a search for a theme's name finds the Theme setting", JSON.stringify(found));
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ viewport: DESK, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`O link: ${String(e.message || e).slice(0, 160)}`));
    await p.goto(B + "/settings/#theme-grid", { waitUntil: "load" });
    await p.waitForURL((u) => u.pathname === "/settings/look/", { timeout: 8000 }).catch(() => {});
    await p.waitForSelector('#theme-grid .theme-card__pick[aria-pressed="true"]', { timeout: 10000 }).catch(() => {});
    const r = await p.evaluate(() => {
      const chosen = document.querySelector('#theme-grid .theme-card__pick[aria-pressed="true"]');
      return { open: document.getElementById("theme-picker").hasAttribute("data-current"), tab: !!chosen && chosen.tabIndex === 0, shown: !!chosen && chosen.getClientRects().length > 0 };
    });
    chk(r.open && r.shown && r.tab, "a link to the theme grid opens the picker, and the theme in use is its Tab stop", JSON.stringify(r));
    await p.focus("#theme-grid-search");
    await p.keyboard.press("Tab");
    chk(await p.evaluate(() => !!document.activeElement.closest(".theme-card") && document.activeElement.getAttribute("aria-pressed") === "true"), "Tab from its search reaches the card in use", await p.evaluate(() => document.activeElement.className));
    const seg = await p.evaluate(() => [...document.querySelectorAll("#theme-grid [data-theme-filter]")].every((b) => b.getBoundingClientRect().height >= 44));
    chk(seg, "its filters are the segmented control, 44 px tall");
    await ctx.close();
  }

  /* ── P. a slow connection ───────────────────────────────────────── */
  console.log("\nP. a slow connection");
  /* A page whose scripts matching `held` wait until go() is called. */
  const slow = async (held, prefs = null) => {
    const { ctx, p } = await open("/settings/", { prefs });
    let go;
    const gate = new Promise((r) => { go = r; });
    await p.route(held, async (r) => { await gate; await r.continue().catch(() => {}); });
    await p.goto(B + "/settings/", { waitUntil: "commit" });
    await p.waitForSelector("#settings-search", { timeout: 15000 });
    return { ctx, p, go };
  };
  const where = (p) => p.evaluate(() => ({ focus: document.activeElement.id, words: document.getElementById("settings-search").value, dialog: !!document.querySelector("dialog[open]") }));
  for (const [held, when, wait] of [
    [/\/assets\/js\/.*\.js/, "before any script has come", (p) => p.waitForLoadState("domcontentloaded").catch(() => {})],
    [/\/pages\/settings-boot\.js/, "with the site's scripts here and the page's own still to come", (p) => p.waitForFunction(() => window.openSearch && !window.openSearch.take, null, { timeout: 15000 })],
  ]) {
    const { ctx, p, go } = await slow(held);
    /* The first waits only for the page, whose scripts are held. */
    await Promise.race([wait(p), p.waitForTimeout(when.startsWith("before") ? 1500 : 15000)]);
    await p.keyboard.press("/");
    await p.keyboard.type("vibration on mistakes");
    const r = await where(p);
    chk(r.focus === "settings-search" && r.words === "vibration on mistakes" && !r.dialog, `${when}, "/" puts focus in Find a setting, and what is typed is kept`, JSON.stringify(r));
    await p.fill("#settings-search", "haptic");
    await p.keyboard.press("Enter");
    go();
    await p.waitForURL((u) => u.pathname !== "/settings/", { timeout: 20000 }).catch(() => {});
    await ready(p);
    const e = await p.evaluate(() => ({ path: location.pathname, hash: location.hash, focus: document.activeElement.id }));
    chk(e.path === "/settings/sound/" && e.hash === "#pref-haptics" && e.focus === "pref-haptics", "and Enter opens the first match once the settings have come", JSON.stringify(e));
    await ctx.close();
  }
  {
    const { ctx, p, go } = await slow(/\/assets\/js\/.*\.js/, { singleKeyShortcutsOff: true });
    await p.waitForTimeout(500);
    await p.keyboard.press("/");
    const r = await p.evaluate(() => ({ focus: document.activeElement.id, hint: !document.getElementById("settings-search-key").hidden }));
    chk(r.focus !== "settings-search" && !r.hint, "with the one-key shortcuts off \"/\" does nothing there, and the field shows no key", JSON.stringify(r));
    go();
    await ctx.close();
  }
  /* A link, with every script late: what it leads to is drawn, clear of
     the header, and has focus. */
  for (const [id, want, what, prefs] of [
    ["pref-haptics", "pref-haptics", "a setting"],
    ["pref-mod-backward", "pref-mod-backward", "a modifier in a closed group, which opens"],
    ["pref-modLetter", "pref-mod-noLetter", "a modifier's choice while the modifier is off: the modifier"],
    ["modifiers-listen", "", "a group of modifiers, which opens"],
    ["pref-background", "pref-background-open", "the picture: the row that says the choice"],
    ["pref-backgroundDim", "pref-background-open", "a picture's dimming with no picture: the Picture row", { background: "" }],
    ["pref-backgroundDim", "pref-backgroundDim", "a picture's dimming with the day's picture: the row itself"],
    ["pref-paceCaretWpm", "pref-paceCaret", "the pace cursor's own speed while another pace is chosen: the pace cursor"],
  ]) {
    const ctx = await browser.newContext({ viewport: DESK, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`P #${id}: ${String(e.message || e).slice(0, 160)}`));
    if (prefs) {
      await p.goto(B + "/privacy/");
      await p.evaluate(async (x) => { const m = await import("/assets/js/profiles.js"); m.updateActive((prof) => { prof.preferences = { ...prof.preferences, ...x }; return prof; }); }, prefs);
    }
    await p.route(/\/assets\/js\/.*\.js/, async (r) => { await new Promise((go) => setTimeout(go, 150)); await r.continue().catch(() => {}); });
    await p.goto(B + "/settings/#" + id, { waitUntil: "commit" });
    await p.waitForURL((u) => u.pathname !== "/settings/", { timeout: 15000 }).catch(() => {});
    await ready(p);
    await p.waitForFunction(() => document.activeElement !== document.body, null, { timeout: 8000 }).catch(() => {});
    await settle(p);
    const r = await p.evaluate(() => {
      const f = document.activeElement, b = f.getBoundingClientRect(), g = f.closest("[data-mods-group]");
      return { focus: f.id, controls: f.getAttribute("aria-controls") || "", open: !g || g.hasAttribute("data-open"), drawn: f.getClientRects().length > 0, clear: b.bottom > document.querySelector(".site-header").getBoundingClientRect().bottom && b.top < innerHeight };
    });
    chk((want ? r.focus === want : r.controls === "pref-mods-listen") && r.open && r.drawn && r.clear, `a link to ${what}`, JSON.stringify(r));
    await ctx.close();
  }

  chk(errors.length === 0, "no page raised an uncaught error", errors.slice(0, 3).join(" | "));
} catch (e) {
  chk(false, "the browser half ran to the end", String(e && e.message || e).split("\n")[0]);
} finally {
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
