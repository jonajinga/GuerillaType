#!/usr/bin/env node
/* Build the themed word lists from their Wikidata snapshots
   (plans/word-lists.md, sections 5 and 7). No network: every list is made
   from scripts/wordlists/snapshots/<slug>.json, so anyone can rerun this
   and get the same bytes, and check-wordlist-themes does exactly that.

   For each theme and each language in themes.mjs (LANGS):
     1. take each item's label in the language, or else its "mul" label,
        the name Wikidata gives in every language (none: it is left out);
     2. normalize: NFC, the typographic apostrophe to the plain one, one
        space between words;
     3. drop a label with a digit or a mark other than a space, hyphen or
        apostrophe, a letter outside the language's script, more than 4
        words or 40 characters, or fewer than 2 letters;
     4. drop a common name equal to the taxon's Latin name (section 5.4);
     5. drop what the word filter blocks (engine/wordfilter.js, and the
        language's own set in wordfilter-langs.js) and what hold.json holds;
     6. keep the first of any two that differ only by case;
     7. order by the theme's fixed order, or by sitelinks, most first;
     8. keep at most `max`; write the list only if it is long enough
        (MIN, or for a closed set all of it in English and CLOSED_SHARE of
        it elsewhere).

   It writes src/data/words/<lang>-<slug>.json (and element-symbols.json),
   lib/wordlist-themes.json (the catalog the registry reads),
   lib/og/theme-labels.js (the names on link previews) and
   notes/data/wordlist-report.json (what each step dropped, and how far
   each theme's labels reach in every language of src/_data/languages.js).

   Usage: node scripts/wordlists/build-themes.mjs [--check]
          --check writes nothing and exits 1 if any file would change. */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { THEMES, SYMBOLS, LANGS, LANG_NAMES, MIN, CLOSED_MIN, CLOSED_SHARE, WIKIDATA_CODE } from "./themes.mjs";
