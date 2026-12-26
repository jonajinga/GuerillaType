#!/usr/bin/env node
/* check-shared-achievements: release 62, Shared achievements
   (plans/social.md, section 6, 62; plans/boards.md, "Release 62, shared
   achievements"; social/shared-achievements.js, stats/together-view.js,
   the Worker's src/social/shared.ts). The account service's side, run
   against a real database (both earn once, at one moment, from a duel
   both finished or a book both typed after joining, and nothing taken
   away), is tested in workers/api/test/shared-achievements.test.ts.

   Node, always:
     A. The catalog: four achievements (62.2 A), each id and name once
        and none a name of the profile's own catalog, each description
        one sentence to "you" with its condition. Ten duels means ten
        with the same friend (62.3 A); a book counts only when both
        typed it after they joined; a whole chapter and a whole book
        are worked out from the typed marks.
     B. The words: the line on a duel's result and in the inbox (62.1
        A); a friend's group shows all four with how far along while
        you are friends, and only what was earned for a former friend
        (62.4 A).
     C. The account service, read: both rows in one batch with one time,
        and a second earning a no-op; a duel counted once, by the run
        that finishes it, and every kind of duel (62.5); earning only
        from a duel's finishing run and a book's progress; no route,
        sweep or block deletes an earned one, and a deleted friend's
        rows stay as a former friend's.
     D. The site: the section is only in the build with accounts; the
        duel's result says what was earned; the inbox names it, with
        Open; the guide and the privacy page say what is kept, as pinned
        here (a sentence a gate pins changes with the gate); 62's entry
        on What's new is about accounts.
   The build (when _site is there), in whichever mode it was made:
     E. Accounts off: no Together section, and no word of achievements
        together in the guide or on the privacy page. Accounts on: the
        section, hidden, and the guide's and the privacy page's
        sentences.
   Browser (BASE_URL, accounts on; the service is answered by the gate
   itself):
     F. Signed out, Achievements shows no Together and asks nothing of
        the service. Signed in: a group for each friend, "Together with"
        the handle, all four with "Earned <date>", "4 of 10" and "Not
        yet"; a former friend's group with only what was earned. A
        service from before release 62 (404), or no friend: no section.
        The inbox's notice reads "You and <handle> earned First duel."
        with Open to the section.

   Usage: node scripts/check-shared-achievements.mjs
          BASE_URL=http://localhost:8765 node scripts/check-shared-achievements.mjs */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  SHARED_ACHIEVEMENTS, SHARED_IDS, bookAchievements, duelAchievements, earnedLine, groupRows, togetherTitle, wholeTimes,
} from "../src/assets/js/social/shared-achievements.js";
import { ACHIEVEMENTS } from "../src/assets/js/engine/achievements.js";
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

/* The sentences the guide and the privacy page hold, accounts on. */
const GUIDE = [
  "Two friends earn {{ achievementFamilies.shared }} achievements together, and both of you earn one at the same moment.",
  "A chapter or a book counts once each of you has typed every paragraph of it after you both joined the book.",
  "The one who finishes a duel sees it on the result, and the other gets a notice in the inbox. For a book, both get one.",
  "### If you stop being friends\n\nNothing is taken away once earned.",
];
const PRIVACY = [
  "Four achievements are earned by two friends together:",
  "The account service keeps, for each of you, which achievement, the other account, and the time, and for the two of you how many duels you both typed.",
  "Nothing is taken away once earned: it stays if you stop being friends, without the codename if either of you blocks the other, and as a former friend's, with nothing to say whose, if the other deletes their account.",
  "When you and a friend earn one (see Achievements together), a notice tells the one who was not there; for a book typed together, it tells both of you.",
  "With it go the time you last typed a whole chapter of the book and the time you typed all of it, as your own device dates them.",
  "An achievement earned together stays until you delete your account, and the count of duels you both typed until either of you deletes their account or blocks the other.",
];

