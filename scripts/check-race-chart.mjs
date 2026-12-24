#!/usr/bin/env node
/* check-race-chart: the race, word by word (release RR4;
   plans/race-results.md, section 6).

   Node, always:
     A. The figures (engine/race-story.js): where each word ends; when a
        racer reached it, a word gone back to not counted twice; the speed
        so far, whose last point is the result's own figure; the gap; the
        words with a mistake; who led at each word and each time the lead
        changed; a racer with no log has no line.
     B. What is drawn in full with more than four racers, and the axis.
     C. Where it loads: only live-run.js reaches the chart and the logs'
        module, and by import(), so no page's first load holds them.

   Browser, with BASE_URL (either build): the chart is drawn on the practice
   page from a made-up race, at 390 and 1440 px and in both themes.
     D. It fits: nothing sideways, no text under 12 px, no name cut, every
        control 44 px; names at the lines' ends on a wide screen only.
     E. The pointer: the rule at the nearest word, the readout above, a line
        brought forward, and at rest again when the pointer leaves.
     F. The keyboard: one stop, a slider; the arrows, Home, End and Escape;
        the spoken value names the word, each racer and their mark.
     G. Touch: a press sets the rule, a drag moves it, and it stays; the
        page still scrolls up and down (touch-action).
     H. Gap, and the table: a row for each word, a column for each racer.
     I. Eight racers: four in full, four thin; who has no line is said.

   Run: node scripts/check-race-chart.mjs   (npm run race-chart) */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && extra !== "" ? `  ${String(extra).slice(0, 400)}` : ""}`); };
const { raceStory, wonAt, wordEnds, drawnInFull, figureEvery, niceSpan } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/race-story.js")).href);

console.log("\n## A. The figures");
{
  const text = "ab cde f";
  chk(wordEnds(text).join() === "2,6,8" && wordEnds("one").join() === "3", "a word ends at its last letter, its space not counted");
  const tl = (times, cursors, wrong = []) => ({ times, cursors, wrong: times.map((_, k) => wrong.includes(k)), end: times[times.length - 1], length: 8 });
  const A = tl([0, 100, 200, 300, 400, 500, 600, 700], [1, 2, 3, 4, 5, 6, 7, 8]);
  const B = tl([0, 50, 100, 200, 900, 1000, 1100, 1200, 1300], [1, 2, 3, 3, 4, 5, 6, 7, 8], [3]);
  /* One that went back: past the second word, then Backspace, then on. */
  const G = tl([0, 100, 200, 300, 400, 500, 600, 700, 800, 900], [1, 2, 3, 4, 5, 6, 5, 6, 7, 8]);
  const s = raceStory({ text, racers: [{ n: 1, wpm: 137.14, ms: 700, tl: A }, { n: 2, wpm: 73.85, ms: 1300, you: true, tl: B }, { n: 3, wpm: 50, ms: 1, tl: null }, { n: 4, wpm: 106, ms: 900, tl: G }] });
  const by = (n) => s.racers.find((r) => r.n === n);
  chk(by(1).at.join() === "100,500,700" && by(2).at.join() === "50,1100,1300" && by(4).at.join() === "100,700,900", "each racer's time at each word, a word gone back to counted when it is done for good", JSON.stringify(s.racers.map((r) => r.at)));
  chk(by(1).speed[2] === 137.14 && by(2).speed[2] === 73.85 && Math.round(by(1).speed[1]) === 144, "the speed so far, and the last point is the result's own figure");
  chk(by(2).slips.join() === "1" && !by(1).slips.length, "a mistake belongs to the word it was typed at");
  chk(s.leaders.join() === "2,1,1" && JSON.stringify(s.changes) === '[{"word":1,"n":1}]' && by(2).gap.join() === "0,600,600" && by(1).gap.join() === "50,0,0", "who led at each word, the one time the lead changed hands, and the gaps");
  chk(s.missing.length === 1 && s.missing[0].n === 3 && s.racers.length === 3, "a racer with no log has no line");
  const level = raceStory({ text, racers: [{ n: 1, wpm: 1, tl: A }, { n: 2, wpm: 1, tl: { ...A } }] });
  chk(level.leaders.join() === "1,1,1" && !level.changes.length, "two level all the way: the lead never changes hands");
  chk(raceStory({ text: "", racers: [{ n: 1, tl: A }] }).racers.length === 0, "no text, no lines");
  /* Where the race was won (RR5b). */
  const three = s.racers, two = raceStory({ text, racers: [{ n: 1, wpm: 137, ms: 700, handle: "CedarHeron219", tl: A }, { n: 2, wpm: 74, ms: 1300, you: true, handle: "x", tl: B }] });
  chk(three.length === 3 && wonAt(s) === null && wonAt(level) === null && wonAt(raceStory({ text, racers: [{ n: 1, wpm: 1, tl: A, rec: true }, { n: 2, wpm: 1, tl: B }] })) === null, "nothing is said of where a race was won with a racer who has no line, a tie, or a recording");
  const w = wonAt(two);
  chk(JSON.stringify(w) === '{"n":1,"word":1}' && JSON.stringify(wonAt(raceStory({ text, racers: [{ n: 1, wpm: 1, tl: A }, { n: 4, wpm: 1, tl: G }] }))) === '{"n":1,"word":null}', "the word the lead was taken at for good, or led from the first", JSON.stringify(w));
  const { wonLine } = await import(pathToFileURL(join(ROOT, "src/assets/js/live/won-line.js")).href);
  const costs = { list: [{ word: "cde", notice: 400, fix: 300 }] };
  const l1 = wonLine({ won: w, story: two, costs }), l2 = wonLine({ won: w, story: two, some: true, costs: { list: [{ word: "cde", notice: 100, fix: 0 }] } });
  chk(l1.text === "CedarHeron219 led from word 2, cde. Your mistake on cde cost 0.700 s." && l1.button === "Play from there" && l1.at === 0 && l1.rate === 1, "the line says who led and from which word, and your mistake when it took longer than you finished behind", JSON.stringify(l1));
  chk(l2.text === "Of those who finished, CedarHeron219 led from word 2, cde.", "with somebody who did not finish it speaks of those who did", l2.text);
  const close = raceStory({ text, racers: [{ n: 1, wpm: 1, ms: 700, you: true, tl: A }, { n: 4, wpm: 1, ms: 900, handle: "x", tl: G }] }), l3 = wonLine({ won: wonAt(close), story: close });
  chk(l3.text === "You led from the first word." && l3.button === "Watch the finish" && l3.rate === 0.5, "led all the way and close at the end: Watch the finish, at half speed", JSON.stringify(l3));
}

console.log("\n## B. What is drawn");
{
  const eight = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ n, you: n === 6 }));
  chk([...drawnInFull(eight)].join() === "1,5,6,7" && drawnInFull(eight.slice(0, 4)).size === 4 && [...drawnInFull(eight.map((r) => ({ n: r.n, you: r.n === 2 })))].join() === "1,2,3,4" && [...drawnInFull(eight.map((r) => ({ n: r.n })))].join() === "1,2,3,4", "past four racers, the winner, you, and those on either side of you are drawn in full");
  const n1 = niceSpan(55, 84), n2 = niceSpan(0, 5.2), n3 = niceSpan(80, 80);
  chk(n1.lo === 50 && n1.hi === 90 && n1.step === 10 && n2.lo === 0 && n2.hi >= 5.2 && n3.hi > n3.lo, "the axis runs between round numbers, and a flat race still has one", JSON.stringify([n1, n2, n3]));
  /* Figures, over every pair of speeds from 10 to 160 and every gap: no
     more than four, and never fewer than two. */
  const counts = new Set();
  const figures = ({ lo, hi, step }) => { const lines = Math.round((hi - lo) / step) + 1; return Math.ceil(lines / figureEvery(lines)); };
  for (let a = 10; a <= 160; a++) for (let b = a; b <= 160; b++) counts.add(figures(niceSpan(a, b)));
  for (let g = 1; g <= 600; g++) counts.add(figures(niceSpan(0, g / 10)));
  chk(Math.max(...counts) <= 4 && Math.min(...counts) >= 2, "the axis writes from two to four figures, however the race was run", [...counts].sort().join(" "));
}

console.log("\n## C. Where it loads");
{
  const files = [];
  const walk = (d) => { for (const f of readdirSync(join(ROOT, d))) { const p = `${d}/${f}`; if (statSync(join(ROOT, p)).isDirectory()) walk(p); else if (p.endsWith(".js")) files.push(p); } };
  walk("src/assets/js");
  const users = (re) => files.filter((f) => re.test(read(f)));
  const statics = users(/^import [^;]*(viz\/race-chart|\/race-data|engine\/race-story)\.js/m).sort().join();
  chk(statics === "src/assets/js/live/race-data.js,src/assets/js/live/replay-view.js,src/assets/js/viz/race-chart.js", "only the chart, the logs' module and the replay import them outright", statics);
  chk(users(/import\("[^"]*(viz\/race-chart|live\/race-data)\.js"\)/).sort().join() === "src/assets/js/pages/live-run.js,src/assets/js/social/duel-replay.js", "and a page reaches them by import(), at a finish or a replay", users(/import\("[^"]*viz\/race-chart\.js"\)/).join());
  chk(!/d3|chart\.js/.test(read("src/assets/js/viz/race-chart.js").replace(/race-chart\.js/g, "")), "it is drawn by hand, with no charting library");
  chk((read("src/assets/js/pages/live-run.js").match(/getLiveReplay\(/g) || []).length === 1, "the race's logs are asked for in one place, so the chart and the replay share one answer");
}

const BASE = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!BASE) console.log("\n  SKIP  no BASE_URL: the browser half needs a built site");
else await browserHalf();
console.log(`\n${fail ? "FAILED" : "ok"}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

