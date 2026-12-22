#!/usr/bin/env node
/* Collections of every kind, and sharing them (release 44; TODO.md,
   item 44; plans/boards.md, releases 42 to 45, question 5).

   No browser: a localStorage and a sessionStorage stand-in, and the real
   engine/collection-items.js, engine/collections.js, profiles.js and
   storage.js. The pages are read as text.

   A. Any kind can be added. A collection holds a quote, a poem, an idiom
      or a parable as { kind, id }, each once, up to 100; nothing else
      gets in: not a book, not one of your texts, not an id that is not
      a list's.
   B. The schema raise keeps quote collections unchanged: schema 9 moves
      each quote of `ids` to { kind: "quote", id } in its place, with the
      collection's id, name and date as they were (check-storage-
      migrations, section L, holds the migration itself).
   C. A shared link round-trips the entries, in order, and the generated
      name, and never carries a person's own texts or words: its query
      is a version, two numbers and the entries, nothing else; the name
      the person gave the list is not in it; a link made by hand that
      holds anything else is read without it.
   D. Save on opening adds it: the shared page's Save makes a new
      collection in the profile, under the generated name, with the
      entries in order, yours to change.
   E. Type in order: each entry's practice page names the collection and
      its place, and the results card offers the next, then the
      collection; a list typed before it is saved is kept by the tab and
      leads back only to the shared page.
   F. The wiring: Add to collection wherever Add to favorites is (the
      item pages' More, the reader's More, a quote's results card), with
      Lucide's list-plus; the sheet opens no other sheet; the shared
      page loads no analytics and is not indexed; the privacy page says
      what the link carries.

   Usage: node scripts/check-collections-share.mjs
          npm run collections-share */
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";
import { readFileSync, existsSync } from "node:fs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const read = (p) => readFileSync(resolve(ROOT, p), "utf8");

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 260) : ""}`);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function memStore() {
  const d = new Map();
  return {
    getItem: (k) => (d.has(k) ? d.get(k) : null),
    setItem: (k, v) => { d.set(k, String(v)); },
    removeItem: (k) => { d.delete(k); },
    key: (i) => [...d.keys()][i] ?? null,
    get length() { return d.size; },
    clear: () => d.clear(),
  };
}
globalThis.localStorage = memStore();
globalThis.sessionStorage = memStore();

const C = await mod("src/assets/js/engine/collection-items.js");
const storage = await mod("src/assets/js/storage.js");
const profiles = await mod("src/assets/js/profiles.js");
const colls = await mod("src/assets/js/engine/collections.js");
storage.migrate();

const poem = { kind: "poem", id: "p-blake-tyger" };
const idiom = { kind: "idiom", id: "id-acid-test" };
const parable = { kind: "parable", id: "p-aesop-ant" };
const quote = { kind: "quote", id: "q-thousand-miles" };

/* ------------------------------------------------------------------ */
console.log("\n## A. Any kind can be added");
{
  const c = colls.createCollection("Evening reading");
  chk(!!c && same(c.items, []) && /^c_[a-z0-9]{1,16}$/.test(c.id), "a new collection is empty, with an id the links can carry", JSON.stringify(c));
  const got = [quote, poem, idiom, parable].map((e) => colls.addToCollection(c.id, e));
  chk(got.every((g) => g === "added"), "a quote, a poem, an idiom and a parable are each added", got.join());
  chk(same(colls.getCollection(c.id).items, [quote, poem, idiom, parable]), "in the order they were added, each as { kind, id }", JSON.stringify(colls.getCollection(c.id).items));
  chk(colls.addToCollection(c.id, { kind: "poem", id: "p-blake-tyger" }) === "had" && colls.getCollection(c.id).items.length === 4, "the same text twice is held once");
  const refused = [
    { kind: "book", id: "pinocchio" },
    { kind: "custom", id: "c_9f3a1b" },
    { kind: "quote", id: "c_9f3a1b" },
    { kind: "quote", id: "Words I typed myself" },
    { kind: "quote", id: "" },
    null,
  ].map((e) => colls.addToCollection(c.id, e));
  chk(refused.every((g) => g === "") && colls.getCollection(c.id).items.length === 4, "nothing else gets in: a book, one of your texts, words, an empty id", refused.join("|"));
  const made = colls.createCollection("From a list", [poem, { kind: "custom", id: "c_9f3a1b" }, poem, quote]);
  chk(same(made.items, [poem, quote]), "a collection made with entries keeps the site's texts, once each", JSON.stringify(made.items));
  colls.removeFromCollection(c.id, idiom);
  chk(same(colls.getCollection(c.id).items, [quote, poem, parable]), "Remove takes out that one text");
  colls.reorderCollection(c.id, 2, 0);
  chk(same(colls.getCollection(c.id).items, [parable, quote, poem]), "Move up and Move down reorder it");
  const big = colls.createCollection("Big", Array.from({ length: 120 }, (_, i) => ({ kind: "quote", id: `q-${i}` })));
  chk(big.items.length === C.COLLECTION_CAP && colls.addToCollection(big.id, poem) === "full", `a collection holds up to ${C.COLLECTION_CAP}`, big.items.length);
  chk(C.countLabel([quote, { kind: "quote", id: "q-other" }]) === "2 quotes" && C.countLabel([quote]) === "1 quote" && C.countLabel([quote, poem, idiom]) === "3 texts" && C.countLabel([poem]) === "1 text",
    "a count says quotes while it holds quotes only, and texts once it holds another kind");
  chk(C.ENTRY_KINDS.join() === "quote,poem,idiom,parable", "the kinds are the four with Add to favorites", C.ENTRY_KINDS.join());
}

/* ------------------------------------------------------------------ */
console.log("\n## B. The schema raise keeps quote collections unchanged");
{
  const old = { id: "c_stoics", name: "Stoics", ids: ["q-seneca-a", "q-aurelius-b", "q-seneca-a2"], createdAt: "2026-06-01T00:00:00.000Z" };
  const up = C.upgradeCollection(old);
  chk(up.id === old.id && up.name === old.name && up.createdAt === old.createdAt, "its id, its name and its date stay");
  chk(same(up.items, old.ids.map((id) => ({ kind: "quote", id }))) && !("ids" in up), "each quote becomes { kind: \"quote\", id }, in its place, and `ids` goes", JSON.stringify(up.items));
  chk(C.upgradeCollection(up) === up, "a collection already moved is left as it is");
  chk(same(C.quoteIdsOf(old), old.ids) && same(C.quoteIdsOf(up), old.ids), "its quotes read the same in either shape");
  chk(storage.SCHEMA_VERSION === 10, "the schema is 10", storage.SCHEMA_VERSION);
  /* A browser at 8 with a quote collection, through migrate(). */
  localStorage.clear();
  const p = { ...profiles.newProfile("Default"), version: 8, collections: [old] };
  localStorage.setItem("tt:profiles", JSON.stringify([p]));
  localStorage.setItem("tt:active-profile", JSON.stringify(p.id));
  localStorage.setItem("tt:meta", JSON.stringify({ version: 8 }));
  storage.migrate();
  chk(same(profiles.getCollections(), [up]) && JSON.parse(localStorage.getItem("tt:meta")).version === 10, "a browser at 8 opens with the same collection, moved over", JSON.stringify(profiles.getCollections()));
}

/* ------------------------------------------------------------------ */
console.log("\n## C. A shared link round-trips the entries and the generated name, and nothing of the person's");
{
  const coll = { id: "c_k2x9qz", name: "Grandma's secret list", createdAt: "2026-11-15T00:00:00.000Z", items: [poem, quote, idiom, parable] };
  const url = C.shareUrl("https://guerillatype.com", coll);
  const u = new URL(url);
  chk(u.origin + u.pathname === "https://guerillatype.com/collections/shared/" && !u.hash, "the link opens /collections/shared/, with nothing after the #, so every way to share carries it whole", url);
  chk(/^\?v=1&n=\d{1,2}\.\d{1,2}&e=[a-z0-9._-]*$/.test(u.search), "its query is a version, two numbers and the entries, and nothing else", u.search);
  const back = C.readShare(u.search);
  chk(!!back && same(back.entries, coll.items), "the entries come back, in their order", JSON.stringify(back && back.entries));
  chk(!!back && back.name === C.generatedName(coll.id) && /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(back.name), "and the name the site made, two words from its own lists", back && back.name);
  chk(C.shareUrl("https://guerillatype.com", coll) === url, "the same collection is shared under the same name each time");
  const words = coll.name.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
  chk(!words.some((w) => url.toLowerCase().includes(w)) && !url.includes(encodeURIComponent(coll.name)), "the name the person gave the list is not in the link", url);
  const own = C.shareUrl("https://guerillatype.com", { id: "c_mine01", items: [quote, { kind: "custom", id: "c_9f3a1b" }, { kind: "quote", id: "the words of my own text" }] });
  chk(C.readShare(new URL(own).search).entries.length === 1 && !own.includes("c_9f3a1b") && !own.includes("words"), "one of the person's own texts, or their words, never gets into a link", own);
  const forged = C.readShare("?v=1&n=1.2&e=q.q-thousand-miles_custom.c_9f3a1b_m.p-blake-tyger_x.anything_q.Hello%20there_q.q-thousand-miles&title=Mean%20words");
  chk(!!forged && same(forged.entries, [quote, poem]) && forged.name === C.nameOf([1, 2]), "a link made by hand is read without anything else: other kinds, words, repeats, extra fields", JSON.stringify(forged));
  const badName = C.readShare("?v=1&n=99.3&e=m.p-blake-tyger");
  chk(!!badName && C.NAME_ADJECTIVES.map((a) => a[0].toUpperCase() + a.slice(1)).includes(badName.name.split(" ")[0]), "a name out of range is made again from the entries, never shown as given", badName && badName.name);
  chk(C.readShare("?v=2&n=1.2&e=m.p-blake-tyger") === null && C.readShare("?n=1.2&e=m.p-blake-tyger") === null && C.readShare("?v=1&n=1.2&e=") === null && C.readShare("?v=1&e=z.nothing") === null,
    "a link of another version, or with no entry the site knows, holds no collection");
  const many = C.readShare(`?v=1&n=0.0&e=${Array.from({ length: 300 }, (_, i) => `q.q-${i}`).join("_")}`);
  chk(many.entries.length === C.COLLECTION_CAP, `a link is read for ${C.COLLECTION_CAP} entries at most`, many.entries.length);
}

/* ------------------------------------------------------------------ */
console.log("\n## D. Save on opening adds it");
{
  localStorage.clear();
  storage.migrate();
  const mine = colls.createCollection("Mine", [quote]);
  const shared = C.readShare(new URL(C.shareUrl("https://guerillatype.com", { id: "c_from01", items: [parable, poem, quote] })).search);
  const before = colls.listCollections().length;
  const saved = colls.createCollection(shared.name, shared.entries);
  const list = colls.listCollections();
  chk(list.length === before + 1 && list[0].id === saved.id && saved.id !== "c_from01" && saved.id !== mine.id, "Save makes a new collection of your own, first in the list");
  chk(saved.name === shared.name && same(saved.items, [parable, poem, quote]), "under the generated name, with the entries in their order", JSON.stringify(saved));
  colls.renameCollection(saved.id, "Mine now");
  colls.removeFromCollection(saved.id, poem);
  chk(colls.getCollection(saved.id).name === "Mine now" && same(colls.getCollection(saved.id).items, [parable, quote]), "the copy is yours to change");
  chk(same(profiles.getActive().collections.find((c) => c.id === saved.id).items, [parable, quote]), "it is kept in the profile, with your other collections");
  const boot = read("src/assets/js/pages/collection-shared-boot.js");
  chk(/createCollection\(shared\.name, shown\)/.test(boot) && /readShare\(location\.search\)/.test(boot), "the shared page's Save is that call, on what the link holds and the site still has");
}

/* ------------------------------------------------------------------ */
console.log("\n## E. Type in order");
{
  const entries = [poem, quote, idiom];
  const first = C.entryTypeHref(poem, "c_k2x9qz", 0);
  const q = new URL(first, "https://x").searchParams;
  chk(q.get("mode") === "poem" && q.get("pid") === "p-blake-tyger" && q.get("in") === "c_k2x9qz" && q.get("ci") === "0", "each entry's practice page names the collection and its place", first);
  chk(new URL(C.entryTypeHref(quote), "https://x").searchParams.get("qid") === "q-thousand-miles" && !C.entryTypeHref(quote).includes("in="), "and without a collection, it is the entry's usual practice page");
  const n1 = C.nextInCollection(entries, "c_k2x9qz", 0);
  chk(!n1.last && new URL(n1.href, "https://x").searchParams.get("qid") === "q-thousand-miles" && n1.href.includes("ci=1"), "the results card offers the next entry, whatever its kind", n1.href);
  const n3 = C.nextInCollection(entries, "c_k2x9qz", 2, "/you/collections/");
  chk(n3.last && n3.href === "/you/collections/", "after the last, the collection");
  chk(C.nextInCollection(entries, "javascript:alert(1)", 0) === null && C.nextInCollection(entries, "c_k2x9qz", 7) === null, "a collection id or a place that is not one offers nothing");
  C.setPlaying(entries, "/collections/shared/?v=1&n=1.2&e=m.p-blake-tyger");
  chk(same(C.readPlaying(), { entries, back: "/collections/shared/?v=1&n=1.2&e=m.p-blake-tyger" }), "a shared list typed before it is saved is kept by the tab");
  C.setPlaying(entries, "https://elsewhere.example/");
  chk(C.readPlaying().back === "/collections/shared/", "and leads back only to the shared page");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/function collectionStep\(\)/.test(boot) && /Next in the collection/.test(boot) && /Back to the collection/.test(boot), "the results card offers Next in the collection, then Back to the collection");
}

/* ------------------------------------------------------------------ */
console.log("\n## F. The wiring");
{
  const detail = read("src/_includes/partials/corpus/detail-actions.njk");
  chk(/id="corpus-collect"[\s\S]{0,200}list-plus[\s\S]{0,200}Add to collection/.test(detail) && detail.indexOf("corpus-collect") > detail.indexOf("data-quote-fav"),
    "a poem's, an idiom's or a parable's More has Add to collection, after Favorite");
  const reader = read("src/assets/js/pages/read-boot.js");
  const block = reader.slice(reader.indexOf('if (kind === "quote" || kind === "poem" || kind === "idiom" || kind === "parable")'), reader.indexOf("A quote's own board"));
  chk(/data-quote-fav/.test(block) && /menuRow\("button", "list-plus", "Add to collection"/.test(block), "the reader's More has it beside Favorite, for the same four kinds");
  const marks = read("src/assets/js/marks-ui.js");
  chk(/Add to collection/.test(marks) && /iconNode\("list-plus"\)/.test(marks) && /el\.append\(fav, collect, stars\)/.test(marks), "a quote's results card has it beside Add to favorites");
  const sheet = read("src/assets/js/collect-ui.js");
  chk(!/modal\.js|promptModal|confirmModal|showModal\(\)[\s\S]*showModal\(\)/.test(sheet) && /New collection/.test(sheet), "the sheet names a new collection in itself, and opens no other sheet");
  const svg = existsSync(resolve(ROOT, "src/assets/img/icons/list-plus.svg")) ? read("src/assets/img/icons/list-plus.svg") : "";
  const icons = read("src/assets/js/util/icons.js");
  const paths = (s) => [...s.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]).join("|");
  const line = (icons.match(/"list-plus": '([^']+)'/) || [])[1] || "";
  chk(/lucide-static/.test(svg) && /lucide-list-plus/.test(svg) && paths(svg) && paths(svg) === paths(line), "the icon is Lucide's list-plus, the same drawing in the file and in util/icons.js", paths(svg));
  const page = read("src/collections-shared.njk");
  chk(/permalink: "\/collections\/shared\/"/.test(page) && !/noindex/.test(page) && /noThirdPartyScripts: true/.test(page), "the shared page is /collections/shared/, open to search engines as every page is (the owner, December 16, 2026), and loads no analytics");
  const privacy = read("src/privacy.md");
  chk(/\*\*A collection\.\*\* A collection you share carries in its address which quotes, poems, idioms and parables it holds, in their order, and a name of two words this site chose, never the name you gave it\./.test(privacy),
    "the privacy page says what a shared collection's link carries");
  const pages = read("scripts/lib/calm/pages.mjs");
  chk(/slug: "collection-shared"/.test(pages) && /slug: "open-collect-sheet"/.test(pages), "calm measures the shared page and the sheet");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
