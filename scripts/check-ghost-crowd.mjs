#!/usr/bin/env node
/* check-ghost-crowd: release 59, a crowd of ghosts (plans/social.md,
   section 6; plans/boards.md, "Release 59"; engine/crowd.js,
   pages/crowd-run.js, pages/practice-boot.js).

   Node:
     A. The crowd: at most four, the nearest in speed to yours and each
        within 15% of it (59.1 A, 59.2 A); none near, none.
     B. Ghosts come only from runs submitted to today's daily board (an
        entry with a replay of that board and day), and never carry a
        handle.
     C. The board is read without a cookie or a referrer, by its id and
        day alone; a build without accounts asks nothing; no answer or an
        error gives no runs and no error; a replay is fetched only from
        the board's own address.
     D. The daily text is the daily board's words of the UTC day, built
        from the date; any other text has no crowd.
     E. Drawing: a ghost stands at the furthest place its typist had
        reached; with reduced motion, only at a word's start (59.5).
     F. The rules in the code and the sentences: the Settings switch
        (59.3 A), on by default, in a build with accounts only; the line
        under the text (59.4 A), likewise; the guide's sentences; the
        daily text sets no personal best; the Today page and the ranked
        Daily's ordinary test lead to it.
   Browser (BASE_URL; in whichever build was made, read from the page's
   gt-api tag, the service answered by the gate itself):
     G. Accounts on: typing the daily text against today's board gives
        four faint cursors, near the typist's speed, all from the board,
        hidden from screen readers, with no text, moving as the run goes;
        the board asked once and only the four chosen replays, with no
        cookie; no handle anywhere on the page; the line shows once, and
        not after a run with ghosts. With the service not answering: no
        ghost, no line, and the test runs as ever.
     H. Accounts off: the daily text is there, with no ghost, no line,
        no switch in Settings, and nothing asked.
     I. Reduced motion: ghosts stand only at a word's start.
     J. Ghosts on the daily text off, or an ordinary word test: no
        ghost, and nothing asked.

   Usage: node scripts/check-ghost-crowd.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-ghost-crowd.mjs */

import { readFileSync, readdirSync } from "node:fs";
import {
  CROWD_SIZE, NEAR_SHARE, CROWD_NOTE, GHOST_KEYS, crowdOn, isDailyBoard, dailyParamBoard, dailyLabel,
  dailyTextFor, dayOfText, pickCrowd, ghost, boardCandidates, ghostFromProof, boardRuns, boardGhost,
  placeAt, wordStep,
} from "../src/assets/js/engine/crowd.js";
import { rankedText, dailySeed, utcDay, useRankedWords } from "../src/assets/js/engine/ranked.js";
import { encodeLog, decodeLog, toBase64Url, fromBase64Url } from "../src/assets/js/share/codec.js";
import { controls } from "../src/assets/js/util/settings-copy.js";
import { DEFAULTS, KEYWORDS } from "../src/assets/js/util/settings-meta.js";
import { storeDefault } from "./lib/stored-profile.mjs";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");

const DAY = utcDay(Date.now());
const TEXT = rankedText("daily", dailySeed(DAY));
const HANDLES = ["SteadyHeron208", "QuietOtter419", "BrightFox112", "CalmLynx305", "SwiftCrane77"];
/* A run typed through the text without a mistake, one key every
   12000 / wpm ms, as a keystroke log. */
const keylogAt = (text, wpm) => Array.from(text).map((ch) => [ch, 12000 / wpm]);
const decode = (log) => decodeLog(fromBase64Url(log)).entries;

