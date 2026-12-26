#!/usr/bin/env node
/* check-classes: release 75, classes (plans/boards.md, "School
   features", S.1 A to S.7 A, and the board's drawings; social/classes.js,
   stats/class-summary.js, social/class-place.js, social/class-work-
   card.js, pages/classes-page.js, pages/class-join-page.js, the
   Worker's src/social/classes.ts). The account service's own rules (the
   box ticked, the code, the key, the summary and nothing more, the
   work, leaving, closing and the year's keep) are tested in
   workers/api/test/classes.test.ts.

   Node, always:
     A. The shared rules: a code as typed becomes QTR-4827; the work is a
        lesson stage, a test of the site's lengths, Training or adaptive
        practice, and nothing else; when each is done, and where Start it
        goes; the summary is lessons passed, speed and accuracy, minutes
        this week, the five weakest keys and done, and anything more is a
        refusal; the summary built from a profile.
     B. The account service: its routes; a class needs an account and
        the box; a pupil's routes read no cookie; leaving deletes at
        once; the sweep keeps a class a year after its last visit;
        nothing sends a notice or a message; migration 0047 only adds.
     C. The site: the three pages are built only with accounts; a row in
        Compete's Together group beside Groups (release 76, S.7 A), and
        the class pages go back by the breadcrumb; the card on
        Practice and the summary after a run load only with a place kept;
        the age question comes before the ways to sign in; the privacy
        page, the guide and 75's entry say what it does, as pinned here.
   The build (when _site is there), in whichever mode it was made:
     D. Accounts off: no class page and no word of a class or the age
        question on the privacy page or in the guide. Accounts on: the
        pages, the sentences, and the age question on Account.
   Browser (BASE_URL; the service is answered by the gate itself):
     E. Accounts on: the age question, Yes and No; Classes signed out
        and signed in; Make a class, which needs the box; a class as its
        teacher sees it, a pupil's keys and setting work; a pupil joining
        with no account and what it sends; two pupils in turn in one
        browser, each with a place of their own (social/not-you.js); the card on Practice; leaving;
        no Classes row on Groups; an older service, said plainly.
        Accounts off: no page, and a kept place loads nothing on Practice.

   Usage: node scripts/check-classes.mjs
          BASE_URL=http://localhost:8885 node scripts/check-classes.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CLASS_FIELDS, byWork, didWork, doneShort, doneText, checkSummary, checkWork, normalizeCode, miswritten, pupilLines, stageLessons, workDone, workHref, workText,
} from "../src/assets/js/social/classes.js";
import { buildSummary } from "../src/assets/js/stats/class-summary.js";
import { follow, waitAfter } from "../src/assets/js/util/follow.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { competeParts } from "./lib/guide-compete.mjs";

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
const J = JSON.stringify;

/* The sentences the privacy page and the guide hold, accounts on. */
const PRIVACY = [
  "An account is for people 13 or older.",
  "Before you make an account, the site asks whether you are, and keeps only your answer, in that browser; it never asks your birth date.",
  "Any account can make a class after ticking that it is a teacher, or another adult in charge of the pupils.",
  "A pupil joins with the class's code and needs no account, and none is sent.",
  "The service picks a name for the pupil, which only the teacher and that pupil see, and keeps it with a hash of a key this browser keeps.",
  "your lessons passed, your speed and accuracy over your last 30 runs, your minutes typed this week, your five weakest keys, and whether you have done the work set.",
  "Nothing you typed, no run, no keystrokes, no codename, and no IP address. The service keeps only the last summary, and only the teacher sees it.",
  "Leave the class deletes your place and your summary at once, and so does the teacher taking you out.",
  "A class nobody has visited for a year is deleted within the hour.",
  "Making a progress link, or being in a class or a family, sends a few of your stats, with or without an account.",
];
const GUIDE = [
  "An account is for people 13 or older: before you make one, the site asks whether you are, and keeps only your answer, never your birth date.",
  "Pupils type the code on Join a class, with no account; the site picks a name for each, which only the teacher and that pupil see.",
  "The teacher sees each pupil's lessons passed, speed and accuracy, minutes typed this week and five weakest keys, and nothing they type.",
  "Each pupil on a shared computer has a place of their own.",
  "The other pupil's place, runs, and numbers stay as they are.",
  "A pupil can leave at any time, and their numbers are deleted at once. A class is kept until its teacher closes it, or for a year after anyone last visited it.",
];

/* A profile, as the browser keeps one. */
const iso = (d) => new Date(d).toISOString();
const NOW = new Date();
const today = `${NOW.getFullYear()}-${String(NOW.getMonth() + 1).padStart(2, "0")}-${String(NOW.getDate()).padStart(2, "0")}`;
function profile(extra = {}) {
  const sessions = [];
  for (let i = 0; i < 40; i++) sessions.push({ id: `s${i}`, at: iso(Date.UTC(2026, 9, 1, 10, i)), mode: "time", duration: 30, wpm: i < 10 ? 10 : 40, acc: 95, chars: 100 });
  return {
    id: "p1", sessions: sessions.reverse(), lessonBests: { 1: {}, 2: {}, 3: {}, "ls:x": {} },
    daily: { [today]: { timeMs: 25 * 60 * 1000 + 30000, sessions: 2 }, "2001-01-01": { timeMs: 999999999 } },
    perCharDetail: {}, perKey: {}, ...extra,
  };
}

