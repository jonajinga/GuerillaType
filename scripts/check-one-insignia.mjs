#!/usr/bin/env node
/* check-one-insignia: one rank insignia for a person in one place
   (release 252; the owner, November 30, 2026: "We have the rank insignia
   shown twice in some places. That's duplicative.").

   The rule: where the rank's name is written beside a person ("Fighter
   CrimsonCypress834"), its insignia stands inline before the name and
   the picture has no patch (social/person.js, fillDisc and discNode with
   { patch: false }); where no rank is written, the patch on the picture
   is the only sign of it and stays. The rank is in the accessible name
   once.

   Node (no site needed):
     A. Every caller that writes a rank with its insignia beside a
        picture passes { patch: false }, or takes it from insigniaInLine;
        the results card no longer hides the patch with page CSS.
   Browser (BASE_URL; the account service answered by the gate), at 390
   and 1440 px, light and dark, in whichever build is served:
     B. For each place, the insignia drawn for one person (the rank tag's
        insignia, the patch, the large mark) are counted where they can
        be seen: exactly one. Where the rank's name is written, it is in
        the accessible name once.
        Both builds: You's head, Stats' title, the Ranks page.
        With accounts: the picture menu's head, a leaderboard's rows and
        its entry sheet, a public
        profile, the results card's name line, a Field Post dispatch,
        People's friends list, the Friends page, and the study partner's
        row.

   Run: node scripts/check-one-insignia.mjs
        BASE_URL=http://127.0.0.1:8765 node scripts/check-one-insignia.mjs
   ONE_SHOTS=<dir> also saves screenshots. */

import { readFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const SHOTS = process.env.ONE_SHOTS ? resolve(process.env.ONE_SHOTS) : "";
const read = (p) => readFileSync(join(ROOT, p), "utf8");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || extra === "" || extra == null ? "" : "  -- " + String(extra).slice(0, 500)}`);
  ok ? pass++ : fail++;
};

/* ---------------------------------------------------------------- A */
console.log("\n## A. The source");
const person = read("src/assets/js/social/person.js");
chk(/export function fillDisc\(el, handle, pic, rankNo, worn, \{ patch = true, hold = false, proven = false \} = \{\}\)/.test(person) && /export function discNode\(handle, extra = "", pic, rankNo, \{ patch = true, proven = false \} = \{\}\)/.test(person) && /export function setDiscPatch\(el, on\)/.test(person),
  "the disc takes { patch }, and setDiscPatch changes it on a disc already drawn");
const off = {
  "src/assets/js/pages/leaderboards-boot.js": /paintDisc\(sheet\.disc, e, \{ patch: false \}\)/,
  "src/assets/js/pages/leaderboards-time-skill.js": /fillDisc\(disc, e\.handle, picOf\(e\), e\.rankNo, undefined, \{ patch: false, proven: true \}\)/,
    "src/assets/js/pages/you-head.js": /\{ patch: !rank \|\| plateShown\(head\), hold: true \}/,
  "src/assets/js/pages/u-boot.js": /fillDisc\(\$\("u-disc"\), data\.handle, data\.pic, data\.rankNo, undefined, \{ patch: false \}\)/,
  "src/assets/js/social/run-who.js": /\{ patch: !rank \|\| !!plate \}/,
  "src/assets/js/social/run-by.js": /if \(rk\) fillDisc\([^\n]*, rk, undefined, \{ patch: false \}\)[\s\S]*fillDisc\(box\.querySelector\("\[data-person-disc\]"\), by, pic, null, undefined, \{ patch: false \}\)/,
  "src/assets/js/social/partner-line.js": /partner\.rankNo, \{ patch: false \}\)/,
  "src/assets/js/share/share.js": /fillDisc\(disc, c\.handle, pic, rk, undefined, \{ patch: false \}\)/,
  "src/assets/js/pages/account-panel.js": /discNode\(handle, "", pic, rankNo, \{ patch: false \}\)[\s\S]*fillDisc\(fr\.more\.querySelector\("\[data-person-disc\]"\), handle, pic, rankNo, undefined, \{ patch: false \}\)/,
  "src/assets/js/pages/feed-page.js": /if \(insigniaInLine\(main, e\.from, e\.fromRankNo\)\) setDiscPatch\(disc, false\)[\s\S]*discNode\(p\.handle, "", p\.pic, p\.rankNo, \{ patch: false \}\)/,
  "src/assets/js/pages/inbox-page.js": /discNode\(n\.from, "", n\.pic, n\.fromRankNo, \{ patch: !written \}\)/,
  "src/assets/js/pages/groups-page.js": /\{ patch: !written \}/,
  "src/assets/js/pages/group-race-page.js": /\{ patch: !written \}/,
};
const missing = Object.entries(off).filter(([f, re]) => !re.test(read(f))).map(([f]) => f);
chk(!missing.length, `each place that writes the rank beside a picture leaves the patch off (${Object.keys(off).length} files)`, missing.join(", "));
chk(/return true;\s*\}\s*\}\s*return false;\s*\}/.test(read("src/assets/js/social/rank-tag.js")), "insigniaInLine says whether it wrote the insignia");
chk(!/results__who-pic \.disc__patch/.test(read("src/assets/css/partials/pages/apple.css")), "no page CSS hides a patch: it is left off at its source");

/* ---------------------------------------------------------------- B */
if (!B) {
  console.log("\n(no BASE_URL: the browser checks B are skipped)");
} else {
  const html = await (await fetch(`${B}/`)).text();
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const m = tag && tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const API = ((m && (m[1] ?? m[2] ?? m[3])) || "").replace(/\/$/, "");
  console.log(`\n## B. In a browser (accounts ${API ? "on, against a stand-in service" : "off"})`);
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const now = Date.now();
  const ME = "QuietOtter";
  const cors = API ? { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" } : {};
  const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
  const entry = (rank, handle, wpm, rankNo, pic = null) => ({ rank, handle, wpm, raw: wpm + 4, acc: 98, consistency: 80, ms: 15000, at: new Date(now).toISOString(), layout: "qwerty", public: true, pic, proof: null, ...(rankNo ? { rankNo } : {}) });
  const BOARD = { board: "time-15", period: "2026-W47", layout: null, entries: [entry(1, "BraveFinch", 160.4, 12, "m:head:grin:teal"), entry(2, "CalmHeron", 110.2, 10), entry(3, "BrassKestrel482", 33.1, 3, "m:head:calm:gold"), entry(4, "NewLynx", 21.0)], total: 4, now: new Date(now).toISOString(), resetsAt: new Date(now + 3 * 864e5).toISOString(), first: "2026-W47", near: false, version: 2 };
  const FRIENDS = { following: [{ handle: "KeenLynx", mutual: true, public: false, pic: "m:head:wink:blue", rankNo: 6 }, { handle: "BrassKestrel482", mutual: true, public: true, pic: null, rankNo: 3 }, { handle: "PlainWren", mutual: false, public: false, pic: null }], followers: [] };
  const nowMin = Math.round(now / 60000);
  /* Level 7, Scout, as check-ranks draws it. */
  const track = { pace: [0, 0, 0, 0, 0, 0], keys: {}, bg: {}, runs: [0, 0, 0], at: nowMin, cur: { x: 4620, w: 33, l: 7, p: [3300, 660, 660, 400], at: nowMin } };

  async function open(path, { width, theme }) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 1, serviceWorkers: "block" });
    await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${path}: ${String(e).slice(0, 200)}`));
    if (API) {
      await p.route((url) => url.origin === new URL(B).origin && /^\/u\/[^/]+\/?$/.test(url.pathname), (r) => r.continue({ url: `${B}/u/` }));
      await p.route(`${API}/**`, async (r) => {
        const req = r.request();
        if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const u = new URL(req.url());
        if (u.pathname === "/auth/me") return json(r, { user: { id: "u-1", handle: ME }, expiresAt: new Date(now + 864e5).toISOString() });
        if (u.pathname.startsWith("/u/")) {
          const h = decodeURIComponent(u.pathname.slice(3));
          return json(r, { handle: h, rankNo: 4, since: "2026-10-01", updatedAt: "2026-11-16", pic: "m:head:proud:red", summary: { skill: { level: 9, xp: 5400, layout: "qwerty", input: "keyboard" }, streakDays: 3, bests: { "time:60": { wpm: 41.25, acc: 97.4 } }, achievements: 3, activity: {} }, verified: {}, badges: [] });
        }
        if (u.pathname === "/friends/state") return json(r, { states: {} });
        if (u.pathname === "/friends") return json(r, FRIENDS);
        if (u.pathname === "/blocks") return json(r, { blocked: [] });
        if (u.pathname === "/feed") return json(r, { events: [], prefs: { share: false, best: true, book: true, badge: true } });
        if (u.pathname === "/partner") return json(r, { partner: { handle: "KeenLynx", rankNo: 6, pic: "m:head:wink:blue", day: null }, asks: [] });
        if (u.pathname === "/inbox") return json(r, { notices: [{ id: "n-friend-0001", kind: "friend_ask", from: "BrassKestrel482", fromRankNo: 3, pic: "m:head:calm:gold", at: new Date(now).toISOString(), seen: false, data: {}, reply: null, canReply: false }], prefs: { race: true, reactions: false, runs: false, duels: false, suggestions: false, posts: true }, unseen: 1 });
        if (u.pathname === "/inbox/count") return json(r, { unseen: 1, groups: 0 });
        if (u.pathname.startsWith("/lb/")) return json(r, { ...BOARD, board: u.pathname.slice(4) });
        if (req.method() !== "GET") return json(r, { ok: true });
        return json(r, { error: "not_found" }, 404);
      });
    }
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    await p.evaluate(async ({ me, signedIn, t }) => {
      if (signedIn) localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() }));
      const m = await import("/assets/js/profiles.js");
      m.updateActive((x) => {
        x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal" };
        x.skill = { tracks: { "qwerty|keyboard": t }, days: {}, peak: 0 };
        x.sessions = [{ id: "s_one1", at: new Date().toISOString(), mode: "time", wpm: t.cur.w, raw: t.cur.w + 2, acc: 98, cons: 82, chars: 250, correctChars: 245, errors: 5, ms: 60000, layout: "qwerty" }];
        x.lifetime = { ...(x.lifetime || {}), sessions: 1, chars: 250, ms: 60000 };
        return x;
      });
    }, { me: ME, signedIn: !!API, t: track });
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p };
  }

  /* The insignia that can be seen in each element `sel` matches (each
     one a place for one person), and the accessible text of the place:
     aria-hidden parts left out, an aria-label read in place of what it
     names. */
  const count = (p, sel, rank) => p.evaluate(({ sel, rank }) => {
    const seen = (el) => {
      if (!el.getClientRects().length) return false;
      for (let e = el; e; e = e.parentElement) {
        const cs = getComputedStyle(e);
        if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0) return false;
        if (e.classList && (e.classList.contains("visually-hidden") || e.classList.contains("sr-only"))) return false;
      }
      const r = el.getBoundingClientRect();
      return r.width > 3 && r.height > 3;
    };
    const said = (el) => {
      if (el.nodeType === 3) return el.nodeValue;
      if (el.nodeType !== 1 || el.getAttribute("aria-hidden") === "true") return "";
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return "";
      if (el.hasAttribute("aria-label")) return " " + el.getAttribute("aria-label") + " ";
      return [...el.childNodes].map(said).join("");
    };
    return [...document.querySelectorAll(sel)].filter((el) => el.getClientRects().length).map((el) => {
      const marks = [...el.querySelectorAll(".rank-tag svg, .disc__patch, [data-ranks-you-mark] svg, [data-rank-own-mark] svg, svg [data-rank-patch]")].filter(seen);
      const text = said(el).replace(/\s+/g, " ").trim();
      const times = rank ? text.split(rank).length - 1 : null;
      return { n: marks.length, kinds: marks.map((x) => (x.classList.contains("disc__patch") ? "patch" : "inline")).join("+"), times, text: text.slice(0, 80) };
    });
  }, { sel, rank });
  const one = (rows) => rows.length > 0 && rows.every((r) => r.n === 1);
  const named = (rows) => rows.every((r) => r.times === 1);
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, `${name}.png`) }); };

  for (const theme of ["light", "dark"]) {
    for (const width of [390, 1440]) {
      const at = `${theme}, ${width} px`;

      /* You's head: the rank before the codename (or alone, without
         one), and no patch on the picture. */
      {
        const { ctx, p } = await open("/menu/you/", { width, theme });
        await p.waitForSelector("[data-you-handle] .rank-tag", { timeout: 10000 }).catch(() => {});
        await p.waitForTimeout(300);
        const rows = await count(p, "[data-you-head]", "Scout");
        chk(one(rows) && rows[0].kinds === "inline" && named(rows), `You's head (${at}): one insignia, before the ${API ? "codename" : "rank's name"}; the rank named once`, JSON.stringify(rows));
        /* The study partner's row, under the head. */
        if (API) {
          await p.waitForSelector("#you-partner .you-partner__row", { timeout: 10000 }).catch(() => {});
          const pr = await count(p, "#you-partner .you-partner__row", "Marksman");
          chk(one(pr) && pr[0].kinds === "inline" && named(pr), `the study partner's row (${at}): one insignia, before the codename`, JSON.stringify(pr));
        }
        await shot(p, `you-${width}-${theme}`);
        /* A nameplate hides the rank's line, so the picture's patch is
           the one insignia, and it stays: it is there once the plate is
           drawn, and still there after several seconds and a second paint
           of the head (December 9, 2026: it showed at first, then went,
           because a later paint drew the picture without it). */
        if (width === 1440 && theme === "light") {
          await p.evaluate(async () => {
            const m = await import("/assets/js/profiles.js");
            m.updateActive((x) => {
              const at = new Date().toISOString();
              x.depot = { ...(x.depot || {}), bought: { ...((x.depot && x.depot.bought) || {}), "nameplate-brass": { at, price: 1 }, "background-desk": { at, price: 1 } } };
              x.preferences = { ...(x.preferences || {}), outfit: ["nameplate-brass", "background-desk"] };
              return x;
            });
          });
          await p.reload({ waitUntil: "load" });
          const plated = await p.waitForSelector("[data-you-plate]:not([hidden]) svg", { timeout: 10000 }).then(() => true, () => false);
          await p.waitForTimeout(1200);
          const at1 = await p.evaluate(() => !!document.querySelector("[data-you-head] [data-you-disc] > .disc__patch"));
          /* A second paint, as a saved profile or a synced one makes. */
          await p.evaluate(() => window.dispatchEvent(new CustomEvent("gt:profiles-saved", { detail: { id: null } })));
          await p.waitForTimeout(5000);
          const after = await p.evaluate(() => {
            const el = document.querySelector("[data-you-head] [data-you-disc] > .disc__patch");
            const r = el && el.getBoundingClientRect();
            return { patch: !!el, shown: !!r && r.width > 3, tags: document.querySelectorAll("[data-you-head] .rank-tag svg").length && [...document.querySelectorAll("[data-you-head] .rank-tag svg")].filter((x) => x.getClientRects().length).length };
          });
          chk(plated && at1 && after.patch && after.shown, `You's head with a nameplate (${at}): the rank's patch is on the picture once the plate is drawn, and still there five seconds after a second paint`, JSON.stringify({ plated, at1, after }));
          await shot(p, `you-plate-${width}-${theme}`);
        }
        await ctx.close();
      }

      /* Stats' title: your picture, its patch, no rank written. */
      {
        const { ctx, p } = await open("/stats/", { width, theme });
        await p.waitForSelector("#stats-title [data-stats-you-patch] .disc__patch", { timeout: 10000 }).catch(() => {});
        const rows = await count(p, "#stats-title", "");
        chk(one(rows) && rows[0].kinds === "patch", `Stats' title (${at}): one insignia, the patch on your picture`, JSON.stringify(rows));
        await ctx.close();
      }

      /* The Ranks page: your rank, large, with no picture. */
      {
        const { ctx, p } = await open("/ranks/", { width, theme });
        await p.waitForSelector("[data-ranks-you]:not([hidden])", { timeout: 10000 }).catch(() => {});
        const rows = await count(p, "[data-ranks-you]", "Scout");
        chk(one(rows) && named(rows), `the Ranks page (${at}): one insignia beside your rank`, JSON.stringify(rows));
        await ctx.close();
      }

      if (!API) continue;

      /* The picture menu's head (with accounts only): signed in, the
         insignia is the patch on the picture, and the rank's name, with
         no mark of its own, lines up with the codename (owner, December
         7, 2026). */
      {
        const { ctx, p } = await open("/privacy/", { width, theme });
        await p.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
        /* At 390 px (portrait) the bar's You tab opens the menu, and the header's picture is not shown (release 400). */
        await p.click(width < 768 ? "#you-tab" : "#section-button-you");
        await p.waitForFunction(() => document.getElementById("picture-menu").open, null, { timeout: 5000 }).catch(() => {});
        await p.waitForSelector("[data-pm-card][data-painted]", { timeout: 5000 }).catch(() => {});
        await p.waitForTimeout(350);
        const rows = await count(p, "[data-pm-card]", "Scout");
        chk(one(rows) && rows[0].kinds === "patch" && named(rows), `the picture menu's head (${at}): one insignia, the patch on the picture, and none before the rank's name`, JSON.stringify(rows));
        await shot(p, `picture-menu-${width}-${theme}`);
        await ctx.close();
      }


      /* A leaderboard: each row the patch alone (its rank's name, where
         it shows, is in words); the entry sheet, the rank before the
         codename and no patch. */
      {
        const { ctx, p } = await open("/leaderboards/?board=time-15", { width, theme });
        await p.waitForSelector("#lb-rows tr .lb__disc .disc__patch", { timeout: 10000 }).catch(() => {});
        const rows = await count(p, "#lb-rows tr[data-handle]:not([data-handle='NewLynx'])", "");
        chk(rows.length === 3 && one(rows) && rows.every((r) => r.kinds === "patch"), `a leaderboard's rows (${at}): one insignia each, the patch`, JSON.stringify(rows));
        await p.click('#lb-rows tr[data-handle="BrassKestrel482"] .lb__open');
        await p.waitForSelector("#lb-entry[open]", { timeout: 5000 }).catch(() => {});
        await p.waitForTimeout(300);
        const sheet = await count(p, "#lb-entry .lb-entry__who", "Scout");
        chk(one(sheet) && sheet[0].kinds === "inline" && named(sheet), `the entry sheet (${at}): one insignia, before the codename, and no patch on the picture`, JSON.stringify(sheet));
        await shot(p, `entry-${width}-${theme}`);
        await ctx.close();
      }

      /* A public profile: the rank in the heading, no patch. */
      {
        const { ctx, p } = await open("/u/BrassKestrel482/", { width, theme });
        await p.waitForSelector("#u-handle .rank-tag", { timeout: 10000 }).catch(() => {});
        const rows = await count(p, ".u-head", "Courier");
        chk(one(rows) && rows[0].kinds === "inline" && named(rows), `a public profile (${at}): one insignia, before the codename`, JSON.stringify(rows));
        await ctx.close();
      }

      /* The results card's name line, as social/run-who.js draws it on
         a page. */
      {
        const { ctx, p } = await open("/privacy/", { width, theme });
        await p.evaluate(async () => {
          const m = await import("/assets/js/social/run-who.js");
          const line = await m.whoLine();
          if (line) { const box = document.createElement("div"); box.className = "results__who"; box.id = "one-who"; box.append(line); document.querySelector("main").prepend(box); }
        });
        await p.waitForTimeout(300);
        const rows = await count(p, "#one-who", "Scout");
        chk(one(rows) && rows[0].kinds === "inline" && named(rows), `the results card's name line (${at}): one insignia, after the codename, and no patch`, JSON.stringify(rows));
        await ctx.close();
      }

      /* A Field Post dispatch, opened: the rank in its line, no patch on
         the sender's picture under it. */
      {
        const { ctx, p } = await open("/you/inbox/", { width, theme });
        await p.waitForSelector('.inbox__row[data-kind="friend_ask"] .inbox__head', { timeout: 10000 }).catch(() => {});
        await p.evaluate(() => document.querySelectorAll('.inbox__row .inbox__head[aria-expanded="false"]').forEach((b) => b.click()));
        await p.waitForTimeout(300);
        const rows = await count(p, '.inbox__row[data-kind="friend_ask"]', "");
        chk(one(rows) && rows[0].kinds === "inline", `a notice in the inbox (${at}): one insignia, in its line, and none on the sender's picture`, JSON.stringify(rows));
        await ctx.close();
      }

      /* People's friends list: the rank before each codename, no patch. */
      {
        const { ctx, p } = await open("/you/friends/people/", { width, theme });
        await p.waitForSelector("#friends-following .rank-tag", { timeout: 10000 }).catch(() => {});
        await p.waitForTimeout(300);
        const rows = await count(p, "#friends-following > li.person, #friends-following > li:has(.disc)", "");
        const ranked = rows.filter((r) => !/PlainWren/.test(r.text));
        const plain = rows.filter((r) => /PlainWren/.test(r.text));
        chk(ranked.length === 2 && one(ranked) && ranked.every((r) => r.kinds === "inline") && plain.every((r) => r.n === 0), `People's friends list (${at}): one insignia for each ranked friend, before the codename; none for one without a rank`, JSON.stringify(rows));
        await ctx.close();
      }

      /* The Friends page: the rank in words under the codename, the patch
         on the picture. */
      {
        const { ctx, p } = await open("/you/friends/", { width, theme });
        await p.waitForSelector(".plist__item .disc", { timeout: 10000 }).catch(() => {});
        await p.waitForTimeout(300);
        const rows = await count(p, ".plist__item", "");
        const ranked = rows.filter((r) => !/PlainWren/.test(r.text));
        chk(ranked.length >= 1 && ranked.every((r) => r.n === 1), `the Friends page (${at}): one insignia for each ranked friend`, JSON.stringify(rows));
        await ctx.close();
      }
    }
  }
  chk(!errors.length, "no page errors", errors.slice(0, 3).join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
