/* check-ranks: twelve ranks over the skill level, and codenames
   (plans/guerrilla-theme.md, items 1 and 2; TODO.md, "Ranks with
   insignia"; the owner, 22 November 2026: "Definitely add their ranks to
   their handles").

   Node:
     A. The rank of every level, at every boundary, and the next rank's
        threshold ("Courier at 40 wpm").
     B. Up and down with the level's grace: a rank holds while the speed
        is within 2 wpm or 3% of its level's floor, and follows it past
        that (engine/skill.js, levelFor).
     C. The drawings: lib/og/rank-art.js and src/assets/img/ranks/ are the
        approved art (art/ranks/draw.mjs), brass #A27A0C the one fixed
        color, names as engine/rank.js has them; a picture of 32 px or
        more carries the patch, a smaller one none.
     D. The account service: ranks beside codenames (src/social/ranks.ts),
        the kept level (migration 0061) and the Worker's tests.
     E. The words: codename for handle on the pages a visitor reads, the
        guide and the privacy page say what a rank is and where it comes
        from, and What's new has the entry.
   Browser (BASE_URL; the account service answered by the gate):
     F. With accounts: the insignia and the rank's name before codenames
        on a leaderboard, the friends list, a dispatch and a profile; the
        patch on a leaderboard's pictures, and none beside a written
        insignia (release 252), in the light and the dark theme,
        16 px and legible. Your own rank on You and Stats at 48 px, with
        the next rank's threshold, in both builds.

   Run: node scripts/check-ranks.mjs
        BASE_URL=http://127.0.0.1:8970 node scripts/check-ranks.mjs
   RANKS_SHOTS=<dir> also saves screenshots of the pages it opens. */

import { existsSync, readFileSync, readdirSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { RANKS, rankOfLevel, rankByNo, nextRankText, rankFloorWpm, withRank } from "../src/assets/js/engine/rank.js";
import { levelFor } from "../src/assets/js/engine/skill.js";
import { RANK_ART, BRASS, insigniaSvg, patchSvg, PATCH_MIN_PX } from "../lib/og/rank-art.js";
import { markSvg, ownerSvg } from "../lib/og/picture.js";
import { artSource, servedFiles, ART_JS, IMG_DIR } from "./rank-art.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const squash = (s) => String(s).replace(/\s+/g, " ");
let fails = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" && extra != null ? "  " + String(extra).slice(0, 400) : ""}`);
  if (!ok) fails++;
};

/* ---------------------------------------------------------------- A */
console.log("## A. The rank of every level");
{
  const WANT = [
    ["Recruit", 1, 4], ["Lookout", 5, 6], ["Scout", 7, 8], ["Courier", 9, 10], ["Fighter", 11, 12], ["Marksman", 13, 14],
    ["Squad Leader", 15, 16], ["Platoon Leader", 17, 18], ["Column Leader", 19, 21], ["Field Commander", 22, 25],
    ["Commander", 26, 31], ["Legend", 32, Infinity],
  ];
  chk(RANKS.length === WANT.length && RANKS.every((r, i) => r.name === WANT[i][0] && r.from === WANT[i][1] && r.to === WANT[i][2] && r.n === i + 1),
    "the owner's ranks, in order, over the levels decided", RANKS.map((r) => `${r.name} ${r.from}-${r.to}`).join(", "));
  const bad = [];
  for (const [name, from, to] of WANT) {
    for (const l of [from, Math.min(to, from + 40)]) if ((rankOfLevel(l) || {}).name !== name) bad.push(`${l}: ${(rankOfLevel(l) || {}).name}`);
    if (from > 1 && (rankOfLevel(from - 1) || {}).name === name) bad.push(`${from - 1} is already ${name}`);
  }
  chk(!bad.length, "each rank begins and ends at its levels, on both sides of every boundary", bad.join("; "));
  chk([0, -1, NaN, null, undefined, "x"].every((l) => rankOfLevel(l) === null) && rankOfLevel(999).name === "Legend",
    "no level, no rank; past 32, always Legend");
  /* Each level is 5 wpm: level = 1 + floor(wpm / 5). */
  const byWpm = (w) => rankOfLevel(1 + Math.floor(w / 5)).name;
  chk(byWpm(19.9) === "Recruit" && byWpm(20) === "Lookout" && byWpm(39.9) === "Scout" && byWpm(40) === "Courier" && byWpm(104.9) === "Column Leader" && byWpm(105) === "Field Commander" && byWpm(155) === "Legend",
    "from effective speed: Lookout from 20 wpm, Courier from 40, Field Commander from 105, Legend from 155");
  chk(nextRankText(7) === "Courier at 40 wpm" && nextRankText(1) === "Lookout at 20 wpm" && nextRankText(31) === "Legend at 155 wpm" && nextRankText(32) === "" && nextRankText(9, (w) => `${w * 5} cpm`) === "Fighter at 250 cpm",
    "the next rank's threshold, in the person's unit, and none after Legend");
  chk(rankByNo(3).name === "Scout" && rankByNo(13) === null && rankByNo(0) === null && rankByNo(2.5) === null && rankByNo(null) === null && rankFloorWpm(rankByNo(12)) === 155,
    "a rank from the number the service sends, and nothing from anything else");
  chk(withRank(rankByNo(3), "BrassKestrel482") === "Scout BrassKestrel482" && withRank(null, "BrassKestrel482") === "BrassKestrel482",
    "a rank and a codename read together, and a codename alone without one");
}