console.log("\n## A. The catalog");
{
  chk(JSON.stringify(SHARED_IDS) === '["duel-first","duel-ten","book-chapter","book-whole"]', "four achievements: First duel, Ten duels finished, A chapter side by side, A book side by side (62.2 A)", SHARED_IDS.join(" "));
  const names = SHARED_ACHIEVEMENTS.map((a) => a.name);
  chk(JSON.stringify(names) === '["First duel","Ten duels finished","A chapter side by side","A book side by side"]', "named as on the board", names.join(" | "));
  const own = new Set(ACHIEVEMENTS.map((a) => a.name.toLowerCase()));
  const ownIds = new Set(ACHIEVEMENTS.map((a) => a.id));
  chk(new Set(SHARED_IDS).size === 4 && new Set(names).size === 4 && !names.some((n) => own.has(n.toLowerCase())) && !SHARED_IDS.some((id) => ownIds.has(id)),
    "each id and name once, and none the same as one of the profile's own");
  const bad = SHARED_ACHIEVEMENTS.filter((a) => !/^[A-Z][^.!?]*\.$/.test(a.desc) || /\bPR\b|≥|\bsession\b/.test(a.desc));
  chk(!bad.length, "each description is one sentence, in the site's words", bad.map((a) => a.desc).join(" | "));
  chk(JSON.stringify([0, 1, 9, 10, 40].map((n) => duelAchievements(n))) === '[[],["duel-first"],["duel-first"],["duel-first","duel-ten"],["duel-first","duel-ten"]]',
    "a pair's count of duels reaches First duel at 1 and Ten duels finished at 10");
  const at = "2026-11-10T00:00:00.000Z", after = "2026-11-11T00:00:00.000Z", before = "2026-11-09T00:00:00.000Z";
  chk(bookAchievements({ at, aWhole: after, bWhole: null, aDone: null, bDone: null }).length === 0, "one friend's chapter alone earns nothing");
  chk(bookAchievements({ at, aWhole: before, bWhole: after, aDone: null, bDone: null }).length === 0, "a chapter typed before both joined does not count");
  chk(JSON.stringify(bookAchievements({ at, aWhole: after, bWhole: after, aDone: after, bDone: after })) === '["book-chapter","book-whole"]', "both, after joining: a chapter, and the book");
  const ch = [{ n: 2 }, { n: 1 }];
  const t = { "0:p0": { at: "2026-11-10T01:00:00.000Z" }, "0:p1": { at: "2026-11-10T03:00:00.000Z" } };
  chk(JSON.stringify(wholeTimes(t, ch)) === '{"whole":"2026-11-10T03:00:00.000Z","done":null}', "a chapter is whole when its last missing paragraph is typed", JSON.stringify(wholeTimes(t, ch)));
  chk(JSON.stringify(wholeTimes({ ...t, "1:p0": { at: "2026-11-10T02:00:00.000Z" } }, ch)).includes('"done":"2026-11-10T03:00:00.000Z"'), "and the book when every chapter is");
  chk(JSON.stringify(wholeTimes({ "0:p0": t["0:p0"] }, ch)) === '{"whole":null,"done":null}', "a paragraph missing leaves the chapter not whole");
}

console.log("\n## B. The words");
{
  chk(earnedLine(["duel-first"], "SteadyHeron208") === "You and SteadyHeron208 earned First duel.", "the line on a duel's result and in the inbox (62.1 A)", earnedLine(["duel-first"], "SteadyHeron208"));
  chk(earnedLine(["duel-first", "duel-ten"], "SteadyHeron208") === "You and SteadyHeron208 earned First duel and Ten duels finished.", "two at once, in one line");
  chk(earnedLine([], "X") === "" && earnedLine(["nope"], "X") === "", "nothing earned, nothing said");
  chk(togetherTitle("SteadyHeron208") === "Together with SteadyHeron208" && togetherTitle(null) === "Together with a former friend", "a group is Together with the handle, or a former friend");
  const open = groupRows({ with: "SteadyHeron208", open: true, duels: 4, earned: [{ id: "duel-first", at: "2026-11-15T12:00:00.000Z" }] });
  chk(JSON.stringify(open.map((r) => r.state)) === '["Earned November 15, 2026","4 of 10","Not yet","Not yet"]', "while you are friends: all four, with how far along each is", JSON.stringify(open.map((r) => r.state)));
  const former = groupRows({ with: null, open: false, duels: null, earned: [{ id: "book-whole", at: "2026-11-15T12:00:00.000Z" }] });
  chk(former.length === 1 && former[0].a.id === "book-whole" && former[0].earned, "a former friend: only what you earned, which stays (62.4 A)", JSON.stringify(former.map((r) => r.a.id)));
}

