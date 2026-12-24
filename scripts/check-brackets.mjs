#!/usr/bin/env node
/* check-brackets: release 68, Brackets and relays (plans/social.md,
   section 6, 68; plans/boards.md, "Release 68, brackets and relays";
   social/bracket.js, social/relay.js, pages/bracket-page.js,
   pages/relay-page.js, the rows in pages/groups-page.js, the kinds in
   pages/duel-run.js and pages/inbox-page.js, and the Worker's
   src/social/bracket.ts, relay.ts and group-games.ts). The account
   service's own behavior (who may start one, seeding, rounds, the
   time, leaving, the handicap, the parts, the sweep) is tested in
   workers/api/test/brackets.test.ts.

   The gate of the plan: the bracket advances only on finished duels,
   and relay times are the sum of replayed parts.

   Node, always:
     A. The rules: a bracket's rounds and first round (no slot is two
        byes); a duel between two who are there waits until both have
        typed it, or until the round's time is up (68.2 A); the faster
        goes through, or with the handicap the larger share (68.4); one
        who left puts the other through. A relay's parts are even and
        make up the whole text; its time is the sum of the parts typed;
        the next member is the next one still in (68.5 A). The words.
     B. The account service: every match is decided only by settleMatch,
        and a round opens only once every match of the last is decided;
        a relay's part is replayed against its own slice and its time is
        the replay's, never the browser's; seeding and order are drawn
        at random (68.1 A, 68.3 A); the handicap is off unless asked
        for; members only; the routes, the inbox kinds, leaving and
        closing a group, block, the sweep and migration 0040.
     C. The site's source: no menu row (Compete's panel is full), both
        pages built only with accounts, Groups' rows drawn only when the
        service says, the practice page's two addresses, the not-ready
        sentences, and the guide's and the privacy page's sentences, as
        pinned here (a sentence a gate pins changes with the gate). 68's
        entry on What's new is about accounts, order 83.
   The build (when _site is there), in whichever mode it was made:
     D. Accounts off: no page, and no word of a bracket or a relay in
        the guide, on the privacy page or on What's new. Accounts on:
        both pages, the guide's paragraph and its links, the privacy
        paragraph.
   Browser (BASE_URL, accounts on; the service is answered by the gate
   itself, with page.route):
     E. Signed out: the Sign in row, and nothing asked. Signed in: the
        bracket's rounds, Type your duel to the practice page, the round
        line, Leave the bracket; the maker's Handicap switch and Start a
        bracket, which sends the switch; the relay's parts, Type part N
        and the total; Groups' Bracket and Relay rows; the inbox's two
        notices with Type it. A service from before release 68: not
        ready, nothing else, and Groups has no rows.

   Usage: node scripts/check-brackets.mjs
          BASE_URL=http://localhost:8765 node scripts/check-brackets.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  MIN_PLAYERS, ROUND_DAYS, decideTyped, endedLine, firstRound, matchRow, nameOf, nextRound, roundLine, endsText, treeOf, roundName, roundsFor, settleMatch, shuffled,
} from "../src/assets/js/social/bracket.js";
import { MIN_MEMBERS, RELAY_BOARD, TURN_HOURS, nextAfter, partRow, partsOf, timeText, totalMs } from "../src/assets/js/social/relay.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { competePart } from "./lib/guide-compete.mjs";
import { readUntil, settled } from "./lib/settled.mjs";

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

/* The sentences the guide and the privacy page hold. */
const GUIDE = [
  "Each camp on Camps has a Bracket row and a Relay row.",
  "In a bracket, the person who made the camp starts an elimination bracket of duels, and everyone in the camp is drawn into it at random.",
  "Each duel is 25 common words, typed once by each of the two, and a round lasts three days: if only one of the two has typed by then, that one goes through, and if neither has, the site picks one.",
  "The handicap, which scores each player against their own average, is off unless the person who made the camp turns it on.",
  "In a relay, the site picks 100 common words and splits them into one part for each member, in an order it draws at random.",
  "The relay's time is the sum of the parts, each measured by replaying the keystrokes.",
  "Anyone can leave either at any time: in a bracket, their opponent goes through, and in a relay, the next member takes their part.",
];
const PRIVACY = [
  "On a camp's Bracket and Relay pages, the person who made the camp can start an elimination bracket of duels, or a relay in which each member types one part of a text.",
  "The keystrokes themselves are not kept.",
  "Only the two in a duel see its speeds, once both have typed it; the rest of the camp sees who went through, and the camp sees each part of a relay with its time.",
  "When you leave a camp, your speeds in its brackets are deleted, and a part you typed in its relay keeps its time with no name to it.",
  "A bracket or a relay, with everything kept for it, is kept until its camp is closed.",
];
const BRACKET_NOTE = "The bracket moves on only when a duel is finished. If you leave, your opponent goes through.";
const RELAY_LEDE = "Each member types one part of the same text. The times add up.";
const RELAY_NOTE = "Times come from replayed runs. If a member leaves, the next member takes the part.";

