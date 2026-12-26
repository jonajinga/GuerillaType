#!/usr/bin/env node
/* check-guide-coverage: which of the site's features an article of the
   guide covers (plans/guide-wiki.md, 4.2).

   It makes a list of FEATURE KEYS from the source, never by hand:

     page:<href>            every link in the navigation's sections and the
                            footer (src/_data/navigation.js), as written
     setting:<id>           every control of src/assets/js/util/settings-copy.js
                            (a control only the build with accounts has is
                            left out of the other)
     mode:<id>              the panel of every mode (src/_data/modePanel.js,
                            which holds the tests, the puzzle kinds, the quizzes
                            and the endless runs), src/_data/modes.js, and the
                            puzzle kinds (src/assets/js/puzzles/kinds.js)
     game:<id>              src/_data/games.js
     modifier:<id>          ALL_MODIFIERS, src/assets/js/engine/modifiers.js
     rule:<id>              src/_data/ruleLevels.js
     rank:<name>            src/_data/ranks.js
     achievement-family:<id>  src/assets/js/engine/achievement-families.js
     stats:<id>             each report of the built Stats page, from its list
                            of reports (nav#stats-nav)

   No key for the shortcuts overlay: its rows are made inside
   src/assets/js/shortcuts.js by a function that needs a browser and is not
   exported, so a script in Node cannot read them.

   An article CLAIMS keys with `covers` in its entry of the map
   (scripts/lib/guide/map/<topic>.mjs): an exact key, or a pattern with a
   trailing * ("setting:pref-cardShow-*", "modifier:*").

   It prints the count of keys by kind, claimed and not, and then every key
   no article claims, by kind. It FAILS when:
     - a `covers` entry matches no key (an article about something gone);
       an entry that matches a key only the other build has is passed;
     - an article that claims page:<href> has no link to that href on its
       built page;
     - an article that claims setting:<id> has no link to that setting's
       address (/settings/<group>/#<id>, or /settings/#<id>) on its built page.
   Keys no article claims do not fail the gate while REPORT_ONLY is true.

   Run it with the same GT_ACCOUNTS as the build it reads.

   Usage: node scripts/check-guide-coverage.mjs          after a build; Node only
          SITE=<folder> node scripts/check-guide-coverage.mjs    another build */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { parse } from "./lib/command-index.mjs";
import { helpOn, coachAskOn, QUARTERS_SHOWN, FRONT_ON } from "./lib/help-switch.mjs";

/* The last release of the plan turns this to false: from then on a key no
   article claims fails the gate (plans/guide-wiki.md, 4.2). */
const REPORT_ONLY = false;

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const mod = (p) => import(pathToFileURL(join(ROOT, p)).href);

/* ── the keys ─────────────────────────────────────────────────────── */
function* inside(node) {
  for (const k of node.kids) if (typeof k !== "string") { yield k; yield* inside(k); }
}

