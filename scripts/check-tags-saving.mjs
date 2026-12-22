#!/usr/bin/env node
/* check-tags-saving: tags chosen before a test, your own tags, Stats by
   tag, and Save results (the owner, December 13, 2026).

     N. Node: an own tag is 1 to 16 characters, kept as "~" and its
        words; a run's tags keep the fixed ones first, then your own,
        each once, at most 8; Stats' byTag groups runs by tag.
     T. On the test: Options has Tags and Save results (on). The Tags
        dialog turns tags on, writes your own (a 17th character is
        refused), and the line above the text names them, from the
        first paint after a reload. A finished run carries them.
     C. The card's tag row offers your own tag, pressed; Stats' History
        lists it in the Tag filter and the By tag table compares.
     S. Save results off: the line above the test says so; a finished
        run changes nothing in the profile (no run, no best, no daily
        day, no lifetime count, no achievement, no coin, no mission)
        and nothing is sent (no request but a GET); the card says Not
        saved, with no Share; Turn saving on puts it back, and the next
        run is saved.
     Gm. A game round with saving off: the start screen says so; the
        profile does not change, nothing is sent, the end screen says so.
     G. Settings, After a run: Save results there, and your own tags
        listed, with Add and Remove.
     W. At 360 px a 16-character tag wraps, never cut off, in the line
        and in the dialog.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-tags-saving.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { engineReady } from "./lib/settled.mjs";
import { openOptions, openDetails } from "./lib/test-bar.mjs";
import { cleanTags, cleanOwnWords, ownTagId, isOwnTag, tagLabel, TAGS_PER_RUN } from "../src/assets/js/engine/social.js";

let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`); };

console.log("\nN. the rules, in node");
chk(cleanOwnWords("  left   hand ") === "left hand", "an own tag is trimmed, its spaces made one");
chk(cleanOwnWords("a".repeat(16)) === "a".repeat(16) && cleanOwnWords("a".repeat(17)) === "", "16 characters are kept, 17 refused");
chk(ownTagId("<b>") === "" && ownTagId("") === "" && ownTagId("night shift") === "~night shift", "markup and an empty tag are refused; a tag is kept as ~ and its words");
chk(isOwnTag("~night shift") && !isOwnTag("tired") && !isOwnTag("~"), "an own tag is told apart from a fixed one");
chk(tagLabel("~night shift") === "night shift" && tagLabel("coffee") === "after coffee", "each shows its own words");
const ct = cleanTags(["~Left hand", "tired", "~left hand", "bogus", "~a<b", "warm-up"]);
chk(JSON.stringify(ct) === JSON.stringify(["warm-up", "tired", "~Left hand"]), "a run's tags: fixed first in list order, then own, each once, nothing unknown", JSON.stringify(ct));
chk(cleanTags(["~a", "~b", "~c", "~d", "~e", "~f", "~g", "~h", "~i"]).length === TAGS_PER_RUN, `at most ${TAGS_PER_RUN} on a run`);
{
  const { byTag } = await import("../src/assets/js/stats/history.js");
  const rows = [
    { tags: ["tired"], wpm: 40, acc: 90 },
    { tags: ["tired", "~left hand"], wpm: 60, acc: 100 },
    { tags: [], wpm: 50, acc: 95 },
    { tags: ["tired"], wpm: 400, acc: 100, suspect: true },
  ];
  const g = byTag(rows);
  const t = g.find((x) => x.tag === "tired"), o = g.find((x) => x.tag === "~left hand"), n = g.find((x) => x.tag === "");
  chk(g.map((x) => x.tag).join("|") === "tired|~left hand|", "By tag: fixed, own, then no tag", JSON.stringify(g.map((x) => x.tag)));
  chk(t && t.runs === 2 && t.avg === 50 && t.best === 60 && t.acc === 95, "a tag's runs, average, best and accuracy; a flagged run left out", JSON.stringify(t));
  chk(o && o.runs === 1 && o.label === "left hand" && n && n.label === "No tag" && n.runs === 1, "a run with two tags counts under each; the untagged row", JSON.stringify([o, n]));
  chk(byTag([{ tags: [], wpm: 50, acc: 90 }]).length === 0, "no tags, no table");
}

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) {
  console.log(`\n${pass} passed, ${fail} failed   (the browser half needs BASE_URL)`);
  process.exit(fail ? 1 : 0);
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
const page = await ctx.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(String(e)));

const profileOf = (p) => p.evaluate(() => {
  const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
  let id = null;
  try { id = JSON.parse(localStorage.getItem("tt:active-profile")); } catch {}
  return ps.find((x) => x && x.id === id) || ps[0] || null;
});
const surfaceText = (p) => p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
async function load(url) {
  await page.goto(B + url, { waitUntil: "load" });
  await page.waitForSelector(".tt-char", { timeout: 15000 });
  await engineReady(page);
}
async function typeIt() {
  await page.click(".tt-stage").catch(() => {});
  const t = await surfaceText(page);
  for (const ch of t) await page.keyboard.type(ch, { delay: 70 });
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
}
async function openTags() {
  await openOptions(page);
  await page.click("#tt-tags");
  await page.waitForFunction(() => document.getElementById("tt-tags-dialog").open, null, { timeout: 5000 });
}
const setSave = (on) => page.evaluate(async (v) => {
  const m = await import("/assets/js/profiles.js");
  m.updateActive((p) => { p.preferences = { ...(p.preferences || {}), saveResults: v }; return p; });
}, on);
const flags = () => page.evaluate(() => {
  const f = document.getElementById("tt-flags");
  const s = document.getElementById("tt-flags-save");
  const t = document.getElementById("tt-flags-tags");
  return { shown: !!f && !f.hidden, save: !!s && !s.hidden, tags: !!t && !t.hidden ? t.textContent.replace(/\s+/g, " ").trim() : "" };
});

/* ---- T ---- */
console.log("\nT. tags before a test");
await load("/practice/?mode=words&words=10");
chk(!(await flags()).shown, "a fresh profile shows no line above the test");
await openOptions(page);
const rows = await page.evaluate(() => ({
  tags: !!document.getElementById("tt-tags") && !!document.getElementById("tt-tags").offsetParent,
  word: (document.getElementById("tt-tags-word") || {}).textContent,
  save: (document.getElementById("tt-save") || {}).getAttribute && document.getElementById("tt-save").getAttribute("aria-checked"),
}));
chk(rows.tags && rows.word === "none", "Options has Tags, none on", JSON.stringify(rows));
chk(rows.save === "true", "and Save results, on");
await page.keyboard.press("Escape");
await openTags();
const offered = await page.$$eval("#tt-tags-rows [data-tag]", (els) => els.map((b) => b.dataset.tag));
chk(offered.length === 8 && offered.includes("tired"), "the dialog lists the tags offered", offered.join());
await page.click('#tt-tags-rows [data-tag="tired"]');
await page.fill("#tt-tags-new", "Left hand");
await page.click("#tt-tags-add");
await page.fill("#tt-tags-new", "");
await page.type("#tt-tags-new", "abcdefghijklmnopq");
chk((await page.inputValue("#tt-tags-new")).length === 16, "the field takes 16 characters, no more");
await page.evaluate(() => { const i = document.getElementById("tt-tags-new"); i.removeAttribute("maxlength"); i.value = "abcdefghijklmnopq"; });
await page.click("#tt-tags-add");
chk(/1 to 16/.test(await page.textContent("#tt-tags-status")), "a 17-character tag is refused, with the reason", await page.textContent("#tt-tags-status"));
let pT = await profileOf(page);
chk(JSON.stringify(pT.preferences.runTags) === JSON.stringify(["tired", "~Left hand"]), "the tags on are saved", JSON.stringify(pT.preferences.runTags));
chk(JSON.stringify(pT.preferences.ownTags) === JSON.stringify(["~Left hand"]), "your own tag is kept", JSON.stringify(pT.preferences.ownTags));
chk(await page.$eval('#tt-tags-rows [data-tag="~Left hand"]', (b) => b.getAttribute("aria-checked")) === "true", "and shows on in the list, with Remove beside it");
await page.click("#tt-tags-close");
let f = await flags();
chk(f.shown && f.tags === "Tags: tired, Left hand. Change tags" && !f.save, "the line above the text names them", JSON.stringify(f));
const firstPaint = await (async () => {
  await page.goto(B + "/practice/?mode=words&words=10", { waitUntil: "commit" });
  await page.waitForSelector("#tt-stage", { state: "attached", timeout: 15000 });
  return page.evaluate(() => { const t = document.getElementById("tt-flags-tags"); return { line: !document.getElementById("tt-flags").hidden, text: t && !t.hidden ? t.textContent : "" }; });
})();
chk(firstPaint.line && /Tags: tired, Left hand\./.test(firstPaint.text), "and in the first paint after a reload", JSON.stringify(firstPaint));
await page.waitForSelector(".tt-char", { timeout: 15000 });
await engineReady(page);
await typeIt();
pT = await profileOf(page);
const run1 = pT.sessions[0];
chk(run1 && JSON.stringify(run1.tags) === JSON.stringify(["tired", "~Left hand"]) && run1.tagsAt === run1.at, "a finished run carries them, stamped", JSON.stringify(run1 && { tags: run1.tags, tagsAt: run1.tagsAt, at: run1.at }));

