#!/usr/bin/env node
/* The board's index (plans/search.md, section 5): what the proposal's
   one small file would hold, made from a built site's own data so its
   size is measured. Usage: node build-index.mjs <_site> <out.json>
   [accounts]. Prints the counts and sizes. Not shipped. */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { gzipSync, brotliCompressSync } from "node:zlib";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const site = resolve(process.argv[2] || "_site");
const out = resolve(process.argv[3] || "index.json");
const accounts = process.argv[4] === "accounts";
const data = (f) => { const p = resolve(site, "data", f); return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : []; };
const repo = resolve(here, "../../..");

/* The hand-written pages, read out of search.js as text. */
const src = readFileSync(resolve(repo, "src/assets/js/search.js"), "utf8");
const PAGES = Function(`return ${src.slice(src.indexOf("const PAGES = [") + 14, src.indexOf("\n];", src.indexOf("const PAGES = [")) + 2)}`)();
const generated = data("search-pages.json");
const byUrl = new Map(PAGES.map((p) => [p.url, p]));
for (const n of generated) if (n.nav && byUrl.has(n.url)) { const p = byUrl.get(n.url); p.section = n.section; p.keywords = [p.keywords, n.keywords].filter(Boolean).join(" "); }
const pages = PAGES.concat(generated.filter((p) => p.title && p.url && !byUrl.has(p.url)));

const gamesData = (await import(resolve(repo, "src/_data/games.js"))).default;
const gameUrls = new Set((Array.isArray(gamesData) ? gamesData : []).map((g) => g.url));
const ICON = { Practice: "keyboard", Learn: "graduation-cap", Library: "library", Play: "gamepad-2", Compete: "flag", You: "chart-column", More: "compass" };
const near = [];
const tests = [];
for (const p of pages) {
  if (p.alias) continue;
  const m = /^(\d+)-second test$/.exec(p.title);
  if (m) { tests.push(p); continue; }
  const game = p.game || gameUrls.has(p.url);
  const list = / word list$/.test(p.title) || /^\/wordlists\/./.test(p.url);
  near.push({
    kind: game ? "game" : list ? "library" : "page", title: p.title, sub: game ? "Game" : list ? "Word list" : p.section || "", url: p.url, kw: p.keywords || "",
    icon: game ? "gamepad-2" : list ? "list-ordered" : p.url.startsWith("/settings/") ? "settings" : ICON[p.section] || "compass",
    w: list ? 0.8 : 1,
  });
}
/* Actions: what Enter does at once. */
const act = (title, sub, kw, url = "#") => near.push({ kind: "action", title, sub, url, kw, icon: "play", w: 1.05 });
for (const s of [15, 30, 60, 120]) act(`Start a ${s}-second test`, "", `${s} seconds timed time test ${s === 60 ? "1 minute one minute" : s === 120 ? "2 minutes two minutes" : ""}`, `/practice/?mode=time&duration=${s}`);
for (const w of [10, 25, 50, 100]) act(`Start a ${w}-word test`, "", `${w} words`, `/practice/?mode=words&words=${w}`);
const themes = data("themes.json");
const themeList = Array.isArray(themes) ? themes : themes.themes || [];
for (const t of themeList) { const name = t.name || t.label || t.title || t.id; if (name) near.push({ kind: "action", title: `Theme: ${name}`, sub: "", url: "#", kw: `theme color colors look ${t.dark === true || t.scheme === "dark" || t.kind === "dark" ? "dark night" : ""}`, icon: "sun-moon", w: 0.95 }); }
near.push({ kind: "action", title: "Switch between your light and dark themes", sub: "", url: "#", kw: "dark light theme toggle night", icon: "sun-moon", w: 1 });
near.push({ kind: "action", title: "Show the keyboard shortcuts", sub: "", url: "#", kw: "keys hotkeys shortcuts", icon: "keyboard", w: 1 });
if (accounts) near.push({ kind: "action", title: "Sign in", sub: "", url: "/account/", kw: "account sign in sync", icon: "play", w: 1.1 });

/* Settings: every row of the Settings page, from the file the build
   already writes for the command line. */
