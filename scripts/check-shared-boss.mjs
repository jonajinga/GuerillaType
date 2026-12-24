#!/usr/bin/env node
/* check-shared-boss: release 69, a shared boss (plans/social.md, section
   6, 69; plans/boards.md, "Release 69, a shared boss";
   social/shared-boss.js, pages/boss-page.js, pages/groups-page.js, the
   Worker's src/social/shared-boss.ts). The account service's side (who
   may start and see it, the damage, the win, the weekly reset and every
   deletion) is tested in workers/api/test/shared-boss.test.ts.

   The rule the plan names: damage is computed from counted runs only,
   and the boss resets weekly.

   Node, always:
     A. The rules: Boss Battle's five bosses, the same names and icons as
        the game (69.4 A); 2,000 health per member (69.1 A); one point
        for each correct character, at most 500 a run (69.2 A); the week
        Monday to Sunday (UTC), a new boss from this one.
     B. The words: the health, the days left, a boss to come, a boss
        beaten, the Groups row; an older service is "not ready".
     C. The account service: damage comes only from runs the Worker
        replayed (a ranked run with a ticket, a duel, a group race),
        after each is accepted, never from a quote's own board, and from
        nothing a browser says; the view names no member and sends
        nobody anything; the routes, the sweep, and the deletions on
        leave, remove, block and close; migration 0041.
     D. The site's source: the page exists with accounts only, is
        reached from a group's Boss row on Groups and from no menu, its
        numbers are the rules', and the guide, the privacy page and What's
        new say what is pinned here (a sentence a gate pins changes with
        the gate).
   Browser (BASE_URL; the service is answered by the gate itself, in
   whichever build was made, read from the page's gt-api tag):
     E. Accounts off: no /camp-boss/ and no /groups/.
     F. Accounts on: signed out, the one Sign in row and nothing asked;
        a member's view, as drawn; the maker's Start a boss and what it
        sends; a boss to come; a boss beaten; an older service; no group
        named; and Groups' Boss row, or none from an older service.

   Usage: node scripts/check-shared-boss.mjs
          BASE_URL=http://localhost:8765 node scripts/check-shared-boss.mjs
   (with accounts on, use localhost, not 127.0.0.1, so the stand-in
   session sticks). */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BOSS_LIST, HEALTH_PER_MEMBER, RUN_CAP, MIN_MEMBERS, bossById, isBossId, healthOf, damageOf, weekOf, firstWeek, weekEnd,
  mondayText, perMemberText, healthText, healthShort, leftShare, daysText, stateText, winsText, rowText,
} from "../src/assets/js/social/shared-boss.js";
import { BOSSES } from "../src/assets/js/games/boss-rules.js";
import { duelRecording, recordsAfterRefusal } from "./lib/duel-recording.mjs";
import { competePart } from "./lib/guide-compete.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const squash = (s) => s.replace(/\s+/g, " ");

/* The sentences the guide and the privacy page hold, accounts on. */
const GUIDE = [
  "Each camp on You → Together → Camps has a Boss row.",
  "The person who made the camp picks one of Boss Battle's five bosses, and it comes at once, then every week, Monday to Sunday (UTC), until they stop it.",
  "Its health is 2,000 for each member, so a small camp can win.",
  "Each character you type correctly in a counted run does one point of damage, up to 500 a run, so one long run cannot carry the week.",
  "A counted run is one the site replays to check: a ranked run (not one sent to a quote's own board), a duel or a camp race.",
  "Each member sees the camp's total and their own part, never anyone else's.",
  "If the boss falls by Sunday, the camp keeps a mark, under Bosses beaten. If not, nothing is lost, and it comes back at full health on Monday.",
];
const PRIVACY = [
  "**A shared boss.** When the person who made a camp starts a boss, the account service keeps which of Boss Battle's bosses it is and the week it first came.",
  "For each member it keeps one number a week: the damage done by their ranked runs, duels and camp race runs, which the server counts by replaying the keystrokes it already checks.",
  "Nothing else about those runs is kept for it, and nothing is sent for it.",
  "Only the camp sees the boss, and each member sees the camp's total and their own part, never anyone else's.",
  "The weeks the boss fell are kept as the camp's mark.",
  "Your damage to a camp's boss is deleted within an hour of the end of its week, or as soon as you leave the camp; stopping the boss deletes the week's damage, and the camp's mark stays until the camp is closed.",
];

