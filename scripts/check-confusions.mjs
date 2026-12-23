#!/usr/bin/env node
/* Release 260: drills from your own mistakes (engine/confusions.js; the
   learning audit, B9, accepted by the owner on December 1, 2026).

   Node (no build):
     A. The floor: a pair is offered at CONFUSION_FLOOR slips, either way
        round summed, and not one under it; most first.
     B. Case slips and Shift slips are left out: r for R, 1 for !, and
        nothing but letters makes a pair; a capital typed as another
        letter counts for the two letters.
     C. The tags, on QWERTY and on Dvorak: neighbor keys, the same finger
        on another row, the same finger of the other hand (mirror).
     D. The drill: each pair's two letters in contrast, words that hold
        both, words that alternate the hands for a mirror pair; every
        word through the word filter; only letters opened in Training
        when they are given; an address's pairs checked.
     E. Seeded: the same pairs and seed give the same text, another seed
        another.
     F. A run's pairs: only the pairs its own slips belong to, at the
        floor counted with the whole map.
     J. Old slips fade (release 272): a count halves every 30 days since
        the pair last slipped; pairs rank by the faded count and the
        floor is on it, so a mended pair drops out; a pair from before
        counts as of December 1, 2026; a run marks each slip's day and
        keeps only the pairs the counts hold.
   Browser (BASE_URL; GT_ACCOUNTS=1 for the build with accounts):
     G. Stats: Keys you mix up in Errors, each pair a link to its drill,
        and none long mended; a key's detail offers "Practice r against
        t", and a key whose pair is long mended offers none.
     H. The drill's page: the words of the drill, the same text again on
        a restart and on a reload, typed as practice with no best.
     I. The results card: after a run whose slip makes a pair at the
        floor, Practice the keys you mixed up in Details, and the day of
        the slip kept (release 272); none after a clean run. No page
        errors.

   Usage: node scripts/check-confusions.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-confusions.mjs */
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";
import { readFileSync } from "node:fs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}

const C = await mod("src/assets/js/engine/confusions.js");
const { BLOCKED_EN } = await mod("src/assets/js/engine/wordfilter.js");
const listOf = (id) => { const j = JSON.parse(readFileSync(resolve(ROOT, `src/data/words/${id}.json`), "utf8")); return Array.isArray(j) ? j : j.words; };
const en5k = listOf("en-5k");
/* The day every undated pair counts as last slipped on (release 272):
   the checks below that are not about fading are pinned to it, so they
   do not change as the calendar moves. */
const T = { today: C.SHIP_DAY };

console.log("## A. The floor");
{
  const F = C.CONFUSION_FLOOR;
  chk(F === 5, "the floor is 5 slips", F);
  const map = { r: { t: F - 2 }, t: { r: 2 }, e: { i: F - 1 }, d: { k: 9 } };
  const rows = C.confusionPairs(map, T);
  chk(JSON.stringify(rows.map((p) => [p.id, p.n])) === JSON.stringify([["dk", 9], ["rt", F]]), "both ways summed; at the floor in, under it out; most first", JSON.stringify(rows.map((p) => [p.id, p.n])));
  chk(C.confusionPairs({ e: { i: F - 1 } }, T).length === 0, "a pair one under the floor is not offered");
  chk(C.confusionPairs(map, { ...T, max: 1 }).length === 1, "max cuts the list");
  chk(C.confusionPairs(map, { ...T, allowed: "rtea" }).map((p) => p.id).join() === "rt", "allowed keeps pairs of allowed letters only");
  chk(C.confusionPairs(null).length === 0 && C.confusionPairs([]).length === 0 && C.confusionPairs({ r: 5 }).length === 0, "a map of the wrong shape gives none");
}

console.log("\n## B. Case and Shift slips");
{
  const map = { r: { R: 40 }, R: { r: 40 }, "1": { "!": 30 }, ";": { ":": 30 }, e: { "3": 20, " ": 9 }, T: { r: 3 }, t: { R: 3 } };
  const rows = C.confusionPairs(map, T);
  chk(JSON.stringify(rows.map((p) => [p.id, p.n])) === JSON.stringify([["rt", 6]]), "r for R, 1 for !, ; for :, a digit and space make no pair; T typed as r counts for r and t", JSON.stringify(rows));
  chk(C.parsePairs("rR,ee,r1,rt,TR,ei,dk,sw").join() === "rt,ei,dk", "an address's pairs: two different letters, folded, none twice, at most three", C.parsePairs("rR,ee,r1,rt,TR,ei,dk,sw").join());
  chk(C.drillHref(["rt", "ei"]) === "/practice/?practice=confusions&pairs=rt,ei", "the drill's address", C.drillHref(["rt", "ei"]));
}

