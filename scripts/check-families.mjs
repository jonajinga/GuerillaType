#!/usr/bin/env node
/* check-families: release 70, family groups (plans/social.md, section
   6, 70; plans/boards.md, "School features", 70.6 A and 70.7 A, with
   70.2 A to 70.5 A, and the board's two family screens; social/
   families.js, social/family-place.js, pages/families-page.js, pages/
   family-join-page.js, the Worker's src/social/families.ts). A family
   is made on a class's rules (release 75, check-classes), and this gate
   holds that it reuses a class's code for its work, its summary and its
   codes rather than copying it. The account service's own rules are
   tested in workers/api/test/families.test.ts.

   Node, always:
     A. The shared rules: the family's work, codes and summary are the
        class's own functions; a family's summary is minutes, speed,
        accuracy and done, and nothing more (70.2 A); the goal is a
        number of minutes from the list (70.5 A); the words of a
        member's row and of your own week.
     B. The account service: its routes; a family needs an account and
        the box (70.6 A); the code works once and ends in seven days
        (70.4 A); join takes an account when there is one and a key
        otherwise (70.6 A); it takes its work, keys, names and summaries
        from the class's module; nothing sends a notice; migration 0042
        only adds.
     C. The site: the three pages are built only with accounts; a row in
        Compete's Together group after Classes, and the family pages go
        back by the breadcrumb; the work sheet is one partial and
        one script, shared with a class; the card on Practice is the
        class's, for both; the notice comes before the code (70.3 A);
        the privacy page, the guide and 70's entry, as pinned here.
   The build (when _site is there):
     D. Accounts off: no family page and no word of a family on the
        privacy page or in the guide. Accounts on: the pages and the
        sentences.
   Browser (BASE_URL; the service is answered by the gate itself):
     E. Accounts on: Families signed out and signed in; Make a family,
        which needs the box; the maker's view, with the code, the goal,
        You and each member, setting the goal and the work; a child
        joining with no account, and a member with one; the card on
        Practice; leaving; Groups' Families row; an older service.
        Accounts off: no page, and a kept place loads nothing.

   Usage: node scripts/check-families.mjs
          BASE_URL=http://localhost:8885 node scripts/check-families.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "../src/assets/js/social/classes.js";
import * as F from "../src/assets/js/social/families.js";
import { buildSummary } from "../src/assets/js/stats/class-summary.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { competePart } from "./lib/guide-compete.mjs";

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
const unlink = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "");
const J = JSON.stringify;

const TOLD = "The person who made this family will see your minutes typed this week, your speed and accuracy, and whether you met the family's goal. Nothing you type. You can leave at any time.";
const PRIVACY = [
  "A family follows the rules of a class. Any account can make one after ticking that it is an adult in the household.",
  "A code works once and ends in seven days.",
  "Someone 13 or older joins with their account; a child joins with the code and no account, and the service keeps a hash of a key that child's browser keeps.",
  "Before anyone joins, the page tells them what the person who made the family sees.",
  "your minutes typed this week, your speed and accuracy over your last 30 runs, and whether you have done the work set.",
  "The service keeps only the last summary, and only the person who made the family sees it.",
  "Leave the family deletes your place and your summary at once",
  "It also keeps when each member joined and when that summary came, which no page shows.",
  "The name of a class or a family that was closed, or that you were taken out of, for each profile, until it has been shown to you.",
  "A family nobody has visited for a year is deleted within the hour.",
  "Making a progress link, or being in a class or a family, sends a few of your stats, with or without an account.",
  "Signed out, pressing Share, making a progress link and being in a class or a family are the only ways anything about your typing leaves this device",
];
const GUIDE = [
  "Families, from You → Together, works the same way for a household.",
  "Its code works once and ends in seven days, and New code makes another.",
  "Someone 13 or older types the code on Join a family signed in, with their account; a younger child types it with no account.",
  "On a computer where your account is signed in, find the family with its code, press Join without my account, and choose the child's profile or make a new one.",
  "Everyone is told before they join that the person who made the family sees their minutes typed this week, speed and accuracy, and whether they met the family's goal, a number of minutes a week each.",
  "Anyone can leave at any time, and their numbers are deleted at once.",
  "Someone whose family was closed, or who was taken out of it, is told the next time they open Practice or Join a family.",
];

/* ================================================================ A */
console.log("## A. The shared rules");
{
  chk(F.checkWork === C.checkWork && F.workDone === C.workDone && F.workHref === C.workHref && F.workText === C.workText && F.normalizeCode === C.normalizeCode && F.checkSummary === C.checkSummary,
    "a family's work, codes and summary are a class's own functions (70.6 A; the owner: the same work)");
  const p = {
    sessions: [{ at: "2026-10-01T10:00:00Z", mode: "time", duration: 30, wpm: 40, acc: 95, chars: 100 }],
    lessonBests: { 1: {} }, daily: {}, perCharDetail: {}, perKey: {},
  };
  const s = buildSummary(p, null, F.FAMILY_FIELDS);
  chk(s && J(Object.keys(s).sort()) === J(["acc", "done", "mins", "v", "wpm"]), "a family's summary is minutes, speed, accuracy and done, and no lessons or keys (70.2 A)", J(s));
  chk(F.checkFamilySummary({ v: 1, wpm: 30, acc: 90, mins: 5, done: null }) && F.checkFamilySummary({ v: 1, wpm: 30, acc: 90, mins: 5, done: null, lessons: 1 }) === null
    && F.checkFamilySummary({ v: 1, wpm: 30, acc: 90, mins: 5, done: null, keys: [] }) === null, "anything more is a refusal");
  chk(J(F.GOALS) === J([15, 30, 45, 60, 90, 120]) && F.DEFAULT_GOAL === 60 && F.isGoal(30) && !F.isGoal(47) && F.goalText(60) === "60 minutes a week each", "one goal, in minutes a week each, from a list (70.5 A)");
  const sp = (w) => `${Math.round(w)} wpm`;
  chk(J(F.memberLines({ mins: 75, wpm: 31.3, acc: 94.4 }, 60, sp)) === J({ sub: "75 min, goal met", value: "31 wpm, 94%" }) && F.memberLines({ mins: 10, wpm: null, acc: null }, 60, sp).sub === "10 min, 50 to go"
    && J(F.memberLines(null, 60, sp)) === J({ sub: "Nothing sent yet", value: "" }), "a member's row: minutes, the goal met or what is left, speed and accuracy (70.2 A)");
  chk(F.weekLine(25.9, 60) === "25 of 60 min" && F.weekLine(25.9, 60, true) === "25/60 min" && F.weekLine(75, 60) === "Goal met: 75 min" && F.weekLine(75, 60, true) === "Goal met: 75 min", "your own week, on Join a family");
  chk(F.untilText("2026-11-23T10:00:00Z") === "Ends November 23" && F.CODE_DAYS === 7, "a code ends in seven days (70.4 A)");
  chk(F.WORDS.told === TOLD, "every member is told what the maker sees (70.3 A)");
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
  const N = await import("../src/assets/js/social/closed-place.js").catch(() => null);
  let told = [];
  if (N) {
    N.keepClosed("family", "Quiet Harbor");
    N.keepClosed("class", "");
    told = [N.takeClosed("class"), N.takeClosed("family"), N.takeClosed("family"), mem.get(N.CLOSED_KEY) || ""];
  }
  delete globalThis.localStorage;
  chk(J(told) === J(["", "Quiet Harbor was closed, or you were taken out of it. Your numbers there are deleted.", "", ""]), "a closed family's name is kept until it has been said once, and then forgotten", J(told));
}