/* ================================================================ A */
console.log("## A. The shared rules");
{
  chk(normalizeCode("qtr 4827") === "QTR-4827" && normalizeCode("QTR4827") === "QTR-4827" && normalizeCode(" qtr-4827 ") === "QTR-4827", "a code as typed becomes QTR-4827");
  chk(normalizeCode("QIR-4827") === null && normalizeCode("QTR-4807") === null && normalizeCode("QTR-482") === null && normalizeCode(null) === null, "a code with a letter or digit it cannot hold is none");
  chk(J(checkWork({ kind: "stage", stage: 1 })) === J({ kind: "stage", stage: 1 }) && J(checkWork({ kind: "stage", stage: 29 })) === J({ kind: "stage", stage: 29 }) && checkWork({ kind: "stage", stage: 30 }) === null && checkWork({ kind: "stage", stage: 0 }) === null,
    "the work may be a stage of the course's 29 (by its permanent place, release 247)");
  chk(J(checkWork({ kind: "test", mode: "time", n: 60 })) === J({ kind: "test", mode: "time", n: 60 }) && checkWork({ kind: "test", mode: "time", n: 45 }) === null && checkWork({ kind: "test", mode: "quote", n: 1 }) === null,
    "a test of the site's own lengths");
  chk(J(checkWork({ kind: "training" })) === J({ kind: "training" }) && J(checkWork({ kind: "adaptive" })) === J({ kind: "adaptive" }) && checkWork({ kind: "training", extra: 1 }) === null && checkWork({ kind: "book" }) === null,
    "Training or adaptive practice (the owner's addition), and nothing else");
  chk(doneText(3, 5) === "Done by 3 of 5" && doneShort(3, 5) === "Done by 3/5", "how many have done the work: words for a screen reader, short as drawn");
  chk(workText({ kind: "stage", stage: 1 }) === "Stage 1: Home row" && workText({ kind: "test", mode: "time", n: 60 }) === "A 60-second test" && workText({ kind: "test", mode: "words", n: 25 }) === "A 25-word test"
    && workText({ kind: "training" }) === "Training: letter practice" && workText({ kind: "adaptive" }) === "Adaptive practice", "the work's names");
  const p = profile();
  const set = iso(Date.UTC(2026, 9, 1, 10, 20));
  chk(!workDone({ kind: "stage", stage: 1 }, set, p) && workDone({ kind: "stage", stage: 1 }, set, profile({ lessonBests: Object.fromEntries(stageLessons(1).map((i) => [i, {}])) })),
    "a stage is done when every lesson in it is passed");
  chk(workDone({ kind: "test", mode: "time", n: 30 }, set, p) && !workDone({ kind: "test", mode: "time", n: 30 }, iso(Date.UTC(2027, 0, 1)), p) && !workDone({ kind: "test", mode: "time", n: 60 }, set, p),
    "a test by one run of it since the work was set");
  chk(!workDone({ kind: "training" }, set, p) && workDone({ kind: "training" }, set, profile({ sessions: [{ at: iso(Date.UTC(2026, 9, 2)), mode: "letters" }] }))
    && workDone({ kind: "adaptive" }, set, profile({ sessions: [{ at: iso(Date.UTC(2026, 9, 2)), mode: "adaptive" }] })), "Training and adaptive practice by one run");
  chk(workHref({ kind: "stage", stage: 1 }, p) === `/practice/?lesson=${stageLessons(1).find((id) => !(p.lessonBests || {})[id])}` && workHref({ kind: "test", mode: "words", n: 25 }) === "/practice/?mode=words&words=25"
    && workHref({ kind: "test", mode: "time", n: 60 }) === "/practice/?mode=time&duration=60" && workHref({ kind: "training" }) === "/practice/?mode=letters" && workHref({ kind: "adaptive" }) === "/practice/?mode=adaptive",
    "Start it goes to the stage's first lesson not passed, the test, Training, or adaptive practice");
  const s = buildSummary(p, { id: "w".repeat(16), at: set, work: { kind: "test", mode: "time", n: 30 } });
  chk(s && J(Object.keys(s).sort()) === J([...CLASS_FIELDS].sort()), "the summary has the parts S.4 A allows, and no other", J(s));
  chk(s && s.lessons === 3 && s.wpm === 40 && s.acc === 95 && s.mins === 25 && s.done === "w".repeat(16) && Array.isArray(s.keys),
    "lessons passed, the last 30 runs' speed and accuracy, this week's minutes, and the work done", J(s));
  chk(J(buildSummary({ id: "e" })) === J({ v: 1, wpm: null, acc: null, mins: 0, done: null, lessons: 0, keys: [] }), "a new profile sends no speed, and nothing else");
  const ok = { v: 1, lessons: 1, wpm: 30, acc: 90, mins: 5, done: null, keys: [] };
  chk(!!checkSummary(ok) && checkSummary({ ...ok, text: "abc" }) === null && checkSummary({ ...ok, runs: [] }) === null && checkSummary({ ...ok, keys: [{ k: "ab", acc: 1, wpm: 1 }] }) === null && checkSummary({ ...ok, wpm: null }) === null,
    "anything more than the summary is a refusal, not something dropped");
  const sp = (w) => `${Math.round(w)} wpm`;
  chk(J(pupilLines({ lessons: 12, mins: 25, wpm: 31.3, acc: 94.4 }, sp)) === J({ sub: "12 lessons, 25 min this week", value: "31 wpm, 94%" })
    && J(pupilLines(null, sp)) === J({ sub: "Nothing sent yet", value: "" }) && pupilLines({ lessons: 1, mins: 0, wpm: null, acc: null }, sp).sub === "1 lesson, none this week",
    "a pupil's row, as the teacher sees it (S.4 A)");
  const piece = { id: "w1" }, who = (name, done) => ({ name, summary: done === undefined ? null : { done } });
  const list = [who("Amber Otter", "w1"), who("Brisk Heron"), who("Copper Ember", "old"), who("Keen Pine", "w1")];
  chk(J(byWork(list, piece).map((p) => p.name)) === J(["Brisk Heron", "Copper Ember", "Amber Otter", "Keen Pine"]) && J(byWork(list, null).map((p) => p.name)) === J(list.map((p) => p.name))
    && didWork(list[0], piece) && !didWork(list[2], piece) && !didWork(list[0], null), "with work set, those who have not done it come first, then by name");
  const page = read("src/assets/js/pages/classes-page.js");
  chk(/byWork\(d\.pupils, w\)/.test(page) && /doneMark\(didWork\(p, w\)\)/.test(page) && /iconNode\("check"\)/.test(page) && read("src/classes-class.njk").includes('id="class-pupil-done"'),
    "each row says whether the work is done, and so does the pupil's sheet");
}

/* The class page follows the lesson (plans/classes.md, C1): a read every
   half minute while the page is looked at, one when it comes back, none
   while it is hidden, and a longer wait after two failures. */
{
  chk(J([0, 1, 2, 3, 4, 5, 9].map(waitAfter)) === J([30, 30, 60, 120, 240, 300, 300].map((s) => s * 1000)), "after two failures the wait doubles, to five minutes at most");
  let timer = null, turned = null, reads = 0, fails = false;
  const doc = { visibilityState: "visible", addEventListener: (n, f) => { turned = f; } };
  follow(async () => { reads++; if (fails) throw new Error("down"); }, { doc, later: (f, ms) => (timer = { f, ms }), cancel: () => { timer = null; } });
  const tick = async () => { const t = timer; timer = null; await t.f(); };
  const first = timer.ms;
  await tick();
  fails = true;
  await tick();
  const once = timer.ms;
  await tick();
  const twice = timer.ms;
  doc.visibilityState = "hidden"; turned();
  const quiet = timer === null;
  fails = false; doc.visibilityState = "visible"; turned();
  await new Promise((r) => setTimeout(r, 0));
  chk(first === 30_000 && once === 30_000 && twice === 60_000 && quiet && reads === 4 && timer && timer.ms === 30_000, "it reads while looked at, stops when hidden and reads at once on return", J({ first, once, twice, quiet, reads }));
  const page = read("src/assets/js/pages/classes-page.js");
  chk(/follow\(\(\) => .*read\(\)\)\);/.test(page) && !/\$\("#class-pupils"\)\.replaceChildren/.test(page), "the class page follows, and keeps the rows that did not change");
}

