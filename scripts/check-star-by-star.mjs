#!/usr/bin/env node
/* Star by Star (plans/constellations.md; games/constellations.js and its
   parts): gate the game as it is played.

   In Node, with no page:
     1. The sky: 88 constellations, each star with its record's number, its
        place and its brightness; every line between two stars that exist;
        and the chart the way round a person sees the sky, never a mirror.
     2. The stories: a line for each star of the figure, each star once;
        only keys a plain keyboard has; no long dash; nothing the word
        filter stops; a picture for each; and every line and closing text
        as art/constellations/sources.json has it, with a work it was read
        in, so that a line cannot change without its source.
     3. The rules: haze by the number of slips, two wrong keys at one letter
        being one; a space before a line costs nothing; the best speed, the
        most stars clear and the count are kept, and never go down; the
        next figure is the first not found; two devices join.
     A night: the sun stands where it does on four days of the year; a
        figure is highest when it crosses the south, and leans as it rises
        and sets; Orion is upright in the north and on his head in the
        south; no figure is told that is not up while one is; one not yet
        told comes first; and the night has figures all year in both
        places.
     The day: every figure with a story is dealt once a deck; no figure
        comes two days running; and what was dealt never changes.
   In a browser:
     4. A figure to its end at 1440 dark and at 390 light: the picture, the
        words, Enter and only the end card; what the profile keeps; the
        chart's count; the list and its All; the next figure from its
        button; no error.
     5. A wrong key: haze, and the end card says how many are clear.
     6. By ear: each line is said as it comes, and the name at the end.
     7. Every line of every story whole and in view at 320, 390 and 1440,
        with a phone's keyboard up too.
     8. Less motion: nothing flies, and the figure is still made.
     9. Flashing (WCAG 2.3.1, lib/flash.mjs), at 200 words a minute: no part
        of the view flashes more than three times in any second.
    10. A night in the north and one in the south, from figure to figure to
        dawn: the score is its stars, and what was made whole is kept.
    11. Daily: the day's figure, its best, and the chart. Its board is the
        account service's to test (workers/api/test/game-boards.test.ts).
    12. With accounts: the day's round posts itself, and what it sends
        passes the very check the service makes; told again, it is practice.
    13. A figure that leans, at any lean, touches no mountain and no side.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-star-by-star.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { counter } from "./lib/flash.mjs";
import { pictureOf } from "./lib/stage-picture.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const mod = (p) => import(pathToFileURL(resolve(ROOT, "src/assets/js", p)).href);
const { FIGURES: SHARED } = await mod("games/constellation-stars.js");
const { FIGURES } = await mod("games/constellation-field.js");
const { lay, unlens } = await mod("games/constellations-place.js");
const { onChart } = await mod("games/constellations-chart.js");
const { PICTURES } = await mod("games/constellations-pictures.js");
const { STORIES } = await mod("games/constellations-lines.js");
const R = await mod("games/constellations-rules.js");
const I = await mod("games/constellations-index.js");
const { blockedIn } = await mod("engine/wordfilter.js");
const READ = JSON.parse(readFileSync(resolve(ROOT, "art/constellations/sources.json"), "utf8"));

console.log("1. The sky");
chk(SHARED.length === 88 && new Set(SHARED.map((f) => f.con)).size === 88, "88 constellations, each once", SHARED.length);
const odd = SHARED.flatMap((f) => f.stars.filter(([, , m, , ra, dec, , rec]) => !(m > -2 && m < 7 && ra >= 0 && ra < 360 && Math.abs(dec) <= 90 && /^Q\d+$/.test(String(rec)))).map((s) => `${f.con} ${s[6]}`));
chk(!odd.length, "every star has a place, a brightness and its record's number", odd.slice(0, 6).join(", "));
chk(SHARED.every((f) => f.links.length && f.links.every(([a, b]) => a !== b && f.stars[a] && f.stars[b])), "every line joins two stars of its figure");
const mirrored = FIGURES.filter((f) => { const at = onChart(f.dec >= 0 ? 1 : -1, 300), l = lay(f), back = unlens(f.ra, f.dec), m = (x, y) => at(...back(x * l.far + l.cx, y * l.far + l.cy)), o = m(0, 0), x = m(0.1, 0), y = m(0, 0.1); return (x[0] - o[0]) * (y[1] - o[1]) - (x[1] - o[1]) * (y[0] - o[0]) <= 0; });
chk(!mirrored.length, "the chart shows the sky as it is seen from below", mirrored.map((f) => f.con).join(" "));

console.log("\n2. The stories");
for (const s of STORIES) {
  const f = SHARED.find((x) => x.con === s.con), all = s.lines.map((l) => l[1]).join(" "), src = READ.figures[s.con] || { lines: [], after: {} };
  const own = f.stars.map((v) => v[6]).sort().join(), used = s.lines.map((l) => l[0]).sort().join();
  const typed = /^[A-Za-z .,'?]+$/.test(s.lines.map((l) => R.fold(l[1])).join(" "));
  const same = src.lines.length === s.lines.length && s.lines.every((l, i) => src.lines[i].text === l[1]) && src.after.text === s.after;
  const read = [...src.lines, src.after].every((l) => l.from && l.from.split(" ").every((k) => READ.works[k]));
  const stopped = blockedIn(all.toLowerCase().split(/[^a-z']+/).filter(Boolean));
  chk(own === used && typed && !/[\u2013\u2014]/.test(all + s.after) && !(stopped && stopped.length) && !!PICTURES[s.con] && same && read, `${f.name}: ${s.lines.length} stars, each with its line, its source and a picture`, own !== used ? `${own} | ${used}` : JSON.stringify({ typed, stopped, picture: !!PICTURES[s.con], same, read }));
}
const joined = spawnSync(process.execPath, [resolve(ROOT, "art/constellations/index.mjs"), "--check"], { encoding: "utf8" });
chk(joined.status === 0 && Object.keys(I.COUNTS).join() === STORIES.map((s) => s.con).join(), "the index, the stories and the pictures are what the figures' own files make", (joined.stdout + joined.stderr).trim().slice(0, 240));
chk(/reader who had not written it/.test(READ.second), "the stories had a second reading, and the date is written down");

console.log("\n3. The rules");
{
  /* A child's place hears a gentler line where a story has a death shown whole. */
  { globalThis.document = { documentElement: { hasAttribute: (n) => n === "data-child" } };
    for (const [con, f] of Object.entries(READ.figures)) { if (!f.lines.some((l) => l.child)) continue; const { story: s } = await import(`${pathToFileURL(resolve(ROOT, `src/assets/js/games/figures/${con.toLowerCase()}.js`)).href}?child`); chk(f.lines.every((l, i) => s.lines[i][1] === (l.child || l.text)), `${con}: a child's place has its own line`, JSON.stringify(s.lines)); }
    delete globalThis.document; }
  { const m = R.telling({ lines: [["a", "The sky at dusk."], ["b", "Go on."]] }, {}); for (const c of "The sky atdusk.") m.key(c);
    chk(m.state.line === 1 && m.state.at === 0 && !m.state.bad, "3. a missed space before a line's last word puts no mistake in the next line", JSON.stringify([m.state.line, m.state.at, m.state.bad])); }
  const g = R.telling({ lines: [["a", "Two bé."], ["b", "Go on."], ["c", "End."]] }), put = (t) => [...t].map((c) => g.key(c));
  chk(put("Two be.").at(-1) === "star" && g.state.clears[0] === 1, "a plain letter types an accented one, and a clean line leaves a clear star");
  chk(g.key(" ") === "ignore" && g.state.at === 0 && g.state.slips === 0, "a space before a line's first letter costs nothing");
  put("Gxxo"); chk(g.state.slips === 1 && g.state.at === 2, "a wrong key moves nothing, and two at one letter are one slip"); put(" zon."); chk(g.state.clears[1] === 0.35, "two slips in a line leave the star in deeper haze", g.state.clears.join());
  chk(put("End.").at(-1) === "whole" && g.state.done && g.key("x") === "ignore", "the last line ends the story");
  const a = R.withRound({}, "Ori", { wpm: 50.4, clear: 6 }), b = R.withRound(a, "Ori", { wpm: 40, clear: 8 });
  chk(JSON.stringify(b.Ori) === '{"w":50,"c":8,"n":2}', "the best speed and the most stars clear are kept, and never go down", JSON.stringify(b));
  chk(JSON.stringify(R.cleanFound({ figures: { Ori: { w: 9e9, c: 99, n: 1 }, Bad: { n: 3 }, Leo: { n: 0 } } }, { Ori: 8, Leo: 9 })) === '{"Ori":{"w":400,"c":8,"n":1}}', "what a profile holds is cleaned before it is read");
  chk(R.nextFigure(["a", "b", "c"], { a: 1 }, null) === "b" && R.nextFigure(["a", "b", "c"], { b: 1, c: 1 }, "b") === "a" && R.nextFigure(["a", "b"], { a: 1, b: 1 }, "b") === "a", "the next figure is the first not found, and round again when all are");
  const merge = readFileSync(resolve(ROOT, "src/assets/js/sync/merge.js"), "utf8"); chk(/starbystar: mergeFound/.test(merge), "what was found joins across devices");
}