console.log("\n## A. Four at most, near your speed");
{
  chk(CROWD_SIZE === 4 && NEAR_SHARE === 0.15, "four ghosts, within 15% (the board's 59.1 A and 59.2 A)");
  const runs = [20, 34, 35, 38, 40, 41, 43, 46, 47, 90].map((w, i) => ({ wpm: w, i }));
  const got = pickCrowd(runs, 40).map((r) => r.wpm);
  chk(JSON.stringify(got) === JSON.stringify([40, 41, 38, 43]), "the four nearest to 40 wpm, nearest first", JSON.stringify(got));
  chk(pickCrowd(runs, 40).every((r) => Math.abs(r.wpm - 40) <= 6), "each within 15% of 40, 34 to 46");
  chk(JSON.stringify(pickCrowd(runs, 100).map((r) => r.wpm)) === "[90]", "only one run near 100 wpm: one ghost");
  chk(pickCrowd(runs, 200).length === 0, "none near: none, and nothing to say");
  chk(pickCrowd([], 40).length === 0 && pickCrowd(null, 40).length === 0, "no runs: none");
  const mid = pickCrowd([{ wpm: 50 }, { wpm: 52 }, { wpm: 54 }, { wpm: 90 }, { wpm: 10 }], null).map((r) => r.wpm);
  chk(JSON.stringify(mid) === "[52,50,54]", "with no speed of yours yet, the middle of the runs stands in (52 wpm), the slower first on a tie", JSON.stringify(mid));
  chk(JSON.stringify(pickCrowd(runs, 40)) === JSON.stringify(pickCrowd(runs.slice().reverse(), 40)), "the same runs give the same crowd, in any order");
  chk(pickCrowd([{ wpm: 0 }, { wpm: -3 }, { wpm: "x" }, {}], 40).length === 0, "a run with no speed is left out");
}

console.log("\n## B. Only runs submitted to today's daily board, never a handle");
{
  const board = {
    board: "daily", period: DAY,
    entries: [
      { rank: 1, handle: HANDLES[0], wpm: 61.2, proof: `/lb/daily/proof/${HANDLES[0]}?period=${DAY}`, public: true, pic: "x" },
      { rank: 2, handle: HANDLES[1], wpm: 44.1, proof: null },
      { rank: 3, handle: HANDLES[2], wpm: 41.5, proof: `/lb/daily/proof/${HANDLES[2]}?period=${DAY}` },
      { rank: 4, handle: "OtherBoard1", wpm: 40, proof: `/lb/words-50/proof/OtherBoard1?period=${DAY}` },
    ],
  };
  const c = boardCandidates(board, "daily", DAY);
  chk(c.length === 2 && c.every((x) => x.from === "board" && x.proof.startsWith("/lb/daily/proof/")), "only entries with a replay on this board are taken", JSON.stringify(c));
  chk(c.every((x) => JSON.stringify(Object.keys(x).sort()) === '["from","proof","wpm"]'), "each keeps its speed and its replay's address, and nothing else");
  chk(!c.some((x) => "handle" in x || "pic" in x || "rank" in x), "no handle, picture or rank is kept");
  chk(boardCandidates({ ...board, period: "2020-01-01" }, "daily", DAY).length === 0 && boardCandidates({ ...board, board: "words-50" }, "daily", DAY).length === 0, "an answer for another day or board gives none");
  /* Release 246: today's replays held until the day closes say so, and an older answer does not. */
  const heldBoard = { ...board, entries: [{ rank: 1, handle: HANDLES[0], wpm: 61.2, proof: null, proofHeld: true, proofAt: "2099-01-01T00:00:00.000Z" }] };
  chk(boardCandidates(heldBoard, "daily", DAY).length === 0 && boardCandidates(heldBoard, "daily", DAY).held === true && !boardCandidates(board, "daily", DAY).held,
    "held replays give no ghost, and say they are held; an older answer says nothing new");
  chk(read("src/assets/js/pages/crowd-run.js").includes("HELD_NOTE") && /"Replays open when the day closes\."/.test(read("src/assets/js/engine/crowd.js")), "where the ghosts would be, the line says replays open when the day closes");
  chk(boardCandidates(null, "daily", DAY).length === 0 && boardCandidates({ board: "daily", period: DAY }, "daily", DAY).length === 0, "no answer, or no entries: none");
  const log = toBase64Url(encodeLog(keylogAt(TEXT, 44), { quantum: 1 }));
  const proof = { board: "daily", period: DAY, handle: HANDLES[2], seed: dailySeed(DAY), text: TEXT, prefs: 0, log, wpm: 44, raw: 44, acc: 100, ms: 70000, at: DAY + "T08:00:00Z" };
  const g = ghostFromProof(proof, { board: "daily", day: DAY, text: TEXT, decode });
  chk(g && JSON.stringify(Object.keys(g)) === JSON.stringify(GHOST_KEYS) && g.from === "board" && g.entries.length === TEXT.length, "a replay becomes a ghost of four parts: where from, speed, keys and settings", JSON.stringify(g && Object.keys(g)));
  chk(g && !JSON.stringify(g).includes(HANDLES[2]) && !JSON.stringify(g).includes(proof.at), "the ghost carries no handle and no date");
  chk(ghostFromProof({ ...proof, text: TEXT + " more" }, { board: "daily", day: DAY, text: TEXT, decode }) === null, "a replay of another text is refused");
  chk(ghostFromProof({ ...proof, period: "2020-01-01" }, { board: "daily", day: DAY, text: TEXT, decode }) === null && ghostFromProof({ ...proof, board: "daily-pl" }, { board: "daily", day: DAY, text: TEXT, decode }) === null, "a replay of another day or board is refused");
  chk(ghostFromProof({ ...proof, log: "!!" }, { board: "daily", day: DAY, text: TEXT, decode }) === null, "a replay that does not decode is refused");
  const any = ghost({ from: "device", wpm: 40.123, entries: [["a", 100]], prefs: { forgiveErrors: true }, handle: "Me123" });
  chk(JSON.stringify(Object.keys(any)) === JSON.stringify(GHOST_KEYS) && any.from === "board" && !("handle" in any) && any.wpm === 40.12, "a ghost is a run of the board and holds the four parts only, whatever it is handed", JSON.stringify(any));
  const run = read("src/assets/js/pages/crowd-run.js");
  chk(!/replay-store/.test(run) && /pickCrowd\(theirs, you\)/.test(run), "the crowd is the board's runs alone: nothing of this browser's own runs is read");
}

