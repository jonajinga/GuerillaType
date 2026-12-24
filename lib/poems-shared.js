/* The poems beyond the first 267 (plans/poems.md): cut from public-domain
   books into src/data/poems/, a file for a book, and published as a few
   hundred shared files under /data/poems/ on the data host, so a poem
   costs no page of its own.

     t/<00 to ff>.json    the poems whole, spread by a sum of their ids
     find/<00 to 3f>.json rows of the poems whose title has a word
                          that begins with two given letters, by those letters
     on/<shelf>.json      rows of a subject, a form, or the children's shelf
     by/<0 to f>.json     rows of a poet, by the poet's part of the id
     index.json           every row, for a sort or a length alone
     poets.json           every poet, [id, name, poems], for the search

   A row is [id, title, poet, lines, form, subjects, child, characters],
   and the first 267 stand among them with their old ids. A poem's id is
   <poet>--<title>, and its address /poem/<poet>/<title>/
   (src/assets/js/engine/poem-store.js holds both rules for the browser).

   A poem that src/data/poems-held.json or poems-left-out.json names is
   not published. Node only. */
import fs from "node:fs";
import path from "node:path";
import { formOf, subjectsOf, FORMS, SUBJECTS } from "../scripts/verse/shelves.mjs";
import { shardOf, findKey, SMALL_WORDS, poemWords, wordKey, packPlaces } from "../src/assets/js/engine/poem-store.js";
import { foldText } from "../src/assets/js/util/fold.js";

const read = (f, or) => { try { return JSON.parse(fs.readFileSync(path.resolve(f), "utf8")); } catch { return or; } };
const DIR = "src/data/poems";
/* A poem longer than this is typed a part at a time. */
export const PART = 2000;

const FOLD = { "\u00a0": " ", "\u2011": "-", "\u2026": "...", "\u2e3a": "\u2014\u2014", "\u2e3b": "\u2014\u2014", "\u2500": "\u2014", "\u00e6": "ae", "\u0153": "oe", "\u00c6": "Ae", "\u0152": "Oe" };
export const plainText = (s) => String(s).replace(/_/g, "").replace(/\t/g, "  ").replace(/[\u00a0\u2011\u2026\u2e3a\u2e3b\u2500\u00e6\u0153\u00c6\u0152]/g, (c, i, all) => ((c === "\u00c6" || c === "\u0152") && /\p{Lu}/u.test(all[i + 1] || "") ? FOLD[c].toUpperCase() : FOLD[c]));
/* What the keys can write: plain keys, Latin letters with their marks,
   and the marks that have a plain key (scripts/check-typeable-census.mjs). */
export const typeable = (s) => /^[\x20-\x7e\n\p{Script=Latin}\u2014\u2013\u2018\u2019\u201c\u201d\u00a3]*$/u.test(s);

/* Where a long poem is cut: at its own parts, and any of them still too
   long at the stanza nearest PART, or, in a poem with no stanzas, at a
   sentence's end. [[start, end, name]] over its text. */
