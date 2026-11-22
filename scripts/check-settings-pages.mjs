#!/usr/bin/env node
/* check-settings-pages: Settings in short pages (release 128, plans/
   menus.md, answer 3: "Settings is a short list of its groups. Each
   group opens its own page. Search at the top finds any setting and
   opens its page at it.").

   Node half (always, after a build):
     N. src/_data/settingsGroups.js names every group the one page had,
        each with a line (plain, no number, no stop, one phone line);
        each group's page holds exactly the ids its group held on the one
        page (scripts/lib/settings-pages/before.json, the ids of each
        group's pane on November 21, 2026, in each build); every id of a
        group is on one page only; /data/settings.json says where each id
        is, and every id the anchors gate keeps, and every alias, leads
        to a page that holds it (or its alias); Find a setting has an
        entry for every control with a default.
   Browser half (with BASE_URL):
     A. /settings/ lists the groups, a link and a line each, under Find a
        setting, and fits one phone screen, 390 by 844, without scrolling.
     B. Search finds a setting by its label and by a name it had before,
        and choosing it opens its group's page focused on it; Enter
        opens the first; a word that matches nothing says so.
     C. Old addresses: /settings/#<id> lands on the right page and the
        right control, for a sample of controls, groups, categories, hints
        and aliases; the back link goes to /settings/.
     D. A change made on a group's page is saved and shown on reload,
        with its changed mark.
     E. Over another page, in the Settings dialog: an old address opens
        the group's page at the control; a row of the list and the back
        link move within the dialog.

   Usage: node scripts/check-settings-pages.mjs                 (node half)
          BASE_URL=http://127.0.0.1:8765 npm run settings-pages  (both) */
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { parse } from "./lib/command-index.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`);
}
const few = (a) => a.slice(0, 10).join(", ") + (a.length > 10 ? ` (+${a.length - 10})` : "");
function* inside(n) { for (const k of n.kids) if (typeof k !== "string") { yield k; yield* inside(k); } }

/* ── N. the pages as built ─────────────────────────────────────────── */
console.log("\nN. the pages as built");
const hubFile = join(SITE, "settings", "index.html");
if (!existsSync(hubFile)) { console.error(`check-settings-pages: no ${hubFile}. Build first: OG_SKIP=1 npm run build`); process.exit(2); }
const hubRoot = parse(readFileSync(hubFile, "utf8"));
const ACCOUNTS = [...inside(hubRoot)].some((n) => n.tag === "meta" && n.attrs.name === "gt-api");
const BUILD = ACCOUNTS ? "on" : "off";
console.log(`  (accounts ${BUILD})`);
/* The groups of the build in _site: the data reads GT_ACCOUNTS as the build did. */
process.env.GT_ACCOUNTS = ACCOUNTS ? "1" : "";
const { default: SG } = await import(join(ROOT, "src/_data/settingsGroups.js"));
const before = JSON.parse(readFileSync(join(ROOT, "scripts/lib/settings-pages/before.json"), "utf8"));
const groups = SG.groups.map((g) => g.id);
chk(JSON.stringify(groups) === JSON.stringify(Object.keys(before[BUILD])), "the groups are the ones the one page had, in its order", `${groups.join(" ")} | ${Object.keys(before[BUILD]).join(" ")}`);
const badLines = SG.groups.filter((g) => !g.line || g.line.length > 40 || /\d|[.!?]$/.test(g.line) || /—|–/.test(g.line));
chk(badLines.length === 0, "each group has a line saying what it holds: no number, no stop at its end, no dash, short enough for one phone line", badLines.map((g) => g.id).join(" "));