console.log("\n## C. The board is read without a cookie, and only from its own address");
{
  const fake = (answers, o = {}) => {
    const sent = [];
    return {
      sent,
      document: { querySelector: () => (o.noApi ? null : { getAttribute: () => "https://api.example" }) },
      fetch: (url, init) => {
        sent.push({ url, init });
        const a = answers.shift();
        if (a === "fail") return Promise.reject(new Error("offline"));
        return Promise.resolve({ ok: a !== 500, json: () => Promise.resolve(a) });
      },
    };
  };
  const w = fake([{ board: "daily", period: DAY, entries: [{ handle: HANDLES[0], wpm: 40, proof: `/lb/daily/proof/${HANDLES[0]}?period=${DAY}` }] }]);
  const list = await boardRuns("daily", DAY, { win: w });
  chk(list.length === 1 && w.sent.length === 1 && w.sent[0].url === `https://api.example/lb/daily?period=${DAY}`, "today's daily board, by its id and day", JSON.stringify(w.sent.map((s) => s.url)));
  chk(w.sent[0].init.credentials === "omit" && w.sent[0].init.referrerPolicy === "no-referrer" && w.sent[0].init.method === "GET", "without credentials or referrer");
  const off = fake([], { noApi: true });
  chk((await boardRuns("daily", DAY, { win: off })).length === 0 && off.sent.length === 0, "a build without accounts asks nothing");
  chk((await boardRuns("daily", DAY, { win: fake(["fail"]) })).length === 0 && (await boardRuns("daily", DAY, { win: fake([500]) })).length === 0, "no answer, or an error: no runs, and no error");
  const no = fake([]);
  chk((await boardRuns("words-50", DAY, { win: no })).length === 0 && no.sent.length === 0, "no other board is asked for");
  const pw = fake(["fail"]);
  chk(await boardGhost({ proof: "/lb/words-50/proof/X?period=" + DAY }, { board: "daily", day: DAY, text: TEXT, decode }, { win: pw }) === null && pw.sent.length === 0, "a replay is fetched only from the daily board's own address");
  const log = toBase64Url(encodeLog(keylogAt(TEXT, 41), { quantum: 1 }));
  const gw = fake([{ board: "daily", period: DAY, handle: HANDLES[1], text: TEXT, log, wpm: 41 }]);
  const g = await boardGhost(list[0], { board: "daily", day: DAY, text: TEXT, decode }, { win: gw });
  chk(g && g.from === "board" && gw.sent[0].url === `https://api.example${list[0].proof}` && gw.sent[0].init.credentials === "omit", "the chosen replay, without a cookie", JSON.stringify(gw.sent.map((s) => s.url)));
  chk(await boardGhost(list[0], { board: "daily", day: DAY, text: TEXT, decode }, { win: fake(["fail"]) }) === null, "a replay that does not come gives no ghost, and no error");
}

