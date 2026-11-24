#!/usr/bin/env node
/* check-sequences: the endless runs (plans/boards.md, "Endless runs";
   sequences/sequences.js, sequences/seq-check.js, pages/endless-run.js,
   the Worker's src/lb/sequences.ts and migration 0068). The service's
   own handling (tickets, the replay's verdicts, Pi Day, the record near
   the end of the digits, posting off, Remove my entries) is tested in
   workers/api/test/sequences.test.ts.

   Node, always:
     A. The digits: 100,000 places of pi, e, the golden ratio and the
        square root of 2, in chunks of 10,000, each beginning with the
        published places written here; pi's six nines at place 762;
        the Worker importing every chunk.
     B. The rules: stop on error holds the cursor on a wrong key until
        the right key or Backspace, and never takes back a right key;
        sudden death ends on one wrong key and keeps what came before; a
        minute with no key ends a run; a sprint ends at its last item;
        Roman numerals end at MMMCMXCIX; powers of two and Fibonacci
        numbers are exact; hexadecimal is in capitals; the phonetic
        alphabet spells Alfa and Juliett; the keyboard's rows go each
        way; the elements and countries are whole and in order; capitals
        and accents do not count.
     C. The Worker's check and the page's card agree on sample runs, and
        a claim the keys did not earn is refused.
     D. The account service: migration 0068 is additive, its tables go
        with their account, and the routes, Remove my entries and the
        sweep reach them.
     E. The site's source: the page in both builds, the board page only
        with accounts, More modes' rows, the guide's section with its
        board part only with accounts, What's new's entry with its board
        line only with accounts, Pi Day's line on the home page, and no
        dash or Apple in the words.
   The build (when _site is there): F. the pages in each build.
   Browser (BASE_URL): G. a Pi run holds a wrong digit, takes the right
   one, ends with End and shows its card; sudden death ends on a wrong
   key; Pi from memory shows nothing ahead; the list has every run.

   Usage: node scripts/check-sequences.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-sequences.mjs */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../src/assets/js/sequences/sequences.js";
import { checkSeqRun } from "../src/assets/js/sequences/seq-check.js";
import { LAYOUTS } from "../src/assets/js/engine/layouts.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const squash = (s) => s.replace(/\s+/g, " ");
const DASH = /[–—]/;

/* The first 50 places after the point, as published. */
const PUBLISHED = {
  pi: "14159265358979323846264338327950288419716939937510",
  e: "71828182845904523536028747135266249775724709369995",
  phi: "61803398874989484820458683436563811772030917980576",
  sqrt2: "41421356237309504880168872420969807856967187537694",
};
const DIGITS = {};

console.log("\n## A. The digits");
{
  const dir = join(ROOT, "src/data/digits");
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")).sort() : [];
  for (const id of Object.keys(PUBLISHED)) {
    const mine = files.filter((f) => f.startsWith(`${id}-`));
    const chunks = mine.map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));
    const all = chunks.map((c) => c.digits).join("");
    DIGITS[id] = all;
    const total = chunks[0] ? chunks[0].total : 0;
    chk(total >= 100000 && all.length === total && /^\d+$/.test(all) && chunks.every((c, i) => c.from === i * S.DIGIT_CHUNK && c.digits.length <= S.DIGIT_CHUNK && c.total === total),
      `${id}: ${total.toLocaleString("en-US")} places, in ${chunks.length} chunks of ${S.DIGIT_CHUNK.toLocaleString("en-US")}`);
    chk(all.startsWith(PUBLISHED[id]), `${id}: the first 50 places are the published ones`, all.slice(0, 50));
  }
  chk(DIGITS.pi.slice(761, 767) === "999999", "pi: places 762 to 767 are the six nines");
  const ts = read("workers/api/src/lb/sequence-digits.ts");
  chk(files.every((f) => ts.includes(`src/data/digits/${f}`)), "the Worker imports every chunk, so it checks against the digits shown");
  chk(/export const DIGITS = \d+;/.test(read("scripts/build-digits.mjs")), "shipping more digits is one line in the generator (DIGITS)");
}