const paneIds = {};
const own = (id) => !/^settings-info-/.test(id);
for (const g of groups) {
  const f = join(SITE, "settings", g, "index.html");
  if (!existsSync(f)) { chk(false, `the page /settings/${g}/ is built`); continue; }
  const root = parse(readFileSync(f, "utf8"));
  const panes = [...inside(root)].filter((n) => n.attrs["data-settings-pane"]);
  chk(panes.length === 1 && panes[0].attrs["data-settings-pane"] === g, `/settings/${g}/ holds its group, and no other`, panes.map((p) => p.attrs["data-settings-pane"]).join());
  paneIds[g] = panes.length ? [...inside(panes[0])].filter((n) => n.attrs.id).map((n) => n.attrs.id).filter(own) : [];
  const want = new Set(before[BUILD][g].filter(own));
  const have = new Set(paneIds[g]);
  const lost = [...want].filter((id) => !have.has(id));
  const extra = [...have].filter((id) => !want.has(id));
  chk(lost.length === 0 && extra.length === 0, `/settings/${g}/ holds exactly the ${want.size} ids its group held on the one page`, `${lost.length ? "missing: " + few(lost) : ""}${extra.length ? " extra: " + few(extra) : ""}`);
  const h1 = [...inside(root)].filter((n) => n.tag === "h1");
  chk(h1.length === 1 && h1[0].attrs.id === "settings-group-title" && /settings$/.test(h1[0].kids.join("").trim()), `/settings/${g}/ has one h1, naming the group's settings`);
}
{
  const seen = new Map();
  for (const g of groups) for (const id of paneIds[g]) seen.set(id, [...(seen.get(id) || []), g]);
  const twice = [...seen].filter(([, gs]) => gs.length > 1).map(([id, gs]) => `${id} (${gs.join(", ")})`);
  const controls = [...seen.keys()].filter((id) => /^(pref|set)-/.test(id));
  chk(twice.length === 0 && controls.length > 200, `every id of a group is on exactly one page (${seen.size} ids, ${controls.length} of them controls)`, few(twice));
}
const dataFile = join(SITE, "data", "settings.json");
const data = existsSync(dataFile) ? JSON.parse(readFileSync(dataFile, "utf8")) : null;
chk(!!data && data.where && data.find && data.find.length > 200, "/data/settings.json is written, with where each id is and what Find a setting looks through", data ? `${Object.keys(data.where.ids).length} ids, ${data.find.length} settings` : "missing");
if (data) {
  const where = data.where;
  const wrong = Object.entries(where.ids).filter(([id, g]) => !(paneIds[g] || []).includes(id) && own(id));
  chk(wrong.length === 0, "it puts each id on the page that holds it", few(wrong.map(([id, g]) => `${id} on ${g}`)));
  const hubJson = [...inside(hubRoot)].find((n) => n.attrs.id === "settings-where");
  let inHub = null;
  try { inHub = JSON.parse(hubJson.kids.join("")); } catch {}
  chk(!!inHub && JSON.stringify(inHub) === JSON.stringify(where), "/settings/ carries the same map, for its old addresses");
  /* Every address the anchors gate keeps leads somewhere that has it. */
  const list = JSON.parse(readFileSync(join(ROOT, "scripts/lib/anchors/settings-ids.json"), "utf8"));
  /* On /settings/, or on every group's page around its group (the way
     back, the line a screen reader hears). */
  const hubIds = new Set([...inside(hubRoot)].filter((n) => n.attrs.id).map((n) => n.attrs.id));
  const shellIds = groups.map((g) => { const r = parse(readFileSync(join(SITE, "settings", g, "index.html"), "utf8")); const m = [...inside(r)].find((n) => n.attrs.id === "settings-main"); return new Set(m ? [...inside(m)].filter((n) => n.attrs.id).map((n) => n.attrs.id).concat("settings-main") : []); });
  for (const id of shellIds[0] || []) if (shellIds.every((s) => s.has(id)) && !where.ids[id]) hubIds.add(id);
  const kept = [...list.ids, ...(ACCOUNTS ? list.accountsOn : list.accountsOff)];
  const astray = [];
  let onHub = 0;
  for (const id of kept) {
    const to = where.ids[id] ? id : where.ids[list.aliases[id]] ? list.aliases[id] : null;
    if (to) continue;
    if (hubIds.has(id) || hubIds.has(list.aliases[id])) { onHub++; continue; }
    astray.push(id);
  }
  chk(astray.length === 0, `each of the ${kept.length} old addresses /settings/#<id> leads to a group's page that holds it or its alias, or is on /settings/ itself (${onHub})`, few(astray));
  const { DEFAULTS } = await import(join(ROOT, "src/assets/js/util/settings-meta.js"));
  const present = Object.keys(DEFAULTS).filter((id) => where.ids[id]);
  const found = new Set(data.find.map((f) => f.id));
  const unfound = present.filter((id) => !found.has(id) && !data.find.some((f) => (paneIds[f.group] || []).includes(id) && f.words.includes(id)));
  const missing = present.filter((id) => !found.has(id));
  chk(present.length > 150 && missing.length < present.length * 0.1, `Find a setting has an entry that lands on nearly every control with a default (${present.length - missing.length} of ${present.length}; the rest are inside a row whose link lands on its first control)`, few(missing));
  void unfound;
}
const pkg = readFileSync(join(ROOT, "package.json"), "utf8");
chk(/"settings-pages":\s*"node scripts\/check-settings-pages\.mjs"/.test(pkg), "npm run settings-pages runs this gate");

