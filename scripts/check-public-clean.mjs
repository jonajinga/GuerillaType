#!/usr/bin/env node
/* The public repository names no person, no business and no other
   product, speaks only of GuerillaType's own features, and does not talk
   about money.

   The terms live in one file, scripts/lib/public-clean-terms.json, in
   groups; the groups that hold names hold them as hashes
   (scripts/lib/public-clean.mjs). This gate reads it and scans:

     A. Every file git tracks, and every tracked path. A text file is
        scanned whole: code, comments, notes, plans, gates and their
        messages, fixtures, the site's own copy. A binary file (a picture,
        a font, a sound) is scanned byte for byte for the "all" groups
        only, which catches a name left in a picture's metadata.
     B. The built site in _site, when there is one, the same way.

   Third-party texts (public-domain books, stories, poems, parables,
   quotes, idioms, the words of the word lists, vendored libraries, lock
   files) are not the project's to change. They are scanned only for the
   groups whose scope is "all": the owner's surname and business. So a
   book may speak of money, and a character in a novel may share the
   owner's first name. The paths are listed in the terms file.

   Text in the terms file's "allowed" list is taken out before the scan:
   the repository's own address on GitHub, and a few lesson sentences
   about made-up firms.

   Giving (the owner, December 10, 2026; plans/support.md): the terms
   under "support" (the gift link's name) are let through in the files that
   section lists, and in no other file. Every other term still fails in
   those files. A glob there must name a support file or folder by name;
   one that could reach the whole repository or site stops the gate.

   Indirect allusions (the owner, December 20, 2026, paraphrased: speak
   only of the site's own features and capabilities, with no allusion,
   direct or indirect, to any other product): the group whose "exceptIn"
   names "compare" and "support" holds phrases that describe another
   product without naming it (the terms file lists them). It fails in
   every one of the project's own files except those two scopes, where
   the comparison and the gift link already stand by the owner's leave.
   A group may also list "exceptFiles", each with why; the gate stops if
   one of those names a folder or a glob rather than a single file. A built
   file is named with _site/ before it.

   Usage: node scripts/check-public-clean.mjs [--repo-only | --site-only] [--all]
          npm run public-clean
   Exits 1 on any hit, and lists each with its file, line and group (the
   first 400; --all lists every one). */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { TERMS_FILE, escapeRe, matcherOf, quickCheckOf, wholeOf } from "./lib/public-clean.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const args = process.argv.slice(2);
const REPO = !args.includes("--site-only");
const BUILT = !args.includes("--repo-only");

const conf = JSON.parse(readFileSync(join(ROOT, TERMS_FILE), "utf8"));

/* ── terms to patterns ────────────────────────────────────────────── */
const escape = escapeRe;
const groups = conf.groups.map((g) => ({
  name: g.name,
  scope: g.scope,
  exceptIn: new Set(g.exceptIn || []),
  exceptFiles: new Set((g.exceptFiles || []).map((f) => f.path)),
  hashed: !!g.hashed,
  find: matcherOf(g, conf.salt),
}));
/* Whether a file's bytes could hold a hashed term at all: of the "all"
   groups, which is every group a third-party text or a picture is held
   to, or of any group. The books are most of what is read here, and
   nearly every file of them answers no, so no text is made of it. */
const mayHoldAll = quickCheckOf(conf.groups.filter((g) => g.scope === "all"), conf.salt);
const mayHoldAny = quickCheckOf(conf.groups, conf.salt);
const allIsHashed = conf.groups.every((g) => g.scope !== "all" || g.hashed);
for (const g of conf.groups) {
  for (const s of g.exceptIn || []) if (!["compare", "support"].includes(s)) throw new Error(`${TERMS_FILE}: group "${g.name}" is excepted in "${s}"; only "compare" and "support" may be.`);
  for (const f of g.exceptFiles || []) if (!f.why || /[*?{}]|\/$/.test(f.path)) throw new Error(`${TERMS_FILE}: group "${g.name}": an excepted file must be one file, with why ("${f.path}").`);
}
for (const g of conf.groups) {
  if (!["all", "own"].includes(g.scope)) throw new Error(`${TERMS_FILE}: group "${g.name}" has scope "${g.scope}"; use "all" or "own".`);
}
const allowedRe = new RegExp(conf.allowed.map((a) => escape(a.text)).join("|"), "gi");
const blankAllowed = (s) => s.replace(allowedRe, (m) => " ".repeat(m.length));

