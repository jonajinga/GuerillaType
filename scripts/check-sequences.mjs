#!/usr/bin/env node
/* check-sequences: the endless runs (plans/boards.md, "Endless runs";
   sequences/sequences.js, sequences/seq-check.js, pages/endless-mode.js,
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
     E. The modes of the typing test (release 182): every run and rule
        has one address on the practice page, naming only what differs
        from the mode's start; the periodic table is mode=periodic.
     F. The site's source: /endless/ as a page that forwards, with its
        plain link; the typing area's lines, the bar's mode button and
        the run's choice, Test rules' two rules, the panel of every
        mode; the run reusing the pace cursor and the board's post;
        More modes, the guide, What's new and Pi Day's line.
   The build (when _site is there): G. the pages in each build.
   Browser (BASE_URL): H. /practice/?mode=pi draws the digits in groups
   of ten, holds a wrong digit, scrolls a line at a time with the
   cursor's line second, ends with End on the test's card, and starts
   again on Enter; sudden death ends on a wrong key; from memory shows
   nothing ahead; a choice rewrites the address; Test rules offers the
   two rules; every old /endless/ address lands on its new one.

   Usage: node scripts/check-sequences.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-sequences.mjs */

import { mulberry32 } from "../src/assets/js/util/rng.js";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../src/assets/js/sequences/sequences.js";
import { checkSeqRun } from "../src/assets/js/sequences/seq-check.js";
import { LAYOUTS } from "../src/assets/js/engine/layouts.js";
import * as M from "../src/assets/js/sequences/seq-modes.js";
import { pageSource } from "./lib/page-source.mjs";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";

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
  const hand = (n, seed = 3) => { const rnd = mulberry32(seed); return Array.from({ length: n }, () => 110 + Math.floor(rnd() * 170)); };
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

console.log("\n## E. The modes of the typing test (release 182)");
{
  const all = new Set();
  for (const id of S.SEQUENCE_IDS) {
    for (const rule of ["stop", "death"]) {
      const url = M.seqAddress(id, rule);
      const q = new URL(url, "https://x").searchParams;
      const back = M.choicesFromParams(q);
      if (!back || back.seq !== id || back.rule !== rule || !url.startsWith("/practice/?mode=")) { chk(false, `${id}, ${rule}: its address names it again`, url); }
      all.add(url);
    }
  }
  chk(all.size === S.SEQUENCE_IDS.length * 2, `every run and rule has its own address on the practice page (${all.size})`);
  chk(M.seqAddress("pi") === "/practice/?mode=pi" && M.seqAddress("pi-memory", "death") === "/practice/?mode=pi&memory=1&rule=death" && M.seqAddress("alphabet-back") === "/practice/?mode=alphabet&back=1",
    "the address names only the choices that differ from the mode's start: memory=1, back=1, rule=death");
  chk(M.seqAddress("elements") === "/practice/?mode=periodic" && !M.isSeqMode("elements"), "the periodic table is mode=periodic, so mode=elements stays the Element symbols quiz");
  chk(M.SEQ_MODE_IDS.length === 17 && ["pi", "e", "phi", "sqrt2", "primes"].every((m) => M.variantOf(m) === "memory") && ["alphabet", "phonetic"].every((m) => M.variantOf(m) === "back"),
    "17 modes; from memory and backward are choices, not modes");
  chk(M.SEQ_MODE_IDS.every((m) => !["time", "words", "quote", "dialogue", "dictionary", "zen", "adaptive", "letters", "proverb", "riddle", "numbers", "morse", "blank", "math", "capitals", "spelling", "chain"].includes(m)), "no endless mode takes the name of another mode");
  chk(M.pillText("pi-memory", "Pi") === "Pi · Memory" && M.pillText("pi", "Pi") === "Pi · Shown" && M.pillText("count", "Count up") === "Count up", "the phone's pill says Pi · Memory where From memory would not fit");
}