console.log("\n## D. The daily text");
{
  chk(dailyTextFor("daily", DAY) === TEXT && TEXT.split(" ").length === 50, "today's daily text is the daily board's 50 words of the UTC day");
  chk(dayOfText("daily", TEXT) === DAY, "the text on screen is known as today's");
  const yday = utcDay(Date.now() - 86400000);
  chk(dayOfText("daily", rankedText("daily", dailySeed(yday))) === yday, "a run begun just before midnight keeps its day");
  chk(dayOfText("daily", "the quick brown fox") === null && dayOfText("daily", rankedText("daily", dailySeed("2020-01-01"))) === null, "any other text, or another day's, has no crowd");
  chk(dailyParamBoard("1") === "daily" && dailyParamBoard("daily") === "daily" && dailyParamBoard("daily-pl") === "daily-pl", "the address names English's daily text, or a language's");
  chk(["words-50", "time-15", "weekly", "year", "", null, "daily-xx"].every((v) => dailyParamBoard(v) === null) && !isDailyBoard("words-50"), "no other board is a daily text");
  chk(dailyLabel("daily") === "Daily text" && dailyLabel("daily-pl") === "Daily text, Polish", "its name: Daily text, with the language when it is not English");
  const pl = (await import("../src/assets/js/engine/ranked-words/pl.js")).default;
  useRankedWords("pl", pl);
  chk(dailyTextFor("daily-pl", DAY) === rankedText("daily-pl", dailySeed(DAY)) && dailyTextFor("daily-pl", DAY) !== TEXT, "a language's daily text is its own board's words");
}

console.log("\n## E. Where a ghost stands");
{
  const reach = [0, 100, 200, 300, Infinity];
  chk(placeAt(reach, 0) === 0 && placeAt(reach, 150) === 1 && placeAt(reach, 300) === 3 && placeAt(reach, 1e9) === 3, "the furthest place reached by then");
  const t = "the cat sat";
  const steps = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((p) => wordStep(t, p));
  chk(JSON.stringify(steps) === "[0,0,0,0,4,4,4,4,8,8,8,11]", "with reduced motion, only at a word's start or the end", JSON.stringify(steps));
}