console.log("\n## A. The rules");
{
  chk(MIN_PLAYERS === 2 && MIN_MEMBERS === 2 && ROUND_DAYS === 3 && TURN_HOURS === 24 && RELAY_BOARD === "words-100",
    "two people for either, three days a round (68.2 A), a day a turn, 100 common words for a relay");
  chk([2, 3, 4, 5, 8].map(roundsFor).join() === "1,2,2,3,3", "2 players play one round, 3 or 4 two, 5 to 8 three");
  /* Every size of camp, played to the end. `outcome(r)` says who goes
     through a match of two: 0, 1, or 2 for nobody. */
  const playOut = (n, outcome) => {
    const ids = Array.from({ length: n }, (_, i) => `p${i}`);
    let pairs = firstRound(ids), rounds = 1, last = new Set(), bad = "";
    for (;;) {
      const byes = pairs.filter(([a, b]) => !a !== !b);
      const inIt = pairs.flat().filter(Boolean);
      if (rounds === 1 && inIt.length !== n) bad ||= "not everyone is in the first round";
      if (new Set(inIt).size !== inIt.length) bad ||= "someone is in twice";
      if (byes.length > 1) bad ||= `two byes in round ${rounds}`;
      if (byes.length && last.has(byes[0][0] || byes[0][1]) && inIt.length > 1) bad ||= `a second bye running in round ${rounds}`;
      if (rounds === roundsFor(n)) break;
      last = new Set(byes.map(([a, b]) => a || b));
      const winners = pairs.map(([a, b]) => (a && b ? [a, b, null][outcome()] : a || b));
      pairs = nextRound(winners, pairs.map(([a, b]) => !a !== !b));
      rounds++;
    }
    if (pairs.length !== 1) bad ||= "the final is not one match";
    return bad && `${n} people: ${bad}`;
  };
  let seed = 7;
  const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const faults = new Set();
  for (let n = 2; n <= 50; n++) {
    faults.add(playOut(n, () => 0));
    faults.add(playOut(n, () => 1));
    for (let k = 0; k < 400; k++) faults.add(playOut(n, () => (rand() < 0.5 ? 0 : 1)));
    for (let k = 0; k < 400; k++) faults.add(playOut(n, () => Math.floor(rand() * 3)));
  }
  faults.delete("");
  chk(!faults.size, "2 to 50 people: one bye a round at most, never two running while there is another, in roundsFor(n) rounds", [...faults].slice(0, 4).join("; "));
  chk(JSON.stringify(firstRound(["a", "b", "c", "d", "e"])) === '[["a","d"],["b","e"],["c",null]]', "five people make two matches and one bye");
  chk(JSON.stringify(nextRound(["a", "b", "c"], [false, false, true])) === '[["b","c"],["a",null]]', "the odd one out is not the one who just had a bye");
  chk(JSON.stringify(nextRound(["a", null, "c", "d"])) === '[["a","c"],["d",null]]' && JSON.stringify(nextRound([null, null])) === "[[null,null]]", "those who went through meet in order, and an empty round still has its slot");
  const s = shuffled(["a", "b", "c", "d"], () => 0.3);
  chk(s.length === 4 && [...s].sort().join() === "a,b,c,d", "seeding is a shuffle of everyone (68.1 A)");
  const there = (typed, wpm = 50, acc = 97, share = null) => ({ there: true, typed, wpm, acc, share });
  chk(settleMatch({ a: there(false), b: there(false), timeUp: false }) === null, "a duel nobody has typed waits (the plan's gate)");
  chk(settleMatch({ a: there(true), b: there(false), timeUp: false }) === null, "a duel one of two has typed waits too");
  chk(JSON.stringify(settleMatch({ a: there(true, 40), b: there(true, 60), timeUp: false })) === '{"winner":"b","how":"played"}', "both typed: the faster goes through");
  chk(decideTyped({ wpm: 50, acc: 99 }, { wpm: 50, acc: 95 }, false) === "a" && decideTyped({ wpm: 50, acc: 95 }, { wpm: 50, acc: 95 }, false, () => 0.9) === "b",
    "the same speed: the more accurate, then a random pick");
  chk(decideTyped({ wpm: 40, acc: 90, share: 30 }, { wpm: 90, acc: 99, share: 5 }, true) === "a" && decideTyped({ wpm: 40, acc: 99, share: 10 }, { wpm: 90, acc: 95, share: 10.4 }, true) === "a",
    "with the handicap, the larger share over one's own average, and within half a point the more accurate (68.4)");
  chk(JSON.stringify(settleMatch({ a: there(true), b: there(false), timeUp: true })) === '{"winner":"a","how":"time"}', "time up: the one who typed goes through (68.2 A)");
  chk(settleMatch({ a: there(false), b: there(false), timeUp: true }, () => 0.7).how === "random", "time up and neither typed: one at random, so the bracket always ends");
  chk(JSON.stringify(settleMatch({ a: { there: false, typed: true }, b: there(false), timeUp: false })) === '{"winner":"b","how":"left"}', "one who left puts the other through, at once");
  chk(JSON.stringify(settleMatch({ a: there(false), b: null, timeUp: false })) === '{"winner":"a","how":"bye"}', "a bye goes through");

  const text = Array.from({ length: 100 }, (_, i) => `w${i}`).join(" ");
  const parts = partsOf(text, 3);
  chk(parts.length === 3 && parts.join(" ") === text && parts.map((p) => p.split(" ").length).join() === "33,33,34", "a relay's parts are even, and make up the whole text");
  chk(partsOf(text, 8).length === 8 && partsOf(text, 8).join(" ") === text, "one part for each of 8 members");
  chk(totalMs([{ ms: 1000 }, { ms: 2500 }, { ms: null }]) === 3500, "the relay's time is the sum of the parts typed (the plan's gate)");
  const ms = [{ pos: 0, in: true, id: "a" }, { pos: 1, in: false, id: "b" }, { pos: 2, in: true, id: "c" }];
  chk(nextAfter(ms, 0).id === "c" && nextAfter(ms, 2).id === "a" && nextAfter([{ pos: 0, in: false }], 0) === null, "the next member is the next one still in, coming round to the start (68.5 A)");

  chk(roundName(3, 3) === "Final" && roundName(1, 3) === "Round 1", "rounds read Round 1, Final");
  chk(/^Round 1 of 3\. Ends [A-Z][a-z]+day, [A-Z][a-z]+ \d{1,2}, at \d{1,2}:\d{2} [AP]M\.$/.test(roundLine(1, 3, "2026-11-19T15:40:00Z")), "the round line, in words for a screen reader", roundLine(1, 3, "2026-11-19T15:40:00Z"));
  chk(/^Round 1\/3\. Ends [A-Z][a-z]+day, [A-Z][a-z]+ \d{1,2}, at \d{1,2}:\d{2} [AP]M\.$/.test(roundLine(1, 3, "2026-11-19T15:40:00Z", true)) && /^The final, round 3\/3\./.test(roundLine(3, 3, "2026-11-19T15:40:00Z", true)), "and short, as drawn", roundLine(1, 3, "2026-11-19T15:40:00Z", true));
  const me = { handle: "QuietOtter", me: true, hidden: false }, them = { handle: "SteadyHeron208", me: false, hidden: false };
  chk(/^Ends [A-Z][a-z]+day, \d{1,2}:\d{2} [AP]M$/.test(endsText("2026-11-19T15:40:00Z")) && endsText("x") === "", "the line under the title says when it ends, and the drawing says the round", endsText("2026-11-19T15:40:00Z"));
  /* The tree, for every camp from two to eight, at every point: each name
     once, one trophy, and no two people in one place. */
  const odd = [];
  for (let n = 2; n <= 8; n++) for (let open = 1, rounds = roundsFor(n); open <= rounds + 1; open++) {
    const P = Array.from({ length: n }, (_, i) => ({ handle: `P${i}`, me: i === 0, hidden: false })), list = [];
    let pairs = firstRound(P.map((_, i) => i));
    for (let r = 1; r <= Math.min(open, rounds); r++) {
      const done = r < open;
      list.push({ round: r, matches: pairs.map(([x, y]) => ({ a: x == null ? null : P[x], b: y == null ? null : P[y], winner: done || y == null ? "a" : null })) });
      if (done && r < rounds) pairs = nextRound(pairs.map(([x]) => x), pairs.map(([, y]) => y == null));
    }
    const t = treeOf({ rounds, list }), ends = t.nodes.filter((x) => x.end), mine = t.lines.filter((l) => l.kind === "mine").length;
    const whole = t.names.length === n && ends.length === 1 && (open > rounds) === !!ends[0].p && t.nodes.every((x) => x.y >= 0 && x.y <= t.rows - 1) && new Set(t.nodes.map((x) => `${x.x}:${x.y}`)).size === t.nodes.length;
    /* You win every duel here: your line runs one step for each round begun, and one more for each won. */
    if (!whole || mine < open - 1) odd.push(`${n} people, round ${open}: ${JSON.stringify(t.nodes.map((x) => [x.x, x.y, x.p && x.p.handle]))}`);
  }
  chk(!odd.length, "the tree: each name once, one trophy, and nobody in another's place, for two to eight people at every round", odd.join(" | "));
  chk(JSON.stringify(matchRow({ a: them, b: me, typed: { a: true, b: false } })) === '["You against SteadyHeron208","Your turn"]', "your duel: You against them, Your turn");
  chk(JSON.stringify(matchRow({ a: them, b: { handle: "CalmElk7", me: false }, winner: "a", how: "played" })) === '["SteadyHeron208 against CalmElk7","SteadyHeron208 won"]', "a finished duel: who won");
  chk(matchRow({ a: them, b: me, winner: "b", how: "left" })[1] === "You go through" && matchRow({ a: them, b: null, winner: "a", how: "bye" })[1] === "A bye", "who went through without a duel, and a bye");
  chk(nameOf({ handle: null, me: false, hidden: true }) === "Another member" && nameOf({ handle: null, me: false, hidden: false }) === "A member who left", "someone blocked is another member; someone gone is a member who left");
  chk(endedLine(me) === "The bracket has ended. You won it." && endedLine(null) === "The bracket has ended, and nobody won it.", "the line under a finished bracket");
  chk(timeText(41234) === "41.2 s" && timeText(125300) === "2 min 5.3 s", "a time reads 41.2 s, or 2 min 5.3 s");
  chk(JSON.stringify(partRow({ idx: 1, typed: false, turn: true }, "You")) === '["Part 2, you","Your turn"]' && partRow({ idx: 0, typed: true, ms: 41234 }, "SteadyHeron208")[1] === "41.2 s",
    "a part's row, as drawn: Part 2, you, Your turn; a typed part, its time");
}