/* Settings put away by a switch of src/_data/site.js (collect() fills it). */
const putAway = new Set();
async function collect() {
  const keys = new Map();   // key -> where it comes from
  const put = (key, from) => { if (!keys.has(key)) keys.set(key, from); };

  const nav = (await mod("src/_data/navigation.js")).default;
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== "object") return;
    if (typeof o.href === "string" && o.href.startsWith("/")) put(`page:${o.href}`, "navigation.js");
    for (const [k, v] of Object.entries(o)) if (k !== "quick") walk(v);
  };
  walk(nav.sections);
  walk(nav.footer);
  /* Your room, while site.quarters.shown is false (put away on December 20,
     2026): the page has no key, and the article that claims it is not built. */
  if (!QUARTERS_SHOWN) { keys.delete("page:/you/room/"); putAway.add("page:/you/room/"); }

  const copy = await mod("src/assets/js/util/settings-copy.js");
  const OWNER_ONLY = new Set(["push-owner"]);
  const settings = [];   // [id, accountsOnly]
  /* A setting put away by a switch of src/_data/site.js (Ask the guide's,
     Ask the coach's): an article may still claim it, as one may claim a
     key of the other build, so the claim returns with the switch. */
  for (const cat of copy.categories) for (const g of cat.groups || []) for (const [id, c] of Object.entries(g.controls || {})) {
    const only = !!(cat.accountsOnly || g.accountsOnly || c.accountsOnly);
    settings.push([id, only]);
    /* The owner's own switch (push-owner, "New messages on the desk") is
       shown to the owner alone, and the desk stays off the public site
       and its guide (CLAUDE.md), so no article claims it. */
    if (OWNER_ONLY.has(id)) continue;
    /* Ask the guide's switch (marked help) only while the guide is shown (src/_data/site.js, help). */
    const helpOnly = !!(cat.help || g.help || c.help);
    const coachOnly = !!(cat.coachAsk || g.coachAsk || c.coachAsk);   // Ask the coach's switch (site.coach.ask)
    const frontOnly = !!(g.front || c.front);   // the Front page setting (src/_data/frontPage.js)
    if (frontOnly && !FRONT_ON) { putAway.add(`setting:${id}`); continue; }
    if ((!only || ACCOUNTS) && (!helpOnly || helpOn(ACCOUNTS)) && (!coachOnly || coachAskOn(ACCOUNTS))) put(`setting:${id}`, "settings-copy.js");
    else if ((helpOnly && !helpOn(true)) || (coachOnly && !coachAskOn(true))) putAway.add(`setting:${id}`);
  }

  const panel = (await mod("src/_data/modePanel.js")).default;
  for (const g of panel.groups) for (const r of g.rows) put(`mode:${r.id}`, "modePanel.js");
  for (const m of (await mod("src/_data/modes.js")).default) put(`mode:${m.id}`, "modes.js");
  for (const k of (await mod("src/_data/puzzleModes.js")).default.list) put(`mode:${k.id}`, "puzzles/kinds.js");

  for (const g of (await mod("src/_data/games.js")).default) put(`game:${g.id}`, "games.js");
  for (const m of (await mod("src/assets/js/engine/modifiers.js")).ALL_MODIFIERS) put(`modifier:${m.id}`, "modifiers.js");
  for (const r of (await mod("src/_data/ruleLevels.js")).default) put(`rule:${r.id}`, "ruleLevels.js");
  for (const r of (await mod("src/_data/ranks.js")).default) put(`rank:${r.name}`, "ranks.js");
  for (const f of (await mod("src/assets/js/engine/achievement-families.js")).FAMILIES) put(`achievement-family:${f.id}`, "achievement-families.js");

  /* Stats: the reports its page lists. */
  const statsFile = join(SITE, "stats", "index.html");
  if (existsSync(statsFile)) {
    const root = parse(readFileSync(statsFile, "utf8"));
    const navNode = [...inside(root)].find((n) => n.tag === "nav" && n.attrs.id === "stats-nav");
    if (navNode) for (const a of inside(navNode)) {
      const m = a.tag === "a" && /^#([\w-]+)$/.exec(a.attrs.href || "");
      if (m && m[1] !== "summary") put(`stats:${m[1]}`, "stats.njk");
    }
  }
  return { keys, settings };
}

/* The other build's keys, so that an article about an accounts feature
   can claim it in both builds without failing the one that lacks it. */
if (process.argv.includes("--print-keys")) {
  const { keys } = await collect();
  console.log(JSON.stringify([...keys.keys()]));
  process.exit(0);
}

let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : "  -- " + detail}`);
  ok ? pass++ : fail++;
};
const few = (a, n = 6) => a.slice(0, n).join("; ") + (a.length > n ? `; and ${a.length - n} more` : "");

const { keys, settings } = await collect();
let elsewhere = new Set();
if (!ACCOUNTS) {
  const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), "--print-keys"], { env: { ...process.env, GT_ACCOUNTS: "1" }, encoding: "utf8", maxBuffer: 1 << 24 });
  if (r.status === 0) try { elsewhere = new Set(JSON.parse(r.stdout.trim().split("\n").pop())); } catch { /* the other build's keys stay unknown */ }
  for (const k of keys.keys()) elsewhere.delete(k);
}

const guideWiki = (await mod("src/_data/guideWiki.js")).default;
const articles = guideWiki.articles;

console.log("\nA. the keys and the articles are read");
const KINDS = ["page", "setting", "mode", "game", "modifier", "rule", "rank", "achievement-family", "stats"];
const kindOf = (k) => k.slice(0, k.indexOf(":"));
for (const kind of KINDS) chk([...keys.keys()].some((k) => kindOf(k) === kind), `there are ${kind} keys`, `none read from the source (${kind})`);
chk(articles.length >= 40, `the guide's articles are read (${articles.length})`);
chk(existsSync(join(SITE, "guide", "index.html")), `the built guide is read (${SITE})`, "build the site first");