/* ── globs ────────────────────────────────────────────────────────── */
function globRe(glob) {
  let out = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*" && glob[i + 1] === "*") {
      if (glob[i + 2] === "/") { out += "(?:.*/)?"; i += 2; } else { out += ".*"; i += 1; }
    } else if (c === "*") out += "[^/]*";
    else if (c === "?") out += "[^/]";
    else if (c === "{") { const end = glob.indexOf("}", i); out += "(?:" + glob.slice(i + 1, end).split(",").map(escape).join("|") + ")"; i = end; }
    else out += escape(c);
  }
  return new RegExp("^" + out + "$");
}
const thirdRepo = conf.thirdParty.repo.map(globRe);
const thirdSite = conf.thirdParty.site.map(globRe);

/* The support files (see the note at the top). Each glob is checked
   before it is used: it must name "support" or "privacy" in a folder or
   file of its own, or be CLAUDE.md, so the allowance can never be
   widened to the whole tree by a loose pattern. */
const support = conf.support || { hashed: [], repo: [], site: [] };
for (const g of [...support.repo, ...support.site]) {
  const named = g === "CLAUDE.md" || /(^|\/)[\w.-]*(support|privacy)[\w.-]*(\/|$)/.test(g);
  if (!named || /^\*|^\*\*|\/\*\*\/\*\*/.test(g)) {
    console.error(`public-clean: ${TERMS_FILE}: the support glob "${g}" does not name a support file or folder; the allowance is for those files alone (plans/support.md).`);
    process.exit(2);
  }
}
const supportRepo = support.repo.map(globRe);
const supportSite = support.site.map(globRe);
const isSupportTerm = wholeOf(support, conf.salt);

/* The comparison files (the owner, December 13, 2026; plans/compare.md):
   the names on the comparison pages are let through in the files that draw
   the comparison, the ones that record the rule, and nowhere else. As
   with the support files, a glob must name "compare" in a folder or file
   of its own, or be CLAUDE.md or the About page, which holds the small
   table. */
const compare = conf.compare || { hashed: [], repo: [], site: [] };
for (const g of [...compare.repo, ...compare.site]) {
  const named = g === "CLAUDE.md" || /(^|\/)[\w.-]*(compare|about)[\w.-]*(\/|$)/i.test(g);
  if (!named || /^\*|^\*\*|\/\*\*\/\*\*/.test(g)) {
    console.error(`public-clean: ${TERMS_FILE}: the compare glob "${g}" does not name a comparison file or folder; the allowance is for those files alone (plans/compare.md).`);
    process.exit(2);
  }
}
const compareRepo = compare.repo.map(globRe);
const compareSite = compare.site.map(globRe);
const isCompareTerm = wholeOf(compare, conf.salt);
/* The built lists of every address (the owner, December 16, 2026: "I want
   the comparison pages on the sitemap"): in these files alone, a site's
   name passes only as part of a comparison page's address, /compare/<slug>/,
   and anywhere else in them it still fails. Named here, not in the terms
   file, so the allowance cannot spread to another file. */