console.log("\n## B. The account service");
{
  const br = read("workers/api/src/social/bracket.ts");
  const rl = read("workers/api/src/social/relay.ts");
  const gg = read("workers/api/src/social/group-games.ts");
  const settle = br.slice(br.indexOf("export async function settle"), br.indexOf("/* The bracket as `viewer` may see it"));
  chk(/const s = settleMatch\(/.test(settle) && (settle.match(/UPDATE bracket_matches SET winner/g) || []).length === 1, "every duel is decided only by settleMatch, the rules the site shows");
  chk(/if \(waiting\) break;/.test(settle) && /if \(!done\.length \|\| done\.some\(\(m\) => !m\.winner\)\) break;/.test(settle) && settle.indexOf("nextRound(winners") > settle.indexOf("done.some"),
    "a round opens only once every duel of the last is decided (the plan's gate)");
  chk(/WHERE id = \? AND round = \?/.test(settle) && /INSERT OR IGNORE INTO bracket_matches/.test(br), "two requests that race open a round once");
  chk(/firstRound\(shuffled\(members, rand\)\)/.test(br) && /shuffled\(members, rand\)/.test(rl), "seeding and the relay's order are drawn at random (68.1 A, 68.3 A)");
  chk(/body\.handicap === true \? 1 : 0/.test(br), "the handicap is off unless the maker asks for it (68.4 A)");
  const run = rl.slice(rl.indexOf("export async function run"), rl.indexOf("/* POST /relays/:id/leave"));
  chk(/const \{ ms \} = checkedRun\(r\.board, r\.seed, body\.log, gone, partTexts\(r\)\[cur\.idx\], env\)/.test(run) && !/body\.ms|body\.time|claimed/.test(run),
    "a relay's part is replayed against its own slice, and its time is the replay's, never the browser's");
  chk(/totalMs: totalMs\(parts\.filter\(\(p\) => p\.at\)\)/.test(rl), "the relay's time is the sum of the parts typed (the plan's gate)");
  chk(/if \(!cur \|\| cur\.user_id !== user\.id\) throw new HttpError\(409, "not_turn"/.test(run), "only the member whose turn it is types the part open now");
  chk(/const \{ wpm, acc, correctChars \} = checkedRun\(m\.board, m\.seed, body\.log, gone, undefined, env\)/.test(br), "a bracket's duel is replayed as a duel is");
  chk(/target \?\? rankedText\(board, seed\)/.test(read("workers/api/src/social/replay.ts")), "the replay takes a part of the text when given one");
  chk(/export async function memberGroup[\s\S]*?throw groupGone\(\)/.test(gg) && (br.match(/memberGroup\(/g) || []).length >= 3 && (rl.match(/memberGroup\(/g) || []).length >= 3, "members only");
  chk(/if \(g\.owner_id !== user\.id\) throw notMaker\(\)/.test(br) && /if \(g\.owner_id !== user\.id\) throw notMaker\(\)/.test(rl), "only the group's maker starts one");
  const idx = read("workers/api/src/index.ts");
  const routes = ["/groups/:id/bracket", "/brackets/:id/leave", "/bracket-matches/:id", "/bracket-matches/:id/run", "/groups/:id/relay", "/relays/:id", "/relays/:id/run", "/relays/:id/leave"];
  chk(routes.every((r) => idx.includes(`match(pathname, "${r}")`)) && idx.indexOf('"/groups/:id/bracket"') < idx.indexOf('match(pathname, "/groups/:id")'), "the routes are there", routes.filter((r) => !idx.includes(`match(pathname, "${r}")`)).join(" "));
  const inbox = read("workers/api/src/social/inbox.ts");
  const kinds = JSON.parse((inbox.match(/export const KINDS = (\[[^\]]*\]) as const/) || [, "[]"])[1]);
  chk(kinds.includes("bracket") && kinds.includes("relay") && /n\.kind = 'bracket' AND EXISTS/.test(inbox) && /n\.kind = 'relay' AND EXISTS/.test(inbox), "the inbox has a bracket's and a relay's notice, while it stands");
  const groups = read("workers/api/src/social/groups.ts");
  chk((groups.match(/\.\.\.leaveStatements\(env, /g) || []).length === 2 && /\.\.\.closeStatements\(env, id\)/.test(groups) && /bracket: await bracketStatus\(/.test(groups) && /relay: await relayStatus\(/.test(groups),
    "leaving a group or being removed takes one out; closing it deletes both; GET /groups says where each stands");
  chk((read("workers/api/src/social/routes.ts").match(/\.\.\.leaveStatements\(env, /g) || []).length === 2, "a block takes each out of the other's groups' brackets and relays");
  chk(!/sweepGames\(env, noticeCutoff/.test(read("workers/api/src/sweep.ts")), "either is kept until its camp is closed: the hourly sweep no longer deletes it (December 16, 2026)");
  const mig = existsSync(join(ROOT, "workers/api/migrations/0040_brackets_relays.sql")) ? read("workers/api/migrations/0040_brackets_relays.sql") : "";
  chk(["brackets", "bracket_players", "bracket_matches", "relays", "relay_members", "relay_parts"].every((t) => mig.includes(`CREATE TABLE ${t} (`)) && !/DROP|ALTER/.test(mig),
    "migration 0040 makes the six tables, and changes nothing else");
}

console.log("\n## C. The site's source");
{
  const nav = read("src/_data/navigation.js");
  chk(!/\/bracket\/|\/relay\//.test(nav), "no menu row: what a group does stays on its own rows inside Groups (release 76, M.4), and each group on Groups links both pages");
  for (const [file, url, slug] of [["src/bracket.njk", "/bracket/", "bracket"], ["src/relay.njk", "/relay/", "relay"]]) {
    const page = read(file);
    chk(page.includes(`data.site && data.site.accounts && data.site.accounts.enabled ? "${url}" : false`) && page.includes(`data-you-page="${slug}"`) && /you\.signedOut\(/.test(page),
      `${url} is built only with accounts, and signed out it says it needs one`);
  }
  chk(squash(read("src/bracket.njk")).includes(BRACKET_NOTE), "the bracket page says, as drawn, that it moves on only when a duel is finished");
  chk(squash(read("src/relay.njk")).includes(RELAY_LEDE) && squash(read("src/relay.njk")).includes(RELAY_NOTE), "the relay page says, as drawn, that the times add up and come from replayed runs");
  chk(read("src/assets/css/partials/components/grouped-list.css").includes("#bracket-list .glist__value,#relay-list .glist__value{min-width:min-content;overflow-wrap:normal}"),
    "a bracket's and a relay's values break between words only");
  const gp = read("src/assets/js/pages/groups-page.js");
  chk(/if \(typeof g\[kind\] !== "string"\) continue;/.test(gp) && /\["Bracket", "bracket", "\/bracket\/"\], \["Relay", "relay", "\/relay\/"\]/.test(gp), "Groups draws a Bracket and a Relay row only when the service says");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/createBracketRun\(\{ id: bracketParam/.test(boot) && /createRelayRun\(\{ id: relayParam/.test(boot), "the practice page types a bracket's duel and a relay's part");
  const dr = read("src/assets/js/pages/duel-run.js");
  chk(/textOf: \(d\) => partsOf\(rankedText\(d\.board, d\.seed\), d\.parts\)\[d\.part\]/.test(dr), "a relay's part is typed on its own slice, the one the service replays");
  const api = read("src/assets/js/net/groups-api.js");
  chk(api.includes('"Brackets are not ready yet. Try again later."') && api.includes('"Relays are not ready yet. Try again later."'), "an older service: not ready, said plainly");
  const ib = read("src/assets/js/pages/inbox-page.js");
  chk(/case "bracket":/.test(ib) && /case "relay":/.test(ib) && /\/practice\/\?bracket=/.test(ib) && /\/practice\/\?relay=/.test(ib), "the inbox says each notice, with Type it when it is your turn");
  const guide = squash(competePart("camp-races-brackets-and-relays").replace(/\[(bracket|relay)\]\(\/(bracket|relay)\/\)/g, "$1"));
  const missingG = GUIDE.filter((s) => !guide.includes(s));
  chk(!missingG.length, "the guide says how a bracket and a relay work", missingG.join(" | "));
  const priv = squash(read("src/privacy.md"));
  const missingP = PRIVACY.filter((s) => !priv.includes(s));
  chk(!missingP.length, "the privacy page says what is kept, who sees it, and for how long", missingP.join(" | "));
  const on = priv.indexOf('<h2 id="site-totals">'), end = priv.indexOf("{% endif %}## Cookies");
  const where = priv.indexOf("**Brackets and relays.**");
  chk(on > 0 && where > on && where < end, "and only in the build with accounts");
  const entry = read("src/changelog/release-68.md");
  chk(/^accounts: true$/m.test(entry) && /^order: 83$/m.test(entry), "68's entry on What's new is about accounts, order 83");
  chk(/"brackets"/.test(read("scripts/release-check.mjs").match(/const BOTH_BUILDS = \[[\s\S]*?\];/)[0]), "release-check runs this gate in both builds");
}

/* ================================================================ build */
const built = existsSync(join(SITE, "index.html"));
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
let API = null;
if (!built) {
  console.log("\n(no _site: the build checks D and the browser checks E are skipped)");
} else {
  const site = (p) => readFileSync(join(SITE, p), "utf8");
  API = apiOf(site("index.html"));
  console.log(`\n## D. The build, with accounts ${API ? "on" : "off"}`);
  const text = (html) => squash(html.replace(/<[^>]+>/g, " ")
    .replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/[‘’]/g, "'")).replace(/ ([.,;:])/g, "$1");
  const guide = text(site(GUIDE_ALL_FILE));
  const priv = text(site("privacy/index.html"));
  const changes = existsSync(join(SITE, "changelog", "index.html")) ? text(site("changelog/index.html")) : "";
  const pages = [join(SITE, "bracket", "index.html"), join(SITE, "relay", "index.html")];
  if (!API) {
    chk(pages.every((p) => !existsSync(p)), "no Bracket page and no Relay page");
    chk(!/href="?\/(bracket|relay)\//.test(site(GUIDE_ALL_FILE)), "no link to either");
    /* "Brackets" is also a cursor's shape and a kind of punctuation. */
    chk(!/\brelay|Brackets and relays|bracket of duels|Bracket row/i.test(guide + priv + changes), "the guide, the privacy page and What's new say nothing of a bracket or a relay");
  } else {
    chk(pages.every((p) => existsSync(p)), "both pages are built");
    const b = existsSync(pages[0]) ? site("bracket/index.html") : "", r = existsSync(pages[1]) ? site("relay/index.html") : "";
    chk(text(b).includes(BRACKET_NOTE) && text(r).includes(RELAY_LEDE), "each with its sentence, as drawn");
    for (const [name, html] of [["bracket", b], ["relay", r]]) {
      const ids = [...html.matchAll(/\sid="?([\w-]+)"?/g)].map((m) => m[1]);
      chk(ids.length === new Set(ids).size, `no id twice on the ${name} page`, ids.filter((x, i) => ids.indexOf(x) !== i).slice(0, 5).join(" "));
    }
    chk(GUIDE.every((s) => guide.includes(s)) && /href="?\/bracket\/"?/.test(site(GUIDE_ALL_FILE)) && /href="?\/relay\/"?/.test(site(GUIDE_ALL_FILE)), "the guide's paragraph is there, with its links");
    chk(PRIVACY.every((s) => priv.includes(s)), "and the privacy paragraph", PRIVACY.filter((s) => !priv.includes(s)).join(" | "));
    chk(/Brackets and relays/.test(changes), "68's entry is on What's new");
  }
}

/* ================================================================ browser */
if (B && built && API) {
  console.log("\n## E. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const OLD = { status: 404, body: { error: "not_found", message: "No such endpoint." } };
  const G = "group0001";
  const ME = { handle: "QuietOtter", me: true, hidden: false };
  const P = (handle) => ({ handle, me: false, hidden: false });
  const ends = new Date(Date.now() + 2 * 864e5).toISOString();
  const BRACKET = (over = {}) => ({
    group: { id: G, name: "Calm Elk", mine: false },
    bracket: {
      id: "bracket001", group: { id: G, name: "Calm Elk", mine: false }, handicap: false,
      round: 1, rounds: 2, endsAt: ends, startedAt: new Date().toISOString(), ended: false, endedAt: null, winner: null, playing: true, left: false,
      list: [{ round: 1, matches: [
        { id: "match0001", a: P("SteadyHeron208"), b: P("BrightFinch12"), typed: { a: true, b: true }, winner: "a", how: "played", open: false },
        { id: "match0002", a: P("LoudCrane55"), b: ME, typed: { a: true, b: false }, winner: null, how: null, open: true },
      ] }],
      ...over,
    },
  });
  const RELAY = (over = {}) => ({
    group: { id: G, name: "Calm Elk", mine: false },
    relay: {
      id: "relay0001", group: { id: G, name: "Calm Elk", mine: false }, board: "words-100", seed: 7, parts: 3,
      startedAt: new Date().toISOString(), ended: false, finished: false, endedAt: null, turnEndsAt: ends, open: true, part: 1, totalMs: 41234, playing: true,
      list: [
        { idx: 0, holder: P("SteadyHeron208"), typed: true, ms: 41234, turn: false },
        { idx: 1, holder: ME, typed: false, ms: null, turn: true },
        { idx: 2, holder: P("LoudCrane55"), typed: false, ms: null, turn: false },
      ],
      ...over,
    },
  });
  const session = () => JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });

  async function open(answer, { signedIn = false, url = `/bracket/?g=${G}` } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const asked = [];
    await p.route(`${API}/**`, async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      const send = (out) => r.fulfill({ status: out.status || 200, contentType: "application/json", headers: cors, body: JSON.stringify(out.body) });
      if (u.pathname === "/auth/me") {
        return signedIn
          ? send({ body: { user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() } })
          : send({ status: 401, body: { error: "unauthenticated" } });
      }
      if (/^\/(groups|brackets|bracket-matches|relays|inbox|friends)(\/|$)/.test(u.pathname)) {
        const body = req.postData() ? JSON.parse(req.postData()) : null;
        asked.push(`${req.method()} ${u.pathname}${body ? " " + JSON.stringify(body) : ""}`);
        const out = answer(req.method(), u.pathname, body);
        if (out) return send(out);
      }
      return send(OLD);
    });
    if (signedIn) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
    }
    await p.goto(`${B}${url}`, { waitUntil: "load" });
    /* Drawn: signed out, the way to sign in; signed in, the service's
       answers are all in. Then the page at rest. */
    await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await settled(p);
    return { ctx, p, asked };
  }
  const vis = (p, sel) => p.isVisible(sel).catch(() => false);
  const txt = async (p, sel) => ((await p.textContent(sel).catch(() => "")) || "").replace(/\s+/g, " ").trim();
  const rows = (p, sel) => p.$$eval(`${sel} li`, (ls) => ls.map((l) => [...l.querySelectorAll(".glist__label, .glist__value")].map((s) => s.textContent.trim()).join(" = ")));

  {
    const { ctx, p, asked } = await open(() => ({ body: BRACKET() }));
    chk(await vis(p, "#account-signed-out") && !(await vis(p, "#account-signed-in")), "signed out: the Sign in row, and nothing of the bracket");
    chk(!asked.some((a) => /bracket|groups/.test(a)), "and nothing asked of the service", asked.join(" | "));
    await ctx.close();
  }
  {
    const { ctx, p } = await open((m, path) => (path === `/groups/${G}/bracket` ? { body: BRACKET() } : null), { signedIn: true });
    chk((await txt(p, ".page-title__back span")) === "Calm Elk", "the way back takes the group's name, as drawn");
    chk(/^Ends [A-Z][a-z]+day, .*Round 1 of 2\. Ends /.test(await txt(p, "#bracket-when")) && (await p.evaluate(() => document.querySelector('#bracket-when > [aria-hidden="true"]').textContent.startsWith("Ends ") && document.querySelector("#bracket-when > .visually-hidden").textContent.startsWith("Round 1 of 2. Ends "))), "when the round ends, short on screen, and the round as well in words for a screen reader", await txt(p, "#bracket-when"));
    chk(JSON.stringify(await rows(p, "#bracket-list section:first-child")) === JSON.stringify(["SteadyHeron208 against BrightFinch12 = SteadyHeron208 won", "You against LoudCrane55 = Your turn"]),
      "the first round's duels: who won, and yours, Your turn", JSON.stringify(await rows(p, "#bracket-list section:first-child")));
    chk(JSON.stringify(await rows(p, "#bracket-list section:last-child")) === '["Final = To be decided"]', "the final, to be decided");
    chk(await vis(p, "#bracket-type") && (await p.getAttribute("#bracket-type", "href")) === "/practice/?bracket=match0002", "Type your duel opens it on the practice page");
    chk(await vis(p, "#bracket-leave") && !(await vis(p, "#bracket-start-group")), "Leave the bracket, and no Start for someone who did not make the group");
    await ctx.close();
  }
  {
    let state = { group: { id: G, name: "Calm Elk", mine: true }, bracket: null };
    const { ctx, p, asked } = await open((m, path, body) => {
      if (path !== `/groups/${G}/bracket`) return null;
      if (m === "POST") { state = BRACKET({ handicap: !!(body && body.handicap) }); state.group.mine = true; return { body: state }; }
      return { body: state };
    }, { signedIn: true });
    chk(await vis(p, "#bracket-start") && !(await p.isChecked("#bracket-handicap")), "the maker, with none under way: Start a bracket, the handicap off (68.4 A)");
    await p.click('label:has(#bracket-handicap)');
    await p.click("#bracket-start");
    await readUntil(() => txt(p, "#bracket-status"), (t) => /^The bracket is on\./.test(t));
    chk(asked.includes(`POST /groups/${G}/bracket {"handicap":true}`), "Start a bracket sends the switch", asked.join(" | "));
    chk(/^The bracket is on\. Round 1 of 2\./.test(await txt(p, "#bracket-status")) && !(await vis(p, "#bracket-start-group")), "and says it is on", await txt(p, "#bracket-status"));
    await ctx.close();
  }
  {
    const { ctx, p } = await open((m, path) => (path === `/groups/${G}/relay` ? { body: RELAY() } : null), { signedIn: true, url: `/relay/?g=${G}` });
    chk((await txt(p, "#relay-lede")) === RELAY_LEDE, "the relay page's line, as drawn");
    chk(JSON.stringify(await rows(p, "#relay-list")) === JSON.stringify(["Part 1, SteadyHeron208 = 41.2 s", "Part 2, you = Your turn", "Part 3, LoudCrane55 = Waiting"]),
      "each part in order: its time once typed, Your turn, Waiting", JSON.stringify(await rows(p, "#relay-list")));
    chk((await txt(p, "#relay-type")) === "Type part 2" && (await p.getAttribute("#relay-type", "href")) === "/practice/?relay=relay0001", "Type part 2 opens your part on the practice page");
    chk((await txt(p, "#relay-total-label")) === "Total so far" && (await txt(p, "#relay-total")) === "41.2 s", "the total so far, the sum of the parts typed");
    await ctx.close();
  }
  {
    const GROUPS = (extra) => ({ groups: [{ id: G, name: "Calm Elk", mine: false, ...extra, members: [{ handle: "QuietOtter", pic: null, secs: 60, me: true }] }], invites: [], week: "2026-11-16" });
    const answer = (extra) => (m, path) => {
      if (path === "/groups") return { body: GROUPS(extra) };
      if (path === "/groups/time") return { body: { ok: true, kept: true } };
      if (path === "/friends") return { body: { following: [], followers: [] } };
      return null;
    };
    {
      const { ctx, p } = await open(answer({ bracket: "turn", relay: "none" }), { signedIn: true, url: "/camps/" });
      await p.waitForSelector('#groups-list [data-group-action="bracket"]', { timeout: 5000 }).catch(() => {});
      const got = await p.$$eval('#groups-list [data-group-action="bracket"], #groups-list [data-group-action="relay"]', (as) => as.map((a) => [a.getAttribute("href"), a.querySelector(".glist__label").textContent, a.querySelector(".glist__value").textContent]));
      chk(JSON.stringify(got) === JSON.stringify([[`/bracket/?g=${G}`, "Bracket", "Your turn"], [`/relay/?g=${G}`, "Relay", "None yet"]]), "Groups: a Bracket and a Relay row, with where each stands", JSON.stringify(got));
      await ctx.close();
    }
    {
      const { ctx, p } = await open(answer({}), { signedIn: true, url: "/camps/" });
      await p.waitForSelector("#groups-list section", { timeout: 5000 }).catch(() => {});
      chk(!!(await p.$("#groups-list section")) && !(await p.$('#groups-list [data-group-action="bracket"], #groups-list [data-group-action="relay"]')), "a service from before release 68: Groups has no rows");
      await ctx.close();
    }
  }
  {
    const notices = [
      { id: "n1", kind: "bracket", from: "SteadyHeron208", pic: null, at: new Date().toISOString(), seen: false, data: { name: "Calm Elk" }, bracket: "bracket001", group: G, match: "match0002", endsAt: ends, ended: false, won: false },
      { id: "n2", kind: "relay", from: "SteadyHeron208", pic: null, at: new Date().toISOString(), seen: true, data: { name: "Calm Elk" }, relay: "relay0001", group: G, turn: false, turnEndsAt: ends, ended: false, finished: false, totalMs: 0 },
    ];
    const { ctx, p } = await open((m, path) => (path === "/inbox" ? { body: { notices, prefs: {}, unseen: 1 } } : path === "/inbox/count" ? { body: { unseen: 1, groups: 1 } } : null), { signedIn: true, url: "/you/inbox/" });
    await p.waitForSelector("#inbox-list li", { timeout: 5000 }).catch(() => {});
    const all = await txt(p, "#inbox-list");
    chk(all.includes("SteadyHeron208 started a bracket in Calm Elk.") && all.includes("SteadyHeron208 started a relay in Calm Elk.") && /A duel of yours is open until/.test(all), "the inbox says each notice", all.slice(0, 300));
    chk(!!(await p.$('#inbox-list a[href="/practice/?bracket=match0002"]')) && !!(await p.$(`#inbox-list a[href="/relay/?g=${G}"]`)), "Type it for the open duel, Open for the relay that is not your turn");
    await ctx.close();
  }
  for (const [url, line] of [[`/bracket/?g=${G}`, "Brackets are not ready yet. Try again later."], [`/relay/?g=${G}`, "Relays are not ready yet. Try again later."]]) {
    const { ctx, p } = await open(() => OLD, { signedIn: true, url });
    const id = url.startsWith("/bracket") ? "#bracket" : "#relay";
    chk((await txt(p, `${id}-status`)) === line, `a service from before release 68: ${url.split("?")[0]} is not ready, said plainly`);
    chk(!(await p.$(`${id}-list section`)) && !(await vis(p, `${id}-type-group`)), "and nothing else shows");
    await ctx.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (B && built && !API) {
  console.log("\n(accounts off: nothing to open in a browser; D holds that there is no page)");
} else if (built) {
  console.log("\n(BASE_URL not set: the browser checks E are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