import { isBlocked } from "../../src/assets/js/engine/wordfilter.js";
import { BLOCKED_BY_LANG } from "../../src/assets/js/engine/wordfilter-langs.js";
import LANGUAGES from "../../src/_data/languages.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../..");
const SCRIPT_RE = { Latn: /^[\p{Script=Latin} '-]+$/u, Cyrl: /^[\p{Script=Cyrillic} '-]+$/u, Grek: /^[\p{Script=Greek} '-]+$/u, Arab: /^[\p{Script=Arabic}\u200c '-]+$/u, Hebr: /^[\p{Script=Hebrew} '-]+$/u };
const SCRIPT_OF = Object.fromEntries([["en", "Latn"], ...LANGUAGES.map((l) => [l.code, l.script])]);
const sha = (s) => createHash("sha256").update(s).digest("hex");
export const itemsHash = (items) => sha(JSON.stringify(items));

export function loadSnapshot(slug) {
  return JSON.parse(readFileSync(join(HERE, "snapshots", `${slug}.json`), "utf8"));
}
const HOLD = JSON.parse(readFileSync(join(HERE, "hold.json"), "utf8"));

/* An item's label in a language, or its "mul" label: the name Wikidata
   gives an item that is written the same in every language ("Python",
   "C++"), which often stands in for a label of the language's own. */
export const labelOf = (it, wd) => it.labels[wd] || it.labels.mul;

/* One label, cleaned, or the reason it is dropped. */
export function clean(label, lang, item, theme) {
  if (!label) return { why: "no label" };
  let s = label.normalize("NFC").replace(/[\u2019\u02bc]/g, "'").replace(/\s+/g, " ").trim();
  /* Arabic script: no vowel marks (harakat, the dagger alef) and no
     tatweel, the stretching stroke; the forms of alef and hamza are
     spelling and stay (plans/word-lists.md, section 5.6). */
  if (SCRIPT_OF[lang] === "Arab") s = s.replace(/[\u064b-\u065f\u0670\u0640]/g, "").replace(/\s+/g, " ").trim();
  if (theme.strip && theme.strip[lang]) s = s.replace(new RegExp(theme.strip[lang], "iu"), "");
  const marks = theme.marks || "";
  const bare = [...s].filter((ch) => !marks.includes(ch)).join("");
  if (/\p{N}/u.test(s)) return { why: "a digit" };
  if (/[^\p{L}\p{M}\u200c '-]/u.test(bare)) return { why: "a mark" };
  if (!(SCRIPT_RE[SCRIPT_OF[lang]] || SCRIPT_RE.Latn).test(bare.replace(/^[ '-]+|[ '-]+$/g, "") || "x")) return { why: "another script" };
  if (theme.noNumerals && /(?:^| )[IVXLCDM]+(?: |$)/.test(s)) return { why: "a number" };
  if (s.split(" ").length > 4 || s.length > 40) return { why: "too long" };
  if ([...bare.replace(/[ '-]/g, "")].length < (theme.minLetters || 2)) return { why: "too short" };
  if (theme.common && item.taxon && s.toLowerCase() === item.taxon.toLowerCase()) return { why: "the Latin name" };
  const code = lang === "no" ? "no" : lang;
  if (lang === "en" ? isBlocked(s) : isBlocked(s, BLOCKED_BY_LANG[code] || new Set())) return { why: "the word filter" };
  if ((HOLD[theme.slug] || []).some((h) => h.id === item.id && (!h.lang || h.lang === lang))) return { why: "held" };
  return { word: s };
}

/* The ordered, deduplicated entries of one theme in one language, and
   what was dropped and why. */
export function entries(theme, snap, lang) {
  const wd = WIKIDATA_CODE[lang] || lang;
  const items = [...snap.items].sort(theme.order === "fixed"
    ? (a, b) => a.n - b.n
    : (a, b) => b.sitelinks - a.sitelinks || Number(a.id.slice(1)) - Number(b.id.slice(1)));
  const seen = new Set(), out = [], dropped = {};
  for (const it of items) {
    const r = clean(labelOf(it, wd), lang, it, theme);
    if (r.why) { dropped[r.why] = (dropped[r.why] || 0) + 1; continue; }
    const key = r.word.toLocaleLowerCase(lang);
    if (seen.has(key)) { dropped["a duplicate"] = (dropped["a duplicate"] || 0) + 1; continue; }
    seen.add(key);
    out.push({ word: r.word, id: it.id });
  }
  const kept = out.slice(0, theme.max);
  if (out.length > kept.length) dropped["past the maximum"] = out.length - kept.length;
  return { kept, dropped };
}

export function floorOf(theme, lang) {
  if (!theme.closed) return MIN;
  return lang === "en" ? theme.closed : Math.max(CLOSED_MIN, Math.ceil(theme.closed * CLOSED_SHARE));
}

/* Every file this script writes, as { path: text }. */
export function build() {
  const files = {}, catalog = [], report = { themes: {} };
  for (const t of THEMES) {
    const snap = loadSnapshot(t.slug);
    if (snap.sha256 !== itemsHash(snap.items)) throw new Error(`${t.slug}: the snapshot's items do not match its sha256`);
    const r = { retrieved: snap.retrieved, items: snap.items.length, lists: {}, coverage: {} };
    const base = entries(t, snap, "en").kept;
    for (const lang of LANGS) {
      const { kept, dropped } = entries(t, snap, lang);
      const floor = floorOf(t, lang);
      const id = `${lang}-${t.slug}`;
      r.lists[id] = { count: kept.length, floor, dropped, shipped: kept.length >= floor };
      if (kept.length < floor) continue;
      const words = kept.map((k) => k.word);
      files[`src/data/words/${id}.json`] = JSON.stringify(words) + "\n";
      catalog.push({
        id, theme: t.slug, lang, name: lang === "en" ? t.name : `${t.name} in ${LANG_NAMES[lang]}`,
        short: lang === "en" ? t.short : `${t.short} (${lang})`, about: t.about, count: words.length,
        closed: t.closed || null, order: t.order === "fixed" ? "fixed" : "sitelinks",
        retrieved: snap.retrieved, snapshot: `scripts/wordlists/snapshots/${t.slug}.json`, snapshotSha256: snap.sha256,
        facts: t.facts ? { has: t.facts.has[lang], not: t.facts.not } : null,
      });
    }
    /* How far the labels reach: of the items in the English list, how
       many carry a label in each language that passes steps 2 to 5, and
       how many of those are the English label unchanged. */
    for (const l of [{ code: "en" }, ...LANGUAGES]) {
      const wd = WIKIDATA_CODE[l.code] || l.code;
      let ok = 0, same = 0, mul = 0;
      for (const b of base) {
        const it = snap.items.find((x) => x.id === b.id);
        const own = it.labels[wd];
        const c = clean(labelOf(it, wd), l.code, it, t);
        if (c.word) { ok++; if (!own) mul++; else if (l.code !== "en" && c.word === it.labels.en) same++; }
      }
      r.coverage[l.code] = { labels: ok, of: base.length, sharedName: mul, sameAsEnglish: same };
    }
    report.themes[t.slug] = r;
  }
  /* Element symbols, from the elements snapshot. */
  {
    const snap = loadSnapshot(SYMBOLS.from);
    const syms = [...snap.items].sort((a, b) => a.n - b.n).map((i) => i.symbol).filter(Boolean);
    if (new Set(syms).size !== SYMBOLS.closed || syms.length !== SYMBOLS.closed) throw new Error(`element symbols: ${syms.length}, not ${SYMBOLS.closed}`);
    files[`src/data/words/${SYMBOLS.id}.json`] = JSON.stringify(syms) + "\n";
    catalog.push({
      id: SYMBOLS.id, theme: SYMBOLS.id, lang: null, name: SYMBOLS.name, short: SYMBOLS.short, about: "chemical element symbols", count: syms.length,
      closed: SYMBOLS.closed, order: "fixed", retrieved: snap.retrieved, snapshot: `scripts/wordlists/snapshots/${SYMBOLS.from}.json`, snapshotSha256: snap.sha256,
      facts: { has: "O", not: "Kr2" },
    });
  }
  files["lib/wordlist-themes.json"] = JSON.stringify(catalog, null, 1) + "\n";
  files["lib/og/theme-labels.js"] = "/* Written by scripts/wordlists/build-themes.mjs: the name of each themed\n   word list on a link preview's chip. Do not edit by hand. */\nexport const THEME_LABELS = " + JSON.stringify(Object.fromEntries(catalog.map((c) => [c.id, c.short])), null, 2) + ";\n";
  files["notes/data/wordlist-report.json"] = JSON.stringify(report, null, 1) + "\n";
  return files;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes("--check");
  const files = build();
  let changed = 0;
  for (const [p, text] of Object.entries(files)) {
    const full = join(ROOT, p);
    const was = existsSync(full) ? readFileSync(full, "utf8") : null;
    if (was === text) continue;
    changed++;
    if (check) console.log(`would change: ${p}`); else writeFileSync(full, text);
  }
  const cat = JSON.parse(files["lib/wordlist-themes.json"]);
  console.log(`${cat.length} lists, ${changed} file(s) ${check ? "would change" : "written"}`);
  if (check && changed) process.exit(1);
}