const COMPARE_LISTS = new Set(["sitemap.xml", "indexnow/pages.json"]);
const withoutCompareAddresses = (text) => text.replace(/\/compare\/[a-z0-9-]+\//g, "/compare/x/");
/* What a file may hold: false, or the terms let through in it. */
const allowFor = (rel, sup, cmp) => {
  const res = [];
  if (sup.some((re) => re.test(rel))) res.push(isSupportTerm);
  if (cmp.some((re) => re.test(rel))) res.push(isCompareTerm);
  return res.length ? res : false;
};

/* ── the scan ─────────────────────────────────────────────────────── */
const hits = [];
const isBinary = (buf) => buf.subarray(0, 8000).includes(0);
function lineOf(text, index) {
  let n = 1;
  for (let i = text.indexOf("\n"); i !== -1 && i < index; i = text.indexOf("\n", i + 1)) n++;
  return n;
}
function scanText(where, text, { thirdParty, binary, supportFile = false, scopes = [], rel = "", hashed = true }) {
  const clean = blankAllowed(text);
  for (const g of groups) {
    if ((thirdParty || binary) && g.scope !== "all") continue;
    if (g.hashed && !hashed) continue;
    if (scopes.some((s) => g.exceptIn.has(s)) || g.exceptFiles.has(rel)) continue;
    for (const m of g.find(clean)) {
      if (supportFile && supportFile.some((isTerm) => isTerm(m.text))) continue;
      const line = binary ? 0 : lineOf(clean, m.index);
      const from = Math.max(0, m.index - 50), to = Math.min(clean.length, m.index + m.text.length + 50);
      const context = binary ? "" : clean.slice(from, to).replace(/\s+/g, " ").trim();
      hits.push({ where, line, group: g.name, term: m.text, context });
    }
  }
}
function scanFile(label, abs, thirdParty, supportFile = false, scopes = [], rel = "") {
  const buf = readFileSync(abs);
  const binary = isBinary(buf), few = thirdParty || binary;
  const hashed = few ? mayHoldAll(buf) : mayHoldAny(buf);
  if (few && allIsHashed && !hashed) return;
  scanText(label, binary ? buf.toString("latin1") : buf.toString("utf8"), { thirdParty, binary, supportFile, scopes, rel, hashed });
}
/* Which of the two scopes a file falls in, for a group's exceptIn. */
const scopesOf = (rel, sup, cmp) => [sup.some((re) => re.test(rel)) ? "support" : "", cmp.some((re) => re.test(rel)) ? "compare" : ""].filter(Boolean);

let files = 0, siteFiles = 0;
if (REPO) {
  const ls = spawnSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
  if (ls.status !== 0) { console.error("public-clean: git ls-files failed:", ls.stderr); process.exit(2); }
  for (const f of ls.stdout.split("\0").filter(Boolean)) {
    if (f === TERMS_FILE) continue;
    const abs = join(ROOT, f);
    if (!existsSync(abs) || !statSync(abs).isFile()) continue;   // deleted in the work tree, or a submodule
    const thirdParty = thirdRepo.some((re) => re.test(f));
    const scopes = scopesOf(f, supportRepo, compareRepo);
    scanText(`${f} (its path)`, f, { thirdParty: false, binary: false, supportFile: allowFor(f, supportRepo, compareRepo), scopes, rel: f });
    scanFile(f, abs, thirdParty, allowFor(f, supportRepo, compareRepo), scopes, f);
    files++;
  }
}

function* walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.isFile()) yield p;
  }
}
let siteNote = "";
if (BUILT) {
  if (existsSync(SITE)) {
    for (const abs of walk(SITE)) {
      const rel = relative(SITE, abs).split(sep).join("/");
      const thirdParty = thirdSite.some((re) => re.test(rel));
      const scopes = scopesOf(rel, supportSite, compareSite);
      scanText(`_site/${rel} (its path)`, rel, { thirdParty, binary: false, supportFile: allowFor(rel, supportSite, compareSite), scopes });
      if (COMPARE_LISTS.has(rel)) scanText(`_site/${rel}`, withoutCompareAddresses(readFileSync(abs, "utf8")), { thirdParty, binary: false, supportFile: allowFor(rel, supportSite, compareSite), scopes });
      else scanFile(`_site/${rel}`, abs, thirdParty, allowFor(rel, supportSite, compareSite), scopes, `_site/${rel}`);
      siteFiles++;
    }
  } else {
    siteNote = process.env.BASE_URL
      ? "BASE_URL is set but there is no _site folder here, so the built site was not scanned. Build first (npm run build)."
      : "no _site folder, so only the repository was scanned.";
  }
}

/* ── report ───────────────────────────────────────────────────────── */
const byGroup = new Map();
for (const h of hits) byGroup.set(h.group, (byGroup.get(h.group) || 0) + 1);
const SHOW = args.includes("--all") ? Infinity : 400;
for (const h of hits.slice(0, SHOW)) {
  console.log(`  FAIL  ${h.where}${h.line ? ":" + h.line : ""}  [${h.group}] "${h.term}"${h.context ? "  " + h.context : ""}`);
}
if (hits.length > SHOW) console.log(`  ... and ${hits.length - SHOW} more`);
if (siteNote) console.log(`  note: ${siteNote}`);
const scanned = [REPO ? `${files} tracked files` : "", BUILT && siteFiles ? `${siteFiles} built files` : ""].filter(Boolean).join(" and ");
if (hits.length) {
  console.log(`\npublic-clean: ${hits.length} hit${hits.length === 1 ? "" : "s"} in ${scanned} (${[...byGroup].map(([g, n]) => `${g}: ${n}`).join("; ")}).`);
  console.log(`Rewrite each one out, keeping what the sentence meant. A term that is part of a third-party text belongs under thirdParty in ${TERMS_FILE}; a sentence that must stay goes under allowed, with why.`);
  console.log("The rule, and why: docs/rules.md, \"The repository names no person and no business\". Describe only what GuerillaType itself does, with no names and no talk of money.");
  process.exit(1);
}
console.log(`public-clean: PASS, no hits in ${scanned}.`);