console.log("## A. The rules");
{
  chk(BOSS_LIST.length === BOSSES.length && BOSS_LIST.every((b, i) => b.name === BOSSES[i].name && b.icon === BOSSES[i].icon),
    "the list is Boss Battle's five, with the game's names and icons, in its order (69.4 A)", JSON.stringify(BOSS_LIST.map((b) => b.name)));
  chk(new Set(BOSS_LIST.map((b) => b.id)).size === BOSS_LIST.length && BOSS_LIST.every((b) => /^[a-z][a-z-]{1,23}$/.test(b.id)), "each has an id of its own");
  chk(isBossId("typo") && !isBossId("dragon") && !isBossId(null) && bossById("deadline").name === "The Deadline", "only the list's ids are bosses");
  chk(HEALTH_PER_MEMBER === 2000 && healthOf(1) === 2000 && healthOf(5) === 10000 && healthOf(0) === 0, "2,000 health for each member, so a small camp can win (69.1 A)");
  chk(RUN_CAP === 500 && damageOf(120) === 120 && damageOf(499.7) === 499 && damageOf(501) === 500 && damageOf(90000) === 500 && damageOf(0) === 0 && damageOf(-5) === 0 && damageOf(NaN) === 0,
    "one point for each correct character, at most 500 a run (69.2 A)");
  chk(MIN_MEMBERS === 2, "a boss needs two people, as a race does");
  const wed = Date.parse("2026-11-18T12:00:00Z"), mon = Date.parse("2026-11-23T00:30:00Z"), sun = Date.parse("2026-11-22T23:59:00Z");
  chk(weekOf(wed) === "2026-11-16" && weekOf(sun) === "2026-11-16" && weekOf(mon) === "2026-11-23", "a week runs Monday to Sunday (UTC), as the camps' weeks");
  chk(firstWeek(wed) === "2026-11-16" && firstWeek(sun) === "2026-11-16" && firstWeek(mon) === "2026-11-23" && firstWeek(wed, true) === "2026-11-23", "a new boss comes at once, or on Monday in a week one was beaten");
  chk(weekEnd("2026-11-16") === "2026-11-23T00:00:00.000Z", "and its week ends at the next Monday's first moment");
}

console.log("\n## B. The words");
{
  chk(mondayText("2026-11-23") === "Monday, November 23, 2026", "a Monday reads as a date in full", mondayText("2026-11-23"));
  chk(perMemberText() === "2,000 per member", "the health per member, as drawn");
  const live = { id: "slow-key", active: true, from: "2026-11-16", endsAt: "2026-11-23T00:00:00.000Z", health: 6000, damage: 3800, mine: 640, won: false };
  chk(healthText(live) === "Health left: 2,200 of 6,000. The camp has done 3,800 damage this week.", "the health left and the camp's total, as drawn", healthText(live));
  chk(healthShort(live) === "Health 2,200/6,000" && healthShort({ ...live, won: true }) === "Health 0/6,000" && healthShort(null) === "", "and short, as drawn: no second sentence about damage", healthShort(live));
  chk(Math.abs(leftShare(live) - 2200 / 6000) < 1e-9 && leftShare({ ...live, won: true }) === 0, "the bar is the share left");
  const at = (d) => Date.parse("2026-11-23T00:00:00Z") - d;
  chk(daysText(live.endsAt, at(3 * 86400000 + 1000)) === "Falls by Sunday, or it stays. 3 days left." && daysText(live.endsAt, at(86400000 + 5)) === "Falls by Sunday, or it stays. 1 day left."
    && daysText(live.endsAt, at(3600000)) === "Falls by Sunday, or it stays. Less than a day left.", "the days left", daysText(live.endsAt, at(3 * 86400000 + 1000)));
  chk(stateText({ ...live, active: false, from: "2026-11-23" }) === "The Slow Key comes on Monday, November 23, 2026.", "a boss to come says when", stateText({ ...live, active: false, from: "2026-11-23" }));
  chk(stateText({ ...live, won: true }) === "The camp beat The Slow Key this week. It comes back at full health on Monday.", "a boss beaten says so");
  chk(winsText(0) === "" && winsText(3) === "3", "Bosses beaten shows only from the first");
  chk(rowText({ id: "typo", active: true, won: false }) === "The Typo" && rowText({ id: "typo", active: true, won: true }) === "Beaten this week" && rowText({ id: "typo", active: false, won: false }) === "From Monday" && rowText(null) === "" && rowText({ id: "nope", active: true }) === "",
    "the Camps row says how the boss stands");
  const api = read("src/assets/js/net/groups-api.js");
  chk(/if \(notReady\(err\)\) return "Shared bosses are not ready yet\. Try again later\.";/.test(api), "an older service: not ready, said plainly");
}

