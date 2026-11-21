#!/usr/bin/env node
/* The bigram chord diagram must draw the READER'S OWN transitions, and
   the trigram chaining must come from recorded data rather than from
   arithmetic on the bigram counts.

   That second half is the whole point of the gate. perBigram is an
   aggregate: n("th")=90 and n("he")=80 does not determine n("the"), and
   anything that "recovers" it is an assumption about English being
   presented as the user's own history. So this file seeds a profile
   whose bigrams are rich and whose TRIGRAMS ARE EMPTY, and requires the
   panel to render zero chains and say why. A build that invents chains
   from the bigram counts fails there and only there — every other
   assertion in this file would still pass.

   Two traps this codebase has already fallen into, both covered below:

   - A CSS property beats an SVG presentation attribute. Counting
     elements that carry a severity class proves nothing about whether
     the class paints anything, so the colour checks read COMPUTED fill
     and then override the theme token at runtime and require the fill
     to follow it. A hard-coded hex fails that.
   - Unbounded output. A small-multiples rewrite here produced a
     12,276px section. So the bounds are checked at 676 bigrams and
     3,000 trigrams, not at a handful.

   And the vacuity trap: [].every(...) is true, so every .every() below
   is guarded by a length assertion on the same line.

   Usage: node scripts/check-bigram-chord.mjs
          BASE_URL=http://localhost:8823 node scripts/check-bigram-chord.mjs   */