/* ---- C ---- */
console.log("\nC. the card and Stats");
await openDetails(page);
await page.waitForSelector("#tt-run-tags [data-tag]", { state: "attached", timeout: 5000 });
const chip = await page.$$eval("#tt-run-tags [data-tag]", (els) => els.map((b) => ({ id: b.dataset.tag, on: b.getAttribute("aria-pressed"), text: b.textContent })));
chk(chip.some((c) => c.id === "~Left hand" && c.on === "true" && c.text === "Left hand"), "the card's list of tags offers your own tag, pressed", JSON.stringify(chip.filter((c) => c.on === "true")));
await page.evaluate(async () => {
  const prof = await import("/assets/js/profiles.js");
  prof.updateActive((p) => {
    const t = (d) => new Date(Date.now() - d * 60000).toISOString();
    p.sessions.push({ id: "s_gate_a", at: t(10), mode: "time", duration: 30, wpm: 50, raw: 52, acc: 97, cons: 70, chars: 120, correctChars: 117, errors: 3, lang: "english", tags: ["~Left hand"], tagsAt: t(9) });
    p.sessions.push({ id: "s_gate_b", at: t(20), mode: "time", duration: 30, wpm: 44, raw: 47, acc: 95, cons: 66, chars: 110, correctChars: 105, errors: 5, lang: "english" });
    return p;
  });
});
await page.goto(B + "/stats/#history", { waitUntil: "load" });
await page.waitForSelector('#history-root [data-filter="tag"]', { timeout: 15000 });
const tagOpts = await page.$$eval('#history-root [data-filter="tag"] option', (os) => os.map((o) => o.value));
chk(JSON.stringify(tagOpts) === JSON.stringify(["", "tired", "~Left hand"]), "History's Tag filter lists your own tag after the fixed ones", JSON.stringify(tagOpts));
const by = await page.evaluate(() => {
  const box = document.querySelector("#history-root [data-history-bytag]");
  return { shown: !!box && !box.hidden, rows: [...document.querySelectorAll("#history-root [data-bytag-body] tr")].map((r) => [...r.cells].map((c) => c.textContent.trim())) };
});
chk(by.shown && by.rows.length === 3, "the By tag table shows, a row a tag and one for no tag", JSON.stringify(by));
chk(by.rows[1] && by.rows[1][0] === "Left hand" && by.rows[1][1] === "2" && by.rows[2][0] === "No tag" && by.rows[2][1] === "1", "your own tag by its words, with its runs counted", JSON.stringify(by.rows));
const mainRows = await page.$$eval("#history-root [data-history-table] tbody tr[data-history-id]", (r) => r.length);
chk(mainRows === 3, "the runs table still lists every run", String(mainRows));
await page.selectOption('#history-root [data-filter="tag"]', "~Left hand");
chk((await page.textContent("#history-root [data-history-count]")) === "2 of 3 runs", "filtering by your own tag keeps its runs");

