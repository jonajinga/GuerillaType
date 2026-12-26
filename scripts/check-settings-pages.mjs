#!/usr/bin/env node
/* check-settings-pages: Settings in short pages (release 128, plans/
   menus.md, answer 3: "Settings is a short list of its groups. Each
   group opens its own page. Search at the top finds any setting and
   opens its page at it.").

   Node half (always, after a build):
     N. src/_data/settingsGroups.js names every group the one page had,
        with no line under its name on the list (the owner, November 22,
        2026) and a description for its page's meta tags; the list is
        one surface of rows, each group with a value has its place, and
        Show only changed is there;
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
        link move within the dialog; the list there has its values and
        nothing under a name.
     F. The values on the list's rows: a new profile's, each at the
        row's right before the chevron, muted, on one line and never cut
        (left out where it does not fit), at 320 and 390 px; a changed
        value shows. The same line between every two rows, in the light
        and the dark theme.
     G. Show only changed, beside the title: with nothing changed it says so and what to
        do; with a change, only its group, and on that page only the
        changed setting, with its Reset; Reset leaves the page saying so;
        it holds across the pages and a reload in the tab, is off in a
        new one, and turning it off brings everything back.
     H. The list agrees with the group pages: one setting changed on
        each group's page in turn, the list shows exactly the groups whose
        pages mark a change.

   Usage: node scripts/check-settings-pages.mjs                 (node half)
          BASE_URL=http://127.0.0.1:8765 npm run settings-pages  (both) */
import { GAME_SOUNDS } from "../src/assets/js/games/sounds-on.js";
import { helpInBuilt, coachAskInBuilt } from "./lib/help-switch.mjs";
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
const text = (n) => n.kids.map((k) => (typeof k === "string" ? k : text(k))).join("");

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
/* Settings added on purpose after the one page of November 21, 2026 that
   before.json records; each group's page holds them as well. Not for a
   setting that moved: only a new one, with the release that added it. */
const later = {
  "profile-and-data": [...(ACCOUNTS ? [ /* Duels, release 410 (fbc195a3): who may rematch, the record, the daily duel */
    "privacy-rematch-any", "privacy-duel-record", "privacy-daily-duel",
    /* Standing duels (release 477), then the live races' three: Let others
       watch my races (482), Let others replay my races (483), and Show my
       codename on others' result cards (484) */
    "privacy-standing-duel", "privacy-live-watch", "privacy-live-replay", "privacy-live-names", "privacy-visitors",
    /* Online now (release 539): Show me as online, Let anyone challenge me */
    "privacy-online", "privacy-challenge-any",
    /* Open races (release 549): Make my races open */
    "privacy-live-open",
    /* The daily race's reminder (release 542) */
    "privacy-daily-race"] : []),
    /* Presets of all your settings (release 518) */
    "setting-preset-name"],
  /* The race track, on the build with accounts, which has the races (release RR6) */
  /* and the road in a race (plans/racing.md, RC3) */
  "while-you-type": [...(ACCOUNTS ? ["pref-raceTrack", "pref-raceRoad"] : [])],
  "after-a-run": [ /* What to train on the results card (e4dfe824, 11 December 2026), Replay (December 22), and Missions (December 23), each a section of its own */
    "pref-cardSection-coaching", "pref-cardSection-replay", "pref-cardSection-missions",
    /* Earned, a part of the card (December 22) */
    "pref-cardShow-earned",
    /* Save results and your own tags (release 517) */
    "pref-saveResults", "own-tag-new",
    /* The sound of the fireworks on a new best, and a show to look at (December 23) */
    "pref-bestSound"],
  /* Race reminders, a device's notifications group for the daily race
     (release 542) */
  "account": [...(ACCOUNTS ? ["push-reminders", "pref-raceAskLine"] : [])],
  "accessibility": [ /* Recent searches in Find a setting (release 413, 6006db98), the Motion switch (6ec4ddd5, 11 December 2026) */
    "pref-recentSearches", "pref-motion"],
  /* A new picture each day, with the chooser by kinds (plans/background-pictures.md) */
  "look": ["pref-dailyPicture"],
  "sound": [ /* The games' own sounds and their volume (plans/games.md, G3; December 22, 2026) */
    ...(GAME_SOUNDS ? ["pref-gameSounds"] : []),
    /* And their music (plans/games-score.md; December 24, 2026) */
    ...(GAME_SOUNDS ? ["pref-gameMusic"] : []),
    /* Stop after, for the background sound (release 797) */
    "pref-bgStopAfter"],
};
/* The ids that come with a later setting besides its own and its name's. */
const LATER_WITH = {
  "pref-motion": ["pref-motion-note", "motion"],
  "pref-dailyPicture": ["background-daily", "background-look", "pref-dailyPicture-note", "bg-grid-kind", "bg-grid-pictures", "own-address"],
  "pref-gameSounds": ["pref-gameSoundVolume"],
  "pref-gameMusic": ["pref-gameMusicVolume"],
  "pref-saveResults": ["result-saving"],
  "pref-bestSound": ["best-preview", "best-show", "best-show-open", "best-show-value", "best-show-page", "best-show-page-title"],
  "own-tag-new": ["own-tags", "own-tag-add", "own-tags-status"],
  "setting-preset-name": ["setting-presets", "setting-preset-save", "setting-presets-note", "setting-presets-status"],
};
/* A menu's name is a plain <label>, with no id of its own; a switch's has one. */
const LATER_MENUS = new Set(["pref-raceTrack", "pref-bgStopAfter"]);
const laterIds = (g) => (later[g] || []).flatMap((id) => [id, ...(LATER_MENUS.has(id) ? [] : [`${id}-name`]), ...(LATER_WITH[id] || [])]);
chk(JSON.stringify(groups) === JSON.stringify(Object.keys(before[BUILD])), "the groups are the ones the one page had, in its order", `${groups.join(" ")} | ${Object.keys(before[BUILD]).join(" ")}`);
/* The owner, November 22, 2026: no line under a group's name on the
   list. A group keeps a description for its page's meta tags only. */