console.log("\n## B. The rules");
const rows = LAYOUTS.qwerty;
{
  const st = S.createStream("pi", { digits: DIGITS.pi, total: DIGITS.pi.length });
  const r = S.createRun(st);
  r.key("3", 0); r.key(".", 100);
  r.key("9", 200);
  const held = r.state.pos === 2 && r.state.held === "9";
  r.key("8", 300);
  const still = r.state.pos === 2 && r.state.held === "8" && r.state.errors === 2;
  r.key("1", 400);
  chk(held && still && r.state.pos === 3 && r.state.held === null, "a wrong key is held in the cursor's place; nothing goes further until the right key", JSON.stringify(r.state));
  r.key("7", 500); r.key("\b", 600);
  const cleared = r.state.held === null && r.state.pos === 3;
  r.key("\b", 650);
  chk(cleared && r.state.pos === 3, "Backspace clears a held key, and never takes back a right one");
  r.key("4", 700); r.key("0", 800); r.end("end");
  const res = r.result();
  chk(res.items === 2 && res.chars === 4 && res.ms === 700 && res.errors === 4 && !r.state.held, "the run keeps what was right: 2 digits, timed to the last right key, with no error left standing", JSON.stringify(res));

  const d = S.createRun(S.createStream("count"), { death: true });
  for (const k of "1 2 3 4 5") d.key(k, 0);
  d.key("7", 10); d.key(" ", 20); d.key("6", 30);
  const dr = d.result();
  chk(d.state.over && d.state.endedBy === "wrong" && d.state.wrongKey === "7" && dr.items === 5 && dr.chars === 9, "sudden death ends on one wrong key, keeping what came before it", JSON.stringify(dr));

  const idle = S.replaySeq({ seq: "alphabet", events: [[0, "a"], [100, "b"], [100 + S.IDLE_MS, "c"]] });
  chk(S.IDLE_MS === 60000 && idle.items === 2 && idle.endedBy === "idle", "a minute with no key ends the run before the next key");
  const abc = S.replaySeq({ seq: "alphabet-back", events: [..."zyxwvutsrqponmlkjihgfedcba"].map((k, i) => [i * 150, k]) });
  chk(abc.finished && abc.items === 26 && abc.ms === 25 * 150, "a sprint ends at its last item, and is finished", JSON.stringify(abc));
  const roman = S.createStream("roman");
  chk(roman.complete && roman.itemCount() === 3999 && roman.text.endsWith(" MMMCMXCVIII MMMCMXCIX") && S.roman(1994) === "MCMXCIV" && S.roman(4) === "IV", "Roman numerals count from I in the subtractive form and end at MMMCMXCIX");
  const pw = S.createStream("powers").ensure(5000).text.split(" ");
  const fib = S.createStream("fibonacci").ensure(5000).text.split(" ");
  chk(pw[100] === (2n ** 100n).toString() && fib[99] === "354224848179261915075" && fib.slice(0, 6).join(" ") === "1 1 2 3 5 8", "powers of two and Fibonacci numbers are exact (2 to the 100th; the 100th Fibonacci number)");
  chk(S.createStream("hex").ensure(60).text.startsWith("0 1 2 3 4 5 6 7 8 9 A B C D E F 10 11") && S.createStream("binary").ensure(20).text.startsWith("0 1 10 11 100 101"), "binary and hexadecimal count from 0, hexadecimal in capitals");
  chk(S.createStream("primes").ensure(40).text.startsWith("2 3 5 7 11 13 17 19 23 29 31"), "the primes");
  const ph = S.createStream("phonetic").text.split(" ");
  chk(ph.length === 26 && ph[0] === "Alfa" && ph[9] === "Juliett" && ph[25] === "Zulu" && S.createStream("phonetic-back").text.startsWith("Zulu Yankee X-ray"), "the phonetic alphabet spells Alfa and Juliett as published, and runs back from Zulu");
  chk(S.createStream("rows", { rows }).text === "qwertyuiop[]\\ \\][poiuytrewq asdfghjkl;' ';lkjhgfdsa zxcvbnm,./ /.,mnbvcxz", "the keyboard's rows, each left to right and then right to left, on the layout");
  chk(S.createStream("rows", { rows: LAYOUTS.dvorak }).text.startsWith("',.pyfgcrl/=\\ "), "on Dvorak, Dvorak's rows");
  chk(S.createStream("pangram").text === "The quick brown fox jumps over the lazy dog.", "the pangram");
  const el = S.createStream("elements").text.split(" ");
  chk(el.length === 118 && el[0] === "hydrogen" && el[117] === "oganesson" && el[12] === "aluminum" && el[54] === "cesium", "the periodic table: 118 elements, hydrogen to oganesson, in American spelling");
  const { COUNTRY_NAMES } = await import("../src/assets/js/sequences/countries.js");
  const sorted = [...COUNTRY_NAMES].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
  chk(COUNTRY_NAMES.length === 249 && new Set(COUNTRY_NAMES).size === 249 && JSON.stringify(sorted) === JSON.stringify(COUNTRY_NAMES) && COUNTRY_NAMES[0] === "Afghanistan" && COUNTRY_NAMES[1] === "Åland Islands", "Countries A to Z: the 249 names of ISO 3166-1, each once, in alphabetical order");
  chk(S.sameKey("a", "Å") && S.sameKey("C", "c") && S.sameKey("'", "’") && !S.sameKey("o", "0"), "capitals, accents and curly quotes do not count");
  chk(S.SEQUENCE_IDS.length === 24 && S.SEQUENCE_IDS.every((id) => S.SEQ_BOARDS[id] && S.SEQ_BOARDS[`${id}-sd`]) && S.SEQ_BOARDS["pi-day"].piDay, "every run and its sudden death has a board, and Pi Day one of its own");
  chk(S.boardOf("rows", "stop", "qwerty") === "rows" && S.boardOf("rows", "stop", "dvorak") === null && S.seqBestKey("rows", "stop", "dvorak") === "rows:stop:dvorak", "the keyboard's rows rank QWERTY only, and keep a best for every layout");
  chk(S.isPiDay("2027-03-14") && !S.isPiDay("2027-03-15") && S.boardName("pi-day", "2027") === "Pi Day 2027" && S.boardName("pi-sd") === "Pi, sudden death", "Pi Day is March 14");
  const pace = S.paceOf(Array.from({ length: 1000 }, (_, i) => (i + 1) * 100));
  chk(pace.at.length <= 400 && Math.abs(S.paceCharsAt(pace, 50000) - 500) <= pace.step, "a best's ghost is at most 400 points, and finds where the best was", JSON.stringify({ n: pace.at.length, at: S.paceCharsAt(pace, 50000) }));
  chk(S.bestRank(10, 5000) > S.bestRank(10, 6000) && S.bestRank(11, 9e6) > S.bestRank(10, 1), "a best ranks by items, then the faster");
}