console.log("\n## F. The rules in the code, and the sentences");
{
  chk(crowdOn({}) && crowdOn(null) && crowdOn({ crowdGhosts: true }) && !crowdOn({ crowdGhosts: false }), "Ghosts on the daily text is on unless turned off");
  const c = controls["pref-crowdGhosts"];
  chk(c && c.label === "Ghosts on the daily text" && c.guide === "while-you-type-settings" && c.accountsOnly === true, "the Settings switch is named as the board drew it, in a build with accounts only", JSON.stringify(c));
  chk(DEFAULTS["pref-crowdGhosts"] === true && /ghost/.test(KEYWORDS["pref-crowdGhosts"] || ""), "Settings shows it on for a new profile, and finds it by ghost");
  chk(/crowdGhosts: true,/.test(read("src/assets/js/profiles.js")), "a new profile has it on");
  const parts = readdirSync(new URL("../src/_includes/partials/settings/", import.meta.url)).filter((f) => f.endsWith(".njk"));
  const homes = parts.filter((f) => read(`src/_includes/partials/settings/${f}`).includes("pref-crowdGhosts"));
  const wyt = read("src/_includes/partials/settings/while-you-type.njk");
  chk(JSON.stringify(homes) === '["while-you-type.njk"]' && /\{%- if site\.accounts\.enabled %\}[^%]*?\{#-[\s\S]*?-#\}\s*\{\{ row\.toggle\("pref-crowdGhosts"/.test(wyt), "one home: While you type, beside the pace cursor (59.3 A), with accounts on", homes.join(", "));
  const sb = read("src/assets/js/pages/settings-boot.js");
  chk(/"crowdGhosts",/.test(sb) && /DEFAULT_ON = new Set\([^)]*"crowdGhosts"/.test(sb), "the page reads and writes it, on by default");
  const shell = read("src/_includes/partials/practice/typing-shell.njk");
  chk(CROWD_NOTE === "Faint cursors are earlier runs from today. They have no names."
    && shell.includes(`{%- if site.accounts.enabled %}\n  <p class="tt-crowd-note" id="tt-crowd-note" hidden>${CROWD_NOTE}</p>\n  {%- endif %}`), "the line under the text is the board's (59.4 A), hidden until ghosts show, with accounts on");
  const run = read("src/assets/js/pages/crowd-run.js");
  chk(/setAttribute\("aria-hidden", "true"\)/.test(run) && !/textContent = (?!CROWD_NOTE|HELD_NOTE)/.test(run) && !/\.handle\b/.test(run), "a ghost is hidden from screen readers, holds no text, and no handle is read");
  chk(/SEEN_KEY, "1"/.test(run) && /this\.noteOn = !!this\.note && !seen\(win\)/.test(run), "the line goes once this browser has finished a run with ghosts");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/if \(state\._dailyText\) return "practice";/.test(boot), "the daily text sets no personal best");
  chk(/pacePrefs\.crowdGhosts !== false && document\.querySelector\('meta\[name="gt-api"\]'\)/.test(boot) && /ranked\.spec && ranked\.spec\.daily \? ranked\.board : null\) : state\._dailyText/.test(boot), "the crowd comes on the daily text only, ranked or not, with the switch on and the service in the build");
  chk(/if \(params\.has\("daily"\) && state\.mode === "words" && !challengeId\)/.test(boot), "the daily text is a words test the address asks for");
  const today = read("src/today.njk");
  chk(today.includes(`["daily", "Daily text", "/practice/?mode=words&words=50&lang=en-1k&daily=1", false]`), "the Today page leads to the daily text, in both builds");
  const rr = read("src/assets/js/pages/ranked-run.js");
  chk(/if \(spec\.daily\) return `\/practice\/\?mode=words&words=\$\{spec\.words \|\| 50\}&lang=\$\{spec\.lang \|\| "en"\}-1k&daily=\$\{encodeURIComponent\(spec\.id\)\}`;/.test(rr), "the ranked Daily's ordinary test is the same day's words, with no account");
  const guide = read("src/_includes/partials/guide/settings.md");
  chk(guide.includes("so it is never taken for your cursor.{% if site.accounts.enabled %}\n- **Ghosts on the daily text:** on the daily text, the same 50 words for everyone today, up to four thin, faint cursors race with you, with no account needed. Each is a run already sent to today's daily board, near your recent speed on word tests, and none has a name.")
    && guide.includes("With no such run, or when the board cannot be reached, there is none. It starts on.{% endif %}"),
  "the guide says the ghosts are runs sent to today's board, with accounts on only");
  const lib = read("src/_includes/partials/guide/library.md");
  chk(lib.includes("{% if site.accounts.enabled %}On the daily text, runs already sent to today's daily board near your speed race with you as faint cursors, with no names (Settings, under While you type, turns them off). {% endif %}"), "the guide's Today paragraph names the ghosts only with accounts");
  const privacy = read("src/privacy.md");
  chk(privacy.includes("the practice page asks, without a cookie, for today's daily board and the replays of up to four runs on it"), "the privacy page names the board's read, with accounts on");
  const entry = read("src/changelog/release-59.md");
  chk(/\{% if site\.accounts\.enabled -%\}\n- New: A crowd of ghosts:[^\n]*run already sent to today's daily board[^\n]*\n[^\n]*\n\{% endif -%\}/.test(entry), "What's new speaks of the ghosts only in a build with accounts");
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  /* Today's board: four runs near 40 wpm, one far, one without a replay. */
  const BOARD = [[HANDLES[0], 39], [HANDLES[1], 41], [HANDLES[2], 42], [HANDLES[3], 44], [HANDLES[4], 80]];
  const proofOf = (h, wpm) => ({ board: "daily", period: DAY, handle: h, seed: dailySeed(DAY), text: TEXT, prefs: 0, log: toBase64Url(encodeLog(keylogAt(TEXT, wpm).map(([c, d]) => [c, Math.round(d)]), { quantum: 1 })), wpm, raw: wpm, acc: 100, consistency: 90, ms: 60000, at: `${DAY}T07:00:00.000Z`, layout: null });

  async function page({ reduced = false, crowdGhosts = true, down = false } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", ...(reduced ? { reducedMotion: "reduce" } : {}) });
    const asked = [];
    await ctx.route(/\/lb\/daily(\?|\/proof\/)/, async (route) => {
      const r = route.request();
      const u = new URL(r.url());
      asked.push({ path: u.pathname, cookie: (await r.allHeaders()).cookie || "" });
      if (down) return route.abort();
      const head = { "Access-Control-Allow-Origin": "*" };
      if (u.pathname === "/lb/daily") {
        const entries = BOARD.map(([h, w], i) => ({ rank: i + 1, handle: h, wpm: w, raw: w, acc: 100, consistency: 90, ms: 60000, at: `${DAY}T07:00:00.000Z`, layout: null, public: true, pic: null, proof: `/lb/daily/proof/${h}?period=${DAY}` }));
        entries.push({ rank: 6, handle: "NoReplay77", wpm: 40, proof: null });
        return route.fulfill({ status: 200, contentType: "application/json", headers: head, body: JSON.stringify({ board: "daily", period: DAY, layout: null, entries, total: 6, version: 2 }) });
      }
      const h = decodeURIComponent(u.pathname.split("/").pop());
      const b = BOARD.find(([x]) => x === h);
      if (!b) return route.fulfill({ status: 404, contentType: "application/json", headers: head, body: "{}" });
      return route.fulfill({ status: 200, contentType: "application/json", headers: head, body: JSON.stringify(proofOf(b[0], b[1])) });
    });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    await storeDefault(p);
    await p.evaluate(async ({ crowdGhosts }) => {
      const m = await import("/assets/js/profiles.js");
      const at = new Date().toISOString();
      m.updateActive((prof) => {
        prof.preferences = { ...(prof.preferences || {}), crowdGhosts };
        /* A recent average of 40 wpm on word tests. */
        prof.sessions = [38, 40, 42].map((w, i) => ({ id: `s_g${i}`, at, mode: "words", wpm: w, acc: 98 }));
        return prof;
      });
    }, { crowdGhosts });
    return { ctx, p, asked };
  }
  const crowd = (p) => p.evaluate(() => (window.__ttCrowd ? window.__ttCrowd.state() : null));
  async function openDaily(p, wait = true) {
    await p.goto(`${B}/practice/?mode=words&words=50&lang=en-1k&daily=1`, { waitUntil: "load" });
    await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 10000 });
    if (wait) await p.waitForFunction(() => window.__ttCrowd && window.__ttCrowd.state().length, null, { timeout: 8000 }).catch(() => {});
  }
  async function typeSome(p, n) {
    const t = await p.evaluate(() => window.__tt.target);
    await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
    await p.keyboard.type(String(t).slice(0, n), { delay: 70 });
  }
  const noteShown = (p) => p.evaluate(() => { const n = document.getElementById("tt-crowd-note"); return n && !n.hidden ? n.textContent.trim() : ""; });

  const probe = await browser.newPage();
  await probe.goto(`${B}/today/`, { waitUntil: "load" });
  const accounts = await probe.evaluate(() => !!document.querySelector('meta[name="gt-api"]'));
  const row = await probe.evaluate(() => { const a = document.getElementById("today-daily"); return a ? { href: a.getAttribute("href"), text: a.textContent.trim() } : null; });
  await probe.goto(`${B}/settings/`, { waitUntil: "load" });
  await probe.waitForTimeout(500);
  const sw = await probe.evaluate(() => { const el = document.getElementById("pref-crowdGhosts"); const n = document.getElementById("pref-crowdGhosts-name"); return el ? { on: el.checked, name: n && n.textContent.trim(), group: !!el.closest('[id="while-you-type"]') } : null; });
  await probe.close();
  console.log(`\n  (a build with accounts ${accounts ? "on" : "off"})`);
  chk(row && row.href === "/practice/?mode=words&words=50&lang=en-1k&daily=1" && /Daily text/.test(row.text), "the Today page has the Daily text row", JSON.stringify(row));

  if (accounts) {
    console.log("\n## G. Accounts on: a crowd from today's board");
    chk(sw && sw.on && sw.name === "Ghosts on the daily text" && sw.group, "Settings has the switch under While you type, on", JSON.stringify(sw));
    {
      const { ctx, p, asked } = await page();
      await openDaily(p);
      const target = await p.evaluate(() => window.__tt.target);
      chk(target === TEXT, "the daily text is today's 50 words", String(target).slice(0, 60));
      const caption = await p.evaluate(() => { const c = document.getElementById("tt-caption"); return c && !c.hidden ? c.textContent.trim() : ""; });
      chk(/Daily text/.test(caption), "the line above the text names it", caption);
      const s = await crowd(p);
      chk(s && s.length === 4 && s.every((g) => g.from === "board"), "four ghosts, every one a run of today's board", JSON.stringify(s));
      chk(s && JSON.stringify(s.map((g) => g.wpm).sort((a, b) => a - b)) === "[39,41,42,44]", "the four within 15% of the typist's 40 wpm, the run at 80 left out", JSON.stringify(s && s.map((g) => g.wpm)));
      const lists = asked.filter((a) => a.path === "/lb/daily"), proofs = asked.filter((a) => a.path.startsWith("/lb/daily/proof/"));
      chk(lists.length === 1 && proofs.length === 4 && asked.every((a) => !a.cookie), "the board asked once and only the four chosen replays, with no cookie", JSON.stringify(asked));
      const els = await p.evaluate(() => [...document.querySelectorAll(".tt-crowd-ghost")].map((e) => ({ hidden: e.getAttribute("aria-hidden"), text: e.textContent, html: e.innerHTML })));
      chk(els.length === 4 && els.every((e) => e.hidden === "true" && !e.text && !e.html), "each is an empty mark hidden from screen readers", JSON.stringify(els));
      await typeSome(p, 30);
      await p.waitForTimeout(400);
      const moved = await crowd(p);
      chk(moved && moved.every((g) => g.on && g.index > 0) && moved.some((g) => g.index < 30), "they move as the run goes, each at its own pace", JSON.stringify(moved));
      chk(await noteShown(p) === CROWD_NOTE, "the line under the text says what they are");
      const html = await p.content();
      chk(!HANDLES.some((h) => html.includes(h)) && !html.includes("NoReplay77"), "no handle is anywhere on the page");
      /* Esc ends the run: a run finished with ghosts, so the line goes. */
      await p.keyboard.press("Escape");
      await p.waitForFunction(() => { const r = document.getElementById("tt-results"); return r && !r.hidden; }, null, { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(300);
      chk(!(await p.evaluate(() => /New personal best/i.test((document.getElementById("tt-results") || {}).textContent || ""))), "the daily text sets no personal best");
      await p.evaluate(() => window.ttRepeat && window.ttRepeat());
      await p.waitForFunction(() => window.__ttCrowd && window.__ttCrowd.state().length, null, { timeout: 8000 }).catch(() => {});
      await typeSome(p, 6);
      await p.waitForTimeout(300);
      const after = await p.evaluate(() => ({ note: !document.getElementById("tt-crowd-note").hidden, n: window.__ttCrowd ? window.__ttCrowd.state().length : 0 }));
      chk(after.n === 4 && !after.note, "the next run still has its ghosts, and the line has gone", JSON.stringify(after));
      chk(asked.length === lists.length + proofs.length, "and nothing more was asked for them");
      await ctx.close();
    }
    {
      const { ctx, p, asked } = await page({ down: true });
      await openDaily(p, false);
      await p.waitForTimeout(1500);
      await typeSome(p, 12);
      await p.waitForTimeout(500);
      const st = await p.evaluate(() => document.getElementById("tt-stage").dataset.state);
      chk(asked.length >= 1 && await crowd(p) === null && await p.evaluate(() => document.querySelectorAll(".tt-crowd-ghost").length) === 0 && !(await noteShown(p)) && st === "running",
        "the service not answering: no ghost, no line, and the test runs as ever", JSON.stringify({ asked: asked.length, st }));
      await ctx.close();
    }
  } else {
    console.log("\n## H. Accounts off: the daily text, and no crowd");
    chk(sw === null, "Settings has no Ghosts on the daily text", JSON.stringify(sw));
    const { ctx, p, asked } = await page();
    await openDaily(p, false);
    chk(await p.evaluate(() => window.__tt.target) === TEXT, "the daily text is today's 50 words");
    await typeSome(p, 20);
    await p.waitForTimeout(1200);
    chk(await crowd(p) === null && await p.evaluate(() => document.querySelectorAll(".tt-crowd-ghost").length === 0 && !document.getElementById("tt-crowd-note")) && asked.length === 0,
      "no ghost, no line in the page, and nothing asked", JSON.stringify(asked));
    await ctx.close();
  }

  if (accounts) {
    console.log("\n## I. Reduced motion");
    {
      const { ctx, p } = await page({ reduced: true });
      await openDaily(p);
      await typeSome(p, 40);
      await p.waitForTimeout(500);
      const s = await crowd(p);
      chk(s && s.length && s.every((g) => g.index === 0 || g.index >= TEXT.length || TEXT[g.index - 1] === " "), "each ghost stands at a word's start", JSON.stringify(s && s.map((g) => g.index)));
      await ctx.close();
    }

    console.log("\n## J. Switched off, and other tests");
    {
      const { ctx, p, asked } = await page({ crowdGhosts: false });
      await openDaily(p, false);
      await typeSome(p, 8);
      await p.waitForTimeout(800);
      chk(await crowd(p) === null && await p.evaluate(() => document.querySelectorAll(".tt-crowd-ghost").length) === 0 && asked.length === 0, "Ghosts on the daily text off: none, and nothing asked", JSON.stringify(asked));
      await ctx.close();
    }
    {
      const { ctx, p, asked } = await page();
      await p.goto(`${B}/practice/?mode=words&words=50&lang=en-1k`, { waitUntil: "load" });
      await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 10000 });
      await typeSome(p, 8);
      await p.waitForTimeout(800);
      chk(await crowd(p) === null && asked.length === 0, "an ordinary word test has no crowd and asks nothing", JSON.stringify(asked));
      await ctx.close();
    }
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks G to J are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
