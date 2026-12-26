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
     G. Duel on the results card (release 402; plans/duels-and-live-races.md,
        D1), the source: the Worker holds a duel to four lengths and says
        the real one; the button is Duel with swords after Repeat; Send to
        a friend is gone from More; the sheet is the site's own dialog.
     I. The maker hears at once, and may answer (release 403;
        plans/duels-and-live-races.md, D2), the source: a counted run
        tells the maker (open_duel_taken) and a later one only the
        sweep's daily gather (open_duel_more); migration 0086 and the
        columns made on first use; Rematch between two who shared a
        counted open duel, its route above /duels/open/:code, the switch
        Rematches from people I dueled (Worker, Settings, its copy, the
        privacy page); the inbox's words and actions, and Make another.
     P. The run just typed is the duel (release 419; plans/duels-and-live-races.md,
        D5), the source: engine/word-numbers.js is pure and shared with the
        Worker; migration 0090 adds the nullable words columns and the Worker
        never adds them itself; make and POST /duels take { words, log },
        replay against the text the numbers build, and keep what the replay
        gives; every place a duel's text is built uses the kept words; the
        browser's own replay decides whether a run is offered; the sheet and
        the share module; the privacy page; What's new release 419.
     R. Duels on quotes (release 476; plans/duels-and-live-races.md, D9), the
        source: a quote with a board of its own is an open duel and a friends'
        duel, made with the run just typed ({ board, log }, replayed against
        the frozen quote, no text kept) or without; no handicap or best of
        three with a run; a rematch and Pass it on stay on the quote; the card
        offers Duel only by the quote board's own rule; the sheet, the Duels
        page, a duel's page and a person's page name a quote, not 25 words.
   A browser (with BASE_URL, against a build with accounts on):
     F. Signed out, /practice/?open=<code> with the account service
        answered by this gate: the second cursor is the maker's run from
        its log, it moves while the run goes, the caption says whose it
        is, and the service is asked for the duel and its ghost only; a
        duel with no log keeps the maker's speed.
     J. The link opens on the text (release 404; plans/duels-and-live-races.md,
        D3), the same stub: /d/<code> for a challenger lands on the text
        with the maker's codename, speed and length above it; signed out,
        "Signed out, your run stays on this device.", no switch, the second
        cursor, and Sign in after the run; signed in, Count my run, on,
        with its sentence, locked by the first key, sent as count: false
        when turned off; the maker, a typed, an ended and an unknown code
        keep the page.

     K. A finish that leads on (release 405; D4), the same stub: the card
        ends on a list of two rows, the faster first, the trophy on the
        winner, "You" on the viewer's row, each row labeled in words; Pass
        it on, Rematch and Add friend, the one the speeds favor primary; a
        run not counted offers none; signed out, Type it again and Sign in
        to be counted; Pass it on shows the link block, with the
        challenger's own speed in the share text; the maker's page says
        "Passed on 3"; nothing clipped at 320 px.
     Q. The run just typed is the duel, the same stub (release 419, D5):
        after a plain 10-word run Duel reads "This run: 10 words, <speed>";
        Anyone with the link posts the 10 numbers and the log and no board
        alone, goes nowhere, and the card shows Your duel, the link, Share
        and Copy link; a friend's row posts the same and the card says
        "CedarHeron219 has been asked."; a run that cannot be rebuilt (H)
        opens the sheet as before, "10 words", and goes to its text.
     L. The source of K: migration 0087, the route and the Worker's rules,
        the place list, the actions, the words.

     M. Duels, one page (release 417; D6): the source, in Node, and a
        browser at 390 and 320 px with the service answered here: /d/
        alone is titled Duels; signed in it holds Waiting for you, Your
        duels, Your record and Open duels in that order, each left out
        while it is empty (the last never); the record's rows read "3 to
        1" and open the last ten results; signed out it is the list and
        Sign in; every button 44 px tall; nothing cut off or under 12 px.
        Replays from the record (release 583): migration 0103 adds the
        duel each result came from and a friends' duel's logs; the routes
        GET /duels/:id/replay and /duels/open/:code/replay sit above
        /duels/:id and leave out a duel when either turned off Let others
        replay my races; in the sheet, a result that names its duel is a
        link row, 44 px, with a chevron and a name that says what it opens,
        to that duel's page, and one that names none is a plain row.

   Usage: node scripts/check-open-duels.mjs (npm run open-duels)
          BASE_URL=http://127.0.0.1:8765 npm run open-duels */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { holdServiceCeiling } from "./lib/calm/service-ceiling.mjs";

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
  chk(/INSERT INTO open_duel_logs[\s\S]{0,80}body\.log/.test(od) && (od.match(/INSERT INTO open_duel_logs/g) || []).length === 3 && /INSERT INTO open_duel_logs \(code, log\) VALUES \(\?, \?\)`\)\.bind\(c, mine\.log\)/.test(od) && /INSERT INTO open_duel_logs \(code, log\) VALUES \(\?, \?\)`\)\.bind\(code, raw\.log\)/.test(od), "a duel's log is its maker's own run (typed on its text, or, release 419, the run just typed that made it), or, for a passed-on duel, the challenger's counted run (release 405); a challenger's log never lands in open_duel_logs by itself");
  const ghost = od.slice(od.indexOf("export async function ghost"), od.indexOf("export const PREVIEW_CACHE"));
  chk(/!d\.maker_at \|\| d\.ends_at <= nowIso\(\)/.test(ghost) && /blockedEither\(env, viewer, d\.maker_id\)/.test(ghost), "the ghost: only once the maker typed it, while it is open, never to someone blocked");
  const prev = od.slice(od.indexOf("export async function preview"), od.indexOf("/* The hourly sweep"));
  chk(/json\(\{ handle: d\.handle, wpm: d\.maker_wpm, words: wordsOf\(d\.board\), \.\.\.quoteOf\(d\.board\) \}/.test(prev) && !/authenticate|picturesFor|open_duel_runs/.test(prev), "a preview: the handle, the speed and the length, nothing else, and no session read");
  chk(/PREVIEW_CACHE = "public, max-age=300"/.test(od), "cached for five minutes");
  const duels = read("workers/api/src/social/duels.ts");
  chk(/export async function rematch[\s\S]{0,1600}not_over[\s\S]{0,400}askDuel\(env, user\.id, target/.test(duels), "a rematch: only once the duel is over, then every rule of a new duel (askDuel)");
  chk(/if \(handicap \|\| isQuoteBoard\(board\)\) throw new HttpError\(400, "bad_best"/.test(duels), "a best of three is plain duels on fresh texts");
  chk(/afterRound\(env, series\.id\)[\s\S]{0,120}nextRound\(env, series\.id/.test(duels) && /putNotice\(env, a, b, "duel"[\s\S]{0,80}putNotice\(env, b, a, "duel"/.test(duels), "a done round opens the next on a fresh text, and both are told");
  chk(/DELETE FROM duel_series WHERE \(a_id = \? AND b_id = \?\)/.test(read("workers/api/src/social/routes.ts")), "Block deletes every series between the two");
  chk(!/sweepSeries\(env, noticeCutoff/.test(read("workers/api/src/sweep.ts")), "a series is kept: the sweep no longer deletes it (December 16, 2026)");
  const t = existsSync(join(ROOT, "workers/api/test/duels-part-two.test.ts")) ? read("workers/api/test/duels-part-two.test.ts") : "";
  chk(["the ghost of an open duel", "link previews", "a rematch", "a best of three"].every((s) => t.includes(`describe("${s}"`)), "the Worker tests are there (workers/api/test/duels-part-two.test.ts)");
}

console.log("\n## C. The site's source");
{
  const run = read("src/assets/js/pages/duel-run.js");
  chk(/async function openGhost[\s\S]{0,400}if \(!d \|\| d\.mine/.test(run), "the maker types first, with no second cursor");
  chk(/reachTimes\(\{ entries, text, prefs: \{\}, model: \{ mode: "words", lang: "en-1k", plainLetters: boardPlainLetters\(board\) \} \}\)/.test(run) && /placeAt\(reach, ms\)/.test(run), "a challenger's second cursor is the maker's log, played through the real engine");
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
  chk(/press Rematch/.test(priv) && /A best of three is up to three such duels/.test(priv) && /Block deletes it with the duels/.test(priv) && /A duel and a best of three are kept\./.test(priv),
    "and what a rematch and a best of three keep, and for how long");
  chk(/A best of three is up to three duels in a row between two friends/.test(read("src/_includes/partials/guide/best-of-three.md")), "the guide says what a best of three is");
}

console.log("\n## G. Duel on the results card (the source)");
{
  const od = read("workers/api/src/social/open-duels.ts");
  const ds = read("workers/api/src/social/duels.ts");
  chk(/DUEL_BOARDS = \["words-10", "words-25", "words-50", "words-100"\]/.test(ds), "a duel may be 10, 25, 50 or 100 words");
  chk(/if \(!isDuelBoard\(raw\.board\) && !isQuoteBoard\(raw\.board\)\) throw new HttpError\(400, "bad_board"/.test(od), "an open duel made on any other board is refused (bad_board)");
  chk(!/words: 25/.test(od), "no answer of the open duels says 25 words by rote: each is the board's own length");
  const boot = read("src/assets/js/pages/practice-boot.js");
  /* Race me (release 548; plans/races-more.md, change 12). */
  chk(/wrap\(ICONS\.swords, "Race me", \{ attrs: `id="tt-duel" type="button" data-race-me="" data-signed-in-only` \}/.test(boot) && /const RACE_ME_GAIN = 1\.05;/.test(boot) && /meta\.newBest && Number\(meta\.prevBest\) > 0/.test(boot), "after a run over an earlier best or 5 percent over the recent average, signed in, the button reads Race me (release 548)");
  chk(/wrap\(ICONS\.swords, "Duel", \{ attrs: `id="tt-duel"/.test(boot) && /Challenge a friend, or anyone with a link, to the same length of test\./.test(boot), "the card's quiet row has Duel, with the swords");
  chk(/includes\(`id="tt-repeat"`\)[\s\S]{0,200}at \+ 1/.test(boot), "right after Repeat");
  chk(/const plainRun = !r\.failed && !r\._notSaved/.test(boot) && /const duelBase = plainRun && !!document\.querySelector\('meta\[name="gt-api"\]'\)/.test(boot) && /!rankedParam && !ranked && !duelParam && !openParam/.test(boot) && /plain && plainTest\(\)/.test(boot), "only after a saved plain test, in a build with accounts");
  chk(!/tt-send-friend|send-run\.js|openSendRun/.test(boot) && !existsSync(join(ROOT, "src/assets/js/social/send-run.js")), "Send to a friend is gone from More");
  const sheet = read("src/assets/js/social/duel-sheet.js");
  chk(/className = "dialog duel-sheet"/.test(sheet) && /glist__row/.test(sheet) && /Anyone with the link/.test(sheet) && /All friends/.test(sheet) && /This needs an account\./.test(sheet), "the sheet is the site's dialog and grouped list, and says what a duel needs");
  chk(/makeOpenDuel\(withRun \? sent : board\)/.test(sheet) && /startDuel\(f\.handle, withRun \? sent : board\)/.test(sheet) && /MAX_FRIENDS = 5/.test(sheet), "a row makes the duel of the test's length; at most five friends");
  const dr = read("src/assets/js/pages/duel-run.js") + read("src/assets/js/social/duel-share.js");
  chk(/id="tt-open-copy"/.test(dr) && /id="tt-open-copy-code"/.test(dr) && /id="tt-open-share-btn"/.test(dr) && /Link copied\./.test(dr) && !/share its link from the duel's page/.test(dr), "the maker's card shows the link, Share, Copy link and Copy code, and no longer sends them to the duel's page");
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
  chk(/INSERT INTO open_duel_runs[\s\S]{0,300}"typed"[\s\S]{0,80}await rate\(\);[\s\S]{0,120}await tellFirstTaker\(env, d, user\.id/.test(od) && /else if \(body\.count !== false\)/.test(od), "a run that is counted is rated, then tells the maker, after the insert that changed a row; a run not counted never reaches it")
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
  chk(/as soon as the first counted run is in, with your codename, your speed, and theirs/.test(priv), "and what the maker is told, and when");
  const inbox = read("src/assets/js/pages/inbox-page.js");
  chk(/took your duel: \$\{speed\(d\.wpm\)\} to your \$\{speed\(d\.theirs\)\}\./.test(inbox), "the inbox says \"CedarHeron219 took your duel: 91 wpm to your 87 wpm.\"");
  chk(/\$\{m\} more \$\{m === 1 \? "person" : "people"\} took your duel\./.test(inbox) && /\$\{d\.best\.handle\} is fastest\./.test(inbox), "and \"4 more people took your duel. CedarHeron219 is fastest.\" (\"1 more person\")");
  chk(/n\.kind === "open_duel_taken"[\s\S]{0,600}action\("Rematch", "rematch"[\s\S]{0,900}m\.rematchOpenDuel\(n\.openDuel, them\)[\s\S]{0,200}\/practice\/\?duel=/.test(inbox) && /action\("Add friend", "addfriend"/.test(inbox) && /if \(!n\.from\)/.test(inbox), "a taker's notice has Rematch, to the new duel, and Add friend, not for a friend");
  chk(/n\.kind === "open_duel_more"[\s\S]{0,200}action\("Open", "open"/.test(inbox) && /action\("Make another", "another", \{ href: "\/d\/"/.test(inbox) && /!\(Number\(n\.data && n\.data\.takers\) > 0\)/.test(inbox), "the gathered notice has Open; the closing one has Make another when nobody took it");
  const pr = read("src/assets/js/social/push-rules.js");
  chk(/open_duel_taken: "duels"/.test(pr) && /open_duel_more: "duels"/.test(pr), "push follows Duels and races for both kinds");
}

console.log("\n## L. A finish that leads on (the source; release 405, D4)");
{
  const od = read("workers/api/src/social/open-duels.ts");
  const idx = read("workers/api/src/index.ts");
  const mig = readdirSync(join(ROOT, "workers/api/migrations")).find((f) => /^0087_/.test(f));
  const sql = mig ? read(`workers/api/migrations/${mig}`) : "";
  chk(/CREATE TABLE IF NOT EXISTS open_duel_run_logs[\s\S]*REFERENCES open_duels\(code\) ON DELETE CASCADE[\s\S]*REFERENCES users\(id\) ON DELETE CASCADE[\s\S]*PRIMARY KEY \(code, user_id\)/.test(sql) && /ALTER TABLE open_duels ADD COLUMN parent TEXT;/.test(sql), "migration 0087 makes open_duel_run_logs, each deleted with the duel or the account, and adds the nullable parent", mig);
  chk(/CREATE TABLE IF NOT EXISTS open_duel_run_logs/.test(od) && !/ALTER TABLE open_duels/.test(od) && !/parent TEXT/.test(od.slice(0, od.indexOf("let made"))), "the Worker makes the table on first use, and never adds the column itself");
  chk(idx.indexOf('"/duels/open/:code/pass"') > 0 && idx.indexOf('"/duels/open/:code/pass"') < idx.indexOf('match(pathname, "/duels/open/:code")'), "POST /duels/open/:code/pass sits above /duels/open/:code");
  const pass = od.slice(od.indexOf("export async function pass"), od.indexOf("/* The first counted take"));
  chk(/JOIN open_duel_run_logs l ON l\.code = r\.code AND l\.user_id = r\.user_id/.test(pass) && /"not_passable"/.test(pass), "it needs a counted run with a kept log");
  chk(/blockedEither\(env, user\.id, d\.maker_id\)/.test(pass) && !/MAX_OPEN|"too_many"/.test(pass) && /OPEN_DAYS \* DAY_MS/.test(pass), "never across a block, with no limit on how many are open (owner, December 16, 2026), open for OPEN_DAYS");
  chk(/WHERE maker_id = \? AND parent = \?/.test(pass) && /CREATE UNIQUE INDEX[^;]*\(maker_id, parent\)/.test(sql), "asking twice answers the duel already made, and a unique index holds it against two presses at once");
  chk(/INSERT INTO open_duel_run_logs \(code, user_id, log\) VALUES/.test(od) && /body\.log/.test(od.slice(od.indexOf("INSERT INTO open_duel_run_logs"), od.indexOf("INSERT INTO open_duel_run_logs") + 160)), "a counted challenger's log is kept beside the run, and nothing is kept for a run not counted");
  chk(/out\.passedOn = n\?\.n \?\? 0/.test(od) && /out\.from = \{ handle: from\.handle \}/.test(od), "view tells the maker passedOn, and anyone from");
  const t = existsSync(join(ROOT, "workers/api/test/open-duels.test.ts")) ? read("workers/api/test/open-duels.test.ts") : "";
  chk(t.includes('describe("Pass it on (D4)"') && /the sweep keeps it for good/.test(t), "the Worker tests are there, the sweep's among them");
  const pl = existsSync(join(ROOT, "src/assets/js/social/place-list.js")) ? read("src/assets/js/social/place-list.js") : "";
  chk(/export function placeList\(rows\)/.test(pl) && /icon\("trophy"\)/.test(pl) && /setAttribute\("aria-label", "Winner"\)/.test(pl) && /\$\{r\.tied \? `Tied for \$\{placeWord\(r\.place\)\}` : placeWord\(r\.place\)\}\$\{r\.handle\}\$\{markWord\(r\)\}\$\{rated \? `, rating \$\{ratedText\}` : ""\}, \$\{speed\}, \$\{accText\(r\.acc\)\}/.test(pl) && /discNode\(/.test(pl) && /setCodename\(/.test(pl) && /speedText\(/.test(pl) && /placeWord = \(n\) => \(n > 0 \? `\$\{ordinal\(n\)\}, ` : ""\)/.test(pl), "the place list: an ol of rows with the trophy, labeled in words (with the rating when it is shown), a picture, a whole codename and the speed in the person's unit");
  chk(!/[Dd]uel|[Rr]ace|friend/.test(pl.replace(/\/\*[\s\S]*?\*\//g, "").replace("util/racer-mark.js", "")), "and has no duel's word in its code");
  const css = read("src/assets/css/partials/pages/practice.css");
  chk(/\.place-list__row\{[^}]*min-height:var\(--tap-target, 44px\)/.test(css) && /\.place-list__figures\{[^}]*tabular-nums/.test(css) && /\.place-list__name\{[^}]*overflow-wrap:break-word/.test(css) && !/\.place-list[^{]*\{[^}]*(text-overflow|ellipsis)/.test(css), "its rows are 44 px tall at least, tabular, and a codename wraps; nothing is clipped");
  const run = read("src/assets/js/pages/duel-run.js");
  chk(/places: \(d\) => \(d\.mine && d\.theirs && !d\.handicap/.test(run) && /tie: 0\.005/.test(run) && /tie: 0\.5/.test(run), "a friends' duel (not a handicap duel) and an open duel end on the list, with the thresholds each had");
  chk(/verdict\.classList\.add\("visually-hidden"\)/.test(run) && /"Dead even\."/.test(run) && /You were faster\./.test(run) && /\$\{p\.them\.handle\} was faster\./.test(run) && /verdict\.dataset\.sent = "1"/.test(run), "the verdict is one announcement in words, not shown, and still marks itself sent");
  chk(/"Pass it on"/.test(run) && /m\.passOpenDuel\(d\.code\)/.test(run) && /m\.rematchOpenDuel\(d\.code, d\.maker\.handle\)/.test(run) && /\/practice\/\?duel=/.test(run) && /"Type it again"/.test(run) && /"Sign in to be counted"/.test(run) && /"Not counted, as you chose\."/.test(run), "Pass it on, Rematch, Type it again, Sign in to be counted, and the Not counted line");
  chk(/openShare\(\{ code: made\.code, endsAt: made\.endsAt, maker: \{ wpm: d\.me\.wpm \} \}, box, null\)/.test(run), "Pass it on shows the link block, with the challenger's own speed");
  const api = read("src/assets/js/net/inbox-api.js");
  chk(/passOpenDuel = \(code\) => apiFetch\(`\/duels\/open\/\$\{enc\(code\)\}\/pass`, \{ method: "POST" \}\)/.test(api), "the site's call: passOpenDuel");
  const page = read("src/assets/js/pages/open-duel-page.js");
  chk(/d\.passedOn\) > 0/.test(page) && /From \$\{d\.from\.handle\}'s duel/.test(page), "the duel's page says Passed on and From ...'s duel");
  const priv = read("src/privacy.md");
  chk(/its keystrokes and their timing are kept with the duel for as long as the duel is, so that you can press Pass it on/.test(priv) && /Pass it on makes a duel of your own on the same text/.test(priv), "the privacy page says what is kept and what Pass it on shows");
  chk(existsSync(join(ROOT, "src/changelog/release-405.md")) && /New: Pass it on\./.test(read("src/changelog/release-405.md")), "What's new release 405 is there");
}

console.log("\n## M. Duels, one page (the source; release 417, D6)");
{
  const idx = read("workers/api/src/index.ts");
  const at = (x) => idx.indexOf(x);
  const mig = readdirSync(join(ROOT, "workers/api/migrations")).find((f) => /^0088_/.test(f));
  const sql = mig ? read(`workers/api/migrations/${mig}`) : "";
  chk(/CREATE TABLE IF NOT EXISTS duel_record[\s\S]*a_id[\s\S]*REFERENCES users\(id\) ON DELETE CASCADE[\s\S]*b_id[\s\S]*REFERENCES users\(id\) ON DELETE CASCADE[\s\S]*PRIMARY KEY \(a_id, b_id\)/.test(sql)
    && /CREATE TABLE IF NOT EXISTS duel_results[\s\S]*INTEGER PRIMARY KEY AUTOINCREMENT[\s\S]*ON DELETE CASCADE/.test(sql) && !/\bALTER TABLE\b/i.test(sql), "migration 0088 makes duel_record and duel_results, each deleted with either account", mig);
  chk(at('"/duels/record"') > 0 && at('"/duels/record/:handle"') > at('"/duels/record"') && at('"/duels/waiting"') > 0 && at('"/duels/recording"') > 0
    && at('"/duels/record"') < at('match(pathname, "/duels/:id")') && at('"/duels/waiting"') < at('match(pathname, "/duels/:id")'), "the routes: /duels/record, /duels/record/:handle, /duels/waiting and /duels/recording, all above /duels/:id");
  const dr = read("workers/api/src/social/duel-record.ts");
  chk(/o\.a > o\.b/.test(dr) && /optedOut\(env, o\.a, "duel_record"\)/.test(dr) && /optedOut\(env, o\.b, "duel_record"\)/.test(dr) && /FROM blocks WHERE/.test(dr) && /ORDER BY id DESC LIMIT \$\{KEEP_RESULTS\}/.test(dr) && /KEEP_RESULTS = 10/.test(dr),
    "a result orders the pair by id, is skipped for a block or the switch off, and keeps ten");
  chk(/DELETE FROM duel_record WHERE a_id = \?1 OR b_id = \?1/.test(dr) && /DELETE FROM duel_results WHERE a_id = \?1 OR b_id = \?1/.test(dr) && /if \(!body\.on\) await forget\(env, user\.id\)/.test(dr), "turning Keep my duel record off deletes every row the person is in");
  chk(/"duel_record"/.test(read("workers/api/src/social/defaults.ts")) && /MAX_ROWS = 50/.test(dr) && /LIMIT \$\{MAX_ROWS\}/.test(dr), "the switch is an opt_outs row, on until turned off, and the list holds 50 at most");
  const ds = read("workers/api/src/social/duels.ts"), od = read("workers/api/src/social/open-duels.ts");
  chk(/recordResult\(env, \{[\s\S]{0,260}kind: series \? "round" : "duel"/.test(ds) && /winnerOf\(ha\.shares\.mine, ha\.shares\.theirs\)/.test(ds) && /roundWinner\(after\.a_wpm, after\.b_wpm\)/.test(ds), "a friends' duel records when both have typed it, a handicap duel by its own verdict, a round on its own");
  chk(/recordResult\(env, \{[\s\S]{0,300}kind: "open"/.test(od) && od.indexOf("recordResult(env") > od.indexOf("INSERT INTO open_duel_runs") && od.indexOf("recordResult(env") < od.indexOf("INSERT INTO open_duel_run_logs"), "an open duel records when a challenger's run is counted");
  chk(/takers: x\.takers \?\? 0, passedOn: x\.passed \?\? 0/.test(od), "the list of open duels tells each of yours how many took it and how many passed it on");
  const t = existsSync(join(ROOT, "workers/api/test/duel-record.test.ts")) ? read("workers/api/test/duel-record.test.ts") : "";
  chk(t.includes('describe("the duel record"') && t.includes('describe("what waits for you"'), "the Worker tests are there (duel-record.test.ts)");
  const sc = read("src/assets/js/util/settings-copy.js"), sw = read("src/assets/js/pages/privacy-switches.js"), api = read("src/assets/js/net/inbox-api.js");
  chk(/"privacy-duel-record": \{\s+label: "Keep my duel record"/.test(sc) && /id: "privacy-duel-record", read: \(m\) => m\.getDuelRecording, write: \(m\) => m\.setDuelRecording/.test(sw) && /row\.toggle\("privacy-duel-record"/.test(read("src/_includes/partials/settings/privacy.njk")), "Settings, under Privacy, has Keep my duel record, wired to the service");
  chk(/getDuelRecording = \(\) => apiFetch\("\/duels\/recording"/.test(api) && /setDuelRecording = \(on\) => apiFetch\("\/duels\/recording", \{ method: "PUT"/.test(api) && /getDuelsWaiting = \(\) => apiFetch\("\/duels\/waiting"/.test(api) && /getDuelRecord = \(\) => apiFetch\("\/duels\/record"/.test(api), "the site's calls");
  const njk = read("src/d.njk");
  const heads = [...njk.matchAll(/<h2 class="glist__title"[^>]*>([^<]+)<\/h2>/g)].map((m) => m[1]);
  chk(/\btitle: "Duels",/.test(njk) && heads.slice(0, 3).join("|") === "Waiting for you|Your duels|Your record" && /id="od-open-h">Open duels<\/h2>/.test(njk) && njk.indexOf("od-record-h") < njk.indexOf("od-open-h") && /apple\.title\("Duels"/.test(njk) && />New duel<\/button>/.test(njk) && !/Make one|An open duel"/.test(njk), "/d/ is titled Duels, with the four parts in order and New duel", heads.join("|"));
  const nav = read("src/_data/navigation.js");
  chk(/label: "Duels", href: "\/d\/", panel: "Head to head"[^}]*open duels/.test(nav) && /label: "Head to head",\s+line: "Live races, your duels, and your record"/.test(nav) && /label: "Race", href: "\/race\/", panel: "Head to head", at: 1/.test(nav) && /label: "Duels", href: "\/d\/", signedIn: true/.test(nav) && !/label: "Open duels"/.test(nav), "Compete's Head to head group holds Race, then Duels, with the old words as keywords, and You's menu has a Duels row among People");
  const priv = read("src/privacy.md");
  chk(/\*\*Your duel record\.\*\* It starts on: while Keep my duel record is on/.test(priv) && /no keystrokes and no text/.test(priv) && /Only the two of you see it/.test(priv) && /The record stays until you turn Keep my duel record off, or either of you deletes the account/.test(priv) && /every record you are in is deleted at once/.test(priv)
    && priv.indexOf("**Your duel record.**") > priv.indexOf("**Rematches from people I dueled.**"), "the privacy page says what the record keeps, who sees it, how long, and how to turn it off");
  chk(/The record of your duels with a person, three counts and the last ten results, is not deleted with the duels/.test(priv), "and the 30 days it says of duels stays true");
  const u = read("src/assets/js/pages/u-boot.js");
  chk(/async function paintDuelRecord\(handle\)/.test(u) && /Your duels with \$\{handle\}/.test(u) && /if \(!me \|\| me === handle\) return;\s+paintDuelRecord\(handle\)/.test(u) && !/Your duels with/.test(read("src/u.njk")), "a public page shows the viewer their own record in one row, made in script, never in the page");
  chk(existsSync(join(ROOT, "src/changelog/release-417.md")) && /New: Duels is one page/.test(read("src/changelog/release-417.md")), "What's new release 417 is there");
  /* Replays from the record (release 583). */
  const m2 = readdirSync(join(ROOT, "workers/api/migrations")).find((f) => /^0103_/.test(f));
  const sql2 = m2 ? read(`workers/api/migrations/${m2}`) : "";
  chk(/ALTER TABLE duel_results ADD COLUMN src TEXT;/.test(sql2) && /ALTER TABLE duel_results ADD COLUMN ref TEXT;/.test(sql2)
    && /CREATE TABLE IF NOT EXISTS duel_run_logs[\s\S]*duel_id TEXT NOT NULL REFERENCES duels\(id\) ON DELETE CASCADE[\s\S]*user_id TEXT NOT NULL REFERENCES users\(id\) ON DELETE CASCADE[\s\S]*PRIMARY KEY \(duel_id, user_id\)/.test(sql2),
    "migration 0103 adds the duel a result came from, and a friends' duel's logs, deleted with the duel or either account", m2);
  chk(/src: "friend", ref: id/.test(ds) && /src: "open", ref: d\.code/.test(od) && /src: "live", ref: r\.code/.test(read("workers/api/src/live/room.ts"))
    && /INSERT INTO duel_results \(a_id, b_id, a_wpm, b_wpm, kind, at, src, ref, outcome\)/.test(dr) && /SELECT a_wpm, b_wpm, kind, at, src, ref FROM duel_results/.test(dr) && /INSERT INTO duel_run_logs/.test(ds),
    "each kind of duel records which duel it was, the record returns it, and a friends' duel keeps both logs");
  chk(at('"/duels/:id/replay"') > 0 && at('"/duels/:id/replay"') < at('match(pathname, "/duels/:id/run")') && at('"/duels/open/:code/replay"') > 0 && at('"/duels/open/:code/replay"') < at('match(pathname, "/duels/:id")'),
    "the replay routes: /duels/:id/replay and /duels/open/:code/replay");
  chk(/optedOut\(env, x\.userId, "live_replay"\)\) \|\| \(await optedOut\(env, y\.userId, "live_replay"\)\)/.test(dr) && /if \(!x\.log \|\| !y\.log\) return null/.test(dr),
    "a duel has no replay when either log is missing or either of the two turned off Let others replay my races");
  chk(t.includes('describe("replays from the record"'), "the Worker tests for replays are there");
  const sheet = read("src/assets/js/social/duel-record-sheet.js"), runPage = read("src/assets/js/pages/duel-run.js");
  chk(/createReplayView/.test(read("src/assets/js/social/duel-replay.js")) && !/function createReplayView/.test(read("src/assets/js/social/duel-replay.js"))
    && /duelReplay\(d, box, loadApi\)/.test(runPage) && /openReplay\(d, box, loadApi\)/.test(runPage) && /Watch the replay/.test(read("src/assets/js/social/duel-replay.js")),
    "a duel's page offers Watch the replay with the live replay's own view");
  chk(/createRaceChart\(\{ id: `\$\{id\}-chart`, story/.test(read("src/assets/js/social/duel-replay.js")) && /story\.racers\.length < 2\) return/.test(read("src/assets/js/social/duel-replay.js")), "and the race's own chart of the two runs, only when both can be drawn (RR8)");
  chk(/chart\.redraw\(\);\n    box\.dispatchEvent\(new Event\("duel-chart"\)\)/.test(read("src/assets/js/social/duel-replay.js")) && /addEventListener\("duel-chart"/.test(read("src/assets/js/pages/duel-run.js")) && /mark: r\.you \? 0 : 1/.test(read("src/assets/js/pages/duel-run.js")), "and the list above it wears the lines' marks, the only key to them on a phone");
  chk(/Watch the duel of \$\{dateText\(x\.at\)\}/.test(sheet) && /glist__chevron/.test(sheet), "the sheet names each link row for what it opens");
}

console.log("\n## P. The run just typed is the duel (the source; release 419, D5)");
{
  const wn = read("src/assets/js/engine/word-numbers.js");
  const code = wn.replace(/\/\*[\s\S]*?\*\//g, "");
  chk(/export function numbersOf/.test(wn) && /export function textOfNumbers/.test(wn) && /export const boardOfNumbers/.test(wn) && /from "\.\/duel-words\.js"/.test(wn) && /export \{ DUEL_LIST \}/.test(wn) && !/ranked-words/.test(code), "engine/word-numbers.js has numbersOf, textOfNumbers and boardOfNumbers, built on the list of engine/duel-words.js, and exports its version");
  chk(!/\b(document|window|fetch|localStorage|navigator)\b/.test(code) && (code.match(/^import /gm) || []).length === 1, "and is pure: no DOM, no fetch, one import");
  const { numbersOf, textOfNumbers, boardOfNumbers } = await import(join(ROOT, "src/assets/js/engine/word-numbers.js"));
  const { DUEL_WORDS, DUEL_LIST } = await import(join(ROOT, "src/assets/js/engine/duel-words.js"));
  /* The list is generated, not frozen: it must be what en-1k.json says today. */
  const want = spawnSync(process.execPath, [join(ROOT, "scripts/build-duel-words.mjs"), "--print"], { encoding: "utf8" }).stdout;
  chk(want.length > 100 && read("src/assets/js/engine/duel-words.js") === want, "engine/duel-words.js is what scripts/build-duel-words.mjs writes from src/data/words/en-1k.json today; if not, run `node scripts/build-duel-words.mjs`");
  chk(DUEL_WORDS.length === JSON.parse(read("src/data/words/en-1k.json")).length && /^[0-9a-f]{8}$/.test(DUEL_LIST), "it holds every word of en-1k, and a version of 8 hex");
  const ten = Array.from({ length: 10 }, (_, i) => DUEL_WORDS[i * 3]).join(" ");
  chk(textOfNumbers(numbersOf(ten)) === ten && boardOfNumbers(numbersOf(ten)) === "words-10" && numbersOf(ten + " zzzqx") === null && numbersOf(ten.replace(/^\w+/, "zzzqx")) === null && textOfNumbers([1.5, ...Array(9).fill(0)]) === null, "it round-trips a text, and refuses a word outside the list and a float");
  const od = read("workers/api/src/social/open-duels.ts");
  const ds = read("workers/api/src/social/duels.ts");
  const mig = readdirSync(join(ROOT, "workers/api/migrations")).find((f) => /^0090_/.test(f));
  const sql = mig ? read(`workers/api/migrations/${mig}`) : "";
  chk(/ALTER TABLE open_duels ADD COLUMN words TEXT;/.test(sql) && /ALTER TABLE duels ADD COLUMN words TEXT;/.test(sql), "migration 0090 adds the nullable words column to open_duels and duels", mig);
  chk(!/ALTER TABLE/.test(od) && !/ALTER TABLE/.test(ds) && !/words TEXT/.test(od.slice(0, od.indexOf("let made"))), "the Worker never adds the column itself, so the migration cannot meet it already there");
  chk(/engine\/word-numbers\.js"/.test(od) && /engine\/word-numbers\.js"/.test(ds), "the Worker imports the shared module by relative path");
  const make = od.slice(od.indexOf("export async function make"), od.indexOf("/* The duel as `viewer`"));
  chk(/textOfNumbers\(raw\.words\)/.test(od) && /typedText\(raw\)/.test(make) && /"bad_words", "That run cannot be a duel\."/.test(od) && /checkedRun\(board, 0, raw\.log, badWords, text!, env\)/.test(make) && /made: true/.test(make), "make rebuilds the text from the numbers (400 bad_words), replays the log against it, and answers made: true");
  chk(/maker_wpm, maker_acc, maker_ms, maker_at, created_at, ends_at, words\) VALUES/.test(make) && /kept\.wpm, kept\.acc, kept\.ms/.test(make) && /INSERT INTO open_duel_logs \(code, log\)/.test(make), "and keeps the maker's numbers from the replay, the log, and the words");
  chk(/checkedRun\(d\.board, d\.seed, body\.log, gone, targetOf\(d\), env\)/.test(od), "a challenger's replay is against the kept words");
  chk(/out\.text = kept/.test(od) && /seed: d\.seed, \.\.\.\(kept \? \{ text: kept \}/.test(od) && /ends_at, parent, words\) VALUES/.test(od) && /mine\.at, nowIso\(\), ends, d\.code, d\.words/.test(od), "view, ghost and pass carry the text, and pass copies it");
  chk(!/MAX_OPEN|too_many/.test(make), "no limit on how many open duels a person keeps (owner, December 16, 2026)");
  chk(/\{ to, list, words, log \}/.test(ds) && /checkList\(body\.list\)/.test(ds) && /checkList\(raw\.list\)/.test(od) && /"list", "The word list has changed\. Reload the page\."/.test(ds) && /async function recordRun/.test(ds) && (ds.match(/await recordRun\(/g) || []).length === 2 && /body\.handicap !== undefined \|\| body\.best !== undefined/.test(ds) && /checkedRun\(d\.board, d\.seed, body\.log, [^;]*duelText\(d\) \?\? undefined, env\)/.test(ds), "a friend's duel takes { to, words, log }, records the sender's run by the same path the second typist's goes, refuses a handicap and a best of three with it, and replays the friend against the words");
  chk(/\.\.\.\(duelText\(d\) \? \{ text: duelText\(d\), byMe: d\.a_id === me \} : \{\}\)/.test(ds) && /\.bind\(id, me, target, board, seed, now, endsAt, kept\.text\)/.test(ds), "its view carries the text, and the text, not the numbers, is what the duel keeps");
  const sheet = read("src/assets/js/social/duel-sheet.js");
  chk(/export function duelRunOf/.test(sheet) && /verifyRun\(\{ target: text, log: keylog, board: boardOfNumbers\(numbers\), fix: true \}\)/.test(sheet) && /f\.startsWith\("bot_"\)/.test(sheet) && /<= 0\.5/.test(sheet), "the browser offers a run only when its own replay accepts it, with every mistake fixed (release 559), and reads the card's speed within 0.5 wpm");
  chk(/This run: \$\{what\}, \$\{speedText\(/.test(sheet) && /duel-share\.js/.test(sheet) && /mountOpenShare\(card, made, run\.wpm\)/.test(sheet) && /mountAsked\(card, f\.handle\)/.test(sheet), "the sheet reads \"This run: 25 words, 87 wpm\", and shows the link or the asked line on the card");
  chk(/e\.code === "list"/.test(sheet) && /made = await make\(m, false\)/.test(sheet) && /list: DUEL_LIST/.test(sheet), "a 409 list from the service sends this press the fresh-text way, silently, and the request names the list");
  const share = read("src/assets/js/social/duel-share.js");
  chk(/export function openShare/.test(share) && /export function mountAsked/.test(share) && /has been asked\./.test(share) && !/function openShare/.test(read("src/assets/js/pages/duel-run.js")) && /from "\.\.\/social\/duel-share\.js"/.test(read("src/assets/js/pages/duel-run.js")), "openShare lives in social/duel-share.js, used by the sheet and by duel-run.js");
  const run = read("src/assets/js/pages/duel-run.js");
  chk(/DUEL_TEXT = \/\^\[a-z\]\+\( \[a-z\]\+\)\{9,99\}\$\//.test(run) && /DUEL_TEXT\.test\(d\.text\)\) throw/.test(run) && /text\.split\(" "\)\.length/.test(run), "a duel with a text types it, once it matches the strict pattern, and counts its words");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/m\.duelRunOf\(\{ text: targetStr, keylog: r\.keylog, wpm: exactWpm\(r\) \}\)/.test(boot) && /barMode\(\) === "words" \? m\.duelRunOf/.test(boot) && /openDuelSheet\(run \? \{ words, run, card: resultsEl \} : \{ words \}\)/.test(boot), "the Duel button hands the sheet the run only for a words test, and only the length otherwise");
  const api = read("src/assets/js/net/inbox-api.js");
  chk(/case "bad_words"/.test(api) && /words: r\.words, log: r\.log/.test(api), "the site's calls send { words, log }, and say bad_words in words");
  const priv = read("src/privacy.md");
  chk(/When you choose a row in the Duel sheet for a run you just typed, the run's words are sent as their numbers in this site's own list of words, with the list's version and its keystroke log/.test(priv) && /Nothing is sent until you choose a row\./.test(priv) && priv.indexOf("**A run you just typed, as a duel.**") > priv.indexOf("**Open duels.**") && priv.indexOf("**A run you just typed, as a duel.**") < priv.indexOf("**The list of open duels.**"), "the privacy page says it, beside the open duels' sentences");
  chk(/It never carries the text you typed, the title of one of your texts, or your keystrokes\./.test(priv), "and What a link carries is still true");
  const t = existsSync(join(ROOT, "workers/api/test/open-duels.test.ts")) ? read("workers/api/test/open-duels.test.ts") : "";
  const t2 = existsSync(join(ROOT, "workers/api/test/duels-part-two.test.ts")) ? read("workers/api/test/duels-part-two.test.ts") : "";
  chk(t.includes('describe("the run just typed is the open duel (D5, migration 0090)"') && t.includes("a word outside the list") && t2.includes('describe("the run just typed is the friends\' duel (D5, migration 0090)"') && /refuses a forged log/.test(t + t2), "the Worker tests are there");
  /* Report (release 419): the contact form, with the duel's own address in Which page?. */
  const share2 = read("src/assets/js/social/duel-share.js"), run2 = read("src/assets/js/pages/duel-run.js");
  chk(/export function reportLink/.test(share2) && /\/contact\/\?about=problem&page=\$\{encodeURIComponent\(path\)\}/.test(share2) && /aria-label", "Report this duel's text"/.test(share2) && /a\.textContent = "Report"/.test(share2), "Report is a link to the contact form on Report a problem, with the duel's address, labeled Report and \"Report this duel's text\"");
  chk(/reportPath: \(d\) => \(d && d\.text && !d\.mine && d\.code \? `\/d\/\$\{encodeURIComponent\(d\.code\)\}`/.test(run2) && /reportPath: \(d\) => \(d && d\.text && !d\.byMe && d\.id \? `\/practice\/\?duel=/.test(run2) && (run2.match(/reportLink\(box, kind\.reportPath\(/g) || []).length === 2, "it shows on the finish of an open duel and of a friends' duel that has a text, and not to the duel's own maker");
  chk(/text: duelText\(d\), byMe: d\.a_id === me/.test(ds), "a friends' duel's view says whether the viewer made it");
  chk(/Report on the finish of such a duel, for anyone but its maker, opens the contact form/.test(priv), "the privacy page says what a report sends");
  chk(existsSync(join(ROOT, "src/changelog/release-419.md")) && /Better: Duel uses the run you just typed\./.test(read("src/changelog/release-419.md")), "What's new release 419 is there");
}

console.log("\n## R. Duels on quotes (the source; release 476, D9)");
{
  const od = read("workers/api/src/social/open-duels.ts");
  const ds = read("workers/api/src/social/duels.ts");
  const dr0 = read("workers/api/src/social/duel-record.ts");
  chk(/isQuoteBoard\(raw\.board\)\) throw badWords\(\)/.test(od) && /checkedRun\(board, 0, raw\.log, badWords, undefined, env\)/.test(od) && /typed \? text! : null/.test(od) && !/\.bind\(code, user\.id, board, seed, kept\.wpm, kept\.acc, at, at, ends, text!\)/.test(od), "an open duel takes a quote's board with the run just typed, replayed against the frozen quote, and keeps no text: the board names the quote");
  chk(/const quoteRun = !typed && body\.log !== undefined/.test(ds) && /checkedRun\(board, 0, body\.log, badRun, undefined, env\)/.test(ds) && /kept\?: \{ text: string \| null; run: Checked \}/.test(ds) && /kept\.text \? \{ text: kept\.text \}/.test(ds), "a friends' duel takes { to, board, log } the same way, with no text kept");
  chk(/if \(quoteRun\) \{[\s\S]{0,260}body\.handicap !== undefined \|\| body\.best !== undefined/.test(ds) && /handicap \|\| isQuoteBoard\(board\)\) throw new HttpError\(400, "bad_best"/.test(ds), "a run on a quote is a plain duel: no handicap, no best of three");
  chk(/askOpenRematch\(env, user\.id, other, d\.board\)/.test(od) && /board: d\.board, handicap: !!d\.handicap/.test(ds), "a rematch asks on the same board, so a quote's stays on the quote");
  chk(/isQuoteBoard\(board\)\) return rankedText\(board, 0\)\.split\(" "\)\.length/.test(od) && (od.match(/\.\.\.quoteOf\(/g) || []).length >= 4 && /isQuoteBoard\(x\.board\) \? \{ quote: true \}/.test(dr0), "every answer that gives a duel's length names a quote, with its own count");
  const sheet = read("src/assets/js/social/duel-sheet.js");
  chk(/export async function quoteDuelRun/.test(sheet) && /mask !== 0/.test(sheet) && /q\.quoteBoard\(id\)/.test(sheet) && /b\.preflight\(\{ board: id, text: rankedText\(id, 0\), result, stopped \}\)/.test(sheet), "a quote's run is offered by the quote board's own rule: plain keys, a board the service knows, and the replay that reads the card's numbers");
  chk(/const isQuote = typeof quote === "string" && \/\^q-\/\.test\(quote\)/.test(sheet) && /\? \(run && run\.log && card \? \{ board: quote, log: run\.log \} : null\)/.test(sheet) && /isQuote && QUOTE_REFUSED\.has\(e\.code\)/.test(sheet) && /: "this quote"|"this quote"/.test(sheet), "the sheet names the quote, sends { board, log }, and falls back to the same quote typed afresh");
  chk(/const what = isQuote \? noun : `\$\{wordsOf\(board\)\} words`/.test(sheet), "for a quote the sheet names the quote and never says a number of words");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/const quoteDuelOk = duelBase && barMode\(\) === "quote" && !!resultQuoteId\(\)/.test(boot) && /if \(quoteDuelOk\) paintQuoteDuel\(r\)/.test(boot) && /m\.quoteDuelRun\(\{ id: quoteId, result: r, wpm: exactWpm\(r\), stopped: !!\(engine && engine\._stopped\), mask: prefsMask\(runPrefs\) \}\)/.test(boot), "the card of a quote with a board has Duel under every exclusion of a words test's, once the quote board's rule accepts the run");
  chk(/plainRun = !r\.failed && !r\._notSaved/.test(boot) && /duelBase = plainRun && /.test(boot) && /const duelOk = duelBase && \(barMode\(\) === "words" \|\| barMode\(\) === "time"\)/.test(boot) && /openDuelSheet\(\{ quote: quoteId, name, run, card: resultsEl \}\)/.test(boot), "one list of exclusions serves both, and the button opens the sheet with the quote");
  const api = read("src/assets/js/net/inbox-api.js");
  chk(/runBody = \(r\) => \(r\.words \? \{ list: r\.list, words: r\.words, log: r\.log \} : \{ board: r\.board, log: r\.log \}\)/.test(api), "the site's calls send { board, log } for a quote");
  const page = read("src/assets/js/pages/open-duel-page.js"), run = read("src/assets/js/pages/duel-run.js"), ub = read("src/assets/js/pages/u-boot.js");
  chk(/d\.quote \? \(d\.words \? `Quote, \$\{d\.words\} words` : "Quote"\)/.test(page) && /"a quote"/.test(page) && /\? "Quote, " : ""/.test(run) && /isQuoteBoard\(board\)\) return rankedText\(board, 0\)/.test(run) && /d\.quote \? "a quote"/.test(ub), "the Duels page, a duel's page, the line above its text and a person's page name a quote, not 25 words");
  chk(/loadQuoteBoards\(\)/.test(run) && /\^q-\/\.test\(String\(d\.board/.test(run), "a duel's run loads the frozen quote before it types, for an open duel as for a friends'");
  const priv = read("src/privacy.md"), guide = read("src/_includes/partials/guide/duels.md") + read("src/_includes/partials/guide/open-duels.md");
  chk(/\*\*A quote you just typed, as a duel\.\*\*[^\n]*the quote's id and your keystroke log are sent/.test(priv) && /so does a saved quote that has a board of its own/.test(guide) && /no length to choose and no best of three/.test(guide), "the privacy page and the guide say what a duel can be typed on, quotes included");
  const t = read("workers/api/test/open-duels.test.ts"), t2 = read("workers/api/test/duels-part-two.test.ts");
  chk(t.includes("a quote with a board of its own is an open duel (release 476, D9)") && t2.includes("a quote with a board of its own is the friends' duel (release 476, D9)"), "the Worker tests are there");
  chk(existsSync(join(ROOT, "src/changelog/release-476.md")) && /accounts: true/.test(read("src/changelog/release-476.md")), "What's new release 476 is there, for accounts alone");
}
console.log("\n## S. A standing duel on a personal best (the source; release 477, D10)");
{
  const od = read("workers/api/src/social/open-duels.ts");
  const sd = existsSync(join(ROOT, "workers/api/src/social/standing-duels.ts")) ? read("workers/api/src/social/standing-duels.ts") : "";
  const idx = read("workers/api/src/index.ts");
  const df = read("workers/api/src/social/defaults.ts");
  const mig = readdirSync(join(ROOT, "workers/api/migrations")).find((f) => /_standing_duels\.sql$/.test(f));
  const sql = mig ? read(`workers/api/migrations/${mig}`) : "";
  chk(!!mig && /ALTER TABLE open_duels ADD COLUMN standing INTEGER NOT NULL DEFAULT 0;/.test(sql) && /CREATE UNIQUE INDEX IF NOT EXISTS idx_open_duels_standing ON open_duels\(maker_id, board\) WHERE standing = 1;/.test(sql), "migration 0093 adds standing, and one standing duel for each maker and board", mig);
  chk(!/ALTER TABLE/.test(od) && !/ALTER TABLE/.test(sd), "the Worker never adds the column at run time");
  chk(/POST" && pathname === "\/duels\/standing"\) return standingDuels\.make/.test(idx) && /pathname === "\/duels\/standing\/switch"\) return standingDuels\.getSwitch/.test(idx) && /pathname === "\/duels\/standing\/switch"\) return standingDuels\.setSwitch/.test(idx), "the routes are wired beside the open duel routes");
  chk(/assertTrustedOrigin\(request, env\)/.test(sd) && /requireUser\(request, env, ctx\)/.test(sd) && /limitUser\(env, user\.id\)/.test(sd) && /typedText\(raw\)/.test(sd) && /checkedRun\(board, 0, raw\.log, badWords, text, env\)/.test(sd), "making one needs a signed-in person, a trusted origin, the rate limit, the list and text, and the log replayed as D5 does");
  chk(/optedOut\(env, user\.id, "standing_duel"\)\) return out\(\{ off: true \}\)/.test(sd) && /"standing_duel"/.test(df), "a person who turned Standing duels off is answered off, and nothing is stored");
  chk(/run\.wpm > \(had\.maker_wpm \?\? 0\)/.test(sd) && /replaced: true, kept: false/.test(sd) && /replaced: false, kept: true/.test(sd) && !/raw\.wpm|raw\.best/.test(sd), "only the replayed speed against the stored speed decides a best; the browser's claim is never read");
  chk(/told_takers = 0, told_at = NULL/.test(sd) && /DELETE FROM open_duel_runs WHERE code = \?1/.test(sd) && /DELETE FROM open_duel_run_logs WHERE code = \?1/.test(sd) && /ON CONFLICT \(code\) DO UPDATE SET log = excluded\.log/.test(sd), "a faster run replaces it in place, keeping the code, clearing the takers' runs and logs and letting the first-taker notice go again");
  chk(/STANDING_ENDS = "9999-12-31T00:00:00\.000Z"/.test(sd) && /standing\) VALUES/.test(sd), "a standing duel's ends_at never comes");
  chk(/d\.standing = 0\n\s+AND \$\{notOptedOut/.test(od) && /AND d\.standing = 0 ORDER BY d\.created_at DESC LIMIT \$\{MAX_MINE\}/.test(od), "a standing duel is not in the list or in mine");
  chk(/d\.standing = 0 AND d\.maker_at IS NOT NULL AND d\.told_takers > 0/.test(od) && /standing = 0 AND told = 0 AND maker_at IS NOT NULL/.test(od) && !/DELETE FROM open_duels WHERE ends_at/.test(od), "the sweep neither gathers nor closes it, and no open duel is deleted by age (release 555)");
  chk(/\.\.\.\(d\.standing \? \{ standing: true \} : \{ endsAt: d\.ends_at \}\)/.test(od) && /const ended = !d\.standing && d\.ends_at <= now/.test(od), "its view says standing and gives no end");
  chk(/export async function standingFor/.test(od) && /r\.wpm > d\.maker_wpm/.test(od) && /standing: maker === viewer \? \[\] : await standingFor\(env, maker, viewer\)/.test(od) && /standing: viewer \? await standingFor\(env, viewer, viewer\) : \[\]/.test(od) && /b\.user_id = \?2 AND b\.blocked_id = r\.user_id/.test(od), "a person's page and Duels get standing: [{ code, words, wpm, takers, beaten }] from the data, apart from the limit of three, under the block rules");
  chk(/forgetStanding/.test(sd) && /DELETE FROM open_duels WHERE maker_id = \? AND standing = 1/.test(sd) && /if \(!body\.on\) await forgetStanding\(env, user\.id\)/.test(sd), "turning the switch off deletes them, with their takers' runs and logs by cascade");
  const t = existsSync(join(ROOT, "workers/api/test/standing-duels.test.ts")) ? read("workers/api/test/standing-duels.test.ts") : "";
  chk(t.includes('describe("a standing duel (D10, migration 0093)"') && t.includes("is replaced in place by a faster run") && t.includes("is listed apart from open duels, which have no limit") && t.includes("turned off deletes"), "the Worker tests are there");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/if \(duelOk && meta\.newBest && barMode\(\) === "words" && !standingSent\.has\(r\)\)/.test(boot) && /m\.duelRunOf\(run\)/.test(boot) && /a\.makeStandingDuel\(\{ list: wn\.DUEL_LIST, words: sent\.numbers, log: sent\.log \}\)/.test(boot) && /who\.signedInHandle\(\)/.test(boot), "a saved plain words personal best is sent, quietly, under every exclusion of the Duel button, signed in, once duelRunOf accepts it");
  chk(!/standing/i.test(boot.slice(boot.indexOf("const duelBtn = document.getElementById(\"tt-duel\")"), boot.indexOf("const duelBtn = document.getElementById(\"tt-duel\")") + 900)), "the results card gains no line or button for it");
  const api = read("src/assets/js/net/inbox-api.js");
  chk(/makeStandingDuel = \(\{ list, words, log \}\) => apiFetch\("\/duels\/standing", \{ method: "POST", body: JSON\.stringify\(\{ list, words, log \}\), quiet: true \}\)/.test(api) && /\/duels\/standing\/switch/.test(api), "the site's calls: a quiet send, and the switch");
  const shared = read("src/assets/js/social/open-duels.js");
  chk(/standingTitle = \(d, speed\) => `Beat \$\{speed\} on \$\{Number\(d && d\.words\) \|\| 25\} words`/.test(shared) && /return "No one has taken it yet\."/.test(shared) && /`Beaten \$\{beaten\}\/\$\{takers\}`/.test(shared), "the row reads Beat 112 wpm on 25 words, and Beaten 2/14, or says no one has taken it, with no fraction");
  const u = read("src/assets/js/pages/u-boot.js");
  chk(/r\.standing\)/.test(u) && /shared\.standingTitle\(x, speed\(x\.wpm\)\)/.test(u) && /shared\.beatenText\(x\)/.test(u) && /href = `\/d\/\$\{encodeURIComponent\(x\.code\)\}`/.test(u), "a person's page shows each standing duel as a row with its link, in the viewer's unit");
  const page = read("src/assets/js/pages/open-duel-page.js");
  chk(/mineRows\(r && r\.mine, r && r\.standing\)/.test(page) && /function standingRow/.test(page) && /standingTitle\(m, speed\(m\.wpm\)\)/.test(page) && /if \(!d\.standing\) \{\s+const box = \$\("od-listed-box"\)/.test(page) && /d\.standing\) show\(`Your standing duel/.test(page), "Duels lists your standing duels under Your duels, and the duel's own page says no closing day and has no list switch");
  const run = read("src/assets/js/pages/duel-run.js"), share = read("src/assets/js/social/duel-share.js");
  chk(/Beat \$\{them\}'s best: \$\{speed\(wpm\)\} on \$\{wordsOfDuel\(d\)\} words\./.test(run) && /\$\{d\.endsAt \? `<p class="duel-share__until">/.test(share), "the run says Beat <codename>'s best, and the share block prints no end without one");
  const sw = read("src/assets/js/pages/privacy-switches.js"), sc = read("src/assets/js/util/settings-copy.js"), njk = read("src/_includes/partials/settings/privacy.njk");
  chk(/id: "privacy-standing-duel", read: \(m\) => m\.getStandingDuels, write: \(m\) => m\.setStandingDuels/.test(sw) && /"privacy-standing-duel": \{\s+label: "Standing duels"/.test(sc) && /row\.toggle\("privacy-standing-duel", \{ checked: true, attrs: "disabled" \}\)/.test(njk) && /accountsOnly: true/.test(sc.slice(sc.indexOf('"privacy-standing-duel"'), sc.indexOf('"privacy-standing-duel"') + 900)), "Settings, under Privacy, has the switch Standing duels, on from the start, with accounts only");
  const priv = read("src/privacy.md");
  chk(/\*\*Standing duels\.\*\* It starts on: while Standing duels is on/.test(priv) && /Turn Standing duels off, in Settings under Privacy, and yours are deleted at once/.test(priv) && /Anyone with its link can take it/.test(priv) && priv.indexOf("**Standing duels.**") > priv.indexOf("**A run you just typed, as a duel.**"), "the privacy page says what a standing duel keeps, who can take it, and that turning it off deletes them");
  chk(/^## Standing duels/m.test(read("src/_includes/partials/guide/standing-duels.md")), "the guide has an article on standing duels");
  const cl = existsSync(join(ROOT, "src/changelog/release-477.md")) ? read("src/changelog/release-477.md") : "";
  chk(/^release: 477$/m.test(cl) && /^order: 505$/m.test(cl) && /^accounts: true$/m.test(cl) && /- New: Set a personal best/.test(cl) && /- New: Standing duels, in Settings under Privacy/.test(cl) && !/[–—]/.test(cl), "What's new release 477 is there");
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
    /* A run whose words cannot be numbers (release 419): the site's own
       module, answered here with one that finds no word in the list, so
       Duel does what it did before the run could be the duel. */
    await ctx.route(/\/word-numbers[^/]*\.js(\?.*)?$/, (route) => route.fulfill({ status: 200, contentType: "text/javascript",
      body: "export const DUEL_LIST=\"stub\";export const WORD_COUNTS=[10,25,50,100];export const numbersOf=()=>null;export const validNumbers=()=>false;export const textOfNumbers=()=>null;export const boardOfNumbers=()=>null;export default{numbersOf,textOfNumbers,boardOfNumbers,validNumbers,WORD_COUNTS};" }));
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
    chk(share.btns.map((b) => b.t).join() === "Share,Copy link,Copy code" && share.btns.every((b) => b.h >= 44) && share.btns.every((b) => b.top === share.btns[0].top), "Share, Copy link and Copy code, on one line, 44 px or taller", JSON.stringify(share.btns));
    chk(!share.clipped && share.wide <= 0 && !share.tiny, "the link wraps and nothing is cut off, wide or under 12 px", JSON.stringify([share.clipped, share.wide, share.tiny]));
    chk(share.links.length === 0 && !share.sentence, "no link to another page is needed", JSON.stringify(share.links));
    await page.click("#tt-open-copy");
    await page.waitForFunction(() => /^(Link copied\.|The link could not be copied\.)$/.test(document.getElementById("tt-open-share-status").textContent), null, { timeout: 5000 });
    /* Copy code copies the code alone (the owner, December 20, 2026). */
    await page.click("#tt-open-copy-code");
    await page.waitForFunction((c) => [`Code ${c} copied.`, "The code could not be copied."].includes(document.getElementById("tt-open-share-status").textContent), NEW, { timeout: 5000 });
    const clipCode = await page.evaluate(() => navigator.clipboard.readText().catch(() => ""));
    chk(clipCode === NEW, "Copy code puts the code alone on the clipboard", clipCode);
    chk(!!ranBody && !errors.length, "the run was sent to the duel, with no page errors", errors.join(" | "));
    await ctx.close();
  }

  /* ---- Q. The run just typed is the duel (release 419; D5) ---- */
  console.log("\n## Q. A browser: the run just typed is the duel");
  {
    const ME = "SwiftWren204", FRIEND = "CedarHeron219", NEW = "WXYZ-2345";
    const { numbersOf, textOfNumbers, DUEL_LIST } = await import(join(ROOT, "src/assets/js/engine/word-numbers.js"));
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", permissions: ["clipboard-read", "clipboard-write"] });
    const page = await ctx.newPage();
    const asked = [];
    const errors = [];
    let openBody = null, friendBody = null, navigated = 0;
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("framenavigated", (f) => { if (f === page.mainFrame()) navigated++; });
    await page.route((u) => API && u.href.startsWith(API), async (route) => {
      const req = route.request();
      const u = new URL(req.url());
      asked.push(`${req.method()} ${u.pathname}`);
      const send = (status, body) => route.fulfill({ status, contentType: "application/json", headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true" }, body: JSON.stringify(body) });
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE" } });
      if (u.pathname === "/auth/me") return send(200, { user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
      if (u.pathname === "/friends") return send(200, { following: [{ handle: FRIEND, mutual: true, public: false, pic: null }], followers: [] });
      const ends = new Date(Date.now() + 7 * 864e5).toISOString();
      if (req.method() === "POST" && u.pathname === "/duels/open") { openBody = JSON.parse(req.postData() || "{}"); return send(200, { code: NEW, board: "words-10", seed: 0, endsAt: ends, made: true, text: textOfNumbers(openBody.words) }); }
      if (req.method() === "POST" && u.pathname === "/duels") { friendBody = JSON.parse(req.postData() || "{}"); return send(200, { id: "FriendDuel42", board: "words-10", seed: 0, endsAt: ends, handicap: false, made: true, text: textOfNumbers(friendBody.words) }); }
      return send(404, { error: "not_found", message: "Not here." });
    });
    await page.addInitScript((me) => { try { localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })); } catch {} }, ME);
    const surface = () => page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("").trim());
    await page.goto(`${BASE}/practice/?mode=words&words=10`, { waitUntil: "load" });
    await page.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
    const typed = await surface();
    await page.click(".tt-stage").catch(() => {});
    /* Gaps spread as a hand's do (the Worker refuses a narrow band). */
    for (const ch of typed) await page.keyboard.type(ch, { delay: 70 + Math.floor(Math.random() * 180) });
    await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
    const numbers = numbersOf(typed);
    chk(!!numbers && numbers.length === 10, "a plain 10-word run is words the site's list holds", typed);
    await page.click("#tt-duel");
    await page.waitForSelector("#duel-sheet[open]", { timeout: 10000 });
    await page.waitForSelector(`#duel-sheet [data-handle="${FRIEND}"]`, { timeout: 10000 });
    const line = await page.$eval("#duel-sheet-test", (e) => e.textContent);
    chk(/^This run: 10 words, \d+(\.\d+)? wpm$/.test(line), "Duel opens the sheet reading \"This run: 10 words, <speed>\"", line);
    const nav0 = navigated;
    await page.click("#duel-anyone");
    await page.waitForFunction(() => !!document.getElementById("tt-open-share") && !document.getElementById("duel-sheet"), null, { timeout: 15000 });
    chk(!!openBody && openBody.list === DUEL_LIST && Array.isArray(openBody.words) && openBody.words.length === 10 && openBody.words.every((n) => Number.isInteger(n)) && typeof openBody.log === "string" && openBody.log.length > 10 && openBody.board === undefined, "Anyone with the link posts the 10 numbers and the log, and not a board alone", JSON.stringify(openBody).slice(0, 200));
    chk(!!openBody && textOfNumbers(openBody.words) === typed, "and the numbers are the words that were typed");
    chk(navigated === nav0 && new URL(page.url()).pathname === "/practice/", "the page does not navigate", page.url());
    const card = await page.evaluate(() => {
      const box = document.getElementById("tt-open-share");
      const btns = [...box.querySelectorAll("button")].map((b) => b.textContent.trim());
      return { eyebrow: box.querySelector(".duel-share__eyebrow").textContent, link: document.getElementById("tt-open-link").textContent, btns, inCard: !!box.closest("#tt-results"), wide: document.documentElement.scrollWidth - innerWidth };
    });
    chk(card.eyebrow === "Your duel" && card.link.endsWith(`/d/${NEW}`) && card.btns.join() === "Share,Copy link,Copy code" && card.inCard && card.wide <= 0, "the card then shows Your duel, the link, Share, Copy link and Copy code", JSON.stringify(card));
    await page.click("#tt-duel");
    await page.waitForSelector("#duel-sheet[open]", { timeout: 10000 });
    await page.waitForSelector(`#duel-sheet [data-handle="${FRIEND}"]`, { timeout: 10000 });
    await page.click(`#duel-sheet [data-handle="${FRIEND}"]`);
    await page.waitForSelector("#tt-duel-asked", { timeout: 15000 });
    const told = await page.$eval("#tt-duel-asked", (e) => e.textContent);
    chk(told === `${FRIEND} has been asked.`, "a friend's row posts the same and the card says \"CedarHeron219 has been asked.\"", told);
    chk(!!friendBody && friendBody.list === DUEL_LIST && friendBody.to === FRIEND && Array.isArray(friendBody.words) && friendBody.words.length === 10 && typeof friendBody.log === "string" && friendBody.board === undefined && JSON.stringify(friendBody.words) === JSON.stringify(openBody.words), "with the handle, the numbers and the log");
    /* The sheet fades before it leaves the page (plans/motion-2.md, fault 11). */
    await page.waitForSelector("#duel-sheet", { state: "detached", timeout: 2000 }).catch(() => {});
    chk(navigated === nav0 && !(await page.$("#duel-sheet")), "still no navigation, and the sheet is closed");
    chk(!!(await page.$("#tt-open-share")), "and the link is still on the card");
    chk(!errors.length, "no page errors", errors.join(" | "));
    await ctx.close();
  }

  /* ---- J. The link opens on the text (release 404; D3) ---- */
  console.log("\n## J. A browser: the link opens on the text");
  {
    const ME = "SwiftWren204", MAKER = "BrassKestrel482", JC = "JKMN-2345", SEED2 = 4242, PASSED = "PASS-2345";
    const shell = readFileSync(join(SITE, "d", "index.html"), "utf8");
    const mk = (over = {}) => ({ id: JC, code: JC, board: "words-25", seed: SEED2, endsAt: new Date(Date.now() + 864e5).toISOString(), ended: false, mine: false, made: true,
      maker: { handle: MAKER, pic: null, wpm: 118.2, acc: 100 }, me: null, open: true, ...over });
    const session = (me) => { try { localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })); } catch {} };
    /* A visit: the account service is this gate's, and /d/<code> is the built /d/ page, as the Function serves it. */
    const visit = async ({ signed = false, duel, status = 200, to = /\/practice\/\?open=/, width = 390, runMe = { wpm: 71.4, acc: 100 }, states = "none", maker = MAKER }) => {
      const ctx = await browser.newContext({ viewport: { width, height: 844 }, serviceWorkers: "block" });
      const page = await ctx.newPage();
      const out = { page, ctx, runBody: null, errors: [], landed: false, passed: 0, rematch: null, shared: null };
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
        if (req.method() === "POST" && u.pathname === `/duels/open/${JC}/run`) { out.runBody = JSON.parse(req.postData() || "{}"); return send(200, { ...duel, me: { wpm: runMe.wpm, acc: runMe.acc, counted: out.runBody.count !== false } }); }
        if (req.method() === "POST" && u.pathname === `/duels/open/${JC}/pass`) { out.passed++; return send(200, { code: PASSED, board: duel.board, seed: duel.seed, endsAt: new Date(Date.now() + 7 * 864e5).toISOString(), made: true }); }
        if (req.method() === "POST" && u.pathname === `/duels/open/${JC}/rematch`) { out.rematch = JSON.parse(req.postData() || "{}"); return send(200, { id: "RematchDuel42", board: duel.board, seed: 99, endsAt: new Date(Date.now() + 864e5).toISOString() }); }
        if (req.method() === "GET" && u.pathname === "/friends/state") return send(200, { states: { [maker]: states } });
        /* Signed in, an unknown route is not found: a 401 would sign the page out. */
        return signed ? send(404, { error: "not_found", message: "Not here." }) : send(401, { error: "unauthenticated", message: "Sign in." });
      });
      if (signed) await page.addInitScript(session, ME);
      await page.addInitScript(() => { try { navigator.share = async (d) => { window.__shared = d; }; } catch {} });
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
      if (process.env.OD_SHOTS) await page.screenshot({ path: join(process.env.OD_SHOTS, "link-opens-on-text.png") }).catch(() => {});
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
      await page.waitForSelector("#tt-open-signin", { timeout: 20000 });
      const r = await page.evaluate(() => { const a = document.getElementById("tt-open-signin"); return { verdict: document.getElementById("tt-open-verdict").textContent, link: a && a.getAttribute("href"), text: a && a.textContent, gone: getComputedStyle(document.getElementById("tt-open-who")).display === "none" }; });
      chk(/^(You were faster\.|BrassKestrel482 was faster\.|Dead even\.)$/.test(r.verdict) && r.link === "/you/account/" && r.text === "Sign in to be counted", "after the run, the verdict is said once in words, and the Sign in link button reads \"Sign in to be counted\"", JSON.stringify(r));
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
        return send(404, { error: "not_found", message: "Not here." });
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

    /* ---- K. A finish that leads on (release 405; D4) ---- */
    console.log("\n## K. A browser: a finish that leads on");
    const typeOut = async (page, board = "words-10") => {
      const want = rankedText(board, SEED2);
      await page.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
      await surfaceIs(page, want);
      await page.click(".tt-stage").catch(() => {});
      await human(page, want);
    };
    /* What a card shows after the run: the rows, the buttons, the lines. */
    const card = (page) => page.evaluate(() => {
      const box = document.getElementById("tt-open-result");
      const list = box.querySelector(".place-list");
      const rows = list ? [...list.children].map((li) => ({ label: li.getAttribute("aria-label"), you: !!li.querySelector(".place-list__you"), youText: (li.querySelector(".place-list__you") || {}).textContent || "",
        trophy: [...li.querySelectorAll(".place-list__trophy")].map((t) => t.getAttribute("aria-label")), trophySvg: !!li.querySelector(".place-list__trophy svg"), h: Math.round(li.getBoundingClientRect().height),
        figures: (li.querySelector(".place-list__wpm") || {}).textContent || "", acc: (li.querySelector(".place-list__acc") || {}).textContent || "", name: (li.querySelector(".codename") || {}).textContent || "" })) : [];
      const verdict = document.getElementById("tt-open-verdict");
      const vr = verdict.getBoundingClientRect();
      const acts = [...box.querySelectorAll(".ranked-result__actions .btn")].map((b) => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim(), id: b.id, primary: b.classList.contains("btn--primary"), h: Math.round(r.height), top: Math.round(r.top) }; });
      const clipped = list ? [...list.querySelectorAll("*")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline").map((e) => e.className) : [];
      return { rows, listTag: list ? list.tagName : "", verdict: verdict.textContent, verdictRole: verdict.getAttribute("role"), verdictHidden: vr.width <= 1 && vr.height <= 1, acts,
        notCounted: (document.getElementById("tt-open-notcounted") || {}).textContent || "", sentence: /Sent\.|typed [\d.]+ wpm;|You typed/.test(box.textContent), clipped,
        wide: document.documentElement.scrollWidth - innerWidth,
        tiny: list ? [...list.querySelectorAll("*")].some((e) => e.children.length === 0 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 12) : false,
        tab: list ? getComputedStyle(list.querySelector(".place-list__wpm")).fontVariantNumeric : "" };
    });

    /* A win, signed in, counted: Pass it on is the primary one. */
    {
      const v = await visit({ signed: true, duel: mk({ board: "words-10" }), runMe: { wpm: 130, acc: 99.2 } });
      const { page } = v;
      await typeOut(page);
      await page.waitForFunction(() => !!document.querySelector("#tt-open-verdict[data-sent]"), null, { timeout: 20000 });
      await page.waitForSelector("#tt-open-add-friend", { timeout: 10000 }).catch(() => {});
      const c = await card(page);
      if (process.env.OD_SHOTS) await page.screenshot({ path: join(process.env.OD_SHOTS, "finish-win.png") }).catch(() => {});
      chk(c.listTag === "OL" && c.rows.length === 2 && c.rows[0].name === ME && c.rows[1].name === MAKER, "a win: a list of two rows, the faster first", JSON.stringify(c.rows));
      chk(/^1st, SwiftWren204, [\d.,]+ wpm, 99\.2%$/.test(c.rows[0].label) && /^2nd, BrassKestrel482, [\d.,]+ wpm, 100%$/.test(c.rows[1].label), "each row is labeled in words: place, codename, speed, accuracy", JSON.stringify(c.rows.map((r) => r.label)));
      chk(c.rows[0].trophy.join() === "Winner" && c.rows[0].trophySvg && c.rows[1].trophy.length === 0, "the trophy, labeled Winner, is on the winner's row alone", JSON.stringify(c.rows.map((r) => r.trophy)));
      chk(c.rows[0].you && c.rows[0].youText === "You" && !c.rows[1].you, "\"You\" is on the viewer's row alone, in words", JSON.stringify(c.rows.map((r) => r.you)));
      chk(c.rows.every((r) => r.h >= 44) && !c.tiny && c.tab.includes("tabular-nums") && !c.clipped.length && c.wide <= 0, "rows are 44 px tall at least, figures tabular, nothing under 12 px, nothing clipped at 390 px", JSON.stringify([c.rows.map((r) => r.h), c.tiny, c.tab, c.clipped, c.wide]));
      chk(c.verdict === "You were faster." && c.verdictRole === "status" && c.verdictHidden && !c.sentence, "the verdict is one polite announcement in words, not shown, and the sentence is gone", JSON.stringify([c.verdict, c.verdictRole, c.verdictHidden, c.sentence]));
      chk(c.acts.map((b) => b.t).join() === "Pass it on,Rematch,Add friend" && c.acts[0].primary && !c.acts[1].primary && !c.acts[2].primary, "three actions, and after a win Pass it on is primary", JSON.stringify(c.acts));
      chk(c.acts.every((b) => b.h >= 44) && c.acts.every((b) => b.top === c.acts[0].top), "each is 44 px tall at least, on one line at 390 px", JSON.stringify(c.acts));
      await page.click("#tt-open-pass");
      await page.waitForSelector("#tt-open-share", { timeout: 10000 });
      const sh = await page.evaluate(() => { const b = document.getElementById("tt-open-share"); return { link: document.getElementById("tt-open-link").textContent, eyebrow: b.querySelector(".duel-share__eyebrow").textContent, until: b.querySelector(".duel-share__until").textContent, pass: !!document.getElementById("tt-open-pass"), rematch: !!document.getElementById("tt-open-rematch"), list: !!document.querySelector("#tt-open-result .place-list"), btns: [...b.querySelectorAll("button")].map((x) => x.textContent.trim()) }; });
      chk(v.passed === 1 && sh.link.endsWith(`/d/${PASSED}`) && sh.eyebrow === "Your duel" && /^Open until /.test(sh.until) && sh.btns.join() === "Share,Copy link,Copy code", "Pass it on asks the service once and shows the link block", JSON.stringify([v.passed, sh]));
      chk(!sh.pass && !sh.rematch && sh.list, "the actions are swapped for it, and the list stays", JSON.stringify(sh));
      await page.click("#tt-open-share-btn");
      const shared = await page.evaluate(() => window.__shared);
      chk(!!shared && /^Beat my 130(\.\d+)? wpm on GuerillaType\.$/.test(shared.text) && shared.url.endsWith(`/d/${PASSED}`), "the share text carries the challenger's own speed", JSON.stringify(shared));
      chk(!v.errors.length, "no page errors", v.errors.join(" | "));
      await v.ctx.close();
    }

    /* A loss, already friends, on a phone 320 px wide, with a long codename. */
    {
      const LONG = "AmberHeronGlacier4821";
      const v = await visit({ signed: true, width: 320, maker: LONG, duel: mk({ board: "words-10", maker: { handle: LONG, pic: null, wpm: 118.2, acc: 100 } }), runMe: { wpm: 71.4, acc: 98.4 }, states: "friends" });
      const { page } = v;
      await typeOut(page);
      await page.waitForFunction(() => !!document.querySelector("#tt-open-verdict[data-sent]"), null, { timeout: 20000 });
      await new Promise((r) => setTimeout(r, 600));
      const c = await card(page);
      if (process.env.OD_SHOTS) await page.screenshot({ path: join(process.env.OD_SHOTS, "finish-loss.png") }).catch(() => {});
      chk(c.rows[0].name === LONG && c.rows[0].trophy.join() === "Winner" && c.rows[1].you && /^2nd, SwiftWren204, [\d.,]+ wpm, 98\.4%$/.test(c.rows[1].label), "a loss: the maker is first, with the trophy, and you are second, marked You", JSON.stringify(c.rows));
      chk(c.verdict === `${LONG} was faster.`, "the announcement names the faster one", c.verdict);
      chk(c.acts.map((b) => b.t).join() === "Pass it on,Rematch" && !c.acts[0].primary && c.acts[1].primary, "after a loss Rematch is primary, and Add friend is not shown to a friend", JSON.stringify(c.acts));
      chk(!c.clipped.length && c.wide <= 0 && !c.tiny && c.rows.every((r) => r.h >= 44), "nothing is cut off, wide or under 12 px at 320 px", JSON.stringify([c.clipped, c.wide, c.tiny, c.rows.map((r) => r.h)]));
      await Promise.all([page.waitForURL(/\/practice\/\?duel=RematchDuel42/, { timeout: 15000 }).catch(() => {}), page.click("#tt-open-rematch")]);
      chk(!!v.rematch && v.rematch.with === LONG && /duel=RematchDuel42/.test(page.url()), "Rematch asks the maker for another and goes to the new duel", JSON.stringify(v.rematch) + page.url());
      await v.ctx.close();
    }

    /* A tie: both first, no trophy. Not counted: the line, and no actions. */
    {
      const v = await visit({ signed: true, duel: mk({ board: "words-10", maker: { handle: MAKER, pic: null, wpm: 118.2, acc: 100 } }), runMe: { wpm: 118.4, acc: 97 } });
      const { page } = v;
      await page.waitForSelector("#tt-open-count", { timeout: 20000 });
      await page.click(".od-who__count");
      await typeOut(page);
      await page.waitForFunction(() => !!document.querySelector("#tt-open-verdict[data-sent]"), null, { timeout: 20000 });
      await new Promise((r) => setTimeout(r, 500));
      const c = await card(page);
      chk(c.rows.length === 2 && c.rows.every((r) => /^Tied for 1st, /.test(r.label)) && c.rows.every((r) => r.trophy.length === 0) && c.verdict === "Dead even.", "a tie: both are first, there is no trophy, and it says Tied for 1st and Dead even.", JSON.stringify([c.rows.map((r) => r.label), c.verdict]));
      chk(c.notCounted === "Not counted, as you chose." && c.acts.length === 0, "a run not counted: one short line under the list, and neither Pass it on nor Rematch", JSON.stringify([c.notCounted, c.acts]));
      chk(v.passed === 0 && !v.rematch, "nothing is asked of the service", String(v.passed));
      await v.ctx.close();
    }

    /* Signed out: the same list from this browser's own replay. */
    {
      const v = await visit({ duel: mk({ board: "words-10" }) });
      const { page } = v;
      await typeOut(page);
      await page.waitForSelector("#tt-open-signin", { timeout: 20000 });
      const c = await card(page);
      chk(c.rows.length === 2 && c.listTag === "OL" && c.rows.some((r) => r.name === MAKER) && c.rows.every((r) => /^(1st|2nd), /.test(r.label)), "signed out: the same two rows", JSON.stringify(c.rows));
      chk(c.acts.map((b) => b.t).join() === "Type it again,Sign in to be counted" && c.acts[1].primary && !c.sentence, "Type it again and Sign in to be counted, and no sentence", JSON.stringify(c.acts));
      await Promise.all([page.waitForNavigation({ timeout: 15000 }).catch(() => {}), page.click("#tt-open-again")]);
      chk(new URL(page.url()).searchParams.get("open") === JC, "Type it again reloads the same address", page.url());
      await v.ctx.close();
    }

    /* The maker's page: how far it went, and where a passed-on duel came from. */
    {
      const v = await visit({ signed: true, to: null, duel: mk({ mine: true, runs: [], passedOn: 3, from: { handle: MAKER } }) });
      const m = await v.page.evaluate(() => ({ box: !document.getElementById("od-passed-box").hidden, label: document.querySelector("#od-passed-box .glist__label").textContent, value: document.getElementById("od-passed").textContent, from: document.getElementById("od-from").textContent, fromShown: !document.getElementById("od-from").hidden }));
      chk(m.box && m.label === "Passed on" && m.value === "3", "the maker's page shows Passed on 3 as a value row", JSON.stringify(m));
      chk(m.fromShown && m.from === "From BrassKestrel482's duel", "and a passed-on duel says \"From BrassKestrel482's duel\" under its title", JSON.stringify(m));
      await v.ctx.close();
      const w = await visit({ signed: true, to: null, duel: mk({ mine: true, runs: [], passedOn: 0 }) });
      const n = await w.page.evaluate(() => ({ box: !document.getElementById("od-passed-box").hidden, from: !document.getElementById("od-from").hidden }));
      chk(!n.box && !n.from, "with none passed on, and none from another, neither line is there", JSON.stringify(n));
      await w.ctx.close();
    }

    chk(/location\.replace\(`\/practice\/\?open=/.test(read("src/assets/js/pages/open-duel-page.js")), "the redirect replaces the page, so Back does not bounce");
  }
  /* ---- M. Duels, one page (release 417; D6), signed in, the service answered here ---- */
  console.log("\n## M. A browser: Duels, one page");
  {
    const ME = "SwiftWren204", ONE = "CedarHeron219", TWO = "BrassKestrel482", LONG = "AmberHeronGlacier4821";
    const ago = (h) => new Date(Date.now() - h * 36e5).toISOString();
    const open = [{ code: "OPEN-2345", handle: TWO, pic: null, wpm: 101.5, words: 25, at: ago(2), endsAt: new Date(Date.now() + 6 * 864e5).toISOString() }];
    const FULL = {
      waiting: [
        { id: "DuelAAAA1111", with: ONE, pic: null, words: 25, round: 2, best: 3, endsAt: new Date(Date.now() + 864e5).toISOString() },
        { id: "DuelBBBB2222", with: LONG, pic: null, words: 25, rematch: true, endsAt: new Date(Date.now() + 864e5).toISOString() },
      ],
      mine: [
        { code: "MINE-2345", words: 25, wpm: 87.3, made: true, endsAt: new Date(Date.now() + 5 * 864e5).toISOString(), listed: true, takers: 3, passedOn: 1 },
        { code: "MINE-3456", words: 25, wpm: 92, made: true, endsAt: new Date(Date.now() + 5 * 864e5).toISOString(), listed: true, takers: 0, passedOn: 0 },
        { code: "MINE-4567", words: 10, wpm: 80, made: true, endsAt: new Date(Date.now() + 5 * 864e5).toISOString(), listed: true, takers: 2, passedOn: 0 },
        { code: "MINE-5678", words: 25, wpm: null, made: false, endsAt: new Date(Date.now() + 5 * 864e5).toISOString(), listed: true, takers: 0, passedOn: 0 },
      ],
      rows: [
        { handle: ONE, pic: null, mine: 3, theirs: 1, ties: 1, lastAt: "2026-12-09T12:00:00.000Z" },
        { handle: LONG, pic: null, mine: 0, theirs: 2, ties: 0, lastAt: "2026-12-08T12:00:00.000Z" },
      ],
    };
    /* The first names its duel (release 583), the second, from before, does not. */
    const RESULTS = { handle: ONE, mine: 3, theirs: 1, ties: 1, results: [
      { mine: 87.3, theirs: 74.1, kind: "duel", at: "2026-12-09T12:00:00.000Z", src: "friend", ref: "DuelCCCC3333" },
      { mine: 80, theirs: 91.5, kind: "open", at: "2026-12-05T12:00:00.000Z" },
    ] };
    const visit = async ({ signed = true, width = 390, data = FULL }) => {
      const ctx = await browser.newContext({ viewport: { width, height: 844 }, serviceWorkers: "block" });
      const page = await ctx.newPage();
      const out = { page, ctx, asked: [], errors: [] };
      page.on("pageerror", (e) => out.errors.push(String(e)));
      await page.route((u) => API && u.href.startsWith(API), async (route) => {
        const req = route.request();
        const u = new URL(req.url());
        out.asked.push(`${req.method()} ${u.pathname}`);
        const send = (st, body) => route.fulfill({ status: st, contentType: "application/json", headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true" }, body: JSON.stringify(body) });
        if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE" } });
        if (signed && u.pathname === "/auth/me") return send(200, { user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
        if (req.method() === "GET" && u.pathname === "/duels/open") return send(200, { duels: open, mine: signed ? data.mine : [] });
        if (signed && req.method() === "GET" && u.pathname === "/duels/waiting") return send(200, { duels: data.waiting });
        if (signed && req.method() === "GET" && u.pathname === "/duels/record") return send(200, { rows: data.rows });
        if (signed && req.method() === "GET" && u.pathname === `/duels/record/${ONE}`) return send(200, RESULTS);
        /* Signed in, an unknown route is not found: a 401 would sign the page out. */
        return signed ? send(404, { error: "not_found", message: "Not here." }) : send(401, { error: "unauthenticated", message: "Sign in." });
      });
      if (signed) await page.addInitScript((me) => { try { localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })); } catch {} }, ME);
      await page.goto(`${BASE}/d/`, { waitUntil: "load" });
      await page.waitForFunction(() => { const l = document.getElementById("od-list"); return !!l && !l.hasAttribute("aria-busy"); }, null, { timeout: 15000 }).catch(() => {});
      await new Promise((r) => setTimeout(r, 400));
      return out;
    };
    /* What the page shows: the title, each part's title and rows, the buttons, and anything cut off. */
    const look = (page) => page.evaluate(() => {
      const shown = (el) => !!el && !el.hidden && !el.closest("[hidden]") && el.getClientRects().length > 0;
      const rows = (id) => [...document.querySelectorAll(`#${id} > li`)].map((li) => ({ text: [...li.querySelectorAll(".plist__name, .plist__sub, .od-speed")].map((e) => e.textContent.trim()).join(" | "), sub: (li.querySelector(".plist__sub") || {}).textContent || "",
        btns: [...li.querySelectorAll(".btn")].map((b) => ({ t: b.textContent.trim(), href: b.getAttribute("href") || "", h: Math.round(b.getBoundingClientRect().height) })), value: (li.querySelector(".od-speed") || {}).textContent || "",
        href: (li.querySelector("a.od-row-link") || { getAttribute: () => "" }).getAttribute("href") || "", rowH: Math.round((li.querySelector("a.od-row-link") || li).getBoundingClientRect().height) }));
      const parts = [...document.querySelectorAll("#od-list-view h2.glist__title")].filter(shown).map((h) => h.textContent.trim());
      const btns = [...document.querySelectorAll("#od-list-view .btn, #od-list-view .seg__opt")].filter(shown).map((b) => ({ t: b.textContent.trim() || b.getAttribute("aria-label"), h: Math.round(b.getBoundingClientRect().height) }));
      const view = document.getElementById("od-list-view");
      const clipped = [...view.querySelectorAll("*")].filter((e) => shown(e) && e.scrollWidth > e.clientWidth + 1 && !["inline", "contents"].includes(getComputedStyle(e).display) && getComputedStyle(e).overflowX !== "visible").map((e) => e.className);
      const tiny = [...view.querySelectorAll("*")].filter((e) => shown(e) && e.children.length === 0 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 12).map((e) => e.className);
      const ell = [...view.querySelectorAll("*")].some((e) => shown(e) && getComputedStyle(e).textOverflow === "ellipsis");
      const h1 = document.querySelector("#od-list-view h1");
      return { title: h1 ? h1.textContent.trim() : "", docTitle: document.title, parts, waiting: rows("od-waiting"), mine: rows("od-mine"), record: rows("od-record"), btns, clipped, tiny, ell,
        boxes: ["od-waiting-box", "od-mine-box", "od-record-box"].map((id) => !document.getElementById(id).hidden), wide: document.documentElement.scrollWidth - innerWidth,
        signin: shown(document.getElementById("od-list-signin")), openRows: document.querySelectorAll("#od-list > li").length,
        total: (document.getElementById("od-record-total") || {}).textContent || "", recordShut: document.getElementById("od-record").hidden,
        take: document.querySelectorAll("#od-list .btn").length, backAbove: (() => { const b = document.querySelector("#od-list-view .page-title__back"), h = document.getElementById("od-list-title"); return !!b && !!h && b.getBoundingClientRect().bottom <= h.getBoundingClientRect().top + 2; })() };
    });

    for (const width of [390, 320]) {
      const v = await visit({ width });
      const c = await look(v.page);
      const w = `${width} px: `;
      if (process.env.OD_SHOTS) await v.page.screenshot({ path: join(process.env.OD_SHOTS, `duels-${width}.png`), fullPage: true }).catch(() => {});
      chk(c.title.startsWith("Duels") && /^Duels\b/.test(c.docTitle), `${w}/d/ is titled Duels`, JSON.stringify([c.title, c.docTitle]));
      chk(c.parts.join("|") === "Waiting for you|Your duels|Your record|Open duels", `${w}the four parts, in order`, c.parts.join("|"));
      chk(c.waiting.length === 2 && c.waiting[0].sub === "Round 2 of 3 · 25 words" && c.waiting[1].sub === "Rematch · 25 words", `${w}Waiting for you: a picture, a codename and the facts, joined as the site joins them`, JSON.stringify(c.waiting.map((r) => r.sub)));
      chk(c.waiting[0].btns.length === 1 && c.waiting[0].btns[0].t === "Type" && c.waiting[0].btns[0].href === "/practice/?duel=DuelAAAA1111" && c.waiting[1].btns[0].href === "/practice/?duel=DuelBBBB2222", `${w}each has a Type button to its duel`, JSON.stringify(c.waiting.map((r) => r.btns)));
      chk(c.mine.length === 4 && /^87\.30? wpm · 25 words/.test(c.mine[0].text) && c.mine[0].sub === "Taken 3 · passed on 1" && c.mine[1].sub === "Not taken yet" && c.mine[2].sub === "Taken 2", `${w}Your duels: the speed and length, then "Taken 3 · passed on 1", a part that is 0 left out, and "Not taken yet"`, JSON.stringify(c.mine.map((r) => [r.text, r.sub])));
      chk(c.mine.every((r) => !r.btns.length && r.rowH >= 44) && c.mine.slice(0, 3).every((r) => /^\/d\/[A-Z0-9-]+$/.test(r.href)) && c.mine[3].href === "/practice/?open=MINE-5678", `${w}each of your duels is one row that opens: its page for one typed, its text for one that is not (release 566)`, JSON.stringify(c.mine.map((r) => [r.href, r.btns, r.rowH])));
      chk(c.total === "3 to 3" && c.recordShut && c.take === 0 && c.backAbove, `${w}Your record is one row with the whole count, shut until pressed; open duels have no Take buttons; the way back stands above the title (release 566)`, JSON.stringify([c.total, c.recordShut, c.take, c.backAbove]));
      if (width === 390) await holdServiceCeiling(v.page, "duels-signed-in", chk, { url: "/d/, signed in, every part filled" }).catch((e) => chk(false, "the calm measure of /d/ ran", String(e)));
      chk(c.record.length === 2 && c.record[0].value === "3 to 1" && c.record[1].value === "0 to 2" && /^CedarHeron219/.test(c.record[0].text), `${w}Your record: a row for each person, the count written "3 to 1", yours first`, JSON.stringify(c.record.map((r) => r.text)));
      chk(c.openRows === 1, `${w}Open duels is the list as it was`, String(c.openRows));
      chk(c.btns.length > 0 && c.btns.every((b) => b.h >= 44), `${w}every button is 44 px tall at least`, JSON.stringify(c.btns));
      chk(!c.clipped.length && !c.tiny.length && !c.ell && c.wide <= 0, `${w}nothing is cut off, wide or under 12 px`, JSON.stringify([c.clipped, c.tiny, c.ell, c.wide]));
      /* A press on a record's row opens the last ten, yours first. */
      await v.page.click("#od-record-all");
      await v.page.click('#od-record > li:first-child .od-rec__hit');
      await v.page.waitForSelector("#od-record-sheet[open]", { timeout: 10000 });
      const sheet = await v.page.evaluate(() => {
        const d = document.getElementById("od-record-sheet");
        const lines = [...d.querySelectorAll("#od-record-sheet-list > li")].map((li) => { const lab = li.querySelector(".glist__label"), sub = lab.querySelector(".glist__sub"); return [lab.firstChild.textContent, sub ? sub.textContent : "", !li.querySelector(".glist__value")]; });
        /* Each row's speeds sit on one line, and the chevron is centered on the row (release 583). */
        const shape = [...d.querySelectorAll("#od-record-sheet-list > li")].map((li) => {
          const lab = li.querySelector(".glist__label"), rg = document.createRange();
          rg.selectNodeContents(lab.firstChild);
          const lineH = parseFloat(getComputedStyle(lab).lineHeight) || 24;
          const row = li.querySelector(".glist__row") || li, ch = li.querySelector(".glist__chevron");
          const rr = row.getBoundingClientRect(), cr = ch ? ch.getBoundingClientRect() : null;
          return { oneLine: rg.getBoundingClientRect().height < lineH * 1.5, centered: !cr || Math.abs((cr.top + cr.bottom) / 2 - (rr.top + rr.bottom) / 2) <= 2 };
        });
        /* Each row: a link to its duel, the whole row, or a plain row. */
        const links = [...d.querySelectorAll("#od-record-sheet-list > li")].map((li) => {
          const a = li.querySelector("a");
          return a ? { href: a.getAttribute("href"), name: a.getAttribute("aria-label") || "", whole: a.classList.contains("glist__row") && li.children.length === 1, h: Math.round(a.getBoundingClientRect().height), chev: !!a.querySelector(".glist__chevron svg") } : null;
        });
        return { links, shape, title: d.querySelector(".dialog__title").textContent.trim(), score: d.querySelector("#od-record-sheet-score").textContent, ties: d.querySelector("#od-record-sheet-ties").textContent, tiesShown: !d.querySelector("#od-record-sheet-ties-row").hidden, lines,
          clipped: [...d.querySelectorAll("*")].filter((e) => e.scrollWidth > e.clientWidth + 1 && !["inline", "contents"].includes(getComputedStyle(e).display) && getComputedStyle(e).overflowX !== "visible").map((e) => e.className),
          tiny: [...d.querySelectorAll("*")].some((e) => e.children.length === 0 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 12),
          closeH: Math.round(d.querySelector(".dialog__close").getBoundingClientRect().height) };
      });
      chk(/CedarHeron219/.test(sheet.title) && sheet.score === "3 to 1" && sheet.tiesShown && sheet.ties === "1", `${w}the detail names the person and the count, and the ties`, JSON.stringify(sheet));
      chk(sheet.lines.length === 2 && /^87\.30? wpm to 74\.10? wpm$/.test(sheet.lines[0][0]) && /^December \d{1,2}$/.test(sheet.lines[0][1]) && /^80(\.00)? wpm to 91\.50? wpm$/.test(sheet.lines[1][0]) && /^December \d{1,2}$/.test(sheet.lines[1][1]) && sheet.lines.every((l) => l[2]),
        `${w}each line has the two speeds, yours first, and the date under them, on every row, linked or not`, JSON.stringify(sheet.lines));
      chk(sheet.shape.every((x) => x.oneLine && x.centered), `${w}the speeds are one line, and the chevron is centered on its row`, JSON.stringify(sheet.shape));
      chk(!sheet.clipped.length && !sheet.tiny && sheet.closeH >= 44, `${w}the detail is not cut off, and its Close is 44 px tall`, JSON.stringify([sheet.clipped, sheet.tiny, sheet.closeH]));
      const l0 = sheet.links[0];
      chk(!!l0 && l0.href === "/practice/?duel=DuelCCCC3333" && l0.whole && l0.h >= 44 && l0.chev && /^Watch the duel of December \d{1,2}: 87\.30? wpm to 74\.10? wpm$/.test(l0.name),
        `${w}a result that names its duel is a link row to it, the whole row, 44 px, with a chevron, named "Watch the duel of December 9" (release 583)`, JSON.stringify(l0));
      chk(sheet.links.length === 2 && sheet.links[1] === null, `${w}a result from before names no duel and is a plain row`, JSON.stringify(sheet.links));
      chk(!v.errors.length, `${w}no page errors`, v.errors.join(" | "));
      await v.ctx.close();
    }

    /* Empty parts are left out; Open duels stays. */
    {
      const v = await visit({ data: { waiting: [], mine: [], rows: [] } });
      const c = await look(v.page);
      chk(c.parts.join("|") === "Open duels" && c.boxes.every((b) => !b), "with nothing waiting, no duels of yours and no record, only Open duels is there", JSON.stringify([c.parts, c.boxes]));
      const some = await visit({ data: { waiting: [], mine: [FULL.mine[0]], rows: [] } });
      const d = await look(some.page);
      chk(d.parts.join("|") === "Your duels|Open duels", "a part with rows is there, and the others are not", d.parts.join("|"));
      await v.ctx.close();
      await some.ctx.close();
    }

    /* Signed out: today's list, and Sign in; nothing of the signed-in parts is asked. */
    {
      const v = await visit({ signed: false });
      const c = await look(v.page);
      chk(c.title.startsWith("Duels") && c.signin && c.parts.join("|") === "Open duels" && c.boxes.every((b) => !b) && c.openRows === 1, "signed out: titled Duels, the list, and Sign in", JSON.stringify([c.title, c.signin, c.parts]));
      chk(!v.asked.some((a) => /\/duels\/(waiting|record)/.test(a)), "and the service is not asked for what waits or the record", v.asked.join(", "));
      await v.ctx.close();
    }
  }

  /* ---- R. Duel on a quote with a board of its own (release 476; D9) ---- */
  console.log("\n## R. A browser: Duel on a quote's results card");
  {
    const ME = "SwiftWren204", FRIEND = "CedarHeron219", NEW = "QUOT-2345";
    const quote = (await import(join(ROOT, "src/assets/js/engine/ranked-quotes.js"))).default.medium[0];
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", permissions: ["clipboard-read", "clipboard-write"] });
    const page = await ctx.newPage();
    const asked = [];
    const errors = [];
    let openBody = null, friendBody = null, navigated = 0;
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("framenavigated", (f) => { if (f === page.mainFrame()) navigated++; });
    await page.route((u) => API && u.href.startsWith(API), async (route) => {
      const req = route.request();
      const u = new URL(req.url());
      asked.push(`${req.method()} ${u.pathname}`);
      const send = (status, body) => route.fulfill({ status, contentType: "application/json", headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true" }, body: JSON.stringify(body) });
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE" } });
      if (u.pathname === "/auth/me") return send(200, { user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
      if (u.pathname === "/friends") return send(200, { following: [{ handle: FRIEND, mutual: true, public: false, pic: null }], followers: [] });
      /* The service knows the quote's board. */
      if (req.method() === "GET" && u.pathname === `/lb/${quote.id}`) return send(200, { board: quote.id, entries: [] });
      const ends = new Date(Date.now() + 7 * 864e5).toISOString();
      if (req.method() === "POST" && u.pathname === "/duels/open") { openBody = JSON.parse(req.postData() || "{}"); return send(200, { code: NEW, board: quote.id, seed: 0, endsAt: ends, made: true }); }
      if (req.method() === "POST" && u.pathname === "/duels") { friendBody = JSON.parse(req.postData() || "{}"); return send(200, { id: "FriendDuel43", board: quote.id, seed: 0, endsAt: ends, handicap: false, made: true }); }
      return send(404, { error: "not_found", message: "Not here." });
    });
    await page.addInitScript((me) => { try { localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })); } catch {} }, ME);
    const surface = () => page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("").trim());
    await page.goto(`${BASE}/practice/?mode=quote&qid=${encodeURIComponent(quote.id)}`, { waitUntil: "load" });
    await page.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
    const typed = await surface();
    chk(typed === quote.text, "the quote's own text is what is typed", typed.slice(0, 60));
    await page.click(".tt-stage").catch(() => {});
    /* Gaps spread as a hand's do (the Worker refuses a narrow band). */
    for (const ch of typed) await page.keyboard.type(ch, { delay: 70 + Math.floor(Math.random() * 180) });
    await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
    await page.waitForSelector("#tt-results #tt-duel", { timeout: 15000 }).catch(() => {});
    const btn = await page.evaluate(() => {
      const b = document.querySelector("#tt-results #tt-duel");
      return b ? { label: b.getAttribute("aria-label"), inRow: !!b.closest(".results__actions"), inMore: !!document.querySelector("#tt-card-menu #tt-duel"), icon: !!b.querySelector("svg") } : null;
    });
    chk(!!btn && btn.label === "Duel" && btn.inRow && !btn.inMore && btn.icon, "the card of a quote with a board has Duel, with the swords, in the quiet row", JSON.stringify(btn));
    await page.click("#tt-duel");
    await page.waitForSelector("#duel-sheet[open]", { timeout: 10000 });
    await page.waitForSelector(`#duel-sheet [data-handle="${FRIEND}"]`, { timeout: 10000 });
    const sheet = await page.evaluate(() => {
      const d = document.getElementById("duel-sheet");
      return { test: d.querySelector("#duel-sheet-test").textContent, rows: [...d.querySelectorAll(".glist__row")].map((r) => r.textContent.trim().replace(/\s+/g, " ")), over: d.scrollWidth > d.clientWidth + 1 };
    });
    chk(/^This run: (this quote|a quote by .+), \d+(\.\d+)? wpm$/.test(sheet.test) && !/\bwords\b/.test(sheet.test), "the sheet names the quote and the speed, and says no number of words", sheet.test);
    chk(sheet.rows[0] === "Anyone with the link" && sheet.rows.includes("All friends") && !sheet.rows.some((r) => /best of three|handicap|words/i.test(r)) && !sheet.over, "it offers the link and the friends, no length, no best of three, nothing cut off at 390 px", JSON.stringify(sheet));
    const nav0 = navigated;
    await page.click("#duel-anyone");
    await page.waitForFunction(() => !!document.getElementById("tt-open-share") && !document.getElementById("duel-sheet"), null, { timeout: 15000 });
    chk(!!openBody && openBody.board === quote.id && typeof openBody.log === "string" && openBody.log.length > 10 && openBody.words === undefined && openBody.list === undefined, "Anyone with the link posts the quote's board and the log, and no words", JSON.stringify(openBody).slice(0, 120));
    chk(navigated === nav0 && new URL(page.url()).pathname === "/practice/", "no second run: the page does not navigate", page.url());
    await page.click("#tt-duel");
    await page.waitForSelector("#duel-sheet[open]", { timeout: 10000 });
    await page.waitForSelector(`#duel-sheet [data-handle="${FRIEND}"]`, { timeout: 10000 });
    await page.click(`#duel-sheet [data-handle="${FRIEND}"]`);
    await page.waitForSelector("#tt-duel-asked", { timeout: 15000 });
    chk(!!friendBody && friendBody.to === FRIEND && friendBody.board === quote.id && friendBody.log === openBody.log && friendBody.words === undefined, "a friend's row posts the same with the codename", JSON.stringify(friendBody).slice(0, 120));
    chk(!errors.length, "no page errors", errors.join(" | "));
    await ctx.close();
  }
  /* ---- S. A standing duel (release 477; D10), the service answered here ---- */
  console.log("\n## S. A browser: a standing duel");
  {
    const ME = "SwiftWren204", SC = "STND-2345", MINE_CODE = "STND-3456";
    const shell = readFileSync(join(SITE, "d", "index.html"), "utf8");
    const visit = async ({ path, duel, mineList = null }) => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      if (path !== "/d/") await page.route(`${BASE}${path}`, (route) => route.fulfill({ status: 200, contentType: "text/html", body: shell }));
      await page.route((u) => API && u.href.startsWith(API), async (route) => {
        const req = route.request();
        const u = new URL(req.url());
        const send = (st, body) => route.fulfill({ status: st, contentType: "application/json", headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true" }, body: JSON.stringify(body) });
        if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS" } });
        if (u.pathname === "/auth/me") return send(200, { user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
        if (duel && req.method() === "GET" && u.pathname === `/duels/open/${SC}`) return send(200, duel);
        if (mineList && req.method() === "GET" && u.pathname === "/duels/open") return send(200, mineList);
        /* Signed in, an unknown route is not found: a 401 would sign the page out. */
        return send(404, { error: "not_found", message: "Not here." });
      });
      await page.addInitScript((me) => { try { localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })); } catch {} }, ME);
      await page.goto(`${BASE}${path}`, { waitUntil: "load" });
      await page.waitForFunction(() => { const t = document.getElementById("od-title"); const l = document.getElementById("od-list"); return (!!t && t.textContent.trim() !== "" && !document.getElementById("od-card").hidden) || (!!l && !l.hasAttribute("aria-busy")); }, null, { timeout: 15000 }).catch(() => {});
      await new Promise((r) => setTimeout(r, 400));
      return { page, ctx, errors };
    };
    /* The maker's page of a standing duel: no closing day, no list switch, the link to share. */
    {
      const duel = { id: SC, code: SC, board: "words-25", seed: 0, ended: false, standing: true, mine: true, made: true, maker: { handle: ME, pic: null, wpm: 112, acc: 100 }, me: null, open: false, runs: [], takers: 0, passedOn: 0, listed: true, listing: true };
      const v = await visit({ path: `/d/${SC}`, duel });
      const t = await v.page.evaluate(() => ({ title: document.getElementById("od-title").textContent.trim(), lede: document.getElementById("od-lede").textContent.trim(),
        listBox: !document.getElementById("od-listed-box").hidden, share: !document.getElementById("od-share").hidden, text: document.getElementById("od-card").innerText }));
      chk(/^Your standing duel: 112(\.0+)? wpm$/.test(t.title), "the maker's page of a standing duel is titled Your standing duel", t.title);
      chk(!/until|closes|closed|ends|\bDecember\b|9999|\b7 days\b/i.test(t.lede + " " + t.text), "and prints no closing day", t.text.slice(0, 200));
      chk(!t.listBox && t.share, "it has no list switch, and its link and QR code are there");
      chk(!v.errors.length, "no page errors", v.errors.join(" | "));
      await v.ctx.close();
    }
    /* Duels: your standing duels under Your duels, with the fraction, or none taken. */
    {
      const list = { duels: [], mine: [], standing: [
        { code: SC, words: 25, wpm: 112, takers: 14, beaten: 2 },
        { code: MINE_CODE, words: 10, wpm: 98.5, takers: 0, beaten: 0 },
      ] };
      const v = await visit({ path: "/d/", mineList: list });
      const rows = await v.page.evaluate(() => ({ boxShown: !document.getElementById("od-mine-box").hidden,
        rows: [...document.querySelectorAll("#od-mine > li")].map((li) => ({ text: li.textContent.replace(/\s+/g, " ").trim(), href: (li.querySelector("a.od-row-link") || {}).getAttribute ? li.querySelector("a.od-row-link").getAttribute("href") : "", copy: !li.querySelector("button") })),
        wide: document.documentElement.scrollWidth - innerWidth }));
      chk(rows.boxShown && rows.rows.length === 2, "Your duels holds the standing duels", JSON.stringify(rows));
      chk(rows.rows[0] && /^Beat 112(\.0+)? wpm on 25 words\s*Beaten 2\/14/.test(rows.rows[0].text) && rows.rows[0].href === `/d/${SC}` && rows.rows[0].copy, "a row reads Beat 112 wpm on 25 words, Beaten 2/14, and opens its page, where its link and Copy link are (release 566)", rows.rows[0] && rows.rows[0].text);
      chk(rows.rows[1] && /Beat 98\.50? wpm on 10 words\s*No one has taken it yet\./.test(rows.rows[1].text) && !/\d\/\d/.test(rows.rows[1].text), "one nobody has taken says so, without a fraction", rows.rows[1] && rows.rows[1].text);
      chk(rows.wide <= 0, "nothing runs off the side at 390 px");
      chk(!v.errors.length, "no page errors", v.errors.join(" | "));
      await v.ctx.close();
    }
  }

  await browser.close();
} else if (BASE) {
  console.log("\n(accounts off: the browser checks F need a build with accounts on)");
} else {
  console.log("\n(no BASE_URL: the browser checks F are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