/* ================================================================ B */
console.log("\n## B. The account service");
{
  const svc = read("workers/api/src/social/families.ts");
  const index = read("workers/api/src/index.ts");
  const routes = ['pathname === "/families") return families.list', 'pathname === "/families") return families.create', 'pathname === "/families/find") return families.find(request, env)',
    'pathname === "/families/join") return families.join(request, env, ctx)', 'pathname === "/family-members/me") return families.putKeyed(request, env)', 'pathname === "/family-members/me") return families.leaveKeyed(request, env)',
    'oneFamily && m === "GET") return families.get', 'oneFamily && m === "DELETE") return families.close', 'familyCode && m === "POST") return families.code', 'familyGoal && m === "PUT") return families.setGoal',
    'familyWork && m === "PUT") return families.setWork', 'familyWork && m === "DELETE") return families.clearWork', 'familyMe && m === "PUT") return families.putMine', 'familyMe && m === "DELETE") return families.leaveMine',
    'familyMember && m === "DELETE") return families.removeMember'];
  chk(routes.every((r) => index.includes(r)), "the maker's routes and a member's", routes.filter((r) => !index.includes(r)).join(" | "));
  chk(/if \(body\.adult !== true\) throw new HttpError\(400, "not_adult"/.test(svc), "a family needs the box ticked (70.6 A)");
  chk(/UPDATE families SET code = NULL, code_until = NULL, visited_at = \? WHERE id = \? AND code = \?/.test(svc) && /code_until > \?/.test(svc) && /CODE_DAYS \* DAY_MS/.test(svc),
    "the code works once, and ends in seven days (70.4 A)");
  chk(/const session = await authenticate\(request, env, ctx\);/.test(svc) && /const key = session \? null : randomToken\(32\);/.test(svc), "join takes the account when there is one, and a key otherwise (70.6 A)");
  chk(/import \{ addNamed, keyMatches, randomCode, readKeyed, summaryOf, workFor, workFrom, workOf \} from "\.\/classes\.js";/.test(svc) && !/function (addNamed|workFrom|workOf|randomCode|summaryOf|readKeyed)\b/.test(svc),
    "its work, codes, keys, names and summaries come from the class's module, not a copy");
  chk(/checkSummary\(body\.summary, FAMILY_FIELDS\)/.test(svc), "it keeps a summary only as checkSummary has it, with FAMILY_FIELDS");
  chk(!/putNotice|putAsk|spendSend|INSERT INTO notices|INSERT INTO messages|sendMail|sendEmail/.test(svc), "nothing in it sends a notice, an ask or a message");
  const mig = read("workers/api/migrations/0042_families.sql");
  chk(/CREATE TABLE IF NOT EXISTS families/.test(mig) && /CREATE TABLE IF NOT EXISTS family_members/.test(mig) && !/^\s*(ALTER|DROP|DELETE)\b/im.test(mig), "migration 0042 only adds its two tables, which the Worker also makes on first use");
  chk(read("workers/api/src/sweep.ts").includes("sweepFamilies(env, GAMES_BATCH)"), "the sweep deletes a family a year after its last visit");
}

/* ================================================================ C */
console.log("\n## C. The site");
{
  for (const [f, url] of [["src/families.njk", "/families/"], ["src/families-family.njk", "/families/family/"], ["src/families-join.njk", "/families/join/"]]) {
    chk(read(f).includes(`permalink: (data) => (data.site && data.site.accounts && data.site.accounts.enabled ? "${url}" : false)`), `${url} is built only with accounts`);
  }
  chk(/\{ label: "Classes", href: "\/classes\/"[^\n]*\n\s*\{ label: "Families", href: "\/families\/"/.test(read("src/_data/navigation.js")), "a Families row in Learn's Together group, after Classes (release 76, 70.6 A)");
  chk(!read("src/groups.njk").includes('id="groups-families"'), "Camps has no row of its own to Families: the menu has it");
  chk(["src/families-family.njk", "src/families-join.njk"].every((p) => /you\.itemTitle\(/.test(read(p)) && !/hideBreadcrumbs/.test(read(p))), "a family and joining one go back to Families by the breadcrumb");
  const cls = read("src/classes-class.njk"), fam = read("src/families-family.njk");
  chk(/\{\{ work\.workSheet\("each pupil's"\) \}\}/.test(cls) && /\{\{ work\.workSheet\("each member's"\) \}\}/.test(fam) && !/id="work-kind"/.test(cls + fam), "the Set work sheet is one partial, shared with a class");
  const cp = read("src/assets/js/pages/classes-page.js"), fp = read("src/assets/js/pages/families-page.js");
  chk(cp.includes('import { wireWorkSheet } from "./work-sheet.js";') && fp.includes('import { wireWorkSheet } from "./work-sheet.js";') && !/new Option\(s\.label/.test(cp + fp), "and one script");
  const card = read("src/assets/js/social/class-work-card.js");
  chk(/title: "From your family"/.test(card) && /import\("\.\/family-place\.js"\)/.test(card), "the card on Practice is the class's, for a family too");
  const joinTpl = read("src/families-join.njk");
  chk(joinTpl.indexOf(TOLD) > 0 && joinTpl.indexOf(TOLD) < joinTpl.indexOf('id="fjoin-form"') && joinTpl.indexOf(TOLD) < joinTpl.indexOf('id="fjoin-place"'), "the notice comes before the code, and stays at the top once joined (70.3 A)");
  const tellMaker = read("src/families-family.njk");
  chk(tellMaker.includes(F.WORDS.toldMaker), "and the maker's page says everyone was told");
  const priv = squash(read("src/privacy.md"));
  const missing = PRIVACY.filter((s) => !priv.includes(s));
  chk(/\{% if site\.accounts\.enabled %\}<h2 id="families">Families<\/h2>/.test(priv) && !missing.length, "the privacy page's part on families is as pinned, with accounts only", missing.join(" | "));
  const guide = unlink(squash(competePart("families")));
  chk(GUIDE.every((s) => guide.includes(s)), "the guide's sentences are as pinned", GUIDE.filter((s) => !guide.includes(s)).join(" | "));
  for (const [kind, f] of [["family", "family"], ["class", "class"]]) {
    chk(read(`src/assets/js/social/${f}-place.js`).includes(`keepClosed("${kind}", place.name, profile.id); keepPlace(null, profile.id);`)
      && read(`src/assets/js/pages/${f}-join-page.js`).includes(`takeClosed("${kind}")`), `a ${kind} found gone keeps its name, and Join a ${kind} says it`);
  }
  chk(/tellClosed\(src\)/.test(card) && /close\.textContent = "Close"/.test(card) && read("src/assets/js/main.js").includes('localStorage.getItem("tt:closed-places")'), "and so does Practice, with Close, when no place is left");
  chk(/\.glist__value\.class-code\{[^}]*white-space:nowrap/.test(read("src/assets/css/partials/components/people.css")), "a code stays on one line");
  chk(!/summaryOf\(m\.summary, m\.week, FAMILY_FIELDS\), at:/.test(read("workers/api/src/social/families.ts")), "the maker is not sent when a member's summary came");
  chk(/const who = speaker\(\);/.test(fp) && !/buildSummary\(getActive\(\)/.test(fp) && fp.includes('"Not on this device"'), "You is the profile that speaks for the account, or says it is not on this device");
  chk(joinTpl.indexOf('id="fjoin-start"') > 0 && joinTpl.indexOf('id="fjoin-start"') < joinTpl.indexOf('id="fjoin-leave"') && joinTpl.includes("lessonStages[0].lessons[0].id") && /class="btn btn--primary[^"]*" id="fjoin-start"/.test(joinTpl),
    "a joined member has Start typing above Leave: the work, or the next lesson");
  {
    const w = { kind: "stage", stage: 1 }, first = F.workHref(w, null), done = { lessonBests: Object.fromEntries(C.stageLessons(1).map((id) => [id, {}])) };
    chk(F.startHref(null, null, null) === first && F.startHref(w, null, null) === first && F.startHref(w, null, done) !== first && F.startHref(w, null, done) === F.workHref({ kind: "stage", stage: 2 }, done), "work already done leads on to the next lesson");
  }
  chk(fp.includes("Each member is told when they next open Practice or Join a family.") && cp.includes("Each pupil is told when they next open Practice or Join a class."), "closing says when the members are told");
  const entry = read("src/changelog/release-70.md");
  chk(/^accounts: true$/m.test(entry) && /^order: 85$/m.test(entry) && /^release: 70$/m.test(entry), "70's entry on What's new is about accounts, order 85");
}

/* ================================================================ D */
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
  /* The page's words: not a script's or a style's text, where a font
     rule's "font-family" is no family. */
  const text = (html) => squash(html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")
    .replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/[‘’]/g, "'")).replace(/ ([,.;:])/g, "$1");
  const guide = text(site(GUIDE_ALL_FILE));
  const priv = text(site("privacy/index.html"));
  const pages = ["families/index.html", "families/family/index.html", "families/join/index.html"];
  if (!API) {
    chk(pages.every((p) => !existsSync(join(SITE, p))), "no family page");
    chk(!/\bfamil(y|ies)\b/i.test(priv) && !/Join a family|Families/.test(guide), "the guide and the privacy page say nothing of families");
  } else {
    chk(pages.every((p) => existsSync(join(SITE, p))), "the three pages are built");
    chk(PRIVACY.every((s) => priv.includes(s)), "the privacy page's sentences are there", PRIVACY.filter((s) => !priv.includes(s)).join(" | "));
    chk(GUIDE.every((s) => guide.includes(s)), "and the guide's", GUIDE.filter((s) => !guide.includes(s)).join(" | "));
    /* Pressed before the page's script handles the form, Find would submit
       it as a plain page load: it is built disabled, and the script turns
       it on once the form is handled. */
    const js = readFileSync(join(ROOT, "src/assets/js/pages/family-join-page.js"), "utf8");
    chk(/<button[^>]*id="?fjoin-find"?[^>]*\sdisabled[\s>]/.test(site("families/join/index.html"))
      && js.indexOf("find.disabled = false;\n\n  go.addEventListener") > js.indexOf('form.addEventListener("submit"'),
      "Join a family's Find is built disabled, and turned on once its form is handled");
  }
}

/* ================================================================ E */
if (B && built) {
  console.log(`\n## E. In a browser, accounts ${API ? "on, against a stand-in service" : "off"}`);
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
/* The open profile's place (release 249: kept in the profile,
   memberships.<kind>, social/places.js), or null. */
const keptIn = (p, kind) => p.evaluate((k) => {
  const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
  let id = null; try { id = JSON.parse(localStorage.getItem("tt:active-profile") || "null"); } catch { id = localStorage.getItem("tt:active-profile"); }
  const pr = ps.find((x) => x && x.id === id) || ps[0];
  const r = pr && pr.memberships && pr.memberships[k];
  return r && !r.left ? r.place : null;
}, kind);
  const STORE = "tt:families";
  const WORK = { id: "w".repeat(16), at: "2026-11-16T10:00:00Z", work: { kind: "adaptive" } };

  if (!API) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const r = await p.goto(`${B}/families/`, { waitUntil: "load" });
    chk(!r || r.status() === 404 || !(await p.$("#families-made")), "no Families page");
    await p.evaluate(([k, w]) => localStorage.setItem(k, JSON.stringify({ v: 1, places: { default: { family: "f1", member: "m".repeat(16), key: "k".repeat(43), name: "Bright Lantern", me: "Calm Finch", goal: 60, work: w } } })), [STORE, WORK]);
    const asked = [];
    /* The Families feature's code and requests, not the achievement
       families: since release 353 Practice imports engine/achievement-
       tiers.js, which reads engine/achievement-family-list.js, so the
       results card can name the tier and ribbon a run earned. */
    p.on("request", (q) => { if (/famil/.test(q.url()) && !/\/engine\/achievement-famil/.test(q.url())) asked.push(q.url()); });
    await p.goto(`${B}/practice/`, { waitUntil: "load" });
    await p.waitForTimeout(800);
    chk(!(await p.$("#family-work")) && !asked.length, "a place kept loads nothing on Practice, and asks nothing", J(asked));
    await ctx.close();
  } else {
    const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
    const ME = { id: "u-1", handle: "QuietOtter123" };
    const session = () => J({ user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });
    async function open(handler, { signedIn = true, url = "/families/", init = null, cookie = false } = {}) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
      /* The session's cookie, so a request that carries it can be told from one that does not. */
      if (cookie) await ctx.addCookies([{ name: "gate_session", value: "1", url: API }]);
      const p = await ctx.newPage();
      p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
      const asked = [];
      await p.route(`${API}/**`, async (r) => {
        if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const u = new URL(r.request().url());
        if (u.pathname === "/auth/me") {
          return signedIn
            ? r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: J({ user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString() }) })
            : r.fulfill({ status: 401, contentType: "application/json", headers: cors, body: '{"error":"unauthenticated"}' });
        }
        let body = null;
        try { body = r.request().postDataJSON(); } catch { body = null; }
        const req = { method: r.request().method(), path: u.pathname, body, ...(cookie ? { cookie: /gate_session/.test((await r.request().allHeaders()).cookie || "") } : {}) };
        asked.push(req);
        const out = handler(req) || { status: 404, body: { error: "not_found", message: "No such endpoint." } };
        if (out.status === 204) return r.fulfill({ status: 204, headers: cors });
        return r.fulfill({ status: out.status || 200, contentType: "application/json", headers: cors, body: J(out.body) });
      });
      if (signedIn || init) {
        await p.goto(`${B}/privacy/`, { waitUntil: "load" });
        if (signedIn) await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
        if (init) await p.evaluate(init);
      }
      await p.goto(`${B}${url}`, { waitUntil: "load" });
      return { ctx, p, asked };
    }

    {
      const { ctx, p, asked } = await open(() => null, { signedIn: false });
      await p.waitForTimeout(600);
      chk(await p.isVisible("#families-join") && await p.isVisible("#account-signed-out") && !(await p.isVisible("#account-signed-in")), "signed out: Join a family, and the one Sign in row");
      chk(!asked.some((a) => /famil/.test(a.path)), "and nothing asked of the service", J(asked));
      await ctx.close();
    }
    {
      let made = null;
      const { ctx, p } = await open((q) => {
        if (q.method === "GET" && q.path === "/families") return { body: { made: [{ id: "f1", name: "Bright Lantern", members: 2, goal: 60, work: null }], joined: [{ id: "f9", name: "Amber Cove", me: "Calm Finch", goal: 30, work: null }], max: 3 } };
        if (q.method === "POST" && q.path === "/families") { made = q.body; return { status: 201, body: { id: "f2", name: "Quiet Pine", code: "FAM-2345", until: "2026-11-23T10:00:00Z", goal: 60 } }; }
        if (q.method === "GET" && q.path === "/families/f2") return { body: { id: "f2", name: "Quiet Pine", code: "FAM-2345", until: "2026-11-23T10:00:00Z", goal: 60, work: null, members: [], max: 12 } };
        return null;
      });
      await p.waitForFunction(() => document.getElementById("families-made")?.getAttribute("aria-busy") === "false", null, { timeout: 15000 }).catch(() => {});
      const rows = await p.$$eval("#families-made a", (as) => as.map((a) => [a.querySelector(".glist__label").textContent, a.querySelector(".glist__value").textContent, a.getAttribute("href")]));
      const inRows = await p.$$eval("#families-joined a", (as) => as.map((a) => a.getAttribute("href")));
      chk(J(rows) === J([["Bright Lantern", "2 members", "/families/family/?id=f1"]]) && J(inRows) === J(["/families/join/?id=f9"]) && await p.isVisible("#families-in"),
        "signed in: the families you made, and the ones your account is in", J([rows, inRows]));
      await p.click("#families-make");
      await p.waitForSelector("#families-new[open]", { timeout: 5000 });
      const sees = await p.$$eval("#families-new ul .glist__label", (ls) => ls.map((l) => l.textContent));
      chk(J(sees) === J(["Minutes typed this week", "Speed and accuracy now", "Whether they met the goal"]), "Make a family says what you will see of each member (70.2 A)", J(sees));
      chk(await p.isDisabled("#families-create") && (await p.textContent("#families-new .class-adult")).includes("I am an adult in this household."), "Make the family waits for the box (70.6 A)");
      await p.check("#families-adult");
      await Promise.all([p.waitForURL(/\/families\/family\/\?id=f2$/, { timeout: 10000 }).catch(() => {}), p.click("#families-create")]);
      chk(made && made.adult === true && p.url().endsWith("/families/family/?id=f2"), "it sends that the box is ticked, and the new family opens", J(made));
      await ctx.close();
    }

    /* The maker's view (70.2 A to 70.5 A). */
    {
      let goal = 60, work = null, codes = 0;
      const members = [
        { id: "ma", name: "Amber Otter", summary: { v: 1, wpm: 31.3, acc: 94.4, mins: 75, done: null } },
        { id: "mb", name: "Calm Finch", summary: { v: 1, wpm: 22, acc: 90, mins: 10, done: "x".repeat(16) } },
      ];
      const { ctx, p } = await open((q) => {
        if (q.method === "GET" && q.path === "/families/f1") return { body: { id: "f1", name: "Bright Lantern", code: codes ? "FAM-3456" : "FAM-2493", until: "2026-11-23T10:00:00Z", goal, work, members, max: 12 } };
        if (q.method === "PUT" && q.path === "/families/f1/goal") { goal = q.body.goal; return { body: { goal } }; }
        if (q.method === "POST" && q.path === "/families/f1/code") { codes++; return { body: { code: "FAM-3456", until: "2026-11-24T10:00:00Z" } }; }
        if (q.method === "PUT" && q.path === "/families/f1/work") { work = { id: "x".repeat(16), at: "2026-11-16T11:00:00Z", work: q.body.work }; return { body: { work } }; }
        return null;
      }, { url: "/families/family/?id=f1" });
      await p.waitForSelector("#family-view:not([hidden])", { timeout: 15000 }).catch(() => {});
      const v = await p.evaluate(() => ({
        title: document.getElementById("you-title").textContent, code: document.getElementById("family-code").textContent, note: document.getElementById("family-code-note").textContent,
        goal: document.getElementById("family-goal").textContent, week: document.getElementById("family-week-title").textContent,
        told: document.querySelector(".family-told").textContent,
        rows: [...document.querySelectorAll("#family-members > li > *")].map((b) => [b.querySelector(".glist__label").firstChild.textContent, (b.querySelector(".glist__sub") || {}).textContent || "", (b.querySelector(".glist__value") || {}).textContent || ""]),
      }));
      chk(v.title === "Bright Lantern" && v.code === "FAM-2493" && v.note === "Ends November 23. It works once." && v.goal === "60 minutes a week each", "the family, its code, when the code ends, and the goal", J(v));
      chk(v.told === "Everyone here was told that you see their minutes, speed and accuracy, and whether they met the goal.", "the maker's page says everyone was told (70.3 A)");
      chk(v.week === "This week, goal 60 minutes each" && v.rows[0][0] === "You" && J(v.rows.slice(1)) === J([["Amber Otter", "75 min, goal met", "31.30 wpm, 94%"], ["Calm Finch", "10 min, 50 to go", "22.00 wpm, 90%"]]),
        "this week: you, then each member's minutes, the goal, speed and accuracy (70.2 A)", J(v.rows));
      for (const width of [390, 320]) {
        await p.setViewportSize({ width, height: 844 });
        const one = await p.evaluate(() => { const e = document.getElementById("family-code"), r = document.createRange(); r.selectNodeContents(e); return r.getClientRects().length === 1 && document.documentElement.scrollWidth <= innerWidth; });
        chk(one, `the code is on one line at ${width} px`);
      }
      await p.setViewportSize({ width: 390, height: 844 });
      await p.click("#family-goal-open");
      await p.waitForSelector("#family-goal-sheet[open]", { timeout: 5000 });
      await p.selectOption("#family-goal-pick", "30");
      await p.click("#family-goal-set");
      await p.waitForFunction(() => document.getElementById("family-goal").textContent === "30 minutes a week each", null, { timeout: 10000 }).catch(() => {});
      chk(goal === 30 && (await p.textContent("#family-week-title")) === "This week, goal 30 minutes each", "Change the goal sets one goal for the family (70.5 A)");
      await p.click("#family-new-code");
      await p.waitForFunction(() => document.getElementById("family-code").textContent === "FAM-3456", null, { timeout: 10000 }).catch(() => {});
      chk(codes === 1 && (await p.textContent("#family-code")) === "FAM-3456", "New code makes another (70.4 A)");
      await p.click("#family-work-open");
      await p.waitForSelector("#work-sheet[open]", { timeout: 5000 });
      const kinds = await p.$$eval("#work-kind option", (os) => os.map((o) => o.textContent));
      await p.selectOption("#work-kind", "training");
      await p.click("#work-set");
      await p.waitForFunction(() => document.getElementById("family-work-what").textContent === "Training: letter practice", null, { timeout: 10000 }).catch(() => {});
      chk(J(kinds) === J(["New keys", "A lesson stage", "A test", "Training", "Adaptive practice"]) && work && J(work.work) === J({ kind: "training" }), "the maker sets the same kinds of work as a teacher", J(work));
      await ctx.close();
    }

    /* Find a family by its code once the page's script has mounted. Under
       load the click can come first and the form then submits as a plain
       page load, so look again until the found box or a message shows. */
    const findFamily = async (p, code) => {
      for (let i = 0; i < 4; i++) {
        await p.fill("#fjoin-code", code);
        await p.click("#fjoin-find");
        const done = await p.waitForFunction(() => { const f = document.getElementById("fjoin-found"), s = document.getElementById("fjoin-status"); return (f && !f.hidden) || (s && s.textContent); }, null, { timeout: 4000 }).catch(() => null);
        if (done) return;
        await p.waitForLoadState("load");
      }
    };

    /* A child joins with no account; Practice; leaving. */
    {
      let joined = null, left = null;
      const puts = [];
      const { ctx, p, asked } = await open((q) => {
        if (q.method === "POST" && q.path === "/families/find") return { body: { name: "Bright Lantern", goal: 60 } };
        if (q.method === "POST" && q.path === "/families/join") { joined = q.body; return { status: 201, body: { family: "f1", member: "m".repeat(16), key: "k".repeat(43), name: "Bright Lantern", me: "Calm Finch", goal: 60, work: WORK } }; }
        if (q.method === "PUT" && q.path === "/family-members/me") { puts.push(q.body); return { body: { family: "f1", name: "Bright Lantern", me: "Calm Finch", goal: 60, work: WORK } }; }
        if (q.method === "DELETE" && q.path === "/family-members/me") { left = q.body; return { status: 204 }; }
        return null;
      }, { signedIn: false, url: "/families/join/" });
      const top = await p.evaluate(() => { const t = document.getElementById("fjoin-told"); return t && t.offsetParent !== null ? t.textContent.replace(/’/g, "'") : ""; });
      chk(top === TOLD, "the notice is the first thing on Join a family (70.3 A)", top);
      await findFamily(p, "fam 2493");
      await p.waitForSelector("#fjoin-found:not([hidden])", { timeout: 5000 }).catch(() => {});
      chk((await p.textContent("#fjoin-found-name")) === "Bright Lantern" && (await p.textContent("#fjoin-found-goal")) === "60 minutes a week each"
        && (await p.textContent("#fjoin-how")) === "No account is needed. The site picks your name in the family.", "the code finds the family, its goal, and says no account is needed");
      await p.click("#fjoin-go");
      await p.waitForSelector("#fjoin-place:not([hidden])", { timeout: 10000 }).catch(() => {});
      chk(joined && J(joined) === J({ code: "FAM-2493" }), "Join sends the code and nothing else", J(joined));
      const place = await keptIn(p, "family");
      chk(place && place.key === "k".repeat(43) && !place.account, "the profile open keeps the child's key, and so does every device of its account");
      chk(await p.isVisible("#fjoin-told") && (await p.textContent("#fjoin-name")) === "Bright Lantern" && (await p.textContent("#fjoin-me")) === "Calm Finch" && (await p.evaluate((id) => { const e = document.getElementById(id), a = e.querySelector(':scope > [aria-hidden="true"]'), w = e.querySelector(":scope > .visually-hidden"); return a && w ? a.textContent + " | " + w.textContent : e.textContent; }, "fjoin-week")) === "0/60 min | 0 of 60 min",
        "joined: the notice stays at the top, then the family, your name, and your week against the goal");
      chk(puts[0] && puts[0].member === "m".repeat(16) && J(Object.keys(puts[0].summary).sort()) === J(["acc", "done", "mins", "v", "wpm"]), "the browser sends the family's summary, and only that", J(puts[0]));
      await p.goto(`${B}/practice/`, { waitUntil: "load" });
      await p.waitForSelector("#family-work", { timeout: 10000 }).catch(() => {});
      const c = await p.evaluate(() => {
        const s = document.getElementById("family-work");
        return s && { h: s.querySelector("h2").textContent, what: s.querySelector(".class-work__what").textContent, href: s.querySelector("a").getAttribute("href") };
      });
      chk(c && c.h === "From your family" && c.what === "Adaptive practice. It was set for your family." && c.href === "/practice/?mode=adaptive", "Practice shows the family's work at its top, with Start it", J(c));
      await p.goto(`${B}/families/join/`, { waitUntil: "load" });
      await p.waitForSelector("#fjoin-place:not([hidden])", { timeout: 10000 }).catch(() => {});
      await p.click("#fjoin-leave");
      await p.waitForSelector("#confirm-modal[open]", { timeout: 5000 });
      await p.fill("#confirm-modal [data-typed-input]", "leave");
      await p.click("#confirm-modal [data-ok]");
      await p.waitForSelector("#fjoin-form-box:not([hidden])", { timeout: 10000 }).catch(() => {});
      chk(left && left.member === "m".repeat(16) && (await keptIn(p, "family")) === null, "Leave the family, after a typed word, leaves and forgets the place");
      chk(!asked.some((a) => /^\/families\/[^/]+\/me$/.test(a.path)), "and nothing goes by an account it does not have", J(asked.map((a) => a.path)));
      await ctx.close();
    }

    /* A family closed since the last visit, and what a joined child can press. */
    {
      const place = { v: 1, places: { default: { family: "f1", member: "m".repeat(16), key: "k".repeat(43), name: "Quiet Harbor", me: "Calm Finch", goal: 60, work: null } } };
      const kept = { signedIn: false, url: "/families/join/", init: `localStorage.setItem(${J(STORE)}, ${J(J(place))})` };
      const line = "Quiet Harbor was closed, or you were taken out of it. Your numbers there are deleted.";
      {
        const { ctx, p } = await open((q) => (q.path === "/family-members/me" ? { body: { family: "f1", name: "Quiet Harbor", me: "Calm Finch", goal: 60, work: null } } : null), kept);
        await p.waitForSelector("#fjoin-place:not([hidden])", { timeout: 10000 }).catch(() => {});
        const b = await p.evaluate(() => { const a = document.getElementById("fjoin-start"), l = document.getElementById("fjoin-leave"); return a && { text: a.textContent.trim(), href: a.getAttribute("href"), above: !!(a.compareDocumentPosition(l) & 4), seen: a.offsetParent !== null }; });
        chk(b && b.text === "Start typing" && b.seen && b.above && b.href === F.startHref(null, null, null), "joined with no work set: Start typing, to the first lesson", J(b));
        /* No work to do: Practice still says whose place is open, and Not
           you? opens a profile of one's own. */
        await p.goto(`${B}/practice/`, { waitUntil: "load" });
        await p.waitForSelector("#family-work-not-you", { timeout: 10000 }).catch(() => {});
        const row = await p.evaluate(() => { const s = document.getElementById("family-work"); return s && { text: s.textContent.trim(), h: Math.round(s.getBoundingClientRect().height), heads: s.querySelectorAll("h2").length }; });
        chk(row && row.text === "Typing as Calm Finch.Not you?" && row.heads === 0 && row.h <= 64, "with no work, Practice says whose place is open in one row", J(row));
        await p.click("#family-work-not-you").catch(() => {});
        await p.waitForURL("**/families/join/", { timeout: 15000 }).catch(() => {});
        await p.waitForFunction(() => !document.getElementById("fjoin-status").hidden, null, { timeout: 10000 }).catch(() => {});
        const kept2 = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return m.getProfiles().map((x) => [x.name, (((x.memberships || {}).family || {}).place || {}).me || null]); });
        chk(await p.isVisible("#fjoin-form") && await p.isVisible("#fjoin-others-open") && /new profile, for you/.test(await p.textContent("#fjoin-status")) && kept2.length === 2 && kept2[0][1] === "Calm Finch" && kept2[1][1] === null, "Not you? opens a new profile on Join a family, and the first keeps its place", J(kept2));
        await p.click("#fjoin-others-open");
        await p.locator("#not-you-list .glist__row").first().click();
        await p.waitForSelector("#fjoin-place:not([hidden])", { timeout: 15000 }).catch(() => {});
        chk((await p.textContent("#fjoin-me")) === "Calm Finch", "and Already in a family here goes back to it");
        await ctx.close();
      }
      {
        const gone = (q) => (q.path === "/family-members/me" ? { status: 404, body: { error: "gone", message: F.WORDS.gone } } : null);
        const { ctx, p } = await open(gone, { ...kept, url: "/practice/" });
        await p.waitForSelector("#family-work-closed", { timeout: 10000 }).catch(() => {});
        chk((await p.textContent("#family-work-closed p").catch(() => "")) === line, "Practice says once that the family was closed");
        await p.click("#family-work-closed button").catch(() => {});
        const left = await p.$("#family-work-closed");
        await p.goto(`${B}/families/join/`, { waitUntil: "load" });
        await p.waitForTimeout(500);
        chk(!left && !(await p.isVisible("#fjoin-status")) && await p.isVisible("#fjoin-form"), "Close takes the line away, and it is not said again");
        await ctx.close();
      }
    }

    /* A member 13 or older joins with their account. */
    {
      let joinedSigned = null;
      const mine = [];
      const { ctx, p } = await open((q) => {
        if (q.method === "POST" && q.path === "/families/find") return { body: { name: "Bright Lantern", goal: 60 } };
        if (q.method === "POST" && q.path === "/families/join") { joinedSigned = q.body; return { status: 201, body: { family: "f1", name: "Bright Lantern", me: "Amber Otter", goal: 60, work: null } }; }
        if (q.method === "PUT" && q.path === "/families/f1/me") { mine.push(q.body); return { body: { family: "f1", name: "Bright Lantern", me: "Amber Otter", goal: 60, work: null } }; }
        return null;
      }, { url: "/families/join/" });
      await findFamily(p, "FAM-2493");
      await p.waitForSelector("#fjoin-found:not([hidden])", { timeout: 5000 }).catch(() => {});
      chk((await p.textContent("#fjoin-go")).trim() === "Join with my account" && await p.isVisible("#fjoin-apart") && !(await p.isVisible("#fjoin-who")), "signed in, you join with your account (70.6 A), or without it for somebody else");
      await p.click("#fjoin-go");
      await p.waitForSelector("#fjoin-place:not([hidden])", { timeout: 10000 }).catch(() => {});
      const place = await keptIn(p, "family");
      chk(joinedSigned && place && place.account === ME.id && !place.key, "the place holds the account, and no key");
      chk(mine[0] && J(Object.keys(mine[0].summary).sort()) === J(["acc", "done", "mins", "v", "wpm"]), "and the summary goes with the account", J(mine[0]));
      await ctx.close();
    }

    /* Somebody else on a computer where the account that made the family is
       signed in: their own profile has the place, and no request about it
       carries the account. */
    for (const which of ["new", "open"]) {
      const joins = [], puts = [];
      const { ctx, p } = await open((q) => {
        if (q.method === "POST" && q.path === "/families/find") return { body: { name: "Bright Lantern", goal: 60 } };
        if (q.method === "POST" && q.path === "/families/join") {
          joins.push(!!q.cookie);
          if (q.cookie) return { status: 409, body: { error: "own", message: "You made this family. Give the code to someone else." } };
          return { status: 201, body: { family: "f1", member: "m".repeat(16), key: "k".repeat(43), name: "Bright Lantern", me: "Calm Finch", goal: 60, work: null } };
        }
        if (/\/me$/.test(q.path) && q.path !== "/auth/me" && /famil/.test(q.path)) { puts.push([q.method, q.path, !!q.cookie]); return { body: { family: "f1", name: "Bright Lantern", me: "Calm Finch", goal: 60, work: null } }; }
        return null;
      }, { url: "/families/join/", cookie: true });
      const was = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => x); return { id: m.getActiveId(), name: m.getActive().name, n: m.getProfiles().length }; });
      await findFamily(p, "FAM-2493");
      await p.waitForSelector("#fjoin-found:not([hidden])", { timeout: 5000 }).catch(() => {});
      await p.click("#fjoin-go");
      await p.waitForFunction(() => /You made this family/.test(document.getElementById("fjoin-status").textContent), null, { timeout: 5000 }).catch(() => {});
      chk((await p.textContent("#fjoin-status")) === F.WORDS.own && await p.isVisible("#fjoin-apart"), `${which}: the maker's own account is refused, and the page says what to press instead`, await p.textContent("#fjoin-status"));
      await p.click("#fjoin-apart");
      chk(await p.isVisible("#fjoin-who") && (await p.getAttribute("#fjoin-apart", "aria-expanded")) === "true" && (await p.textContent("#fjoin-open-name")) === was.name
        && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll("#fjoin-found button, #fjoin-who button")].every((b) => b.getBoundingClientRect().height >= 44)), `${which}: Join without my account asks which profile joins, in rows of 44 px`);
      if (which === "new") {
        await p.click("#fjoin-new");
        await p.waitForSelector("#prompt-modal[open]", { timeout: 5000 }).catch(() => {});
        await p.fill("#prompt-modal [data-input]", "Evenings");
        await Promise.all([p.waitForNavigation({ timeout: 10000 }).catch(() => {}), p.click("#prompt-modal [data-ok]")]);
      } else await p.click("#fjoin-open");
      await p.waitForSelector("#fjoin-place:not([hidden])", { timeout: 10000 }).catch(() => {});
      await p.waitForTimeout(500);
      const now = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return { id: m.getActiveId(), name: m.getActive().name, n: m.getProfiles().length, places: m.getProfiles().map((x) => [x.id, ((x.memberships || {}).family || {}).place || null]) }; });
      const mine = now.places.filter(([, x]) => x);
      chk(J(joins) === J([true, false]) && mine.length === 1 && mine[0][0] === now.id && mine[0][1].key === "k".repeat(43) && !mine[0][1].account, `${which}: joined without the account, and one profile holds the place, by a key`, J({ joins, now }));
      chk(which === "new" ? now.id !== was.id && now.name === "Evenings" && now.n === was.n + 1 && (await p.textContent("#fjoin-status")) === "Evenings joined Bright Lantern, and is the profile open now." && !/joined/.test(p.url())
        : now.id === was.id && now.n === was.n, which === "new" ? "new: the new profile is open, and the page says so" : "open: the open profile stays open, and no other is made", J([now, await p.textContent("#fjoin-status")]));
      chk(puts.length > 0 && puts.every(([, path, cookie]) => path === "/family-members/me" && !cookie), `${which}: the summary goes by the key, and never by the account`, J(puts));
      await ctx.close();
    }

    /* Groups' row, and an older service. */
    {
      const { ctx, p } = await open((q) => {
        if (q.path === "/groups") return { body: { groups: [], invites: [], week: "2026-11-16" } };
        if (q.path === "/friends") return { body: { following: [], followers: [] } };
        if (q.path === "/groups/time") return { body: { ok: true, kept: true } };
        return null;
      }, { url: "/camps/" });
      await p.waitForTimeout(600);
      chk(await p.locator("#groups-families").count() === 0, "Camps draws no row to Families: the menu has it");
      await ctx.close();
    }
    {
      const { ctx, p } = await open(() => null, { signedIn: false, url: "/families/join/" });
      await findFamily(p, "FAM-2493");
      await p.waitForFunction(() => !document.getElementById("fjoin-status").hidden, null, { timeout: 5000 }).catch(() => {});
      chk((await p.textContent("#fjoin-status")) === "Families are not ready yet. Try again later." && !(await p.isVisible("#fjoin-found")), "a service from before release 70: not ready, said plainly");
      await ctx.close();
    }
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (built) {
  console.log("\n(BASE_URL not set: the browser checks E are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