console.log("\n## F. The site's source");
{
  const page = read("src/endless.njk");
  const front = page.split("---")[1];
  chk(!/permalink/.test(front) && /^noindex: true$/m.test(front) && !existsSync(join(ROOT, "src/endless.11tydata.js")), "/endless/ is built in both builds, as a page that forwards, out of the sitemap");
  chk(/endless\.forward \| dump \| safe/.test(page) && /location\.replace\(u\)/.test(page) && /u\+="&rule=death"/.test(page) && /id="endless-forward-link" href="\/modes\/"/.test(page) && !/endless-run\.js/.test(page),
    "/endless/?seq=<id> forwards to the run's new address with its rule, with a plain link where scripts are off");
  chk(!existsSync(join(ROOT, "src/assets/js/pages/endless-run.js")), "the old run page's script is gone");
  chk(/permalink: on \? "\/leaderboards\/endless\/" : false/.test(read("src/leaderboards-endless.11tydata.js")), "the boards' page only with accounts");
  chk(/href="\/practice\/\?mode=pi">Type<\/a>/.test(read("src/leaderboards-endless.njk")) && /seqAddress\(b\.seq, b\.rule\)/.test(read("src/assets/js/pages/endless-boards-page.js")), "the boards' Start opens the run in the typing test");
  const shell = pageSource("src/_includes/partials/practice/typing-shell.njk");
  chk(/id="tt-endless-lines"/.test(shell) && /id="tt-endless-input"/.test(shell) && /endless\.modeIds/.test(shell) && /setAttribute\("data-endless",""\)/.test(shell), "the typing area has the run's lines, its box, and html[data-endless] from the first paint");
  chk(/id="tt-mode-pick"/.test(shell) && /modePanel\.groups/.test(shell) && /id="tt-seq-choice"/.test(shell) && /id="tt-seq-ghost"/.test(shell) && /id="tt-options-rule" data-for="seq"/.test(shell), "the bar names the mode and opens every mode, then the run's choice; Options names the rule and holds Ghost of your best");
  chk(/name="endless-rule" value="stop" checked/.test(shell) && /name="endless-rule" value="death"/.test(shell) && />Stop on error</.test(shell) && />Sudden death</.test(shell), "Test rules offers an endless run Stop on error and Sudden death");
  const { default: panel } = await import("../src/_data/modePanel.js");
  const rows = panel.groups.flatMap((g) => g.rows.map((r) => r.href));
  chk(M.SEQ_MODE_IDS.every((m) => rows.includes(`/practice/?mode=${m}`)), "the panel of every mode opens each endless run in the typing test");
  const run = read("src/assets/js/pages/endless-mode.js");
  chk(/new PaceCaret\(/.test(run) && /import\("\.\.\/lb\/seq-post\.js"\)/.test(run) && /seqBestKey\(seq\.id, rule, layoutId\(\)\)/.test(run) && /replaySeq\(/.test(run) && /const GROUP = 10;/.test(run),
    "the run reuses the pace cursor for its ghost, posts to its board as before, keeps its best under its key, counts by the replay, and groups digits by ten");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/if \(seqTest\(\)\) \{ await bootEndless\(turn\); return turn === bootTurn; \}/.test(boot) && /import\("\.\/endless-mode\.js"\)/.test(boot), "the practice page hands the typing area to the run, and loads it only when one is chosen");
  /* Release 185 (art/more-modes/plan.md, decisions 2, 3 and 14): More
     modes is one grouped list, with an Endless runs group led by pi,
     then Counting and Sprints; a row a run, its from-memory and
     backward forms a choice beside the test, each opening at its new
     address, and the periodic table as `periodic`. */
  const modes = read("src/modes.njk");
  const groups = (await import("../src/_data/modeGroups.js")).default;
  const seqRows = groups.filter((g) => ["endless-runs", "counting", "sprints"].includes(g.id)).flatMap((g) => g.rows);
  const shownOnce = S.SEQUENCE_IDS.filter((id) => !/-(memory|back)$/.test(id));
  chk(JSON.stringify(groups.map((g) => g.title)) === JSON.stringify(["Words and sayings", "Numbers", "Quizzes", "Endless runs", "Counting", "Sprints", "Games of words"])
    && groups.find((g) => g.id === "endless-runs").rows[0].id === "pi"
    && JSON.stringify(seqRows.map((r) => r.seq).sort()) === JSON.stringify([...shownOnce].sort())
    && seqRows.every((r) => r.href === `/practice/?mode=${r.seq === "elements" ? "periodic" : r.seq}`)
    && /id="modes-\{\{ r\.id \}\}" href="\{\{ r\.href \}\}"/.test(modes) && /data-mode-best="\{\{ r\.seq \}\}"/.test(modes),
    "More modes lists every run once, pi first under Endless runs, then Counting and Sprints, each opening at its address in the typing test with your best beside it", seqRows.map((r) => r.id).join(" "));
  chk(/<details class="modes-fold" id="modes-fold-\{\{ g\.id \}\}">/.test(modes) && !/<details[^>]*\bopen\b/.test(modes) && /<summary class="glist__row"><h2 class="glist__label"/.test(modes) && /\.modes-fold\[open\]/.test(read("src/assets/css/partials/pages/learn.css")),
    "each group of More modes is a native details, closed, with a 44 px row for its summary, so the page keeps its calm ceilings and works with no script (the owner, 24 November 2026, answer A2)");
  /* Release 226 (plans/quiet.md, "The quiet pass"; the owner, November
     30, 2026: "Yes to the every mode recommendation"): a row is its
     mode's name alone; the line under the title gives way to the
     guide's opening, and the line under each row is in the one i box the title's button opens, each group's name
     leading its modes' names and lines, so nothing is lost. */
  chk(!/glist__sub|page-title__lede/.test(modes) && /apple\.title\("Every mode", \{ back: "Practice", backHref: "\/menu\/practice\/", info: \{ label: "About these modes", guide: "more-modes", opens: "modes-about" \} \}\)/.test(modes)
    && /\{% infoSheet "modes-about", "About these modes", "more-modes" %\}/.test(modes) && !/Short runs with a twist, each with a best/.test(modes)
    && /<span data-guide-opening="more-modes"><\/span>/.test(modes) && /\{%- for g in modeGroups %\}[\s\S]*\{\{ g\.title \}\}[\s\S]*\{%- for r in g\.rows %\}[\s\S]*<dt>\{\{ r\.name \}\}<\/dt><dd>\{\{ r\.line \}\}<\/dd>/.test(modes)
    && groups.every((g) => g.rows.every((r) => r.line)),
    "More modes: each row is its name alone, and one i box beside the title holds the guide's opening, then every group's modes with their lines (release 226)");
  const guide = read("src/_includes/partials/guide/endless-runs.md");
  const pub = guide.slice(0, guide.indexOf("{% if site.accounts.enabled %}\n<h3"));
  chk(read("src/guide.md").includes('{% include "partials/guide/endless-runs.md" %}') && /^## Endless runs/.test(guide) && /Sudden death/.test(guide) && /Ghost of your best/.test(guide) && /groups of ten/.test(guide) && /\(\/practice\/\?mode=pi\)/.test(guide), "the guide has the section: the run in the typing test, the groups of ten, the rules, sudden death and the ghost");
  chk(!/\b(leader)?boards?\b|\bserver\b|signed in/i.test(pub.replace(/\{% if site\.accounts\.enabled %\}[\s\S]*?\{% endif %\}/g, "")), "the guide speaks of boards only with accounts");
  const news = read("src/changelog/release-178.md");
  const open = news.replace(/\{% if site\.accounts\.enabled -%\}[\s\S]*?\{% endif -%\}/g, "");
  chk(/^date: 2026-11-24$/m.test(news) && !/\b(leader)?boards?\b|\bserver\b/i.test(open) && /\{% if site\.accounts\.enabled -%\}\n- New: Every endless run and its sudden death has a leaderboard/.test(news), "What's new: the boards' line only with accounts");
  const now = read("src/changelog/release-182.md");
  chk(/^date: 2026-11-28$/m.test(now) && !/\b(leader)?boards?\b|\bserver\b/i.test(now.replace(/\{% if site\.accounts\.enabled -%\}[\s\S]*?\{% endif -%\}/g, "")), "What's new of release 182: no board outside the accounts build");
  chk(/id="pi-day-line" hidden/.test(read("src/index.njk")) && /<a href="\/practice\/\?mode=pi">Type pi<\/a>/.test(read("src/index.njk")) && /getMonth\(\)===2&&d\.getDate\(\)===14/.test(read("src/index.njk")), "the home page's Pi Day line shows on March 14 alone, and links to the new address");
  const words = [guide, news, now, page, read("src/leaderboards-endless.njk"), modes, read("src/_includes/partials/practice/shell/endless.njk"), read("src/_includes/partials/practice/shell/mode-pick.njk")].join("\n").replace(/\{#[\s\S]*?#\}/g, "");
  chk(!DASH.test(words) && !/\bApple\b/.test(words), "no dash, and no Apple, in their words");
}

/* ================================================================ build */
const built = existsSync(join(SITE, "index.html"));
const accountsOn = built && /<meta\b[^>]*\bname=["']?gt-api/i.test(readFileSync(join(SITE, "index.html"), "utf8"));
if (!built) console.log("\n(no _site: the build checks G and the browser checks H are skipped)");
else {
  console.log(`\n## G. The build, with accounts ${accountsOn ? "on" : "off"}`);
  const text = (p) => squash(readFileSync(join(SITE, p), "utf8").replace(/<[^>]+>/g, " "));
  chk(existsSync(join(SITE, "endless/index.html")) && existsSync(join(SITE, "data/digits/pi-00.json")), "the forwarding page and the digits are built");
  chk(!/<loc>[^<]*\/\/[^/<]+\/endless\/</.test(existsSync(join(SITE, "sitemap.xml")) ? readFileSync(join(SITE, "sitemap.xml"), "utf8") : ""), "/endless/ is out of the sitemap");
  chk(existsSync(join(SITE, "leaderboards/endless/index.html")) === accountsOn, `the boards' page ${accountsOn ? "is" : "is not"} built`);
  const g = text(GUIDE_ALL_FILE);
  chk(/Endless runs/.test(g) && /Endless boards/.test(g) === accountsOn, `the guide's boards part ${accountsOn ? "is" : "is not"} there`);
}

/* ================================================================ browser */
if (B && built) {
  console.log("\n## H. In a browser");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e)));
  const ready = () => p.waitForFunction(() => {
    const l = document.getElementById("tt-endless-lines");
    return l && l.querySelector(".tt-endless__cur") && document.activeElement && document.activeElement.id === "tt-endless-input";
  }, null, { timeout: 15000 }).catch(() => {});
  await p.goto(`${B}/practice/?mode=pi`);
  await ready();
  await p.waitForFunction(() => document.querySelectorAll("#tt-endless-lines .tt-endless__group").length > 3, null, { timeout: 10000 }).catch(() => {});
  const bar = await p.evaluate(() => ({
    mode: document.getElementById("tt-mode-bar").dataset.mode, name: document.getElementById("tt-mode-pick-name").textContent,
    rows: document.querySelectorAll("#tt-mode-panel a[data-mode-row]").length, text: getComputedStyle(document.getElementById("tt-text")).display,
    groups: [...document.querySelectorAll("#tt-endless-lines .tt-endless__line")].map((l) => [...l.querySelectorAll(".tt-endless__group")].map((g) => g.textContent)),
  }));
  chk(bar.mode === "seq" && bar.name === "Pi" && bar.rows >= M.SEQ_MODE_IDS.length && bar.text === "none", "/practice/?mode=pi: the bar names Pi, its panel holds every mode, and the run takes the test's place", JSON.stringify({ ...bar, groups: undefined }));
  const later = bar.groups.flat().slice(1);
  chk(bar.groups.length >= 2 && bar.groups[0][0].startsWith("3.") && bar.groups[0][0].length === 12 && later.length > 2 && later.every((g) => /^\d{1,10}$/.test(g)) && later.slice(0, -1).every((g) => g.length === 10),
    "the digits are drawn in groups of ten, with no space in the text", JSON.stringify(bar.groups.slice(0, 2)));
  await p.keyboard.type("3.1", { delay: 60 });
  await p.keyboard.type("9", { delay: 60 });
  const held = await p.evaluate(() => { const c = document.getElementById("tt-endless-cursor"); return { wrong: c.classList.contains("is-wrong"), c: c.textContent, items: document.getElementById("tt-endless-items").textContent }; });
  await p.keyboard.type("4", { delay: 60 });
  const after = await p.evaluate(() => ({ wrong: document.getElementById("tt-endless-cursor").classList.contains("is-wrong"), items: document.getElementById("tt-endless-items").textContent }));
  chk(held.wrong && held.c === "9" && held.items === "1" && !after.wrong && after.items === "2", "a wrong digit is held in the cursor's place under Stop on error, and the right one goes on", JSON.stringify({ held, after }));
  await p.keyboard.type(DIGITS.pi.slice(2, 160), { delay: 4 });
  const lines = await p.evaluate(() => { const ls = [...document.querySelectorAll("#tt-endless-lines .tt-endless__line")]; return { n: ls.length, at: ls.findIndex((l) => l.querySelector("#tt-endless-cursor")), typed: ls[0] && ls[0].classList.contains("is-typed") }; });
  chk(lines.at === 1 && lines.typed && lines.n === 3, "the text scrolls a line at a time: the cursor's line is the second, the line above it typed, the line below to come", JSON.stringify(lines));
  await p.keyboard.press("End");
  const card = await p.evaluate(() => ({ shown: !document.getElementById("tt-results").hidden, items: (document.getElementById("tt-seq-items") || {}).textContent, errs: (document.querySelector('#tt-seq-card [data-measure="errors"] .results__value') || {}).textContent, buttons: [...document.querySelectorAll("#tt-results .results__btn-label")].map((e) => e.textContent).join(), area: document.getElementById("tt-endless").hidden }));
  chk(card.buttons === "Try again,Share this test", "the same digits come again, so the first button says Try again, and the test can be shared", card.buttons);
  chk(card.shown && card.items === "160" && card.errs === "1" && card.area, "End ends the run, and the test's card has its digits as the headline and its corrections", JSON.stringify(card));
  /* The card's guard (pages/practice-boot.js, GUARD_QUIET_MS) holds a key
     that comes within 450 ms of the one before, so a person still typing
     cannot press Next test by accident. Enter pressed straight after End
     was held whenever the page answered fast, and the check failed or
     passed by the clock; a pause, as a person makes, settles it. */
  await p.waitForTimeout(600);
  await p.keyboard.press("Enter");
  await ready();
  chk(await p.evaluate(() => document.getElementById("tt-results").hidden && document.getElementById("tt-endless-items").textContent === "0"), "Try again, on Enter, starts the run again");

  await p.goto(`${B}/practice/?mode=count&rule=death`);
  await ready();
  const opts = await p.evaluate(() => document.getElementById("tt-options-rule").textContent);
  await p.keyboard.type("1 2 4", { delay: 60 });
  const death = await p.evaluate(() => ({ shown: !document.getElementById("tt-results").hidden, ended: (document.getElementById("tt-seq-ended") || {}).textContent || "" }));
  chk(opts === "Sudden death" && death.shown && /^Sudden death/.test(death.ended), "rule=death: Options names Sudden death, and a wrong key ends the run", JSON.stringify({ opts, death }));
  await p.goto(`${B}/practice/?mode=pi&memory=1`);
  await ready();
  await p.waitForTimeout(600);
  const mem = await p.evaluate(() => ({ ahead: [...document.querySelectorAll("#tt-endless-lines .tt-endless__ahead")].map((x) => x.textContent).join(""), cur: document.getElementById("tt-endless-cursor").textContent, on: document.querySelector('#tt-seq-choice [data-variant="1"]').getAttribute("aria-checked") }));
  chk(mem.ahead === "" && mem.cur === "" && mem.on === "true", "from memory shows nothing ahead of the cursor, and the bar shows From memory chosen", JSON.stringify(mem));
  await p.click('#tt-seq-choice [data-variant="0"]');
  await p.waitForFunction(() => !/memory=1/.test(location.search), null, { timeout: 5000 }).catch(() => {});
  chk(await p.evaluate(() => location.search === "?mode=pi"), "a choice rewrites the address in place");
  await p.click("#tt-options");
  await p.click("#tt-rules");
  const rules = await p.evaluate(() => ({ endless: !document.getElementById("tt-rules-endless").hidden, levels: [...document.querySelectorAll('#tt-rules-form input[name="level"]')].some((i) => i.offsetParent) }));
  chk(rules.endless && !rules.levels, "an endless run's Test rules offer Stop on error and Sudden death, and not the levels", JSON.stringify(rules));
  await p.keyboard.press("Escape");

  for (const [old, want] of [["/endless/?seq=pi-memory&rule=death", "/practice/?mode=pi&memory=1&rule=death"], ["/endless/?seq=elements", "/practice/?mode=periodic"], ["/endless/?seq=alphabet-back", "/practice/?mode=alphabet&back=1"], ["/endless/", "/modes/"]]) {
    await p.goto(`${B}${old}`);
    await p.waitForURL((u) => !u.pathname.startsWith("/endless/"), { timeout: 8000 }).catch(() => {});
    const at = await p.evaluate(() => location.pathname + location.search);
    chk(at === want, `${old} lands on ${want}`, at);
  }
  await p.goto(`${B}/modes/`);
  chk(await p.getAttribute("a#modes-pi", "href") === "/practice/?mode=pi", "More modes opens pi in the typing test");
  {
    /* Release 226: the i box holds every line that stood under a row. */
    const groups = (await import("../src/_data/modeGroups.js")).default;
    const subs = await p.$$eval(".modes-list .glist__sub", (els) => els.length);
    await p.click(".page-title .info-btn");
    await p.waitForSelector("#modes-about[open]", { timeout: 5000 }).catch(() => {});
    const box = await p.evaluate(() => { const d = document.querySelector("#modes-about[open]"); return d ? [...d.querySelectorAll(".modes-about__group")].map((s) => [s.querySelector("h3").textContent, [...s.querySelectorAll(".modes-about__item")].map((i) => [i.querySelector("dt").textContent, i.querySelector("dd").textContent])]) : null; });
    const want = groups.map((g) => [g.title, g.rows.map((r) => [r.name, r.line])]);
    const straight = (x) => JSON.stringify(x).replace(/\u2019/g, "'"); /* the build curls an apostrophe */
    chk(!subs && straight(box) === straight(want), "More modes: no line under a row, and the title's i box opens with each group's modes and their lines", JSON.stringify({ subs, box: box && box.length }));
    await p.keyboard.press("Escape");
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (built) console.log("\n(BASE_URL not set: the browser checks H are skipped)");

/* Release 296: how the endless boards count is in the page's i box, with one short line under the table. */
{
  const page = readFileSync(join(ROOT, "src/leaderboards-endless.njk"), "utf8");
  chk(/data-opens="lbs-about"/.test(page) && /infoSheet "lbs-about"[^%]*endless-runs/.test(page) && /replays each run to check it/.test(page.slice(page.indexOf('infoSheet "lbs-about"'))) && /id="lbs-how">The most reached ranks first, and the faster on a tie\.<\/p>/.test(page), "the Endless boards' i box says how a run is counted, with one line under the table");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