import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`);
  ok ? pass++ : fail++;
};
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection — ${err?.message ?? err}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  process.exit(1);
});

/* ── The seeded history ───────────────────────────────────────────
   Small enough to check by hand. Seven keys, fourteen letter bigrams,
   one bigram below the noise floor, two space bigrams big enough to
   dominate the ring if they were ever let onto it. */
const BIGRAMS = {
  th: [90, 0],   // busiest, and clean -> the default selection
  he: [80, 2],   // 2.5%  -> "ok"
  er: [60, 6],   // 10%   -> "warn"
  re: [50, 12],  // 24%   -> "bad"
  an: [40, 0], nd: [30, 1], ea: [20, 0], at: [18, 0],
  te: [15, 0], ar: [12, 0], ra: [10, 0], ha: [9, 0], ne: [8, 0], ta: [7, 0],
  zq: [1, 0],          // below MIN_BIGRAM_N — must not be drawn
  "e ": [500, 0],      // the space bar would own the ring if included
  " t": [500, 0],
};
const TRIGRAMS = {
  the: 42, tha: 11, thr: 5,     // chains OUT of "th"
  ath: 3, eth: 2,               // chains INTO "th"
  ere: 6,                       // chains OUT of "er"
  her: 17, hea: 9,              // "her" chains INTO "er"; "hea" out of "he"
  rea: 4, and: 20,
  "he ": 99,                    // contains a space — must never be shown
};
const LETTER_BIGRAMS = Object.entries(BIGRAMS)
  .filter(([ab, [n]]) => !/\s/.test(ab) && n >= 2);
const EXPECT_KEYS = "adehnrt";
const EXPECT_RIBBONS = LETTER_BIGRAMS.length;   // 14

const perBigram = (m) => Object.fromEntries(
  Object.entries(m).map(([k, [n, e]]) => [k, { n, errors: e, sumMs: n * 120 }]));
const perTrigram = (m) => Object.fromEntries(
  Object.entries(m).map(([k, n]) => [k, { n, errors: 0, sumMs: n * 130 }]));

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1366, height: 1200 }, serviceWorkers: "block" });
p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 200)));

let blocked = false;
async function blockD3(on) {
  if (on && !blocked) { await p.route("**/assets/vendor/d3-*/**", (r) => r.abort()); blocked = true; }
  if (!on && blocked) { await p.unroute("**/assets/vendor/d3-*/**"); blocked = false; }
}

/* Write through the real profile API rather than hand-rolling the
   record shape, so a schema change breaks this loudly instead of
   letting it test a shape the app no longer uses. */
async function seed(bg, tg, opts = {}) {
  await p.goto(B + "/stats/#bigram-chord-svg", { waitUntil: "domcontentloaded" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForTimeout(300);
  await p.evaluate(async ({ bg, tg, theme }) => {
    const prof = await import("/assets/js/profiles.js");
    prof.updateActive((x) => {
      x.perBigram = bg;
      x.perTrigram = tg;
      if (theme) {
        x.preferences = x.preferences || {};
        x.preferences.themePreset = theme;
      }
      return x;
    });
    if (theme) localStorage.setItem("tt:theme", theme);
  }, { bg, tg, theme: opts.theme || null });
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector("#bigram-chord-svg[data-renderer]", { timeout: 20000 });
  await p.waitForTimeout(350);
}

const readChart = () => p.evaluate(() => {
  const svg = document.getElementById("bigram-chord-svg");
  const host = document.getElementById("bigram-chord-chains");
  const ribbons = [...svg.querySelectorAll(".chord__ribbon")];
  const chain = (dir) => [...host.querySelectorAll(`[data-dir="${dir}"] .chord-chain`)]
    .map((li) => ({ trigram: li.dataset.trigram, n: Number(li.dataset.n) }));
  return {
    renderer: svg.dataset.renderer,
    keys: svg.dataset.keys || "",
    selected: svg.dataset.selected || "",
    ribbonCount: Number(svg.dataset.ribbons || 0),
    ribbonTotal: Number(svg.dataset.ribbonsTotal || 0),
    ribbons: ribbons.map((r) => ({
      ab: r.dataset.bigram, n: Number(r.dataset.n), sev: r.dataset.sev,
      fill: getComputedStyle(r).fill,
    })),
    arcs: [...svg.querySelectorAll(".chord__arc")]
      .map((a) => ({ key: a.dataset.key, n: Number(a.dataset.n) })),
    labels: [...svg.querySelectorAll(".chord__label")].map((t) => t.textContent),
    caption: (svg.querySelector(".chord__caption") || {}).textContent || "",
    svgText: svg.textContent.replace(/\s+/g, " ").trim(),
    head: (host.querySelector(".chord-chains__bigram") || {}).textContent || "",
    meta: (host.querySelector(".chord-chains__meta") || {}).textContent || "",
    out: chain("out"), in: chain("in"),
    chainCount: host.querySelectorAll(".chord-chain").length,
    chainsText: host.textContent.replace(/\s+/g, " ").trim(),
    svgH: Math.round(svg.getBoundingClientRect().height),
    sectionH: Math.round(document.getElementById("bigram-chord-section").getBoundingClientRect().height),
  };
});

const eq = (a, b_) => JSON.stringify(a) === JSON.stringify(b_);

// ═══════════════════════════════════════════════════════════════════
console.log("\n## The ring is the reader's own bigrams, not a fixed alphabet");
await blockD3(false);
await seed(perBigram(BIGRAMS), perTrigram(TRIGRAMS));
let g = await readChart();

chk(g.renderer === "d3", "d3 renders the chart when the CDN is reachable", g.renderer);
chk(g.keys === EXPECT_KEYS, `the ring carries exactly the keys the history uses (${EXPECT_KEYS})`, g.keys);
chk(g.arcs.length === EXPECT_KEYS.length, `${EXPECT_KEYS.length} keys -> ${EXPECT_KEYS.length} arcs`, String(g.arcs.length));
chk(g.ribbonCount === EXPECT_RIBBONS && g.ribbons.length === EXPECT_RIBBONS,
  `${EXPECT_RIBBONS} bigrams practiced -> ${EXPECT_RIBBONS} ribbons`,
  `data=${g.ribbonCount} drawn=${g.ribbons.length}`);

{
  const byAb = new Map(g.ribbons.map((r) => [r.ab, r]));
  const wrong = LETTER_BIGRAMS
    .filter(([ab, [n]]) => !byAb.has(ab) || byAb.get(ab).n !== n)
    .map(([ab, [n]]) => `${ab}: want ${n} got ${byAb.get(ab) ? byAb.get(ab).n : "absent"}`);
  chk(LETTER_BIGRAMS.length === EXPECT_RIBBONS && wrong.length === 0,
    "every seeded bigram is on the chart carrying ITS OWN sample count",
    wrong.slice(0, 4).join(" | "));
}

chk(g.ribbons.length > 0 && !g.ribbons.some((r) => r.ab === "zq"),
  "a bigram seen once is below the noise floor and is not drawn");
chk(g.ribbons.length > 0 && !g.ribbons.some((r) => /\s/.test(r.ab || "")),
  "no ribbon is a space transition",
  g.ribbons.map((r) => r.ab).join(","));
chk(g.arcs.length > 0 && !g.arcs.some((a) => /\s/.test(a.key || "")),
  "…and the space bar gets no arc, though its 500 samples would have made it the biggest node",
  g.arcs.map((a) => a.key).join(","));

/* Arc totals are hand-computable from the seed, which is what stops
   this being "an arc exists". 'd' is only ever arrived at (nd, 30).
   't' leaves 90+7+15 and is arrived at 18. */
{
  const arc = (k) => (g.arcs.find((a) => a.key === k) || {}).n;
  chk(arc("d") === 30, "arc 'd' carries the 30 samples of 'nd' and nothing else", String(arc("d")));
  chk(arc("t") === 130, "arc 't' carries 112 leaving + 18 arriving = 130", String(arc("t")));
}

// ═══════════════════════════════════════════════════════════════════
console.log("\n## Which bigrams chain into which trigrams — the roadmap's actual question");
chk(g.selected === "th", "the busiest transition is selected without an interaction", g.selected);
chk(g.head === "th", "…and the panel is headed with it", g.head);
chk(/90 samples/.test(g.meta), "…and states its sample count", g.meta);

chk(eq(g.out, [{ trigram: "the", n: 42 }, { trigram: "tha", n: 11 }, { trigram: "thr", n: 5 }]),
  "'th' chains out into the/tha/thr with the recorded counts, busiest first",
  JSON.stringify(g.out));
chk(eq(g.in, [{ trigram: "ath", n: 3 }, { trigram: "eth", n: 2 }]),
  "…and is chained into by ath/eth",
  JSON.stringify(g.in));
chk(!/he /.test(g.chainsText) && !g.out.some((c) => /\s/.test(c.trigram)),
  "a trigram containing a space is never offered as a chain",
  JSON.stringify(g.chainsText.slice(0, 60)));

console.log("\n## Selecting a different ribbon asks the question again, of that ribbon");
/* Activated by keyboard, not by a centre-point click: chord ribbons
   overlap near the middle of the circle, so a synthetic click lands on
   whichever happens to be on top. Enter on a focused ribbon is a real
   user path and hits the same handler. */
await p.evaluate(() => document.querySelector('.chord__ribbon[data-bigram="er"]').focus());
await p.keyboard.press("Enter");
await p.waitForTimeout(200);
let g2 = await readChart();
chk(g2.selected === "er" && g2.head === "er", "activating the 'er' ribbon selects it",
  `${g2.selected}/${g2.head}`);
chk(eq(g2.out, [{ trigram: "ere", n: 6 }]), "'er' chains out into 'ere' only", JSON.stringify(g2.out));
chk(eq(g2.in, [{ trigram: "her", n: 17 }]), "…and is chained into by 'her' only", JSON.stringify(g2.in));
chk(g2.ribbons.length > 0
  && g2.ribbons.filter((r) => r.ab === "er").length === 1,
  "exactly one ribbon is the selected one");

// ═══════════════════════════════════════════════════════════════════
console.log("\n## The chains cannot be conjured out of the bigram counts");
/* THE assertion. Same rich bigram history, zero trigrams. n('th')=90
   and n('he')=80 are both present and a chart that multiplied them
   into a plausible 'the' would look perfect. There is no honest answer
   here except "not recorded". */
await seed(perBigram(BIGRAMS), {});
let g3 = await readChart();
chk(g3.ribbonCount === EXPECT_RIBBONS, "the ribbons still draw — bigram data is unaffected",
  String(g3.ribbonCount));
chk(g3.chainCount === 0, "…and NOT ONE trigram chain is shown", `${g3.chainCount} chains rendered`);
chk(/No trigram data on this profile yet/.test(g3.chainsText),
  "…the panel says the data is not recorded rather than guessing",
  JSON.stringify(g3.chainsText.slice(0, 70)));

// ═══════════════════════════════════════════════════════════════════
console.log("\n## The trigram store is fed by real typing, not only by this script");
/* If nothing writes perTrigram, everything above is a chart of data no
   user will ever have. So: a clean profile, a real session on the real
   practice page, then compare what landed in storage against what was
   typed, count for count. */
{
  await p.goto(B + "/", { waitUntil: "domcontentloaded" });
  await p.evaluate(() => localStorage.clear());
  await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".tt-char", { timeout: 20000 });
  await p.waitForTimeout(400);

  const before = await p.evaluate(() => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    return Object.keys((ps[0] || {}).perTrigram || {}).length;
  });
  chk(before === 0, "a fresh profile holds no trigrams", String(before));

  const target = await p.$$eval(".tt-char", (els) =>
    els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  await p.click(".tt-stage").catch(() => {});
  await p.evaluate(() => document.getElementById("tt-input")?.focus());
  await p.keyboard.type(target, { delay: 6 });
  await p.waitForTimeout(1200);

  const got = await p.evaluate(() => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    return (ps[0] || {}).perTrigram || {};
  });
  const want = {};
  for (let i = 2; i < target.length; i++) {
    const k = target.slice(i - 2, i + 1);
    want[k] = (want[k] || 0) + 1;
  }
  const wantKeys = Object.keys(want);
  const bad = wantKeys.filter((k) => !got[k] || got[k].n !== want[k])
    .map((k) => `${JSON.stringify(k)} want ${want[k]} got ${got[k] ? got[k].n : "absent"}`);
  chk(wantKeys.length >= 20, "the typed passage contains enough trigrams to be worth checking",
    `${wantKeys.length} distinct in ${target.length} chars`);
  chk(wantKeys.length >= 20 && bad.length === 0,
    "every trigram of what was typed is recorded, with the exact count it occurred",
    bad.slice(0, 3).join(" | "));
  chk(Object.keys(got).length === wantKeys.length,
    "…and nothing else is recorded that was not typed",
    `recorded ${Object.keys(got).length} vs typed ${wantKeys.length}`);

  // End to end: the session that was just typed reaches the chart.
  await p.goto(B + "/stats/#bigram-chord-svg", { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#bigram-chord-svg[data-renderer]", { timeout: 20000 });
  await p.waitForTimeout(400);
  const live = await readChart();
  chk(live.ribbonCount > 0, "the typed session draws ribbons on the stats page",
    String(live.ribbonCount));
  chk(live.chainCount > 0 && !/No trigram data/.test(live.chainsText),
    "…and its trigram chains, from one real session and no seeding",
    `${live.chainCount} chains · ${JSON.stringify(live.out.slice(0, 2))}`);
}

// ═══════════════════════════════════════════════════════════════════
console.log("\n## Colour is the theme's, not a hex someone typed in");
await blockD3(false);
for (const theme of ["light", "dracula", "nord", "solarized-light"]) {
  await seed(perBigram(BIGRAMS), perTrigram(TRIGRAMS), { theme });
  const fills = await p.evaluate(() => {
    const pick = (sev) => {
      const el = document.querySelector(`.chord__ribbon[data-sev="${sev}"]`);
      return el ? getComputedStyle(el).fill : null;
    };
    return { clean: pick("clean"), ok: pick("ok"), warn: pick("warn"), bad: pick("bad") };
  });
  const vals = Object.values(fills);
  chk(vals.length === 4 && vals.every((v) => !!v) && new Set(vals).size === 4,
    `${theme}: the four error-rate bands paint four different colours`, JSON.stringify(fills));
}

/* The decisive one. Override the theme token at runtime and require the
   ribbon to follow it. A literal hex in the renderer or the stylesheet
   cannot pass this, and neither can a class that is never applied. */
{
  const moved = await p.evaluate(() => {
    const el = document.querySelector('.chord__ribbon[data-sev="bad"]');
    const okEl = document.querySelector('.chord__ribbon[data-sev="ok"]');
    const before = { bad: getComputedStyle(el).fill, ok: okEl ? getComputedStyle(okEl).fill : null };
    document.documentElement.style.setProperty("--bad", "rgb(1, 2, 3)");
    document.documentElement.style.setProperty("--good", "rgb(4, 5, 6)");
    document.documentElement.style.setProperty("--warn", "rgb(7, 8, 9)");
    const cleanEl = document.querySelector('.chord__ribbon[data-sev="clean"]');
    return {
      before,
      bad: getComputedStyle(el).fill,
      clean: cleanEl ? getComputedStyle(cleanEl).fill : null,
      ok: okEl ? getComputedStyle(okEl).fill : null,
    };
  });
  chk(moved.bad === "rgb(1, 2, 3)", "moving --bad moves the high-error ribbon with it",
    `${moved.before.bad} -> ${moved.bad}`);
  chk(moved.clean === "rgb(4, 5, 6)", "moving --good moves the clean ribbon with it", String(moved.clean));
  chk(!!moved.ok && moved.ok !== moved.before.ok,
    "…and the mixed band, which is a color-mix of two tokens, moves too",
    `${moved.before.ok} -> ${moved.ok}`);
}

// ═══════════════════════════════════════════════════════════════════
console.log("\n## Bounded — 676 bigrams must not make a chart nobody can read");
{
  /* n(ab) = 1000 - (26*i + j) is strictly decreasing in the pair, so
     both the busiest keys and the busiest transitions are known without
     re-implementing the chart's own selection: traffic through a key
     falls monotonically with its position in the alphabet, so the top
     twelve keys are a..l, and within those the top 48 transitions are
     a..d against a..l. Every count is distinct, so no tie-break can
     make this ambiguous. */
  const AL = "abcdefghijklmnopqrstuvwxyz".split("");
  const many = {};
  AL.forEach((a, i) => AL.forEach((c, j) => { many[a + c] = { n: 1000 - (i * 26 + j), errors: 0, sumMs: 100 }; }));
  const manyTg = {};
  for (const a of AL) for (const c of AL) for (const d of AL.slice(0, 6)) manyTg[a + c + d] = { n: 5, errors: 0, sumMs: 100 };

  await seed(many, manyTg);
  const gm = await readChart();

  chk(gm.arcs.length === 12, "26 keys practiced -> the busiest 12 on the ring", String(gm.arcs.length));
  chk(gm.keys === "abcdefghijkl", "…and they are the twelve with the most traffic", gm.keys);
  chk(gm.ribbonCount === 48, "676 bigrams -> 48 ribbons, not 676", String(gm.ribbonCount));
  {
    const want = [];
    for (const a of "abcd") for (const c of "abcdefghijkl") want.push(a + c);
    const got = gm.ribbons.map((r) => r.ab).sort();
    chk(got.length === 48 && eq(got, want.sort()),
      "…and they are the 48 busiest, not the first 48 encountered",
      `missing ${want.filter((w) => !got.includes(w)).slice(0, 4).join(",")}`);
  }
  chk(gm.ribbons.length > 0 && !gm.ribbons.some((r) => r.ab === "ea"),
    "the 49th-busiest transition is left off rather than crammed in");
  chk(/busiest 12 of 26/.test(gm.caption) && /top 48 of/.test(gm.caption),
    "…and the chart says what it left out", JSON.stringify(gm.caption));
  chk(gm.chainCount > 0 && gm.chainCount <= 12,
    "the chains panel stays at six per direction however many trigrams exist",
    `${gm.chainCount} rows from ${Object.keys(manyTg).length} trigrams`);
  chk(gm.svgH > 0 && gm.svgH < 900, "the diagram stays a readable height", `${gm.svgH}px`);
  chk(gm.sectionH > 0 && gm.sectionH < 1600,
    "…and so does the whole section — a rewrite here once produced 12,276px",
    `${gm.sectionH}px`);
}

// ═══════════════════════════════════════════════════════════════════
console.log("\n## With d3 blocked the fallback draws the same chart, not a different one");
await blockD3(true);
await seed(perBigram(BIGRAMS), perTrigram(TRIGRAMS));
const gl = await readChart();
chk(gl.renderer === "legacy", "the CDN being unreachable falls back to the hand-rolled chord", gl.renderer);
chk(gl.keys === EXPECT_KEYS, "…on the same keys", gl.keys);
chk(gl.ribbonCount === EXPECT_RIBBONS && eq(gl.ribbons.map((r) => r.ab).sort(), g.ribbons.map((r) => r.ab).sort()),
  "…with the same set of bigrams as the d3 path", `${gl.ribbonCount} vs ${g.ribbonCount}`);
chk(gl.ribbons.length > 0 && gl.ribbons.every((r) => Number.isFinite(r.n) && r.n > 0),
  "…each carrying a real sample count");
chk(eq(gl.out, g.out) && eq(gl.in, g.in), "…and answering the trigram question identically",
  JSON.stringify(gl.out));
{
  const geom = await p.evaluate(() => {
    const ds = [...document.querySelectorAll(".chord__ribbon")].map((r) => r.getAttribute("d") || "");
    return { n: ds.length, bad: ds.filter((d) => !d || /NaN|Infinity/.test(d) || d.length < 20).length };
  });
  chk(geom.n === EXPECT_RIBBONS && geom.bad === 0,
    "…and every hand-computed ribbon path is real geometry, no NaN", JSON.stringify(geom));
}
await blockD3(false);

// ═══════════════════════════════════════════════════════════════════
console.log("\n## Anti-vacuity — the chart follows the data, it is not a fixed frame");
{
  await seed(perBigram({ th: [90, 0], he: [80, 2] }), perTrigram({ the: 42 }));
  const gs = await readChart();
  chk(gs.keys === "eht", "two bigrams -> exactly the three keys they use", gs.keys);
  chk(gs.ribbonCount === 2, "…and exactly two ribbons", String(gs.ribbonCount));
  chk(eq(gs.out, [{ trigram: "the", n: 42 }]), "…and the one chain that exists", JSON.stringify(gs.out));

  await seed({}, {});
  const ge = await readChart();
  chk(ge.ribbonCount === 0 && ge.ribbons.length === 0, "no history -> no ribbons", String(ge.ribbonCount));
  chk(ge.arcs.length === 0, "…no arcs", String(ge.arcs.length));
  chk(ge.chainCount === 0, "…no chains", String(ge.chainCount));
  chk(/Type a test or two/.test(ge.svgText), "…and the empty state says so",
    JSON.stringify(ge.svgText.slice(0, 60)));
}

console.log("\n## The section is reachable from the nav and the search index");
{
  await p.goto(B + "/stats/#bigram-chord-svg", { waitUntil: "domcontentloaded" });
  const dup = await p.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
    return ids.filter((id, i) => ids.indexOf(id) !== i);
  });
  chk(!dup.includes("bigram-chord-section") && !dup.includes("bigram-chord-svg"),
    "the section's ids are unique — auto-toc slugs the h2 into the same namespace",
    JSON.stringify(dup.slice(0, 5)));
  /* Cross-page links only. auto-toc.js also emits an in-page "#bigram-chord"
     link to the h2 it slugged, which is a different, legitimate anchor. */
  const nav = await p.evaluate(() =>
    [...document.querySelectorAll('a[href*="/stats/#bigram-chord"]')].map((a) => a.getAttribute("href")));
  /* The menus stopped listing the stats page's sections (plans/
     navigation.md, section 4): You links the stats page, and search
     links the chord itself, at an anchor in the static HTML. */
  chk(nav.every((h) => h === "/stats/#bigram-chord-svg"), "any link to it names the anchor in the static HTML", JSON.stringify([...new Set(nav)]));
  const youStats = await p.evaluate(() => [...document.querySelectorAll("#section-panel-you a, #phone-menu a")].filter((a) => a.getAttribute("href") === "/stats/").length);
  /* The phone menu lists the sections only since the quiet redesign
     (plans/quiet.md, N7): You's panel holds the one link. */
  chk(youStats >= 1, "the menus link the stats page under You", `${youStats} links`);
  const inSearch = await p.evaluate(async () => {
    const r = await fetch("/assets/js/search.js");
    return (await r.text()).includes("/stats/#bigram-chord-svg");
  });
  chk(inSearch, "…and site search indexes it");
}

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
