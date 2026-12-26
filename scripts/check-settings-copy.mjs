#!/usr/bin/env node
/* check-settings-copy: one source for the words of every setting
   (plans/quiet.md, decision 3 and S9; phase 2).

   A setting's name, its explanation and its choices are written once,
   in src/assets/js/util/settings-copy.js, and every place that shows
   them reads that file: the Settings page (through
   src/_data/settingsCopy.js), Test rules, the header's
   panels. This gate keeps it the only source.

     A. the data: every control with a default (util/settings-meta.js,
        DEFAULTS) has an entry, a modifier's switch in the modifiers'
        own list (engine/modifiers.js); no name is empty; each entry is
        whole; the ten groups of decision S1 and the seven renames of S9
        are recorded and name what is there.
     B. the guide: every `guide` anchor is a heading of the guide's
        source.
     C. the built Settings page: every entry is on it (those marked
        accountsOnly in a build with accounts, and only there), under
        the name and the choices the data gives, and the page has no
        setting the data lacks.
     D. the Settings parts: no label, hint or choice of a control with an
        entry is written by hand, and no part repeats an entry's name in
        words of its own.
     E. the other readers still read the data.

   Usage: node scripts/check-settings-copy.mjs      after a build; Node only
          SITE=<folder> node scripts/check-settings-copy.mjs    another build */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { pageSource, pageFiles } from "./lib/page-source.mjs";
import { settingsIndex, parse } from "./lib/command-index.mjs";
import { helpInBuilt, coachAskInBuilt, frontInBuilt } from "./lib/help-switch.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 600) : ""}`);
}
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const few = (a) => a.slice(0, 10).join(", ") + (a.length > 10 ? ` (+${a.length - 10})` : "");

const COPY = await import(join(ROOT, "src/assets/js/util/settings-copy.js"));
const { categories, groups, controls, renames } = COPY;
const ids = Object.keys(controls);