/* ── the claims ───────────────────────────────────────────────────── */
const matcher = (c) => (c.endsWith("*") ? (k) => k.startsWith(c.slice(0, -1)) : (k) => k === c);
const claimedBy = new Map();   // key -> [slug]
const bad = [];
const unknownKind = [];
for (const a of articles) for (const c of a.covers) {
  if (!KINDS.includes(c.slice(0, Math.max(0, c.indexOf(":"))))) { unknownKind.push(`${a.slug}: ${c}`); continue; }
  const m = matcher(c);
  const hit = [...keys.keys()].filter(m);
  if (!hit.length) {
    if ([...elsewhere].some(m) || [...putAway].some(m)) continue;
    bad.push(`${a.slug}: ${c}`);
    continue;
  }
  for (const k of hit) { if (!claimedBy.has(k)) claimedBy.set(k, []); claimedBy.get(k).push(a.slug); }
}

console.log("\nB. every claim is a key that exists");
chk(unknownKind.length === 0, "every `covers` entry starts with a kind this gate knows", `${few(unknownKind)}. The kinds: ${KINDS.join(", ")}.`);
chk(bad.length === 0, "every `covers` entry matches a key of this build", `${few(bad)}: an article about something that is gone, or a key misspelled`);

console.log("\nC. an article that claims a page or a setting links to it");
const linksOf = (a) => {
  const file = join(SITE, "guide", a.slug, "index.html");
  if (!existsSync(file)) return null;
  const root = parse(readFileSync(file, "utf8"));
  const main = [...inside(root)].find((n) => n.tag === "main") || root;
  return new Set([...inside(main)].filter((n) => n.tag === "a" && n.attrs.href).map((n) => n.attrs.href));
};
const settingsId = (c) => c.slice("setting:".length);
const missingPage = [], missingSetting = [], noPage = [];
let checked = 0;
for (const a of articles) {
  const claims = a.covers.filter((c) => /^(page|setting):/.test(c));
  if (!claims.length) continue;
  const links = linksOf(a);
  if (!links) { noPage.push(a.slug); continue; }
  for (const c of claims) {
    const m = matcher(c);
    for (const k of [...keys.keys()].filter(m)) {
      checked++;
      if (k.startsWith("page:")) {
        if (!links.has(k.slice(5))) missingPage.push(`${a.slug} to ${k.slice(5)}`);
      } else {
        const id = settingsId(k);
        const ok = [...links].some((h) => new RegExp(`^/settings/(?:[a-z-]+/)?#${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`).test(h));
        if (!ok) missingSetting.push(`${a.slug} to setting ${id}`);
      }
    }
  }
}
chk(noPage.length === 0, "every article that claims a page or a setting is built", few(noPage));
chk(missingPage.length === 0, `every page an article claims is linked from it (${checked} claims read)`, few(missingPage));
chk(missingSetting.length === 0, "every setting an article claims is linked from it, at /settings/<group>/#<id>", few(missingSetting));

/* ── the report ───────────────────────────────────────────────────── */
console.log(`\nD. the features no article covers (${REPORT_ONLY ? "a report for now; the plan's last release makes it a failure" : "a failure"})`);
const byKind = new Map(KINDS.map((k) => [k, { all: [], open: [] }]));
for (const k of keys.keys()) {
  const row = byKind.get(kindOf(k));
  row.all.push(k);
  if (!claimedBy.has(k)) row.open.push(k);
}
for (const [kind, r] of byKind) console.log(`  ${kind.padEnd(19)} ${String(r.all.length).padStart(4)} keys, ${String(r.all.length - r.open.length).padStart(4)} covered, ${String(r.open.length).padStart(4)} not`);
const total = [...byKind.values()].reduce((n, r) => n + r.all.length, 0);
const open = [...byKind.values()].reduce((n, r) => n + r.open.length, 0);
console.log(`  ${"all".padEnd(19)} ${String(total).padStart(4)} keys, ${String(total - open).padStart(4)} covered, ${String(open).padStart(4)} not`);
for (const [kind, r] of byKind) {
  if (!r.open.length) continue;
  console.log(`\n  ${kind} (${r.open.length}):`);
  let line = "   ";
  for (const k of r.open) {
    const w = " " + k.slice(kind.length + 1);
    if (line.length + w.length > 110) { console.log(line); line = "   "; }
    line += w;
  }
  console.log(line);
}
if (!REPORT_ONLY) chk(open === 0, `every feature has an article (${open} do not)`);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