console.log("\n## C. The account service");
{
  const svc = read("workers/api/src/social/shared.ts");
  chk(/INSERT OR IGNORE INTO shared_achievements/.test(svc) && /env\.DB\.batch\(want\.flatMap\(\(id\) => \[put\(a, b, id\), put\(b, a, id\)\]\)\)/.test(svc) && /const at = nowIso\(\);/.test(svc),
    "both rows in one batch with one time, and a second earning is a no-op");
  const mig = read("workers/api/migrations/0033_shared_achievements.sql");
  chk(/UNIQUE \(user_id, tie, ach\)/.test(mig) && /UNIQUE \(user_id, friend_id, ach\)/.test(mig), "once each: the unique keys");
  chk(/friend_id\s+TEXT REFERENCES users\(id\) ON DELETE SET NULL/.test(mig) && /user_id\s+TEXT NOT NULL REFERENCES users\(id\) ON DELETE CASCADE/.test(mig),
    "a deleted friend's rows stay as a former friend's; your own go with your account");
  chk(/UPDATE duels SET counted = 1 WHERE id = \? AND counted = 0 AND a_at IS NOT NULL AND b_at IS NOT NULL/.test(svc), "a duel counts once, and only when both typed it");
  chk(!/handicap/.test(svc.slice(svc.indexOf("export async function duelFinished"), svc.indexOf("type BookRow"))), "every kind of duel counts, handicap or plain (62.5)");
  const src = readdirSync(join(ROOT, "workers/api/src"), { recursive: true }).filter((f) => /\.ts$/.test(f)).map((f) => [String(f).replace(/\\/g, "/"), read(join("workers/api/src", String(f)))]);
  const callers = (re) => src.filter(([f, s]) => f !== "social/shared.ts" && re.test(s)).map(([f]) => f).sort();
  chk(JSON.stringify(callers(/\bduelFinished\(/)) === '["social/duels.ts"]' && JSON.stringify(callers(/\bbookProgressed\(/)) === '["social/together.ts"]' && callers(/\baward\(/).length === 0,
    "earned only from a duel's finishing run and a book's progress", JSON.stringify([callers(/\bduelFinished\(/), callers(/\bbookProgressed\(/), callers(/\baward\(/)]));
  const duels = read("workers/api/src/social/duels.ts");
  const fin = duels.indexOf("if (after.a_at && after.b_at) {");
  chk(fin > 0 && duels.indexOf("shared = await duelFinished(env, after);") > fin && duels.indexOf("shared = await duelFinished(env, after);") < duels.indexOf("} else {", fin),
    "a duel is judged by the run that makes it typed by both, after the Worker replayed it");
  chk(/await tell\(env, a \? after\.b_id : after\.a_id, user\.id, shared\);/.test(duels), "the one who was away is told in the inbox; the one there reads it on the result (62.1 A)");
  const deletes = src.filter(([, s]) => /DELETE FROM shared_achievements|UPDATE shared_achievements/.test(s)).map(([f]) => f);
  chk(!deletes.length, "no route, sweep or block deletes or changes an earned one", deletes.join(" "));
  const routes = read("workers/api/src/social/routes.ts");
  chk(/DELETE FROM shared_counts WHERE/.test(routes), "a block deletes the count of duels between the two");
  chk(/pathname === "\/shared-achievements"\) return shared\.list/.test(read("workers/api/src/index.ts")), "GET /shared-achievements is routed");
}

console.log("\n## D. The site");
{
  const stats = read("src/stats.njk");
  const on = stats.indexOf("{% if site.accounts.enabled -%}", stats.indexOf('id="achievements-grid"'));
  const sec = stats.indexOf('id="achievements-together"');
  chk(on > 0 && sec > on && sec < stats.indexOf("{%- endif %}", on) && /id="achievements-together" hidden/.test(stats), "the Together section is only in the build with accounts, and hidden until it has a friend");
  chk(/document\.getElementById\("achievements-together"\)\) \{\s*part\("#achievements-together"/.test(read("src/assets/js/pages/stats-boot.js")), "Stats loads it only where the markup has it");
  const view = read("src/assets/js/stats/together-view.js");
  chk(/readSession\(\)/.test(view) && /if \(!s \|\| !s\.user\) \{ section\.hidden = true; return; \}/.test(view), "and asks the service only signed in");
  const run = read("src/assets/js/pages/duel-run.js");
  chk(/earned: \(d\) => earnedLine\(d && d\.shared, d && d\.with\)/.test(run) && /ranked-result__earned/.test(run), "the duel's result says what finishing it earned");
  const inbox = read("src/assets/js/pages/inbox-page.js");
  chk(/case "shared":[\s\S]{0,300}earnedLine\(\[d\.ach\], n\.from\)/.test(inbox) && /n\.kind === "shared"\) \{\s*(?:li|box)\.append\(action\("Open", "open", \{ href: "\/stats\/#achievements-together"/.test(inbox),
    "the inbox names it, with Open to the section");
  const guide = read("src/_includes/partials/guide/achievements-together.md");
  const gMissing = GUIDE.filter((s) => !guide.includes(s));
  chk(!gMissing.length, "the guide's paragraph is as pinned", gMissing.join(" | "));
  const priv = squash(read("src/privacy.md"));
  const pMissing = PRIVACY.filter((s) => !priv.includes(s));
  chk(!pMissing.length, "the privacy page's sentences are as pinned", pMissing.join(" | "));
  const entry = read("src/changelog/release-62.md");
  chk(/^accounts: true$/m.test(entry) && /^order: 76$/m.test(entry) && /^release: 62$/m.test(entry), "62's entry on What's new is about accounts, order 76");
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
  console.log("\n(no _site: the build checks E and the browser checks F are skipped)");
} else {
  const site = (p) => readFileSync(join(SITE, p), "utf8");
  API = apiOf(site("index.html"));
  console.log(`\n## E. The build, with accounts ${API ? "on" : "off"}`);
  const text = (html) => squash(html.replace(/<[^>]+>/g, " ")
    .replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/[‘’]/g, "'"));
  const statsHtml = site("stats/index.html");
  const guide = text(site(GUIDE_ALL_FILE));
  const priv = text(site("privacy/index.html"));
  if (!API) {
    chk(!/achievements-together/.test(statsHtml), "Stats has no Together section");
    chk(!/Achievements together/.test(guide) && !/Achievements together|achievement earned together/.test(priv), "the guide and the privacy page say nothing of it");
  } else {
    chk(/id="?achievements-together"? hidden/.test(statsHtml), "Stats has the Together section, hidden");
    chk(GUIDE.map((s) => s.replace("{{ achievementFamilies.shared }}", String(SHARED_ACHIEVEMENTS.length)).replace("### If you stop being friends\n\n", "")).every((s) => guide.includes(s)), "the guide's paragraph is there");
    chk(PRIVACY.every((s) => priv.includes(s)), "and the privacy page's sentences", PRIVACY.filter((s) => !priv.includes(s)).join(" | "));
  }
}

/* ================================================================ browser */
if (B && built && API) {
  console.log("\n## F. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const ME = { id: "u-1", handle: "QuietOtter" };
  const session = () => JSON.stringify({ user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });
  const NOON = "2026-11-15T12:00:00.000Z";
  const FRIENDS = {
    friends: [
      { with: "SteadyHeron208", open: true, duels: 4, earned: [{ id: "duel-first", at: NOON }] },
      { with: null, open: false, duels: null, earned: [{ id: "book-whole", at: NOON }] },
    ],
  };

  async function open(url, answer, { signedIn = false } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const asked = [];
    await p.route(`${API}/**`, async (r) => {
      if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(r.request().url());
      const send = (status, body) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
      if (u.pathname === "/auth/me") return signedIn ? send(200, { user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString() }) : send(401, { error: "unauthenticated" });
      if (u.pathname === "/shared-achievements") {
        asked.push(u.pathname);
        const out = answer.shared || { status: 200, body: { friends: [] } };
        return send(out.status || 200, out.body);
      }
      if (u.pathname === "/inbox" && answer.inbox) return send(200, answer.inbox);
      if (u.pathname === "/inbox/count") return send(200, { unseen: 0, groups: 0 });
      if (u.pathname === "/inbox/seen") return send(200, { ok: true });
      return send(404, { error: "not_found", message: "No such endpoint." });
    });
    if (signedIn) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
    }
    await p.goto(`${B}${url}`, { waitUntil: "load" });
    return { ctx, p, asked };
  }
  const groupsOf = (p) => p.$$eval("#achievements-together .ach-together", (gs) => gs.map((g) => ({
    title: g.querySelector(".ach-group__name").firstChild.textContent.trim(),
    count: g.querySelector(".ach-group__count").textContent.trim(),
    rows: [...g.querySelectorAll(".ach")].map((li) => `${li.querySelector(".ach__name").textContent} = ${li.querySelector(".ach__when").textContent}`),
  })));

  {
    const { ctx, p, asked } = await open("/stats/#achievements", { shared: { body: FRIENDS } });
    await p.waitForTimeout(1500);
    chk(await p.$eval("#achievements-together", (s) => s.hidden).catch(() => false) && !asked.length, "signed out: no Together, and nothing asked of the service", JSON.stringify(asked));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/stats/#achievements", { shared: { body: FRIENDS } }, { signedIn: true });
    await p.waitForFunction(() => { const s = document.getElementById("achievements-together"); return s && !s.hidden; }, null, { timeout: 10000 }).catch(() => {});
    const g = await groupsOf(p);
    chk(g.length === 2 && g[0].title === "Together with SteadyHeron208" && g[0].count === "1 of 4", "signed in: a group for each friend, Together with the handle", JSON.stringify(g));
    chk(JSON.stringify(g[0] && g[0].rows) === '["First duel = Earned November 15, 2026","Ten duels finished = 4 of 10","A chapter side by side = Not yet","A book side by side = Not yet"]',
      "all four, with Earned and the date, 4 of 10, and Not yet", JSON.stringify(g[0]));
    chk(g[1] && g[1].title === "Together with a former friend" && g[1].count === "1 earned" && JSON.stringify(g[1].rows) === '["A book side by side = Earned November 15, 2026"]',
      "a former friend's group keeps only what was earned (62.4 A)", JSON.stringify(g[1]));
    chk(/Both of you earn each one at the same moment\. Nothing is taken away once earned\./.test(await p.textContent("#achievements-together")), "and says both earn each at once, and nothing is taken away");
    await ctx.close();
  }
  for (const [label, shared] of [["a service from before release 62", { status: 404, body: { error: "not_found", message: "No such endpoint." } }], ["no friend yet", { body: { friends: [] } }]]) {
    const { ctx, p } = await open("/stats/#achievements", { shared }, { signedIn: true });
    await p.waitForTimeout(1500);
    chk(await p.$eval("#achievements-together", (s) => s.hidden).catch(() => false), `${label}: no Together section`);
    await ctx.close();
  }
  {
    const inbox = { notices: [{ id: "n-1", kind: "shared", from: "SteadyHeron208", pic: null, at: new Date().toISOString(), seen: false, data: { ach: "duel-first" }, reply: null, canReply: false }],
      prefs: { race: true, reactions: false, runs: false, duels: true, suggestions: false, posts: true }, unseen: 1 };
    const { ctx, p } = await open("/you/inbox/", { inbox }, { signedIn: true });
    await p.waitForSelector('#inbox-list [data-kind="shared"]', { timeout: 10000 }).catch(() => {});
    const row = await p.$eval('#inbox-list [data-kind="shared"]', (li) => ({ line: li.querySelector(".inbox__line").textContent, open: (li.querySelector('[data-action="open"]') || {}).getAttribute?.("href") || "" })).catch(() => null);
    chk(row && row.line === "You and SteadyHeron208 earned First duel." && row.open === "/stats/#achievements-together", "the inbox: the line, and Open to the section", JSON.stringify(row));
    await ctx.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (B && built && !API) {
  console.log("\n(accounts off: nothing to open in a browser; E holds that there is no section)");
} else if (built) {
  console.log("\n(BASE_URL not set: the browser checks F are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