console.log("\n3b. A night");
{
  const N = await mod("games/constellations-night.js"), figures = STORIES.map((s) => FIGURES.find((f) => f.con === s.con)), ori = figures.find((f) => f.con === "Ori"), day = (m, d) => new Date(Date.UTC(2026, m - 1, d, 12));
  const suns = [[3, 20, 0, 0], [6, 21, 90, 23.4], [9, 23, 180, 0], [12, 21, 270, -23.4]].map(([m, d, ra, dec]) => { const [a, b] = N.sun(day(m, d)); return Math.abs(((a - ra + 540) % 360) - 180) < 1.2 && Math.abs(b - dec) < 0.6; });
  chk(suns.every(Boolean), "the sun is where it is at the two equinoxes and the two solstices");
  const north = N.stands(ori.ra, ori.dec, 40, ori.ra), south = N.stands(ori.ra, ori.dec, -35, ori.ra), rise = N.stands(ori.ra, ori.dec, 40, ori.ra - 60), set = N.stands(ori.ra, ori.dec, 40, ori.ra + 60);
  chk(Math.abs(north.high - (50 + ori.dec)) < 0.01 && Math.abs(north.lean) < 0.01 && Math.abs(Math.abs(south.lean) - Math.PI) < 0.01 && rise.lean < -0.4 && set.lean > 0.4, "Orion stands upright in the north, on his head in the south, and leans as he rises and sets");
  let bad = [], few = [];
  for (const place of ["north", "south"]) for (let m = 1; m <= 12; m++) { const n = N.nightOf({ date: day(m, 15), place, figures }), told = []; for (let k = 0; k < 1; k += 0.14) { const up = n.up(k).map((f) => f.con), f = n.pick(k, told); if (up.length > 1 && !up.includes(f.con)) bad.push(`${place} ${m} ${f.con} down`); if (up.some((c) => !told.includes(c)) && told.includes(f.con)) bad.push(`${place} ${m} ${f.con} again`); if (told.at(-1) === f.con) bad.push(`${place} ${m} ${f.con} twice running`); told.push(f.con); } if (new Set(told).size < 5) few.push(`${place} ${m}: ${new Set(told).size}`); }
  chk(!bad.length, "every figure told is up, and one not yet told comes first", bad.slice(0, 5).join(", "));
  chk(!few.length, "a night in any month, in either place, has five figures or more to tell", few.join(", "));
}