/* ---------------------------------------------------------------- B */
console.log("\n## B. Up and down, with the level's grace");
{
  /* Walk a speed through a list, as runs would move it. */
  const walk = (speeds) => { let l = 0; return speeds.map((w) => (l = levelFor(w, l))).map((x) => rankOfLevel(x).name); };
  const cases = [
    [[41, 38.1, 38], ["Courier", "Courier", "Courier"], "Courier at 41 wpm keeps its rank at 38.1 and 38 (within 2 wpm of 40)"],
    [[41, 37.9], ["Courier", "Scout"], "and goes down to Scout at 37.9"],
    [[37.9, 40], ["Scout", "Courier"], "and back up at 40, with no grace going up"],
    [[156, 151], ["Legend", "Legend"], "Legend at 156 wpm keeps its rank at 151 (within 3% of 155)"],
    [[156, 150.4], ["Legend", "Commander"], "and goes down at 150.4"],
    [[19.9, 20, 18.1, 17.9], ["Recruit", "Lookout", "Lookout", "Recruit"], "Recruit, Lookout at 20, kept at 18.1, Recruit at 17.9"],
    [[106, 102, 101.8], ["Field Commander", "Field Commander", "Column Leader"], "Field Commander at 106 kept at 102, Column Leader at 101.8"],
  ];
  for (const [speeds, want, name] of cases) {
    const got = walk(speeds);
    chk(JSON.stringify(got) === JSON.stringify(want), name, got.join(", "));
  }
  /* Inside a rank, the level moves and the rank stays. */
  chk(walk([62, 66, 71, 69.5]).join() === "Marksman,Marksman,Squad Leader,Squad Leader", "a level up inside Marksman keeps Marksman; Squad Leader at 71 holds at 69.5");
}