/* ---- S ---- */
console.log("\nS. Save results off");
await load("/practice/?mode=words&words=10");
await openOptions(page);
await page.click("#tt-save");
chk(await page.$eval("#tt-save", (b) => b.getAttribute("aria-checked")) === "false", "the switch in Options turns it off");
chk((await profileOf(page)).preferences.saveResults === false, "and saves that");
await page.keyboard.press("Escape");
f = await flags();
chk(f.shown && f.save, "the line above the test says results are not being saved", JSON.stringify(f));
chk(/Results are not being saved\./.test(await page.textContent("#tt-flags-save")), "in plain words");
await load("/practice/?mode=words&words=10");
const before = await profileOf(page);
const sent = [];
page.on("request", (r) => { if (r.method() !== "GET") sent.push(r.method() + " " + r.url()); });
const idbBefore = await page.evaluate(async () => { try { const m = await import("/assets/js/engine/replay-store.js"); return (await m.list()).length; } catch (e) { return "x"; } });
await typeIt();
await page.waitForTimeout(1500);
const after = await profileOf(page);
const differ = Object.keys({ ...before, ...after }).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]));
chk(differ.length === 0, "a run with saving off changes nothing in the profile", differ.join(", "));
chk(after.sessions.length === before.sessions.length && JSON.stringify(after.daily) === JSON.stringify(before.daily) && JSON.stringify(after.lifetime) === JSON.stringify(before.lifetime), "no run, no day of activity, no lifetime count");
chk(JSON.stringify(after.testBests || null) === JSON.stringify(before.testBests || null) && JSON.stringify(after.achievements || null) === JSON.stringify(before.achievements || null) && JSON.stringify(after.depot || null) === JSON.stringify(before.depot || null), "no best, no achievement, no coin");
const idbAfter = await page.evaluate(async () => { try { const m = await import("/assets/js/engine/replay-store.js"); return (await m.list()).length; } catch (e) { return "x"; } });
chk(idbAfter === idbBefore, "no replay kept", `${idbBefore} -> ${idbAfter}`);
chk(sent.length === 0, "nothing is sent: no request but a GET", sent.join(" | "));
const card = await page.evaluate(() => ({ head: (document.getElementById("tt-save-off") || {}).textContent || "", share: !!document.getElementById("tt-share"), on: !!document.getElementById("tt-save-on"), tags: !!document.getElementById("tt-run-tags") }));
chk(card.head === "Not saved" && card.on, "the card is headed Not saved, with Turn saving on", JSON.stringify(card));
chk(!card.share && !card.tags, "and has no Share and no tags");
await page.click("#tt-save-on");
chk((await profileOf(page)).preferences.saveResults === true, "Turn saving on puts it back");
chk(!(await flags()).save, "and the line goes");
await load("/practice/?mode=words&words=10");
const n0 = (await profileOf(page)).sessions.length;
await typeIt();
chk((await profileOf(page)).sessions.length === n0 + 1, "the next run is saved");

