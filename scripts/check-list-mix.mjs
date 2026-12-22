#!/usr/bin/env node
/* check-list-mix: several word lists chosen at once (release 616).

   A. The id: two to ten lists, each once, in one order whatever order
      they were chosen in; one list is itself; nothing else reads as a mix.
   B. The draw: equal shares however long the lists are, no word twice in
      a row, none more often for being in two lists, and a second draw
      that carries on from the first.
   C. What names it: short for a control, whole for a record; its own key
      for a personal best; a link that holds the lists and never the
      name, and none for a mix with a list of one's own; analytics told
      only that it was a mix.
   D. What a person had: the modifier Mixed languages becomes the mix of
      its lists, its switch off, once; two devices' mixes both keep.
   With BASE_URL, at 390 and 1440 px:
   E. Find a list: a press on a name chooses that list alone; checks fill
      the bar; ten is the most; the lists are searched and cross languages;
      a mix is typed, saved, renamed, chosen again and deleted, by
      keyboard as by mouse; two alphabets are said; nothing is cut off.
   F. The test: words of every list, only the chosen lists fetched, the
      run's record names the mix, and a list that does not load is left
      out and said.

   Usage: npm run list-mix */
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const js = (p) => import(join(ROOT, "src/assets/js", p));
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail !== "" ? "\n        " + detail : ""}`); };

const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), key: (i) => [...mem.keys()][i], get length() { return mem.size; } };
const L = await js("engine/list-mix.js");
const { mulberry32 } = await js("util/rng.js");
const words = (id) => { const j = JSON.parse(readFileSync(join(ROOT, `src/data/words/${id}.json`), "utf8")); return Array.isArray(j) ? j : j.words; };

console.log("\nA. the id");
{
  const id = L.mixId(["en-muscles", "en-bones", "es-1k", "en-bones"]);
  chk(id === "mix.en-bones.en-muscles.es-1k" && L.isMix(id) && L.mixId(["es-1k", "en-bones", "en-muscles"]) === id, "the same lists are the same mix in any order, each once", id);
  chk(L.mixId(["en-1k"]) === "en-1k" && !L.isMix("en-1k") && L.mixId([]) === "" && L.mixLists("en-1k").join() === "en-1k", "one list is itself, and none is none");
  const twelve = Array.from({ length: 12 }, (_, i) => `l-${String(i).padStart(2, "0")}`);
  chk(L.mixLists(L.mixId(twelve)).length === 10 && !L.isMix("mix." + twelve.join(".")), "ten is the most");
  chk(!L.isMix("mix.en-1k") && !L.isMix("mix.es-1k.en-1k") && !L.isMix("mix.en-1k.<b>") && !L.isMix("mix."), "nothing else reads as a mix");
}

console.log("\nB. the draw");
{
  const pools = L.sharedOut(["en-diseases", "en-bones", "en-anatomy"].map((id) => ({ id, words: words(id) })));
  const rng = mulberry32(7);
  const mix = L.mixer(pools, rng);
  const a = mix.next(301), b = mix.next(299);
  const from = [...a.from, ...b.from], all = [...a.words, ...b.words];
  const n = Object.fromEntries(pools.map((p) => [p.id, from.filter((x) => x === p.id).length]));
  chk(Object.values(n).every((x) => x === 200), `equal shares of 600 from lists of ${pools.map((p) => p.words.length).join(", ")}`, JSON.stringify(n));
  chk(all.every((w, i) => !i || w !== all[i - 1]), "no word twice in a row, where two draws meet too");
  const seen = new Map();
  for (const p of pools) for (const w of p.words) seen.set(w, (seen.get(w) || 0) + 1);
  chk([...seen.values()].every((x) => x === 1), "a word in two lists is in one pool");
  const bones = all.filter((_, i) => from[i] === "en-bones");
  const small = pools.find((p) => p.id === "en-bones").words.length;
  chk(new Set(bones.slice(0, Math.min(small, 200))).size === Math.min(small, 200), "a list's words all come once before any comes again");
  const nested = L.sharedOut([{ id: "x", words: ["a", "b", "c", "d"] }, { id: "y", words: ["a", "b"] }]);
  chk(nested.find((p) => p.id === "y").words.join() === "a,b" && nested.find((p) => p.id === "x").words.join() === "c,d", "a list inside another keeps its words, and the other gives the rest");
}

console.log("\nC. what names it");
{
  const id = "mix.en-bones.en-muscles.es-1k";
  const { themedName } = await js("engine/themed-lists.js");
  const { LANGS } = await import(join(ROOT, "lib/og/labels.js"));
  const nameOf = (x) => themedName(x) || LANGS[x];
  chk(L.mixShort("mix.en-bones.en-muscles", nameOf) === "Bones and Muscles" && L.mixShort(id, nameOf) === "Bones and 2 more", "short: Bones and Muscles; Bones and 2 more", L.mixShort(id, nameOf));
  chk(/^Mix of Bones, Muscles, and /.test(L.mixWhole(id, nameOf)), "whole: every list", L.mixWhole(id, nameOf));
  const { testKey } = await js("engine/test-rules.js");
  chk(testKey({ mode: "time", length: 60, list: id }) === `time:60|${id}|-|standard|qwerty`, "a mix keeps a personal best of its own");
  const { sharedTestAddress, readSharedTest } = await js("engine/shared-test.js");
  const link = sharedTestAddress(`/practice/?mode=time&duration=30&lang=${id}`);
  chk(link.ok && link.address.includes(`lang=${id}`) && readSharedTest(link.address).setup.lang === id, "its link holds the lists", JSON.stringify(link));
  chk(sharedTestAddress("/practice/?mode=time&duration=30&lang=mix.en-bones.own-abcd1234").why === "own" && readSharedTest("?mode=time&lang=mix.en-bones.own-abcd1234&shared=1").refused, "a mix with a list of one's own is not shared, and such a link is refused");
  const { validate } = await import(join(ROOT, "lib/og/validate.js"));
  const card = (lang) => validate(`v=1&wpm=60&mode=time&lang=${lang}`);
  chk(card(id).langLabel === "Mix of 3 lists" && card(id).langLists.length === 3 && !card("mix.en-bones.zz-nothing") && !card("mix.es-1k.en-1k"), "a shared run's card says a mix of 3 lists, and refuses a list there is not");
  const { dirForList } = await js("engine/text-direction.js");
  chk(dirForList("mix.ar-1k.ar-gods") === "rtl" && dirForList("mix.ar-1k.en-1k") === "ltr", "a mix runs right to left when all its lists do");
  const { trainingList } = await js("engine/letters.js");
  chk(trainingList("mix.en-bones.es-1k", "qwerty").lang === "es", "letter practice takes the first list it can teach letters from");
  chk(/\^mix\\\./.test(readFileSync(join(ROOT, "src/assets/js/analytics.js"), "utf8")), "analytics is told \"mix\", never which lists");
}

console.log("\nD. what a person had");
{
  const P = await js("profiles.js");
  const W = await js("word-mixes.js");
  P.updateActive((p) => { p.preferences.modifiers = { mirror: true, mixed: true }; p.preferences.modLists = ["fr-1k", "en-1k"]; return p; });
  const did = W.carryMixedLanguages();
  const p = P.getActive();
  chk(did && p.settings.language === "mix.en-1k.fr-1k" && p.preferences.modifiers.mixed === false && p.preferences.modifiers.mirror === true, "Mixed languages on becomes the mix of its lists, and its switch goes off", JSON.stringify([p.settings.language, p.preferences.modifiers]));
  P.updateActive((q) => { q.settings.language = "en-1k"; return q; });
  chk(!W.carryMixedLanguages() && P.getActive().settings.language === "en-1k", "once only");
  chk(W.saveMix("", ["en-1k", "es-1k"]).error && W.saveMix("One", ["en-1k"]).error, "a mix needs a name, and two lists");
  const one = W.saveMix("  The   body ", ["en-bones", "en-muscles"]);
  chk(one.mix && one.mix.name === "The body" && W.mixName(one.mix.id) === "The body" && /^The body \(mix of Bones and Muscles\)$/.test(W.mixName(one.mix.id, { whole: true })), "saved, and named by it", W.mixName(one.mix.id, { whole: true }));
  chk(W.mixName(one.mix.id, { given: false }) === "Bones and Muscles" && /target\.said \|\| target\.label/.test(readFileSync(join(ROOT, "src/assets/js/pages/test-link.js"), "utf8")), "the name you gave a mix is left out of what is shared");
  chk(W.saveMix("the body", ["en-1k", "es-1k"]).error && W.saveMix("Bones and flesh", ["en-bones", "en-muscles", "es-1k"], one.mix.id).mix && W.mixesOf(P.getActive()).length === 1, "two mixes cannot share a name; a change keeps its place");
  const { mergeKeyedList } = await js("engine/keyed-lists.js");
  chk(typeof mergeKeyedList === "function" && (await js("engine/keyed-lists.js")).KEYED_LISTS["preferences.wordMixes"].key(one.mix) === one.mix.id, "mixes are settled one by one when two devices meet");
}

if (process.env.BASE_URL) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const at = (p) => new URL(p, process.env.BASE_URL).href;
  const browser = await chromium.launch();
  const openSheet = async (page) => {
    await page.waitForFunction(() => window.__tt && window.__tt.target);
    await page.evaluate(() => { const s = document.getElementById("tt-wordlist"); s.selectedIndex = [...s.options].findIndex((o) => o.hasAttribute("data-find")); s.dispatchEvent(new Event("change", { bubbles: true })); });
    await page.waitForSelector("#tt-find-dialog[open] #tt-find-rows input[data-mix]");
  };
  const mark = (page, id) => page.locator(`#tt-find-rows input[data-mix="${id}"]`).first().check();
  const inUse = (page) => page.evaluate(() => { const s = document.getElementById("tt-wordlist"); return { id: s.value, name: s.selectedOptions[0].textContent.trim(), options: document.getElementById("tt-options-value").textContent.trim() }; });
  for (const width of [390, 1440]) {
    console.log(`\nE. Find a list, ${width} px`);
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: width === 390, serviceWorkers: "block" });
    const page = await ctx.newPage();
    const asked = [];
    page.on("request", (r) => { const m = /\/data\/words\/([^/?]+)\.json/.exec(r.url()); if (m) asked.push(m[1]); });
    await page.goto(at("/practice/?mode=words&words=60&lang=en-1k"));
    await openSheet(page);
    chk(await page.locator("#tt-mix").isHidden(), "nothing checked, no bar");
    chk(await page.locator("#tt-find-how").isHidden(), "how to choose waits behind the information button");
    await page.click("#tt-find-info");
    chk(await page.locator("#tt-find-how").isVisible(), "and a press shows it");
    await page.click("#tt-find-info");
    await mark(page, "en-bones");
    await mark(page, "en-muscles");
    const middle = await page.evaluate(() => { const box = document.querySelector('#tt-find-rows input[data-mix="en-bones"]').getBoundingClientRect(); const row = document.querySelector('#tt-find-rows input[data-mix="en-bones"]').closest("li").getBoundingClientRect(); return Math.abs((box.top + box.bottom) / 2 - (row.top + row.bottom) / 2); });
    chk(middle <= 1, "a checkbox stands in the middle of its row", middle);
    await page.selectOption("#tt-find-lang", "ar");
    await page.waitForSelector('#tt-find-rows input[data-mix="ar-1k"]');
    await mark(page, "ar-1k");
    const bar = await page.evaluate(() => ({ count: document.getElementById("tt-mix-count").textContent.trim(), keys: document.getElementById("tt-mix-keys").textContent, type: document.getElementById("tt-mix-type").textContent, small: [...document.querySelectorAll("#tt-find-dialog button, #tt-find-dialog .wordlist-find__mark")].filter((e) => e.offsetParent).filter((e) => { const r = e.getBoundingClientRect(); return r.width < 44 || r.height < 43.5; }).length, wide: document.getElementById("tt-find-dialog").scrollWidth - document.getElementById("tt-find-dialog").clientWidth }));
    chk(bar.count === "3 lists chosen" && bar.type === "Type these 3 lists", "three checked, across two languages", JSON.stringify(bar));
    chk(/Arabic and Latin|Latin and Arabic/.test(bar.keys) && /change keyboards/.test(bar.keys), "two alphabets are said", bar.keys);
    chk(bar.small === 0 && bar.wide <= 0, "every target is 44 px, and nothing runs off the side", JSON.stringify(bar));
    await page.click("#tt-mix-count");
    await page.click('#tt-mix-list button[aria-label^="Take out Arabic"]');
    chk(await page.evaluate(() => document.getElementById("tt-mix-count").textContent.trim() === "2 lists chosen" && document.getElementById("tt-mix-keys").hidden && !document.querySelector('#tt-find-rows input[data-mix="ar-1k"]').checked), "one is taken out from the bar, and its check goes");
    await page.click("#tt-mix-save");
    await page.keyboard.type("The body");
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.querySelector("#tt-mix-form button").textContent === "Saved" && /The body is saved/.test(document.getElementById("tt-mix-say").textContent));
    chk(await page.evaluate(() => document.getElementById("tt-mix-note").hidden), "Save says Saved, and no line pushes the buttons down");
    chk(await page.evaluate(() => document.querySelector("#tt-find-rows .glist__title").textContent === "Your mixes" && document.querySelector("#tt-find-rows .wordlist-find__row .glist__label").firstChild.textContent === "The body"), "saved under a name, it leads the sheet");
    asked.length = 0;
    await page.click("#tt-mix-type");
    await page.waitForFunction(() => !document.getElementById("tt-find-dialog").open && document.getElementById("tt-wordlist").value.startsWith("mix."));
    await page.waitForFunction(() => window.__tt && window.__tt.target);
    await page.waitForTimeout(500);
    let now = await inUse(page);
    chk(now.id === "mix.en-bones.en-muscles" && now.name === "The body" && now.options === "The body", "the test types the mix, by its name", JSON.stringify(now));
    const bones = new Set(words("en-bones")), muscles = new Set(words("en-muscles"));
    const text = await page.evaluate(() => window.__tt.target);
    const has = (set) => [...set].filter((w) => text.includes(w)).length;
    chk(has(bones) >= 15 && has(muscles) >= 15, "words of both lists are in it", `${has(bones)}, ${has(muscles)}`);
    chk(new Set(asked).size <= 2 && asked.every((x) => ["en-bones", "en-muscles"].includes(x)), "only the chosen lists are fetched", [...new Set(asked)].join(", "));
    chk(new URL(page.url()).searchParams.get("lang") === now.id || !new URL(page.url()).searchParams.has("lang"), "the address holds the lists", page.url());

    await openSheet(page);
    chk(await page.evaluate(() => document.getElementById("tt-mix-count").textContent.trim() === "2 lists chosen" && document.getElementById("tt-mix-name").value === "The body"), "the mix in use opens with its lists checked");
    await page.fill("#tt-mix-name", "Bones and flesh");
    await page.press("#tt-mix-name", "Enter");
    await page.waitForFunction(() => /Bones and flesh is saved/.test(document.getElementById("tt-mix-say").textContent));
    chk((await page.locator(".wordlist-find__change").count()) === 1, "renamed, it is still one mix");
    await page.click("#tt-mix-delete");
    await page.waitForFunction(() => /is deleted/.test(document.getElementById("tt-find-note").textContent));
    chk((await page.locator(".wordlist-find__change").count()) === 0 && await page.locator("#tt-mix").isHidden(), "deleted, it is gone");
    /* Ten is the most; by keyboard. */
    const boxes = page.locator("#tt-find-rows input[data-mix]");
    await page.selectOption("#tt-find-lang", "en");
    await page.waitForSelector('#tt-find-rows input[data-mix="en-bones"]');
    const seen = new Set();
    for (let i = 0; seen.size < 10; i++) { const id = await boxes.nth(i).getAttribute("data-mix"); if (seen.has(id)) continue; seen.add(id); await boxes.nth(i).focus(); await page.keyboard.press("Space"); }
    const ten = await page.evaluate(() => ({ count: document.getElementById("tt-mix-count").textContent.trim(), left: [...document.querySelectorAll("#tt-find-rows input[data-mix]")].filter((b) => !b.checked && !b.disabled).length }));
    chk(ten.count === "10 lists chosen, the most a mix holds" && ten.left === 0, "ten by keyboard, and no eleventh", JSON.stringify(ten));
    if (width === 390) {
      const acts = await page.evaluate(() => { const r = (id) => document.getElementById(id).getBoundingClientRect(); const c = r("tt-mix-clear"), s = r("tt-mix-save"), t = r("tt-mix-type"), all = document.querySelector(".wordlist-mix__acts").getBoundingClientRect(); return { even: Math.abs(c.width - s.width), row: Math.abs(c.top - s.top), full: Math.abs(t.width - all.width), under: t.top - c.bottom }; });
      chk(acts.even < 1.5 && acts.row < 1 && acts.full < 1 && acts.under > 0, "Type these lists is the width of the sheet, under an even row", JSON.stringify(acts));
      await page.click("#tt-mix-count");
      const names = await page.evaluate(() => { const l = document.getElementById("tt-mix-list"); return { n: l.children.length, scrolls: l.scrollHeight - l.clientHeight }; });
      chk(names.n === 10 && names.scrolls <= 1, "all ten names show at once", JSON.stringify(names));
      await page.click("#tt-mix-count");
    }
    const cut = await page.evaluate(() => [...document.querySelectorAll("#tt-find-dialog .glist__label, #tt-find-dialog .glist__sub, #tt-mix button, #tt-mix p:not(.visually-hidden)")].filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").map((e) => e.textContent));
    chk(cut.length === 0, "nothing is cut off", cut.join(" | "));
    await page.click("#tt-mix-type");
    await page.waitForFunction(() => !document.getElementById("tt-find-dialog").open && document.getElementById("tt-wordlist").value.split(".").length === 11);
    now = await inUse(page);
    chk(/ and 9 more$/.test(now.name), "ten lists read well in the control", now.name);
    /* One press chooses one list, as ever. */
    await openSheet(page);
    await page.locator('#tt-find-rows button[data-id="en-bones"]').last().click();
    await page.waitForFunction(() => document.getElementById("tt-wordlist").value === "en-bones");
    chk(true, "a press on a list's name chooses that list alone");

    console.log(`\nF. the test, ${width} px`);
    await page.goto(at("/practice/?mode=words&words=3&lang=mix.en-1k.es-1k"));
    await page.waitForFunction(() => window.__tt && window.__tt.target);
    if (width === 390) await page.locator("#tt-stage").tap();
    await page.waitForTimeout(300);
    await page.keyboard.type(await page.evaluate(() => window.__tt.target), { delay: 60 });
    await page.waitForFunction(() => { const r = document.getElementById("tt-results"); return r && !r.hidden; });
    const run = await page.evaluate(async () => { const p = (await import("/assets/js/profiles.js")).getActive(); const s = p.sessions[p.sessions.length - 1] || {}; return { lang: s.lang, link: s.link && s.link.lang, best: Object.keys(p.testBests || {}), said: document.getElementById("tt-results").textContent }; });
    chk(run.lang === "mix.en-1k.es-1k" && run.link === "mix.en-1k.es-1k", "the run's record names the mix", JSON.stringify([run.lang, run.link]));
    chk(/Mix of English 1k and Spanish 1k/.test(run.said), "the results name its lists", run.said.slice(0, 200));
    await page.goto(at("/practice/?mode=time&duration=30&lang=mix.en-1k.es-1k&shared=1"));
    await page.waitForFunction(() => window.__tt && window.__tt.target);
    const shared = await page.evaluate(() => document.getElementById("tt-test-link-name").textContent);
    chk(shared === "Timed test, 30 seconds, a mix of English 1k and Spanish 1k", "a shared mix opens, and the line above the text names its lists", shared);
    await page.route("**/data/words/fr-1k.json*", (r) => r.abort());
    await page.goto(at("/practice/?mode=words&words=20&lang=mix.en-1k.fr-1k"));
    await page.waitForFunction(() => window.__tt && window.__tt.target);
    const en = new Set(words("en-1k"));
    const left = await page.evaluate(() => ({ text: window.__tt.target, said: document.body.textContent }));
    chk(left.text.split(" ").every((w) => en.has(w)) && /French 1k did not load, so this test uses the rest of the mix/.test(left.said), "a list that does not load is left out, and said", left.text.slice(0, 80));
    await ctx.close();
  }
  await browser.close();
} else console.log("  (no BASE_URL: the browser half is skipped)");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