console.log("\n## C. The account service");
{
  const svc = read("workers/api/src/social/shared-boss.ts");
  const lb = read("workers/api/src/lb/routes.ts");
  const sub = lb.slice(lb.indexOf("export async function submit"), lb.indexOf("async function rankOf"));
const applyFn = lb.slice(lb.indexOf("export async function applyRun"), lb.indexOf("async function rankOf"));
  const subOnly = sub.slice(0, sub.indexOf("export interface AcceptedRun"));
  const afterRefusals = (s) => { const at = s.indexOf("await applyRun(env, user.id, run,"); return at > s.indexOf('return refuse("too_quick"') && at > s.indexOf('return refuse("copied"') && at > s.indexOf('return refuse("mismatch"') && /if \(v\.flags\.length\) return refuse/.test(s) && /correct: v\.correctChars/.test(s); };
  chk(afterRefusals(subOnly) && applyFn.includes("await recordBossDamage(env, userId, r.correct, now);") && !/quoteRun/.test(applyFn),
    "a ranked run does damage only once every refusal is past, from the Worker's own replay; since release 246 a quote's own board takes a ticket and counts once, so its run does damage too");
  const duels = read("workers/api/src/social/duels.ts");
  /* Since release 419 a duel's run, sent or just typed, is recorded in
     one place, recordRun, from the replay (scripts/lib/duel-recording.mjs). */
  const dRec = duelRecording(duels);
  chk(recordsAfterRefusal(dRec, "await recordBossDamage(env, userId, correctChars);"), "a duel's run does damage once it is accepted", dRec.problems.join("; "));
  const races = read("workers/api/src/social/group-races.ts");
  const raceRun = races.slice(races.indexOf("export async function run"));
  chk(raceRun.indexOf("await recordBossDamage(env, user.id, correctChars);") > raceRun.indexOf('throw new HttpError(409, "typed"'), "a camp race's run does damage once it is accepted");
  chk(/correctChars: v\.correctChars[,}\s]/.test(read("workers/api/src/social/replay.ts")), "the correct characters are the replay's, not the browser's");
  const callers = ["lb/routes.ts", "social/duels.ts", "social/group-races.ts"];
  const others = ["social/groups.ts", "social/routes.ts", "social/inbox.ts", "totals/routes.ts", "sync/routes.ts", "index.ts"].filter((f) => /recordBossDamage\(/.test(read(`workers/api/src/${f}`)));
  chk(callers.every((f) => /recordBossDamage\(/.test(read(`workers/api/src/${f}`))) && !others.length, "and nothing else does damage", others.join(" "));
  chk(/const dmg = damageOf\(correct\);/.test(svc) && /b\.from_week <= \?/.test(svc) && /NOT EXISTS \(SELECT 1 FROM group_boss_wins w WHERE w\.group_id = b\.group_id AND w\.week = \?\)/.test(svc),
    "damage is capped, goes only to a boss out this week and still standing");
  chk(/WHERE p\.group_id = \? AND p\.week = \?/.test(svc) && /const week = weekOf\(nowMs\);/.test(svc), "the total is this week's alone: the boss resets weekly");
  chk(/DELETE FROM group_boss_parts WHERE week < \?/.test(svc) && /await sweepBosses\(env, runsAt\);/.test(read("workers/api/src/sweep.ts")), "the hourly sweep deletes a week's parts once it is over");
  chk(!/handle/.test(svc.slice(svc.indexOf("export async function bossView"), svc.indexOf("/* A group the viewer is in"))), "the view names no member, so there is no ranking (69.3 A)");
  chk(!/putNotice|putAsk|INSERT INTO notices|spendSend/.test(svc), "the boss sends nobody anything");
  const idx = read("workers/api/src/index.ts");
  chk(/groupBoss && m === "GET"\) return sharedBoss\.get/.test(idx) && /groupBoss && m === "POST"\) return sharedBoss\.start/.test(idx) && /groupBoss && m === "DELETE"\) return sharedBoss\.stop/.test(idx)
    && idx.indexOf('match(pathname, "/groups/:id/boss")') < idx.indexOf('match(pathname, "/groups/:id")'), "GET, POST and DELETE /groups/:id/boss are routed");
  chk(/if \(g\.owner_id !== user\.id\) throw notOwner\(\);[\s\S]*?isBossId\(body\.boss\)/.test(svc.slice(svc.indexOf("export async function start"))), "only the maker starts one, from the list");
  const groups = read("workers/api/src/social/groups.ts");
  chk(/\.\.\.dropGroupBoss\(env, id\)/.test(groups) && (groups.match(/dropBossParts\(env, id, (user\.id|target)\)/g) || []).length === 2, "closing deletes it all; leaving and removal delete the member's part");
  chk(/DELETE FROM group_boss_parts WHERE user_id = \? AND group_id IN \(SELECT id FROM friend_groups WHERE owner_id = \?\)/.test(read("workers/api/src/social/routes.ts")), "a block deletes the part with the place");
  const mig = "workers/api/migrations/0041_shared_boss.sql";
  chk(existsSync(join(ROOT, mig)) && ["group_bosses", "group_boss_parts", "group_boss_wins"].every((t) => new RegExp(`CREATE TABLE ${t} \\(`).test(read(mig)))
    && (read(mig).match(/ON DELETE CASCADE/g) || []).length === 4, "migration 0041 makes the three tables, each gone with its camp or account");
}

