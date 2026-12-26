#!/usr/bin/env node
/* check-add-friend: release 83, Add friend in plain sight (plans/boards.md,
   "Release 83, Add friend in plain sight"; social/add-friend.js on the
   site, social/friend-asks.ts on the account service). The service's
   rules (a request, Accept, Decline, the 30 days, the day's sends,
   blocks) are tested in workers/api/test/friend-asks.test.ts.

   Node, always:
     A. The account service: the three routes above /friends/:handle, the
        table made by migration 0050 and on first use, a notice of its own
        kind that names who asks and stands while the request does, a
        block that deletes it, the sweep, and a notification in the asks
        group.
     B. The site's source: one module for the button and its four words,
        used in every place a handle shows (a profile, a run, a
        leaderboard row's sheet, a group's members, a duel's result), the
        inbox's Accept and Decline, Friend requests on Friends, People's
        Add friend by handle, and no Follow left in their place. The
        privacy page, the guide and What's new say so.
   The build (when _site is there), in whichever mode it was made:
     C. Accounts off: none of these pages, and Add friend nowhere.
        Accounts on: each page holds its button, and the privacy page its
        sentences.
   Browser (BASE_URL, accounts on; the service is answered by the gate):
     D. A profile: signed out, "Sign in to add friends", a link, and no
        request; signed in, Add friend, one press sends one request and
        the button says Request sent and does nothing more; Friends for a
        friend; nothing for someone blocked, or on your own page. A
        leaderboard row's sheet: Accept request for someone who asked,
        and a press makes you friends; signed out, "Sign in to add
        friends" on its own line, to Sign in. The inbox: a request with
        Accept and Decline; Decline sends one request and the row goes.
        Friends: Friend requests above the feed, Accept sends one
        request. Groups: a button beside each member but you. No
        sideways scroll at 390 px, and no page errors.
   ADD_FRIEND_SHOTS=<dir> also saves a profile and a row's sheet at 390
   and 1440 px.

   Usage: node scripts/check-add-friend.mjs
          BASE_URL=http://localhost:8765 node scripts/check-add-friend.mjs */

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { KIND_GROUP, lineFor } from "../src/assets/js/social/push-rules.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { competePart } from "./lib/guide-compete.mjs";
import { whatsNew } from "./lib/whats-new.mjs";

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

const PRIVACY = [
  "Add friend sends someone a friend request: it follows them, and a notice in their inbox says so (see The inbox).",
  "Only you see those lists. Nobody is told when you block them, or when you decline their request.",
  "A friend request. Someone presses Add friend on your codename, and a notice names them, with Accept and Decline. It shows while the request stands. Decline ends it, and they are not told.",
  "A friend request has no switch either: anyone signed in who has your codename can send one, at most once in 30 days, and Block stops them.",
  "The record of a friend request is deleted within an hour of 30 days after it was made, or sooner when the two of you become friends or either blocks the other.",
];
const GUIDE = "That sends a friend request, which reaches their inbox, and the button then says Request sent. When they accept you are friends, the button says Friends, and the leaderboards' friends filter shows you both.";