/* ---------------------------------------------------------------- C */
console.log("\n## C. The drawings");
{
  chk(read("lib/og/rank-art.js") === artSource(), "lib/og/rank-art.js is the approved art, as scripts/rank-art.mjs writes it");
  const served = servedFiles();
  const inSite = existsSync(IMG_DIR) ? readdirSync(IMG_DIR).filter((f) => f.endsWith(".svg")).sort() : [];
  chk(served.length === 24 && inSite.join() === served.map((f) => f.name).join() && served.every((f) => readFileSync(join(IMG_DIR, f.name), "utf8") === f.text),
    "src/assets/img/ranks/ serves each insignia and its patch, as approved", `${inSite.length} files`);
  chk(RANK_ART.length === RANKS.length && RANK_ART.every((a, i) => a.n === RANKS[i].n && a.id === RANKS[i].id && a.name === RANKS[i].name),
    "the drawings' names are engine/rank.js's");
  const colors = new Set();
  for (const a of RANK_ART) for (const svg of [insigniaSvg(a.n), patchSvg(a.n)]) for (const c of svg.match(/#[0-9A-Fa-f]{3,6}\b/g) || []) colors.add(c.toUpperCase());
  chk(BRASS === "#A27A0C" && [...colors].every((c) => c === BRASS || c === "#111" || c === "#FFF"), "brass #A27A0C is the one fixed color; ink and paper are the theme's", [...colors].join(" "));
  chk(RANK_ART.every((a) => !/class="ink/.test(a.body) || /var\(--rank-ink/.test(insigniaSvg(a.n))) && RANK_ART.every((a) => /var\(--rank-paper/.test(patchSvg(a.n)) && /var\(--rank-ink/.test(patchSvg(a.n))), "ink and paper come from the page's theme");
  chk(insigniaSvg(3, { size: 16 }).includes('width="16" height="16"') && insigniaSvg(3, { size: 48 }).includes('width="48"') && /aria-hidden="true"/.test(insigniaSvg(3)),
    "16 px beside a codename, 48 px for your own, hidden from a screen reader (the name is written beside it)");
  const big = markSvg({ cut: "head", face: "grin", band: "teal", size: 64, rank: 3 });
  const small = markSvg({ cut: "head", face: "grin", band: "teal", size: 24, rank: 3 });
  const owner = ownerSvg({ size: 56, rank: 12 });
  chk(PATCH_MIN_PX === 32 && /data-rank-patch/.test(big) && !/data-rank-patch/.test(small) && /data-rank-patch/.test(owner) && !/data-rank-patch/.test(markSvg({ size: 64 })),
    "lib/og/picture.js composes the patch on a picture of 32 px or more, and on none smaller or without a rank");
  chk(big.indexOf("data-rank-patch") > big.indexOf("</g>"), "the patch is drawn outside the circle's clip, so it may break the circle");
  const card = read("lib/og/card.js"), run = read("lib/og/run-card.js"), val = read("lib/og/validate.js"), rm = read("lib/og/r-meta.js");
  chk(/rank \}\);/.test(card) && /rank: opts\.rank/.test(run) && /rk: params\.has\("rk"\) && params\.has\("by"\)/.test(val) && /"pic", "rk",/.test(rm),
    "share cards carry the rank beside the codename (rk, only beside by), and its patch on the picture");
}

/* ---------------------------------------------------------------- D */
console.log("\n## D. The account service");
{
  const ranks = read("workers/api/src/social/ranks.ts"), index = read("workers/api/src/index.ts"), ts = read("workers/api/src/lb/time-skill.ts");
  chk(/await withRanks\(response, env\)/.test(index), "every answer that names a person goes through withRanks");
  chk(/handle: "rankNo", from: "fromRankNo", with: "withRankNo"/.test(ranks), "beside a codename under handle, from and with");
  chk(/FROM lb_skill s WHERE s\.user_id = u\.id/.test(ranks) && /json_extract\(p\.summary, '\$\.skill\.level'\)/.test(ranks) && /return response;\s*\}\s*\}\s*$/.test(ranks.trim() + "\n"),
    "from the measured Skill level first, the published level second, and never failing an answer");
  chk(/const level = levelFor\(s\.wpm, before\);/.test(ts) && existsSync(join(ROOT, "workers/api/migrations/0061_rank_level.sql")) && /ALTER TABLE lb_skill ADD COLUMN level INTEGER/.test(read("workers/api/migrations/0061_rank_level.sql")),
    "a Skill track keeps its level with the grace (migration 0061)");
  chk(existsSync(join(ROOT, "workers/api/test/ranks.test.ts")) && ["where a rank comes from", "a Skill track's level keeps the level's grace", "answers carry rankNo beside each codename"].every((d) => read("workers/api/test/ranks.test.ts").includes(`describe("${d}"`)),
    "the Worker's tests are there (workers/api/test/ranks.test.ts)");
  /* The service deploys and migrates on every push since December 1, 2026; the old steps by hand are kept in the archive. */
  chk(/0061_rank_level/.test(read("notes/todo-archive-2026-12-01.md")) && !/0061_rank_level/.test(read("TODO.md")), "the old steps by hand for migration 0061 are archived, out of TODO.md");
}

