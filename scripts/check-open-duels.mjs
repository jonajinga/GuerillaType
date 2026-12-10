#!/usr/bin/env node
/* Open duels, part two (plans/sharing-friends-duels.md, release 97 and
   what it left for later): the maker's run as a second cursor, Rematch
   and Best of three between friends, and the link preview of /d/.

   Node, always:
     A. The rules (src/assets/js/social/best-of.js): first to two round
        wins; a tie goes to nobody; three rounds at most; a round that
        closes before both typed it ends the series; the lines the site
        says about it.
     B. The account service: the routes (ghost, preview, rematch) and
        where they sit; migration 0058 and the tables made on first use
        too, each deleted with the duel or the account; the ghost keeps
        the duel's own rules (typed by its maker, open, nobody blocked);
        a preview answers the handle, the speed and the length, nothing
        else; Block and the sweep delete a best of three; the Worker
        tests are there.
     C. The site's source: a challenger's run draws the maker's log
        through the real engine (share/replay.js reachTimes) as the pace
        cursor, or the maker's speed without a log, and the maker gets
        none; Rematch on a duel's result and in the inbox; Best of three
        on the new-duel sheet, shown only once the service knows it; the
        privacy page and People's help say what each keeps.
     D. The link preview of /d/<code> (scripts/lib/link-previews.mjs).
   The build (when _site is there):
     E. Accounts on: /d/ and the new-duel sheet's switch are built.
        Accounts off: neither, and no page names a best of three.
     G. Duel on the results card (release 403; plans/duels-and-live-races.md,
        D1), the source: the Worker holds a duel to four lengths and says
        the real one; the button is Duel with swords after Repeat; Send to
        a friend is gone from More; the sheet is the site's own dialog.
     I. The maker hears at once, and may answer (release 404;
        plans/duels-and-live-races.md, D2), the source: a counted run
        tells the maker (open_duel_taken) and a later one only the
        sweep's daily gather (open_duel_more); migration 0086 and the
        columns made on first use; Rematch between two who shared a
        counted open duel, its route above /duels/open/:code, the switch
        Rematches from people I dueled (Worker, Settings, its copy, the
        privacy page); the inbox's words and actions, and Make another.
   A browser (with BASE_URL, against a build with accounts on):
     F. Signed out, /practice/?open=<code> with the account service
        answered by this gate: the second cursor is the maker's run from
        its log, it moves while the run goes, the caption says whose it
        is, and the service is asked for the duel and its ghost only; a
        duel with no log keeps the maker's speed.
     J. The link opens on the text (release 405; plans/duels-and-live-races.md,
        D3), the same stub: /d/<code> for a challenger lands on the text
        with the maker's codename, speed and length above it; signed out,
        "Signed out, your run stays on this device.", no switch, the second
        cursor, and Sign in after the run; signed in, Count my run, on,
        with its sentence, locked by the first key, sent as count: false
        when turned off; the maker, a typed, an ended and an unknown code
        keep the page.

   Usage: node scripts/check-open-duels.mjs (npm run open-duels)
          BASE_URL=http://127.0.0.1:8765 npm run open-duels */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(join(ROOT, p), "utf8");

console.log("## A. The rules of a best of three");
const BO = await import(join(ROOT, "src/assets/js/social/best-of.js"));
{
  const st = BO.seriesState;
  chk(BO.BEST_OF === 3 && BO.WIN_ROUNDS === 2, "best of three: the first to two round wins");
  chk(st([{ a: 50, b: 40 }, { a: 50, b: 40 }]).winner === "a" && st([{ a: 50, b: 40 }, { a: 50, b: 40 }]).next === false, "two round wins take it, and no third round opens");
  chk(st([{ a: 50, b: 40 }]).next === true && st([{ a: 50, b: 40 }, { a: null, b: 40 }]).next === false, "a done round opens the next; a round under way does not");
  chk(BO.roundWinner(40, 40.001) === "tie" && st([{ a: 40, b: 40 }, { a: 40, b: 40 }, { a: 40, b: 40 }]).winner === "draw", "a tie goes to nobody; three ties are a draw");
  chk(st([{ a: 50, b: 40 }, { a: 40, b: 50 }, { a: 50, b: 40 }]).done && st([{ a: 50, b: 40 }, { a: 40, b: 50 }, { a: 50, b: 40 }]).winner === "a", "three rounds at most");
  chk(st([{ a: 50, b: 40 }, { a: null, b: 40, ended: true }]).winner === "a", "a round that closes before both typed it ends the series, to the one ahead");
  const lines = [
    BO.seriesLine({ score: { mine: 2, theirs: 1 }, done: true, winner: "you" }, "Ada"),
    BO.seriesLine({ score: { mine: 0, theirs: 2 }, done: true, winner: "them" }, "Ada"),
    BO.seriesLine({ score: { mine: 1, theirs: 1 }, done: true, winner: "draw" }, "Ada"),
    BO.seriesLine({ score: { mine: 1, theirs: 0 }, done: false }, "Ada"),
  ];
  chk(lines.join(" | ") === "You won the best of three, 2 to 1. | Ada won the best of three, 2 to 0. | The best of three is a draw, 1 to 1. | Best of three: you 1, Ada 0.",
    "the score as the site says it", lines.join(" | "));
  chk(!/[–—]/.test(lines.join(" ") + BO.roundLine("you") + BO.roundLine("them", "Ada") + BO.roundLine("tie")), "no dash in any of it");
}