console.log("\n## C. The tags");
{
  const t = (a, b, L) => C.pairTags(a, b, L).join("+") || "other";
  const want = [
    ["qwerty", "r", "t", "neighbor"], ["qwerty", "e", "d", "finger+neighbor"], ["qwerty", "e", "c", "finger"],
    ["qwerty", "d", "k", "mirror"], ["qwerty", "e", "i", "mirror"], ["qwerty", "a", "m", "other"],
    ["dvorak", "e", "u", "neighbor"], ["dvorak", "e", "t", "mirror"], ["dvorak", "o", "n", "mirror"],
    ["dvorak", "e", "j", "finger+neighbor"], ["dvorak", "p", "k", "finger"], ["dvorak", "e", "d", "other"],
  ];
  for (const [L, a, b, w] of want) chk(t(a, b, L) === w, `${L}: ${a} and ${b} are ${w}`, t(a, b, L));
  chk(C.pairCause("e", "d", "qwerty") === "finger" && C.pairCause("a", "m") === "other", "the cause is the first tag");
  const rows = C.confusionPairs({ e: { t: 6 } }, { ...T, layout: "dvorak" });
  chk(rows[0] && rows[0].cause === "mirror", "a pair is tagged on the layout asked for", JSON.stringify(rows));
}

console.log("\n## D. The drill");
{
  const text = C.confusionDrill(["rt", "ei", "dk"], en5k, { seed: 7 });
  const words = text.split(" ");
  chk(words.length >= 24 && words.length <= C.DRILL_WORDS, "a short run of words", words.length);
  chk(words.every((w) => /^\p{L}+$/u.test(w)), "letters only");
  for (const [a, b] of [["r", "t"], ["e", "i"], ["d", "k"]]) {
    chk(words.includes(a + b) && words.includes(b + a), `${a} and ${b} in contrast`);
    chk(words.filter((w) => w.length > 3 && w.includes(a) && w.includes(b)).length >= 3, `words that hold both ${a} and ${b}`);
  }
  const { keyCellFor } = await mod("src/assets/js/engine/layouts.js");
  const hand = (c) => { const f = keyCellFor(c, "qwerty").finger; return f <= 4 ? "L" : "R"; };
  const alt = (w) => [...w].every((c, i) => i === 0 || hand(c) !== hand(w[i - 1]));
  chk(words.some((w) => w.length >= 3 && (w.includes("d") || w.includes("k")) && !(w.includes("d") && w.includes("k")) && alt(w)), "a mirror pair gets words that alternate the hands");
  const plain = C.confusionDrill(["rt"], en5k, { seed: 7 }).split(" ");
  chk(!plain.some((w) => w.length >= 3 && !w.includes("r") && !w.includes("t")), "a neighbor pair has no words without its letters");
  /* The filter: a blocked word with two letters of its own, put first in
     the list, never comes out. */
  const bad = [...BLOCKED_EN].find((w) => /^[a-z]{4,8}$/.test(w) && new Set(w).size >= 3);
  const pair = [bad[0], [...bad].find((c) => c !== bad[0])].join("");
  const filtered = C.confusionDrill([pair], [bad, bad, ...en5k], { seed: 3 }).split(" ");
  chk(!!bad && !filtered.includes(bad), "the word filter holds", pair);
  const letters = "asdfjklertui";
  const tr = C.confusionDrill(["rt", "ei", "dk"], en5k, { seed: 2, allowed: letters }).split(" ");
  chk(tr.length > 0 && tr.every((w) => [...w].every((c) => letters.includes(c))), "in Training, only the letters opened", tr.join(" ").slice(0, 120));
  chk(C.confusionDrill(["rt"], en5k, { allowed: "asdfjkl" }) === "", "a pair with a letter not opened is left out");
  chk(C.confusionDrill(["xx", "r"], en5k) === "", "no pair to drill gives no text");
  const few = C.confusionDrill(["qz"], en5k, { seed: 1 }).split(" ");
  chk(few.includes("qz") && few.some((w) => w.length > 2 && w.includes("q")) && few.some((w) => w.length > 2 && w.includes("z")), "a pair with few words holding both gets a word with each", few.join(" ").slice(0, 120));
}