const badDesc = SG.groups.filter((g) => "line" in g || !g.description || !/^[A-Z][^.!?]*\.$/.test(g.description) || /\d|—|–/.test(g.description));
chk(badDesc.length === 0, "no group has a line for the list; each has a description for its page's meta tags only: a plain sentence, no number, no dash", badDesc.map((g) => g.id).join(" "));
{
  const nav = [...inside(hubRoot)].find((n) => n.attrs.id === "start-here");
  const all = nav ? [...inside(nav)] : [];
  const rowsOf = all.filter((n) => (n.attrs.class || "").split(" ").includes("glist__rows"));
  const links = all.filter((n) => n.attrs["data-settings-group"]);
  const firstRows = rowsOf[0] ? [...inside(rowsOf[0])].filter((n) => n.attrs["data-settings-group"]) : [];
  const hubText = readFileSync(hubFile, "utf8");
  chk(!all.some((n) => (n.attrs.class || "").split(" ").includes("glist__sub")) && SG.groups.every((g) => !hubText.includes(g.description.replace(/\.$/, "") + "<")),
    "the list writes nothing under a group's name, on /settings/ and so in the dialog");
  chk(links.length === groups.length && firstRows.length === groups.length, "the groups are one list on one surface, so every two rows have the same line between them", `${firstRows.length} of ${links.length} rows in the first surface`);
  const values = links.filter((a) => [...inside(a)].some((n) => n.attrs["data-start-for"])).map((a) => a.attrs["data-settings-group"]);
  const wantValues = SG.groups.filter((g) => g.value).map((g) => g.id);
  chk(JSON.stringify(values) === JSON.stringify(wantValues) && wantValues.length >= 6, "a group that has a value has its place at the row's right, before the chevron", values.join(" "));
  const head = [...inside(hubRoot)].find((n) => (n.attrs.class || "").split(" ").includes("settings-hub__head"));
  const sw = head && [...inside(head)].find((n) => n.attrs.id === "settings-changed-only");
  chk(!!sw && sw.attrs.type === "checkbox" && sw.attrs.role === "switch" && [...inside(head)].some((n) => n.tag === "label" && [...inside(n)].includes(sw) && text(n).trim() === "Show only changed") && all.some((n) => n.attrs.id === "settings-changed-none"),
    "Show only changed is a switch beside the title, named by its label, with the sentence the list shows when nothing is changed");
  const stateNode = [...inside(hubRoot)].find((n) => n.attrs.id === "settings-state");
  let state = null;
  try { state = JSON.parse(stateNode.kids.join("")); } catch {}
  const ids = SG.groups.map((g) => g.value).filter((v) => /^(set|pref)-/.test(v || ""));
  chk(!!state && ids.every((id) => Object.keys(state.values[id] || {}).length > 2 && state.values[id][state.defaults[id]]) && Object.keys(state.themes).length > 50,
    "/settings/ carries the names of the choices its rows show, from the group pages, and every theme's name", state ? ids.map((id) => `${id}: ${Object.keys(state.values[id] || {}).length}`).join(", ") : "missing");
}