/* ---------------------------------------------------------------- E */
console.log("\n## E. The words");
{
  const pages = {
    "src/you-account.njk": ["a codename made for you", ">Codename</span>", ">New codename</button>", '["Your codename", "Generated, never typed. A new codename changes the address of your public page."]'],
    "src/you-friends-people.njk": [">Add by codename</label>", '["Codenames", "Matched exactly, capitals included."]'],
    "src/u.njk": ["picked a new codename, which changes the address"],
    "src/you-inbox.njk": ["Someone pressed Add friend on your codename."],
    "src/assets/js/social/add-friend.js": ['"That codename cannot be added."', '"That is your own codename."'],
    "src/assets/js/pages/account-panel.js": ['"No account has that codename. Codenames are matched exactly, capitals included."', "`Your codename is now ${handle}.`"],
  };
  const missing = [];
  for (const [f, list] of Object.entries(pages)) { const s = read(f); for (const w of list) if (!s.includes(w)) missing.push(`${f}: ${w}`); }
  chk(!missing.length, "a visitor reads codename, never handle, on Account, People, the profile and the Field Post", missing.join(" | "));
  chk(/codename handle/.test(read("src/_data/navigation.js")) && /codename handle/.test(read("src/assets/js/util/settings-meta.js")), "search still finds them by handle");
  const guide = squash(read("src/_includes/partials/guide/xp-and-levels.md"));
  chk(/\*\*Ranks\.\*\* Each level has a rank: \{% for r in ranks %\}/.test(guide) && guide.includes("Your rank follows your level up and down, with the same grace.") && guide.includes("the speed where the next rank begins"),
    "the guide lists the ranks from the data and says they follow the level");
  const priv = squash(read("src/privacy.md"));
  const P = ["Wherever the site shows your codename, to you or to anyone else, it shows your rank with it: its name, before the codename or, on the leaderboards, after it, and its insignia once, before the name or as a patch on your picture.",
    "The rank comes from the skill level your runs produce:", "Only the rank is sent with your codename, never the level or the speed under it."];
  chk(P.every((s) => priv.includes(s)), "the privacy page says the rank shows wherever the codename does, and comes from the skill level the runs produce", P.filter((s) => !priv.includes(s)).join(" | "));
  const where = priv.indexOf("**Your rank.**"), on = priv.indexOf('<h2 id="site-totals">'), end = priv.indexOf("{% endif %}## Cookies");
  chk(where > on && where < end, "and only in the build with accounts");
  const entry = existsSync(join(ROOT, "src/changelog/release-141.md")) ? read("src/changelog/release-141.md") : "";
  chk(/release: 141/.test(entry) && /Handles are now called codenames/.test(entry) && /from Recruit to Legend/.test(entry), "What's new has the entry");
}

/* ---------------------------------------------------------------- build */
const built = existsSync(join(SITE, "index.html"));
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const m = tag && tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const API = built ? apiOf(readFileSync(join(SITE, "index.html"), "utf8")) : null;
if (built) {
  console.log(`\n## The build, with accounts ${API ? "on" : "off"}`);
  const you = readFileSync(join(SITE, "menu/you/index.html"), "utf8"), stats = readFileSync(join(SITE, "stats/index.html"), "utf8");
  chk(!/data-rank-own\b/.test(you) && /data-you-speed-sub\b/.test(you) && /data-rank-own\b/.test(stats), "Stats has the place for your own rank; You has it in its head (release 229)");
  const guide = readFileSync(join(SITE, "guide/index.html"), "utf8").replace(/<[^>]+>/g, "");
  chk(/Each level has a rank: Recruit for levels 1 to 4, Lookout for levels 5 and 6,[^.]*, and Legend for levels 32 and up\./.test(squash(guide)), "the guide's list of ranks, as built");
  chk(API ? /your rank shows before your codename/.test(guide) : !/codename/i.test(guide), API ? "with accounts, the guide says where a rank shows" : "without accounts, the guide never names a codename");
  chk(existsSync(join(SITE, "assets/img/ranks/rank-03-scout.svg")) && existsSync(join(SITE, "assets/js/og/rank-art.js")) && existsSync(join(SITE, "assets/js/engine/rank.js")), "the insignia and the rank modules are served");
}