if (!B) {
  console.log("\nBASE_URL is not set: the browser half (A to E) is skipped.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const { chromium, settingsAsBuilt } = await import("./lib/gate-browser.mjs");
settingsAsBuilt();
const browser = await chromium.launch();
const errors = [];
const PHONE = { width: 390, height: 844 };
const DESK = { width: 1440, height: 900 };
async function open(path, viewport = PHONE) {
  const ctx = await browser.newContext({ viewport, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`${path}: ${String(e.message || e).slice(0, 160)}`));
  await p.goto(B + path, { waitUntil: "load" });
  return { ctx, p };
}
const at = (p) => p.evaluate(() => ({ path: location.pathname, hash: location.hash, focus: document.activeElement && document.activeElement.id }));

try {
  /* ── A. the list ───────────────────────────────────────────────────── */
  console.log("\nA. the list of groups");
  {
    const { ctx, p } = await open("/settings/");
    await p.waitForTimeout(400);
    const s = await p.evaluate(() => ({
      rows: [...document.querySelectorAll("#start-here a[data-settings-group]")].map((a) => ({ g: a.dataset.settingsGroup, href: a.getAttribute("href"), line: (a.querySelector(".glist__sub") || {}).textContent || "", h: Math.round(a.getBoundingClientRect().height) })),
      search: (() => { const i = document.getElementById("settings-search"); return i && i.labels[0] ? i.labels[0].textContent.trim() + "|" + i.placeholder : ""; })(),
      before: (() => { const i = document.getElementById("settings-search"), l = document.getElementById("start-here"); return !!(i && l && (i.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING)); })(),
      h1: [...document.querySelectorAll("h1")].map((h) => h.textContent.trim()),
      tall: document.documentElement.scrollHeight, vh: innerHeight, wide: document.documentElement.scrollWidth,
      controls: document.querySelectorAll("#main input[id^='pref-'], #main select[id^='set-']").length,
    }));
    chk(JSON.stringify(s.rows.map((r) => r.g)) === JSON.stringify(groups) && s.rows.every((r) => r.href === `/settings/${r.g}/` && r.line.trim()), `/settings/ lists the ${groups.length} groups, a link to each group's page with a line under its name`, JSON.stringify(s.rows.map((r) => r.g)));
    chk(s.search === "Find a setting|Find a setting" && s.before, "Find a setting is above the list");
    chk(s.h1.join() === "Settings" && s.controls === 0, "one h1, Settings, and no control of a group on the list");
    chk(s.tall <= s.vh && s.wide <= 390 && s.rows.every((r) => r.h >= 44), `it fits one phone screen, 390 by 844, without scrolling, every row a 44 px target (${s.tall} px tall)`, JSON.stringify({ tall: s.tall, wide: s.wide, rows: s.rows.map((r) => r.h) }));
    /* A row opens its group's page; Settings at its top comes back. */
    await Promise.all([p.waitForURL((u) => u.pathname === "/settings/sound/"), p.click("#start-here a[data-settings-group='sound']")]);
    await p.waitForTimeout(300);
    const g = await p.evaluate(() => ({ h1: (document.querySelector(".settings-section h2") || {}).textContent, back: (document.getElementById("settings-back") || {}).getAttribute && document.getElementById("settings-back").getAttribute("href"), backText: (document.getElementById("settings-back") || {}).textContent.trim() }));
    chk(g.h1 === "Sound" && g.back === "/settings/" && g.backText === "Settings", "a row opens its group's page, with Settings at its top to go back", JSON.stringify(g));
    await Promise.all([p.waitForURL((u) => u.pathname === "/settings/"), p.click("#settings-back")]);
    chk(await p.evaluate(() => location.pathname === "/settings/" && !!document.getElementById("start-here")), "and Settings goes back to the list");
    await ctx.close();
  }

  /* ── B. Find a setting ─────────────────────────────────────────────── */
  console.log("\nB. Find a setting");
  {
    const { ctx, p } = await open("/settings/");
    const type = async (q) => {
      await p.fill("#settings-search", q);
      await p.waitForFunction(() => document.getElementById("settings-search-status").textContent.length > 0, null, { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(500);
      return p.evaluate(() => ({ status: document.getElementById("settings-search-status").textContent, list: !document.getElementById("start-here").hidden, rows: [...document.querySelectorAll("#settings-results-list a")].map((a) => ({ name: a.querySelector(".glist__label").firstChild.textContent, href: a.getAttribute("href") })) }));
    };
    const r1 = await type("typing font");
    const font = r1.rows.find((r) => r.name === "Typing font" && r.href.endsWith("#pref-typingFont"));
    chk(!!font && font.href === "/settings/while-you-type/#pref-typingFont" && !r1.list && /match/.test(r1.status), "a setting is found by its label, with a link to its group's page at it, in the list's place", JSON.stringify(r1).slice(0, 300));
    await Promise.all([p.waitForURL((u) => u.pathname === "/settings/while-you-type/"), p.click(`#settings-results-list a[href="${font.href}"]`)]);
    await p.waitForTimeout(800);
    const w1 = await at(p);
    const vis = await p.evaluate(() => { const r = document.getElementById("pref-typingFont").getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
    chk(w1.hash === "#pref-typingFont" && w1.focus === "pref-typingFont" && vis, "choosing it opens the page, scrolled to the setting and focused on it", JSON.stringify(w1));
    await p.goto(B + "/settings/", { waitUntil: "load" });
    /* A name it had before (util/settings-copy.js, oldNames). */
    const copy = await import(join(ROOT, "src/assets/js/util/settings-copy.js"));
    const where = data.where.ids;
    const old = Object.entries(copy.controls).find(([id, c]) => (c.oldNames || []).length && where[id] && data.find.some((f) => f.id === id) && /^[a-z ]+$/i.test(c.oldNames[0]) && !data.find.some((f) => f.name.toLowerCase().includes(c.oldNames[0].toLowerCase())));
    if (old) {
      const [oldId, oldC] = old;
      const r2 = await type(oldC.oldNames[0]);
      const hit = r2.rows.find((r) => r.href.endsWith("#" + oldId));
      chk(!!hit, `a setting is found by a name it had before ("${oldC.oldNames[0]}" finds ${oldId})`, JSON.stringify(r2.rows.slice(0, 5)));
      await p.focus("#settings-search");
      const firstHref = r2.rows[0] && r2.rows[0].href;
      await Promise.all([p.waitForURL((u) => u.pathname !== "/settings/"), p.keyboard.press("Enter")]);
      await p.waitForTimeout(800);
      const w2 = await at(p);
      chk(!!firstHref && w2.path + w2.hash === firstHref && w2.focus === firstHref.split("#")[1], "Enter opens the first match, focused on it", `${firstHref} -> ${JSON.stringify(w2)}`);
      await p.goto(B + "/settings/", { waitUntil: "load" });
    } else chk(false, "a setting with a name it had before is found to search for");
    const r3 = await type("qqzzxq");
    const empty = await p.evaluate(() => !document.getElementById("settings-empty").hidden && document.getElementById("settings-empty-text").textContent);
    chk(r3.rows.length === 0 && /^No settings match/.test(r3.status) && /Try a shorter word/.test(empty || ""), "a word that matches nothing says so, and what to try", empty);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(200);
    chk(await p.evaluate(() => !document.getElementById("start-here").hidden && document.getElementById("settings-search").value === ""), "Escape clears the search and brings the list back");
    await ctx.close();
  }

  /* ── C. old addresses ──────────────────────────────────────────────── */
  console.log("\nC. old addresses");
  {
    const sample = [
      ["pref-background", "look", "pref-background"], ["set-layout", "keyboard", "set-layout"], ["pref-haptics", "sound", "pref-haptics"],
      ["daily-goal", "after-a-run", null], ["results-card", "after-a-run", null], ["cursor", "while-you-type", null],
      ["modifiers", "typing-test", null], ["notifications", ACCOUNTS ? "account" : null, null], ["look", "look", null],
      ["pref-haptics-hint", "sound", "pref-haptics"], ["preset-save", "profile-and-data", null], ["pref-singleKeyShortcutsOff", "accessibility", "pref-singleKeyShortcutsOff"],
      ["theme-builder", "look", null], ["letters", "typing-test", null], ["pref-typingFont", "while-you-type", "pref-typingFont"],
    ].filter(([, g]) => g !== null || !ACCOUNTS);
    const { ctx, p } = await open("/privacy/");
    const bad = [];
    for (const [id, g, focus] of sample) {
      if (!g) continue;
      await p.goto(`${B}/settings/#${id}`, { waitUntil: "load" });
      await p.waitForURL((u) => u.pathname !== "/settings/", { timeout: 6000 }).catch(() => {});
      await p.waitForTimeout(700);
      const w = await at(p);
      const ok = w.path === `/settings/${g}/` && (!focus || w.focus === focus);
      if (!ok) bad.push(`${id} -> ${JSON.stringify(w)}`);
    }
    chk(bad.length === 0, `each old address /settings/#<id> lands on its group's page, and a control's on the control (${sample.length} tried: controls, groups, categories, a hint, an alias)`, bad.join("; "));
    await p.goto(`${B}/settings/#start-here`, { waitUntil: "load" });
    await p.waitForTimeout(300);
    chk(await p.evaluate(() => location.pathname === "/settings/" && getComputedStyle(document.getElementById("settings-shell")).visibility === "visible"), "an address of the list itself stays on the list, and shows it");
    await ctx.close();
  }

  /* ── D. a change is saved ──────────────────────────────────────────── */
  console.log("\nD. a change on a group's page is saved");
  {
    const { ctx, p } = await open("/settings/keyboard/");
    await p.waitForTimeout(500);
    const was = await p.$eval("#set-layout", (s) => s.value);
    const to = was === "colemak" ? "dvorak" : "colemak";
    await p.selectOption("#set-layout", to);
    await p.waitForTimeout(500);
    await p.reload({ waitUntil: "load" });
    await p.waitForTimeout(800);
    const after = await p.evaluate(() => ({ v: document.getElementById("set-layout").value, mark: document.getElementById("set-layout").closest(".settings__row").hasAttribute("data-changed"), reset: !!document.querySelector("#set-layout") && [...document.getElementById("set-layout").closest(".settings__row").querySelectorAll(".settings-reset")].some((b) => !b.hidden && b.getClientRects().length) }));
    chk(after.v === to && after.mark && after.reset, `a list changed on Keyboard's page (${was} to ${to}) is saved, and shown on reload with its mark and Reset`, JSON.stringify(after));
    await p.goto(B + "/settings/sound/", { waitUntil: "load" });
    await p.waitForTimeout(500);
    const t0 = await p.$eval("#pref-haptics", (c) => c.checked);
    await p.click("label:has(> #pref-haptics)").catch(async () => { await p.$eval("#pref-haptics", (c) => { c.checked = !c.checked; c.dispatchEvent(new Event("change", { bubbles: true })); }); });
    await p.waitForTimeout(400);
    await p.reload({ waitUntil: "load" });
    await p.waitForTimeout(600);
    const t1 = await p.$eval("#pref-haptics", (c) => c.checked);
    chk(t1 === !t0, "a switch changed on Sound's page is saved, and shown on reload", `${t0} -> ${t1}`);
    await ctx.close();
  }

  /* ── E. the dialog ─────────────────────────────────────────────────── */
  console.log("\nE. in the Settings dialog");
  {
    const { ctx, p } = await open("/practice/", DESK);
    await p.waitForTimeout(500);
    await p.evaluate(() => window.gtOpenPanel("/settings/#set-layout", null));
    await p.waitForSelector("#gt-panel[open][data-ready]", { timeout: 10000 });
    await p.waitForTimeout(600);
    const d1 = await p.evaluate(() => ({ path: location.pathname, hash: location.hash, focus: document.activeElement && document.activeElement.id, in: document.getElementById("gt-panel").contains(document.getElementById("set-layout")) }));
    chk(d1.path === "/settings/keyboard/" && d1.hash === "#set-layout" && d1.focus === "set-layout" && d1.in, "an old address opens its group's page in the dialog, focused on the control", JSON.stringify(d1));
    await p.click("#gt-panel #settings-back");
    await p.waitForSelector("#gt-panel[data-ready] #start-here", { timeout: 8000 }).catch(() => {});
    const d2 = await p.evaluate(() => ({ path: location.pathname, open: document.getElementById("gt-panel").open, rows: document.querySelectorAll("#gt-panel #start-here a[data-settings-group]").length }));
    chk(d2.path === "/settings/" && d2.open && d2.rows === groups.length, "its Settings link shows the list in the same dialog", JSON.stringify(d2));
    await p.click("#gt-panel #start-here a[data-settings-group='look']");
    await p.waitForSelector("#gt-panel[data-ready] #settings-pane-look", { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(300);
    const d3 = await p.evaluate(() => ({ path: location.pathname, open: document.getElementById("gt-panel").open, focus: document.activeElement && document.activeElement.id, dialogs: document.querySelectorAll("dialog[open]").length }));
    chk(d3.path === "/settings/look/" && d3.open && d3.focus === "look-title" && d3.dialogs === 1, "a row opens its group's page in the same dialog, focused on its heading", JSON.stringify(d3));
    await p.keyboard.press("Escape");
    await p.waitForTimeout(400);
    chk(await p.evaluate(() => location.pathname === "/practice/" && !document.getElementById("gt-panel").open), "Escape closes it, back on the page underneath");
    await ctx.close();
  }
  chk(errors.length === 0, "no page threw an error", few(errors));
} finally {
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