/* ── A. the data ────────────────────────────────────────────────────── */
console.log("\nA. the data");
{
  const { DEFAULTS } = await import(join(ROOT, "src/assets/js/util/settings-meta.js"));
  const { MODIFIER_IDS } = await import(join(ROOT, "src/assets/js/engine/modifiers.js"));
  const mods = new Set(MODIFIER_IDS);
  /* A modifier's switch (pref-mod-<id>) takes its name and hint from the
     modifiers' own list, the single source for those. */
  const missing = Object.keys(DEFAULTS).filter((id) => (id.startsWith("pref-mod-") ? !mods.has(id.slice(9)) : !controls[id]));
  chk(Object.keys(DEFAULTS).length >= 150 && missing.length === 0, `every control with a default has an entry (${Object.keys(DEFAULTS).length} defaults, ${ids.length} entries)`, few(missing));
  const twice = ids.filter((id) => id.startsWith("pref-mod-"));
  chk(twice.length === 0, "no modifier's switch is named here as well as in engine/modifiers.js", few(twice));

  const text = (s) => typeof s === "string" && s.trim() !== "" && s === s.trim();
  const noName = ids.filter((id) => !text(controls[id].label));
  chk(noName.length === 0, "no label is empty", few(noName));
  const broken = [];
  for (const [id, c] of Object.entries(controls)) {
    if (!groups[c.group] || groups[c.group].category !== c.category) broken.push(`${id}: its group`);
    if (!(c.hint === null || text(c.hint))) broken.push(`${id}: hint`);
    if (c.hintAccounts !== undefined && !text(c.hintAccounts)) broken.push(`${id}: hintAccounts`);
    if (c.hintNoUmami !== undefined && !text(c.hintNoUmami)) broken.push(`${id}: hintNoUmami`);
    if (!(c.guide === null || text(c.guide))) broken.push(`${id}: guide`);
    if (!Array.isArray(c.oldNames) || c.oldNames.some((n) => !text(n))) broken.push(`${id}: oldNames`);
    for (const k of ["shortLabel", "startLabel", "headerLabel", "spoken"]) if (c[k] !== undefined && !(typeof c[k] === "string" && c[k].trim())) broken.push(`${id}: ${k}`);
    if (c.choices !== undefined) {
      if (!Array.isArray(c.choices) || !c.choices.length) broken.push(`${id}: choices`);
      else {
        if (c.choices.some((o) => typeof o.value !== "string" || !text(o.label) || (o.short !== undefined && !text(o.short)))) broken.push(`${id}: a choice`);
        if (new Set(c.choices.map((o) => o.value)).size !== c.choices.length) broken.push(`${id}: a choice twice`);
      }
    }
  }
  chk(broken.length === 0, "every entry is whole: its group, hint, guide, old names and choices", few(broken));
  const badGroups = Object.entries(groups).filter(([, g]) => !(g.title === null || text(g.title)) || g.footnote === undefined || !categories.some((c) => c.id === g.category)).map(([id]) => id);
  chk(Object.keys(groups).length >= 40 && badGroups.length === 0, `every group has its title, footnote and category (${Object.keys(groups).length})`, few(badGroups));
  /* Release 222: a note leaves its rows for the page's i box, unless
     `beside` says why it stays: a warning, a sub-page, or "tip" (an
     information button in the group's heading, December 9, 2026). */
  const badBeside = Object.entries(groups).filter(([, g]) => g.beside !== undefined && (!["warning", "one level down", "tip"].includes(g.beside) || !(g.footnote || g.footnoteAccounts))).map(([id]) => id);
  chk(badBeside.length === 0, "every note kept beside its rows says why, and has a note to keep", few(badBeside));
  const seen = new Set();
  const dup = [];
  for (const c of categories) for (const g of c.groups) { if (seen.has(g.id)) dup.push(g.id); seen.add(g.id); }
  chk(dup.length === 0, "no group is listed twice", few(dup));

  /* Decision S1: ten groups, each a category that keeps its own name. */
  const ten = new Set(categories.map((c) => c.newGroup).filter(Boolean));
  const stray = categories.filter((c) => c.newGroup && !categories.some((k) => k.id === c.newGroup && k.newGroup === k.id)).map((c) => c.id);
  chk(categories.every((c) => text(c.title) && "newGroup" in c) && ten.size === 10 && stray.length === 0, `every category has a title and its place among the ten groups of S1 (${categories.length} categories, ${ten.size} groups)`, few(stray));

  /* Decision S9: seven renames. Until phase 4 makes one, the control
     still has its old name; once made, the old name is in oldNames. */
  const bad = [];
  for (const r of renames) {
    if (!text(r.to) || r.ids.length !== r.from.length) { bad.push(String(r.to)); continue; }
    r.ids.forEach((id, i) => {
      const c = controls[id];
      if (!c) return; // two become one: the other id may go
      if (!(c.label === r.from[i] || (c.label === r.to && c.oldNames.includes(r.from[i])))) bad.push(`${id}: "${c.label}" is neither "${r.from[i]}" nor "${r.to}" with the old name kept`);
    });
    if (!r.ids.some((id) => controls[id])) bad.push(`${r.to}: none of its controls is left`);
  }
  chk(renames.length === 7 && bad.length === 0, "the seven renames of S9 are recorded, each for a control that is here", few(bad));
}