/* The small faults of C1. */
{
  chk(["QTR-482O", "QTR 4820", "qtr1827", "lTR-4827", "ITR4827"].every((c) => normalizeCode(c) === null && miswritten(c)) && !miswritten("QTR-4827") && !miswritten("QTR-482"),
    "a code with a 0, a 1, an I, an L or an O is named as that mistake");
  chk(read("src/assets/js/pages/class-join-page.js").includes("miswritten(input.value) ? WORDS.miswritten : WORDS.notACode") && read("src/classes-join.njk").includes('placeholder="Such as QTR-4827"'),
    "Join a class says so, and its sample code does not look filled in");
  chk(read("src/classes-class.njk").includes('id="class-undo"') && /m\.renameClass\(id, was\)/.test(read("src/assets/js/pages/classes-page.js")), "Another name has an Undo");
  chk(/#class-view:not\(\[hidden\]\),#family-view:not\(\[hidden\]\)\{[^}]*gap:/.test(read("src/assets/css/partials/components/grouped-list.css")), "the groups of a class and a family keep the list's gap");
  chk(["classes", "classes-class"].every((n) => /you\.signedOut\("[^"]+", "\/classes\/(class\/)?"\)/.test(read(`src/${n}.njk`))) && /\?from=\{\{ from \| urlencode \}\}/.test(read("src/_includes/partials/you/macros.njk")),
    "Sign in from Classes leads back");
}

/* The address and the code for the class. */
{
  const tpl = read("src/classes-class.njk"), page = read("src/assets/js/pages/classes-page.js"), join = read("src/assets/js/pages/class-join-page.js");
  chk(/set joinHost = site\.url \| replace/.test(tpl) && !/guerillatype\.com/.test(tpl) && tpl.includes('data-join="{{ site.url }}/join/"') && tpl.includes('id="class-large"') && /\?code=\$\{data\.code\}/.test(page),
    "the class's page shows the address from the site's own, copies a link with the code, and shows both large");
  chk(/query\.get\("code"\)/.test(join) && /history\.replaceState/.test(join) && /form\.requestSubmit\(\)/.test(join), "that link fills the box, finds the class and takes the code out of the address");
}

/* ================================================================ B */
console.log("\n## B. The account service");
{
  const svc = read("workers/api/src/social/classes.ts");
  const index = read("workers/api/src/index.ts");
  const routes = ['pathname === "/classes") return classes.list', 'pathname === "/classes") return classes.create', 'pathname === "/classes/find") return classes.find(request, env)',
    'pathname === "/classes/join") return classes.join(request, env)', 'pathname === "/pupils/me") return classes.putMe(request, env)', 'pathname === "/pupils/me") return classes.leave(request, env)',
    'oneClass && m === "GET") return classes.get', 'oneClass && m === "DELETE") return classes.close', 'classWork && m === "PUT") return classes.setWork', 'classWork && m === "DELETE") return classes.clearWork',
    'classPupil && m === "DELETE") return classes.removePupil', 'className && m === "POST") return classes.rename'];
  chk(routes.every((r) => index.includes(r)), "the teacher's routes and the pupil's, which get no session", routes.filter((r) => !index.includes(r)).join(" | "));
  chk(/if \(body\.adult !== true\) throw new HttpError\(400, "not_adult"/.test(svc), "a class needs the box ticked (S.2 A)");
  const pupilFns = ["find", "join", "putMe", "leave"].map((n) => (new RegExp(`export async function ${n}\\([^)]*\\)[^{]*\\{([\\s\\S]*?)\\n\\}`).exec(svc) || [])[1] || "");
  chk(pupilFns.every((b) => b && !/requireUser|optionalUser|readSession/.test(b)), "a pupil's routes read no session (S.3 A)");
  chk(/checkSummary\(body\.summary, CLASS_FIELDS\)/.test(svc) && /bad_summary/.test(svc), "the service keeps a summary only as checkSummary has it");
  chk(/DELETE FROM class_pupils WHERE id = \?`\)\.bind\(id\)\.run\(\);\s*return new Response\(null, \{ status: 204/.test(svc), "leaving deletes the pupil's row at once (S.6 A)");
  chk(/KEEP_DAYS \* DAY_MS/.test(svc) && read("workers/api/src/sweep.ts").includes("sweepClasses(env, GAMES_BATCH)"), "the sweep deletes a class a year after its last visit (S.6 A)");
  chk(!/putNotice|putAsk|spendSend|INSERT INTO notices|INSERT INTO messages|sendMail|sendEmail/.test(svc), "nothing in it sends a notice, an ask or a message");
  const mig = read("workers/api/migrations/0047_classes.sql");
  chk(/CREATE TABLE IF NOT EXISTS classes/.test(mig) && /CREATE TABLE IF NOT EXISTS class_pupils/.test(mig) && !/^\s*(ALTER|DROP|DELETE)\b/im.test(mig), "migration 0047 only adds its two tables, which the Worker also makes on first use");
  chk(/ensureClasses/.test(svc) && /CREATE TABLE IF NOT EXISTS classes/.test(svc), "the Worker makes them on first use");
}

/* ================================================================ C */
console.log("\n## C. The site");
{
  for (const [f, url] of [["src/classes.njk", "/classes/"], ["src/classes-class.njk", "/classes/class/"], ["src/classes-join.njk", "/classes/join/"]]) {
    const tpl = read(f);
    chk(tpl.includes(`permalink: (data) => (data.site && data.site.accounts && data.site.accounts.enabled ? "${url}" : false)`), `${url} is built only with accounts`);
  }
  chk(!read("src/classes-join.njk").includes("data-account-root") && !read("src/classes-join.njk").includes("you.signedOut"), "Join a class asks nobody to sign in");
  const nav = read("src/_data/navigation.js");
  chk(/label: "Teams"[^\n]*\n[\s\S]*?\{ label: "Classes", href: "\/classes\/"/.test(nav), "a Classes row in Learn's Together group, after Teams (release 76, S.7 A; Learn's since release 125)");
  const groups = read("src/groups.njk");
  chk(!groups.includes('id="groups-classes"'), "Camps has no row of its own to Classes: the menu has it");
  chk(["src/classes-class.njk", "src/classes-join.njk"].every((p) => /you\.itemTitle\(/.test(read(p)) && !/hideBreadcrumbs/.test(read(p))), "a class and joining one go back to Classes by the breadcrumb");
  const main = read("src/assets/js/main.js");
  const send = read("src/assets/js/social/place-send.js");
  chk(/inClass = roomIn\("class", "tt:classes"\)/.test(main) && /if \(inClass \|\| inFamily\) \{[\s\S]*?class-work-card\.js[\s\S]*?place-send\.js[\s\S]*?\n  \}\n/.test(main)
    && /import\("\.\/class-place\.js"\)/.test(send) && /gt:run-recorded/.test(send),
    "the card on Practice and the summary after a run load only with a place kept");
  const meta = main.indexOf("if (document.querySelector('meta[name=\"gt-api\"]')) {");
  chk(meta > 0 && main.indexOf("inClass") > meta, "and only in the build with accounts");
  const acct = read("src/you-account.njk");
  chk(acct.indexOf('id="signin-age"') > 0 && acct.indexOf('id="signin-age"') < acct.indexOf('id="signin-google"') && acct.includes("Are you 13 or older?")
    && acct.includes("Yes, I am 13 or older") && acct.includes("I keep only your answer, never your birth date."), "the age question comes before an account is made (S.1 A)");
  /* Release 295: Account's notes are one clause each, and what they dropped is in the i box. */
  chk(acct.includes('id="post-runs-note">Off: runs are not sent and do not count.</p>') && acct.includes("Without an account, your progress stays in this browser, and a class code still works.") && acct.includes("Free, with no password and a codename made for you.") && acct.includes("Your public page, with your codename and results, starts on; turn it off under You, Your public page.")
    && /entries already on a board stay until you remove them/.test(acct.slice(acct.indexOf('you.help("account-help"'))), "Account's notes are one clause each, and the i box keeps that entries on a board stay");
  const css = read("src/assets/css/partials/pages/profile.css");
  chk(/html\[data-signin="new"\]:not\(\[data-age13="yes"\]\) \.signin-ways\{display:none\}/.test(css), "and the ways to make one show only after Yes");
  const priv = squash(read("src/privacy.md"));
  const block = (/\{% if site\.accounts\.enabled %\}<h2 id="classes">Classes<\/h2>([^]*?)\{% endif %\}/.exec(priv) || [])[1] || "";
  const missing = PRIVACY.filter((s) => !priv.includes(s));
  chk(block && !missing.length, "the privacy page's part on classes is as pinned, with accounts only", missing.join(" | "));
  const guide = squash(competeParts("accounts", "classes")).replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  chk(GUIDE.every((s) => guide.includes(s)), "the guide's sentences are as pinned", GUIDE.filter((s) => !guide.includes(s)).join(" | "));
  const entry = read("src/changelog/release-75.md");
  chk(/^accounts: true$/m.test(entry) && /^order: 91$/m.test(entry) && /^release: 75$/m.test(entry), "75's entry on What's new is about accounts, order 91");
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
  const text = (html) => squash(html.replace(/<[^>]+>/g, " ")
    .replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/[‘’]/g, "'")).replace(/ ([,.;:])/g, "$1");
  const guide = text(site(GUIDE_ALL_FILE));
  const priv = text(site("privacy/index.html"));
  const pages = ["classes/index.html", "classes/class/index.html", "classes/join/index.html"];
  if (!API) {
    chk(pages.every((p) => !existsSync(join(SITE, p))), "no class page");
    chk(!/\bclass(es)?\b/i.test(priv.replace(/class="[^"]*"/g, "")) && !/Join a class|13 or older/.test(guide), "the guide and the privacy page say nothing of classes or the age question");
  } else {
    chk(pages.every((p) => existsSync(join(SITE, p))), "the three pages are built");
    chk(PRIVACY.every((s) => priv.includes(s)), "the privacy page's sentences are there", PRIVACY.filter((s) => !priv.includes(s)).join(" | "));
    chk(GUIDE.every((s) => guide.includes(s)), "and the guide's", GUIDE.filter((s) => !guide.includes(s)).join(" | "));
    const acct = site("you/account/index.html");
    chk(/id="?signin-age-yes"?/.test(acct) && /id="?signin-age-no"?/.test(acct), "the account page asks the age question");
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
  const PLACE_KEY = "tt:classes";

  if (!API) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const r = await p.goto(`${B}/classes/`, { waitUntil: "load" });
    chk(!r || r.status() === 404 || !(await p.$("#classes-list")), "no Classes page");
    await p.evaluate((k) => localStorage.setItem(k, JSON.stringify({ v: 1, places: { default: { pupil: "p".repeat(16), key: "k".repeat(43), name: "Quiet Otters", me: "Amber Heron", work: { id: "w".repeat(16), at: "2026-01-01T00:00:00Z", work: { kind: "training" } } } } })), PLACE_KEY);
    const asked = [];
    p.on("request", (q) => { if (/pupils|classes/.test(q.url())) asked.push(q.url()); });
    await p.goto(`${B}/practice/`, { waitUntil: "load" });
    await p.waitForTimeout(800);
    chk(!(await p.$("#class-work")) && !asked.length, "a place kept loads nothing on Practice, and asks nothing", J(asked));
    await ctx.close();
  } else {
    const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
    const ME = { id: "u-1", handle: "QuietOtter123" };
    const session = () => JSON.stringify({ user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });
    async function open(handler, { signedIn = true, url = "/classes/", init = null } = {}) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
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
        const req = { method: r.request().method(), path: u.pathname, body, cookie: r.request().headers().cookie || null, credentials: null };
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
      /* The page's script can still be loading after the page's load on
         a busy machine, and a press before it is lost. */
      await p.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
      return { ctx, p, asked };
    }

    /* Sign in asks nothing and makes no account; Create an account asks
       the age question (S.1 A; release 953). */
    {
      const { ctx, p } = await open(() => null, { signedIn: false, url: "/you/account/" });
      await p.waitForTimeout(500);
      const vis = (sel) => p.isVisible(sel);
      chk(await vis("#signin-google") && await vis("#signin-email") && !(await vis("#signin-age-yes")) && !(await vis(".signin-lead")), "signed out, Account opens on Sign in, with the ways at once and no question");
      chk((await vis("#signin-passkey")) === (await p.evaluate(() => "PublicKeyCredential" in window)), "with a passkey among them where the browser has them");
      const goes = async () => { let to = ""; await p.route("**/auth/login**", (r) => { to = r.request().url(); r.fulfill({ status: 204 }); }); await p.click("#signin-google"); for (let i = 0; i < 40 && !to; i++) await p.waitForTimeout(100); await p.unroute("**/auth/login**"); return new URL(to || "http://none/"); };
      chk((await goes()).searchParams.get("only") === "1", "and it tells the service to make no account");
      await p.click('#signin-which [data-signin="new"]');
      chk(await vis("#signin-age-yes") && await vis("#signin-age-no") && await vis(".signin-lead") && !(await vis("#signin-google")) && !(await vis("#signin-email")), "Create an account asks whether you are 13 or older before any way to make one");
      await p.click("#signin-age-yes");
      chk(await vis("#signin-google") && await vis("#signin-email") && !(await vis("#signin-age-yes")), "Yes shows the ways to sign in");
      chk(!(await vis("#signin-passkey")), "and no passkey, which cannot make an account");
      chk((await p.evaluate(() => localStorage.getItem("tt:age13"))) === "yes", "and keeps only the answer");
      chk(!(await goes()).searchParams.has("only"), "and now an account may be made");
      await p.goto(p.url().split("?")[0] + "?new=1", { waitUntil: "load" });
      await p.reload({ waitUntil: "load" });
      await p.waitForTimeout(300);
      chk(!(await vis("#signin-age-yes")) && await vis("#signin-google"), "asked once: the next visit goes straight to the ways");
      await ctx.close();
    }
    {
      const { ctx, p } = await open(() => null, { signedIn: false, url: "/you/account/?new=1" });
      /* The button answers once the page's script has loaded, which on a
         busy machine can be after the page's load: press until it has. */
      for (let i = 0; i < 20 && !(await p.evaluate(() => document.documentElement.getAttribute("data-age13"))); i++) {
        await p.click("#signin-age-no");
        await p.waitForTimeout(250);
      }
      const under = await p.evaluate(() => { const e = document.getElementById("signin-under"); return e && e.offsetParent !== null ? e.textContent.replace(/\s+/g, " ").trim() : ""; });
      chk(under.startsWith("Accounts are for people 13 or older.") && under.includes("a class code still works") && !(await p.isVisible("#signin-google")) && !(await p.isVisible("#signin-email")),
        "No: accounts are for people 13 or older, and no way to sign in shows", under);
      chk((await p.getAttribute("#signin-under a", "href")) === "/classes/join/", "with Join a class, which needs no account");
      await p.click('#signin-which [data-signin="in"]');
      chk(await p.isVisible("#signin-google"), "and somebody else on this browser can still sign in");
      await ctx.close();
    }

    /* Classes, signed out and signed in. */
    {
      const { ctx, p, asked } = await open(() => null, { signedIn: false });
      await p.waitForTimeout(600);
      chk(await p.isVisible("#classes-join") && await p.isVisible("#account-signed-out") && !(await p.isVisible("#account-signed-in")), "signed out: Join a class, and the one Sign in row");
      chk(!asked.some((a) => /classes/.test(a.path)), "and nothing asked of the service", J(asked));
      await ctx.close();
    }
    {
      let made = null;
      const { ctx, p, asked } = await open((q) => {
        if (q.method === "GET" && q.path === "/classes") return { body: { classes: [{ id: "c1", name: "Quiet Otters", code: "QTR-4827", pupils: 3, work: null, done: 0 }], max: 10 } };
        if (q.method === "POST" && q.path === "/classes") { made = q.body; return { status: 201, body: { id: "c2", name: "Amber Heron", code: "ABC-2345" } }; }
        if (q.method === "GET" && q.path === "/classes/c2") return { body: { id: "c2", name: "Amber Heron", code: "ABC-2345", work: null, pupils: [], max: 40 } };
        return null;
      });
      await p.waitForFunction(() => document.getElementById("classes-list")?.getAttribute("aria-busy") === "false", null, { timeout: 15000 }).catch(() => {});
      const rows = await p.$$eval("#classes-list a", (as) => as.map((a) => [a.querySelector(".glist__label").textContent, a.querySelector(".glist__value").textContent, a.getAttribute("href")]));
      chk(J(rows) === J([["Quiet Otters", "3 pupils", "/classes/class/?id=c1"]]), "signed in: your classes, a row each, with how many pupils", J(rows));
      await p.click("#classes-make");
      await p.waitForSelector("#classes-new[open]", { timeout: 5000 });
      const sees = await p.$$eval("#classes-new ul .glist__label", (ls) => ls.map((l) => l.textContent));
      chk(J(sees) === J(["Lessons passed", "Speed and accuracy now", "Minutes typed this week", "Five weakest keys"]), "Make a class says what you will see of each pupil", J(sees));
      chk(await p.isDisabled("#classes-create"), "Make the class waits for the box (S.2 A)");
      await p.check("#classes-adult");
      chk(!(await p.isDisabled("#classes-create")), "ticked, it can be pressed");
      await Promise.all([p.waitForURL(/\/classes\/class\/\?id=c2$/, { timeout: 10000 }).catch(() => {}), p.click("#classes-create")]);
      chk(made && made.adult === true && p.url().endsWith("/classes/class/?id=c2"), "it sends that the box is ticked, and the new class opens", J(made));
      chk(!asked.some((a) => /^\/(classes|pupils)/.test(a.path) && a.method !== "GET" && a.path !== "/classes"), "nothing else is sent", J(asked));
      await ctx.close();
    }

    /* A class, as its teacher sees it (S.4 A, S.5 A). */
    {
      let work = null;
      const pupils = [
        { id: "pa", name: "Amber Otter", at: null, summary: { v: 1, lessons: 12, wpm: 31.3, acc: 94.4, mins: 25, done: "w".repeat(16), keys: [{ k: "q", acc: 81, wpm: 20.3 }, { k: ";", acc: 85, wpm: null }] } },
        { id: "pb", name: "Brisk Heron", at: null, summary: null },
      ];
      const { ctx, p } = await open((q) => {
        if (q.method === "GET" && q.path === "/classes/c1") return { body: { id: "c1", name: "Quiet Otters", code: "QTR-4827", work: work || { id: "w".repeat(16), at: "2026-11-16T10:00:00Z", work: { kind: "stage", stage: 1 } }, pupils, max: 40 } };
        if (q.method === "PUT" && q.path === "/classes/c1/work") { work = { id: "x".repeat(16), at: "2026-11-16T11:00:00Z", work: q.body.work }; return { body: { work } }; }
        return null;
      }, { url: "/classes/class/?id=c1" });
      await p.waitForSelector("#class-view:not([hidden])", { timeout: 15000 }).catch(() => {});
      const v = await p.evaluate(() => ({
        title: document.getElementById("you-title").textContent, code: document.getElementById("class-code").textContent, count: document.getElementById("class-count").textContent,
        work: document.getElementById("class-work-what").textContent, done: ((e) => { const a = e.querySelector(':scope > [aria-hidden="true"]'), w = e.querySelector(":scope > .visually-hidden"); return a && w ? a.textContent + " | " + w.textContent : e.textContent; })(document.getElementById("class-work-done")),
        rows: [...document.querySelectorAll("#class-pupils button")].map((b) => [b.querySelector(".glist__label").firstChild.textContent, b.querySelector(".glist__sub").textContent, (b.querySelector(".glist__value") || {}).textContent || ""]),
      }));
      chk(v.title === "Quiet Otters" && v.code === "QTR-4827" && v.count === "2 of 40", "the class's name, its code and how many pupils", J(v));
      chk(v.work === "Stage 1: Home row" && v.done === "Done by 1/2 | Done by 1 of 2", "the work, and how many have done it, short on screen and in words for a screen reader", J(v));
      chk(J(v.rows) === J([["Brisk Heron", "Nothing sent yet", ""], ["Amber Otter", "12 lessons, 25 min this week", "31.30 wpm, 94%"]]), "each pupil: lessons, minutes, speed and accuracy, and no run (S.4 A), those still to do the work first", J(v.rows));
      const marks = await p.$$eval("#class-pupils .class-done", (ms) => ms.map((m) => [m.textContent, !!m.querySelector("svg")]));
      chk(J(marks) === J([["Not done", false], ["Done", true]]), "and each row says whether the work is done", J(marks));
      await p.click('#class-pupils button[data-pupil="pa"]');
      await p.waitForSelector("#class-pupil[open]", { timeout: 5000 });
      const keys = await p.$$eval("#class-pupil-keys li", (ls) => ls.map((l) => l.textContent.replace(/\s+/g, " ").trim()));
      chk(J(keys) === J(["q81% accurate, 20.30 wpm", ";85% accurate"]), "a pupil's row opens their weakest keys", J(keys));
      await p.click("#class-pupil [data-closes]");
      await p.click("#class-large-open");
      await p.waitForSelector("#class-large[open]", { timeout: 5000 });
      const big = await p.evaluate(() => ({ code: document.getElementById("class-large-code").textContent, w: document.getElementById("class-large").getBoundingClientRect().width, h: document.getElementById("class-large").getBoundingClientRect().height }));
      chk(big.code === "QTR-4827" && Math.round(big.w) === 390 && Math.round(big.h) === 844, "Show large fills the screen with the code", J(big));
      await p.keyboard.press("Escape");
      chk(!(await p.$("#class-large[open]")), "and Escape closes it");
      await p.click("#class-work-open");
      await p.waitForSelector("#work-sheet[open]", { timeout: 5000 });
      const kinds = await p.$$eval("#work-kind option", (os) => os.map((o) => o.textContent));
      chk(J(kinds) === J(["New keys", "A lesson stage", "A test", "Training", "Adaptive practice"]), "Set work offers new keys, a lesson stage, a test, Training and adaptive practice", J(kinds));
      await p.selectOption("#work-kind", "test");
      await p.selectOption("#work-test", { label: "A 25-word test" });
      await p.click("#work-set");
      await p.waitForFunction(() => document.getElementById("class-work-what").textContent === "A 25-word test", null, { timeout: 10000 }).catch(() => {});
      chk(work && J(work.work) === J({ kind: "test", mode: "words", n: 25 }), "Set the work sends one piece of work", J(work));
      chk((await p.evaluate((id) => { const e = document.getElementById(id), a = e.querySelector(':scope > [aria-hidden="true"]'), w = e.querySelector(":scope > .visually-hidden"); return a && w ? a.textContent + " | " + w.textContent : e.textContent; }, "class-work-done")) === "Done by 0/2 | Done by 0 of 2", "and new work starts the count again");
      await ctx.close();
    }

    /* A pupil joins with no account (S.3 A). */
    const WORK = { id: "w".repeat(16), at: "2026-11-16T10:00:00Z", work: { kind: "training" } };
    {
      let found = null, joined = null;
      const puts = [];
      const { ctx, p, asked } = await open((q) => {
        if (q.method === "POST" && q.path === "/classes/find") { found = q.body; return q.body.code === "QTR-4827" ? { body: { name: "Quiet Otters" } } : { status: 404, body: { error: "no_class", message: "No class has that code. Check it with your teacher." } }; }
        if (q.method === "POST" && q.path === "/classes/join") { joined = q.body; return { status: 201, body: { pupil: "p".repeat(16), key: "k".repeat(43), name: "Quiet Otters", me: "Amber Otter", work: WORK } }; }
        if (q.method === "PUT" && q.path === "/pupils/me") { puts.push(q.body); return { body: { name: "Quiet Otters", me: "Amber Otter", work: WORK } }; }
        return null;
      }, { signedIn: false, url: "/classes/join/" });
      /* Release 295: what the teacher sees is a short list of chips under
         "Your teacher sees:", a real list a screen reader reads as one, and the
         rest (nothing they type, nobody else) is in the i box. */
      const sees = await p.evaluate(() => { const l = document.querySelector("#join-sees ul"); return { head: document.getElementById("join-sees-h").textContent.trim(), labelled: l.getAttribute("aria-labelledby") === "join-sees-h", items: [...l.children].map((x) => x.textContent.trim()) }; });
      chk(sees.head === "Your teacher sees:" && sees.labelled && J(sees.items) === J(["Lessons passed", "Speed and accuracy", "Minutes this week", "Five weakest keys"]), "the pupil is told what the teacher will see, before joining, as a short labelled list", J(sees));
      chk(await p.evaluate(() => { const d = document.getElementById("join-help"); return /Nothing you type, and nobody else in the class/.test(d.textContent); }), "the i box holds the rest: nothing they type, and nobody else in the class");
      await p.goto(`${B}/classes/join/?code=QTR-4827`, { waitUntil: "load" });
      await p.waitForSelector("#join-found:not([hidden])", { timeout: 5000 }).catch(() => {});
      chk((await p.inputValue("#join-code")) === "QTR-4827" && found && found.code === "QTR-4827" && !p.url().includes("code="), "a link with the code finds the class, and the code leaves the address", p.url());
      found = null;
      await p.fill("#join-code", "zzz 9999");
      await p.click("#join-find");
      await p.waitForFunction(() => !document.getElementById("join-status").hidden, null, { timeout: 5000 }).catch(() => {});
      chk((await p.textContent("#join-status")) === "No class has that code. Check it with your teacher.", "a wrong code is said plainly");
      await p.fill("#join-code", "qtr 4827");
      await p.click("#join-find");
      await p.waitForSelector("#join-found:not([hidden])", { timeout: 5000 }).catch(() => {});
      chk(found && found.code === "QTR-4827" && (await p.textContent("#join-go")).trim() === "Join Quiet Otters", "the code finds the class, and Join names it", J(found));
      await p.click("#join-go");
      await p.waitForSelector("#join-place:not([hidden])", { timeout: 10000 }).catch(() => {});
      chk(joined && J(joined) === J({ code: "QTR-4827" }), "Join sends the code and nothing else", J(joined));
      const kept = await keptIn(p, "class");
      chk(kept && kept.key === "k".repeat(43), "the profile open keeps the key, and so does every device of its account", J(kept));
      chk((await p.textContent("#join-class-name")) === "Quiet Otters" && (await p.textContent("#join-me")) === "Amber Otter" && (await p.textContent("#join-work-what")) === "Training: letter practice",
        "the page shows the class, the pupil's name in it, and the work");
      const put = puts[0];
      chk(put && put.pupil === "p".repeat(16) && put.key === "k".repeat(43) && put.summary && J(Object.keys(put.summary).sort()) === J([...CLASS_FIELDS].sort()), "the browser sends the summary, and only the summary", J(put));
      chk(asked.every((a) => !a.cookie), "a pupil's requests carry no cookie", J(asked.map((a) => a.cookie)));

      /* The card on Practice (S.5 A). */
      await p.goto(`${B}/practice/`, { waitUntil: "load" });
      await p.waitForSelector("#class-work", { timeout: 10000 }).catch(() => {});
      const c = await p.evaluate(() => {
        const s = document.getElementById("class-work");
        if (!s) return null;
        const host = document.querySelector(".practice-page");
        return { h: s.querySelector("h2").textContent, cls: s.querySelector(".class-work__class").textContent, what: s.querySelector(".class-work__what").textContent,
          go: s.querySelector("a").textContent, href: s.querySelector("a").getAttribute("href"), top: host && host.children[1] === s };
      });
      chk(c && c.h === "From your class" && c.cls === "Quiet Otters" && c.what === "Training: letter practice. Your teacher set it." && c.go === "Start it" && c.href === "/practice/?mode=letters",
        "Practice shows the work at its top, with Start it", J(c));
      chk(c && c.top, "above the test");
      await p.goto(`${B}/practice/?mode=letters`, { waitUntil: "load" });
      await p.waitForTimeout(600);
      chk(!(await p.$("#class-work")), "and not over the work it started");
      await p.goto(`${B}/classes/join/`, { waitUntil: "load" });
      await p.waitForSelector("#join-place:not([hidden])", { timeout: 10000 }).catch(() => {});
      let left = null;
      await p.unroute(`${API}/**`);
      await p.route(`${API}/**`, async (r) => {
        if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        if (r.request().method() === "DELETE") { left = r.request().postDataJSON(); return r.fulfill({ status: 204, headers: cors }); }
        return r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: J({ name: "Quiet Otters", me: "Amber Otter", work: WORK }) });
      });
      await p.click("#join-leave");
      await p.waitForSelector("#confirm-modal[open]", { timeout: 5000 });
      await p.fill("#confirm-modal [data-typed-input]", "leave");
      await p.click("#confirm-modal [data-ok]");
      await p.waitForSelector("#join-form-box:not([hidden])", { timeout: 10000 }).catch(() => {});
      chk(left && left.pupil === "p".repeat(16) && left.key === "k".repeat(43), "Leave the class, after a typed word, sends the key to leave", J(left));
      chk((await keptIn(p, "class")) === null && (await p.textContent("#join-status")) === "You left the class. Your numbers are deleted.", "and the place is forgotten here");
      await ctx.close();
    }

    /* A computer two pupils use in turn: each has a place of their own,
       a run by each goes under the right one, and the first can go back. */
    {
      const PUPILS = [
        { pupil: "a".repeat(16), key: "x".repeat(43), me: "Amber Otter" },
        { pupil: "b".repeat(16), key: "y".repeat(43), me: "Brisk Heron" },
      ];
      let joins = 0;
      const puts = [], gone = [];
      const { ctx, p } = await open((q) => {
        if (q.path === "/classes/find") return { body: { name: "Quiet Otters" } };
        if (q.path === "/classes/join") return { status: 201, body: { ...PUPILS[joins++], name: "Quiet Otters", work: WORK } };
        if (q.path === "/pupils/me" && q.method === "PUT") {
          puts.push(q.body);
          const who = PUPILS.find((x) => x.pupil === q.body.pupil && x.key === q.body.key);
          return who ? { body: { name: "Quiet Otters", me: who.me, work: WORK } } : { status: 404, body: { error: "gone" } };
        }
        if (q.method === "DELETE") gone.push(q.body);
        return null;
      }, { signedIn: false, url: "/classes/join/" });
      const profiles = () => p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles") || "[]").map((x) => {
        const r = x.memberships && x.memberships.class;
        return { id: x.id, name: x.name, runs: (x.sessions || []).length, pupil: (r && !r.left && r.place && r.place.pupil) || null, me: (r && r.place && r.place.me) || null, sync: x.sync || null };
      }));
      const of = async (n) => (await profiles()).find((x) => x.pupil === PUPILS[n].pupil) || {};
      const join = async () => {
        await p.fill("#join-code", "QTR-4827");
        await p.click("#join-find");
        await p.waitForSelector("#join-found:not([hidden])", { timeout: 10000 });
        await p.click("#join-go");
        await p.waitForSelector("#join-place:not([hidden])", { timeout: 10000 });
      };
      const run = async () => {
        await p.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "load" });
        await p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 30000 });
        await p.waitForTimeout(400);
        await p.focus("#tt-input");
        const t = await p.evaluate(() => { const x = window.__tt.target; return Array.isArray(x) ? x.join(" ") : String(x); });
        const had = (await profiles()).reduce((n, x) => n + x.runs, 0), sent = puts.length;
        /* At a pace a person types: a run faster than anyone's is kept
           out of the numbers (stats/class-summary.js, suspect). */
        for (let i = 0; i < t.length; i++) { await p.keyboard.type(t[i]); await p.waitForTimeout(80 + (i * 37) % 60); }
        await p.waitForFunction((n) => JSON.parse(localStorage.getItem("tt:profiles") || "[]").reduce((k, x) => k + (x.sessions || []).length, 0) > n, had, { timeout: 15000 }).catch(() => {});
        /* The page put away: a second run within five minutes goes then. */
        await p.waitForTimeout(500);
        await p.evaluate(() => window.dispatchEvent(new Event("pagehide")));
        for (let i = 0; i < 100 && puts.length === sent; i++) await p.waitForTimeout(100);
        return puts.slice(sent);
      };

      await join();
      const whose = await p.textContent("#join-whose");
      chk(/^This is Amber Otter's place\. /.test(whose) && await p.isVisible("#join-not-you") && (await p.textContent("#join-not-you")).trim() === "Not you?" && await p.evaluate(() => document.getElementById("join-not-you").tagName === "BUTTON"),
        "the page says whose place it is, with Not you? beside the name, a real button", whose);
      const r1 = await run();
      chk(r1.length && r1.every((x) => x.pupil === PUPILS[0].pupil) && r1[r1.length - 1].summary.wpm > 0, "the first pupil's run is sent under the first pupil", J(r1));

      /* The card on Practice, and a new profile for the next pupil. */
      await p.goto(`${B}/practice/`, { waitUntil: "load" });
      await p.waitForSelector("#class-work-not-you", { timeout: 10000 }).catch(() => {});
      const me = await p.evaluate(() => (document.querySelector("#class-work .class-work__me span") || {}).textContent);
      chk(me === "Typing as Amber Otter.", "the class's card on Practice says who is typing, with Not you? beside it", me);
      const first = await of(0);
      await p.click("#class-work-not-you");
      await p.waitForURL("**/classes/join/", { timeout: 15000 }).catch(() => {});
      await p.waitForSelector("#join-form-box:not([hidden])", { timeout: 10000 }).catch(() => {});
      await p.waitForFunction(() => !document.getElementById("join-status").hidden, null, { timeout: 5000 }).catch(() => {});
      const two = await profiles();
      chk(p.url().endsWith("/classes/join/") && await p.isVisible("#join-form") && !(await p.isVisible("#join-place")) && /new profile, for you/.test(await p.textContent("#join-status")),
        "Not you? opens a new profile, and Join a class shows its form", J(two));
      chk(two.length === 2 && J(await of(0)) === J(first) && !gone.length, "the first pupil's profile, place and runs are as they were, and nothing is deleted", J([first, two, gone]));
      chk(two.some((x) => !x.pupil && x.sync && x.sync.mode === "local"), "the new profile stays in this browser, whoever signs in", J(two));

      await join();
      chk((await p.textContent("#join-me")) === "Brisk Heron", "the second pupil joins with a name of their own", await p.textContent("#join-me"));
      const r2 = await run();
      const [a, b] = [await of(0), await of(1)];
      chk(r2.length && r2.every((x) => x.pupil === PUPILS[1].pupil && x.key === PUPILS[1].key) && a.runs === first.runs && b.runs === 1, "the second pupil's run is sent and kept under the second, and the first's are as they were", J([r2.map((x) => x.pupil), a, b]));

      /* Back to the first: the sheet lists each by the name in the class. */
      await p.goto(`${B}/classes/join/`, { waitUntil: "load" });
      await p.waitForSelector("#join-place:not([hidden])", { timeout: 10000 });
      await p.click("#join-not-you");
      await p.waitForSelector("#not-you-sheet[open]", { timeout: 5000 }).catch(() => {});
      const rows = await p.$$eval("#not-you-list .glist__row", (bs) => bs.map((x) => [...x.querySelector(".glist__label").childNodes].map((n) => n.textContent).join(" / ")));
      chk(J(rows) === J(["Amber Otter / Quiet Otters", "Someone new / Join with the code from your teacher"]), "with several profiles, a sheet names each pupil, and Someone new", J(rows));
      await p.click("#not-you-list .glist__row");
      await p.waitForFunction(() => { const e = document.getElementById("join-me"); return e && e.textContent === "Amber Otter"; }, null, { timeout: 15000 }).catch(() => {});
      chk((await p.textContent("#join-me")) === "Amber Otter" && (await of(1)).me === "Brisk Heron" && (await of(0)).me === "Amber Otter", "choosing the first opens the first's own place, and the second keeps theirs", J(await profiles()));
      const r3 = await run();
      chk(r3.length && r3.every((x) => x.pupil === PUPILS[0].pupil) && (await of(0)).runs === first.runs + 1 && (await of(1)).runs === 1, "and the first's next run goes under the first again", J([r3.map((x) => x.pupil), await profiles()]));

      /* An answer that comes back after the profile has changed. */
      const late = await p.evaluate(async () => {
        const place = await import("/assets/js/social/class-place.js");
        const prof = await import("/assets/js/profiles.js");
        const from = prof.getActiveId();
        const other = prof.getProfiles().find((x) => x.id !== from).id;
        const sent = place.sendSummary();
        prof.setActiveId(other);
        await sent;
        const names = prof.getProfiles().map((x) => [x.id === from, x.memberships.class.place.me]);
        prof.setActiveId(from);
        return names;
      });
      chk(J(late.sort()) === J([[false, "Brisk Heron"], [true, "Amber Otter"]]), "an answer that comes after another pupil has begun still goes to the one who sent it", J(late));

      /* A new pupil who already has a place here: from the form. */
      await p.goto(`${B}/classes/join/`, { waitUntil: "load" });
      await p.waitForSelector("#join-place:not([hidden])", { timeout: 10000 });
      await p.click("#join-not-you");
      await p.locator("#not-you-list .glist__row").last().click();
      await p.waitForSelector("#join-others:not([hidden])", { timeout: 15000 }).catch(() => {});
      const n3 = (await profiles()).length;
      await p.click("#join-others-open");
      const names = await p.$$eval("#not-you-list .glist__row", (bs) => bs.map((x) => x.querySelector(".glist__label").firstChild.textContent));
      chk(n3 === 3 && J(names) === J(["Amber Otter", "Brisk Heron"]), "on the form, a pupil already in a class here can choose their name", J([n3, names]));
      await p.locator("#not-you-list .glist__row").nth(1).click();
      await p.waitForSelector("#join-place:not([hidden])", { timeout: 15000 }).catch(() => {});
      await p.click("#join-not-you");
      const again = await p.$$eval("#not-you-list .glist__row", (bs) => bs.map((x) => x.querySelector(".glist__label").firstChild.textContent));
      await p.locator("#not-you-list .glist__row").last().click();
      await p.waitForSelector("#join-form-box:not([hidden])", { timeout: 15000 }).catch(() => {});
      chk(J(again) === J(["Amber Otter", "Someone new"]) && (await profiles()).length === 3, "a new profile nobody used is opened again, not made twice, and is not listed", J([again, (await profiles()).length]));
      await ctx.close();
    }

    /* A class that was closed. */
    {
      const place = { v: 1, places: { default: { pupil: "p".repeat(16), key: "k".repeat(43), name: "Quiet Otters", me: "Amber Otter", work: WORK } } };
      const { ctx, p } = await open((q) => (q.path === "/pupils/me" ? { status: 404, body: { error: "gone", message: "This class was closed, or you were taken out of it." } } : null),
        { signedIn: false, url: "/classes/join/", init: `localStorage.setItem(${J(PLACE_KEY)}, ${J(J(place))})` });
      await p.waitForFunction(() => !document.getElementById("join-status").hidden, null, { timeout: 10000 }).catch(() => {});
      chk((await p.textContent("#join-status")) === "Quiet Otters was closed, or you were taken out of it. Your numbers there are deleted." && await p.isVisible("#join-form") && (await keptIn(p, "class")) === null && (await p.evaluate((k) => localStorage.getItem(k), PLACE_KEY)) === null,
        "a class that was closed says so, and forgets the place");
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
      chk(await p.locator("#groups-classes").count() === 0, "Camps draws no row to Classes: the menu has it");
      await ctx.close();
    }
    {
      const { ctx, p } = await open(() => null, { signedIn: false, url: "/classes/join/" });
      await p.fill("#join-code", "QTR-4827");
      await p.click("#join-find");
      await p.waitForFunction(() => !document.getElementById("join-status").hidden, null, { timeout: 5000 }).catch(() => {});
      chk((await p.textContent("#join-status")) === "This is not ready yet. Try again later." && !(await p.isVisible("#join-found")), "a service from before release 75: not ready, said plainly");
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