export function partsOf(text, heads) {
  if (text.length <= PART) return [];
  const starts = [0];
  for (const m of text.matchAll(/\n\n/g)) starts.push(m.index + 2);
  const named = Object.entries(heads).map(([i, name]) => [starts[Number(i)], name]).filter(([at]) => at !== undefined).sort((a, b) => a[0] - b[0]);
  const own = named.length > 1 ? named : [];
  const cuts = own.length ? [...(own[0][0] > 0 ? [[0, ""]] : []), ...own] : [[0, ""]];
  const out = [];
  cuts.forEach(([from, name], k) => {
    const to = k + 1 < cuts.length ? cuts[k + 1][0] - 2 : text.length;
    let at = from;
    while (to - at > PART * 1.5) {
      const near = (list) => list.filter((x) => x > at + PART * 0.5 && x < to - PART * 0.25).sort((a, b) => Math.abs(a - at - PART) - Math.abs(b - at - PART))[0];
      const stanza = near(starts);
      const line = near([...text.slice(at, to).matchAll(/[.!?]["”’)]*\n(?!\n)/g)].map((m) => at + m.index + m[0].length)) ?? near([...text.slice(at, to).matchAll(/\n(?!\n)/g)].map((m) => at + m.index + 1));
      const cut = stanza !== undefined && Math.abs(stanza - at - PART) < PART * 0.6 ? stanza : line;
      if (cut === undefined) break;
      out.push([at, text.slice(at, cut).trimEnd().length + at, name]);
      at = cut;
    }
    out.push([at, to, name]);
  });
  /* Short parts beside each other are typed as one. */
  const joined = [];
  for (const p of out) {
    const last = joined.at(-1);
    if (last && p[1] - last[0] <= PART) { last[2] = last[2] && p[2] && last[2] !== p[2] ? `${last[2].split(" to ")[0]} to ${p[2]}` : last[2] || p[2]; last[1] = p[1]; }
    else joined.push([...p]);
  }
  return joined.length > 1 ? joined : [];
}

const surname = (s) => foldText(String(s)).replace(/[^a-z ]/g, "").trim().split(" ").pop() || "";
const opening = (t) => foldText(String(t).split("\n").find((l) => l.trim()) || "").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim().split(" ").slice(0, 8).join(" ");

let memo = null;
export function sharedPoems() {
  if (memo) return memo;
  const old = read("src/data/poetry.json", []).filter((p) => p && p.id && p.text);
  /* Where the site has an opening or an excerpt, the whole poem is new. */
  const have = new Set(old.filter((p) => !/\((opening|excerpt|closing|part|[IVX]+[^)]*)\)|excerpt/i.test(p.title)).map((p) => `${surname(p.author)}|${opening(p.text)}`));
  const poets = new Map(read("src/data/poets.json", []).map(([key, name, born, died, about]) => [key, { key, name, born, died, about, slug: "", n: 0 }]));
  const held = new Set([...Object.keys(read("src/data/poems-held.json", {})), ...Object.keys(read("src/data/poems-left-out.json", {}))]);
  /* Poems from children's books that do not belong on the children's
     shelf, read and taken off it. */
  const grown = new Set(read("src/data/poems-grown.json", []));
  /* Poems whose page says how old they are, whatever their book. */
  const dated = read("src/data/poems-dated.json", {});
  const poems = [], same = [];
  for (const f of fs.existsSync(DIR) ? fs.readdirSync(DIR).sort() : []) {
    const b = read(path.join(DIR, f), null);
    if (!b) continue;
    for (const p of b.poems) {
      if (held.has(p.id)) continue;
      const poet = poets.get(p.poet || b.poet);
      if (!poet) throw new Error(`${f}: ${p.id} has no poet`);
      const stanzas = [], heads = {};
      let head = [];
      for (const x of p.body) {
        if (typeof x === "string") { if (head.length) heads[stanzas.length] = head.join(" "); head = []; stanzas.push(plainText(x)); }
        else if (x.h) head.push(plainText(x.h));
        else if (x.p) { if (head.length) heads[stanzas.length] = head.join(" "); head = []; stanzas.push(plainText(x.p)); }
      }
      /* A heading after the last stanza is where, when or by whom it was
         written: it shows under the poem. */
      const after = p.date ? plainText(p.date) : head.join(" ");
      const text = stanzas.join("\n\n");
      if (!text.trim()) continue;
      if (have.has(`${surname(poet.name)}|${opening(text)}`)) { same.push(p.id); continue; }
      poet.slug = p.id.split("--")[0];
      const parts = partsOf(text, heads);
      poems.push({
        id: p.id, title: plainText(p.title), author: poet.name, poet: poet.slug, text,
        ...(p.sub ? { sub: plainText(p.sub) } : {}), ...(Object.keys(heads).length ? { heads } : {}),
        ...(p.motto ? { motto: p.motto.map(plainText) } : {}), ...(p.tune ? { tune: plainText(p.tune) } : {}), ...(after ? { date: after } : {}),
        source: b.name, year: b.year, ...(b.since ? { since: b.since } : {}), at: b.at, ...(dated[p.id] ? { dated: dated[p.id] } : {}), ...(p.tr ? { tr: p.tr } : {}), ...(p.child && !grown.has(p.id) ? { child: 1 } : {}),
        ...(parts.length ? { parts } : {}), ...(typeable(text) ? {} : { mute: 1 }),
        form: p.form, subjects: p.subjects,
      });
      poet.n++;
    }
  }
  const lines = (t) => t.split("\n").filter((l) => l.trim()).length;
  const rows = poems.map((p) => [p.id, p.title, p.author, lines(p.text), p.form, p.subjects, p.child || 0, p.text.length]);
  /* The first 267, on the same shelves by the same rule of thumb. */
  const byName = new Map([...poets.values()].map((p) => [foldText(p.name), p]));
  const slugOf = (name) => (byName.get(foldText(name)) || {}).slug || foldText(name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const first = old.map((p) => {
    const shape = { title: p.title, poet: "", words: p.text.split(/\s+/).length, body: p.text.split(/\n\s*\n/).map((s) => s.split("\n")) };
    return [p.id, p.title, p.author, lines(p.text), formOf(shape), subjectsOf(shape), 0, p.text.length];
  });
  const all = [...first, ...rows].map((r) => ({ r, k: foldText(r[1]).replace(/^[^a-z0-9]+/, "").replace(/^(the|a|an) /, "") })).sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : 0)).map((x) => x.r);
  /* The poets, by surname. */
  const count = new Map();
  for (const r of all) { const s = slugOf(r[2]); const c = count.get(s) || { slug: s, name: r[2], n: 0 }; c.n++; count.set(s, c); }
  for (const p of poets.values()) if (p.slug && count.has(p.slug)) Object.assign(count.get(p.slug), { name: p.name, born: p.born, died: p.died, about: p.about });
  const last = (n) => foldText(n.replace(/^(Lord|Sir|Lady) /, "").replace(/,.*| (Jr|Sr)\.?$/, "")).replace(/^(.*) (\S+)$/, "$2 $1");
  const people = [...count.values()].sort((a, b) => (last(a.name) < last(b.name) ? -1 : 1));
  memo = { poems, rows: all, people, slugOf, same, old: old.length, forms: FORMS, subjects: SUBJECTS.map(([n]) => n) };
  return memo;
}

/* The poem of the day: one for every date of the year, February 29 too,
   the same each year and for everyone (src/data/poem-days.json, made by
   hand). The front of /poetry/ shows it. From the date it names in
   `from`, Today's verse is this poem on a day when its verse is a poem
   dealt, where the poem fits one sitting (src/_data/dailyPicks.js). */
let dayMemo = null;
export function poemDays() {
  if (dayMemo) return dayMemo;
  const { from, days } = read("src/data/poem-days.json", { from: "9999", days: {} });
  const all = new Map([...read("src/data/poetry.json", []), ...sharedPoems().poems].map((p) => [p.id, p]));
  dayMemo = { from, days: new Map(Object.entries(days).filter(([, id]) => all.has(id)).map(([md, id]) => [md, all.get(id)])), names: days };
  return dayMemo;
}
/* What the front says of one: its name, whose it is, and its first lines. */
export const dayCard = (p) => [p.id, p.title, p.author, p.text.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 2).join("\n")];

export const shelfSlug = (s) => foldText(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* The two first letters of each word of a title. */
export const findKeys = (r) => new Set((foldText(`${r[1]} ${r[2]}`).match(/[a-z0-9]+/g) || []).filter((w) => w.length > 1 && !SMALL_WORDS.has(w)).map((w) => w.slice(0, 2)));

export function writeSharedPoems(out) {
  /* An earlier write in this process let the texts go: read them again. */
  if (memo && !Array.isArray(memo.poems)) memo = null;
  const { poems, rows, people, slugOf, forms, subjects } = sharedPoems();
  fs.rmSync(out, { recursive: true, force: true });
  for (const d of ["t", "find", "on", "by"]) fs.mkdirSync(path.join(out, d), { recursive: true });
  let files = 0;
  const put = (f, v) => { files++; fs.writeFileSync(path.join(out, f), JSON.stringify(v)); };
  const shards = new Map();
  for (const { form, subjects: s, ...p } of poems) { const k = shardOf(p.id); (shards.get(k) || shards.set(k, {}).get(k))[p.id] = p; }
  for (const [k, v] of shards) put(`t/${k}.json`, v);
  const group = (keys) => { const m = new Map(); for (const r of rows) for (const k of keys(r)) (m.get(k) || m.set(k, []).get(k)).push(r); return m; };
  const find = new Map();
  for (const [ab, v] of group((r) => findKeys([r[0], r[1], ""]))) { const k = findKey(ab); (find.get(k) || find.set(k, {}).get(k))[ab] = v; }
  for (const [k, v] of find) put(`find/${k}.json`, v);
  for (const [k, v] of group((r) => [...r[5].map((i) => `subject-${shelfSlug(subjects[i])}`), ...(r[4] ? [`form-${shelfSlug(forms[r[4]])}`] : []), ...(r[6] ? ["children"] : [])])) put(`on/${k}.json`, v);
  /* A poet's rows, spread as the poems are, so 1,431 poets are few files. */
  const by = new Map();
  for (const [slug, v] of group((r) => [slugOf(r[2])])) { const k = shardOf(slug).slice(1); (by.get(k) || by.set(k, {}).get(k))[slug] = v; }
  for (const [k, v] of by) put(`by/${k}.json`, v);
  /* Every word of every poem, to find one by a line. A word in more than
     one poem in six says little and is only marked so (0). The rows come
     in files of 256, so a few finds need not the whole index. */
  const texts = new Map([...read("src/data/poetry.json", []), ...poems].map((p) => [p.id, p.text]));
  const words = new Map();
  rows.forEach((r, i) => { for (const w of poemWords(foldText(texts.get(r[0]) || ""))) (words.get(w) || words.set(w, []).get(w)).push(i); });
  const inWords = new Map();
  for (const [w, list] of [...words].sort(([a], [b]) => (a < b ? -1 : 1))) { const k = wordKey(w); (inWords.get(k) || inWords.set(k, {}).get(k))[w] = list.length > rows.length / 6 ? 0 : packPlaces(list); }
  fs.mkdirSync(path.join(out, "w"), { recursive: true });
  for (const [k, v] of inWords) put(`w/${k}.json`, v);
  fs.mkdirSync(path.join(out, "r"), { recursive: true });
  for (let i = 0; i < rows.length; i += 256) put(`r/${i / 256}.json`, rows.slice(i, i + 256));
  put("index.json", rows);
  put("days.json", Object.fromEntries([...poemDays().days].map(([md, p]) => [md, dayCard(p)])));
  put("poets.json", people.map((p) => [p.slug, p.name, p.n]));
  /* Written, so the build need not hold 24,000 poems to its end: the
     pages want only the rows and the count (src/_data/poemsAll.js). */
  memo = { ...memo, poems: { length: poems.length } };
  return { files, poems: poems.length };
}