/* ── B. the guide ───────────────────────────────────────────────────── */
console.log("\nB. the guide");
{
  /* auto-toc.js, slugify(): the id a heading gets from its words
     (scripts/check-anchors.mjs holds the two together). */
  const slugify = (s) => String(s || "").toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");
  const guide = pageSource("src/guide.md", read);
  const heads = new Set();
  /* A heading may follow a tag on its line ({% if %}## Accounts ...). */
  for (const m of guide.matchAll(/^(?:\{%[^%]*%\})*(?:#{2,3} +(.+)|<h[23] id="([^"]+)">.*)$/gm)) heads.add(m[2] || slugify(m[1]));
  const want = [...new Set(ids.map((id) => controls[id].guide).filter(Boolean))];
  const gone = want.filter((a) => !heads.has(a));
  chk(heads.size > 80 && want.length > 0 && gone.length === 0, `every guide anchor is a heading of the guide (${want.length} anchors, ${heads.size} headings)`, few(gone));
}

/* ── C. the built Settings pages ────────────────────────────────────── */
console.log("\nC. the built Settings pages");
/* Since release 128 each group of Settings is a page of its own,
   /settings/<group>/, beside the list at /settings/: they are read as
   one. */
const built = join(SITE, "settings", "index.html");
if (!existsSync(built)) {
  console.log(`  SKIP  no ${built}: build first (npm run build)`);
} else {
  const groupPages = readdirSync(join(SITE, "settings"), { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(SITE, "settings", d.name, "index.html")))
    .map((d) => readFileSync(join(SITE, "settings", d.name, "index.html"), "utf8"));
  chk(groupPages.length >= 9, `the group pages are read (${groupPages.length})`);
  const here = new Set();
  for (const html of [readFileSync(built, "utf8"), ...groupPages]) {
    (function walk(n) { for (const k of n.kids) if (typeof k !== "string") { if (k.attrs.id) here.add(k.attrs.id); walk(k); } })(parse(html));
  }
  const accounts = here.has("account");
  console.log(`  (a build with accounts ${accounts ? "on" : "off"})`);
  /* An entry marked `help` (Ask the guide's switch) is on the page only
     while the guide is shown (src/_data/site.js, help), which the page
     says with <meta name="gt-help">. */
  const helpShown = helpInBuilt(readFileSync(built, "utf8"));
  /* And one marked `coachAsk` only while Ask the coach is asked for (site.coach.ask; <meta name="gt-coach-ask">). */
  const coachShown = coachAskInBuilt(readFileSync(built, "utf8"));
  /* And one marked `front` only with the Front page setting on (src/_data/frontPage.js; <meta name="gt-front">). */
  const frontShown = frontInBuilt(readFileSync(built, "utf8"));
  /* Count my visits is on the page only when the build counts something:
     Umami (its tracker is on the page) or, with accounts, the site totals. */
  const counts = accounts || /id="?gt-umami/.test(readFileSync(built, "utf8"));
  const due = ids.filter((id) => (counts || id !== "pref-countVisits") && (accounts || !controls[id].accountsOnly) && (helpShown || !controls[id].help) && (coachShown || !controls[id].coachAsk) && (frontShown || !controls[id].front));
  const hiddenHelp = ids.filter((id) => ((!helpShown && controls[id].help) || (!coachShown && controls[id].coachAsk) || (!frontShown && controls[id].front)) && here.has(id));
  chk(hiddenHelp.length === 0, "an entry marked help, coachAsk, or front is not on the page while its feature is put away", few(hiddenHelp));
  const gone = due.filter((id) => !here.has(id));
  chk(gone.length === 0, `every entry's control is on the page (${due.length})`, few(gone));
  const early = accounts ? [] : ids.filter((id) => controls[id].accountsOnly && here.has(id));
  chk(early.length === 0, "an entry marked accountsOnly is on the page only with accounts on", few(early));
  const cats = categories.filter((c) => (accounts || !c.accountsOnly) && (helpShown || !c.help));
  const lost = [...cats.map((c) => c.id), ...cats.flatMap((c) => c.groups.filter((g) => (accounts || !g.accountsOnly) && (helpShown || !g.help) && (frontShown || !g.front)).map((g) => g.id))].filter((id) => !here.has(id));
  chk(lost.length === 0, "every category and group is on the page", few(lost));

  /* The page as the command line reads it: each setting's name and
     choices are the data's. */
  const index = { sections: [], groups: [], rows: [] };
  for (const html of groupPages) { const one = settingsIndex(html); for (const k of Object.keys(index)) index[k].push(...one[k]); }
  const rows = index.rows.filter((r) => !r.mod);
  const unknown = rows.filter((r) => !controls[r.id]).map((r) => r.id);
  chk(rows.length >= 150 && unknown.length === 0, `the page has no setting the data lacks (${rows.length} settings, the modifiers' switches aside)`, few(unknown));
  /* The build sets the page's quotation marks and apostrophes curly
     (eleventy.config.js, smartQuotes); the data writes them straight.
     Both are read straight here, so the words are compared and the
     typesetting is not. */
  const straight = (s) => String(s).replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
  const plain = (s) => straight(s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim());
  const named = [], listed = [];
  for (const r of rows) {
    const c = controls[r.id];
    if (!c) continue;
    const name = c.label + (c.unit === "speed" ? " (wpm)" : "") + (c.spoken || "");
    if (straight(r.name) !== plain(name)) named.push(`${r.id}: "${r.name}", not "${plain(name)}"`);
    if (c.choices && !c.choicesFrom) {
      const want = c.choices.filter((o) => accounts || !o.accountsOnly).map((o) =>`${o.value}=${plain(o.label)}${o.group ? ` [${plain(o.group)}]` : ""}`).join("|");
      const got = (r.options || []).map((o) => `${o.value}=${straight(o.label)}${o.group ? ` [${straight(o.group)}]` : ""}`).join("|");
      if (want !== got) listed.push(r.id);
    } else if (c.choices) {
      const got = new Map((r.options || []).map((o) => [o.value, straight(o.label)]));
      if (c.choices.some((o) => got.get(o.value) !== plain(o.label))) listed.push(r.id);
    }
  }
  chk(named.length === 0, "each setting's name on the page is the data's", few(named));
  chk(listed.length === 0, "each list's choices on the page are the data's", few(listed));
  const titles = [...index.sections.map((s) => [s.id, s.title]), ...index.groups.map((g) => [g.id, g.title])]
    .filter(([id, t]) => { const row = groups[id] || categories.find((c) => c.id === id); return row && row.title && plain(row.title) !== straight(t); }).map(([id]) => id);
  chk(titles.length === 0, "each category's and group's heading on the page is the data's", few(titles));
}

/* ── D. the Settings parts ──────────────────────────────────────────── */
console.log("\nD. the Settings parts");
{
  const parts = pageFiles("src/settings.njk", read).filter((f) => f !== "src/settings.njk");
  chk(parts.length >= 14, `the parts are read (${parts.length})`);
  /* An id written with a loop's number in it (pref-modList{{ n }}) is an
     entry when its first slot is. */
  const entry = (id) => !!controls[id.replace(/\{\{\s*n\s*\}\}/, "1")];
  const byHand = [], repeats = [];
  let calls = 0;
  for (const f of parts) {
    const src = read(f).replace(/\{#[\s\S]*?#\}/g, (c) => c.replace(/[^\n]/g, " "));
    const at = (i) => `${f.split("/").pop()}:${src.slice(0, i).split("\n").length}`;
    /* A part asks for a setting's words itself, or hands its id to a
       macro of partials/settings/row.njk, which asks for them. */
    calls += (src.match(/settingsCopy\.\w+\(|\brow\.(?:group|toggle|select|range|number|text|opens|action|custom)\(|\{\{ part\(/g) || []).length;
    /* a label, a name, a hint with its control's id */
    for (const m of src.matchAll(/<label(?: id="[^"]*")? for="([^"]+)"[^>]*>(?!\{\{ settingsCopy\.label\()/g)) if (entry(m[1])) byHand.push(`${at(m.index)} label of ${m[1]}`);
    for (const m of src.matchAll(/\bid="([^"]+)-name">(?!\{\{ settingsCopy\.label\()/g)) if (entry(m[1])) byHand.push(`${at(m.index)} name of ${m[1]}`);
    for (const m of src.matchAll(/class="field__hint" id="([^"]+)-hint">(?!\{\{ settingsCopy\.hint\()/g)) if (entry(m[1])) byHand.push(`${at(m.index)} hint of ${m[1]}`);
    /* a hint with no id, in the row of a control with an entry */
    const rows = src.split(/(?=<(?:div|li) class="settings__row|<div class="settings__group)/);
    let from = 0;
    for (const row of rows) {
      const own = [...row.matchAll(/<(?:label(?: id="[^"]*")? for|select id|input [^>]*\bid)="([^"]+)"/g)].map((m) => m[1]).filter(entry);
      if (own.length) for (const m of row.matchAll(/<span class="field__hint">(?!\{\{ settingsCopy\.hint\()/g)) byHand.push(`${at(from + m.index)} hint in the row of ${own[0]}`);
      from += row.length;
    }
    /* a choice the data has, written out in its list */
    for (const m of src.matchAll(/<select id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)) {
      const c = controls[m[1]];
      if (!c || !c.choices) continue;
      const known = new Set(c.choices.map((o) => o.value));
      for (const o of m[2].matchAll(/<option value="([^"{]*)"[^>]*>(?!\{\{ settingsCopy\.)[^<]*<\/option>/g)) if (known.has(o[1])) byHand.push(`${at(m.index)} choice "${o[1]}" of ${m[1]}`);
    }
    /* an entry's name of two words or more, as the whole text of an element */
    const names = new Map(ids.filter((id) => /\s/.test(controls[id].label)).map((id) => [controls[id].label, id]));
    for (const m of src.matchAll(/>([^<>{}\n]+)</g)) if (names.has(m[1].trim())) repeats.push(`${at(m.index)} "${m[1].trim()}" (${names.get(m[1].trim())})`);
  }
  chk(calls >= 250, `the parts print their words from the data (${calls} calls)`);
  chk(byHand.length === 0, "no label, hint or choice of a control with an entry is written by hand", few(byHand));
  chk(repeats.length === 0, "no part repeats a setting's name in words of its own", few(repeats));
}

/* ── E. the other readers ───────────────────────────────────────────── */
console.log("\nE. the other readers");
{
  const data = read("src/_data/settingsCopy.js");
  chk(/from "\.\.\/assets\/js\/util\/settings-copy\.js"/.test(data), "src/_data/settingsCopy.js hands the file to the templates");
  /* Quick settings named its settings from it too, until it went on
     13 November 2026 (plans/quiet.md, S3). */
  chk(!existsSync(join(ROOT, "src/assets/js/pages/quick-settings.js")), "Quick settings is gone, so nothing else in the test's menu names a setting");
  /* Test rules holds the five levels and no setting (plans/quiet.md,
     S7), so it has no setting's name to print: the levels are
     engine/test-rules.js's own. */
  const rules = read("src/_includes/partials/practice/shell/test-rules.njk");
  const named = Object.values(controls).map((c) => c.label).filter((l) => /\s/.test(l) && rules.replace(/\{#[\s\S]*?#\}/g, "").includes(`>${l}<`));
  chk(/\{%-? for l in ruleLevels %\}/.test(rules) && named.length === 0, "Test rules offers the levels from the engine's list, and writes no setting's name by hand", few(named));
  const boot = read("src/assets/js/pages/practice-boot.js") + read("src/assets/js/nav.js") + read("src/assets/js/main.js");
  chk(!/settings-copy\.js/.test(boot), "no script that starts a page loads it: it is asked for when its words are about to show");
  chk(/"settings-copy":\s*"node scripts\/check-settings-copy\.mjs"/.test(read("package.json")), "npm run settings-copy runs this gate");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