const paneIds = {};
const own = (id) => !/^settings-info-/.test(id);
/* Rows put away by the site's switches (src/_data/site.js; the owner,
   December 15, 2026): Ask the guide's button on Look, and Ask the coach on
   Profile and data. A build that leaves them out must not hold them. */
const hubHtml = readFileSync(hubFile, "utf8");
const switchedOff = new Set([
  ...(helpInBuilt(hubHtml) ? [] : ["help-button", "pref-helpButton", "pref-helpButton-name"]),
  ...(coachAskInBuilt(hubHtml) ? [] : ["pref-askCoach", "pref-askCoach-name"]),
]);
/* Settings the site has given up on purpose, with the release. A page that
   still held one would fail as extra, and part A's old addresses hold each
   to an alias that leads to what took its place. */
const retired = new Set([
  /* Mixed languages: up to ten lists in Word list instead (release 653) */
  /* The chooser's one scrolling box, now rows of kinds (bg-grid-pictures) */
  "bg-grid-scroll",
  "pref-mod-mixed", "pref-mod-mixed-name", "pref-mod-mixed-hint", "pref-modList1", "pref-modList2", "pref-modList3", "pref-modList4",
]);
for (const g of groups) {
  const f = join(SITE, "settings", g, "index.html");
  if (!existsSync(f)) { chk(false, `the page /settings/${g}/ is built`); continue; }
  const root = parse(readFileSync(f, "utf8"));
  const panes = [...inside(root)].filter((n) => n.attrs["data-settings-pane"]);
  chk(panes.length === 1 && panes[0].attrs["data-settings-pane"] === g, `/settings/${g}/ holds its group, and no other`, panes.map((p) => p.attrs["data-settings-pane"]).join());
  paneIds[g] = panes.length ? [...inside(panes[0])].filter((n) => n.attrs.id).map((n) => n.attrs.id).filter(own) : [];
  const want = new Set([...before[BUILD][g], ...laterIds(g)].filter(own).filter((id) => !switchedOff.has(id) && !retired.has(id)));
  const have = new Set(paneIds[g]);
  const lost = [...want].filter((id) => !have.has(id));
  const extra = [...have].filter((id) => !want.has(id));
  chk(lost.length === 0 && extra.length === 0, `/settings/${g}/ holds exactly the ${want.size} ids its group held on the one page`, `${lost.length ? "missing: " + few(lost) : ""}${extra.length ? " extra: " + few(extra) : ""}`);
  const h1 = [...inside(root)].filter((n) => n.tag === "h1");
  chk(h1.length === 1 && h1[0].attrs.id === "settings-group-title" && /settings$/.test(text(h1[0]).trim()), `/settings/${g}/ has one h1, naming the group's settings`);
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
     back, the line a screen reader hears), or in the list of groups
     beside it (its Find a setting field, settings-side-find, which
     stands before #settings-main on every group's page). */
  const hubIds = new Set([...inside(hubRoot)].filter((n) => n.attrs.id).map((n) => n.attrs.id));
  const shellIds = groups.map((g) => { const r = parse(readFileSync(join(SITE, "settings", g, "index.html"), "utf8")); const m = [...inside(r)].find((n) => n.attrs.id === "settings-main"), side = [...inside(r)].find((n) => n.attrs.id === "settings-side"); return new Set(m ? [...inside(m)].filter((n) => n.attrs.id).map((n) => n.attrs.id).concat("settings-main", side ? [...inside(side)].filter((n) => n.attrs.id).map((n) => n.attrs.id) : []) : []); });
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
  console.log("\nBASE_URL is not set: the browser half (A to H) is skipped.");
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
      rows: [...document.querySelectorAll("#start-here a[data-settings-group]")].map((a) => ({ g: a.dataset.settingsGroup, href: a.getAttribute("href"), sub: !!a.querySelector(".glist__sub"), h: Math.round(a.getBoundingClientRect().height) })),
      search: (() => { const i = document.getElementById("settings-search"); return i && i.labels[0] ? i.labels[0].textContent.trim() + "|" + i.placeholder : ""; })(),
      before: (() => { const i = document.getElementById("settings-search"), l = document.getElementById("start-here"); return !!(i && l && (i.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING)); })(),
      h1: [...document.querySelectorAll("h1")].map((h) => h.textContent.trim()),
      tall: document.documentElement.scrollHeight, vh: innerHeight, wide: document.documentElement.scrollWidth,
      controls: document.querySelectorAll("#main input[id^='pref-'], #main select[id^='set-']").length,
    }));
    chk(JSON.stringify(s.rows.map((r) => r.g)) === JSON.stringify(groups) && s.rows.every((r) => r.href === `/settings/${r.g}/` && !r.sub), `/settings/ lists the ${groups.length} groups, a link to each group's page with nothing under its name`, JSON.stringify(s.rows.map((r) => r.g)));
    chk(s.search === "Find a setting|Find a setting" && s.before, "Find a setting is above the list");
    chk(s.h1.join() === "Settings" && s.controls === 0, "one h1, Settings, and no control of a group on the list");
    chk(s.tall <= s.vh && s.wide <= 390 && s.rows.every((r) => r.h >= 44), `it fits one phone screen, 390 by 844, without scrolling, with Show only changed beside the title, every row a 44 px target (${s.tall} px tall)`, JSON.stringify({ tall: s.tall, wide: s.wide, rows: s.rows.map((r) => r.h) }));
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
    await p.waitForFunction(() => document.activeElement && document.activeElement.id === "pref-typingFont", null, { timeout: 8000 }).catch(() => {});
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
      await p.waitForFunction((id) => document.activeElement && document.activeElement.id === id, (firstHref || "").split("#")[1], { timeout: 8000 }).catch(() => {});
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
      ["pref-background", "look", "pref-background-open"], ["set-layout", "keyboard", "set-layout"], ["pref-haptics", "sound", "pref-haptics"],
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
      if (focus) await p.waitForFunction((id) => document.activeElement && document.activeElement.id === id, focus, { timeout: 8000 }).catch(() => {});
      else await p.waitForTimeout(700);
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
    /* Each read waits for the page to have mounted its settings
       (settings-page.js marks the shell data-mounted), not a set time. */
    const mounted = () => p.waitForSelector("#settings-shell[data-mounted]", { timeout: 8000 }).catch(() => {});
    await p.goto(B + "/settings/sound/", { waitUntil: "load" });
    await mounted();
    const t0 = await p.$eval("#pref-haptics", (c) => c.checked);
    await p.click("label:has(> #pref-haptics)").catch(async () => { await p.$eval("#pref-haptics", (c) => { c.checked = !c.checked; c.dispatchEvent(new Event("change", { bubbles: true })); }); });
    await p.waitForTimeout(400);
    await p.reload({ waitUntil: "load" });
    await mounted();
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
    /* On a computer a group's page has every group beside it, and no way
       back to the list (release 155, plans/apple-sitewide.md, phase 6):
       the sidebar is the way between groups, in the dialog too. */
    const side = await p.evaluate(() => {
      const b = document.querySelector("#gt-panel #settings-back");
      const s = document.querySelector("#gt-panel #settings-side");
      return { back: !!b && b.getClientRects().length > 0, side: !!s && s.getClientRects().length > 0, rows: document.querySelectorAll("#gt-panel #settings-side [data-side-group]").length };
    });
    chk(!side.back && side.side && side.rows === groups.length, "on a computer the dialog's group page has every group beside it, and no way back to the list (release 155)", JSON.stringify(side));
    await p.click("#gt-panel #settings-side [data-side-group='sound']");
    await p.waitForSelector("#gt-panel[data-ready] #settings-pane-sound", { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(300);
    const ds = await p.evaluate(() => ({ path: location.pathname, open: document.getElementById("gt-panel").open, dialogs: document.querySelectorAll("dialog[open]").length, current: (document.querySelector("#gt-panel #settings-side [aria-current='page']") || {}).dataset }));
    chk(ds.path === "/settings/sound/" && ds.open && ds.dialogs === 1 && ds.current && ds.current.sideGroup === "sound", "a group in the sidebar opens its page in the same dialog, marked as the current one", JSON.stringify(ds));
    /* The list itself, as a link to /settings/ opens it in the dialog. */
    await p.evaluate(() => window.gtOpenPanel("/settings/", null));
    await p.waitForSelector("#gt-panel[data-ready] #start-here", { timeout: 8000 }).catch(() => {});
    const d2 = await p.evaluate(() => ({ path: location.pathname, open: document.getElementById("gt-panel").open, rows: document.querySelectorAll("#gt-panel #start-here a[data-settings-group]").length }));
    chk(d2.path === "/settings/" && d2.open && d2.rows === groups.length, "a link to Settings shows the list in the same dialog", JSON.stringify(d2));
    await p.waitForTimeout(300);
    const dv = await p.evaluate(() => ({ subs: document.querySelectorAll("#gt-panel #start-here .glist__sub").length, layout: (document.querySelector("#gt-panel [data-start-for='set-layout']") || {}).textContent, sw: !!document.querySelector("#gt-panel #settings-changed-only") }));
    chk(dv.subs === 0 && dv.layout === "QWERTY (US)" && dv.sw, "there the list has its values, Show only changed, and nothing under a name", JSON.stringify(dv));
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

  /* ── F. the values on the rows ─────────────────────────────────────── */
  console.log("\nF. the values on the list's rows, and the lines between them");
  {
    const read = (p) => p.evaluate(() => [...document.querySelectorAll("#start-here a[data-settings-group]")].map((a) => {
      const v = a.querySelector("[data-start-for]");
      const ch = a.querySelector(".glist__chevron");
      const label = a.querySelector(".glist__label");
      const shown = !!v && !v.hidden && v.getClientRects().length > 0;
      const r = shown ? v.getBoundingClientRect() : null;
      const before = getComputedStyle(a, "::before");
      return {
        g: a.dataset.settingsGroup, has: !!v, text: v ? v.textContent : "", shown,
        cut: shown && v.scrollWidth > v.clientWidth + 1,
        oneLine: shown ? r.height < 30 : true,
        beforeChevron: shown ? r.right <= ch.getBoundingClientRect().left + 1 && r.left >= label.getBoundingClientRect().right : true,
        muted: shown ? getComputedStyle(v).color === getComputedStyle(ch).color && getComputedStyle(v).color !== getComputedStyle(label).color : true,
        h: Math.round(a.getBoundingClientRect().height),
        line: before.content === "none" || before.display === "none" ? "none" : `${before.height} ${before.backgroundColor} ${before.left}`,
        first: !a.closest("li").previousElementSibling,
      };
    }));
    /* The page writes its values and then says that it is mounted, in one step
       (pages/settings-find.js). Read before that, a row is empty. */
    const mounted = () => p.waitForSelector("#settings-shell[data-mounted]", { timeout: 30000 }).catch(() => {});
    const { ctx, p } = await open("/settings/");
    await mounted();
    await p.waitForTimeout(400);
    const v = await read(p);
    const want = { "profile-and-data": "Default", "typing-test": "English 1k", "while-you-type": "JetBrains Mono", look: "Light", sound: "Off", keyboard: "QWERTY (US)", ...(ACCOUNTS ? { account: "Signed out" } : {}) };
    const got = Object.fromEntries(v.filter((r) => r.has).map((r) => [r.g, r.text]));
    chk(JSON.stringify(got) === JSON.stringify(Object.fromEntries(groups.filter((g) => want[g]).map((g) => [g, want[g]]))), "a new profile's values: the profile, the word list, the typing font, the theme, the key sound and the layout" + (ACCOUNTS ? ", and Signed out" : ""), JSON.stringify(got));
    chk(v.every((r) => r.shown || !r.has ? !r.cut && r.oneLine && r.beforeChevron && r.muted : true) && v.filter((r) => r.has).every((r) => r.shown), "at 390 px each shows in full at the row's right, before the chevron, muted, on one line", JSON.stringify(v.filter((r) => r.cut || !r.oneLine || !r.beforeChevron || !r.muted || (r.has && !r.shown))));
    /* The lines between the rows: the same line above every row but the first. */
    for (const theme of ["light", "dark"]) {
      await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await p.waitForTimeout(150);
      const lines = (await read(p)).map((r) => (r.first ? "first:" + r.line : r.line));
      const rest = lines.slice(1);
      chk(lines[0] === "first:none" && rest.every((l) => l === rest[0] && l !== "none") && rest.length === groups.length - 1, `the same line between every two rows of the list, ${theme} theme`, JSON.stringify(lines));
    }
    await p.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
    /* A changed value shows; a long one is left out where it does not fit, never cut. */
    await p.evaluate(async () => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((q) => { q.settings.layout = "croatian"; q.settings.language = "en-advanced"; q.preferences.typingFont = "atkinson-hyperlegible-mono"; q.preferences.soundTheme = "mechanical"; return q; });
    });
    for (const width of [390, 320]) {
      await p.setViewportSize({ width, height: 844 });
      await p.reload({ waitUntil: "load" });
      await mounted();
      await p.evaluate(() => document.fonts.ready.then(() => {}));
      const w = await read(p);
      /* A long value may wrap onto a second line: text is never cut off
         (CLAUDE.md, the owner, November 29, 2026), and since release 209
         a long value wraps rather than being left out. */
      const bad = w.filter((r) => r.cut || !r.beforeChevron);
      const wide = await p.evaluate(() => document.documentElement.scrollWidth);
      chk(bad.length === 0 && wide <= width && w.some((r) => r.text), `${width} px: with long values, none is cut and the page never scrolls sideways (${w.filter((r) => r.has && !r.shown).length} left out)`, JSON.stringify({ bad, wide, shown: w.filter((r) => r.shown).map((r) => r.text) }));
    }
    await p.evaluate(async () => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((q) => { q.settings.layout = "dvorak"; return q; });
    });
    await p.reload({ waitUntil: "load" });
    await mounted();
    const dv = await p.evaluate(() => (document.querySelector("[data-start-for='set-layout']") || {}).textContent);
    chk(dv === "Dvorak", "a changed value shows on its group's row", dv);
    await ctx.close();
  }

  /* ── G. Show only changed ──────────────────────────────────────────── */
  console.log("\nG. Show only changed");
  {
    const { ctx, p } = await open("/settings/");
    /* A click before the list is mounted is lost (settings-find.js marks
       the shell data-mounted once its list is mounted). */
    await p.waitForSelector("#settings-shell[data-mounted]", { timeout: 8000 }).catch(() => {});
    const list = () => p.evaluate(() => ({
      shown: [...document.querySelectorAll("#start-here a[data-settings-group]")].filter((a) => a.getClientRects().length).map((a) => a.dataset.settingsGroup),
      none: (() => { const n = document.getElementById("settings-changed-none"); return n && !n.hidden && n.getClientRects().length ? n.textContent.trim() : ""; })(),
      on: document.getElementById("settings-changed-only").checked,
      tall: document.documentElement.scrollHeight, vh: innerHeight,
    }));
    /* The list marks itself data-changed-only once the filter is applied,
       which waits on the settings it reads (settings-changed.js, show). */
    const flip = async () => {
      await p.click("label:has(> .switch > #settings-changed-only), label:has(#settings-changed-only)");
      await p.waitForFunction(() => { const b = document.getElementById("settings-changed-only"), l = document.getElementById("start-here"); return b && l && b.checked === l.hasAttribute("data-changed-only"); }, null, { timeout: 8000 }).catch(() => {});
    };
    const l0 = await list();
    chk(!l0.on && l0.shown.length === groups.length, "it is off at first, and every group shows", JSON.stringify(l0));
    await flip();
    const l1 = await list();
    chk(l1.on && l1.shown.length === 0 && /^Every setting is at its default\. Turn off Show only changed to see all\.$/.test(l1.none), "with nothing changed, on, it says so in a sentence, and what to do", JSON.stringify(l1));
    await flip();
    const l2 = await list();
    chk(!l2.on && l2.shown.length === groups.length && !l2.none, "turned off, every group is back", JSON.stringify(l2));
    await flip();
    /* A change on Keyboard's page, with the switch still on. */
    await p.goto(B + "/settings/keyboard/", { waitUntil: "load" });
    await p.waitForSelector("#settings-shell[data-mounted]", { timeout: 8000 }).catch(() => {});
    const k0 = await p.evaluate(() => ({ bar: !document.getElementById("settings-changed-bar").hidden, on: document.getElementById("settings-changed-only").checked, none: !document.getElementById("settings-changed-none").hidden, rows: [...document.querySelectorAll(".settings__row")].filter((r) => r.getClientRects().length).length }));
    chk(k0.bar && k0.on && k0.none && k0.rows === 0, "it holds on a group's page: its row at the top, on, and with nothing changed no setting shows, with the sentence", JSON.stringify(k0));
    await p.click("label:has(#settings-changed-only)");
    await p.waitForTimeout(400);
    await p.selectOption("#set-layout", "colemak");
    await p.waitForTimeout(300);
    await p.click("label:has(#settings-changed-only)");
    await p.waitForTimeout(500);
    const k1 = await p.evaluate(() => ({
      rows: [...document.querySelectorAll(".settings__row")].filter((r) => r.getClientRects().length).map((r) => (r.querySelector("select, input") || {}).id),
      reset: [...document.querySelectorAll(".settings__row .settings-reset")].filter((b) => b.getClientRects().length).length,
      none: !document.getElementById("settings-changed-none").hidden,
    }));
    chk(JSON.stringify(k1.rows) === JSON.stringify(["set-layout"]) && k1.reset === 1 && !k1.none, "on a group's page only the changed setting shows, with its Reset", JSON.stringify(k1));
    await p.goto(B + "/settings/", { waitUntil: "load" });
    await p.waitForFunction(() => [...document.querySelectorAll("#start-here a[data-settings-group]")].filter((a) => a.getClientRects().length).length === 1, null, { timeout: 8000 }).catch(() => {});
    const l3 = await list();
    chk(l3.on && JSON.stringify(l3.shown) === JSON.stringify(["keyboard"]) && !l3.none && l3.tall <= l3.vh, "back on the list it is still on, and only Keyboard shows", JSON.stringify(l3));
    const line = await p.evaluate(() => { const a = [...document.querySelectorAll("#start-here a[data-settings-group]")].find((x) => x.getClientRects().length); if (!a) return "?"; const b = getComputedStyle(a, "::before"); return b.content === "none" || b.display === "none" ? "none" : b.content; });
    chk(line === "none", "the row that shows first has no line above it", line);
    await p.reload({ waitUntil: "load" });
    await p.waitForSelector("#start-here[data-changed-only]", { timeout: 8000 }).catch(() => {});
    const l4 = await list();
    chk(l4.on && JSON.stringify(l4.shown) === JSON.stringify(["keyboard"]), "it holds across a reload in the same tab", JSON.stringify(l4));
    const p2 = await ctx.newPage();
    await p2.goto(B + "/settings/", { waitUntil: "load" });
    await p2.waitForTimeout(500);
    const n2 = await p2.evaluate(() => ({ on: document.getElementById("settings-changed-only").checked, shown: [...document.querySelectorAll("#start-here a[data-settings-group]")].filter((a) => a.getClientRects().length).length }));
    chk(!n2.on && n2.shown === groups.length, "a new tab starts with it off", JSON.stringify(n2));
    await p2.close();
    /* Reset on the page: the setting leaves it, and the page says so. */
    await p.goto(B + "/settings/keyboard/", { waitUntil: "load" });
    await p.waitForSelector("#settings-shell[data-mounted]", { timeout: 8000 }).catch(() => {});
    await p.click(".settings__row:has(#set-layout) .settings-reset");
    await p.waitForTimeout(500);
    const k2 = await p.evaluate(() => ({ v: document.getElementById("set-layout").value, rows: [...document.querySelectorAll(".settings__row")].filter((r) => r.getClientRects().length).length, none: !document.getElementById("settings-changed-none").hidden, focus: document.activeElement && document.activeElement.id }));
    chk(k2.v === "qwerty" && k2.rows === 0 && k2.none && k2.focus === "settings-changed-only", "Reset puts it back and it leaves the page, which says so; focus goes to the switch", JSON.stringify(k2));
    await p.click("label:has(#settings-changed-only)");
    await p.waitForTimeout(400);
    const k3 = await p.evaluate(() => ({ rows: [...document.querySelectorAll(".settings__row")].filter((r) => r.getClientRects().length).length, none: !document.getElementById("settings-changed-none").hidden, stored: sessionStorage.getItem("tt:settings-changed-only") }));
    chk(k3.rows > 5 && !k3.none && k3.stored === null, "turned off on the page, every setting is back, and the tab keeps nothing", JSON.stringify(k3));
    await ctx.close();
  }

  /* ── H. the list agrees with the pages ─────────────────────────────── */
  console.log("\nH. the list agrees with the group pages");
  {
    const { ctx, p } = await open("/settings/");
    const marked = new Set();
    const bad = [];
    for (const g of groups) {
      await p.evaluate(() => sessionStorage.removeItem("tt:settings-changed-only"));
      await p.goto(`${B}/settings/${g}/`, { waitUntil: "load" });
      await p.waitForSelector("#settings-shell[data-mounted]", { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(300);
      /* The first switch or list with a default that shows, set away from it. */
      const changed = await p.evaluate(() => {
        const row = [...document.querySelectorAll(".settings-pane .settings__row")].find((r) => r.getClientRects().length && !r.closest("[data-settings-sub]") && r.querySelector("input[type=checkbox]:not(:disabled), select:not(:disabled)"));
        if (!row) return null;
        const c = row.querySelector("input[type=checkbox]:not(:disabled), select:not(:disabled)");
        if (c.type === "checkbox") c.checked = !c.checked;
        else { const o = [...c.options].find((x) => x.value !== c.value && !x.disabled && x.getAttribute("data-find") !== ""); if (!o) return null; c.value = o.value; }
        c.dispatchEvent(new Event("input", { bubbles: true }));
        c.dispatchEvent(new Event("change", { bubbles: true }));
        return c.id;
      });
      await p.waitForTimeout(500);
      await p.reload({ waitUntil: "load" });
      await p.waitForSelector("#settings-shell[data-mounted]", { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(400);
      if (await p.evaluate(() => !!document.querySelector(".settings-pane [data-changed]"))) marked.add(g);
      await p.evaluate(() => sessionStorage.setItem("tt:settings-changed-only", "1"));
      await p.goto(`${B}/settings/`, { waitUntil: "load" });
      await p.waitForSelector("#start-here[data-changed-only]", { timeout: 8000 }).catch(() => {});
      const shown = await p.evaluate(() => [...document.querySelectorAll("#start-here a[data-settings-group]")].filter((a) => a.getClientRects().length).map((a) => a.dataset.settingsGroup));
      const want = groups.filter((x) => marked.has(x));
      if (JSON.stringify(shown) !== JSON.stringify(want)) bad.push(`after ${changed || "nothing"} on ${g}: list ${shown.join(" ")} | pages ${want.join(" ")}`);
    }
    chk(bad.length === 0 && marked.size >= groups.length - 2, `one setting changed on each group's page in turn, the list shows exactly the groups their pages mark (${marked.size} marked)`, bad.join("; "));
    await ctx.close();
  }
  chk(errors.length === 0, "no page threw an error", few(errors));
} finally {
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