console.log("\n## C. The Worker's check and the page's card agree");
{
  const hand = (n, seed = 3) => { let x = seed; return Array.from({ length: n }, () => { x = (x * 1103515245 + 12345) % 2147483648; return 110 + (x % 170); }); };
  const logOf = (keys, gaps = hand(Array.from(keys).length)) => ({ t: [0, ...gaps.slice(1)], k: keys });
  const piKeys = "3.1415926539" + "8" + DIGITS.pi.slice(10, 80);
  const samples = [
    ["pi", "3." + DIGITS.pi.slice(0, 120)],
    ["pi", piKeys],
    ["pi-memory-sd", "3.14159265358979x1"],
    ["e", "2." + DIGITS.e.slice(0, 60)],
    ["primes", "2 3 5 7 11 13 17 19 23 2\b29 31"],
    ["countries", "afghanistan aland islands albania"],
    ["rows", "qwertyuiop[]\\ \\][poiuytrewq asdfghjkl;' ';lkjhgfdsa zxcvbnm,./ /.,mnbvcxz"],
  ];
  for (const [board, keys] of samples) {
    const b = S.seqBoard(board);
    const s = S.SEQUENCES[b.seq];
    const log = logOf(keys);
    const page = S.replaySeq({ seq: b.seq, rule: b.rule, events: S.readSeqLog(log), digits: s.digits ? DIGITS[s.digits] : "", rows });
    const worker = checkSeqRun({ board, log, claimed: { items: page.items, ms: page.ms }, digits: s.digits ? DIGITS[s.digits] : "", rows });
    chk(worker.ok && worker.items === page.items && worker.ms === page.ms && worker.errors === page.errors, `${board}: the card's ${page.items} ${s.noun[1]} in ${page.ms} ms are the Worker's`, JSON.stringify({ page, worker }));
  }
  const log = logOf("3." + DIGITS.pi.slice(0, 40));
  const lie = checkSeqRun({ board: "pi", log, claimed: { items: 400, ms: 9000 }, digits: DIGITS.pi, rows });
  chk(!lie.ok && lie.reason === "mismatch" && lie.items === 40, "a claim the keys did not earn is refused, with the Worker's own count");
  const short = checkSeqRun({ board: "alphabet", log: logOf("abcdefghijkl"), claimed: { items: 12, ms: S.replaySeq({ seq: "alphabet", events: S.readSeqLog(logOf("abcdefghijkl")) }).ms }, rows });
  chk(!short.ok && short.flags.includes("not_finished"), "an alphabet left short is not ranked");
  const bot = checkSeqRun({ board: "count", log: { t: [0, ...Array(80).fill(20)], k: S.createStream("count").ensure(81).text.slice(0, 81) }, claimed: {}, rows });
  chk(!bot.ok && (bot.flags.includes("too_fast") || bot.reason === "bot"), "keys faster than a person types are refused");
}