console.log("\n## E. Seeded");
{
  const seed = C.seedOf("rt,ei|en|qwerty");
  chk(seed === C.seedOf("rt,ei|en|qwerty") && seed !== C.seedOf("rt,ei|en|dvorak"), "the seed is the address's");
  const a = C.confusionDrill(["rt", "ei"], en5k, { seed });
  const b = C.confusionDrill(["rt", "ei"], en5k, { seed });
  const c = C.confusionDrill(["rt", "ei"], en5k, { seed: seed + 1 });
  chk(a === b && a.length > 0, "the same seed gives the same text");
  chk(a !== c, "another seed gives another text");
}

console.log("\n## F. A run's pairs");
{
  const map = { r: { t: 4 }, t: { r: 1 }, e: { i: 9 }, s: { a: 2 } };
  const run = C.runPairs([["t", "r", 1], ["s", "a", 1], ["E", "e", 1]], map, T);
  chk(run.map((p) => p.id).join() === "rt", "only the run's own pairs, at the floor with the whole map", JSON.stringify(run));
  chk(C.runPairs([], map, T).length === 0 && C.runPairs(null, map, T).length === 0, "a run with no slip has none");
  chk(C.pairsForKey(map, "R", T).map((p) => p.id).join() === "rt", "a key's pairs, either case");
}

console.log("\n## J. Old slips fade (release 272)");
{
  const D = C.SHIP_DAY, H = C.HALF_LIFE_DAYS;
  chk(H === 30, "a count halves every 30 days", H);
  chk(D === Math.floor(Date.UTC(2026, 11, 1) / 86400000), "an undated pair counts as last slipped on December 1, 2026", D);
  chk(C.fadedCount(12, D, D) === 12 && C.fadedCount(12, D, D + H) === 6 && C.fadedCount(12, D, D + 2 * H) === 3, "12 slips weigh 12 today, 6 a month on, 3 two months on");
  chk(C.fadedCount(12, D + 5, D) === 12, "a day after today (a clock that ran fast) counts as today");
  /* Ranked by the faded count: 20 old slips below 8 new ones. */
  const map = { r: { t: 20 }, e: { i: 8 }, d: { k: 12 } };
  const last = { r: { t: D }, e: { i: D + 90 }, d: { k: D + 60 } };
  const rows = C.confusionPairs(map, { last: { ...last, e: { i: D + 120 } }, today: D + 120 });
  chk(JSON.stringify(rows.map((p) => p.id)) === JSON.stringify(["ei"]), "a mended pair drops out: 20 slips four months old (1.25) and 12 two months old (3) are under the floor, 8 today stay", JSON.stringify(rows.map((p) => [p.id, p.n, +p.w.toFixed(2)])));
  const mid = C.confusionPairs(map, { last, today: D + 60 });
  chk(JSON.stringify(mid.map((p) => [p.id, p.n])) === JSON.stringify([["dk", 12], ["ei", 8], ["rt", 20]]), "ranked by the faded count, not the raw one: 12 and 8 slipped today, 20 two months ago weigh 5", JSON.stringify(mid.map((p) => [p.id, p.n, +p.w.toFixed(2)])));
  chk(mid.every((p) => Number.isInteger(p.n) && p.w <= p.n && typeof p.last === "number"), "each pair keeps its raw count, its faded count and its last day");
  /* Both ways round: the later day of the two is the pair's. */
  const both = C.confusionPairs({ r: { t: 6 }, t: { r: 4 } }, { last: { r: { t: D }, t: { r: D + 40 } }, today: D + 40 });
  chk(both.length === 1 && both[0].last === D + 40 && both[0].w === 10, "a pair's day is the later of its two ways round, and the whole count is that recent", JSON.stringify(both));
  /* No day: counted as of SHIP_DAY, so nothing vanishes at once. */
  const undated = C.confusionPairs({ r: { t: 10 } }, { today: D });
  chk(undated.length === 1 && undated[0].w === 10 && undated[0].last === D, "a pair from before has no day and keeps its whole count on the day the release ships");
  chk(C.confusionPairs({ r: { t: 10 } }, { today: D + H + 1 }).length === 0, "and fades from then like any other");
  /* A run's pairs and a key's pairs fade the same way. */
  chk(C.runPairs([["r", "t", 1]], map, { last, today: D + 90 }).length === 0, "a run's slip of a mended pair offers no drill until it is a habit again");
  chk(C.pairsForKey(map, "d", { last, today: D + 60 }).map((p) => p.id).join() === "dk", "a key's pairs fade too");
  /* What the recorder writes (engine/typed-instead.js). */
  const TI = await mod("src/assets/js/engine/typed-instead.js");
  const typed = TI.addTyped({ r: { t: 4 } }, [["r", "t", 1], ["e", "i", 2]]);
  const days = TI.addDays({ r: { t: D }, q: { w: D } }, [["r", "t", 1], ["e", "i", 2]], D + 7, typed);
  chk(JSON.stringify(days) === JSON.stringify({ r: { t: D + 7 }, e: { i: D + 7 } }), "a run marks the day of each slip, and keeps only the pairs the counts hold", JSON.stringify(days));
  chk(JSON.stringify(TI.addDays(days, [["r", "t", 1]], D + 2, typed)) === JSON.stringify(days), "an earlier day never replaces a later one");
  chk(TI.dayNumber(Date.UTC(2026, 11, 1, 23, 59)) === D && TI.dayNumber(Date.UTC(2026, 11, 2)) === D + 1, "a day number is a day in UTC");
}