console.log("\n## D. The site's source");
{
  const page = read("src/groups-boss.njk");
  chk(/permalink: \(data\) => \(data\.site && data\.site\.accounts && data\.site\.accounts\.enabled \? "\/camp-boss\/" : false\)/.test(page), "the page is built only with accounts");
  chk(/you\.title\("Boss", "Camps", "\/camps\/", "boss-help"/.test(page), "it goes back to Camps");
  chk(page.includes(`"2,000 for each member, so a small camp can win."`) && HEALTH_PER_MEMBER === 2000 && page.includes("up to 500 a run") && RUN_CAP === 500, "its help says the rules' numbers");
  chk(/id="boss-type"[^>]* href="\/ranked\/"[^>]*>Type to hurt the boss</.test(page), "Type to hurt the boss opens the ranked runs");
  chk(!/\/camp-boss\//.test(read("src/_data/navigation.js")), "no menu row: what a camp does stays on its own rows inside Camps (release 76, M.4)");
  const gp = read("src/assets/js/pages/groups-page.js");
  chk(/if \("boss" in g\)/.test(gp) && /a\.href = `\/camp-boss\/\?group=\$\{encodeURIComponent\(g\.id\)\}`;/.test(gp), "each camp on Camps has a Boss row to its boss, when the service sends one");
  chk(/"groups-boss": \(\) => import\("\.\/pages\/you-boot\.js" \+ _v\)/.test(read("src/assets/js/main.js")) && /data-you-page="groups-boss"/.test(read("src/assets/js/pages/you-boot.js")), "the page is wired");
  chk(/slug: "groups-boss", url: "\/camp-boss\/", builds: ON/.test(read("scripts/lib/calm/pages.mjs")), "the calm gate measures it");
  const icons = read("src/assets/js/util/icons.js");
  chk(BOSS_LIST.every((b) => new RegExp(`(^|\\s)"${b.icon}": "M`, "mi").test(icons)), "each boss's picture is an icon the site has");
  const guide = squash(competePart("a-shared-boss"));
  const missingG = GUIDE.filter((s) => !guide.includes(s));
  chk(!missingG.length, "the guide says how it works", missingG.join(" | "));
  const priv = squash(read("src/privacy.md"));
  const missingP = PRIVACY.filter((s) => !priv.includes(s));
  chk(!missingP.length, "the privacy page says what is kept, who sees it, and for how long", missingP.join(" | "));
  const on = priv.indexOf('<h2 id="site-totals">'), end = priv.indexOf("{% endif %}## Cookies");
  const at = priv.indexOf("**A shared boss.**"), long = priv.indexOf("Your damage to a camp's boss");
  chk(on > 0 && at > on && at < end && long > on && long < end, "and only in the build with accounts");
  const entry = read("src/changelog/release-69.md");
  chk(/^accounts: true$/m.test(entry) && /^order: 84$/m.test(entry) && /^release: 69$/m.test(entry), "69's entry on What's new is about accounts, order 84");
  chk(/"shared-boss"/.test(read("scripts/release-check.mjs").split("const BOTH_BUILDS")[1].split(";")[0]), "release-check runs this gate in both builds");
}

/* ================================================================ browser */
if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const probe = await browser.newPage();
  await probe.goto(`${B}/`, { waitUntil: "load" });
  const API = await probe.evaluate(() => { const m = document.querySelector('meta[name="gt-api"]'); return m ? m.getAttribute("content").replace(/\/$/, "") : null; });
  await probe.close();
  console.log(`\n  (a build with accounts ${API ? "on" : "off"})`);

  if (!API) {
    console.log("\n## E. Accounts off");
    const p = await browser.newPage();
    for (const path of ["/camp-boss/", "/camps/"]) {
      const res = await p.goto(`${B}${path}`, { waitUntil: "load" });
      chk(!res || res.status() === 404, `there is no ${path}`, res && res.status());
    }
    await p.close();
  } else {
    console.log("\n## F. Accounts on, against a stand-in service");
    const origin = new URL(B).origin;
    const cors = { "access-control-allow-origin": origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
    const ME = { id: "u-1", handle: "QuietOtter101" };
    const session = () => JSON.stringify({ user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });
    const GROUP = { id: "g1", name: "Amber Harbor", mine: false, size: 3 };
    const thisWeek = weekOf(), nextWeek = weekOf(Date.now() + 7 * 86400000);
    const VIEW = (o = {}) => ({ group: GROUP, perMember: HEALTH_PER_MEMBER, runCap: RUN_CAP, minMembers: MIN_MEMBERS, firstWeek: firstWeek(), wins: 0, boss: null, ...o });
    const LIVE = { id: "slow-key", from: thisWeek, active: true, week: thisWeek, endsAt: weekEnd(thisWeek), health: 6000, damage: 3800, mine: 640, won: false };

    /* A page with the service answered here. `boss` answers GET
       /groups/g1/boss (a view, 404 for an older service); `groups`
       answers GET /groups. */
    async function open(url, { signedIn = true, boss = VIEW(), groups = null, onPost = null } = {}) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
      const p = await ctx.newPage();
      p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
      const asked = [], posted = [];
      await p.route(`${API}/**`, async (r) => {
        const req = r.request();
        if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const u = new URL(req.url());
        const send = (status, body) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
        if (u.pathname === "/auth/me") return signedIn ? send(200, { user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString() }) : send(401, { error: "unauthenticated" });
        if (u.pathname === "/groups/g1/boss") {
          asked.push(req.method());
          if (boss === 404) return send(404, { error: "not_found", message: "No such endpoint." });
          if (req.method() === "POST") { posted.push(JSON.parse(req.postData() || "{}")); return send(200, onPost ? onPost(posted.at(-1)) : boss); }
          if (req.method() === "DELETE") return send(200, VIEW({ group: { ...GROUP, mine: true } }));
          return send(200, boss);
        }
        if (/\/boss$/.test(u.pathname)) { asked.push(req.method()); return send(404, { error: "not_found", message: "That camp is gone." }); }
        if (u.pathname === "/groups" && groups) return send(200, groups);
        if (u.pathname === "/groups/time") return send(200, { ok: true, kept: true });
        if (u.pathname === "/friends") return send(200, { following: [], followers: [] });
        return send(404, { error: "not_found", message: "No such endpoint." });
      });
      if (signedIn) {
        await p.goto(`${B}/privacy/`, { waitUntil: "load" });
        await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
      }
      await p.goto(`${B}${url}`, { waitUntil: "load" });
      if (signedIn && url.startsWith("/camp-boss/")) {
        /* Read, and shown: the account's part appears a frame or two after. */
        await p.waitForFunction(() => { const e = document.getElementById("account-signed-in"); return e.getAttribute("aria-busy") === "false" && e.offsetParent !== null; }, null, { timeout: 10000 }).catch(() => {});
      }
      return { ctx, p, asked, posted };
    }
    const state = (p) => p.evaluate(() => {
      const vis = (e) => !!e && !e.hidden && e.offsetParent !== null;
      const t = (id) => ((document.getElementById(id) || {}).textContent || "").trim();
      const shown = (id) => vis(document.getElementById(id));
      return {
        back: (document.querySelector(".page-title__back span") || {}).textContent,
        status: shown("boss-status") ? t("boss-status") : "",
        now: shown("boss-now"), name: t("boss-name"), face: !!document.querySelector("#boss-face svg.icon"), faceIcon: (document.querySelector("#boss-face svg") || { getAttribute: () => "" }).getAttribute("class"),
        health: (() => { const e = document.getElementById("boss-health"), a = e && e.querySelector(':scope > [aria-hidden="true"]'), w = e && e.querySelector(":scope > .visually-hidden"); return a && w ? a.textContent.trim() + " | " + w.textContent.trim() : t("boss-health"); })(), when: t("boss-when"),
        type: shown("boss-type") ? document.getElementById("boss-type").getAttribute("href") : null,
        mine: shown("boss-mine-row") ? t("boss-mine") : null,
        wins: shown("boss-wins-row") ? t("boss-wins") : null,
        start: shown("boss-start"), options: [...document.querySelectorAll("#boss-pick option")].map((o) => o.textContent),
        per: t("boss-per"), starts: t("boss-starts"),
        stop: shown("boss-stop-group"), groups: shown("boss-groups"),
        signedOut: shown("account-signed-out"),
        text: (document.querySelector("main") || document.body).textContent.replace(/\s+/g, " "),
      };
    });

    {
      const { ctx, p, asked } = await open("/camp-boss/?group=g1", { signedIn: false });
      await p.waitForTimeout(600);
      const s = await state(p);
      chk(s.signedOut && !s.now && !s.start, "signed out: the one Sign in row", JSON.stringify(s).slice(0, 300));
      chk(asked.length === 0, "and nothing is asked about a boss", asked.join(" "));
      await ctx.close();
    }
    {
      const { ctx, p } = await open("/camp-boss/?group=g1", { boss: VIEW({ boss: LIVE }) });
      const s = await state(p);
      chk(s.back === "Amber Harbor", "the back link carries the camp's name, as drawn", s.back);
      chk(s.now && s.face && /icon--turtle/.test(s.faceIcon) && s.name === "The Slow Key", "the boss's picture and name, from Boss Battle", JSON.stringify([s.faceIcon, s.name]));
      chk(s.health === "Health 2,200/6,000 | Health left: 2,200 of 6,000. The camp has done 3,800 damage this week." && /^Falls by Sunday, or it stays\. /.test(s.when), "the health left, the camp's total and the days left", `${s.health} | ${s.when}`);
      chk(s.type === "/ranked/" && s.mine === "640", "Type to hurt the boss, and your own part this week", JSON.stringify([s.type, s.mine]));
      chk(!s.text.includes(ME.handle) && !s.stop && !s.start && s.wins === null, "no handle, no ranking, nothing to stop or start for a member", JSON.stringify(s).slice(0, 300));
      await ctx.close();
    }
    {
      const scheduled = { ...LIVE, id: "deadline", active: false, from: nextWeek, week: nextWeek, endsAt: weekEnd(nextWeek), damage: 0, mine: 0 };
      const { ctx, p, posted } = await open("/camp-boss/?group=g1", { boss: VIEW({ group: { ...GROUP, mine: true } }), onPost: (b) => VIEW({ group: { ...GROUP, mine: true }, boss: { ...scheduled, id: b.boss } }) });
      let s = await state(p);
      chk(s.start && JSON.stringify(s.options) === JSON.stringify(BOSS_LIST.map((b) => b.name)), "the maker, with no boss: Start a boss, from Boss Battle's five (69.4 A)", JSON.stringify(s.options));
      chk(s.per === "2,000 per member" && s.starts === "Today", "the health per member, and that it starts today", `${s.per} | ${s.starts}`);
      await p.selectOption("#boss-pick", "deadline");
      await p.click("#boss-go");
      await p.waitForFunction(() => !document.getElementById("boss-now").hidden, null, { timeout: 8000 }).catch(() => {});
      s = await state(p);
      chk(JSON.stringify(posted) === '[{"boss":"deadline"}]', "Start the boss sends the boss's id, and nothing else", JSON.stringify(posted));
      chk(s.name === "The Deadline" && s.when === `The Deadline comes on ${mondayText(nextWeek)}.` && s.type === null && s.mine === null && s.stop && s.status === "The boss is set.",
        "then the boss to come, with when, and Stop the boss", JSON.stringify(s).slice(0, 400));
      await ctx.close();
    }
    {
      const { ctx, p } = await open("/camp-boss/?group=g1", { boss: VIEW({ wins: 2, boss: { ...LIVE, damage: 6000, won: true } }) });
      const s = await state(p);
      chk(s.when === "The camp beat The Slow Key this week. It comes back at full health on Monday." && s.type === null && s.wins === "2", "a boss beaten: said so, no button, and the mark (69.5 A)", JSON.stringify(s).slice(0, 300));
      await ctx.close();
    }
    {
      const { ctx, p } = await open("/camp-boss/?group=g1", { boss: VIEW() });
      const s = await state(p);
      chk(s.status === "No boss yet. The person who made the camp starts one." && !s.start && !s.now, "a member, with no boss: who starts one", s.status);
      await ctx.close();
    }
    {
      const { ctx, p } = await open("/camp-boss/?group=g1", { boss: 404 });
      const s = await state(p);
      chk(s.status === "Shared bosses are not ready yet. Try again later." && !s.now && !s.start && !s.groups && !s.stop, "an older service: not ready, and nothing else shows", JSON.stringify(s).slice(0, 300));
      await ctx.close();
    }
    {
      const { ctx, p, asked } = await open("/camp-boss/");
      const s = await state(p);
      chk(s.status === "Open a camp's boss from Camps." && s.groups && asked.length === 0, "no camp named: the row to Camps, and nothing asked", JSON.stringify([s.status, asked]));
      await ctx.close();
    }
    {
      const { ctx, p } = await open("/camp-boss/?group=gone");
      const s = await state(p);
      chk(s.status === "That camp is gone." && s.groups, "a camp that is gone says so, with the row to Camps", s.status);
      await ctx.close();
    }
    {
      const member = (handle, me = false) => ({ handle, pic: null, secs: 600, me });
      const groups = { week: thisWeek, invites: [], groups: [
        { id: "g1", name: "Amber Harbor", mine: false, members: [member(ME.handle, true), member("BraveFinch220")], boss: { id: "slow-key", active: true, won: false }, bossWins: 2 },
        { id: "g2", name: "Cedar Lantern", mine: true, members: [member(ME.handle, true)], invited: [], boss: null, bossWins: 0 },
        { id: "g3", name: "Quiet Meadow", mine: false, members: [member(ME.handle, true)] },
      ] };
      const { ctx, p } = await open("/camps/", { groups });
      await p.waitForFunction(() => document.getElementById("groups-list").getAttribute("aria-busy") === "false", null, { timeout: 10000 }).catch(() => {});
      const rows = await p.evaluate(() => [...document.querySelectorAll("#groups-list section")].map((s) => ({
        name: s.querySelector(".glist__title").textContent,
        boss: (() => { const a = s.querySelector('a[data-group-action="boss"]'); return a ? { href: a.getAttribute("href"), value: (a.querySelector(".glist__value") || {}).textContent || "" } : null; })(),
        beaten: [...s.querySelectorAll(".glist__row")].filter((r) => /^Bosses beaten/.test(r.textContent)).map((r) => r.querySelector(".glist__value").textContent),
      })));
      chk(rows[0] && rows[0].boss && rows[0].boss.href === "/camp-boss/?group=g1" && rows[0].boss.value === "The Slow Key" && JSON.stringify(rows[0].beaten) === '["2"]',
        "Camps: a Boss row to the camp's boss, with its name, and Bosses beaten (69.5 A)", JSON.stringify(rows[0]));
      chk(rows[1] && rows[1].boss && rows[1].boss.value === "Start one" && !rows[1].beaten.length, "the maker of a camp with no boss: Start one", JSON.stringify(rows[1]));
      chk(rows[2] && rows[2].boss === null, "an older service, which sends no boss: no Boss row", JSON.stringify(rows[2]));
      await ctx.close();
    }
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks E and F are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