console.log("\n## D. The account service");
{
  const mig = existsSync(join(ROOT, "workers/api/migrations/0068_sequences.sql")) ? read("workers/api/migrations/0068_sequences.sql") : "";
  const code = mig.replace(/--.*$/gm, "");
  chk(["seq_tickets", "seq_entries", "seq_near_end"].every((t) => new RegExp(`CREATE TABLE IF NOT EXISTS ${t} \\(`).test(code)) && !/\b(DROP|ALTER|RENAME)\b|^\s*(DELETE|UPDATE|INSERT)\b/im.test(code), "migration 0068 adds three tables and changes nothing else");
  chk((code.match(/REFERENCES users\(id\) ON DELETE CASCADE/g) || []).length === 2 && !/user_id/.test(code.slice(code.indexOf("seq_near_end"))), "the tickets and entries go with their account; the record near the end of the digits holds no account");
  const src = read("workers/api/src/lb/sequences.ts");
  chk(/checkSeqRun\(\{ board, log: body\.log, claimed: body\.claimed, digits/.test(src) && /bind\(b, p, user\.id, v\.items, v\.ms, v\.chars, v\.errors/.test(src), "the board records the Worker's own count from the replay");
  chk(/digits\.length \* 0\.9/.test(src) && /INSERT INTO seq_near_end/.test(src), "a run within a tenth of the digits shipped is recorded");
  chk(/postingOff\(env, user\.id\)/.test(src) && /DELETE FROM seq_tickets WHERE nonce/.test(src), "Post my runs to the boards is obeyed, and a ticket is spent once");
  const idx = read("workers/api/src/index.ts");
  chk(['"/lb/sequences/ticket") return lbSeq.ticket', '"/lb/sequences/submit") return lbSeq.submit', '"/lb/sequences/hub") return lbSeq.hub', '"/lb/sequences/:board"'].every((s) => idx.includes(s)), "the routes");
  chk(/deleteSeqEntries\(env, user\.id\)/.test(read("workers/api/src/lb/routes.ts")) && /sweepSeqBoards\(env/.test(read("workers/api/src/sweep.ts")), "Remove my entries takes the runs, and the hourly sweep the old tickets");
}

console.log("\n## E. The site's source");
{
  const page = read("src/endless.njk");
  chk(!/permalink/.test(page.split("---")[1]) && !existsSync(join(ROOT, "src/endless.11tydata.js")), "/endless/ is built in both builds");
  chk(/permalink: on \? "\/leaderboards\/endless\/" : false/.test(read("src/leaderboards-endless.11tydata.js")), "the boards' page only with accounts");
  const modes = read("src/modes.njk");
  chk(/id="modes-endless-pi" href="\/endless\/\?seq=pi"/.test(modes) && /id="modes-endless" href="\/endless\/"/.test(modes) && />Endless runs</.test(modes), "More modes has an Endless runs group: Type pi, and every run");
  const guide = read("src/_includes/partials/guide/endless-runs.md");
  const pub = guide.slice(0, guide.indexOf("{% if site.accounts.enabled %}\n<h3"));
  chk(read("src/guide.md").includes('{% include "partials/guide/endless-runs.md" %}') && /^## Endless runs/.test(guide) && /Sudden death/.test(guide) && /Ghost of your best/.test(guide), "the guide has the section, with the rules, sudden death and the ghost");
  chk(!/\b(leader)?boards?\b|\bserver\b|signed in/i.test(pub.replace(/\{% if site\.accounts\.enabled %\}[\s\S]*?\{% endif %\}/g, "")), "the guide speaks of boards only with accounts");
  const news = read("src/changelog/release-sequences.md");
  const open = news.replace(/\{% if site\.accounts\.enabled -%\}[\s\S]*?\{% endif -%\}/g, "");
  chk(/^date: 2026-11-24$/m.test(news) && !/\b(leader)?boards?\b|\bserver\b/i.test(open) && /\{% if site\.accounts\.enabled -%\}\n- New: Every endless run and its sudden death has a leaderboard/.test(news), "What's new: the boards' line only with accounts");
  chk(/id="pi-day-line" hidden/.test(read("src/index.njk")) && /getMonth\(\)===2&&d\.getDate\(\)===14/.test(read("src/index.njk")), "the home page's Pi Day line shows on March 14 alone");
  const words = [guide, news, page, read("src/leaderboards-endless.njk"), modes].join("\n").replace(/\{#[\s\S]*?#\}/g, "");
  chk(!DASH.test(words) && !/\bApple\b/.test(words), "no dash, and no Apple, in their words");
}

/* ================================================================ build */
const built = existsSync(join(SITE, "index.html"));
const accountsOn = built && /<meta\b[^>]*\bname=["']?gt-api/i.test(readFileSync(join(SITE, "index.html"), "utf8"));
if (!built) console.log("\n(no _site: the build checks F and the browser checks G are skipped)");
else {
  console.log(`\n## F. The build, with accounts ${accountsOn ? "on" : "off"}`);
  const text = (p) => squash(readFileSync(join(SITE, p), "utf8").replace(/<[^>]+>/g, " "));
  chk(existsSync(join(SITE, "endless/index.html")) && existsSync(join(SITE, "data/digits/pi-00.json")), "the page and the digits are built");
  chk(existsSync(join(SITE, "leaderboards/endless/index.html")) === accountsOn, `the boards' page ${accountsOn ? "is" : "is not"} built`);
  const g = text("guide/index.html");
  chk(/Endless runs/.test(g) && /Endless boards/.test(g) === accountsOn, `the guide's boards part ${accountsOn ? "is" : "is not"} there`);
}

/* ================================================================ browser */
if (B && built) {
  console.log("\n## G. In a browser");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.goto(`${B}/endless/`);
  chk(await p.locator("a[id^='endless-row-']").count() === S.SEQUENCE_IDS.length, `the list has every run (${S.SEQUENCE_IDS.length})`);
  await p.goto(`${B}/endless/?seq=pi`);
  await p.waitForFunction(() => document.getElementById("endless-ahead").textContent.length > 10, null, { timeout: 10000 }).catch(() => {});
  await p.focus("#endless-input");
  await p.keyboard.type("3.1", { delay: 120 });
  await p.keyboard.type("9", { delay: 120 });
  const held = await p.evaluate(() => ({ wrong: document.getElementById("endless-cursor").classList.contains("is-wrong"), c: document.getElementById("endless-cursor").textContent, items: document.getElementById("endless-live-items").textContent }));
  await p.keyboard.type("4", { delay: 120 });
  const after = await p.evaluate(() => ({ wrong: document.getElementById("endless-cursor").classList.contains("is-wrong"), items: document.getElementById("endless-live-items").textContent }));
  chk(held.wrong && held.c === "9" && held.items === "1" && !after.wrong && after.items === "2", "a wrong digit is held in the cursor's place, and the right one goes on", JSON.stringify({ held, after }));
  await p.keyboard.press("End");
  const card = await p.evaluate(() => ({ shown: !document.getElementById("endless-card").hidden, figs: document.getElementById("endless-figs").textContent }));
  chk(card.shown && /Reached\s*2 digits/.test(card.figs) && /Corrections\s*1/.test(card.figs), "End ends the run, and the card counts it", JSON.stringify(card));
  await p.goto(`${B}/endless/?seq=count&rule=death`);
  await p.focus("#endless-input");
  await p.keyboard.type("1 2 4", { delay: 120 });
  const death = await p.evaluate(() => ({ shown: !document.getElementById("endless-card").hidden, title: document.getElementById("endless-card-title").textContent }));
  chk(death.shown && /^Sudden death/.test(death.title), "sudden death ends on a wrong key", JSON.stringify(death));
  await p.goto(`${B}/endless/?seq=pi-memory`);
  await p.waitForTimeout(800);
  chk(await p.evaluate(() => document.getElementById("endless-ahead").textContent === "" && document.getElementById("endless-cursor").textContent === ""), "Pi from memory shows nothing ahead");
  await p.goto(`${B}/modes/`);
  chk(await p.locator("#modes-endless-pi").count() === 1, "More modes opens pi");
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (built) console.log("\n(BASE_URL not set: the browser checks G are skipped)");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