/* ------------------------------------------------------------------ */
const B = process.env.BASE_URL;
if (!B) {
  console.log("\n(no BASE_URL: the browser half, G to I, is skipped)");
} else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce", timezoneId: "UTC" });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
  /* The counts, each dated today unless `days` says otherwise (release
     272: a count fades with the time since its last slip). */
  const seed = (map, days = null) => p.evaluate(async ([m, d]) => {
    const { updateActive } = await import("/assets/js/profiles.js");
    const today = Math.floor(Date.now() / 86400000);
    const dated = Object.fromEntries(Object.entries(m).map(([a, r]) => [a, Object.fromEntries(Object.keys(r).map((b) => [b, (d && d[a] && d[a][b]) || today]))]));
    updateActive((pr) => { pr.typedInstead = m; pr.typedInsteadDay = dated; return pr; });
  }, [map, days]);
  const todayNow = () => Math.floor(Date.now() / 86400000);

  console.log("\n## G. Stats");
  await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await p.evaluate(() => { try { localStorage.clear(); } catch {} });
  await p.goto(B + "/practice/", { waitUntil: "networkidle" });
  /* d and k: 40 slips, the last five months ago, weigh 1.25 now. */
  await seed({ r: { t: 6, R: 30 }, t: { r: 2 }, e: { i: 5 }, a: { s: 4 }, d: { k: 40 } }, { d: { k: todayNow() - 150 } });
  await p.goto(B + "/stats/#errors", { waitUntil: "networkidle" });
  await p.waitForFunction(() => { const m = document.getElementById("mix-ups"); return m && !m.hidden; }, null, { timeout: 15000 }).catch(() => {});
  const line = await p.evaluate(() => {
    const m = document.getElementById("mix-ups");
    return { hidden: m ? m.hidden : null, label: (m && m.querySelector(".mix-ups__label") || {}).textContent, drawn: m ? [...m.querySelectorAll("[data-pair]")].map((a) => a.textContent.trim()) : [], all: m && m.querySelector(".mix-ups__all") ? m.querySelector(".mix-ups__all").getAttribute("href") : "", links: m ? [...m.querySelectorAll("[data-pair]")].map((a) => [a.dataset.pair, a.getAttribute("href"), a.getAttribute("aria-label")]) : [] };
  });
  chk(line.hidden === false && line.label === "Keys you mix up", "Errors: the line Keys you mix up", JSON.stringify(line));
  chk(JSON.stringify(line.links.map((l) => [l.at(0), l.at(1)])) === JSON.stringify([["r and t", "/practice/?practice=confusions&pairs=rt"], ["e and i", "/practice/?practice=confusions&pairs=ei"]]), "each pair at the floor a link to its drill, most first; none under the floor, of case, or long mended (release 272)", JSON.stringify(line.links));
  chk(line.links.every((l) => l[2] && l[2].includes(l[0])), "each link's name holds its words");
  chk(JSON.stringify(line.drawn) === JSON.stringify(["rt6", "ei5"]) || JSON.stringify(line.drawn) === JSON.stringify(["rt6", "ie5"]), "each pair is drawn as the key wanted, the key pressed and how often, that way round", JSON.stringify(line.drawn));
  chk(line.all === "/practice/?practice=confusions&pairs=rt,ei", "with two pairs, one button drills both", line.all);

  await p.goto(B + "/stats/#keys-and-fingers", { waitUntil: "networkidle" });
  await p.waitForSelector("#kb-svg rect[data-ch]", { timeout: 15000 });
  await p.locator('#kb-svg rect[data-ch="r"]').first().click({ force: true });
  const key = await p.evaluate(() => { const a = document.querySelector("#kb-detail [data-key-confusion]"); return a ? [a.textContent, a.getAttribute("href")] : null; });
  await p.locator('#kb-svg rect[data-ch="d"]').first().click({ force: true });
  const mended = await p.evaluate(() => !!document.querySelector("#kb-detail [data-key-confusion]"));
  chk(!mended, "a key whose pair is long mended offers no drill (release 272)");
  chk(JSON.stringify(key) === JSON.stringify(["Practice r against t", "/practice/?practice=confusions&pairs=rt"]), "a key's detail: Practice r against t", JSON.stringify(key));
  await p.locator('#kb-svg rect[data-ch="a"]').first().click({ force: true });
  const none = await p.evaluate(() => !!document.querySelector("#kb-detail [data-key-confusion]"));
  chk(!none, "a key under the floor offers no drill");

  console.log("\n## H. The drill's page");
  const textNow = () => p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  const ready = async () => {
    await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
    await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  };
  await p.goto(B + "/practice/?practice=confusions&pairs=rt,ei", { waitUntil: "networkidle" });
  await ready();
  const t1 = await textNow();
  const ws = t1.split(" ");
  chk(ws.includes("rt") && ws.includes("ei") && ws.some((w) => w.length > 3 && w.includes("r") && w.includes("t")), "the page types the drill: contrast and words that hold both", t1.slice(0, 120));
  await p.evaluate(() => window.ttRestart && window.ttRestart());
  await ready();
  const t2 = await textNow();
  await p.reload({ waitUntil: "networkidle" });
  await ready();
  const t3 = await textNow();
  chk(t1 === t2 && t1 === t3, "a restart and a reload give the same text");
  await p.click(".tt-stage").catch(() => {});
  await p.keyboard.type(t1, { delay: 15 });
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
  await p.waitForTimeout(400);
  const after = await p.evaluate(async () => {
    const pr = (await import("/assets/js/profiles.js")).getActive();
    return { pr: (document.querySelector("#tt-results .results__pr") || {}).textContent || "", bests: Object.keys(pr.testBests || {}).length, runs: (pr.sessions || []).length };
  });
  chk(after.runs === 1 && after.bests === 0 && !after.pr, "the drill is recorded as practice, with no personal best", JSON.stringify(after));

  console.log("\n## I. The results card");
  async function typeRun({ slip }) {
    await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "networkidle" });
    await ready();
    const t = await textNow();
    let at = -1, wrong = "";
    if (slip) {
      at = [...t].findIndex((c, i) => i > 0 && /[a-z]/.test(c) && t[i + 1] !== undefined);
      wrong = "qzjxv".split("").find((c) => c !== t[at] && c !== t[at + 1] && c !== t[at - 1]);
      /* One slip short of the floor, so this run's slip makes it. */
      await seed({ [t[at]]: { [wrong]: C.CONFUSION_FLOOR - 1 } });
    }
    await p.click(".tt-stage").catch(() => {});
    for (let i = 0; i < t.length; i++) {
      if (i === at) { await p.keyboard.type(wrong, { delay: 20 }); await p.keyboard.press("Backspace"); }
      await p.keyboard.type(t[i], { delay: 20 });
    }
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
    await p.waitForTimeout(400);
    const id = slip ? [t[at], wrong].sort().join("") : "";
    const href = await p.evaluate(() => { const a = document.getElementById("tt-practice-confusions"); return a ? [a.textContent.trim(), a.getAttribute("href")] : null; });
    const day = slip ? await p.evaluate(async ([a, b]) => {
      const pr = (await import("/assets/js/profiles.js")).getActive();
      return pr.typedInsteadDay && pr.typedInsteadDay[a] ? pr.typedInsteadDay[a][b] : null;
    }, [t[at], wrong]) : null;
    return { id, href, day };
  }
  const slipped = await typeRun({ slip: true });
  chk(slipped.day === todayNow(), "the run marks the day of its slip (release 272)", JSON.stringify(slipped));
  chk(slipped.href && slipped.href[0] === "Practice the keys you mixed up" && slipped.href[1] === `/practice/?practice=confusions&pairs=${slipped.id}`, "a slip that makes a pair at the floor: Practice the keys you mixed up, in Details", JSON.stringify(slipped));
  await seed({});
  const clean = await typeRun({ slip: false });
  chk(clean.href === null, "a clean run offers none", JSON.stringify(clean));
  chk(errs.length === 0, "no page errors", errs.join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
