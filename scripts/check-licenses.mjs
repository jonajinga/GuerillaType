/* check-licenses: what the project ships from others keeps its notice
   (plans/open-source.md, angle 1, "Third-party work: the audit").

   Node only; reads the repository, never the built site.

   A. Every package in both lockfiles states a license on the allowed
      list. GPL and AGPL are refused outright (CLAUDE.md: never copy from
      a GPL or AGPL source). LGPL is allowed because the packages that
      carry it are build tools, never sent to a browser; a package under
      LGPL that reached src/assets/vendor/ would fail D. A package whose
      lockfile entry states no license is allowed only when it is named
      in RECORDED below, with the license its own files give.
   B. Every folder under src/assets/vendor/ holds its license file, or is
      named in VENDOR_ELSEWHERE with the file that holds it.
   C. Every word list whose words come from a ShareAlike source says so
      in its own file (licence "CC BY-SA 4.0" and its address), and so do
      the word chain and ladder lists made from them.
   D. Every recorded sound, background picture and space picture in the
      data carries a credit: a title or source, a maker and a license.

   Usage: npm run licenses */
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? `\n      ${detail}` : ""}`);
};

/* A. The licenses a package may carry. An SPDX expression passes when
   every name in it is on this list (an OR passes when one side does). */
const ALLOWED = new Set([
  "MIT", "ISC", "0BSD", "BSD-2-Clause", "BSD-3-Clause", "Apache-2.0",
  "MPL-2.0", "BlueOak-1.0.0", "CC0-1.0", "Python-2.0",
  "LGPL-3.0-or-later",
]);
const REFUSED = /\bA?GPL/;
/* Packages whose lockfile entry states no license. Each was read in its
   own files; the license here is what those files say. */
const RECORDED = {
  "node_modules/duplexer": { license: "MIT", why: "its package.json names no license; its LICENCE file is the MIT text (THIRD-PARTY-NOTICES.md)" },
};
const okExpr = (expr) => {
  const s = String(expr).replace(/[()]/g, " ");
  if (/\bOR\b/.test(s)) return s.split(/\bOR\b/).some((p) => okExpr(p));
  return s.split(/\bAND\b/).map((p) => p.trim()).filter(Boolean).every((p) => ALLOWED.has(p));
};
for (const lock of ["package-lock.json", "workers/api/package-lock.json"]) {
  const j = JSON.parse(readFileSync(join(ROOT, lock), "utf8"));
  const bad = [], none = [], refused = [], stale = [];
  let n = 0;
  for (const [path, pkg] of Object.entries(j.packages || {})) {
    if (!path || pkg.link) continue;
    n++;
    const lic = pkg.license;
    if (!lic) { if (!RECORDED[path]) none.push(path); continue; }
    if (REFUSED.test(String(lic).replace(/LGPL/g, ""))) refused.push(`${path} (${lic})`);
    else if (!okExpr(lic)) bad.push(`${path} (${lic})`);
  }
  if (lock === "package-lock.json") for (const p of Object.keys(RECORDED)) if (!j.packages[p] || j.packages[p].license) stale.push(p);
  chk(refused.length === 0, `${lock}: no package under the GPL or AGPL (${n} packages)`, refused.join(", "));
  chk(bad.length === 0, `${lock}: every package's license is on the allowed list`, `${bad.join(", ")}. Read the license; if it fits a public-domain project, add it to ALLOWED in scripts/check-licenses.mjs with the reason in the pull request.`);
  chk(none.length === 0, `${lock}: every package states a license, or is recorded with the one its files give`, `${none.join(", ")}. Read the package's own license file and add it to RECORDED in scripts/check-licenses.mjs and to THIRD-PARTY-NOTICES.md.`);
  if (lock === "package-lock.json") chk(stale.length === 0, "every package in RECORDED is still in the lockfile and still states no license", `${stale.join(", ")}: take it out of RECORDED.`);
}