/* ---- Gm ---- */
console.log("\nGm. a game round with saving off");
{
  await setSave(false);
  await page.goto(B + "/practice/star-shooter/?mode=classic", { waitUntil: "load" });
  chk(await page.evaluate(() => { const l = document.getElementById("gx-save-off"); return !!l && !l.hidden && /Results are not being saved\./.test(l.textContent); }), "the game's start screen says results are not being saved");
  const before = await profileOf(page);
  const sent = [];
  const onReq = (r) => { if (r.method() !== "GET") sent.push(r.method() + " " + r.url()); };
  page.on("request", onReq);
  await page.evaluate(() => { window.__ttGameRate = 3; });
  await page.click("#game-start");
  const t0 = Date.now();
  while (Date.now() - t0 < 8000) {
    const st = await page.evaluate(() => (window.__ttGame ? window.__ttGame.snapshot() : null));
    if (!st || st.state !== "play") { await page.waitForTimeout(50); if (st && st.state === "end") break; continue; }
    const rock = st.target ? st.rocks.find((x) => x.text === st.target) : st.rocks.slice().sort((x, y) => y.p - x.p)[0];
    const text = rock ? (st.target ? rock.text.slice(st.buffer.length) : rock.text) : "";
    if (text) await page.keyboard.type(text, { delay: 10 }); else await page.waitForTimeout(60);
    if ((st.right || 0) >= 30) break;
  }
  if ((await page.evaluate(() => window.__ttGame.state)) === "play") { await page.keyboard.press("Escape"); await page.waitForTimeout(300); await page.click("#gx-quit"); }
  await page.waitForFunction(() => window.__ttGame && window.__ttGame.state === "end", null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1200);
  page.off("request", onReq);
  const after = await profileOf(page);
  const differ = Object.keys({ ...before, ...after }).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]));
  chk(differ.length === 0, "a round with saving off changes nothing in the profile: no best, no daily count, no mission, no achievement", differ.join(", "));
  chk(sent.length === 0, "and nothing is sent: no Service, no site totals, no board", sent.join(" | "));
  const note = await page.evaluate(() => { const n = document.getElementById("gx-end-note"); return n && !n.hidden ? n.textContent : ""; });
  chk(/Save results is off, so this round is not saved and counts toward nothing\./.test(note), "the end screen says so", note);
  await setSave(true);
}