console.log("\n## A. The account service");
{
  const idx = read("workers/api/src/index.ts");
  const at = (s) => idx.indexOf(s);
  chk(at('pathname === "/friends/state") return friendAsks.states(') > 0
    && at('match(pathname, "/friends/:handle/ask")') > 0 && at('match(pathname, "/friends/:handle/decline")') > 0
    && at('match(pathname, "/friends/:handle/ask")') < at('match(pathname, "/friends/:handle")'),
  "GET /friends/state, POST /friends/:handle/ask and /decline, above /friends/:handle");
  const fa = read("workers/api/src/social/friend-asks.ts");
  chk(/CREATE TABLE IF NOT EXISTS friend_asks/.test(fa) && existsSync(join(ROOT, "workers/api/migrations/0050_friend_asks.sql"))
    && /CREATE TABLE IF NOT EXISTS friend_asks/.test(read("workers/api/migrations/0050_friend_asks.sql")), "friend_asks: migration 0050, and made on first use");
  chk(/assertTrustedOrigin\(request, env\);\s*const \{ user \} = await requireUser\(request, env, ctx\);\s*await limitUser\(env, user\.id\);/.test(fa), "a trusted origin, a session and the social limiter");
  chk(/if \(await blockedEitherWay\(env, user\.id, target\)\) throw notFound\(\);/.test(fa) && /NOT EXISTS \(SELECT 1 FROM blocks b WHERE/.test(fa), "a block either way refuses a request and leaves the handle out of the states");
  chk(/if \(!recent\) await spendSend\(env, user\.id\);/.test(fa) && /export const ASK_GAP_DAYS = 30;/.test(fa), "one of the day's sends, and one request to an inbox in 30 days");
  chk(/putNotice\(env, target, user\.id, "friend_ask", \{\}\)/.test(fa) && /\{\}\);/.test(fa), "the notice holds nothing but who asks whom");
  chk(/DELETE FROM follows WHERE user_id = \? AND follows_id = \?`\)\.bind\(asker, user\.id\)/.test(fa) && /declined = 1/.test(fa), "Decline ends their follow and remembers the decline");
  const inbox = read("workers/api/src/social/inbox.ts");
  chk(/"desk", "friend_ask"(?:, "[a-z_]+")*\] as const;/.test(inbox) && /n\.kind = 'friend_ask' AND EXISTS \(SELECT 1 FROM follows fa WHERE fa\.user_id = n\.from_id AND fa\.follows_id = n\.user_id\)/.test(inbox)
    && /r\.kind === "relay" \|\| r\.kind === "friend_ask"(?: \|\| r\.kind === "[a-z_]+")*;/.test(inbox), "a notice of its own kind, which names who asks, shown while the request stands");
  chk(/friendAskBlock\(env, user\.id, target\)/.test(read("workers/api/src/social/routes.ts")), "a block deletes every request between the two");
  chk(/await inRounds\(\(\) => sweepFriendAsks\(env, BATCH\)\);/.test(read("workers/api/src/sweep.ts")), "the hourly sweep deletes a request after 30 days");
  chk(KIND_GROUP.friend_ask === "asks" && lineFor({ kind: "friend_ask", data: {} }, "BraveFinch") === "BraveFinch asks to be your friend."
    && /"relay", "friend_ask"(?:, "[a-z_]+")*\]\)/.test(read("workers/api/src/push/send.ts")), "a notification in Asks and friend requests, which names who asks");
  chk(existsSync(join(ROOT, "workers/api/test/friend-asks.test.ts")), "the Worker's tests are there");
}

console.log("\n## B. The site's source");
{
  const mod = read("src/assets/js/social/add-friend.js");
  /* The owner, December 12, 2026: after a duel with a friend, the card
     does not repeat their name beside Friends. */
  chk(/if \(states && states\.get\(them\) === "friends"\) return;/.test(read("src/assets/js/pages/duel-run.js")), "a duel's card offers Add friend only to someone who is not a friend yet");
  chk(/none: \(h\) => \["Add friend"/.test(mod) && /asked: \(h\) => \["Request sent"/.test(mod) && /asks_you: \(h\) => \["Accept request"/.test(mod) && /friends: \(h\) => \["Friends"/.test(mod),
    "one module, four words: Add friend, Request sent, Accept request, Friends");
  chk(/if \(settled\(state\)\) btn\.setAttribute\("aria-disabled", "true"\);/.test(mod) && /if \(settled\(now\) \|\| btn\.dataset\.busy\) return;/.test(mod), "Request sent and Friends keep their focus and do nothing when pressed");
  chk(/if \(!state \|\| !signedInHandle\(\) \|\| handle === signedInHandle\(\)\) return null;/.test(mod) && /if \(me === handle\) return "self";/.test(mod), "never on your own handle, signed out, or for someone blocked");
  chk(!existsSync(join(ROOT, "src/assets/js/social/follow.js")), "the old Follow button's module is gone");
  const places = {
    /* Since release 420 (Duel from a person's page) the button is held
       in `follow`, which Duel watches, and then mounted. */
    "a profile": ["src/assets/js/pages/u-boot.js", /const follow = \$\("u-follow"\);[\s\S]{0,900}\n  const standing = mountAddFriend\(follow, handle, note\);/],
    "a run": ["src/assets/js/social/run-by.js", /mountAddFriend\(follow, by, note, states \|\| undefined\);/],
    "a leaderboard row's sheet": ["src/assets/js/pages/leaderboards-boot.js", /social\.askFriend\(e\.handle\)/],
    "a group's members": ["src/assets/js/pages/groups-page.js", /friendButton\(p\.handle, states, \(msg\) => say\(msg, g\.id\)\)/],
    "a duel's result": ["src/assets/js/pages/duel-run.js", /if \(kind\.friend\) addFriendTo\(box, d\);/],
    "the inbox": ["src/assets/js/pages/inbox-page.js", /n\.kind === "friend_ask" && n\.from/],
    "Friend requests on Friends": ["src/assets/js/pages/feed-page.js", /social\.declineFriend\(p\.handle\)/],
    "People's Add by handle": ["src/assets/js/pages/account-panel.js", /api\.askFriend\(handle\)/],
  };
  for (const [name, [file, re]] of Object.entries(places)) chk(re.test(read(file)), `Add friend in ${name}`);
  const duel = read("src/assets/js/pages/duel-run.js");
  chk(/prefix: "tt-duel", label: "Duel", friend: true,/.test(duel) && /prefix: "tt-bracket", label: "Bracket", friend: true,/.test(duel), "on a duel's result and a bracket duel's");
  chk(!/followHandle/.test(read("src/assets/js/pages/leaderboards-boot.js") + read("src/assets/js/pages/u-boot.js") + read("src/assets/js/social/run-by.js")), "no plain follow left where a handle shows");
  const u = read("src/u.njk"), lb = read("src/leaderboards.njk"), r = read("src/r.njk");
  chk(/id="u-follow-signin" href="\/you\/account\/" data-signed-out-only>Sign in to add friends<\/a>/.test(u) && /id="u-follow" data-follow hidden>Add friend<\/button>/.test(u), "a profile: Sign in to add friends, signed out, and Add friend");
  chk(/id="lb-entry-follow">Add friend<\/button>/.test(lb) && /\.lb__follow\[data-friend-state="out"\]\{flex-basis:100%\}/.test(read("src/assets/css/partials/pages/leaderboards.css")), "a row's sheet: Add friend; signed out, a line of its own");
  chk(!/data-signed-out-only>Follow/.test(r) && /data-follow hidden>Add friend<\/button>/.test(r), "a run: Add friend, and nothing signed out");
  const friends = read("src/you-friends.njk");
  /* Release 203 (the owner's answers of 28 November 2026): Requests is a segment of Friends, shown only while someone waits, and its panel is hidden to begin with. */
  chk(/id="friend-requests" data-friends-panel="requests"[^>]*hidden>/.test(friends) && /id="friends-view-requests"[^>]*hidden>/.test(friends), "Friend requests is the Requests segment of Friends, hidden until there are some");
  chk(/id="friends-add">Add friend<\/button>/.test(read("src/you-friends-people.njk")), "People: Add friend by handle");
  chk(/\["Friend requests", "Someone pressed Add friend on your codename\./.test(read("src/you-inbox.njk")), "the inbox's help says what a request is");
  chk(/case "friend_ask":\s*\/\*[^*]*\*\/\s*return \[`\$\{who\} asks to be your friend\.`, day\];/.test(read("src/assets/js/pages/inbox-page.js")), "the inbox says who asks");
  const priv = squash(read("src/privacy.md"));
  const missing = PRIVACY.filter((s) => !priv.includes(s));
  chk(!missing.length, "the privacy page says what a request keeps and who is told", missing.join(" | "));
  chk(squash(competePart("friends")).includes(GUIDE), "the guide says what the button does");
  const entry = read("src/changelog/release-83.md");
  chk(/^release: 83$/m.test(entry) && /^order: 98$/m.test(entry) && /^accounts: true$/m.test(entry), "83's entry on What's new is about accounts, order 98");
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
  console.log("\n(no _site: the build checks C and the browser checks D are skipped)");
} else {
  const site = (p) => readFileSync(join(SITE, p), "utf8");
  API = apiOf(site("index.html"));
  console.log(`\n## C. The build, with accounts ${API ? "on" : "off"}`);
  const pages = ["u/index.html", "leaderboards/index.html", "you/friends/index.html", "you/friends/people/index.html", "you/inbox/index.html", "camps/index.html"];
  if (!API) {
    chk(pages.every((p) => !existsSync(join(SITE, p))), "none of the pages with Add friend is built");
    const words = ["privacy/index.html", GUIDE_ALL_FILE, "changelog/index.html", "index.html"].filter((p) => existsSync(join(SITE, p))).filter((p) => /Add friend|friend request/i.test(p === "changelog/index.html" ? whatsNew(SITE) : site(p)));
    chk(!words.length, "and no page speaks of Add friend or a friend request", words.join(", "));
  } else {
    chk(pages.every((p) => existsSync(join(SITE, p))), "each page with Add friend is built");
    chk(/Sign in to add friends<\/a>/.test(site("u/index.html")) && /Add friend<\/button>/.test(site("u/index.html")), "a profile holds Sign in to add friends and Add friend");
    chk(/id="?lb-entry-follow"?>Add friend</.test(site("leaderboards/index.html")), "a row's sheet holds Add friend");
    chk(/id="?friend-requests"?/.test(site("you/friends/index.html")), "Friends holds Friend requests");
    const priv = squash(site("privacy/index.html").replace(/<[^>]+>/g, "").replace(/&#39;|&rsquo;|’/g, "'"));
    chk(priv.includes("Add friend sends someone a friend request") && priv.includes("A friend request has no switch either"), "the privacy page says what a request is");
    chk(/Add friend, wherever you see someone/.test(whatsNew(SITE)), "What's new has 83's entry");
  }
}

/* ================================================================ browser */
if (B && built && API) {
  console.log("\n## D. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const ME = "QuietOtter";
  const session = () => JSON.stringify({ user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });
  const now = Date.now();
  const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
  const profileOf = (handle) => ({ handle, since: "2026-10-01", updatedAt: "2026-11-16", pic: null, summary: { skill: { level: 12, xp: 7400, layout: "qwerty", input: "keyboard" }, streakDays: 3, bests: { "time:60": { wpm: 81.25, acc: 97.4 } }, achievements: 3, activity: {} }, verified: {}, badges: [] });
  const entry = (rank, handle, wpm) => ({ rank, handle, wpm, raw: wpm + 4, acc: 98, consistency: 80, ms: 15000, at: new Date(now).toISOString(), layout: "qwerty", public: true, pic: null, proof: null });
  const BOARD = { board: "time-15", period: "2026-W47", layout: null, entries: [entry(1, "BraveFinch", 120.4), entry(2, "CalmHeron", 110.2), entry(3, ME, 99.1)], total: 3, now: new Date(now).toISOString(), resetsAt: new Date(now + 3 * 864e5).toISOString(), first: "2026-W47", near: false, version: 2 };

  /* `states`: what GET /friends/state answers for each handle (left out:
     blocked or unknown). */
  async function open(path, { width = 390, signedIn = true, states = {}, blocked = [], profile = {}, following = null } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${path}: ${String(e).slice(0, 200)}`));
    const asked = [];
    /* /u/<handle> is the one page /u/, as the Pages Function serves it. */
    await p.route((url) => url.origin === new URL(B).origin && /^\/u\/[^/]+\/?$/.test(url.pathname), (r) => r.continue({ url: `${B}/u/` }));
    await p.route(`${API}/**`, async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      if (u.pathname === "/auth/me") return signedIn ? json(r, { user: { id: "u-1", handle: ME }, expiresAt: new Date(now + 864e5).toISOString() }) : json(r, { error: "unauthenticated" }, 401);
      asked.push(`${req.method()} ${u.pathname}${u.search}`);
      if (u.pathname.startsWith("/u/")) return json(r, { ...profileOf(decodeURIComponent(u.pathname.slice(3))), ...profile });
      if (u.pathname === "/friends/state") {
        const out = {};
        for (const h of (u.searchParams.get("h") || "").split(",")) if (states[h]) out[h] = states[h];
        return json(r, { states: out });
      }
      const ask = /^\/friends\/([^/]+)\/ask$/.exec(u.pathname);
      if (ask && req.method() === "POST") {
        const h = decodeURIComponent(ask[1]);
        const st = states[h] === "asks_you" ? "friends" : "asked";
        states[h] = st;
        return json(r, { handle: h, state: st });
      }
      if (/^\/friends\/[^/]+\/decline$/.test(u.pathname)) return json(r, { ok: true });
      if (u.pathname === "/friends") return json(r, following ? { following, followers: [] } : { following: [{ handle: "KeenLynx", mutual: true, public: false, pic: null }], followers: [{ handle: "CalmHeron", public: true, pic: null }] });
      if (u.pathname === "/blocks") return json(r, { blocked });
      if (/^\/blocks\/[^/]+$/.test(u.pathname) && req.method() === "DELETE") { blocked.splice(0); return json(r, { ok: true }); }
      if (u.pathname === "/lb/report") { asked.push(req.postData()); return json(r, { ok: true }); }
      if (u.pathname === "/feed") return json(r, { events: [], prefs: { share: false, best: true, book: true, badge: true } });
      if (u.pathname === "/inbox") {
        return json(r, { notices: [{ id: "n-friend-0001", kind: "friend_ask", from: "BraveFinch", pic: null, at: new Date(now).toISOString(), seen: false, data: {}, reply: null, canReply: false }], prefs: { race: true, reactions: false, runs: false, duels: false, suggestions: false, posts: true }, unseen: 1 });
      }
      if (u.pathname === "/inbox/count") return json(r, { unseen: 1, groups: 1 });
      if (u.pathname === "/groups") return json(r, { invites: [], groups: [{ id: "g-0001", name: "Quiet Harbor", mine: true, members: [{ handle: ME, me: true, secs: 600, pic: null }, { handle: "BraveFinch", secs: 300, pic: null }, { handle: "KeenLynx", secs: 120, pic: null }, { handle: "SwiftWren", secs: 60, pic: null }], invited: [] }] });
      if (u.pathname.startsWith("/lb/")) return json(r, { ...BOARD, board: u.pathname.slice(4) });
      if (req.method() !== "GET") return json(r, { ok: true });
      return json(r, { error: "not_found" }, 404);
    });
    if (signedIn) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
    }
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p, asked };
  }
  const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const btnOf = (p, sel) => p.evaluate((s) => {
    const b = document.querySelector(s);
    if (!b) return null;
    return { shown: !b.hidden && b.getClientRects().length > 0, text: b.textContent.trim(), aria: b.getAttribute("aria-label"), off: b.getAttribute("aria-disabled") === "true" };
  }, sel);

  /* A profile. */
  {
    const { ctx, p, asked } = await open("/u/BraveFinch/", { signedIn: false });
    await p.waitForSelector("#u-card:not([hidden])", { timeout: 10000 }).catch(() => {});
    const link = await p.evaluate(() => { const a = document.getElementById("u-follow-signin"); return { shown: !!a && a.offsetParent !== null, text: a && a.textContent.trim(), href: a && a.getAttribute("href"), button: !document.getElementById("u-follow").hidden }; });
    chk(link.shown && link.text === "Sign in to add friends" && link.href === "/you/account/" && !link.button, "a profile, signed out: Sign in to add friends, a link to Sign in", JSON.stringify(link));
    chk(!asked.some((a) => a.includes("/friends")), "and nothing asks where anyone stands", asked.join(", "));
    await ctx.close();
  }
  {
    const states = { BraveFinch: "none" };
    const { ctx, p, asked } = await open("/u/BraveFinch/", { states });
    await p.waitForSelector("#u-follow:not([hidden])", { timeout: 10000 }).catch(() => {});
    const before = await btnOf(p, "#u-follow");
    chk(before && before.shown && before.text === "Add friend" && before.aria === "Add BraveFinch as a friend" && !before.off && await p.evaluate(() => getComputedStyle(document.getElementById("u-follow-signin")).display === "none"),
      "a profile, signed in: Add friend, and no Sign in link", JSON.stringify(before));
    chk(asked.filter((a) => a.startsWith("GET /friends/state")).join() === "GET /friends/state?h=BraveFinch", "one read of where the two stand", asked.join(", "));
    await p.click("#u-follow");
    await p.waitForFunction(() => document.getElementById("u-follow").textContent === "Request sent", null, { timeout: 5000 }).catch(() => {});
    const after = await btnOf(p, "#u-follow");
    const note = await p.evaluate(() => document.getElementById("u-follow-note").textContent);
    chk(after.text === "Request sent" && after.off && note === "Request sent. BraveFinch finds it in their inbox." && await p.evaluate(() => document.activeElement && document.activeElement.id === "u-follow"),
      "one press sends the request: Request sent, keeping its focus, and a line that says where it went", JSON.stringify({ after, note }));
    await p.click("#u-follow", { force: true });
    await p.waitForTimeout(300);
    chk(asked.filter((a) => a === "POST /friends/BraveFinch/ask").length === 1, "a second press sends nothing", asked.join(", "));
    if (process.env.ADD_FRIEND_SHOTS) {
      const dir = resolve(process.env.ADD_FRIEND_SHOTS);
      mkdirSync(dir, { recursive: true });
      await p.screenshot({ path: join(dir, "profile-390.png") });
    }
    chk(await wide(p) <= 0, "no sideways scroll at 390 px");
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/u/KeenLynx/", { states: { KeenLynx: "friends" } });
    await p.waitForSelector("#u-follow:not([hidden])", { timeout: 10000 }).catch(() => {});
    const b = await btnOf(p, "#u-follow");
    chk(b && b.shown && b.text === "Friends" && b.off && !(await p.evaluate(() => document.getElementById("u-follow").classList.contains("btn--primary"))), "a friend's profile: Friends, quiet, and nothing to press", JSON.stringify(b));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/u/SwiftWren/", { states: {} });
    await p.waitForSelector("#u-card:not([hidden])", { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(600);
    chk(!(await btnOf(p, "#u-follow")).shown, "someone blocked either way: no button");
    chk(await p.evaluate(() => document.getElementById("u-race").hidden && document.getElementById("u-blocked").hidden), "and no Race, and nothing said of a block that is not yours");
    await ctx.close();
  }
  {
    /* Somebody you blocked: said on every visit, with the way back (December 22, 2026). */
    const states = {}, blocked = ["SwiftWren"];
    const { ctx, p, asked } = await open("/u/SwiftWren/", { states, blocked });
    await p.waitForSelector("#u-blocked:not([hidden])", { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(500);
    const b = await p.evaluate(() => ({ words: document.getElementById("u-blocked-words").textContent, shown: ["u-follow", "u-duel", "u-race"].filter((id) => !document.getElementById(id).hidden), wide: document.documentElement.scrollWidth - innerWidth }));
    chk(b.words === "You blocked SwiftWren. Their entries are hidden from you on the leaderboards, and neither of you can add the other." && !b.shown.length && b.wide <= 0, "somebody you blocked: the page says so, and offers no friendship, duel or race", JSON.stringify(b));
    states.SwiftWren = "none";
    await Promise.all([p.waitForNavigation({ timeout: 10000 }).catch(() => {}), p.click("#u-unblock")]);
    await p.waitForSelector("#u-follow:not([hidden])", { timeout: 10000 }).catch(() => {});
    chk(asked.includes("DELETE /blocks/SwiftWren") && await p.evaluate(() => document.getElementById("u-blocked").hidden) && (await btnOf(p, "#u-follow")).shown, "Unblock takes it back, and Add friend returns", asked.join(", "));
    /* Report: three fixed reasons, the codename, and nothing typed. */
    await p.click("#u-more-btn");
    await p.click("#u-report-open");
    await p.waitForSelector("#tt-report-run[open]", { timeout: 5000 }).catch(() => {});
    const r = await p.evaluate(() => { const d = document.getElementById("tt-report-run"); return { over: [...document.querySelectorAll("dialog[open]")].length, title: d.querySelector("h2").textContent, who: d.querySelector("[data-who]").textContent, reasons: [...d.querySelectorAll("input")].map((i) => `${i.type}:${i.value}`).join(), typed: d.querySelectorAll('textarea, input:not([type="radio"])').length }; });
    chk(r.over === 1 && r.title === "Report this page" && r.who === "SwiftWren's public page." && r.reasons === "radio:bot,radio:impossible,radio:other" && !r.typed, "Report opens on its own, with three fixed reasons and no field", JSON.stringify(r));
    await p.click('#tt-report-run label:has([value="impossible"])');
    await p.click("#tt-report-run [data-send]");
    await p.waitForSelector("#u-follow-note:not([hidden])", { timeout: 5000 }).catch(() => {});
    chk(asked.includes('{"kind":"page","handle":"SwiftWren","reason":"impossible"}') && await p.evaluate(() => document.getElementById("u-follow-note").textContent === "Thank you. Only the owner reads reports." && document.activeElement.id === "u-more-btn"), "and sends the kind, the codename and the reason, no more, and the focus goes back", asked.filter((a) => /kind/.test(a)).join());
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open(`/u/${ME}/`, { states: {} });
    await p.waitForSelector("#u-card:not([hidden])", { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(600);
    chk(!(await btnOf(p, "#u-follow")).shown && !asked.some((a) => a.includes("/friends/state")), "your own profile: no button, and nothing asked", asked.join(", "));
    const bar = await p.evaluate(() => ({ shown: !document.getElementById("u-owner").hidden, words: document.getElementById("u-owner-words").textContent, links: [...document.querySelectorAll("#u-owner a")].map((a) => `${a.textContent} ${a.getAttribute("href")}`).join(), low: [...document.querySelectorAll("#u-owner a")].filter((a) => a.getBoundingClientRect().height < 44).length, wide: document.documentElement.scrollWidth - innerWidth }));
    chk(bar.shown && bar.words === "This is your page, as others see it." && bar.links === "Edit your page /you/page/,Change picture /you/picture/,Your items /you/items/" && !bar.low && bar.wide <= 0, "and a bar over it says whose it is, with the ways to change it", JSON.stringify(bar));
    await ctx.close();
  }
  /* People: a row with a flag on its pole, a rank and a long codename keeps both its buttons whole, and the codename on one line (December 22, 2026). */
  for (const width of [390, 320]) {
    const { ctx, p } = await open("/you/friends/people/", { width, following: [{ handle: "MossyHeron107", mutual: true, public: true, pic: "m:head:grin:red", rankNo: 5, flagCc: "jp" }, { handle: "BrassKestrel482", mutual: true, public: true, pic: "m:head:grin:teal", rankNo: 9 }] });
    await p.waitForSelector("#friends-following .friends__acts", { timeout: 10000 }).catch(() => {});
    await p.waitForSelector("#friends-following .disc__pole", { state: "attached", timeout: 5000 }).catch(() => {});
    await p.waitForTimeout(300);
    const rows = await p.evaluate(() => [...document.querySelectorAll("#friends-following > .person")].map((li) => {
      const r = li.getBoundingClientRect(), codename = [...li.querySelectorAll(".codename")][0], g = document.createRange();
      const text = [...codename.childNodes].find((n) => n.nodeType === 3) || codename;
      g.selectNodeContents(text);
      return { buttons: li.querySelectorAll("button").length, inside: [...li.querySelectorAll("button")].every((b) => { const x = b.getBoundingClientRect(); return x.right <= r.right + 0.5 && x.left >= r.left; }), lines: new Set([...g.getClientRects()].map((x) => Math.round(x.top))).size };
    }));
    chk(rows.length === 2 && rows.every((x) => x.buttons === 2 && x.inside && x.lines === 1) && await wide(p) <= 0, `People at ${width} px: both buttons whole on every row, and each codename on one line`, JSON.stringify(rows));
    await ctx.close();
  }
  {
    /* A page with nothing on it holds no zeros. */
    const none = { since: "2026-12-22", summary: { streakDays: 0, bests: {}, achievements: 0, activity: {}, show: { level: true, records: true, activity: true, achievements: true, library: true, favorites: true, curve: true, ranks: true, keyboard: true, service: true }, library: [], ach: [], pinned: [], fav: {}, curve: {} }, service: { week: 0, all: 0 } };
    const { ctx, p } = await open("/u/QuietHarbor/", { signedIn: false, profile: none });
    await p.waitForSelector("#u-empty:not([hidden])", { timeout: 10000 }).catch(() => {});
    const e = await p.evaluate(() => ({ words: document.getElementById("u-empty").textContent, sections: [...document.querySelectorAll(".u-body > section")].filter((x) => !x.hidden).length, figs: !document.getElementById("u-figures").hidden, zero: /\b0\b/.test(document.getElementById("u-card").innerText) }));
    chk(e.words === "Nothing here yet. QuietHarbor joined on December 22, 2026." && !e.sections && !e.figs && !e.zero, "a new page says so in a sentence, with no zeros and no empty rows", JSON.stringify(e));
    await ctx.close();
  }
  if (process.env.ADD_FRIEND_SHOTS) {
    const dir = resolve(process.env.ADD_FRIEND_SHOTS);
    const { ctx, p } = await open("/u/BraveFinch/", { width: 1440, states: { BraveFinch: "none" } });
    await p.waitForSelector("#u-follow:not([hidden])", { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(300);
    await p.screenshot({ path: join(dir, "profile-1440.png") });
    await ctx.close();
  }

  /* A leaderboard row's sheet. */
  const openRow = async (p, handle) => {
    await p.waitForSelector(".lb__open", { timeout: 10000 }).catch(() => {});
    await p.evaluate((h) => [...document.querySelectorAll(".lb__open")].find((b) => b.textContent === h).click(), handle);
    await p.waitForSelector("#lb-entry[open]", { timeout: 5000 }).catch(() => {});
  };
  for (const width of [390, 1440]) {
    const states = { BraveFinch: "asks_you" };
    const { ctx, p, asked } = await open("/leaderboards/?board=time-15", { width, states });
    await openRow(p, "BraveFinch");
    await p.waitForSelector("#lb-entry-follow:not([hidden])", { timeout: 5000 }).catch(() => {});
    const b = await btnOf(p, "#lb-entry-follow");
    chk(b && b.shown && b.text === "Accept request" && b.aria === "Accept BraveFinch's friend request", `a row's sheet at ${width} px, for someone who asked: Accept request`, JSON.stringify(b));
    if (process.env.ADD_FRIEND_SHOTS) await p.screenshot({ path: join(resolve(process.env.ADD_FRIEND_SHOTS), `sheet-${width}.png`) });
    if (width === 390) {
      await p.click("#lb-entry-follow");
      await p.waitForFunction(() => document.getElementById("lb-entry-follow").textContent === "Friends", null, { timeout: 5000 }).catch(() => {});
      const a = await btnOf(p, "#lb-entry-follow");
      chk(a.text === "Friends" && a.off && asked.includes("POST /friends/BraveFinch/ask") && await p.evaluate(() => document.getElementById("lb-entry-note").textContent) === "You and BraveFinch are friends.",
        "a press accepts: Friends, and a line that says so", JSON.stringify(a));
      await p.keyboard.press("Escape");
      await openRow(p, ME);
      await p.waitForTimeout(300);
      chk(!(await btnOf(p, "#lb-entry-follow")).shown, "your own row: no button");
      chk(await wide(p) <= 0, "no sideways scroll at 390 px");
    }
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open("/leaderboards/?board=time-15", { signedIn: false });
    await openRow(p, "BraveFinch");
    const b = await btnOf(p, "#lb-entry-follow");
    const lines = await p.evaluate(() => { const r = (id) => document.getElementById(id).getBoundingClientRect(); return { watch: Math.round(r("lb-entry-race").top), follow: Math.round(r("lb-entry-follow").top), w: Math.round(r("lb-entry-follow").width), row: Math.round(document.querySelector(".lb-entry__actions").getBoundingClientRect().width) }; });
    chk(b.shown && b.text === "Sign in to add friends" && lines.follow > lines.watch && lines.w === lines.row && !asked.some((a) => a.includes("/friends")), "signed out, a row's sheet says Sign in to add friends, on a line of its own, and asks nothing", JSON.stringify({ b, lines }));
    await Promise.all([p.waitForURL((u) => u.pathname === "/settings/", { timeout: 15000 }).catch(() => {}), p.click("#lb-entry-follow")]);
    chk(new URL(p.url()).hash === "#account-card", "and leads to Sign in", p.url());
    await ctx.close();
  }

  /* The inbox. */
  {
    const { ctx, p, asked } = await open("/you/inbox/");
    await p.waitForSelector('#inbox-list [data-kind="friend_ask"]', { timeout: 10000 }).catch(() => {});
    const row = await p.evaluate(() => {
      const li = document.querySelector('#inbox-list [data-kind="friend_ask"]');
      return li && { line: li.querySelector(".inbox__line").textContent, acts: [...li.querySelectorAll("[data-action]")].map((b) => b.dataset.action), aria: li.querySelector('[data-action="accept"]').getAttribute("aria-label") };
    });
    chk(row && row.line === "BraveFinch asks to be your friend." && row.acts.join() === "accept,decline,delete" && row.aria === "Accept BraveFinch's friend request", "the inbox: who asks, with Accept and Decline", JSON.stringify(row));
    await p.click('#inbox-list [data-kind="friend_ask"] .inbox__head');
    await p.click('#inbox-list [data-kind="friend_ask"] [data-action="decline"]');
    await p.waitForFunction(() => !document.querySelector('#inbox-list [data-kind="friend_ask"]'), null, { timeout: 5000 }).catch(() => {});
    chk(asked.filter((a) => a.startsWith("POST /friends/")).join() === "POST /friends/BraveFinch/decline" && await p.evaluate(() => document.getElementById("inbox-status").textContent) === "Declined. BraveFinch is not told.",
      "Decline sends one request, and the row goes", asked.join(", "));
    await ctx.close();
  }

  /* Friend requests on Friends. */
  {
    const { ctx, p, asked } = await open("/you/friends/");
    /* Release 203 (the owner's answers of 28 November 2026): Requests is a segment of Friends, there only while someone waits. */
    await p.waitForSelector("#friends-view-requests:not([hidden])", { timeout: 10000 }).catch(() => {});
    await p.click("#friends-view-requests").catch(() => {});
    const box = await p.evaluate(() => {
      const s = document.getElementById("friend-requests");
      return { shown: !s.hidden, title: document.getElementById("friends-view-requests").textContent.trim(), rows: [...s.querySelectorAll("li")].map((li) => `${li.dataset.handle}:${[...li.querySelectorAll("button")].map((b) => b.textContent).join("/")}`), link: s.querySelector("a.glist__label") && s.querySelector("a.glist__label").getAttribute("href") };
    });
    chk(box.shown && box.title === "Requests 1" && box.rows.join() === "CalmHeron:Decline/Accept" && box.link === "/u/CalmHeron", "Friends: the Requests segment, with how many, holds each with Decline and Accept, the safe one first (family F)", JSON.stringify(box));
    await p.click('#friend-requests [data-action="accept"]');
    await p.waitForFunction(() => document.getElementById("friend-requests").hidden || !document.querySelector("#friend-requests li"), null, { timeout: 5000 }).catch(() => {});
    chk(asked.includes("POST /friends/CalmHeron/ask") && await p.evaluate(() => document.getElementById("friend-requests-status").textContent) === "You and CalmHeron are friends.", "Accept sends one request and says you are friends", asked.join(", "));
    chk(await wide(p) <= 0, "no sideways scroll at 390 px");
    await ctx.close();
  }

  /* Groups. */
  {
    const { ctx, p, asked } = await open("/camps/", { states: { BraveFinch: "none", KeenLynx: "friends" } });
    await p.waitForSelector("[data-add-friend]", { timeout: 10000 }).catch(() => {});
    const rows = await p.evaluate(() => [...document.querySelectorAll("[data-add-friend]")].map((b) => `${b.dataset.addFriend}:${b.textContent}`));
    chk(rows.join() === "BraveFinch:Add friend,KeenLynx:Friends", "a camp: a button beside each member but you; nothing for someone blocked", rows.join());
    chk(asked.filter((a) => a.startsWith("GET /friends/state")).length === 1, "where everyone stands, in one read", asked.join(", "));
    await p.click('[data-add-friend="BraveFinch"]');
    await p.waitForFunction(() => document.querySelector('[data-add-friend="BraveFinch"]').textContent === "Request sent", null, { timeout: 5000 }).catch(() => {});
    chk(await p.evaluate(() => document.querySelector('[data-add-friend="BraveFinch"]').textContent) === "Request sent", "and a press sends the request");
    chk(await wide(p) <= 0, "no sideways scroll at 390 px");
    await ctx.close();
  }

  if (process.env.ADD_FRIEND_SHOTS) console.log(`  (screenshots in ${resolve(process.env.ADD_FRIEND_SHOTS)})`);
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (B && built && !API) {
  console.log("\n(accounts off: nothing to open in a browser; C holds that there is no page)");
} else if (built) {
  console.log("\n(BASE_URL not set: the browser checks D are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