console.log("\n## B. The account service");
{
  const idx = read("workers/api/src/index.ts");
  const at = (s) => idx.indexOf(s);
  chk(at('"/duels/open/:code/ghost"') > 0 && at('"/duels/open/:code/preview"') > 0, "the routes: /duels/open/:code/ghost and /duels/open/:code/preview");
  chk(at('"/duels/:id/rematch"') > 0 && at('"/duels/:id/rematch"') < at('"/duels/:id"'), "and /duels/:id/rematch, before /duels/:id");
  const mig = readdirSync(join(ROOT, "workers/api/migrations")).find((f) => /^0058_/.test(f));
  const sql = mig ? read(`workers/api/migrations/${mig}`) : "";
  chk(/CREATE TABLE IF NOT EXISTS open_duel_logs[\s\S]*REFERENCES open_duels\(code\) ON DELETE CASCADE/.test(sql)
    && /CREATE TABLE IF NOT EXISTS duel_series[\s\S]*ON DELETE CASCADE/.test(sql)
    && /CREATE TABLE IF NOT EXISTS duel_rounds[\s\S]*REFERENCES duels\(id\) ON DELETE CASCADE[\s\S]*REFERENCES duel_series\(id\) ON DELETE CASCADE/.test(sql),
    "migration 0058 makes the maker's log, the series and its rounds, each deleted with the duel or the account", mig);
  chk(!/\bALTER TABLE\b/i.test(sql), "and changes no table that is there already");
  const od = read("workers/api/src/social/open-duels.ts");
  const ds = read("workers/api/src/social/duel-series.ts");
  chk(/CREATE TABLE IF NOT EXISTS open_duel_logs/.test(od) && /CREATE TABLE IF NOT EXISTS duel_series/.test(ds) && /CREATE TABLE IF NOT EXISTS duel_rounds/.test(ds), "the Worker makes them on first use too");
  chk(/INSERT INTO open_duel_logs[\s\S]{0,80}body\.log/.test(od) && (od.match(/INSERT INTO open_duel_logs/g) || []).length === 1, "only the maker's own run is kept as a log; a challenger's never is");
  const ghost = od.slice(od.indexOf("export async function ghost"), od.indexOf("export const PREVIEW_CACHE"));
  chk(/!d\.maker_at \|\| d\.ends_at <= nowIso\(\)/.test(ghost) && /blockedEither\(env, viewer, d\.maker_id\)/.test(ghost), "the ghost: only once the maker typed it, while it is open, never to someone blocked");
  const prev = od.slice(od.indexOf("export async function preview"), od.indexOf("/* The hourly sweep"));
  chk(/json\(\{ handle: d\.handle, wpm: d\.maker_wpm, words: wordsOf\(d\.board\) \}/.test(prev) && !/authenticate|picturesFor|open_duel_runs/.test(prev), "a preview: the handle, the speed and the length, nothing else, and no session read");
  chk(/PREVIEW_CACHE = "public, max-age=300"/.test(od), "cached for five minutes");
  const duels = read("workers/api/src/social/duels.ts");
  chk(/export async function rematch[\s\S]{0,1600}not_over[\s\S]{0,400}askDuel\(env, user\.id, target/.test(duels), "a rematch: only once the duel is over, then every rule of a new duel (askDuel)");
  chk(/if \(handicap \|\| isQuoteBoard\(board\)\) throw new HttpError\(400, "bad_best"/.test(duels), "a best of three is plain duels on fresh texts");
  chk(/afterRound\(env, series\.id\)[\s\S]{0,120}nextRound\(env, series\.id/.test(duels) && /putNotice\(env, a, b, "duel"[\s\S]{0,80}putNotice\(env, b, a, "duel"/.test(duels), "a done round opens the next on a fresh text, and both are told");
  chk(/DELETE FROM duel_series WHERE \(a_id = \? AND b_id = \?\)/.test(read("workers/api/src/social/routes.ts")), "Block deletes every series between the two");
  chk(/sweepSeries\(env, noticeCutoff/.test(read("workers/api/src/sweep.ts")), "the sweep deletes a series 30 days after it began");
  const t = existsSync(join(ROOT, "workers/api/test/duels-part-two.test.ts")) ? read("workers/api/test/duels-part-two.test.ts") : "";
  chk(["the ghost of an open duel", "link previews", "a rematch", "a best of three"].every((s) => t.includes(`describe("${s}"`)), "the Worker tests are there (workers/api/test/duels-part-two.test.ts)");
}

console.log("\n## C. The site's source");
{
  const run = read("src/assets/js/pages/duel-run.js");
  chk(/async function openGhost[\s\S]{0,400}if \(!d \|\| d\.mine/.test(run), "the maker types first, with no second cursor");
  chk(/reachTimes\(\{ entries, text, prefs: \{\}, model: \{ mode: "words", lang: "en-1k" \} \}\)/.test(run) && /placeAt\(reach, ms\)/.test(run), "a challenger's second cursor is the maker's log, played through the real engine");
  chk(/return \{ wpm, from: "pace", charsAt: null \}/.test(run), "without a log, it keeps the maker's speed");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/ranked\.ghost\(\)[\s\S]{0,200}new PaceCaret\(engine, duelGhost\.wpm, [\s\S]{0,120}duelGhost\.charsAt\)/.test(boot), "the practice page draws it with the pace cursor");
  chk(/id = "tt-duel-rematch"/.test(run) && /m\.rematchDuel\(d\.id/.test(run) && /Type round \$\{next\.round\}/.test(run), "a duel's result offers Rematch, or the next round of a best of three");
  const inbox = read("src/assets/js/pages/inbox-page.js");
  chk(/action\("Rematch", "rematch"/.test(inbox) && /m\.rematchDuel\(n\.duel/.test(inbox), "and so does its result in the inbox");
  /* The sheets are a partial of People and Friends since release 203. */
  const people = read("src/you-friends-people.njk") + read("src/_includes/partials/friends/sheets.njk");
  chk(/id="duel-new-best-row" hidden/.test(people) && /id="duel-new-best"/.test(people), "the new-duel sheet has Best of three, hidden to begin with");
  const panel = read("src/assets/js/pages/account-panel.js");
  chk(/duelsPartTwo\(\)\.then\(\(ok\) => \{ if \(ok/.test(panel) && /m\.startBestOfThree\(h\)/.test(panel), "shown only once the service knows it");
  const priv = read("src/privacy.md");
  chk(/your run's keystrokes and their timing/.test(priv) && /race your run as a second cursor/.test(priv), "the privacy page says the maker's keystrokes are kept, and raced");
  chk(/A preview of the link, where you post it, shows your codename and your speed, and nothing else/.test(priv), "and what a preview of the link shows");
  chk(/press Rematch/.test(priv) && /A best of three is up to three such duels/.test(priv) && /Block deletes it with the duels/.test(priv) && /a duel, or a best of three is deleted 30 days/.test(priv),
    "and what a rematch and a best of three keep, and for how long");
  chk(/Best of three plays up to three, and Rematch on a result asks for another/.test(people), "People's help says so");
}

console.log("\n## G. Duel on the results card (the source)");
{
  const od = read("workers/api/src/social/open-duels.ts");
  const ds = read("workers/api/src/social/duels.ts");
  chk(/DUEL_BOARDS = \["words-10", "words-25", "words-50", "words-100"\]/.test(ds), "a duel may be 10, 25, 50 or 100 words");
  chk(/if \(!isDuelBoard\(raw\.board\)\) throw new HttpError\(400, "bad_board"/.test(od), "an open duel made on any other board is refused (bad_board)");
  chk(!/words: 25/.test(od), "no answer of the open duels says 25 words by rote: each is the board's own length");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/wrap\(ICONS\.swords, "Duel", \{ attrs: `id="tt-duel"/.test(boot) && /Challenge a friend, or anyone with a link, to the same length of test\./.test(boot), "the card's quiet row has Duel, with the swords");
  chk(/includes\(`id="tt-repeat"`\)[\s\S]{0,200}at \+ 1/.test(boot), "right after Repeat");
  chk(/!r\.failed && !r\._notSaved && !!document\.querySelector\('meta\[name="gt-api"\]'\)/.test(boot) && /!rankedParam && !ranked && !duelParam && !openParam/.test(boot) && /plain && plainTest\(\)/.test(boot), "only after a saved plain test, in a build with accounts");
  chk(!/tt-send-friend|send-run\.js|openSendRun/.test(boot) && !existsSync(join(ROOT, "src/assets/js/social/send-run.js")), "Send to a friend is gone from More");
  const sheet = read("src/assets/js/social/duel-sheet.js");
  chk(/className = "dialog duel-sheet"/.test(sheet) && /glist__row/.test(sheet) && /Anyone with the link/.test(sheet) && /All friends/.test(sheet) && /A duel needs an account, so the site knows who is who\./.test(sheet), "the sheet is the site's dialog and grouped list, and says what a duel needs");
  chk(/makeOpenDuel\(board\)/.test(sheet) && /startDuel\(f\.handle, board\)/.test(sheet) && /MAX_FRIENDS = 5/.test(sheet), "a row makes the duel of the test's length; at most five friends");
  const dr = read("src/assets/js/pages/duel-run.js");
  chk(/id="tt-open-copy"/.test(dr) && /id="tt-open-share-btn"/.test(dr) && /Link copied\./.test(dr) && !/share its link from the duel's page/.test(dr), "the maker's card shows the link, Share and Copy link, and no longer sends them to the duel's page");
}

console.log("\n## I. The maker hears at once, and may answer (the source)");
{
  const od = read("workers/api/src/social/open-duels.ts");
  const ds = read("workers/api/src/social/duels.ts");
  const idx = read("workers/api/src/index.ts");
  const ib = read("workers/api/src/social/inbox.ts");
  const mig = readdirSync(join(ROOT, "workers/api/migrations")).find((f) => /^0086_/.test(f));
  const sql = mig ? read(`workers/api/migrations/${mig}`) : "";
  chk(/ADD COLUMN told_takers INTEGER NOT NULL DEFAULT 0/.test(sql) && /ADD COLUMN told_at TEXT/.test(sql), "migration 0086 adds told_takers and told_at", mig);
  chk(/UPDATE open_duels SET told_takers = \(SELECT COUNT\(\*\) FROM open_duel_runs/.test(sql), "and counts a duel's takers so far as told, so the first gather speaks only of new ones");
  chk(/told_takers INTEGER NOT NULL DEFAULT 0, told_at TEXT\)/.test(od) && !/ALTER TABLE open_duels/.test(od), "the Worker never adds the columns itself, so the migration cannot meet them already there");
  chk(/"open_duel_taken", "open_duel_more"/.test(ib), "both kinds are in the inbox's KINDS");
  chk(/INSERT INTO open_duel_runs[\s\S]{0,300}"typed"[\s\S]{0,120}await tellFirstTaker\(env, d, user\.id/.test(od) && /else if \(body\.count !== false\)/.test(od), "a run that is counted tells the maker, after the insert that changed a row; a run not counted never reaches it")
  chk(/SET told_takers = 1, told_at = \? WHERE code = \? AND told_takers = 0/.test(od) && /"open_duel_taken", \{ handle, wpm, theirs: d\.maker_wpm \}, d\.code/.test(od), "the first take sets told_takers to 1 once, and the notice holds the handle, the speed and the maker's");
  chk(/blockedEither\(env, taker, d\.maker_id\)/.test(od) && /EXISTS \(SELECT 1 FROM blocks b/.test(od), "a block tells nobody, in the first notice or the gather");
  chk(/d\.told_takers > 0[\s\S]{0,200}d\.told_at IS NULL OR d\.told_at <= \?2/.test(od) && /"open_duel_more", \{ more: fresh\.length, best: \{ handle: best\.handle, wpm: best\.wpm \} \}/.test(od), "the sweep gathers a still-open duel's untold takers into one open_duel_more, at most once a day");
  chk(/"open_duel", \{ takers: n\?\.n \?\? 0, best:/.test(od), "and the closing notice stays as it was");
  chk(/unfriended\?: boolean/.test(ds) && /o\.unfriended \|\| \(await areFriends/.test(ds) && (ds.match(/unfriended/g) || []).length >= 6 && /optedOut\(env, target, "duel_rematch_any"\)/.test(ds) && /sharedOpenDuel\(env, user\.id, target\)/.test(ds), "Rematch waives the friend check by one parameter, for two who share a counted open duel, and honors the switch");
  chk(idx.indexOf('"/duels/open/:code/rematch"') > 0 && idx.indexOf('"/duels/open/:code/rematch"') < idx.indexOf('match(pathname, "/duels/open/:code")') && /"\/duels\/rematches"/.test(idx), "POST /duels/open/:code/rematch sits above /duels/open/:code, and /duels/rematches is there");
  chk(/"duel_rematch_any"/.test(read("workers/api/src/social/defaults.ts")), "the switch is an opt_outs row, on until turned off");
  const t = existsSync(join(ROOT, "workers/api/test/open-duels.test.ts")) ? read("workers/api/test/open-duels.test.ts") : "";
  chk(t.includes('describe("the maker hears at once, and may answer (D2)"'), "the Worker tests are there");
  const sc = read("src/assets/js/util/settings-copy.js"), sw = read("src/assets/js/pages/privacy-switches.js");
  chk(/"privacy-rematch-any": \{\s+label: "Rematches from people I dueled"/.test(sc) && /id: "privacy-rematch-any", read: \(m\) => m\.getRematchAny, write: \(m\) => m\.setRematchAny/.test(sw)
    && /row\.toggle\("privacy-rematch-any"/.test(read("src/_includes/partials/settings/privacy.njk")), "Settings, under Privacy, has Rematches from people I dueled, wired to the service");
  const api = read("src/assets/js/net/inbox-api.js");
  chk(/getRematchAny = \(\) => apiFetch\("\/duels\/rematches"/.test(api) && /setRematchAny = \(on\) => apiFetch\("\/duels\/rematches", \{ method: "PUT"/.test(api) && /rematchOpenDuel = \(code, who\) => apiFetch\(`\/duels\/open\/\$\{enc\(code\)\}\/rematch`/.test(api), "the site's calls: the switch, and the open duel's rematch");
  const priv = read("src/privacy.md");
  chk(/\*\*Rematches from people I dueled\.\*\* It starts on:/.test(priv) && /Turn it off, in Settings under Privacy, and only friends can ask\./.test(priv) && priv.indexOf("**Rematches from people I dueled.**") > priv.indexOf("**The list of open duels.**") && priv.indexOf("**Rematches from people I dueled.**") < priv.indexOf("**The inbox.**"),
    "the privacy page says what the switch does and how to turn it off, beside the open duels' sentences");
  chk(/as soon as the first counted run is in, with your codename, your speed and theirs/.test(priv), "and what the maker is told, and when");
  const inbox = read("src/assets/js/pages/inbox-page.js");
  chk(/took your duel: \$\{speed\(d\.wpm\)\} to your \$\{speed\(d\.theirs\)\}\./.test(inbox), "the inbox says \"CedarHeron219 took your duel: 91 wpm to your 87 wpm.\"");
  chk(/\$\{m\} more \$\{m === 1 \? "person" : "people"\} took your duel\./.test(inbox) && /\$\{d\.best\.handle\} is fastest\./.test(inbox), "and \"4 more people took your duel. CedarHeron219 is fastest.\" (\"1 more person\")");
  chk(/n\.kind === "open_duel_taken"[\s\S]{0,600}action\("Rematch", "rematch"[\s\S]{0,900}m\.rematchOpenDuel\(n\.openDuel, them\)[\s\S]{0,200}\/practice\/\?duel=/.test(inbox) && /action\("Add friend", "addfriend"/.test(inbox) && /if \(!n\.from\)/.test(inbox), "a taker's notice has Rematch, to the new duel, and Add friend, not for a friend");
  chk(/n\.kind === "open_duel_more"[\s\S]{0,200}action\("Open", "open"/.test(inbox) && /action\("Make another", "another", \{ href: "\/d\/"/.test(inbox) && /!\(Number\(n\.data && n\.data\.takers\) > 0\)/.test(inbox), "the gathered notice has Open; the closing one has Make another when nobody took it");
  const pr = read("src/assets/js/social/push-rules.js");
  chk(/open_duel_taken: "duels"/.test(pr) && /open_duel_more: "duels"/.test(pr), "push follows Duels and races for both kinds");
}

console.log("\n## D. The link preview of /d/<code>");
{
  const { checkPreviews } = await import("./lib/link-previews.mjs");
  await checkPreviews(chk, "d");
}

const SITE = join(ROOT, "_site");
let on = false;
if (existsSync(join(SITE, "index.html"))) {
  on = /<meta[^>]+name="?gt-api"?/.test(readFileSync(join(SITE, "index.html"), "utf8"));
  console.log(`\n## E. The build, with accounts ${on ? "on" : "off"}`);
  const people = join(SITE, "you/friends/people/index.html");
  if (on) {
    chk(existsSync(join(SITE, "d", "index.html")), "/d/ is built");
    chk(existsSync(people) && /id="?duel-new-best"?/.test(readFileSync(people, "utf8")), "People's new-duel sheet has Best of three");
  } else {
    chk(!existsSync(join(SITE, "d", "index.html")) && !existsSync(people), "no /d/ and no People page without accounts");
    const priv = existsSync(join(SITE, "privacy/index.html")) ? readFileSync(join(SITE, "privacy/index.html"), "utf8") : "";
    chk(!!priv && !/best of three|second cursor/i.test(priv), "and the privacy page says nothing of a best of three or a second cursor");
  }
} else {
  console.log("\n(no _site: the build checks E are skipped)");
}

const BASE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, "") : "";
if (BASE && on) {
  console.log("\n## F. A browser: the maker's run as a second cursor");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const { rankedText } = await import(join(ROOT, "src/assets/js/engine/ranked.js"));
  const { encodeLog, toBase64Url } = await import(join(ROOT, "src/assets/js/share/codec.js"));
  const html = readFileSync(join(SITE, "index.html"), "utf8");
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0] || "";
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const API = (m && (m[1] ?? m[2] ?? m[3]) || "").replace(/\/$/, "");
  const CODE = "ABCD-EFGH", SEED = 12345, BOARD = "words-25";
  const text = rankedText(BOARD, SEED);
  /* The maker: a steady 100 ms a key, about 120 wpm. */
  const log = toBase64Url(encodeLog([...text].map((ch, i) => [ch, i ? 100 : 0]), { quantum: 1 }));
  const duel = { id: CODE, code: CODE, board: BOARD, seed: SEED, endsAt: new Date(Date.now() + 864e5).toISOString(), ended: false, mine: false, made: true,
    maker: { handle: "BrassKestrel482", pic: null, wpm: 118.2, acc: 100 }, me: null, open: true };
  const browser = await chromium.launch();
  for (const withLog of [true, false]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    const page = await ctx.newPage();
    const asked = [];
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.route((u) => API && u.href.startsWith(API), async (route) => {
      const u = new URL(route.request().url());
      asked.push(`${route.request().method()} ${u.pathname}`);
      const send = (status, body) => route.fulfill({ status, contentType: "application/json", headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true" }, body: JSON.stringify(body) });
      if (u.pathname === `/duels/open/${CODE}`) return send(200, duel);
      if (u.pathname === `/duels/open/${CODE}/ghost`) return send(200, { log: withLog ? log : null, wpm: 118.2, board: BOARD, seed: SEED });
      return send(401, { error: "unauthenticated", message: "Sign in." });
    });
    await page.goto(`${BASE}/practice/?open=${CODE}&count=0`, { waitUntil: "load" });
    await page.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
    /* The page may draw its usual text first; the duel's replaces it. */
    await page.waitForFunction((t) => [...document.querySelectorAll("#tt-text .tt-char")].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("").trim() === t, text, { timeout: 15000 }).catch(() => {});
    const shown = await page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    chk(shown.trim() === text, `${withLog ? "" : "no log: "}the text is the duel's own`, shown.slice(0, 60));
    await page.click(".tt-stage").catch(() => {});
    for (const ch of text.slice(0, 12)) await page.keyboard.type(ch, { delay: 160 });
    const g = await page.evaluate(() => {
      const p = window.__ttPaceCaret;
      return p ? { duel: p.duel || null, at: p.progressChars(), on: p.el.getAttribute("data-on"), charsAt: typeof p.charsAt === "function" } : null;
    });
    if (withLog) {
      chk(!!g && g.duel === "log" && g.charsAt, "the second cursor is the maker's run, from its log", JSON.stringify(g));
      chk(!!g && g.at >= 12 && g.on === "true", "it moves while the run goes, ahead at the maker's 100 ms a key", JSON.stringify(g));
      const cap = await page.evaluate(() => (document.querySelector(".tt-ranked-caption") || {}).textContent || "");
      chk(/The second cursor is BrassKestrel482's run\./.test(cap), "the caption says whose it is", cap);
    } else {
      chk(!!g && g.duel === "pace" && !g.charsAt && g.at > 0, "a duel with no log keeps the maker's speed", JSON.stringify(g));
    }
    const other = asked.filter((a) => !a.endsWith(`/duels/open/${CODE}`) && !a.endsWith(`/duels/open/${CODE}/ghost`) && !/^OPTIONS /.test(a));
    chk(other.length === 0, `${withLog ? "" : "no log: "}signed out, the service is asked for the duel and its ghost only`, other.join(", "));
    chk(!errors.length, `${withLog ? "" : "no log: "}no page errors`, errors.join(" | "));
    await ctx.close();
  }

  /* ---- H. Duel on the results card, signed in, the service answered here ---- */
  console.log("\n## H. A browser: Duel on the results card");
  {
    const ME = "SwiftWren204", FRIEND = "CedarHeron219", NEW = "WXYZ-2345", NEWSEED = 777;
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", permissions: ["clipboard-read", "clipboard-write"] });
    const page = await ctx.newPage();
    const asked = [];
    const errors = [];
    let makeBody = null, ranBody = null;
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.route((u) => API && u.href.startsWith(API), async (route) => {
      const req = route.request();
      const u = new URL(req.url());
      asked.push(`${req.method()} ${u.pathname}`);
      const send = (status, body) => route.fulfill({ status, contentType: "application/json", headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true" }, body: JSON.stringify(body) });
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE" } });
      if (u.pathname === "/auth/me") return send(200, { user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
      if (u.pathname === "/friends") return send(200, { following: [{ handle: FRIEND, mutual: true, public: false, pic: null }], followers: [] });
      const ends = new Date(Date.now() + 7 * 864e5).toISOString();
      if (req.method() === "POST" && u.pathname === "/duels/open") { makeBody = req.postData(); return send(200, { code: NEW, board: JSON.parse(makeBody || "{}").board || "words-25", seed: NEWSEED, endsAt: ends }); }
      if (req.method() === "GET" && u.pathname === `/duels/open/${NEW}`) return send(200, { id: NEW, code: NEW, board: "words-10", seed: NEWSEED, endsAt: ends, ended: false, mine: true, made: false, maker: { handle: ME, pic: null, wpm: null, acc: null }, me: null, open: true, listed: true, listing: true });
      if (req.method() === "POST" && u.pathname === `/duels/open/${NEW}/run`) { ranBody = req.postData(); return send(200, { id: NEW, code: NEW, board: "words-10", seed: NEWSEED, endsAt: ends, ended: false, mine: true, made: true, maker: { handle: ME, pic: null, wpm: 71.4, acc: 100 }, me: null, open: false, takers: 0, runs: [] }); }
      return send(404, { error: "not_found", message: "Not here." });
    });
    await page.addInitScript((me) => { try { localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })); } catch {} }, ME);
    const surface = () => page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("").trim());
    const typeIt = async (t) => {
      await page.click(".tt-stage").catch(() => {});
      /* Gaps spread as a hand's do (the Worker refuses a narrow band). */
      for (const ch of t) await page.keyboard.type(ch, { delay: 70 + Math.floor(Math.random() * 180) });
    };
    await page.goto(`${BASE}/practice/?mode=words&words=10`, { waitUntil: "load" });
    await page.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
    await typeIt(await surface());
    await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
    const duelBtn = await page.evaluate(() => {
      const b = document.getElementById("tt-duel");
      const labels = [...document.querySelectorAll("#tt-results .results__actions > .results__btn")].map((x) => x.getAttribute("aria-label"));
      return b ? { label: b.getAttribute("aria-label"), after: labels[labels.indexOf("Duel") - 1], inMore: !!document.querySelector("#tt-card-menu #tt-duel"), send: !!document.getElementById("tt-send-friend"), icon: !!b.querySelector("svg") } : null;
    });
    chk(!!duelBtn && duelBtn.label === "Duel" && duelBtn.after === "Repeat" && !duelBtn.inMore && duelBtn.icon, "the results card of a plain test has Duel, right after Repeat", JSON.stringify(duelBtn));
    chk(!!duelBtn && !duelBtn.send, "and no Send to a friend");
    await page.click("#tt-duel");
    await page.waitForSelector("#duel-sheet[open]", { timeout: 10000 });
    await page.waitForSelector(`#duel-sheet [data-handle="${FRIEND}"]`, { timeout: 10000 });
    const sheet = await page.evaluate(() => {
      const d = document.getElementById("duel-sheet");
      return { title: d.querySelector(".dialog__title").textContent, test: d.querySelector("#duel-sheet-test").textContent, rows: [...d.querySelectorAll(".glist__row")].map((r) => r.textContent.trim().replace(/\s+/g, " ")), over: d.scrollWidth > d.clientWidth + 1 };
    });
    chk(sheet.title === "Duel" && sheet.test === "10 words" && sheet.rows[0] === "Anyone with the link" && sheet.rows.includes("All friends") && sheet.rows.some((r) => r.includes(FRIEND)), "pressing it opens the sheet: the test, Anyone with the link, the friends, All friends", JSON.stringify(sheet));
    chk(!sheet.over, "and nothing in it is cut off at 390 px");
    await Promise.all([page.waitForURL(/\/practice\/\?open=/, { timeout: 15000 }), page.click("#duel-anyone")]);
    chk(JSON.parse(makeBody || "{}").board === "words-10" && /^\/practice\/\?open=WXYZ-2345/.test(new URL(page.url()).pathname + new URL(page.url()).search), "Anyone with the link asks POST /duels/open with the board of the test typed, and lands on its text", `${makeBody} ${page.url()}`);
    await page.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
    const want = rankedText("words-10", NEWSEED);
    await page.waitForFunction((t) => [...document.querySelectorAll("#tt-text .tt-char")].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("").trim() === t, want, { timeout: 15000 }).catch(() => {});
    chk((await surface()) === want, "the text is the duel's own, 10 words");
    await typeIt(want);
    await page.waitForFunction(() => !!document.querySelector("#tt-open-verdict[data-sent]"), null, { timeout: 20000 });
    await page.waitForSelector("#tt-open-share", { timeout: 5000 });
    const share = await page.evaluate(() => {
      const box = document.getElementById("tt-open-share");
      const link = document.getElementById("tt-open-link");
      const btns = [...box.querySelectorAll("button")].map((b) => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim(), h: Math.round(r.height), top: Math.round(r.top) }; });
      const result = document.getElementById("tt-open-result");
      return { eyebrow: box.querySelector(".duel-share__eyebrow").textContent, until: box.querySelector(".duel-share__until").textContent, link: link.textContent, clipped: link.scrollWidth > link.clientWidth + 1, btns,
        links: [...result.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")), sentence: /share its link from the duel's page/.test(result.textContent), wide: document.documentElement.scrollWidth - innerWidth,
        tiny: [...box.querySelectorAll("*")].some((e) => parseFloat(getComputedStyle(e).fontSize) < 12) };
    });
    chk(share.eyebrow === "Your duel" && /^Open until [A-Z][a-z]+ \d{1,2}$/.test(share.until) && share.link.endsWith(`/d/${NEW}`), "after the maker's run, the card says Your duel, when it closes, and shows the link", JSON.stringify(share));
    chk(share.btns.map((b) => b.t).join() === "Share,Copy link" && share.btns.every((b) => b.h >= 44) && share.btns[0].top === share.btns[1].top, "Share and Copy link, on one line, 44 px or taller", JSON.stringify(share.btns));
    chk(!share.clipped && share.wide <= 0 && !share.tiny, "the link wraps and nothing is cut off, wide or under 12 px", JSON.stringify([share.clipped, share.wide, share.tiny]));
    chk(share.links.length === 0 && !share.sentence, "no link to another page is needed", JSON.stringify(share.links));
    await page.click("#tt-open-copy");
    await page.waitForFunction(() => /^(Link copied\.|The link could not be copied\.)$/.test(document.getElementById("tt-open-share-status").textContent), null, { timeout: 5000 });
    chk(!!ranBody && !errors.length, "the run was sent to the duel, with no page errors", errors.join(" | "));
    await ctx.close();
  }

  /* ---- J. The link opens on the text (release 405; D3) ---- */
  console.log("\n## J. A browser: the link opens on the text");
  {
    const ME = "SwiftWren204", MAKER = "BrassKestrel482", JC = "JKMN-2345", SEED2 = 4242;
    const shell = readFileSync(join(SITE, "d", "index.html"), "utf8");
    const mk = (over = {}) => ({ id: JC, code: JC, board: "words-25", seed: SEED2, endsAt: new Date(Date.now() + 864e5).toISOString(), ended: false, mine: false, made: true,
      maker: { handle: MAKER, pic: null, wpm: 118.2, acc: 100 }, me: null, open: true, ...over });
    const session = (me) => { try { localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })); } catch {} };
    /* A visit: the account service is this gate's, and /d/<code> is the built /d/ page, as the Function serves it. */
    const visit = async ({ signed = false, duel, status = 200, to = /\/practice\/\?open=/ }) => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
      const page = await ctx.newPage();
      const out = { page, ctx, runBody: null, errors: [], landed: false };
      page.on("pageerror", (e) => out.errors.push(String(e)));
      await page.route(`${BASE}/d/${JC}`, (route) => route.fulfill({ status: 200, contentType: "text/html", body: shell }));
      await page.route((u) => API && u.href.startsWith(API), async (route) => {
        const req = route.request();
        const u = new URL(req.url());
        const send = (st, body) => route.fulfill({ status: st, contentType: "application/json", headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true" }, body: JSON.stringify(body) });
        if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE" } });
        if (signed && u.pathname === "/auth/me") return send(200, { user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
        if (req.method() === "GET" && u.pathname === `/duels/open/${JC}`) return status === 200 ? send(200, duel) : send(status, { error: "not_found", message: "Not here." });
        if (req.method() === "GET" && u.pathname === `/duels/open/${JC}/ghost`) return send(200, { log: null, wpm: 118.2, board: duel && duel.board, seed: SEED2 });
        if (req.method() === "POST" && u.pathname === `/duels/open/${JC}/run`) { out.runBody = JSON.parse(req.postData() || "{}"); return send(200, { ...duel, me: { wpm: 71.4, acc: 100, counted: out.runBody.count !== false } }); }
        /* Signed in, an unknown route is not found: a 401 would sign the page out. */
        return signed ? send(404, { error: "not_found", message: "Not here." }) : send(401, { error: "unauthenticated", message: "Sign in." });
      });
      if (signed) await page.addInitScript(session, ME);
      await page.goto(`${BASE}/d/${JC}`, { waitUntil: "load" });
      if (to) await page.waitForURL(to, { timeout: 15000 }).then(() => { out.landed = true; }).catch(() => {});
      else await page.waitForFunction(() => { const t = document.getElementById("od-title"); return !!t && t.textContent.trim() !== ""; }, null, { timeout: 15000 }).catch(() => {});
      return out;
    };
    const surfaceIs = (page, t) => page.waitForFunction((x) => [...document.querySelectorAll("#tt-text .tt-char")].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("").trim() === x, t, { timeout: 15000 }).catch(() => {});
    /* Gaps spread as a hand's do (the Worker refuses a narrow band). */
    const human = async (page, t) => { for (const ch of t) await page.keyboard.type(ch, { delay: 70 + Math.floor(Math.random() * 180) }); };

    /* Signed out, a duel of 25 words, on a phone. */
    {
      const v = await visit({ duel: mk() });
      const { page } = v;
      chk(v.landed && new URL(page.url()).pathname === "/practice/" && new URL(page.url()).searchParams.get("open") === JC, "signed out, /d/<code> lands on /practice/?open=<code>", page.url());
      await page.waitForSelector("#tt-open-who", { timeout: 20000 }).catch(() => {});
      await page.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
      const w = await page.evaluate(() => {
        const box = document.getElementById("tt-open-who");
        if (!box) return null;
        const line = document.getElementById("tt-open-who-line");
        const lh = parseFloat(getComputedStyle(line).lineHeight) || 24;
        return { line: line.textContent.replace(/\s+/g, " ").trim(), oneLine: line.getBoundingClientRect().height <= lh * 1.6,
          above: !!(box.compareDocumentPosition(document.getElementById("tt-text")) & Node.DOCUMENT_POSITION_FOLLOWING), inStage: !!box.closest("#tt-stage"),
          note: (document.getElementById("tt-open-note") || {}).textContent || "", sw: !!document.getElementById("tt-open-count"), signin: !!box.querySelector("a"),
          wide: document.documentElement.scrollWidth - innerWidth,
          tiny: [...box.querySelectorAll("*")].some((e) => e.children.length === 0 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 12),
          name: (box.querySelector(".codename") || {}).textContent || "" };
      });
      chk(!!w && /BrassKestrel482 · 118(\.\d+)? wpm · 25 words$/.test(w.line), "the line holds the codename, the speed to beat and the length, joined as the site joins facts", w && w.line);
      chk(!!w && w.above && w.inStage && w.oneLine && w.name === MAKER, "above the text, inside the stage, on one line at 390 px", JSON.stringify(w));
      chk(!!w && w.note === "Signed out, your run stays on this device." && !w.sw && !w.signin, "signed out: the one sentence, no Count my run, no Sign in before the run", JSON.stringify(w));
      chk(!!w && w.wide <= 0 && !w.tiny, "nothing is wide, and nothing is under 12 px", JSON.stringify(w));
      await page.click(".tt-stage").catch(() => {});
      await human(page, "abcd");
      const cur = await page.evaluate(() => { const p = window.__ttPaceCaret; return p ? { on: p.el.getAttribute("data-on") } : null; });
      chk(!!cur && cur.on === "true", "the second cursor is there", JSON.stringify(cur));
      chk(!v.errors.length, "no page errors", v.errors.join(" | "));
      await v.ctx.close();
    }

    /* Signed out, a short run: Sign in comes after it. */
    {
      const v = await visit({ duel: mk({ board: "words-10" }) });
      const { page } = v;
      await page.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
      const want = rankedText("words-10", SEED2);
      await surfaceIs(page, want);
      await page.click(".tt-stage").catch(() => {});
      await human(page, want);
      await page.waitForSelector("#tt-open-verdict", { timeout: 20000 });
      const r = await page.evaluate(() => { const a = document.getElementById("tt-open-signin"); return { verdict: document.getElementById("tt-open-verdict").textContent, link: a && a.getAttribute("href"), gone: getComputedStyle(document.getElementById("tt-open-who")).display === "none" }; });
      chk(/Sign in to be counted\.$/.test(r.verdict) && r.link === "/you/account/", "after the run, the verdict keeps \"Sign in to be counted.\" and a Sign in link button comes with it", JSON.stringify(r));
      chk(r.gone, "the line is gone once the results card shows", JSON.stringify(r));
      await v.ctx.close();
    }

    /* Signed in: Count my run. */
    {
      const v = await visit({ signed: true, duel: mk({ board: "words-10" }) });
      const { page } = v;
      await page.waitForSelector("#tt-open-count", { timeout: 20000 });
      const sw0 = await page.evaluate(() => { const c = document.getElementById("tt-open-count"); return { on: c.checked, sub: document.getElementById("tt-open-count-sub").textContent, note: !!document.getElementById("tt-open-note"), h: Math.round(c.closest("label").getBoundingClientRect().height) }; });
      chk(sw0.on && sw0.sub === "BrassKestrel482 will see your codename and speed." && !sw0.note && sw0.h >= 44, "signed in: Count my run is there, on, with its sentence, a target 44 px tall", JSON.stringify(sw0));
      await page.click(".od-who__count");
      const sw1 = await page.evaluate(() => ({ on: document.getElementById("tt-open-count").checked, sub: document.getElementById("tt-open-count-sub").textContent }));
      chk(!sw1.on && sw1.sub === "Your run is compared, and not kept.", "turned off, it says \"Your run is compared, and not kept.\"", JSON.stringify(sw1));
      const want = rankedText("words-10", SEED2);
      await surfaceIs(page, want);
      await human(page, want.slice(0, 1));
      chk(await page.evaluate(() => document.getElementById("tt-open-count").disabled), "the first key locks the switch");
      await human(page, want.slice(1));
      await page.waitForFunction(() => !!document.querySelector("#tt-open-verdict[data-sent]"), null, { timeout: 20000 });
      chk(!!v.runBody && v.runBody.count === false, "the run is sent with count: false", JSON.stringify(v.runBody && { count: v.runBody.count }));
      chk(!v.errors.length, "no page errors", v.errors.join(" | "));
      await v.ctx.close();
    }

    /* The address's count=0 is the switch's starting state. */
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
      const page = await ctx.newPage();
      await page.route((u) => API && u.href.startsWith(API), async (route) => {
        const u = new URL(route.request().url());
        const send = (st, body) => route.fulfill({ status: st, contentType: "application/json", headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true" }, body: JSON.stringify(body) });
        if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Headers": "content-type" } });
        if (u.pathname === "/auth/me") return send(200, { user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
        if (u.pathname === `/duels/open/${JC}`) return send(200, mk({ board: "words-10" }));
        if (u.pathname === `/duels/open/${JC}/ghost`) return send(200, { log: null, wpm: 118.2, board: "words-10", seed: SEED2 });
        return send(401, { error: "unauthenticated", message: "Sign in." });
      });
      await page.addInitScript(session, ME);
      await page.goto(`${BASE}/practice/?open=${JC}&count=0`, { waitUntil: "load" });
      await page.waitForSelector("#tt-open-count", { timeout: 20000 });
      const st = await page.evaluate(() => ({ on: document.getElementById("tt-open-count").checked, sub: document.getElementById("tt-open-count-sub").textContent }));
      chk(!st.on && st.sub === "Your run is compared, and not kept.", "the address's count=0 is the switch's starting state", JSON.stringify(st));
      await ctx.close();
    }

    /* The maker keeps their page. */
    {
      const v = await visit({ signed: true, to: null, duel: mk({ mine: true, runs: [] }) });
      const t = await v.page.evaluate(() => document.getElementById("od-title").textContent);
      chk(new URL(v.page.url()).pathname === `/d/${JC}` && /^Your open duel: /.test(t), "the maker opening their own /d/<code> still sees the maker's page", `${v.page.url()} ${t}`);
      await v.ctx.close();
    }
    /* A typed, an ended and an unknown code keep the page. */
    for (const [what, opts, want] of [
      ["a duel already typed by this viewer", { signed: true, duel: mk({ me: { wpm: 90, acc: 99, counted: true } }) }, /^You typed /],
      ["an ended duel", { duel: mk({ open: false, ended: true }) }, /^This duel has ended$/],
      ["an unknown code", { duel: null, status: 404 }, /^This duel is not open$/],
    ]) {
      const v = await visit({ ...opts, to: null });
      const t = await v.page.evaluate(() => document.getElementById("od-title").textContent);
      chk(new URL(v.page.url()).pathname === `/d/${JC}` && want.test(t), `${what}: the page stays, and says so`, `${v.page.url()} ${t}`);
      await v.ctx.close();
    }
    chk(/location\.replace\(`\/practice\/\?open=/.test(read("src/assets/js/pages/open-duel-page.js")), "the redirect replaces the page, so Back does not bounce");
  }
  await browser.close();
} else if (BASE) {
  console.log("\n(accounts off: the browser checks F need a build with accounts on)");
} else {
  console.log("\n(no BASE_URL: the browser checks F are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