/* ---------------------------------------------------------------- F */
if (B && built) {
  console.log(`\n## F. In a browser (accounts ${API ? "on, against a stand-in service" : "off"})`);
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const SHOTS = process.env.RANKS_SHOTS ? resolve(process.env.RANKS_SHOTS) : "";
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const now = Date.now();
  const ME = "QuietOtter";
  const cors = API ? { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" } : {};
  const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
  const entry = (rank, handle, wpm, rankNo, pic = null) => ({ rank, handle, wpm, raw: wpm + 4, acc: 98, consistency: 80, ms: 15000, at: new Date(now).toISOString(), layout: "qwerty", public: true, pic, proof: null, ...(rankNo ? { rankNo } : {}) });
  const BOARD = { board: "time-15", period: "2026-W47", layout: null, entries: [entry(1, "BraveFinch", 160.4, 12, "m:head:grin:teal"), entry(2, "CalmHeron", 110.2, 10), entry(3, "BrassKestrel482", 33.1, 3, "m:head:calm:gold"), entry(4, "NewLynx", 21.0)], total: 4, now: new Date(now).toISOString(), resetsAt: new Date(now + 3 * 864e5).toISOString(), first: "2026-W47", near: false, version: 2 };
  const nowMin = Math.round(now / 60000);
  const track = (l, w) => ({ pace: [0, 0, 0, 0, 0, 0], keys: {}, bg: {}, runs: [0, 0, 0], at: nowMin, cur: { x: Math.round(w * 140), w, l, p: [w * 100, w * 20, w * 20, 400], at: nowMin } });

  async function open(path, { width = 390, theme = "light", level = 7 } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 2, serviceWorkers: "block" });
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
        if (u.pathname === "/friends") return json(r, { following: [{ handle: "KeenLynx", mutual: true, public: false, pic: "m:head:wink:blue", rankNo: 6 }, { handle: "BrassKestrel482", mutual: true, public: true, pic: null, rankNo: 3 }, { handle: "PlainWren", mutual: false, public: false, pic: null }], followers: [{ handle: "CalmHeron", public: true, pic: null, rankNo: 10 }] });
        if (u.pathname === "/blocks") return json(r, { blocked: [] });
        if (u.pathname === "/feed") return json(r, { events: [], prefs: { share: false, best: true, book: true, badge: true } });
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
        x.skill = { tracks: t ? { "qwerty|keyboard": t } : {}, days: {}, peak: 0 };
        /* One run, so Stats draws its sections. */
        if (t) x.sessions = [{ id: "s_rank1", at: new Date().toISOString(), mode: "time", wpm: t.cur.w, raw: t.cur.w + 2, acc: 98, cons: 82, chars: 250, correctChars: 245, errors: 5, ms: 60000, layout: "qwerty" }];
        if (t) x.lifetime = { ...(x.lifetime || {}), sessions: 1, chars: 250, ms: 60000 };
        return x;
      });
    }, { me: ME, signedIn: !!API, t: level ? track(level, level * 5 - 2) : null });
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p };
  }
  /* What a rank tag looks like where it is: its name, the insignia's
     drawn size, and the contrast of its ink and its brass with the page. */
  const tagsIn = (p, sel) => p.evaluate((sel) => {
    const lum = (c) => { const m = String(c).match(/\d+(\.\d+)?/g); if (!m) return 1; const v = m.slice(0, 3).map((x) => { const s = Number(x) / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; } return getComputedStyle(document.body).backgroundColor; };
    return [...document.querySelectorAll(sel)].filter((t) => t.getClientRects().length).map((t) => {
      const svg = t.querySelector("svg"), r = svg.getBoundingClientRect();
      const ink = svg.querySelector('[fill^="var(--rank-ink"]'), brass = svg.querySelector('[fill="#A27A0C"]');
      const bg = bgOf(t);
      return { name: t.textContent.trim(), w: Math.round(r.width), h: Math.round(r.height), ink: ink ? cr(getComputedStyle(ink).fill, bg) : null, brass: brass ? cr("rgb(162, 122, 12)", bg) : null, next: (t.nextSibling && t.nextSibling.nextSibling && t.nextSibling.nextSibling.textContent) || "" };
    });
  }, sel);
  const patches = (p, sel) => p.evaluate((sel) => [...document.querySelectorAll(sel)].filter((d) => d.getClientRects().length).map((d) => {
    const pt = d.querySelector(".disc__patch"); const r = d.getBoundingClientRect(), q = pt && pt.getBoundingClientRect();
    return { size: Math.round(r.width), patch: !!pt && getComputedStyle(pt).display !== "none", left: q ? q.left <= r.left + r.width * 0.2 : false, low: q ? q.bottom >= r.bottom - r.height * 0.1 : false };
  }), sel);
  const legible = (tags) => tags.every((t) => t.w === 16 && t.h === 16 && (t.ink === null || t.ink >= 4.5) && (t.brass === null || t.brass >= 3));
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: false }); };

  for (const theme of ["light", "dark"]) {
    for (const width of [390, 1440]) {
      const at = `${theme}, ${width} px`;
      if (API) {
        /* A leaderboard. */
        {
          const { ctx, p } = await open("/leaderboards/?board=time-15", { width, theme });
          await p.waitForSelector(".lb__open .rank-tag", { timeout: 10000 }).catch(() => {});
          const tags = await tagsIn(p, ".lb__open .rank-tag");
          const names = await p.evaluate(() => [...document.querySelectorAll(".lb__open")].map((b) => b.textContent.replace(/\s+/g, " ").trim()));
          /* Release 202 (the owner's approved design of November 28, 2026):
             the codename, then the rank's name in quieter type, which goes
             below 400 px; the insignia is the patch on the picture, not a
             tag on the row. */
          chk(names.join("|") === "BraveFinch Legend|CalmHeron Field Commander|BrassKestrel482 Scout|NewLynx", `a leaderboard (${at}): the rank's name after each codename the service ranked, the codename alone otherwise`, names.join("|"));
          chk(tags.length === 0, `and no insignia tag on the row: the patch on the picture shows the rank`, JSON.stringify(tags.map((t) => [t.w, t.ink && t.ink.toFixed(1), t.brass && t.brass.toFixed(1)])));
          const ps = await patches(p, "#lb-rows .lb__disc");
          chk(ps.length === 4 && ps.slice(0, 3).every((x) => x.size >= 32 && x.patch && x.left && x.low) && !ps[3].patch, "the patch at the lower left of each ranked picture (32 px), none without a rank", JSON.stringify(ps));
          await shot(p, `leaderboard-${width}-${theme}`);
          await ctx.close();
        }
        /* The friends list. */
        {
          const { ctx, p } = await open("/you/friends/people/", { width, theme });
          await p.waitForSelector("#friends-following .rank-tag", { timeout: 10000 }).catch(() => {});
          const names = await p.evaluate(() => [...document.querySelectorAll("#friends-following .friends__handle, #friends-followers .friends__handle")].map((b) => b.textContent.replace(/\s+/g, " ").trim()));
          const tags = await tagsIn(p, "#friends-following .rank-tag, #friends-followers .rank-tag");
          chk(names.join("|") === "Marksman KeenLynx|Scout BrassKestrel482|PlainWren|Field Commander CalmHeron", `the friends list (${at}): ranks before codenames`, names.join("|"));
          chk(tags.length >= 2 && legible(tags), "16 px and legible, on each one in view", JSON.stringify(tags.map((t) => [t.w, t.ink && t.ink.toFixed(1)])));
          /* One insignia for a person (release 252): the tag before the
             codename, and no patch on the picture beside it. */
          const ps = await patches(p, "#friends-following .disc");
          chk(ps.length === 3 && ps.every((x) => !x.patch), "and no patch on the pictures beside them: one insignia each", JSON.stringify(ps));
          await shot(p, `friends-${width}-${theme}`);
          await ctx.close();
        }
        /* A dispatch in the Field Post. */
        if (width === 390) {
          const { ctx, p } = await open("/you/inbox/", { width, theme });
          await p.waitForSelector('.inbox__row[data-kind="friend_ask"] .inbox__line .rank-tag', { timeout: 10000 }).catch(() => {});
          const line = await p.evaluate(() => { const l = document.querySelector('.inbox__row[data-kind="friend_ask"] .inbox__line'); return l ? l.textContent.replace(/\s+/g, " ").trim() : ""; });
          const tags = await tagsIn(p, '.inbox__row[data-kind="friend_ask"] .inbox__line .rank-tag');
          chk(line === "Scout BrassKestrel482 asks to be your friend." && tags.length === 1 && legible(tags), `a dispatch (${at}): "Scout BrassKestrel482 asks to be your friend.", with the insignia`, line);
          await ctx.close();
        }
        /* A public profile. */
        if (width === 390) {
          const { ctx, p } = await open("/u/BrassKestrel482/", { width, theme });
          await p.waitForSelector("#u-handle .rank-tag", { timeout: 10000 }).catch(() => {});
          const h = await p.evaluate(() => document.getElementById("u-handle").textContent.replace(/\s+/g, " ").trim());
          const ps = await patches(p, "#u-disc");
          chk(h === "Courier BrassKestrel482" && ps.length === 1 && !ps[0].patch && ps[0].size >= 64, `a profile (${at}): the rank in the heading, and no patch on the large picture (release 252: one insignia)`, JSON.stringify({ h, ps }));
          await ctx.close();
        }
      }
      /* Your own rank, large: You and Stats, in both builds. */
      {
        const { ctx, p } = await open("/menu/you/", { width, theme, level: 7 });
        /* Release 229 (the owner, November 30, 2026: "no need to
           duplicate the rank text here"): the rank before the codename is
           the link to the ranks page, its insignia as tall as the
           letters; the next rank's threshold is the speed tile's line. */
        await p.waitForSelector("[data-you-handle] .you-head__rank", { timeout: 10000 }).catch(() => {});
        const own = await p.evaluate(() => {
          const a = document.querySelector("[data-you-handle] .you-head__rank");
          const svg = a && a.querySelector("svg"), h = document.querySelector("[data-you-handle]");
          const fs = parseFloat(getComputedStyle(h).fontSize);
          return { row: !!document.querySelector("[data-you-head] [data-rank-own]"), href: a && a.getAttribute("href"), label: a && a.getAttribute("aria-label"), w: svg ? Math.round(svg.getBoundingClientRect().width) : 0, fs: Math.round(fs), sub: (document.querySelector("[data-you-speed-sub]") || {}).textContent };
        });
        chk(!own.row && own.href === "/ranks/" && own.label === "Scout, all the ranks" && Math.abs(own.w - own.fs) <= 1 && own.sub === "Last 30 days. Courier at 40 wpm.", `You (${at}): the rank is the link to the ranks page, its insignia 1em, and the next rank under the speed`, JSON.stringify(own));
        const head = await p.evaluate(() => document.querySelector("[data-you-handle]").textContent.replace(/\s+/g, " ").trim());
        chk(head === (API ? `Scout ${ME}` : "Scout"), API ? "and your rank before your codename in the head" : "and, without a codename, your rank alone in its place", head);
        await shot(p, `you-${width}-${theme}${API ? "" : "-no-accounts"}`);
        await ctx.close();
      }
      if (width === 390) {
        const { ctx, p } = await open("/stats/", { width, theme, level: 9 });
        await p.waitForSelector("#level [data-rank-own]:not([hidden])", { timeout: 15000 }).catch(() => {});
        const own = await p.evaluate(() => { const el = document.querySelector("#level [data-rank-own]"); return el ? { shown: !el.hidden, name: el.querySelector("[data-rank-own-name]").textContent, next: el.querySelector("[data-rank-own-next]").textContent, w: el.querySelector("svg") ? Math.round(el.querySelector("svg").getBoundingClientRect().width) : 0 } : null; });
        chk(own && own.shown && own.name === "Courier" && own.next === "Fighter at 50 wpm" && own.w === 48, `Stats (${at}): your rank at 48 px, and the next rank's threshold`, JSON.stringify(own));
        await ctx.close();
      }
    }
  }
  chk(!errors.length, "no script errors", errors.slice(0, 3).join(" | "));
  await browser.close();
} else if (!B) console.log("\n(no BASE_URL: the browser checks F are skipped)");

/* Release 296: What it takes is a real table of four rows (the owner's "plainer pages", December 5, 2026). */
{
  const njk = read("src/ranks.njk");
  const tbl = (njk.match(/<table class="fact-table ranks-how">[\s\S]*?<\/table>/) || [""])[0];
  const rows = tbl.split("<tr>").slice(2);
  chk(/<caption class="visually-hidden">What it takes/.test(tbl) && /<th scope="col">Part<\/th><th scope="col">How it works<\/th>/.test(tbl) && rows.length === 4 && rows.every((r) => /^<th scope="row">[^<]+<\/th><td>/.test(r)), "What it takes is a table with a caption, column headers and a row header in each of its four rows", `${rows.length} rows`);
  chk(!/ranks-how">\s*<li>/.test(njk) && /Speed<\/th><td>How fast you type/.test(tbl), "and no longer four paragraphs in a list");
}

console.log(`\n${fails ? `${fails} FAILED` : "all passed"}`);
process.exit(fails ? 1 : 0);