/* B. Vendor folders. */
const VENDOR = join(ROOT, "src/assets/vendor");
const VENDOR_ELSEWHERE = {
  satori: "licenses/satori-bundle-LICENSES.txt",
  licenses: null,
};
{
  const missing = [];
  for (const d of readdirSync(VENDOR)) {
    const p = join(VENDOR, d);
    if (!statSync(p).isDirectory()) continue;
    if (d in VENDOR_ELSEWHERE) {
      const f = VENDOR_ELSEWHERE[d];
      if (f && !existsSync(join(VENDOR, f))) missing.push(`${d} (expects ${f})`);
      continue;
    }
    if (!readdirSync(p).some((f) => /^(licen[cs]e|copying|notice)/i.test(f))) missing.push(d);
  }
  chk(missing.length === 0, "every folder under src/assets/vendor/ holds its license file", `${missing.join(", ")}: copy the library's license file in beside it.`);
}

/* C. ShareAlike word lists. */
const { ALL_LISTS } = await import(join(ROOT, "lib/wordlist-registry.js"));
const SA_TYPES = new Set(["wordfreq", "frequencywords", "wikipedia", "every"]);
const SA = /^CC BY-SA 4\.0$/;
{
  const bad = [];
  let n = 0;
  for (const l of ALL_LISTS) {
    if (!l.source || !SA_TYPES.has(l.source.type)) continue;
    n++;
    const f = join(ROOT, "src/data/words", `${l.id}.json`);
    if (!existsSync(f)) { bad.push(`${l.id} (no file)`); continue; }
    const j = JSON.parse(readFileSync(f, "utf8"));
    if (!SA.test(j.licence || "") || !/by-sa\/4\.0/.test(j.licenceUrl || "")) bad.push(l.id);
  }
  for (const rel of ["src/data/quiz/chain-words.json", "src/data/quiz/ladders.json"]) {
    n++;
    const j = JSON.parse(readFileSync(join(ROOT, rel), "utf8"));
    if (!SA.test(j.licence || "") || !/by-sa\/4\.0/.test(j.licenceUrl || "")) bad.push(rel);
  }
  chk(n > 20 && bad.length === 0, `every word list from a ShareAlike source says CC BY-SA 4.0 in its own file (${n} files)`, bad.join(", "));
}

/* D. Credits for recordings and pictures. */
const has = (v) => typeof v === "string" && v.trim().length > 0;
{
  const { SOUND_THEMES } = await import(join(ROOT, "src/assets/js/engine/sounds.js"));
  const rec = SOUND_THEMES.filter((t) => t.kind === "recorded");
  const bad = rec.filter((t) => !t.credit || !has(t.credit.title) || !has(t.credit.by) || !has(t.credit.license) || !has(t.credit.url)).map((t) => t.id || t.name);
  chk(rec.length > 0 && bad.length === 0, `every recorded sound set has its credit: title, maker, license and address (${rec.length})`, bad.join(", "));
}
{
  const { BG_LOOPS, BG_MUSIC } = await import(join(ROOT, "src/assets/js/engine/bg-catalog.js"));
  const rec = [...BG_LOOPS, ...BG_MUSIC];
  const bad = rec.filter((t) => !t.credit || !has(t.credit.title) || !has(t.credit.by) || !has(t.credit.license) || !has(t.credit.url)).map((t) => t.id || t.name);
  chk(rec.length > 0 && bad.length === 0, `every background sound and piece of music has its credit (${rec.length})`, bad.join(", "));
}
{
  const { BACKGROUNDS, sourceOf } = await import(join(ROOT, "src/assets/js/engine/backgrounds.js"));
  const bad = BACKGROUNDS.filter((b) => { const s = sourceOf(b); return !s || !has(s.name) || !has(s.license); }).map((b) => b.id || b.title);
  chk(BACKGROUNDS.length > 0 && bad.length === 0, `every background picture names its source and license (${BACKGROUNDS.length})`, bad.slice(0, 6).join(", "));
}
{
  const { SPACE_BACKGROUNDS, spaceSource } = await import(join(ROOT, "src/assets/js/engine/space-backgrounds.js"));
  const bad = SPACE_BACKGROUNDS.filter((b) => { const s = spaceSource(b); return !s || !has(s.name) || !has(b.credit); }).map((b) => b.id || b.title);
  chk(SPACE_BACKGROUNDS.length > 0 && bad.length === 0, `every space picture names its source and carries its credit line (${SPACE_BACKGROUNDS.length})`, bad.slice(0, 6).join(", "));
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) console.log("What the project may ship from others, and how it is credited: LICENSES.md and THIRD-PARTY-NOTICES.md.");
process.exit(fail ? 1 : 0);