console.log("\n3c. The day's constellation");
{
  const { figureOfDay, DECK } = await mod("games/constellations-day.js"), day = (n) => new Date(Date.UTC(2026, 11, 24 + n)).toISOString().slice(0, 10), n = DECK.length, dealt = Array.from({ length: n * 6 }, (_, i) => figureOfDay(day(i)));
  chk(DECK.every((f) => STORIES.some((s) => s.con === f.con)) && STORIES.every((s) => DECK.some((f) => f.con === s.con)), "every figure with a story is in the day's deck, and no other");
  chk(dealt.every((c, i) => c !== dealt[i - 1]) && [[0, 10], [10, 10], [20, 20], [40, 30], [70, n], [70 + n, n], [70 + 2 * n, n]].every(([at, size]) => new Set(dealt.slice(at, at + size)).size === size), "each deck deals every figure once, and never one two days running", dealt.slice(0, n).join(" "));
  /* What has been dealt never changes: the first days, written down. */
  chk(dealt.slice(0, 10).join(" ") === "Leo CMa Sco Cru Cyg Tau Del Lyr UMa Ori", "the first ten days are the ones they were");
  chk(Array.from({ length: 20 }, (_, i) => figureOfDay(day(i))).slice(10).join(" ") === "Del Leo Tau UMa CMa Sco Cyg Cru Lyr Ori" && Array.from({ length: 20 }, (_, i) => figureOfDay(day(20 + i))).join(" ") === "Sco Tau Cru Ari And CrB Per Cas Del Aql Gem UMa CMa Cyg Cen Ori Leo Sgr Peg Lyr" && day(40) === "2027-02-02" && Array.from({ length: 30 }, (_, i) => figureOfDay(day(40 + i))).join(" ") === "Per Cet Peg Her Dra Gem Lyr Cen Ori Leo UMi Car Aql Del Boo CrB Aur Cyg Vir CMa Cep And Tau Aqr Cru UMa Sgr Cas Ari Sco" && day(70) === "2027-03-04" && new Set(Array.from({ length: 40 }, (_, i) => figureOfDay(day(70 + i)))).size === 40, "the second ten come in on January 13, 2027, the third on February 2, and the fourth on March 4, and the days before are as they were");
  const more = [...DECK, { con: "New", from: day(14) }], then = Array.from({ length: 40 }, (_, i) => figureOfDay(day(i), more)); chk(then.slice(0, 20).join() === dealt.slice(0, 20).join() && then.indexOf("New") >= 20, "a new figure changes no day of a deck already begun, and comes in with the next", then.indexOf("New"));
}