const commands = data("commands.json");
const metaSrc = readFileSync(resolve(repo, "src/assets/js/util/settings-meta.js"), "utf8");
const words = new Map();
for (const m of metaSrc.matchAll(/^\s*"((?:pref|set)-[\w-]+)":\s*"([a-z0-9 ,'-]{12,})",?\s*$/gm)) words.set(m[1], m[2]);
const sec = new Map((commands.sections || []).map((s) => [s.id, s.title]));
let settings = 0;
for (const r of commands.rows || []) {
  if (r.modOption || !(r.title || r.name || r.label)) continue;
  near.push({ kind: "setting", title: r.title || r.name || r.label, sub: sec.get(r.section) || "Settings", url: `${r.page || "/settings/"}#${r.id}`, kw: [r.keywords, words.get(r.id)].filter(Boolean).join(" "), icon: "sliders-horizontal", w: 0.9 });
  settings++;
}
/* Lessons and drills. */
const lessons = data("lessons.json");
for (const l of lessons) near.push({ kind: "lesson", title: l.title, sub: "Lesson", url: `/practice/?lesson=${l.id}`, kw: (l.tags || []).join(" ").replace(/-/g, " "), icon: "graduation-cap", w: 0.85 });
const drills = data("drills.json");
for (const d of drills) near.push({ kind: "lesson", title: d.name, sub: "Drill", url: `/practice/?drill=${d.id}`, kw: "drill", icon: "target", w: 0.8 });

/* As the shipped file would be: rows of [kind, title, sub, url, words],
   kinds and repeated subs as numbers. */
const kinds = [...new Set(near.map((e) => e.kind))], subs = [...new Set(near.map((e) => e.sub))];
const packed = JSON.stringify({ kinds, subs, rows: near.map((e) => [kinds.indexOf(e.kind), e.title, subs.indexOf(e.sub), e.url, e.kw].concat(e.w === 1 ? [] : [e.w])) });
const count = (k) => near.filter((e) => e.kind === k).length;
console.log(`near index: ${near.length} entries (pages ${count("page")}, settings ${settings}, actions ${count("action")}, lessons and drills ${count("lesson")}, games ${count("game")}, word lists ${count("library")})`);
console.log(`  ${packed.length} bytes, ${gzipSync(packed, { level: 9 }).length} gzip, ${brotliCompressSync(packed).length} brotli`);

/* The titles: every text by its title and author, no text. */
const far = [];
const t = (kind, title, sub, url, kw, icon) => title && far.push({ kind: "library", title, sub: [kind, sub].filter(Boolean).join(" · "), url, kw: kw || "", icon: icon || "book-open" });
for (const a of data("authors.json")) if (Array.isArray(a)) t("Author", a[1], "", `/authors/?a=${a[0]}`, "", "type");
for (const b of data("library.json")) t("Book", b.title, b.author, `/library/${b.slug}/`, b.author);
for (const s of data("stories.json")) t("Story", s.title, s.author, `/stories/${s.slug}/`, s.author);
for (const s of data("speeches.json")) t("Speech", s.title, s.author, `/speeches/${s.slug}/`, [s.author, s.year].join(" "));
for (const p of data("poetry.json")) t("Poem", p.title, p.author, `/poetry/${p.id}/`, p.author);
for (const s of data("songs.json")) t("Song", s.title, s.writer, `/read/?song=${s.id}`, s.writer);
for (const s of data("rhymes.json")) t("Rhyme", s.title, s.writer, `/read/?rhyme=${s.id}`, "");
for (const p of data("parables.json")) t("Fable", p.title, p.source || "Aesop", `/parables/${p.id}/`, "");
for (const i of data("idioms.json")) t("Idiom", i.text, "", `/idioms/${i.id}/`, "", "quote");
const fk = [...new Set(far.map((e) => e.sub))];
const farPacked = JSON.stringify({ subs: fk, rows: far.map((e) => [e.title, fk.indexOf(e.sub), e.url]) });
console.log(`titles: ${far.length} entries, ${farPacked.length} bytes, ${gzipSync(farPacked, { level: 9 }).length} gzip, ${brotliCompressSync(farPacked).length} brotli`);

writeFileSync(out, JSON.stringify({ near, far }));
console.log(`wrote ${out}`);