async function browserHalf() {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const open = async (w, h, theme, touch = false) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.errors = [];
    p.on("pageerror", (e) => p.errors.push(String(e)));
    await p.goto(`${BASE}/practice/`, { waitUntil: "load" });
    await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    return p;
  };
  /* A made-up race of 25 words: steady typists, each slower than the last,
     with a slip or two, so every figure is known. */
  const mount = (p, n, extra = {}) => p.evaluate(async ([count, x]) => {
    const { raceStory } = await import("/assets/js/engine/race-story.js");
    const { createRaceChart } = await import("/assets/js/viz/race-chart.js");
    const words = "still paper window before carry north little garden follow stone early number round letter water open turn small harbor keep quiet morning street answer light".split(" ");
    const text = words.join(" "), len = text.length;
    const names = ["CedarHeron219", "BrassKestrel482", "SlateOtter604", "AmberQuill118", "QuietMeridian031", "IronThistle775", "VioletSummit260", "NimbleRaven908"];
    const racers = [];
    for (let r = 0; r < count; r++) {
      const gap = 140 + r * 9, times = [], cursors = [], wrong = [];
      let t = 0, c = 0;
      while (c < len) {
        if (c === 30 + r * 11) { times.push(t); cursors.push(c); wrong.push(true); t += 700; }
        c++; times.push(t); cursors.push(c); wrong.push(false); t += gap;
      }
      const ms = times[times.length - 1];
      racers.push({ n: r + 1, handle: names[r], you: r === 1, rec: r === 2, mark: r === 1 ? 0 : r === 0 ? 1 : r, place: r + 1, wpm: (len / 5) / (ms / 60000), ms, tl: { times, cursors, wrong, end: ms, length: len } });
    }
    document.getElementById("chart-gate")?.remove();
    const host = document.createElement("div");
    host.id = "chart-gate";
    host.style.cssText = "max-width:1072px;margin:0 auto;padding:16px;background:var(--bg-0);position:relative;z-index:1";
    document.querySelector("main").prepend(host);
    window.__pressed = [];
    const chart = createRaceChart({ id: "rc", story: raceStory({ text, racers }), onWord: (w) => window.__pressed.push(w), ...x });
    host.append(chart.el);
    chart.redraw();
    window.__chart = chart;
    scrollTo(0, 0);
  }, [n, extra]);
  const facts = (p) => p.evaluate(() => {
    const root = document.getElementById("rc"), box = document.getElementById("rc-box"), b = box.getBoundingClientRect();
    const vis = [...root.querySelectorAll("text")];
    return {
      side: document.documentElement.scrollWidth - innerWidth,
      cut: vis.filter((t) => { const r = t.getBoundingClientRect(); return r.width && (r.right > b.right + 1 || r.left < b.left - 1); }).map((t) => t.textContent),
      small: [...root.querySelectorAll("*")].filter((n) => n.children.length === 0 && n.textContent.trim() && !n.closest(".visually-hidden") && parseFloat(getComputedStyle(n).fontSize) < 12).map((n) => n.textContent),
      targets: [...root.querySelectorAll("button")].map((x) => Math.round(Math.min(x.getBoundingClientRect().height, x.getBoundingClientRect().width))),
      names: root.querySelectorAll(".race-chart__name").length, lines: root.querySelectorAll(".race-chart__line").length, ends: root.querySelectorAll(".race-chart__end").length,
      slips: root.querySelectorAll(".race-chart__slip").length, thin: root.querySelectorAll("[data-thin]").length, front: root.querySelectorAll("[data-front] , .race-chart__line[data-front]").length,
      rule: root.querySelectorAll(".race-chart__rule").length, dots: root.querySelectorAll(".race-chart__dot").length, read: document.getElementById("rc-read").innerText.replace(/\s+/g, " ").trim(),
      now: box.getAttribute("aria-valuenow"), said: box.getAttribute("aria-valuetext"), role: box.getAttribute("role"), readTop: getComputedStyle(document.getElementById("rc-read")).display === "none" ? innerWidth < 768 : (matchMedia("(hover: hover)").matches ? document.getElementById("rc-read").getBoundingClientRect().top >= b.bottom - 1 : document.getElementById("rc-read").getBoundingClientRect().bottom <= b.top + 1), tip: document.querySelector("#rc .info-btn").dataset.tip,
      gaps: (() => { const y = [...root.querySelectorAll(".race-chart__name")].map((t) => t.getBoundingClientRect().top).sort((a, c) => a - c); return y.slice(1).every((v, i) => v - y[i] >= 12); })(),
    };
  });
  const at = (p, w) => p.evaluate((word) => { const b = document.getElementById("rc-box").getBoundingClientRect(), g = document.querySelector("#rc .race-chart__axis").getBoundingClientRect(); return { x: g.left + (word / 24) * g.width, y: b.top + 150, top: b.top }; }, w);

  console.log("\n## D to H. In the browser");
  try {
    for (const [w, h, theme] of [[1440, 900, "light"], [1440, 900, "dark"], [390, 844, "light"], [390, 844, "dark"]]) {
      const p = await open(w, h, theme);
      await mount(p, 4);
      const f = await facts(p);
      chk(f.side <= 0 && !f.cut.length && !f.small.length && f.targets.every((t) => t >= 44) && f.readTop, `D. ${w} px, ${theme}: nothing sideways, nothing cut, no small text or target, and the readout clear of the chart: under it with a pointer, above it by touch`, JSON.stringify(f));
      chk(f.lines === 4 && f.ends === 4 && f.slips === 4 && f.names === (w > 600 ? 4 : 0) && f.gaps, `D. ${w} px, ${theme}: four lines, each ending in its mark, a cross at each slip, ${w > 600 ? "and each name at its line's end, none over another" : "and no names, since the list is the legend"}`, JSON.stringify(f));
      if (theme === "light") {
        chk(f.rule === 0 && f.read === "" && /^Each line is one racer's speed so far at every word, and ends in their mark\. A cross is a mistake\. Gap shows .+ Point at a word, press it, or use the arrow keys to read it\.$/.test(f.tip), `E. ${w} px: at rest the readout says nothing, and the i beside the name says how to read the chart`, JSON.stringify([f.read, f.tip]));
        const m = await at(p, 13);
        await p.mouse.move(m.x, m.y);
        const g = await facts(p);
        chk(g.rule === 1 && g.dots === 4 && /^Word 14 of 25, letter /.test(g.read) && /You 7\d\.\d\d wpm, \d\.\d{3} s behind/.test(g.read) && /CedarHeron219 \d\d\.\d\d wpm, leads/.test(g.read) && g.read.indexOf("CedarHeron219") < g.read.indexOf("You"), `E. ${w} px: the rule at the nearest word, and the readout in the order they stood there`, g.read);
        chk(Math.abs((await at(p, 13)).top - m.top) <= 1, `E. ${w} px: the chart does not move when the readout fills`, JSON.stringify([m.top, (await at(p, 13)).top]));
        const rest = await p.evaluate(() => { const r = document.getElementById("rc-read"), c = r.closest(".race-chart"), g = document.getElementById("rc-box"); return { under: Math.round(c.getBoundingClientRect().bottom - g.getBoundingClientRect().bottom), flow: getComputedStyle(r).position }; });
        if (w === 1440) chk(rest.under <= 24 && rest.flow === "absolute", `E. ${w} px: no empty band is kept under the chart for the readout`, JSON.stringify(rest));
        await p.mouse.move(m.x, 2);
        chk((await facts(p)).rule === 0, `E. ${w} px: at rest again when the pointer leaves`);
      }
      if (w === 1440 && theme === "light") {
        const line = await p.evaluate(() => { const c = document.querySelector('#rc [data-n="4"] .race-chart__end').getBoundingClientRect(); return { x: c.left + 4, y: c.top + 4 }; });
        await p.mouse.move(line.x, line.y);
        const n = await p.evaluate(() => ({ front: document.querySelector("#rc .race-chart__line[data-front]")?.dataset.n, back: document.querySelectorAll("#rc .race-chart__line[data-back]").length }));
        chk(n.front === "4" && n.back === 3, "E. pointing at a line brings it forward and makes the rest faint", JSON.stringify(n));
        await p.mouse.move(5, 5);

        await p.evaluate(() => document.getElementById("rc-gap").focus());
        await p.keyboard.press("Tab");
        chk(await p.evaluate(() => document.activeElement.id === "rc-box") && (await facts(p)).role === "slider", "F. the chart is one stop, a slider");
        await p.keyboard.press("Home");
        await p.keyboard.press("ArrowRight");
        await p.keyboard.press("ArrowRight");
        await p.keyboard.press("ArrowRight");
        const k = await facts(p);
        chk(k.now === "4" && /^Word 4, before\. CedarHeron219, square, [\d.]+ wpm, leading\. You, [\d.]+ wpm, 0\.\d{3} seconds behind\./.test(k.said), "F. the arrows move a word at a time, and the value says the word, each racer, their mark and their gap", k.said);
        await p.keyboard.press("ArrowDown");
        await p.keyboard.press("ArrowDown");
        const q = await facts(p);
        chk(/^Word 4, before\. You, /.test(q.said) && q.now === "4", "F. down chooses the racer brought forward, who is said first", q.said);
        await p.keyboard.press("End");
        chk((await facts(p)).now === "25", "F. End goes to the last word");
        chk((await p.evaluate(() => window.__pressed)).join() === "0,1,2,3,24", "F. each word chosen is handed on, so the replay can move there", (await p.evaluate(() => window.__pressed)).join());
        await p.keyboard.press("Escape");
        chk((await facts(p)).rule === 0, "F. Escape puts it back at rest");
        const last = await p.evaluate(() => [...document.querySelectorAll("#rc-box")].length && document.getElementById("rc-box").getAttribute("aria-valuetext"));
        chk(/^Word 25, light\./.test(last), "F. at rest its value is the end of the race");

        await p.click("#rc-gap");
        const gp = await p.evaluate(() => ({ pressed: document.getElementById("rc-gap").getAttribute("aria-pressed"), unit: document.querySelector("#rc .race-chart__tick").textContent }));
        chk(gp.pressed === "true" && gp.unit === "seconds behind", "H. Gap shows the seconds behind the leader", JSON.stringify(gp));
        const tn = await p.evaluate(() => { const b = document.getElementById("rc-table-btn"); return [b.getAttribute("aria-label"), !!b.querySelector("svg.icon"), b.textContent.trim(), b.closest(".race-chart__name-row") !== null]; });
        chk(JSON.stringify(tn) === '["Show as a table",true,"",true]', "H. the table opens from an icon beside the chart's name, named in full", JSON.stringify(tn));
        await p.click("#rc-table-btn");
        const tb = await p.evaluate(() => ({ rows: document.querySelectorAll("#rc-table tbody tr").length, cols: document.querySelectorAll("#rc-table thead th").length, zero: [...document.querySelectorAll("#rc-table tbody tr")].every((r) => [...r.querySelectorAll("td")].some((d) => d.firstChild.textContent === "0.000")), slips: document.querySelectorAll("#rc-table .race-chart__slipped").length, open: document.getElementById("rc-table-btn").getAttribute("aria-expanded"), caption: document.querySelector("#rc-table caption").textContent }));
        chk(tb.rows === 25 && tb.cols === 5 && tb.zero && tb.slips === 4 && tb.open === "true" && /^Seconds behind/.test(tb.caption), "H. the table has a row for each word and a column for each racer, with the leader at 0.000 and each mistake in words", JSON.stringify(tb));
      }
      chk(!p.errors.length, `no page errors at ${w} px, ${theme}`, p.errors.join(" | "));
      await p.context().close();
    }

    const t = await open(390, 844, "light", true);
    await mount(t, 4);
    const a = await at(t, 6), b = await at(t, 18);
    const cdp = await t.context().newCDPSession(t);
    const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
    await touch("touchStart", a.x, a.y);
    await t.waitForTimeout(60);
    const t1 = await facts(t);
    chk(Math.abs((await at(t, 6)).top - a.top) <= 2, "G. the chart stays under the finger while the readout grows", JSON.stringify([a.top, (await at(t, 6)).top]));
    for (let k = 1; k <= 6; k++) await touch("touchMove", a.x + ((b.x - a.x) * k) / 6, a.y);
    await t.waitForTimeout(100);
    const t2 = await facts(t);
    await touch("touchEnd");
    const t3 = await facts(t);
    chk(/^Word 7 of 25/.test(t1.read) && /^Word 19 of 25/.test(t2.read) && t3.rule === 1, "G. a press sets the rule, a drag along the chart moves it, and it stays when the finger lifts", JSON.stringify([t1.read, t2.read, t3.rule]));
    chk(await t.evaluate(() => getComputedStyle(document.getElementById("rc-box")).touchAction) === "pan-y", "G. the page still scrolls up and down under the finger");
    await mount(t, 8, { unfinished: ["AmberQuill118"], hidden: 2 });
    const e = await facts(t);
    chk(e.lines === 8 && e.thin === 4 && e.side <= 0 && !e.cut.length, "I. with eight racers four lines are drawn in full and four thin", JSON.stringify(e));
    chk((await t.textContent("#rc-why")) === "2 racers are not shown." && / A racer who did not finish has no line\. /.test(e.tip), "I. who has no line is said in words: how many are not shown under the chart, and a racer who did not finish behind the i", JSON.stringify([await t.textContent("#rc-why"), e.tip]));
    await t.click("#rc-table-btn");
    chk(await t.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.getElementById("rc-table").tabIndex === 0), "I. eight columns scroll inside the table, which the keyboard can reach, and the page does not");
    chk(!t.errors.length, "no page errors by touch", t.errors.join(" | "));
  } finally { await browser.close(); }
}