if (B) {
  const browser = await chromium.launch();
  const open = async (view, figure, extra = {}) => {
    const ctx = await browser.newContext({ viewport: view, serviceWorkers: "block", ...extra }), p = await ctx.newPage(); p.errors = [];
    p.on("pageerror", (e) => p.errors.push(e.message));
    await p.goto(`${B}/practice/star-by-star/?figure=${figure}`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 15000 }); return p;
  };
  const begin = async (p) => { await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 20000 }); };
  const snap = (p) => p.evaluate(() => window.__ttGame.snapshot());
  const line = async (p, slip = 0) => { const s = await snap(p); if (s.done) return false; const t = R.fold(s.text.slice(s.at)); if (slip) await p.keyboard.type(t[0] === "#" ? "~" : "#"); await p.keyboard.type(t, { delay: 2 }); return true; };

  const ends = async (view, scheme, figure, slips, n) => {
    const w = view.width, of = STORIES.find((s) => s.con === figure).lines.length, p = await open(view, figure, { colorScheme: scheme }), heard = [];
    await p.exposeFunction("__heard", (t) => { if (t && heard.at(-1) !== t) heard.push(t); });
    await p.evaluate(() => { const l = document.getElementById("gx-live"); new MutationObserver(() => window.__heard(l.textContent.trim())).observe(l, { childList: true, subtree: true, characterData: true }); });
    const label = await p.textContent("#game-start"); await begin(p);
    for (let i = 0; i < of; i++) { await line(p, i < slips); await p.waitForTimeout(i < 2 ? 1300 : 60); }
    await p.waitForTimeout(2600);
    const tale = await p.evaluate(() => { const t = document.querySelector(".gx-sbs__tale"), b = document.querySelector(".gx-sbs__on").getBoundingClientRect(); return { shown: !t.hidden, name: t.querySelector(".gx-sbs__name").textContent, bottom: b.bottom <= innerHeight, wide: document.documentElement.scrollWidth <= innerWidth }; });
    const s = await snap(p);
    chk(/Start with/.test(label) && s.done && tale.shown && tale.bottom && tale.wide, `4. ${w}: ${tale.name} is made, with its words under it`, JSON.stringify(tale));
    if (slips) chk(s.clears.filter((c) => c < 1).length === slips, `5. ${w}: a line with a wrong key leaves its star in haze`, s.clears.join());
    const first = STORIES.find((x) => x.con === figure);
    chk(heard.some((t) => t.includes(first.lines[1][1])) && heard.some((t) => t.includes("is whole")), `6. ${w}: the lines are said as they come, and the name at the end`, heard.slice(0, 3).join(" | "));
    await p.keyboard.press("Enter"); await p.waitForTimeout(1500);
    const e = await p.evaluate(() => {
      const box = document.getElementById("gx-end"), out = [...box.querySelectorAll(".btn, dt, dd")].filter((x) => x.offsetParent && (x.scrollWidth > x.clientWidth + 1)).map((x) => x.textContent.trim());
      const g = (JSON.parse(localStorage.getItem("tt:profiles") || "null"));
      return { state: window.__ttGame.state, title: document.getElementById("gx-end-title").textContent, stats: document.getElementById("gx-end-stats").textContent, out, next: document.getElementById("gx-next").textContent, found: document.getElementById("sbs-found").textContent, cut: document.documentElement.scrollWidth > innerWidth, raw: !!g };
    });
    const kept = await p.evaluate(async () => ((await import("/assets/js/profiles.js")).getActive().gameStats || {}).starbystar);
    chk(e.state === "end" && /is whole/.test(e.title) && !e.out.length && !e.cut, `4. ${w}: Enter opens the end card and presses nothing on it; its words fit`, JSON.stringify({ state: e.state, out: e.out }));
    chk(e.stats.includes(`${of - slips} of ${of}`), `5. ${w}: the end card says how many stars are clear`, e.stats);
    chk(kept && kept.figures[figure] && kept.figures[figure].n === 1 && kept.figures[figure].c === of - slips && /^1\/88/.test(e.found), `4. ${w}: the profile keeps it, and the chart counts it`, JSON.stringify([kept, e.found]));
    const rows = () => p.evaluate(() => [...document.querySelectorAll("#sbs-list [data-con]")].map((b) => b.dataset.con)); const some = await rows(); await p.click("#sbs-all"); const every = await rows(), at = await p.evaluate(() => [document.activeElement.dataset.con, document.getElementById("sbs-all").offsetParent === null]);
    chk(some.length === 4 && some.includes(figure) && every.length === STORIES.length && at[1] && !some.includes(at[0]) && every.includes(at[0]), `4. ${w}: the list has what was found and the next three; All opens the rest, and goes to the first of them`, `${some.join(" ")} | ${at.join(" ")}`);
    await p.waitForTimeout(1200); await p.click("#gx-next"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 15000 }).catch(() => {});
    const then = await snap(p); chk(then.state === "play" && then.con === n, `4. ${w}: Next begins the next figure`, `${e.next}: ${then.con}`);
    chk(!p.errors.length, `4. ${w}: no error`, p.errors.join(" | ")); await p.context().close();
  };

  /* A night, six times as fast as it is played. */
  const nights = async (view, place) => {
    const p = await open(view, "", {}), w = `10. ${place}, ${view.width}`; await p.click(`[data-gx-mode="${place}"]`); const label = await p.textContent("#game-start"); await p.evaluate(() => { window.__ttGameRate = 8; }); await begin(p);
    const seen = [], t0 = Date.now(); let s = await snap(p), low = 1e9;
    while (Date.now() - t0 < 75000) { s = await snap(p); if (s.state !== "play") break; if (seen.at(-1) !== s.con) seen.push(s.con); if (s.done) { await p.keyboard.press("Enter"); await p.waitForTimeout(90); continue; } low = Math.min(low, await p.evaluate(() => { const n = document.querySelector(".gx-sbs__now"); return innerHeight - (n && n.offsetParent ? n.getBoundingClientRect().bottom : 0); })); await p.keyboard.type(R.fold(s.text.slice(s.at)), { delay: 6 }).catch(() => {}); }
    await p.waitForFunction(() => window.__ttGame.state === "end", null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(1200);
    const e = await p.evaluate(async () => { const g = (await import("/assets/js/profiles.js")).getActive().gameStats || {}; return { state: window.__ttGame.state, score: document.getElementById("gx-end-score").textContent, stats: document.getElementById("gx-end-stats").textContent, tip: document.getElementById("gx-end-tip").textContent, best: (g.byMode || {}), found: Object.keys((g.starbystar || {}).figures || {}).length, wide: document.documentElement.scrollWidth <= innerWidth }; }), m = e.best[`starbystar-${place}`] || {};
    chk(/Start/.test(label) && !/with/.test(label) && seen.length >= 2 && e.state === "end" && /stars?/.test(e.score) && m.highScore > 0 && m.wins === 1 && e.wide && low >= 0, `${w}: a night goes from figure to figure and ends at dawn, its score the stars`, JSON.stringify({ seen: seen.join(" "), score: e.score, wins: m.wins, low }));
    chk(e.found >= 1 && /Tonight/.test(e.tip) && !p.errors.length, `${w}: the figures made whole are on the chart`, `${e.found}, ${e.tip} ${p.errors.join()}`); await p.context().close();
  };

  /* The day's figure: the same on every page, and told again it is practice. */
  const today = async () => {
    const p = await open({ width: 390, height: 844 }, ""), { figureOfDay } = await mod("games/constellations-day.js"), con = figureOfDay(new Date().toISOString().slice(0, 10)), name = FIGURES.find((f) => f.con === con).name.replace(/^The /, "the ");
    await p.click('[data-gx-mode="daily"]'); await p.waitForTimeout(100); const label = await p.textContent("#game-start"); await begin(p); const s = await snap(p); while (await line(p)); await p.waitForTimeout(2200); await p.keyboard.press("Enter"); await p.waitForTimeout(1500);
    const e = await p.evaluate(async () => ({ state: window.__ttGame.state, next: document.getElementById("gx-next").hidden, best: ((await import("/assets/js/profiles.js")).getActive().gameStats.byMode || {})["starbystar-daily"], kept: localStorage.getItem("gt:star-daily"), found: document.getElementById("sbs-found").textContent }));
    chk(label.includes(name) && s.con === con && e.state === "end" && e.next && e.best && e.best.highScore > 0 && e.kept === new Date().toISOString().slice(0, 10) && /^1\/88/.test(e.found) && !p.errors.length, "11. Daily tells the day's constellation, keeps its best, and puts it on the chart", JSON.stringify([label.trim(), con, e])); await p.context().close();
  };

  /* The day's round on its board, in the build with accounts: what the page
     sends is judged by the check the account service makes. */
  const posts = async () => {
    const p = await open({ width: 390, height: 844 }, ""), api = await p.evaluate(() => (document.querySelector('meta[name="gt-api"]') || {}).content || "");
    if (!api) { console.log("  (12 skipped: this build has no accounts)"); await p.context().close(); return; }
    const { checkRound } = await mod("games/game-check.js"), cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" }, day = new Date().toISOString().slice(0, 10), later = new Date(Date.now() + 864e5).toISOString(), asked = []; let sent = null;
    await p.route("https://cloud.umami.is/**", (rt) => rt.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
    await p.route(`${api.replace(/\/$/, "")}/**`, async (rt) => {
      const req = rt.request(), u = new URL(req.url()), j = (b) => rt.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(b) });
      if (req.method() === "OPTIONS") return rt.fulfill({ status: 204, headers: cors });
      if (u.pathname === "/auth/me") return j({ user: { id: "u-1", handle: "BraveOtter42" }, expiresAt: later });
      if (u.pathname === "/lb/posting") return j({ on: true });
      if (u.pathname === "/lb/games/ticket") { asked.push(JSON.parse(req.postData() || "{}").board); return j({ ticket: "T", seed: 7, board: "starbystar-daily", day, posting: true }); }
      if (u.pathname === "/lb/games/submit") { sent = JSON.parse(req.postData()); return j({ accepted: true, board: "starbystar-daily", rank: 2, windows: [{ window: "day", improved: true, rank: 2, total: 5 }] }); }
      return j({});
    });
    await p.evaluate((later) => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: "BraveOtter42" }, expiresAt: later, lastVerifiedAt: new Date().toISOString() })), later);
    await p.goto(`${B}/practice/star-by-star/?mode=daily`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 15000 }); await begin(p);
    const s0 = await snap(p), story = STORIES.find((s) => s.con === s0.con); await p.keyboard.type("#"); await p.keyboard.press("Backspace");
    for (const ch of R.fold(story.lines.map((l) => l[1]).join(""))) { await p.keyboard.type(ch); await p.waitForTimeout(45 + Math.random() * 90); }
    await p.waitForTimeout(3000); await p.keyboard.press("Enter"); await p.waitForFunction(() => document.getElementById("gx-end-board").dataset.state === "posted", null, { timeout: 15000 }).catch(() => {});
    const said = await p.textContent("#gx-end-board"), v = sent && checkRound({ board: "starbystar-daily", day, log: sent.log, claimed: sent.claimed, pools: { stories: STORIES }, wallMs: 1e7 });
    chk(said === "Posted to Star by Star, Daily: 2nd today." && asked.join() === "starbystar-daily", "12. the day's round posts itself, and one line says where", said);
    chk(!!v && v.ok && v.score === story.lines.length - 1 && v.wrongs === 1 && sent.claimed.ms - v.ms > 2500, "12. the account service's own check takes it: the clear stars, and the time to the last star and not to Enter", JSON.stringify(v));
    await p.waitForTimeout(1200); await p.click("#gx-again"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 20000 }); while (await line(p)); await p.waitForTimeout(2200); await p.keyboard.press("Enter"); await p.waitForTimeout(2500);
    const again = await p.textContent("#gx-end-board"); chk(asked.length === 1 && /only your first whole telling/.test(again), "12. told again, it asks for no ticket and says why it is not posted", again);
    await p.context().close();
  };

  const fits = async (view) => {
    const bad = [];
    for (const st of STORIES) {
      const p = await open(view, st.con, { reducedMotion: "reduce" }); await p.evaluate(() => { window.__ttGameRate = 4; }); await begin(p);
      for (let i = 0; i < st.lines.length; i++) {
        const r = await p.evaluate(() => { const out = []; for (const s of [".gx-sbs__now", ".gx-sbs__next"]) { const e = document.querySelector(s); if (!e.offsetParent) continue; const b = e.getBoundingClientRect(); if (e.scrollWidth > e.clientWidth + 1 || b.bottom > innerHeight + 0.5 || b.left < 0) out.push(s); } const st = document.getElementById("gx-stage").clientHeight; if (st < 90) out.push(`sky ${st}`); return out; });
        if (r.length) bad.push(`${st.con} ${i + 1} ${r.join(" ")}`); await line(p);
      }
      await p.context().close();
    }
    chk(!bad.length, `7. ${view.width} by ${view.height}: every line of every story is whole and in view`, bad.slice(0, 5).join(", "));
  };

  /* Every figure at every lean, every twelve degrees round, against the hill
     as it is painted: its picture touches no mountain and no side. */
  const leans = async ([w, h]) => {
    const p = await open({ width: w, height: h + 100 }, "");
    const r = await p.evaluate(async ([w, h, base]) => {
      const [{ createHeavens }, { fetchFigure, storyOf }, { COUNTS }, { FIGURE }] = await Promise.all(["sky", "figures", "index"].map((n) => import(`${base}constellations-${n}.js`)).concat(import(`${base}constellation-field.js`)));
      const box = document.createElement("div"); box.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:9999`; document.body.append(box); const sky = createHeavens(box, { reduced: true }), bad = []; let ground = null, n = 0; sky.resize(w, h);
      for (const con of Object.keys(COUNTS)) { await fetchFigure(con); const f = FIGURE[con], go = storyOf(con).lines.map(([l]) => f.stars.findIndex((v) => v[4] === l)); for (let d = -180; d < 180; d += 12) {
        sky.open(f, go, (d * Math.PI) / 180);
        if (!ground) { sky.step(0.016); const k = document.createElement("canvas"); k.width = w; k.height = h; const g = k.getContext("2d"); const f = sky.front; g.drawImage(f, 0, new DOMMatrix(f.style.transform).f, w, parseFloat(f.style.height)); const e = g.getImageData(0, 0, w, h).data; ground = Array.from({ length: w }, (_, x) => { for (let y = 0; y < h; y++) if (e[(y * w + x) * 4 + 3] > 100) return y; return h; }); }
        n++; if (sky.outline.some(([x, y]) => x < 0 || x > w || y < 0 || y > ground[Math.min(w - 1, Math.max(0, Math.round(x)))])) bad.push(`${con} ${d}`);
      } }
      return { n, bad, crest: Math.min(...ground) };
    }, [w, h, `${B}/assets/js/games/`]);
    chk(!r.bad.length && r.crest > 0 && r.crest < h, `13. ${w} by ${h}: no figure meets the hill or a side, at any of ${r.n} leans`, r.bad.slice(0, 8).join(", ")); await p.context().close();
  };

  const tabs = async () => {
    const p = await open({ width: 320, height: 640 }, ""), out = [];
    for (const w of [320, 390, 1440]) { await p.setViewportSize({ width: w, height: 800 }); await p.waitForTimeout(150); out.push(...await p.evaluate((w) => [...document.querySelectorAll(".gx-mode, #game-start, #sbs-all, #sbs-list button")].filter((b) => b.scrollWidth > b.clientWidth + 1 || [...b.querySelectorAll("span")].some((s) => { const r = s.getBoundingClientRect(), q = b.getBoundingClientRect(); return !s.classList.contains("visually-hidden") && r.width && (r.left < q.left - 0.5 || r.right > q.right + 0.5 || s.scrollWidth > s.clientWidth + 1 && s.clientWidth > 0); })).map((b) => `${w} ${b.textContent.trim()}`), w)); }
    chk(!out.length, "7. every name on a tab, on Start, and in the list fits its place at 320, 390 and 1440", out.join(", ")); await p.context().close();
  };

  const still = async () => {
    const p = await open({ width: 390, height: 844 }, "Del", { reducedMotion: "reduce" }); await begin(p); await line(p); await p.waitForTimeout(300);
    const look = () => p.evaluate(() => [...document.querySelectorAll("#gx-stage canvas")].map((c) => { const k = document.createElement("canvas"); k.width = 60; k.height = 100; k.getContext("2d").drawImage(c, 0, 0, 60, 100); return k.toDataURL(); }).join());
    const a = await look(); await p.waitForTimeout(700); chk(a === await look(), "8. With less motion the sky stands still after a line"); for (let i = 0; i < 4; i++) await line(p); chk((await snap(p)).done && !p.errors.length, "8. and the figure is still made", p.errors.join()); await p.context().close();
  };

  /* The sky by itself, typed to by a script, sixty frames to a second of
     its own time and with nothing left out (__ttFullShow), so that the
     measure is the same on a slow machine; counted by the one counter of
     flashes (lib/flash.mjs). Two in a second at most, where three are safe,
     and no case at two with more than a fifth of a part near a third. The
     sky is as dark in both themes; what changes it is the hour of a night,
     so `dusk` and `dawn` are its lightest.
       FLASH=all npm run star-by-star             every size, speed and hour
       FLASH="CMa 1440 640 130 dark" npm run star-by-star */
  const flash = async (what) => {
    const slow = / slow$/.test(what), [con, w, h, wpm, hour] = what.split(" ").map((v, i) => (i && i < 4 ? Number(v) : v));
    const p = await open({ width: w, height: h + 100 }, con), base = `${B}/assets/js/games/`, z = 8;
    const r = await p.evaluate(async ([con, w, h, wpm, hour, z, base, src, pic, slow]) => {
      if (slow) window.__ttSlowShow = 4; else window.__ttFullShow = true;
      const counter = (0, eval)(`(${src})`), { createHeavens } = await import(`${base}constellations-sky.js`), { fetchFigure, storyOf } = await import(`${base}constellations-figures.js`), { FIGURE } = await import(`${base}constellation-field.js`), seen = (0, eval)(`(${pic})`), { telling, fold } = await import(`${base}constellations-rules.js`);
      const box = document.createElement("div"); box.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:9999`; document.body.append(box);
      await fetchFigure(con); const st = storyOf(con), f = FIGURE[con], sky = createHeavens(box, {}), g = telling(st), cw = Math.round(w / z), ch = Math.round(h / z), c = document.createElement("canvas"); c.width = cw; c.height = ch; const x = c.getContext("2d", { willReadFrequently: true }), n = counter(cw, ch, z);
      sky.open(f, st.lines.map(([l]) => f.stars.findIndex((v) => v[4] === l))); if (hour !== "dark") sky.light(hour === "dusk" ? 0.5 : 0.78);
      let t = 0, due = 0.5, tail = 0, frames = 0, seed = 7; const gap = 12 / wpm, rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      while (tail < 8) {
        t += 1 / 60;
        if (g.state.done) tail += 1 / 60; else while (t >= due && !g.state.done) { due += gap * (0.75 + rand() * 0.5); const s = g.state, l = s.line, res = g.key(fold(g.want())); if (res === "star" || res === "whole") { sky.place(1); if (res === "whole") sky.finish(); } else { sky.lift(s.at / s.lines[l].length); if (res === "word") sky.word(); } }
        sky.step(1 / 60); seen(box, x, 1 / z); n.see(x.getImageData(0, 0, cw, ch).data, t);
        if (++frames % 120 === 0) await new Promise((d) => setTimeout(d));
      }
      return { ...n.sum(t), calm: sky.calm };
    }, [con, w, h, wpm, hour, z, base, counter.toString(), pictureOf.toString(), slow]);
    const near = (v) => v.most > 2 || (v.most === 2 && v.next > 0.2);
    chk(!near(r.light) && !near(r.red) && r.calm === (slow ? 4 : 0), `9. ${con}, ${w} by ${h}, ${wpm} wpm, ${hour}: ${Math.max(r.light.most, r.red.most)} flashes at most in a second, ${slow ? "on a slow device" : "with nothing left out"}`, `${r.light.next} of a part goes through one more, at ${r.light.at} s; red ${r.red.most}, ${r.red.next}${slow || !r.calm ? "" : "; THE SKY WAS LIGHTENED"}`); await p.context().close();
  };
  const SIZES = [[390, 610], [768, 700], [1280, 640], [1440, 640]], every = (cons, speeds, hours) => cons.flatMap((c) => SIZES.flatMap(([w, h]) => speeds.flatMap((s) => hours.map((o) => `${c} ${w} ${h} ${s} ${o}`))));
  /* Slowly, a firework is by itself, so the short figures stand for all. */
  const ALL_FLASHES = [...every(STORIES.map((s) => s.con), [130, 180], ["dark"]), ...every(["Cru", "Cas", "Ari", "Del", "CrB", "CMa"], [25, 60], ["dark"]), ...every(["CMa", "Del", "Per", "Cru"], [60, 180], ["dusk", "dawn"]), ...every(["CMa", "Del", "Per", "Cru"], [60, 180], ["dark slow"])];
  const FLASHES = !process.env.FLASH ? ["CMa 1440 640 180 dark", "Cru 390 610 60 dusk", "CMa 1440 640 180 dark slow"] : process.env.FLASH === "all" ? ALL_FLASHES : process.env.FLASH.split(",");

  /* A visit brings only the figures it wants, and one that does not come is
     said and another offered. */
  const fetched = async () => {
    const files = async (what) => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), got = []; let shut = "";
      p.on("request", (q) => { const m = q.url().match(/figures\/(\w+)\.js/); if (m) got.push(m[1]); if (/constellations-(lines|pictures)\.js/.test(q.url())) got.push("ALL"); });
      await p.route(/figures\/\w+\.js/, (v) => (shut && new RegExp(shut).test(v.request().url()) ? v.abort() : v.continue()));
      await p.goto(`${B}/practice/star-by-star/?figure=Sco`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame); return what({ p, got, shut: (v) => { shut = v; } }).finally(() => ctx.close());
    };
    await files(async ({ p, got }) => {
      await p.waitForTimeout(500); const before = got.join(); await begin(p); const one = got.join();
      chk(before === "" && one === "sco", "a page brings no story until one is wanted, and then that one alone", `${before} | ${one}`);
    });
    await files(async ({ p, got }) => {
      await p.click('[data-gx-mode="north"]'); await begin(p); await p.waitForTimeout(600);
      const s = await snap(p); chk(got.length === 2 && got[0] === s.con.toLowerCase(), "a night brings its first story, and the next while that one is typed", got.join());
    });
    await files(async ({ p, got, shut }) => {
      shut("figures/sco"); await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "start" && /did not load/.test(document.getElementById("gx-root")?.textContent || document.body.innerText), null, { timeout: 15000 }).catch(() => {});
      const said = await p.evaluate(() => (document.body.innerText.match(/[^\n]*did not load[^\n]*/) || [""])[0]), start = (await p.textContent("#game-start")).trim(); await begin(p); const s = await snap(p);
      chk(/^The Scorpion did not load\. .+ is ready\.$/.test(said) && s.con !== "Sco" && s.text, "a story that does not come is said, and another is ready", JSON.stringify({ said, start, con: s.con }));
    });
    await files(async ({ p, shut }) => {
      shut("figures/"); await p.click("#game-start"); await p.waitForTimeout(1500); const said = await p.evaluate(() => (document.body.innerText.match(/[^\n]*did not load[^\n]*/) || [""])[0]), state = await p.evaluate(() => window.__ttGame.state);
      shut(""); await begin(p); chk(/Check your connection/.test(said) && state === "start" && (await snap(p)).con === "Sco", "with none to be had it says what to do, and Start works once the connection is back", JSON.stringify({ said, state }));
    });
    await files(async ({ p, shut }) => {
      await p.click('[data-gx-mode="north"]'); shut("figures/"); await p.click("#game-start"); await p.waitForTimeout(1200); chk((await p.evaluate(() => window.__ttGame.state)) === "start", "a night with no story to be had does not begin");
    });
  };
  /* With every story told, the list stays short and no name on the chart lies
     on another. */
  const grown = async (view) => {
    const ctx = await browser.newContext({ viewport: view, serviceWorkers: "block" }), p = await ctx.newPage(), figures = Object.fromEntries(STORIES.map((s, i) => [s.con, { w: 40, c: s.lines.length - (i === STORIES.length - 1 ? 1 : 0), n: 1 }]));
    await p.addInitScript((figures) => { localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: {}, settings: {}, sessions: [], gameStats: { rounds: 0, totalCaught: 0, byMode: {}, starbystar: { figures } }, achievements: [] }])); localStorage.setItem("tt:active-profile", JSON.stringify("p_gate")); }, figures);
    await p.goto(`${B}/practice/star-by-star/`, { waitUntil: "load" }); await p.waitForFunction(() => document.querySelectorAll("#sbs-list li").length > 0);
    const list = await p.evaluate(() => [...document.querySelectorAll("#sbs-list [data-con]")].map((b) => b.dataset.con));
    const over = await p.evaluate(async ([base, found]) => {
      const { drawChart } = await import(`${base}constellations-chart.js`), { ORDER } = await import(`${base}constellations.js`), { fetchFigure } = await import(`${base}constellations-figures.js`); await Promise.all(ORDER.map((c) => fetchFigure(c)));
      const size = Math.floor(Math.min(document.querySelector("#sbs-maps figure").clientWidth, 640)), th = Math.max(12, 14 * Math.max(0.62, Math.min(1.1, size / 620))) * 0.62;
      return [1, -1].map((side) => { const n = drawChart(document.createElement("canvas"), { size, side, dark: true, found, next: ORDER, dpr: 1 }).names; return [n.length, n.filter((a, i) => n.some((b, j) => j < i && Math.abs(a[0] - b[0]) < a[2] + b[2] && Math.abs(a[1] - b[1]) < th * 2)).length]; });
    }, [`${B}/assets/js/games/`, figures]);
    chk(list.length <= 9 && list.includes(STORIES.at(-1).con) && over.every(([n, o]) => n > 4 && o === 0), `${view.width}: with all ${STORIES.length} found the list is short, what is in haze is on it, and no name on the chart lies on another`, JSON.stringify({ list: list.length, over }));
    await ctx.close();
  };
  /* Building the sky three times over cost the press on Start most of a
     second on a slow phone. */
  const once = async (view) => {
    const p = await open(view, "Sco");
    const first = await p.evaluate(() => { document.getElementById("game-start").click(); return window.__ttGame.snapshot().builds; });
    await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 30000 });
    const then = await p.evaluate(() => window.__ttGame.snapshot());
    chk(!first && then.builds === 1, `${view.width}: the press on Start waits for no sky, and the sky is built once`, JSON.stringify({ first, builds: then.builds, calm: then.calm }));
    await p.context().close();
  };
  console.log("\nIn a browser");
  const jobs = [...(process.env.FLASH ? [] : [fetched, () => grown({ width: 390, height: 844 }), () => grown({ width: 1440, height: 900 }), () => once({ width: 390, height: 844 }), () => once({ width: 1440, height: 900 }), () => ends({ width: 1440, height: 900 }, "dark", "Cru", 0, "Sco"), () => ends({ width: 390, height: 844 }, "light", "Leo", 2, "Cru"), () => fits({ width: 390, height: 460 }), () => fits({ width: 320, height: 568 }), () => fits({ width: 1440, height: 900 }), still, () => leans([390, 610]), () => leans([1440, 640]), tabs, today, posts, () => nights({ width: 1440, height: 900 }, "north"), () => nights({ width: 390, height: 844 }, "south")]), ...FLASHES.map((f) => () => flash(f))];
  const wide = Number(process.env.JOBS) || 3; await Promise.all(Array.from({ length: wide }, async () => { for (let j; (j = jobs.shift());) try { await j(); } catch (e) { chk(false, "a part of the gate ran to its end", e.message.split("\n")[0]); } }));
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