/* ---- G ---- */
console.log("\nG. Settings");
await page.goto(B + "/settings/after-a-run/", { waitUntil: "load" });
await page.waitForSelector("#pref-saveResults", { state: "attached", timeout: 10000 });
chk(await page.$eval("#pref-saveResults", (i) => i.checked), "Settings, After a run, has Save results, on");
await page.waitForSelector("#own-tags .own-tag-row", { timeout: 10000 });
chk((await page.$$eval("#own-tags .own-tag-row .glist__label", (l) => l.map((x) => x.textContent))).join() === "Left hand", "and lists your own tags");
await page.fill("#own-tag-new", "night shift");
await page.click("#own-tag-add");
let own = (await profileOf(page)).preferences.ownTags;
chk(JSON.stringify(own) === JSON.stringify(["~Left hand", "~night shift"]), "Add keeps another", JSON.stringify(own));
await page.click('#own-tags [data-remove="~Left hand"]');
const pG = await profileOf(page);
chk(JSON.stringify(pG.preferences.ownTags) === JSON.stringify(["~night shift"]) && !pG.preferences.runTags.includes("~Left hand"), "Remove takes one off the list and off the runs to come", JSON.stringify(pG.preferences));
chk(pG.sessions.some((s) => (s.tags || []).includes("~Left hand")), "runs that carry it keep it");
await page.click("#pref-saveResults", { force: true }).catch(async () => { await page.click('label:has(#pref-saveResults)'); });
await page.waitForTimeout(300);
chk((await profileOf(page)).preferences.saveResults === false, "the switch in Settings turns saving off");

/* ---- W ---- */
console.log("\nW. a long tag wraps");
await page.setViewportSize({ width: 360, height: 800 });
await page.evaluate(async () => {
  const m = await import("/assets/js/personal.js");
  m.addOwnTag("Wwwwwwwwwwwwwwww", true);
});
await load("/practice/?mode=words&words=10");
const wrap = await page.evaluate(() => {
  const f = document.getElementById("tt-flags");
  return { w: f.scrollWidth, cw: f.clientWidth, right: f.getBoundingClientRect().right, vw: innerWidth, docw: document.documentElement.scrollWidth };
});
chk(wrap.w <= wrap.cw + 1 && wrap.right <= wrap.vw + 1 && wrap.docw <= wrap.vw, "the line wraps at 360 px, nothing cut off or wider than the page", JSON.stringify(wrap));
await openTags();
const dl = await page.evaluate(() => [...document.querySelectorAll("#tt-tags-rows .glist__label")].map((l) => ({ t: l.textContent, over: l.scrollWidth > l.clientWidth + 1, cut: getComputedStyle(l).textOverflow === "ellipsis" })).filter((x) => x.over || x.cut));
chk(dl.length === 0, "and in the dialog every tag is whole", JSON.stringify(dl));

chk(errs.length === 0, "no page errors", errs.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
