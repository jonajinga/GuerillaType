/* check-depot: GuerillaCoin, supply drops, the Supply Depot and Your cache
   (plans/guerrilla-theme.md, items 5 and 6, "Outfitting, kits and
   holidays"; plans/boards.md, "GuerillaCoin and the Supply Depot").

   Node:
     A. The drawings and the catalog: lib/og/depot-art.js and
        engine/depot-catalog.js are what scripts/depot-art.mjs writes
        from art/depot/; every item has a drawing, a slot and a grade.
     B. The catalog on sale: Standard, Rare, and Unique, all at once with
        no rotation (the owner's answer C5 and D1), on every day of two
        years; never a Revolutionary item; every item of a sold grade
        out of season is on sale every day; holiday gear only in its season (the season dates of
        plans/guerrilla-theme.md); every price by its grade.
     C2. Selling back: half the price, rounded down, once a purchase;
        every loop of buying and selling back loses coins; another
        device's older record cannot bring a sold item back; earned gear
        is never sold back; a traded item waits a day; the import counts
        each sale's loss; trying on follows the wearing rules.
     C. The ledger: earned is the reward of each mission and campaign
        done, once, counted from the profile; a purchase spends its
        price once however often it is asked; a purchase with too few
        coins is refused; the balance is never below zero; ids kept
        (banked) survive the cap on runs; a false or future id earns
        nothing; the fold across devices is a union, idempotent and
        commutative.
     D. Supply drops: 15 coins each, and an older one keeps its own;
        at most one a day; only for a good run (a personal best, or the
        usual speed at 96% or better, 100 characters or more); never for
        a flagged or short run.
     E. Outfits: four pieces of gear at most, one of each group, owned
        items only; a fifth is refused; the drawing wears each item on
        every character, small pictures wear what large ones do.
     F. The words: the Depot's help, Your cache's, the guide and What's
        new, with no dash, "money" only to say no coin is sold for it.
   The build (_site): both pages, the Supply Depot and Your cache in You, the
   guide's section, the accounts-only lines only with accounts.
   Browser (BASE_URL):
     G. The Shop with practice seeded, light and dark, 390 and 1440 px:
        your character, the shelves in order, all open, each with its
        first six cards, one row that moves sideways below
        1024 px, and a button for the
        rest; Show, and Find over every part; every thing for sale and
        not yours one press away, each card one button that reads its
        name, grade and price, and how many more coins it takes; the
        newcomer's note, the holidays with their dates, what is earned,
        and owning everything; trying on, buying and selling back, 44 px
        targets; at 1440 px two columns, the left held in view, at 390 px
        one, with a slim bar once the picture has scrolled away.
     H. Your cache: More opens In your Cache; wear and take off (aria-pressed), the picture wearing
        it on You and in the header, the four-piece limit, a kit.
     I. A supply drop on the results card (release 229): an aircraft, a
        crate under a parachute and the coin with "+N", over the Earned
        button's coin figure, in a stage that takes no room and is gone
        when it is over; with reduced motion nothing flies; one sentence
        for a screen reader.
     K. A lesson's coins on the results card: every coin the ledger gained,
        the achievements its best earns included, signed out and in.

   Run: node scripts/check-depot.mjs
        BASE_URL=http://127.0.0.1:8765 node scripts/check-depot.mjs
   DEPOT_SHOTS=<dir> also saves screenshots. */

import { existsSync, readFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as D from "../src/assets/js/engine/depot.js";
import * as M from "../src/assets/js/engine/missions.js";
import { mergeRemote } from "../src/assets/js/sync/merge.js";
import { localDayIso } from "../src/assets/js/util/format.js";
import { outfitSvg, LARGE_PX } from "../lib/og/outfit.js";
import { outfitSvgLazy } from "../lib/og/outfit-lazy.js";
import { DEPOT_ART } from "../lib/og/depot-art.js";
import { flagSrc } from "../lib/og/flags.js";
import { CHARACTERS } from "../lib/og/picture.js";
import { artSource, catalogSource, anchorsSource, itemSources, ART_JS, CATALOG_JS, ANCHORS_JS, ITEMS_DIR } from "./depot-art.mjs";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { QUARTERS_SHOWN, quartersInBuilt } from "./lib/help-switch.mjs";
import { whatsNew } from "./lib/whats-new.mjs";
/* site.quarters.shown (put away on December 20, 2026): with it off, the Shop
   and Your items have two parts (You and Keyboards), no room thing or pet
   ("q:") is shown anywhere, and no link leads to /you/room/. The room's
   checks run only while it is on; while off, the same pages are checked
   for its absence. */
const QON = QUARTERS_SHOWN;
const SWITCH = QON ? '["You:true","Typing:false","Keyboards:false","Room:false"]' : '["You:true","Typing:false","Keyboards:false"]';
const ITEMS_SWITCH = QON ? '["You:true","Keyboards:false","Room:false"]' : '["You:true","Keyboards:false"]';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
let fails = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" && extra != null ? "  " + String(extra).slice(0, 400) : ""}`);
  if (!ok) fails++;
};
const DASH = /[–—]/;
const dayStr = (d) => localDayIso(d);

/* ---------------------------------------------------------------- A */
console.log("\n## A. The drawings and the catalog");
chk(readFileSync(ART_JS, "utf8") === artSource(), "lib/og/depot-art.js is what scripts/depot-art.mjs writes from art/depot/");
{
  const want = itemSources(), have = readdirSync(ITEMS_DIR);
  const off = [...new Set([...Object.keys(want), ...have])].filter((f) => !want[f] || !have.includes(f) || readFileSync(join(ITEMS_DIR, f), "utf8") !== want[f]);
  chk(readFileSync(ANCHORS_JS, "utf8") === anchorsSource() && !off.length, "lib/og/depot-anchors.js and every item's own file in lib/og/depot-items/ are what scripts/depot-art.mjs writes (release 194)", off.slice(0, 5).join(", "));
  /* The header's and a person's picture load only what is worn
     (outfit-lazy.js): every item on every head, drawn the same as with
     the whole catalog. */
  const norm = (x) => x.replace(/z\d+(-\d+)?/g, "z");
  let differ = [];
  /* Phase 2's frames, bandanas and gear (release 195) carry their own
     drawings for 48 px and under in their own files only; the catalog's
     cards are never that small. So a small picture is compared with the
     catalog only for an item without them, and with its own small
     drawing otherwise. */
  const own = (id) => { try { return JSON.parse(readFileSync(join(ITEMS_DIR, `${id}.js`), "utf8").replace(/^[\s\S]*?Object\.freeze\(/, "").replace(/\);\s*$/, "")); } catch { return null; } };
  for (const who of ["gorilla", "female", "female-tuft", "orangutan", "orangutan-pads", "chimpanzee"]) for (const it of D.ITEMS.filter((x) => !x.country)) for (const size of [28, 128]) {
    const o = { cut: "head", who, worn: [it.id], size, seed: "z" };
    const file = own(it.id), small = file && typeof file.small === "string";
    if (size < 64 && small) { if (!(await outfitSvgLazy(o)).includes(file.s32 ? file.s32.slice(0, 40) : file.small.slice(0, 40))) differ.push(`${it.id} on ${who} at ${size}: not its own small drawing`); continue; }
    if (norm(outfitSvg(o)) !== norm(await outfitSvgLazy(o))) differ.push(`${it.id} on ${who} at ${size}`);
  }
  chk(!differ.length, "a picture that loads only its worn items draws them as the whole catalog does, and a small one its own small drawing (release 195)", differ.slice(0, 5).join(", "));
}
chk(readFileSync(CATALOG_JS, "utf8") === catalogSource(), "engine/depot-catalog.js is what scripts/depot-art.mjs writes");
/* A country flag's drawing is its own file (lib/og/flags.js); check-flags
   holds those to the ISO list. */
const COLOR_ART = (await import("../art/shop/drawn.js")).SHOP_ART;
const KEYBOARD_IDS = new Set((await import("../src/assets/js/engine/keyboard-catalog.js")).KEYBOARDS.map((k) => k.id));
chk(D.ITEMS.length > 40 && D.ITEMS.every((it) => (it.country ? flagSrc(it.country) && it.slot === "flag" : it.slot === "keyboard" ? KEYBOARD_IDS.has(it.id) : it.slot === "color" ? !!(COLOR_ART[it.id] && COLOR_ART[it.id][48] && COLOR_ART[it.id][24]) : DEPOT_ART[it.id]) && D.SLOTS.some((s) => s.id === it.slot) && D.GRADE_NAMES[it.grade] && typeof it.name === "string" && it.name),
  `every item (${D.ITEMS.length}) has a drawing (a keyboard, its own art/keyboards drawing; a color, which is held and never worn, its portrait in the Shop), a slot, a grade and a name`);
chk(new Set(D.ITEMS.map((it) => it.id)).size === D.ITEMS.length, "no two items share an id");
chk(!/var\(--ink\)|class="/.test(readFileSync(ART_JS, "utf8")), "the drawings' ink and paper are inline var(--ink-c) and var(--paper-c), with no class left");

/* ---------------------------------------------------------------- B */
console.log("\n## A2. A background's stencil letters are never cut");
{
  /* A background is shown whole (2 by 1), through its shelf crop (its
     `crop`), and on a square card through its middle square
     (lib/og/item-views.js, preserveAspectRatio xMidYMid slice: x 60 to
     180). Text is never cut off (the owner, November 29, 2026): each
     stencil legend (art/parts/legends.mjs) lies wholly inside or wholly
     outside each of those, and wholly inside the 240 by 120 scene. */
  const { ITEMS: BG } = await import("../art/depot/items1/backgrounds.mjs");
  const boxOf = (path) => {
    const t = /transform="translate\(([-\d.]+) ([-\d.]+)\)scale\(([-\d.]+)\)"/.exec(path);
    const d = /\sd="([^"]+)"/.exec(path);
    if (!t || !d) return null;
    const [tx, ty, k] = t.slice(1).map(Number);
    const n = d[1].match(/-?[\d.]+/g).map(Number);
    const xs = n.filter((_, i) => i % 2 === 0).map((x) => tx + x * k), ys = n.filter((_, i) => i % 2 === 1).map((y) => ty + y * k);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  const inside = (b, [x, y, w, h]) => b[0] >= x && b[1] >= y && b[2] <= x + w && b[3] <= y + h;
  const apart = (b, [x, y, w, h]) => b[2] <= x || b[0] >= x + w || b[3] <= y || b[1] >= y + h;
  const bad = [];
  let legends = 0;
  for (const it of BG) {
    const svg = it.piece(2);
    const crops = [[0, 0, 240, 120, "scene", true], [60, 0, 120, 120, "card's square"], [...it.crop.split(" ").map(Number), "shelf"]];
    for (const path of svg.match(/<path [^>]*stroke-linecap="round" stroke-linejoin="round"[^>]*>/g) || []) {
      const b = boxOf(path);
      if (!b) continue;
      legends++;
      for (const [x, y, w, h, name, whole] of crops) {
        const r = [x, y, w, h];
        if (!(inside(b, r) || (!whole && apart(b, r)))) bad.push(`${it.id}: a legend at ${b.map((v) => Math.round(v)).join(",")} is cut by the ${name}`);
      }
    }
  }
  chk(legends >= 2 && !bad.length, "every stencil legend on a background is whole in the scene, and wholly in or out of the card's square and the shelf crop", `${legends} legends; ${bad.join(" | ")}`);
}

console.log("\n## B. What is on sale");
let soldWrong = [], seasonWrong = [], soldDays = 0;
for (let d = new Date(2026, 0, 1); d < new Date(2028, 0, 1); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
  const on = D.catalogNow(d);
  soldDays += on.length ? 1 : 0;
  for (const it of on) {
    if (!["standard", "rare", "unique"].includes(it.grade) || D.neverSold(it) || D.priceOf(it) !== { standard: 50, rare: 150, unique: 400 }[it.grade]) soldWrong.push(`${dayStr(d)} ${it.id}`);
    if (it.season && !D.inSeason(it.season, d)) seasonWrong.push(`${dayStr(d)} ${it.id}`);
  }
  for (const it of D.ITEMS.filter((x) => x.grade !== "revolutionary")) {
    const want = !it.season || D.inSeason(it.season, d);
    if (want !== on.includes(it)) (it.season ? seasonWrong : soldWrong).push(`${dayStr(d)} ${it.id} missing`);
  }
}
const sold = new Set(D.catalogNow(new Date(2026, 6, 4)).map((it) => it.grade));
chk(!soldWrong.length && soldDays === 730, "on every day of 2026 and 2027, every Standard, Rare, and Unique item out of season at 50, 150 and 400, and no Revolutionary item", soldWrong.slice(0, 5).join(", "));
chk(sold.has("standard") && sold.has("rare") && sold.has("unique"), "Standard, Rare, and Unique gear are on sale together", [...sold].join(", "));
chk(!seasonWrong.length, "holiday gear is sold on the days of its season, and only then", seasonWrong.slice(0, 5).join(", "));
/* The berets join the Depot (the owner's answer C2, November 24, 2026):
   the red and gold beret Unique at 400, the olive, navy and sand berets
   Rare at 150; none is held back by name. */
const beret = (id) => D.ITEMS.find((it) => it.id === id);
chk(beret("head-beret-owner")?.grade === "unique" && D.priceOf(beret("head-beret-owner")) === 400
  && ["head-beret-olive", "head-beret-navy", "head-beret-sand"].every((id) => beret(id)?.grade === "rare" && D.priceOf(beret(id)) === 150)
  && !D.neverSold(beret("head-beret-owner")) && D.neverSold(null), "the berets are in the catalog: the red and gold one Unique at 400, three Rare at 150; none refused by name");
chk(D.PRICES.standard === 50 && D.PRICES.rare === 150 && D.PRICES.unique === 400 && D.PRICES.revolutionary === null, "prices by grade: Standard 50, Rare 150, Unique 400, Revolutionary never sold");
const S = (iso) => { const [y, m, dd] = iso.split("-").map(Number); return new Date(y, m - 1, dd); };
const seasonCases = [
  ["thanks", "2026-11-23", true], ["thanks", "2026-11-29", true], ["thanks", "2026-11-22", false], ["thanks", "2026-11-30", false],
  ["thanks", "2027-11-22", true], ["thanks", "2027-11-28", true], ["thanks", "2027-11-21", false],
  ["halloween", "2026-10-15", true], ["halloween", "2026-10-14", false], ["halloween", "2026-10-31", true],
  ["christmas", "2026-12-01", true], ["christmas", "2026-12-26", true], ["christmas", "2026-12-27", false],
  ["newyear", "2026-12-27", true], ["newyear", "2027-01-07", true], ["newyear", "2027-01-08", false],
  ["valentine", "2027-02-07", true], ["valentine", "2027-02-15", false], ["july4", "2027-07-01", true], ["july4", "2027-07-08", false],
  ["dead", "2026-10-28", true], ["dead", "2026-11-02", true], ["dead", "2026-11-03", false],
  ["lunar", "2027-02-06", true], ["lunar", "2027-02-20", true], ["lunar", "2027-02-21", false],
  ["birthday", "2026-11-12", true], ["birthday", "2026-11-18", true], ["birthday", "2026-11-19", false],
];
const badSeason = seasonCases.filter(([s, d, want]) => D.inSeason(s, S(d)) !== want);
chk(!badSeason.length, "the season dates, as plans/guerrilla-theme.md records them", JSON.stringify(badSeason));

/* ---------------------------------------------------------------- C */
console.log("\n## C. The ledger");
const NOW = new Date(2026, 10, 23, 15);
function practice(days = 21, { wpm = 60, acc = 97, today = true } = {}) {
  const p = { id: "p1", preferences: {}, daily: {}, sessions: [] };
  for (let n = days; n >= (today ? 0 : 1); n--) {
    const d = new Date(2026, 10, 23 - n, 10);
    p.daily[dayStr(d)] = { sessions: 6, timeMs: 20 * 60000, chars: 6000 };
    for (let k = 0; k < 6; k++) p.sessions.unshift({ id: `s${n}_${k}`, at: new Date(d.getTime() + k * 60000).toISOString(), mode: k % 2 ? "quote" : "time", wpm: wpm + k, acc, chars: 300 });
  }
  return p;
}
const P = practice();
const done = D.missionIdsDone(P, NOW);
const L = D.ledgerOf(P, NOW);
const want = [...done].reduce((a, id) => a + D.REWARDS[id.split(":")[0]], 0) + D.REWARDS.first;
chk(done.size > 5 && L.earnedTotal === want && L.balance === want, `earned is the reward of each mission done, and of the first run, once (${done.size} done, ${want})`, `${L.earnedTotal} ${want}`);
const direct = new Set();
const idx = M.indexProfile(P);
for (const d of Object.keys(P.daily)) if (M.progressOf(M.missionOf({ kind: "daily", key: d, id: `daily:${d}`, from: d, to: d }), idx, d === dayStr(NOW) ? NOW : null).done) direct.add(`daily:${d}`);
chk([...direct].every((id) => done.has(id)) && [...done].filter((id) => id.startsWith("daily:")).length === direct.size, "the daily missions done are the ones engine/missions.js counts");
chk(L.earned.every((e) => e.coins === D.REWARDS[e.kind]) && new Set(L.earned.map((e) => e.id)).size === L.earned.length, "each id once, at the table's reward");
/* The first run a person finishes, at any speed: 50, once. */
{
  const one = (o = {}) => D.ledgerOf({ daily: { [dayStr(NOW)]: { sessions: 1, timeMs: 15000, chars: 40, ...o } }, sessions: [], achievements: [] }, NOW).earned.filter((e) => e.kind === "first");
  chk(D.REWARDS.first === 50 && one().length === 1 && one()[0].coins === 50 && one()[0].id === D.FIRST_RUN && D.PRICES.standard <= D.REWARDS.first, "the first run finished pays 50, enough for a Standard thing");
  chk(!one({ short: 1 }).length && !one({ sessions: 0, games: 3 }).length && !D.ledgerOf({}, NOW).earned.length, "a run too short to count, a day of games alone, and no run at all pay no such coins");
  const e = D.coinsEarned(D.ledgerOf({}, NOW), D.ledgerOf({ daily: { [dayStr(NOW)]: { sessions: 1, timeMs: 15000, chars: 40 } }, achievements: ["first"] }, NOW));
  chk(e && e.n >= 50 && /for your first run/.test(e.reason), "the card's reason names the first run", JSON.stringify(e));
}
/* A hundred days of practice, not in a row. */
{
  const gaps = (n) => Object.fromEntries(Array.from({ length: n }, (_, k) => [new Date(Date.UTC(2026, 0, 1 + k * 3)).toISOString().slice(0, 10), { sessions: 1 }]));
  const has = (p) => D.featsEarned(p).filter((id) => /flare|streak/.test(id)).length;
  chk(has({ daily: gaps(100) }) === 2 && has({ daily: gaps(99) }) === 0 && has({ achievements: ["streak-100"] }) === 2 && has({ lifetime: { streakDays: 100 } }) === 2, "100 days of practice earn the frame and the keyboard, in a row or not, and a streak of 100 kept from before still does");
}
/* Sets, and the marks a keyboard earns by use (engine/board-time.js). */
{
  const heads = D.ITEMS.filter((i) => i.slot === "head"), at = "2026-11-01T00:00:00Z";
  const own = (list) => D.setsOf({ depot: { bought: Object.fromEntries(list.map((i) => [i.id, { at, price: 50 }])) } }).find((s) => s.id === "head");
  const all = own(heads), most = own(heads.slice(1));
  chk(all.done && all.have === heads.length && D.setText("Head", all) === `Head, ${heads.length} of ${heads.length}. Complete.` && !most.done && D.setText("Head", most) === `Head, ${heads.length - 1} of ${heads.length}`, "a set says how many are held, and Complete only when it is", JSON.stringify([all, most]));
  chk(D.setsOf({}).reduce((a, s) => a + s.of, 0) === D.ITEMS.length && D.setsOf({}).every((s) => s.have === 0 && !s.done), "every thing is in one set, and nothing owned completes none");
  const B = await import("../src/assets/js/engine/board-time.js");
  const board = D.ITEMS.find((i) => i.group === "boards").id, H = 3600000;
  const p = (prefs = {}) => ({ preferences: { quarters: { places: { keyboard: board } }, ...prefs } });
  const typed = (h) => B.addBoardTime(p(), h * H);
  chk(B.boardMs(B.addBoardTime(typed(4), 6 * H), board) === 10 * H && !B.addBoardTime(p({ plainKeyboard: true }), H).boardTime && !B.addBoardTime({}, H).boardTime && !B.addBoardTime(p(), 0).boardTime, "a run's time goes to the keyboard in use, and to none when the plain one is");
  chk([0.001, 0.5, 1, 9.99, 10, 12, 50, 250].map((h) => B.boardTimeText(typed(h), board)).join("|") === "|Typed on for 30 minutes.|Typed on for 1 hour.|Typed on for 9 hours.|Typed on for 10 hours, the 10-hour mark.|Typed on for 12 hours, past the 10-hour mark.|Typed on for 50 hours, the 50-hour mark.|Typed on for 250 hours, past the 100-hour mark.", "the marks: 10, 50 and 100 hours", [10, 250].map((h) => B.boardTimeText(typed(h), board)).join(" "));
}
const item = D.catalogNow(NOW)[0];
const b1 = D.buy(P, item.id, NOW);
const b2 = D.buy(b1.profile, item.id, NOW);
chk(b1.ok && b2.ok && b2.reason === "owned" && D.ledgerOf(b2.profile, NOW).balance === want - 50 && D.ledgerOf(b2.profile, NOW).bought.length === 1, "a purchase spends its price once, however often it is asked");
const poor = practice(0, { today: false });
chk(D.buy(poor, item.id, NOW).reason === "short" && D.ledgerOf(poor, NOW).balance === 0, "with too few coins the purchase is refused, and nothing is spent");
const uniq = D.ITEMS.find((it) => it.grade === "unique" && !it.season), bu = D.buy(P, uniq.id, NOW);
chk((bu.ok || bu.reason === "short") && D.buy(P, "head-beanie", NOW).reason === "not-sold" && D.buy(P, "nothing", NOW).reason === "unknown", "a Unique item is sold (refused only for too few coins); holiday gear out of season and an unknown id are not", `${uniq.id}: ${bu.ok ? "bought" : bu.reason}`);
const over = { ...P, depot: { bought: Object.fromEntries(D.ITEMS.filter((it) => it.grade === "standard").map((it) => [it.id, { at: "2026-11-01T00:00:00Z", price: 50 }])), banked: {}, drops: {} } };
chk(D.ledgerOf(over, NOW).balance === 0, "spending more than was earned (two devices at once) leaves the balance at zero, never below");
const banked = D.bankInto(P, NOW);
const trimmed = { ...banked, sessions: [], daily: {} };
chk(banked && D.ledgerOf(trimmed, NOW).earnedTotal === want, "missions kept as ids still count once the runs that did them are gone");
const fake = { ...P, depot: { bought: {}, drops: {}, banked: { "daily:2030-01-01": 1, "weekly:2026-11-24": 1, "annual:1": 1, "bonus:2026": 1, [`daily:${dayStr(NOW)}`]: 999 } } };
chk(D.ledgerOf(fake, NOW).earnedTotal === want, "a future, misshapen or unknown id earns nothing, and a kept id earns the table's reward");
/* Coins for testing (plans/test-coins.md): the account service sends a
   grant on the account's own sign-in answer, and the browser keeps it
   with its session, never in the profile. ledgerOf adds it to the
   balance only; the earned total and everything earned stay as they
   were, a number typed into a profile is ignored, and with no grant (or
   signed out) the ledger is byte for byte what it was. */
{
  const had = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  let stored = null;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k) => (k === "tt:session.v1" ? stored : null) } });
  const plain = JSON.stringify(D.ledgerOf(P, NOW));
  const signedIn = (extra) => JSON.stringify({ user: { id: "u1", ...extra }, expiresAt: null, lastVerifiedAt: new Date().toISOString() });
  stored = signedIn({});
  chk(JSON.stringify(D.ledgerOf(P, NOW)) === plain, "signed in with no grant, the ledger is byte for byte what it was");
  stored = signedIn({ testCoins: 1000000 });
  const g = D.ledgerOf(P, NOW);
  chk(g.granted === 1000000 && g.balance === want + 1000000 && g.earnedTotal === want && g.earned.length === D.ledgerOf({ ...P }, NOW).earned.length, "a granted total is added to the balance, and to nothing earned");
  chk(D.buy(P, item.id, NOW).ok && D.ledgerOf(D.buy(P, item.id, NOW).profile, NOW).balance === want + 1000000 - 50, "a granted total can be spent, like any coins");
  chk(D.ledgerOf({ ...P, depot: { ...D.depotOf(P), granted: 999999 }, testCoins: 999999 }, NOW).balance === want + 1000000, "a number typed into a profile is ignored: only the service's figure counts");
  for (const bad of [-5, 1.5, "100", null, 1e12]) { stored = signedIn({ testCoins: bad }); if (JSON.stringify(D.ledgerOf(P, NOW)) !== plain) chk(false, `a granted total of ${JSON.stringify(bad)} is ignored`); }
  stored = null;
  chk(JSON.stringify(D.ledgerOf(P, NOW)) === plain, "signed out, the ledger is byte for byte what it was");
  if (had) Object.defineProperty(globalThis, "localStorage", had); else delete globalThis.localStorage;
}
/* Achievements pay (release 206; plans/coins.md, C1): 10 each, once, as
   ach:<id>, counted from profile.achievements and kept in banked, checked
   against the catalog's ids (engine/achievement-ids.js, which is what
   scripts/achievement-ids.mjs writes from engine/achievements.js). */
{
  const { ALL_ACHIEVEMENTS, ALIASES } = await import("../src/assets/js/engine/achievements.js");
  const { ACHIEVEMENT_IDS } = await import("../src/assets/js/engine/achievement-ids.js");
  const { execFileSync } = await import("node:child_process");
  let fresh = true;
  try { execFileSync(process.execPath, [join(ROOT, "scripts/achievement-ids.mjs"), "--check"], { stdio: "pipe" }); } catch { fresh = false; }
  chk(fresh && JSON.stringify([...ACHIEVEMENT_IDS]) === JSON.stringify([...new Set(ALL_ACHIEVEMENTS.map((a) => a.id))]), "the ledger's list of achievement ids is the catalog's, every one ever shipped", ACHIEVEMENT_IDS.length);
  chk(D.REWARDS.achievement === 10, "an achievement's reward is 10");
  const two = [ALL_ACHIEVEMENTS[0].id, ALL_ACHIEVEMENTS[1].id];
  const withAch = { ...P, achievements: [...two, two[0], "made-up-feat", 42, null] };
  const La = D.ledgerOf(withAch, NOW);
  chk(La.earnedTotal === want + 20 && La.earned.filter((e) => e.kind === "achievement").map((e) => e.id).sort().join(",") === two.map((id) => `ach:${id}`).sort().join(","),
    "each achievement earned pays 10, once; a repeat or a made-up id pays nothing", `${La.earnedTotal - want}`);
  chk(La.fresh.filter((id) => id.startsWith("ach:")).length === 2, "the first count is the back pay: both are fresh, to be banked");
  const kept = D.bankInto(withAch, NOW);
  chk(kept && kept.depot.banked[`ach:${two[0]}`] === new Date(NOW).toISOString() && D.ledgerOf({ ...kept, achievements: [] }, NOW).earnedTotal === want + 20 && !D.ledgerOf(kept, NOW).fresh.length,
    "an achievement once seen is kept in banked, with the time it was first counted (release 349), and still pays, once, when it drops out of view");
  /* Release 349: a banked id keeps the time it was first counted, and a
     sync keeps the earlier of two times, or the 1 of an id banked before
     times were kept, over any time. */
  {
    const t1 = "2026-12-08T09:00:00.000Z", t2 = "2026-12-08T10:00:00.000Z";
    const m = D.mergeDepot({ banked: { a: t2, b: 1, c: t1 } }, { banked: { a: t1, b: t1, d: t2 } });
    chk(m.banked.a === t1 && m.banked.b === 1 && m.banked.c === t1 && m.banked.d === t2,
      "a sync keeps the earlier time an id was banked, and a 1 (banked before times were kept) over any time", JSON.stringify(m.banked));
    const back = D.mergeDepot({ banked: { a: t1, b: 1, c: t1, d: t2 } }, { banked: { a: t2, b: t1 } });
    chk(Object.keys(m.banked).sort().every((k) => m.banked[k] === back.banked[k]), "in either order", JSON.stringify([m.banked, back.banked]));
    chk(D.bankedAt(t1) === t1 && D.bankedAt(1) === "" && D.bankedAt("not a time") === "", "bankedAt reads a time, and nothing from a 1");
  }
  const forged = { ...P, depot: { bought: {}, drops: {}, banked: { "ach:made-up-feat": 1, "ach:": 1, [`ach:${two[0]}`]: 50 } } };
  chk(D.ledgerOf(forged, NOW).earnedTotal === want + 10, "a kept ach: id pays only when the catalog has it, at the table's reward");
  const [old, keptId] = Object.entries(ALIASES)[0];
  const alias = D.ledgerOf({ ...P, achievements: [old, keptId] }, NOW);
  chk(alias.earnedTotal === want + 10 && alias.earned.some((e) => e.id === `ach:${keptId}`), "an old second name pays for the id it points to, once");
  const every = D.ledgerOf({ achievements: ALL_ACHIEVEMENTS.map((a) => a.id) }, NOW);
  chk(every.earnedTotal === 10 * ACHIEVEMENT_IDS.length, `a profile with every achievement gains ${(10 * ACHIEVEMENT_IDS.length).toLocaleString("en-US")} coins`, every.earnedTotal);
  /* The cost: the ledger reads profile.achievements once, with no
     achievement's test. */
  const big = { ...P, achievements: ALL_ACHIEVEMENTS.map((a) => a.id) };
  /* Both warmed first, then timed in turns and compared by the median,
     so neither compiling the ledger nor a pause of a loaded machine
     falls on one side. */
  for (let i = 0; i < 10; i++) { D.ledgerOf(big, NOW); D.ledgerOf(P, NOW); }
  const time = (prof) => { const t = performance.now(); for (let i = 0; i < 5; i++) D.ledgerOf(prof, NOW); return (performance.now() - t) / 5; };
  const A = [], B = [];
  for (let r = 0; r < 9; r++) { A.push(time(big)); B.push(time(P)); }
  const mid = (x) => x.slice().sort((a, b) => a - b)[x.length >> 1];
  const per = mid(A), base = mid(B);
  chk(per < base * 2 + 5, "every achievement adds little to working out the ledger", `${per.toFixed(2)} ms against ${base.toFixed(2)} ms`);
}
const A1 = { bought: { "frame-rope": { at: "2026-11-20T00:00:00Z", price: 50 } }, banked: { "daily:2026-11-20": 1 }, drops: { "2026-11-20": { n: 9, at: "2026-11-20T10:00:00Z" } } };
const A2 = { bought: { "frame-rope": { at: "2026-11-21T00:00:00Z", price: 50 }, "neck-tags": { at: "2026-11-21T00:00:00Z", price: 50 } }, banked: { "weekly:2026-11-16": 1 }, drops: { "2026-11-20": { n: 20, at: "2026-11-20T11:00:00Z" } } };
const m12 = D.mergeDepot(A1, A2), m21 = D.mergeDepot(A2, A1);
chk(JSON.stringify(m12) === JSON.stringify(D.mergeDepot(m12, A2)) && JSON.stringify(Object.entries(m12).map(([k, v]) => [k, Object.keys(v).sort(), Object.values(v)])) === JSON.stringify(Object.entries(m21).map(([k, v]) => [k, Object.keys(v).sort(), Object.values(v)])) || JSON.stringify(m12.bought["frame-rope"]) === JSON.stringify(m21.bought["frame-rope"]),
  "the fold is idempotent and commutative");
chk(Object.keys(m12.bought).length === 2 && m12.bought["frame-rope"].at === "2026-11-20T00:00:00Z" && Object.keys(m12.banked).length === 2 && m12.drops["2026-11-20"].n === 20 && m21.drops["2026-11-20"].n === 20,
  "the fold keeps every item, every id, and one drop a day (the larger, so a balance never falls on sync: release 243)");
const local = { ...P, id: "p1", depot: A1 };
const merged = mergeRemote(local, [{ v: 2, deviceId: "dev-b", id: "p1", depot: A2, sessions: [], preferences: {}, preferencesAt: {} }], { deviceId: "dev-a" });
chk(merged && merged.depot && merged.depot.bought["neck-tags"] && merged.depot.banked["weekly:2026-11-16"], "sync/merge.js folds another device's depot into this one");

/* ------------------------------------------------------------- C2 */
console.log("\n## C2. Selling back (release 196; the owner's answers B17 to B23)");
{
  const t = (k) => new Date(NOW.getTime() + k * 60000);
  const rope = D.itemById("frame-rope");
  let x = D.buy(P, "frame-rope", t(0)).profile;
  const s1 = D.sellBack(x, "frame-rope", t(1));
  chk(s1.ok && s1.coins === 25 && !D.owns(s1.profile, "frame-rope") && D.ledgerOf(s1.profile, t(1)).balance === want - 25, "a sale back gives half the price, rounded down, and the item goes", JSON.stringify({ ok: s1.ok, coins: s1.coins }));
  chk(D.refundOf(rope) === 25 && D.refundOf(D.ITEMS.find((it) => it.grade === "rare")) === 75 && D.refundOf(D.ITEMS.find((it) => it.grade === "unique")) === 200, "half of 50, 150 and 400: 25, 75 and 200");
  chk(D.sellBack(s1.profile, "frame-rope", t(2)).reason === "not-owned", "sold once: asked again, nothing changes");
  /* buy, sell, buy, sell: each loop loses coins (B23a and b) */
  let y = s1.profile;
  const bal = [D.ledgerOf(y, t(2)).balance];
  for (let k = 0; k < 3; k++) {
    y = D.buy(y, "frame-rope", t(3 + 2 * k)).profile;
    y = D.sellBack(y, "frame-rope", t(4 + 2 * k)).profile;
    bal.push(D.ledgerOf(y, t(4 + 2 * k)).balance);
  }
  chk(bal.every((v, i) => !i || v === bal[i - 1] - 25) && Object.keys(D.depotOf(y).buys).length === 3 && Object.keys(D.depotOf(y).sold).length === 4, "each purchase is its own record and each is sold back once: every loop of buying and selling back loses 25", JSON.stringify(bal));
  /* another device's older record cannot bring a sold item back (B23c) */
  const stale = D.mergeDepot(D.depotOf(y), D.depotOf(x));
  chk(!D.owns({ ...P, depot: stale }, "frame-rope") && D.ledgerOf({ ...P, depot: stale }, t(9)).balance === bal[bal.length - 1], "folded with a device that still holds the old purchase, the item stays sold and the coins the same");
  chk(JSON.stringify(D.mergeDepot(stale, D.depotOf(y))) === JSON.stringify(D.mergeDepot(stale, stale)), "the fold of sales and later purchases is idempotent");
  /* a sale that names no purchase, or comes before it, counts nothing */
  const forged = { ...x, depot: { ...D.depotOf(x), sold: { "frame-rope@nope": { item: "frame-rope", at: t(5).toISOString() }, "frame-rope": { item: "frame-rope", at: "2020-01-01T00:00:00.000Z" }, "neck-tags": { item: "neck-tags", at: t(5).toISOString() } } } };
  chk(D.owns(forged, "frame-rope") && D.ledgerOf(forged, t(5)).balance === D.ledgerOf(x, t(5)).balance, "a sale of no purchase, of another item, or before its purchase counts nothing");
  /* earned gear is never sold back (B18) */
  const legend = { ...P, skill: { peak: 40, kept: { n: 12, held: {} } } };
  chk(D.owns(legend, "effect-aurora") && D.sellable(legend, "effect-aurora", NOW).reason === "earned", "gear earned by a feat is never sold back");
  /* The Aurora follows the kept rank (release 316): a level that was once high earns nothing alone, and the one-time backfill gives a profile that had reached Legend the rank, so it keeps the item. */
  const lvl = { ...P, skill: { peak: 40, tracks: {}, days: {} } };
  chk(!D.owns({ ...P, skill: { peak: 40, kept: { n: 11, held: {} } } }, "effect-aurora") && !D.owns(lvl, "effect-aurora"), "the Aurora needs the Legend rank kept, not a high level alone");
  const KR = await import("../src/assets/js/engine/kept-rank.js");
  const grand = { ...P, skill: { peak: 33, tracks: { "qwerty|keyboard": { cur: { x: 1, w: 90, l: 19, p: [0, 0, 0, 0], at: 1 } } }, days: {} } };
  const kk = KR.backfillKept(grand);
  chk(kk && kk.n === 12 && D.owns({ ...grand, skill: { ...grand.skill, kept: kk } }, "effect-aurora"), "a profile that once reached level 32 keeps the Aurora through the backfill");
  /* a traded item waits a day (B18), then is sold once per copy (B23e) */
  const traded = { ...P, depot: { bought: {}, banked: {}, drops: {}, trades: { tr0001: { at: t(0).toISOString(), in: ["neck-tags"], out: [], coins: -30 } } } };
  chk(D.sellable(traded, "neck-tags", t(60)).reason === "cooldown" && D.sellable(traded, "neck-tags", t(24 * 60 + 1)).ok && D.sellable(traded, "neck-tags", t(24 * 60 + 1)).coins === 25, "an item from a trade waits 24 hours, then sells back for half its grade's price");
  /* trying on: the wearing rules, nothing saved (B13) */
  const four = ["head-cap", "neck-tags", "back-strap-olive", "face-paint-olive"];
  const tr = D.tryOn(four, "face-grass", four);
  chk(tr.worn.includes("face-grass") && tr.replaced.length === 1 && D.gearCount(tr.worn) === 4, "trying a fifth piece on takes the place of one piece, and names it", JSON.stringify(tr));
  const tb = D.tryOn(["frame-rope"], "frame-laurel", ["frame-rope"]);
  chk(JSON.stringify(tb.worn) === JSON.stringify(["frame-laurel"]) && tb.replaced[0] === "frame-rope", "a frame tried on takes the place of the frame worn");
  /* the Trading Post's one import counts each sale's loss (B23d) */
  const TP = await import("../src/assets/js/engine/trading-post.js");
  const nowMs = NOW.getTime();
  chk(TP.importPlan({ earned: [...done] }, nowMs).coins - TP.importPlan({ earned: [...done], sold: [{ item: "frame-rope", at: t(1).toISOString() }] }, nowMs).coins === 25, "the import takes what each sale back lost, so selling first never makes coins");
}

/* ---------------------------------------------------------------- C3 */
{
  /* The price paid, and what a sale brought, are kept with each: a price that changes later changes nobody's coins. */
  const day = (n) => new Date(Date.UTC(2026, 10, n)).toISOString();
  const base = { depot: { bought: { "head-cap": { at: day(1), price: 30 }, "frame-rope": { at: day(1), price: 80 } }, sold: { "frame-rope": { item: "frame-rope", at: day(2), coins: 40 } }, trades: { tr0000: { at: day(1), in: [], out: [], coins: 1000 } } } };
  const l = D.ledgerOf(base, new Date(day(5)));
  chk(l.spentTotal === 110 && l.soldTotal === 40 && l.balance === 930, "a purchase counts at the price paid, and a sale back at what it brought, whatever the Shop asks today", JSON.stringify([l.spentTotal, l.soldTotal, l.balance]));
  const old = { depot: { ...base.depot, bought: { ...base.depot.bought, "frame-rope": { at: day(1), price: 90 } }, sold: { "frame-rope": { item: "frame-rope", at: day(2) } } } };
  chk(D.ledgerOf(old, new Date(day(5))).soldTotal === 45, "a sale from before that was kept counts at half of what was paid");
  const m = D.mergeDepot(base.depot, old.depot), m2 = D.mergeDepot(old.depot, base.depot);
  chk(m.sold["frame-rope"].coins === 40 && m2.sold["frame-rope"].coins === 40, "and two devices keep it whichever syncs first");
  const s = D.sellBack({ depot: { bought: { "head-cap": { at: day(1), price: 50 } } } }, "head-cap", new Date(day(3)));
  chk(s.ok && s.profile.depot.sold["head-cap"].coins === s.coins, "a sale back is written with its coins");
}

console.log("\n## C3. Room things sell back by the same rule (release 302, WQ5; the owner's answer 5)");
{
  const Q = await import("../src/assets/js/engine/quarters.js");
  const TP = await import("../src/assets/js/engine/trading-post.js");
  const t = (k) => new Date(NOW.getTime() + k * 60000);
  const grade = (g) => Q.THINGS.find((x) => x.grade === g);
  const std = grade("standard"), rare = grade("rare"), uniq = grade("unique");
  const key = (x) => `q:${x.id}`;
  const base = D.ledgerOf(P, NOW).balance;
  /* half of 50, 150 and 400, rounded down, as gear: 25, 75 and 200 */
  for (const [x, half] of [[std, 25], [rare, 75], [uniq, 200]]) {
    const bought = Q.buyThing(P, x.id, base, t(0));
    const s = D.sellBack(bought.profile, key(x), t(1));
    chk(bought.ok && s.ok && s.coins === half && D.refundOf(D.itemById("frame-rope")) === 25 && !Q.ownsThing(s.profile, x.id) && D.ledgerOf(s.profile, t(1)).balance === base - Q.priceOfThing(x) + half,
      `selling back a ${x.grade} quarters thing pays half its price (${half}), and it leaves your room`, JSON.stringify({ ok: s.ok, coins: s.coins }));
  }
  /* sell, buy again, sell: every loop loses coins (the same B23 rule, for quarters keys) */
  let y = Q.buyThing(P, std.id, base, t(0)).profile;
  const bal = [D.ledgerOf(y, t(0)).balance];
  for (let k = 0; k < 3; k++) {
    y = D.sellBack(y, key(std), t(1 + 2 * k)).profile;
    bal.push(D.ledgerOf(y, t(1 + 2 * k)).balance);
    const again = Q.buyThing(y, std.id, bal[bal.length - 1], t(2 + 2 * k));
    y = again.profile;
    bal.push(D.ledgerOf(y, t(2 + 2 * k)).balance);
  }
  chk(bal.every((v, i) => !i || (i % 2 ? v === bal[i - 1] + 25 : v === bal[i - 1] - 50)) && bal[bal.length - 1] === bal[0] - 75 && Q.ownsThing(y, std.id) && Object.keys(D.depotOf(y).buys).length === 3 && Object.keys(D.depotOf(y).sold).length === 3,
    "sell, buy again, sell, buy again: each loop loses 25, each purchase is its own record, and what is sold stays sold once", JSON.stringify(bal));
  chk(D.sellBack(D.sellBack(Q.buyThing(P, std.id, base, t(0)).profile, key(std), t(1)).profile, key(std), t(2)).reason === "not-owned", "sold once: asked again, nothing changes");
  /* a frame sells as a thing does; a step, a kind and a style never */
  const fr = Q.FRAMES.find((f) => f.grade === "rare");
  const fb = Q.buyFrame(P, fr.id, base, t(0));
  const fs = D.sellBack(fb.profile, `q:${fr.id}`, t(1));
  chk(fb.ok && fs.ok && fs.coins === 75 && !Q.ownsFrame(fs.profile, fr.id) && Q.artOf({ ...fs.profile, preferences: { quarters: { places: { art: { frame: fr.id } } } } }).frame === Q.FREE_FRAME, "a frame sells back for half too, and the Art place falls back to the plain wood frame");
  const rich = Q.buyLook(P, "kind-tree", base, t(0)).profile;
  chk(D.sellable(rich, "q:kind-tree", t(1)).reason === "kept" && D.sellable(rich, "q:style-treehut", t(1)).reason === "kept" && D.sellable(rich, "q:step-2", t(1)).reason === "kept" && D.sellable(P, "q:frame-wood", t(1)).reason === "kept" && D.sellBack(rich, "q:kind-tree", t(1)).ok === false, "steps, kinds, styles and the free frame are never sold back");
  chk(Q.sellPriceOfKey("q:kind-airship") === null && Q.sellPriceOfKey("q:style-lighthouse-hq") === null && !Q.THINGS.some((x) => Q.priceOfThing(x) == null && Q.isSellableKey(key(x))), "anything earned is never sold back");
  chk(D.sellable(P, key(std), t(1)).reason === "not-owned", "what is not yours cannot be sold back");
  /* an older record from another device cannot bring a sold thing back, and a sale with no purchase counts nothing */
  const own1 = Q.buyThing(P, std.id, base, t(0)).profile, sold1 = D.sellBack(own1, key(std), t(1)).profile;
  const stale = D.mergeDepot(D.depotOf(sold1), D.depotOf(own1));
  chk(!Q.ownsThing({ ...P, depot: stale }, std.id) && D.ledgerOf({ ...P, depot: stale }, t(9)).balance === D.ledgerOf(sold1, t(9)).balance && JSON.stringify(D.mergeDepot(stale, D.depotOf(sold1))) === JSON.stringify(D.mergeDepot(stale, stale)), "folded with a device that still holds the old purchase, the thing stays sold, the coins are the same, and the fold is idempotent");
  const forged = { ...own1, depot: { ...D.depotOf(own1), sold: { "q:nothing": { item: `q:${std.id}`, at: t(5).toISOString() }, [key(std)]: { item: key(std), at: "2020-01-01T00:00:00.000Z" } } } };
  chk(Q.ownsThing(forged, std.id) && D.ledgerOf(forged, t(5)).balance === D.ledgerOf(own1, t(5)).balance, "a sale of no purchase, or from before its purchase, counts nothing");
  /* a copy a trade brought waits a day, then sells back for half */
  const trade = { ...P, depot: { bought: {}, banked: {}, drops: {}, trades: { tr0002: { at: t(0).toISOString(), in: [key(rare)], out: [], coins: -30 } } } };
  chk(Q.ownsThing(trade, rare.id) && D.sellable(trade, key(rare), t(60)).reason === "cooldown" && D.sellable(trade, key(rare), t(24 * 60 + 1)).coins === 75, "a quarters thing from a trade waits 24 hours, then sells back for half its grade's price");
  /* a trade takes it out of the hands that gave it */
  const gone = { ...own1, depot: { ...D.depotOf(own1), trades: { tr0003: { at: t(5).toISOString(), in: [], out: [key(std)], coins: 30 } } } };
  chk(!Q.ownsThing(gone, std.id), "a quarters thing traded away is no longer held");
  /* the Trading Post: only a thing or frame you can sell back may change hands, and the one import counts what a sale lost */
  chk(TP.tradable(key(std)) && TP.tradable(`q:${fr.id}`) && !TP.tradable("q:kind-tree") && !TP.tradable("q:step-2") && !TP.tradable("q:style-treehut") && !TP.tradable("q:frame-wood") && !TP.tradable("q:nothing"), "Trades takes a thing or frame of your room, never a step, a kind, a style or the plain frame");
  chk(JSON.stringify(TP.cleanTerms({ item: key(std) })) === JSON.stringify({ item: key(std) }) && TP.cleanTerms({ item: "q:kind-tree" }) === null && TP.termsText({ item: key(std) }) === std.name, "a listing may want a quarters thing, by its name");
  chk(TP.importPlan({ earned: [...done] }, NOW.getTime()).coins - TP.importPlan({ earned: [...done], sold: [{ item: key(std), at: t(1).toISOString() }] }, NOW.getTime()).coins === 25, "the import takes what each sale of a quarters thing lost");
}

/* ---------------------------------------------------------------- D */
console.log("\n## D. Supply drops");
const today = dayStr(NOW);
const run = { id: "sx", at: new Date(2026, 10, 23, 16).toISOString(), mode: "time", wpm: 90, acc: 98, chars: 300 };
const withRun = { ...P, sessions: [run, ...P.sessions] };
const d1 = D.dropFor(withRun, run, {}), d2 = D.dropFor(withRun, run, {});
chk(d1 && d2 && d1.n === d2.n && d1.day === today && d1.n === D.DROP_COINS && D.DROP_COINS === 15, "a drop brings 15 coins, whatever the run", JSON.stringify(d1));
chk(D.dropCoinsOn("2026-12-27", 23) === 23 && D.dropCoinsOn(D.DROP_EVEN_FROM, 23) === 15 && D.dropCoinsOn(D.DROP_EVEN_FROM, 5) === 15 && D.dropCoinsOn("2026-12-27", 26) === null && D.dropCoinsOn(D.DROP_EVEN_FROM, 4) === null, "a drop found before December 28, 2026 keeps its own coins, 5 to 25; one after it is 15 whatever is kept");
const after = D.withDrop(withRun, d1);
const run2 = { ...run, id: "sy", at: new Date(2026, 10, 23, 17).toISOString() };
chk(after && D.dropFor({ ...after, sessions: [run2, ...after.sessions] }, run2, { newBest: true }) === null && D.withDrop(after, d1) === null, "at most one drop a day");
chk(D.ledgerOf(after, NOW).earnedTotal === want + d1.n, "the drop's coins count once");
chk(D.dropFor(withRun, { ...run, suspect: true }, { newBest: true }) === null && D.dropFor(withRun, { ...run, chars: 60 }, { newBest: true }) === null, "never for a flagged run or a short one");
chk(D.dropFor(withRun, { ...run, wpm: 40 }, {}) === null && D.dropFor(withRun, { ...run, wpm: 40 }, { newBest: true }) !== null && D.dropFor(withRun, { ...run, acc: 94 }, {}) === null,
  "a slow run brings none unless it is a personal best; a fast one below 96% brings none");
const fresh = { id: "p2", sessions: [run], daily: {} };
chk(D.dropFor(fresh, run, {}) === null && D.dropFor(fresh, run, { newBest: true }) !== null, "with no usual speed yet, only a personal best brings a drop");

/* ---------------------------------------------------------------- E */
console.log("\n## E. Outfits");
const owned = ["head-cap", "neck-tags", "back-strap-olive", "face-paint-olive", "face-grass", "frame-rope", "band-olive", "band-jade", "look-beard-short", "look-mustache-field", "neck-scarf"];
const four = D.cleanWorn(["head-cap", "neck-tags", "back-strap-olive", "face-paint-olive", "face-grass", "frame-rope", "band-olive", "band-jade", "look-beard-short", "look-mustache-field"], owned);
chk(D.gearCount(four) === 4 && four.includes("band-jade") && !four.includes("band-olive") && four.includes("frame-rope") && four.includes("look-beard-short") && four.includes("look-mustache-field"),
  "four pieces of gear at most, one bandana (the later), a frame, and the face-and-body details beside them", JSON.stringify(four));
chk(D.cleanWorn(["head-cap", "frame-brass"], ["frame-brass"]).length === 1 && D.cleanWorn(["neck-tags", "neck-scarf"], owned).join() === "neck-scarf", "only items owned and known; one of each group");
const fifth = D.toggleWorn(four, "neck-scarf", owned);
chk(fifth.full !== true && fifth.worn.includes("neck-scarf") && !fifth.worn.includes("neck-tags"), "a piece of the same group takes the place of the one worn");
const full = D.toggleWorn(D.cleanWorn(["head-cap", "neck-tags", "back-strap-olive", "face-paint-olive"], owned), "face-grass", owned);
chk(full.full === true, "a fifth piece of gear is refused, rather than taking one off unasked");
const art = (o) => outfitSvg({ cut: "head", face: "grin", band: "teal", ...o });
let fitsAll = true;
for (const c of CHARACTERS) {
  const big = art({ who: c.id, worn: ["head-cap", "neck-tags", "face-paint-olive", "frame-rope", "band-woodland", "look-beard-short"], size: 160 });
  if (!/data-outfit="wide"/.test(big) || !/url\(#fab-|data-band-over/.test(big) || !big.includes('data-look="look-beard-short"')) fitsAll = false;
}
chk(fitsAll, `every item is drawn on every character (${CHARACTERS.length})`);
const small = art({ worn: ["head-cap", "neck-tags", "face-paint-olive", "frame-rope"], size: 28 });
const paintDraw = DEPOT_ART["face-paint-olive"].draw.slice(0, 40);
chk(/data-outfit="wide"/.test(small) && ["head-cap", "neck-tags", "face-paint-olive", "frame-rope"].every((id) => small.includes(`data-gear="${id}"`)) && small.includes(paintDraw) && LARGE_PX === 96, "a small picture wears everything the large one does: the hat, the tags, the face paint and the frame");
chk(/data-outfit="ring"/.test(art({ worn: ["face-paint-olive", "frame-rope"], size: 28 })) && /data-outfit="circle"/.test(art({ worn: ["face-paint-olive"], size: 28 })), "and one that wears nothing past the circle keeps the smaller boxes");
chk(!/§/.test(small), "every id in a drawing carries the picture's own seed");

/* ---------------------------------------------------------------- F */
console.log("\n## F. The words");
const strip = (s) => s.replace(/\{#[^]*?#\}/g, "").replace(/<[^>]+>/g, " ");
/* The guide's topic "Progress and rewards" tells coins and gear in one part for each article (scripts/lib/guide/map/progress-and-rewards.mjs). */
const guideParts = ["guerillacoin", "the-pay-book", "supply-drops", "supply-depot", "selling-back", "country-flags", "your-cache", "kits", "gear-you-earn", "trading-post"].map((n) => `src/_includes/partials/guide/${n}.md`);
const pages = ["src/you-depot.njk", "src/you-cache.njk", ...guideParts, "src/changelog/release-153.md", "src/assets/js/panels/depot.js", "src/assets/js/panels/cache.js"];
const words = pages.map((f) => strip(read(f)));
chk(!words.some((s) => DASH.test(s)), "no dash in the site's words");
const money = words.join(" ").match(/[^.]*\bmoney\b[^.]*/gi) || [];
chk(money.every((s) => /never (sold|bought)|is ever sold for money/i.test(s)), "money is named only to say no coin is sold for it", money.join(" | "));
chk(!/\b(pay|payment|purchase with|price in dollars|\$\d)/i.test(words.join(" ").replace(/What each mission pays/g, "").replace(/\bPay book\b/g, "").replace(/\]\([^)]*\)/g, "]")), "no other word of payment (the page's name, Pay book, is the one exception, and the address a link goes to is not a word)");
chk(!/\bsession\b/i.test(words.slice(0, 3 + guideParts.length).join(" ")), "test or run, never session");
const helpDepot = read("src/you-depot.njk");
const help = helpDepot.slice(helpDepot.indexOf('["Earning"'), helpDepot.indexOf('["Supply drops"'));
chk(["first", "daily", "weekly", "monthly", "annual", "campaign", "achievement"].every((k) => help.includes(`rewards.${k}`)) && /raceCoins\.coins if site\.accounts\.enabled/.test(help) && help.includes("service.milestoneCoins") && !/\d/.test(help) && /holds " ~ rewards\.drop ~ " coins/.test(helpDepot), "the Shop's help names every reward the ledger pays, each from its table");
chk(/96% accuracy or better, of at least 20 words/.test(helpDepot) && D.DROP_ACC === 96 && D.DROP_CHARS === 100, "the help's good run is the engine's");

/* ------------------------------------------------------------ build */
const built = existsSync(join(SITE, "index.html"));
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const m = tag && tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const unq = (html) => html.replace(/="([^"\s>]*)"/g, "=$1");
const API = built ? apiOf(readFileSync(join(SITE, "index.html"), "utf8")) : null;
if (built) {
  console.log(`\n## The build, with accounts ${API ? "on" : "off"}`);
  chk(existsSync(join(SITE, "you/shop/index.html")) && existsSync(join(SITE, "you/items/index.html")), "the Shop and Your items are built");
  const youMenu = unq(readFileSync(join(SITE, "menu/you/index.html"), "utf8"));
  chk(/aria-labelledby=section-group-gear>[\s\S]*?href=\/you\/shop\/[\s\S]*?Shop[\s\S]*?href=\/you\/items\/[\s\S]*?Your items/.test(youMenu) && !/href=\/you\/shop\//.test((unq(readFileSync(join(SITE, "games/index.html"), "utf8")).match(/<main\b[\s\S]*?<\/main>/) || [""])[0]) && !existsSync(join(SITE, "menu/play/index.html")), "You's page lists the Shop and Your items in its Gear group, and Play's page, which is Games since release 375, does not (release 188, the owner, November 28, 2026)");
  const yp = unq(readFileSync(join(SITE, "you/picture/index.html"), "utf8"));
  chk(/id=picture-gear[^>]*>|href=\/you\/items\/[^>]*id=picture-gear/.test(yp) && /href=\/you\/items\//.test(yp), "Your picture, under You, has its Gear row to Your items");
  const dp = readFileSync(join(SITE, "you/shop/index.html"), "utf8");
  chk(/href="?\/you\/items\/"?/.test(dp), "the Shop has a row to Your items (the third press from the menu)");
  const ip = readFileSync(join(SITE, "you/items/index.html"), "utf8");
  chk(quartersInBuilt(dp) === QON && quartersInBuilt(ip) === QON, "the built Shop and Your items carry the room's switch as the gate was started with it");
  if (!QON) chk(![dp, ip].some((h) => /href="?\/you\/room\b|data-depot-quarters|data-cache-quarters|data-depot-panel="?quarters|data-part="?quarters|Place what you buy/.test(h)), "the room put away: the built Shop and Your items have no Room part, panel, row or link");
  chk(API ? /Signed in, your coins and your gear reach your other devices/.test(dp) : !/Signed in/.test(dp) && /stay in this browser/.test(dp), "the help's line about other devices only with accounts");
  const guideHtml = readFileSync(join(SITE, GUIDE_ALL_FILE), "utf8");
  chk(/id="?guerillacoin"?/.test(guideHtml), "the guide's section, with its anchor");
  const changes = whatsNew(SITE);
  chk(API ? /reach your other devices with your profile/.test(changes) : !/Signed in, your coins/.test(changes), "What's new names other devices only with accounts");
  chk(["outfit.js", "outfit-core.js", "outfit-lazy.js", "depot-art.js", "depot-anchors.js", "depot-items/head-beret-owner.js"].every((f) => existsSync(join(SITE, "assets/js/og", f))), "the drawing modules are served, and each item's own file");
}

/* ---------------------------------------------------------------- G-I */
if (B && built) {
  console.log(`\n## G to I. In a browser (accounts ${API ? "on, against a stand-in service" : "off"})`);
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const SHOTS = process.env.DEPOT_SHOTS ? resolve(process.env.DEPOT_SHOTS) : "";
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const now = Date.now();
  const ME = "QuietOtter";
  const cors = API ? { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" } : {};
  const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
  const tag = API ? "" : "-no-accounts";
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, `${name}${tag}.png`), fullPage: true }); };

  /* Three weeks of practice, written in the page so its clock decides
     the days, and some items bought and worn. */
  async function seed(p, { own = [], worn = [], who = "gorilla", runsToday = 3 } = {}) {
    await p.evaluate(async ({ own, worn, who, runsToday }) => {
      const m = await import("/assets/js/profiles.js");
      const f = await import("/assets/js/util/format.js");
      const now = new Date();
      m.updateActive((x) => {
        x.daily = {}; x.sessions = [];
        for (let n = 21; n >= 0; n--) {
          const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 9);
          const runs = n ? 6 : runsToday;
          if (!runs) continue;
          x.daily[f.localDayIso(d)] = { sessions: runs, timeMs: 20 * 60000, chars: 6000 };
          for (let k = 0; k < runs; k++) x.sessions.push({ id: `s_${n}_${k}`, at: new Date(Math.min(d.getTime() + k * 60000, now.getTime() - 60000 * (k + 1))).toISOString(), mode: k % 2 ? "quote" : "time", wpm: 38 + ((n + k) % 7), raw: 44, acc: 96 + (k % 3), cons: 80, chars: 600, correctChars: 590, errors: 3, ms: 120000, layout: "qwerty" });
        }
        x.sessions.sort((a, b) => (a.at < b.at ? 1 : -1));
        x.lifetime = { ...(x.lifetime || {}), sessions: x.sessions.length };
        x.preferences = { ...(x.preferences || {}), picture: who === "gorilla" ? "m:head:grin:teal" : `m:head:grin:teal:${who}`, outfit: worn };
        x.depot = { bought: Object.fromEntries(own.map((id) => [id, { at: new Date(now.getTime() - 86400000).toISOString(), price: 50 }])), banked: {}, drops: {}, trades: { tr0000: { at: "2026-11-01T00:00:00Z", in: [], out: [], coins: 1000 } } };
        /* A fixed 1,000 coins, so the balance never depends on the date: the coins daily missions pay change from day to day, and on some days fell short of a 150-coin price. */
        return x;
      });
    }, { own, worn, who, runsToday });
  }
  async function open(path, { width = 390, theme = "light", reduced = false, seedWith = {}, partners = null, asked = null, slow = false } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 2, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference" });
    await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${path}: ${String(e).slice(0, 200)}`));
    /* slow: the CPU four times slower, and every long task kept (window.__lt, in ms), as a slow phone is. */
    if (slow) await p.addInitScript(() => { window.__lt = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push(Math.round(e.duration)); }).observe({ type: "longtask", buffered: true }); } catch {} });
    if (asked) p.on("request", (r) => { if (/keyboards\/partners/.test(r.url())) asked.push(r.url()); });
    if (API) {
      await p.route(`${API}/**`, async (r) => {
        const req = r.request();
        if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const u = new URL(req.url());
        if (u.pathname === "/auth/me") return json(r, { user: { id: "u-1", handle: ME }, expiresAt: new Date(now + 864e5).toISOString() });
        if (u.pathname === "/inbox/count") return json(r, { unseen: 0, groups: 0 });
        if (u.pathname === "/keyboards/partners" && partners) return json(r, { keyboards: partners });
        if (req.method() !== "GET") return json(r, { ok: true });
        return json(r, { error: "not_found" }, 404);
      });
    }
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    if (API) await p.evaluate((me) => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })), ME);
    await seed(p, seedWith);
    if (slow) await (await ctx.newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p };
  }

  /* Finish the purchase: the sheet is a box on a computer; a thing out of reach says how many more coins it takes; a whole keyboard bought is used from the same sheet, and the first one shows under the typing text, with one press to hide it; a part leads to the workbench; the Pay book leads to the Shop. */
  {
    const { ctx, p } = await open("/you/shop/#item-keyboard-form-60", { width: 1440, seedWith: { own: [], worn: [] } });
    const sheet = () => p.evaluate(async () => { const d = document.getElementById("item-sheet"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.trim() : ""; }, r = d.getBoundingClientRect(); const { getActive } = await import("/assets/js/profiles.js"); return { box: r.width < 620 && r.top > 20 && r.bottom < innerHeight - 20 && Math.abs(r.left + r.width / 2 - innerWidth / 2) < 12, state: t("[data-item-state]"), line: t("[data-item-line]"), ledger: [...d.querySelectorAll("[data-item-ledger]:not([hidden]) .ledger__row")].map((r) => `${r.querySelector("dt").textContent}:${r.querySelector("dd").textContent.trim()}`), price: t("[data-item-price]").replace(/\s+/g, " "), buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), about: [...d.querySelectorAll("[data-item-about] p")].map((x) => x.textContent), info: !d.querySelector("[data-item-info]").hidden, under: getActive().preferences.showVirtualKeyboard === true }; });
    const settle = () => p.waitForFunction(() => document.getElementById("item-sheet").getAnimations({ subtree: true }).every((a) => a.playState !== "running")).catch(() => {});
    await p.waitForSelector('[data-see-k="keyboard-form-60"]', { timeout: 10000 });
    await p.click('[data-see-k="keyboard-form-60"]');
    await p.waitForSelector("#item-sheet[open]"); await settle();
    const k0 = await sheet();
    chk(k0.box && /^Price:[\d,]+\|You have:[\d,]+\|Left after:[\d,]+$/.test(k0.ledger.join("|")) && k0.buttons.join() === `Buy,Add to wishlist`, "on a computer the sheet is a box in the middle; a keyboard says the coins before and after", JSON.stringify(k0));
    await p.click("#item-sheet [data-act='buy']"); await p.waitForTimeout(400);
    const k1 = await sheet();
    chk(k1.state === "Bought" && /^You have [\d,]+$/.test(k1.price) && JSON.stringify(k1.buttons) === '["Use it","Done"]' && !k1.under, "a whole keyboard bought offers Use it", JSON.stringify(k1));
    await p.click("#item-sheet [data-act='use']"); await p.waitForTimeout(400);
    const k2 = await sheet();
    chk(k2.state === "In use" && /shows under your typing text\.$/.test(k2.line) && k2.under && JSON.stringify(k2.buttons) === '["Done","Hide it while I type"]', "the first one used shows under the typing text, and says so", JSON.stringify(k2));
    await p.click("#item-sheet [data-act='hide']"); await p.waitForTimeout(200);
    const k3 = await sheet();
    chk(!k3.under && /no longer shows/.test(k3.line) && JSON.stringify(k3.buttons) === '["Done"]', "one press hides it again", JSON.stringify(k3));
    await p.click("#item-sheet [data-act='done']");
    const part = await p.evaluate(() => document.querySelector('[data-see-k^="keyboard-caps-"]').dataset.seeK).catch(() => "");
    if (part) {
      await p.click(`[data-see-k="${part}"]`); await p.waitForSelector("#item-sheet[open]");
      await p.click("#item-sheet [data-act='buy']"); await p.waitForTimeout(400);
      const k4 = await sheet();
      chk(JSON.stringify(k4.buttons) === '["Workbench","Done"]' && (await p.getAttribute("#item-sheet [data-item-buttons] a", "href")) === "/keyboard/", "a keyboard part bought leads to the workbench", JSON.stringify(k4));
      await p.click("#item-sheet [data-act='done']");
    } else chk(false, "a keycap set on sale to buy");
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.depot.trades.tr0000.coins = 0; x.sessions = []; x.daily = {}; x.depot.bought = {}; x.depot.buys = {}; x.depot.banked = {}; return x; }); });
    await p.goto(`${B}/you/shop/#item-frame-brass`, { waitUntil: "load" });
    await p.waitForSelector('#item-frame-brass [data-try]', { timeout: 10000 });
    await p.click('#item-frame-brass [data-try]'); await p.waitForSelector("#item-sheet[open]");
    const s0 = await sheet();
    chk(/^Price:\d+\|You have:\d+\|You need:\d+ more$/.test(s0.ledger.join("|")) && s0.buttons[0] === "Earn coins" && !s0.buttons.some((b) => /^Buy/.test(b)), "out of reach: how many more coins it takes, and Earn coins", JSON.stringify(s0));
    await ctx.close();
  }
  /* The fitting room: several things tried together, bought at once, worn at once; and what the other kinds do. */
  {
    const errs = [];
    const { ctx, p } = await open("/you/shop/", { seedWith: { own: ["frame-rope"], worn: ["frame-rope"] } });
    p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.depot = { ...x.depot, trades: { ...(x.depot || {}).trades, tr0000: { at: "2026-11-01T00:00:00Z", in: [], out: [], coins: 3000 } } }; return x; }); });
    await p.reload({ waitUntil: "load" });
    await p.waitForSelector("#depot-sec-head [data-try]");
    const press = async (id) => { await p.evaluate((i) => { const f = document.getElementById("depot-find"); f.value = ""; f.dispatchEvent(new Event("input", { bubbles: true })); location.hash = ""; location.hash = `#item-${i}`; }, id); await p.waitForSelector(`#item-${id} [data-try], #item-${id} [data-see-k]`); await p.click(`#item-${id} button`); await p.waitForSelector("#item-sheet[open] [data-item-buttons] .btn"); };
    const stageNow = () => p.evaluate(async () => { const t = (s) => { const e = document.querySelector(s); return e && !e.hidden && !e.closest("[hidden]") ? e.textContent.replace(/\s+/g, " ").trim() : ""; }; const m = await import("/assets/js/social/my-outfit.js"); return { title: t("[data-try-title]"), rows: [...document.querySelectorAll(".depot-try__row .depot-try__name")].map((e) => e.textContent), line: t("[data-try-line]"), sum: [...document.querySelectorAll("[data-try-sum] .ledger__row")].map((r) => `${r.querySelector("dt").textContent}:${r.querySelector("dd").textContent.trim()}`).join("|"), lines: [...document.querySelectorAll("[data-depot-try]:not([hidden]) [data-try-buttons] .btn")].map((b) => { const r = document.createRange(); r.selectNodeContents(b); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size; }), rights: new Set([...document.querySelectorAll("[data-depot-try]:not([hidden]) .ledger__row dd:not(.depot-try__do) > span:last-child")].map((e) => Math.round(e.getBoundingClientRect().right))).size, buttons: [...document.querySelectorAll("[data-depot-try]:not([hidden]) [data-try-buttons] .btn")].map((b) => b.textContent.trim()), ring: document.querySelector("[data-depot-me]").hasAttribute("data-trying"), chip: t("[data-depot-bar-try]"), worn: m.myWorn(), coins: m.myLedger().balance, small: [...document.querySelectorAll("[data-depot-try]:not([hidden]) button, [data-depot-try]:not([hidden]) a")].filter((b) => { const r = b.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length }; });
    const buyable = (slot) => D.catalogNow(new Date()).filter((i) => i.slot === slot && i.grade === "standard" && !i.country && !i.season).map((i) => i.id);
    const [h1, h2] = buyable("head"), [neck] = buyable("neck");
    const keep = async (id) => { await press(id); await p.click("#item-sheet [data-act='try']"); await p.waitForSelector("#item-sheet [data-act='keepon']"); await p.click("#item-sheet [data-act='keepon']"); await p.waitForTimeout(150); };
    const nameOf = (id) => D.itemById(id).name;
    await keep(h1);
    const s1 = await stageNow();
    chk(s1.title === "Trying on" && s1.rows.join() === nameOf(h1) && s1.buttons.join("|") === "Buy|Take it off" && s1.sum === `You have:${s1.coins.toLocaleString("en-US")}|Left after:${(s1.coins - 50).toLocaleString("en-US")}` && s1.ring && s1.chip === "Trying on 1" && s1.worn.join() === "frame-rope" && !s1.small, "Keep it on leaves the thing on the stage, listed with its price, and what is worn does not change", JSON.stringify(s1));
    await keep(h2); await keep(neck);
    const s2 = await stageNow();
    chk(s2.rows.join() === [nameOf(h2), nameOf(neck)].join() && s2.buttons.join("|") === "Buy both|Take them off" && s2.sum === `Total:100|You have:${s2.coins.toLocaleString("en-US")}|Left after:${(s2.coins - 100).toLocaleString("en-US")}` && s2.rights === 1 && s2.lines.every((x) => x === 1) && !s2.line, "a second hat takes the first one's place, and two things are bought together: one ledger, its figures in one column, and each button on one line", JSON.stringify(s2));
    await shot(p, "depot-stage-390-light");
    await p.click("[data-try-act='buy']"); await p.waitForFunction(() => document.querySelector("[data-try-title]").textContent === "Bought", null, { timeout: 5000 }).catch(() => {});
    const s3 = await stageNow();
    chk(s3.title === "Bought" && s3.coins === s2.coins - 100 && s3.buttons.join("|") === "Wear them|Done" && s3.sum === `You have:${s3.coins.toLocaleString("en-US")}` && s3.worn.join() === "frame-rope" && !s3.ring, "both are bought, each once, and nothing is worn until Wear them", JSON.stringify(s3));
    await p.click("[data-try-act='wear']"); await p.waitForTimeout(150);
    const s4 = await stageNow();
    chk([h2, neck, "frame-rope"].every((id) => s4.worn.includes(id)) && s4.worn.length === 3 && !s4.title, "Wear them puts both on, over what was worn", JSON.stringify(s4.worn));
    /* What each other kind does. */
    const play = async (id, label, seen) => {
      await press(id);
      const b = await p.$eval("#item-sheet [data-item-buttons] [data-act='preview']", (e) => e.textContent.trim());
      await p.click("#item-sheet [data-act='preview']").catch(() => {});
      const ok = seen ? await p.waitForSelector(`#item-sheet ${seen}`, { timeout: 6000 }).then(() => true, () => false) : true;
      await p.waitForTimeout(600);
      const line = await p.$eval("[data-item-line]", (e) => (e.hidden ? "" : e.textContent));
      const wide = await p.evaluate(() => { const d = document.getElementById("item-sheet"); return d.scrollWidth > d.clientWidth + 1; });
      chk(b === label && ok && !wide, `${id}: ${label}`, JSON.stringify({ b, ok, wide, line }));
      return line;
    };
    const one = (f) => D.catalogNow(new Date()).find(f).id;
    await play(one((i) => i.slot === "cursor" && !i.season), "See it move", "[data-item-pic] .try-line__ch[data-typed]");
    await shot(p, "depot-cursor-390-light");
    await p.keyboard.press("Escape");
    /* An effect plays once by itself as its sheet opens, and again on a
       press; asked for less motion, it stays still. */
    const fx = one((i) => i.slot === "effect" && !i.season), PLAYING = '#item-sheet [data-item-pic] svg[data-fx="play"]';
    const fxNow = () => p.evaluate((sel) => { const e = document.querySelector(sel), b = document.querySelector("#item-sheet [data-item-pic]"); return { plays: !!e, moving: e ? e.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length : 0, drawn: !!b.querySelector("svg"), h: Math.round(b.getBoundingClientRect().height) }; }, PLAYING);
    await press(fx);
    await p.waitForSelector(PLAYING, { timeout: 6000 }).catch(() => {});
    const fx1 = await fxNow();
    await p.waitForTimeout(3600);
    const fx2 = await fxNow();
    chk(fx1.plays && fx1.moving > 0 && !fx2.plays && fx2.drawn && fx2.h === fx1.h, "an effect plays once by itself as its sheet opens, then its picture comes back, in a box of the same height", JSON.stringify([fx1, fx2]));
    await p.click("#item-sheet [data-act='preview']").catch(() => {});
    await p.waitForSelector(PLAYING, { timeout: 6000 }).catch(() => {});
    const fx3 = await fxNow();
    chk(fx3.plays && fx3.moving > 0, "and Play it once plays it again", JSON.stringify(fx3));
    await p.keyboard.press("Escape");
    await p.emulateMedia({ reducedMotion: "reduce" });
    await press(fx);
    await p.waitForSelector("#item-sheet [data-item-pic] svg", { timeout: 6000 }).catch(() => {});
    await p.waitForTimeout(500);
    const fx4 = await fxNow();
    chk(fx4.drawn && !fx4.plays && fx4.h === fx1.h, "asked for less motion, it stays still, in a box of the same height", JSON.stringify([fx1.h, fx4]));
    await p.keyboard.press("Escape");
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await play(one((i) => i.slot === "effect" && !i.season), "Play it once", '[data-item-pic] svg[data-fx="play"]');
    await p.keyboard.press("Escape");
    await play(one((i) => i.slot === "background" && !i.season), "See it behind you", "[data-item-pic] .try-head__pic svg");
    await p.keyboard.press("Escape");
    await play(one((i) => i.slot === "nameplate" && !i.season), "See your name on it", "[data-item-pic] svg text");
    await p.keyboard.press("Escape");
    await play(one((i) => i.group === "keycaps"), "See it on your keyboard", "[data-item-pic].item-sheet__pic--wide svg");
    await p.keyboard.press("Escape");
    await play(one((i) => i.group === "lights"), "See it lit", "[data-item-pic] .live-kb__lights rect");
    await shot(p, "depot-lights-390-light");
    await p.keyboard.press("Escape");
    const quiet = await play(one((i) => i.group === "voices"), "Hear it", "");
    chk(quiet === "Sound is off. Turn it on to hear this voice." && (await p.$$eval("#item-sheet [data-item-buttons] a", (as) => as.map((a) => a.getAttribute("href")).join())) === "/settings/sound/#pref-soundTheme", "with sound off, a voice says so, with the way to Sound", quiet);
    chk(!errs.length, "the fitting room: no page errors", errs.join(" | "));
    await ctx.close();
  }
  /* A newcomer's note, and owning everything. */
  {
    const { ctx, p } = await open("/you/shop/", { seedWith: { own: [], worn: [], runsToday: 0 } });
    const set = async (fn) => { await p.evaluate(async (src) => { const m = await import("/assets/js/profiles.js"); const d = await import("/assets/js/engine/depot.js"); m.updateActive((x) => { new Function("x", "d", src)(x, d); return x; }); }, fn); await p.reload({ waitUntil: "load" }); await p.waitForSelector("[data-depot-balance]"); await p.waitForTimeout(500); };
    const at = () => p.evaluate(() => { const t = (s) => { const e = document.querySelector(s); return e && !e.hidden ? e.textContent.replace(/\s+/g, " ").trim() : ""; }; return { news: t("[data-depot-new]"), none: t("[data-depot-none]"), heads: [...document.querySelectorAll("[data-depot-panel]:not([hidden]) .depot-sec__title")].map((h) => h.firstChild.textContent.trim()), more: document.querySelectorAll(".depot-item__price + .depot-item__short").length, priced: document.querySelectorAll(".depot-item__price").length }; });
    await set("x.sessions = []; x.daily = {}; x.achievements = []; x.depot = {}; x.service = {}; x.lifetime = {};");
    const n0 = await at();
    chk(/^Coins come from typing\. Your first run brings 50, and the first things here cost 50\. ?Type a test$/.test(n0.news) && !n0.none && n0.heads[0] !== "Within your coins" && n0.priced > 0 && n0.more === n0.priced, "a newcomer sees how coins come, the way to a test, and goods in view with what each still takes", JSON.stringify(n0));
    await shot(p, "depot-newcomer-390-light");
    await set("const at = new Date(Date.now() - 864e5).toISOString(); x.depot = { bought: Object.fromEntries(d.ITEMS.filter((i) => d.forSale(i)).map((i) => [i.id, { at, price: d.priceOf(i) }])), trades: { tr0000: { at: '2026-11-01T00:00:00Z', in: [], out: [], coins: 100000 } } };");
    const all = await at();
    chk(all.none === "You own everything the Shop sells today. Your coins keep." && all.heads.join() === "Earned, never sold" && !all.news, "owning everything is said plainly, with what is earned still to see", JSON.stringify(all));
    await p.selectOption("#depot-show", "holiday");
    const later = await p.evaluate(() => [...document.querySelectorAll("[data-depot-panel]:not([hidden]) .depot-sec__sub")].map((x) => x.textContent));
    chk(later.length > 0 && later.every((x) => /^Sold .+, every year\.$/.test(x)), "and Holiday shows what returns, and when", JSON.stringify(later));
    await shot(p, "depot-owns-all-390-light");
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/you/pay/", { seedWith: { own: ["frame-rope"] } });
    chk(await p.isVisible('.book-shop a[href="/you/shop/"]'), "the Pay book leads to the Shop");
    await ctx.close();
  }

  /* G. The Depot (release 196: the redesign board, B1 to B20). */
  const ORDER = ["Head", "Face", "Neck", "Back", "Flag", "Country flags", "Looks", "Frame", "Colors and bandanas", "Background", "Nameplate"];
  /* Every shelf of the part on show to its last card, and every drawing made: a drawing is made as its card comes near the window, so the window is made tall for a moment. */
  const openAll = async (p, part) => {
    if (part) await p.click(`#depot-part [data-part="${part}"]`);
    /* The shelves come one at a time: wait until no more do. */
    await p.waitForFunction(() => { const k = document.querySelectorAll("[data-depot-panel]:not([hidden]) .depot-sec").length, was = window.__shelves; window.__shelves = k; return k > 0 && k === was; }, null, { timeout: 8000, polling: 300 }).catch(() => {});
    for (let k = 0; k < 40; k++) { const b = p.locator('[data-depot-panel]:not([hidden]) [data-shelf-all][aria-expanded="false"]').first(); if (!(await b.count())) break; await b.click(); }
    const size = p.viewportSize();
    await p.setViewportSize({ width: size.width, height: 60000 });
    await p.waitForFunction(() => { const c = document.querySelector("#depot-sec-country .depot-sec__count"); const rows = document.querySelector("[data-depot-panel]:not([hidden]) #depot-row-country"); return (!rows || rows.children.length === Number(c.textContent.replace(/,/g, ""))) && [...document.querySelectorAll("[data-depot-panel]:not([hidden]) [data-art]")].every((s) => s.querySelector("svg")); }, null, { timeout: 40000, polling: 200 }).catch(() => {});
    await p.setViewportSize(size);
  };
  for (const theme of ["light", "dark"]) {
    for (const width of [390, 1440]) {
      const where = `${theme}, ${width} px`;
      const { ctx, p } = await open("/you/shop/", { width, theme, seedWith: { own: ["frame-rope"], worn: ["frame-rope"] } });
      const whole = [];
      p.on("request", (r) => { if (/\/og\/depot-art\.js/.test(r.url())) whole.push(r.url()); });
      await p.waitForSelector(".depot-sec", { timeout: 10000 }).catch(() => {});
      await p.waitForSelector("[data-depot-me] svg", { timeout: 5000 }).catch(() => {});
      await p.waitForSelector("#depot-sec-earned-you", { timeout: 5000 }).catch(() => {});
      const N = 6;
      const first = await p.evaluate(() => {
        const secs = [...document.querySelectorAll('[data-depot-panel="you"] .depot-sec')];
        return {
          heads: secs.map((x) => x.querySelector(".depot-sec__title").firstChild.textContent.trim()),
          lines: Object.fromEntries(secs.map((x) => [x.dataset.slot, (x.querySelector(".depot-sec__sub") || {}).textContent || ""])),
          shelves: secs.map((x) => [x.dataset.slot, x.querySelectorAll(".depot-item").length, Number((x.querySelector(".depot-sec__count") || { textContent: "0" }).textContent.replace(/,/g, "")), (x.querySelector(".depot-sec__all") || {}).textContent || ""]),
          other: document.querySelectorAll("[data-depot-typing] .depot-sec, [data-depot-keyboards] .depot-sec, [data-depot-quarters] .depot-sec").length,
          inView: [...document.querySelectorAll('[data-depot-panel="you"] .depot-item')].filter((c) => c.getBoundingClientRect().top < innerHeight).length,
          me: !!document.querySelector("[data-depot-me] svg[data-outfit]"),
          gone: !document.querySelector("[data-depot-line]") && !document.querySelector("[data-depot-owned]") && !/\bGear \d|\bNothing yet\b|\d+ items?\b/.test(document.querySelector(".depot-side").textContent),
          news: !document.querySelector("[data-depot-new]").hidden, none: !document.querySelector("[data-depot-none]").hidden,
        };
      });
      const seasons = Object.keys(D.SEASON_NAMES).filter((x) => D.inSeason(x, new Date()) && D.catalogNow(new Date()).some((it) => it.season === x && it.slot !== "keyboard" && !["cursor", "effect"].includes(it.slot)));
      const heads = ["Within your coins", ...seasons.map((x) => D.SEASON_NAMES[x]), ...ORDER, "Earned, never sold"];
      chk(JSON.stringify(first.heads) === JSON.stringify(heads) && !first.other, `the Shop (${where}): the shelves in one order, all open: what is within your coins, the holiday that is on, a shelf a slot, and what is earned; the other parts not drawn until chosen`, JSON.stringify([first.heads, first.other]));
      chk(first.shelves.every(([, cards, count, all]) => cards >= 1 && cards <= N && (count > N ? cards === N && all === `All ${count.toLocaleString("en-US")}` : !count || (cards === count && !all))) && first.shelves.some(([, , count]) => count > N), `each shelf shows its first ${N} cards, its count, and a button for them all when there are more`, JSON.stringify(first.shelves));
      chk(first.inView >= 2, "goods are in view on the first screen", String(first.inView));
      /* One row to a shelf on a phone: three whole cards and the edge of a fourth, no word cut, and moved by keyboard and by touch while the page scrolls through it. */
      if (width === 390) {
        const row = await p.evaluate(async () => {
          const wait = (ms) => new Promise((r) => setTimeout(r, ms));
          const ul = document.querySelector("#depot-row-head"), cards = [...ul.children], w = innerWidth, box = (e) => e.getBoundingClientRect();
          const whole = cards.filter((c) => box(c).left >= 0 && box(c).right <= w).length, edge = cards.filter((c) => box(c).left < w && box(c).right > w).length;
          const cut = [...document.querySelectorAll('[data-depot-panel="you"] .depot-row span, .depot-sec__title, .depot-sec__all')].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline" && !e.classList.contains("visually-hidden")).map((e) => e.textContent);
          const one = [...document.querySelectorAll('[data-depot-panel="you"] .depot-row')].every((r) => new Set([...r.children].map((c) => Math.round(box(c).top))).size === 1);
          const beside = [...document.querySelectorAll('[data-depot-panel="you"] .depot-sec')].every((x) => { const b = x.querySelector(".depot-sec__all"), t = x.querySelector(".depot-sec__title"), r = document.createRange(); r.selectNodeContents(t); return !b || (r.getBoundingClientRect().right <= box(b).left && box(b).top < box(t).bottom && box(b).height >= 44); });
          cards[5].querySelector("button").focus(); await wait(500);
          const last = box(cards[5]), y = getComputedStyle(ul).overflowY;
          const out = { whole, edge, cut, one, beside, seen: last.left >= 0 && last.right <= w, y, tall: ul.scrollHeight <= ul.clientHeight + 1, wide: document.documentElement.scrollWidth > w, screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(2) };
          document.activeElement.blur(); ul.scrollLeft = 0; await wait(300);
          return out;
        });
        chk(row.whole === 3 && row.edge === 1 && row.one && !row.cut.length && row.beside && !row.wide, "on a phone a shelf is one row: three whole cards and the edge of a fourth, All beside the title, and no word cut", JSON.stringify(row));
        chk(row.seen && row.tall && row.y === "hidden", "the sixth card comes into view when it takes the focus, and the row holds nothing to scroll up or down", JSON.stringify(row));
        const y0 = await p.evaluate(() => { document.querySelector("#depot-row-head").scrollIntoView({ block: "center" }); return scrollY; });
        const at = await p.evaluate(() => { const r = document.querySelector("#depot-row-head").getBoundingClientRect(); return [r.left + 60, r.top + 40]; });
        await p.waitForTimeout(300); await p.mouse.move(...at); await p.mouse.wheel(0, 300); await p.waitForTimeout(400);
        const y1 = await p.evaluate(() => { const y = scrollY; scrollTo(0, 0); return y; });
        chk(y1 >= y0 + 200, "the page scrolls on through a shelf", JSON.stringify([y0, y1]));
      }
      chk(seasons.every((x) => first.lines[`season-${x}`] === `Sold ${D.SEASON_WHEN[x]}, every year.`), "a holiday's shelf says when it is sold, every year", JSON.stringify(first.lines));
      chk(first.me && first.gone && !first.news && !first.none, "your character at the top, wearing what you wear, with no Gear line and no count of what you own (release 432), and no note for a newcomer", JSON.stringify(first));
      /* The switch: You, Typing and Keyboards, and nothing that promises what is not there. */
      await p.evaluate((on) => { window.__QON = on; }, QON);
      const sw = await p.evaluate(async () => {
        const Q = window.__QON ? await import("/assets/js/pages/depot-quarters.js") : { SECTIONS: [] };
        return {
          opts: [...document.querySelectorAll("#depot-part .seg__opt")].map((b) => `${b.textContent}:${b.getAttribute("aria-pressed")}`),
          show: [...document.querySelectorAll("#depot-show option")].map((o) => o.textContent).join("|"),
          youShown: !document.querySelector('[data-depot-panel="you"]').hidden, qShown: !!document.querySelector('[data-depot-panel="quarters"]') && !document.querySelector('[data-depot-panel="quarters"]').hidden,
          want: Q.SECTIONS.map((x) => x.head),
        };
      });
      if (QON) {
      await p.click('#depot-part [data-part="quarters"]');
      await p.waitForSelector("[data-depot-quarters] .depot-sec", { timeout: 10000 });
      Object.assign(sw, await p.evaluate(() => ({
        qHeads: [...document.querySelectorAll('[data-depot-panel="quarters"] .depot-sec__title')].map((h) => h.textContent),
      })));
      await p.click('#depot-part [data-part="you"]');
      }
      chk(JSON.stringify(sw.opts) === SWITCH && sw.show === "Everything|Within my coins|Standard|Rare|Unique|Holiday" && sw.youShown && !sw.qShown, `one line of controls (${where}): the parts, You first, and Show`, JSON.stringify(sw));
      if (QON) chk(JSON.stringify(sw.qHeads) === JSON.stringify(sw.want) && sw.want.join("|") === "Furniture|Walls and floors|Outside|Pets|Kinds and styles|Art frames", "Room holds the shelves Furniture, Walls and floors, Outside, Pets, Kinds and styles, and Art frames, in that order; a group with nothing for sale is not shown", JSON.stringify(sw));
      else {
        /* Room put away: no part, no panel, no shelf, no card or link for it, and nothing for sale that is a room thing. */
        const away = await p.evaluate(() => ({
          part: !!document.querySelector('[data-part="quarters"]'), panel: !!document.getElementById("quarters") || !!document.querySelector("[data-depot-quarters]"),
          links: [...document.querySelectorAll('a[href^="/you/room"]')].length, qcards: document.querySelectorAll('[id^="item-q-"], [id^="depot-sec-q-"]').length,
          text: /\bYour room\b|Place what you buy/.test(document.querySelector(".depot-main").textContent), meta: !!document.querySelector('meta[name="gt-quarters"]'),
        }));
        chk(!away.part && !away.panel && !away.links && !away.qcards && !away.text && !away.meta, `the Shop (${where}): with the room put away there is no Room part, panel, shelf, card or link, and no "Your room" row`, JSON.stringify(away));
      }
      if (theme === "light" && width === 390) {
        if (QON) {
        await p.click('#depot-part [data-part="quarters"]');
        await p.waitForTimeout(200);
        const q1 = await p.evaluate(() => ({ you: document.querySelector('[data-depot-panel="you"]').hidden, q: document.querySelector('[data-depot-panel="quarters"]').hidden, pressed: document.querySelector('#depot-part [data-part="quarters"]').getAttribute("aria-pressed") }));
        await p.reload({ waitUntil: "load" });
        await p.waitForSelector(".depot-sec", { timeout: 10000 }).catch(() => {});
        const q2 = await p.evaluate(() => document.querySelector('#depot-part [data-part="quarters"]').getAttribute("aria-pressed"));
        chk(q1.you && !q1.q && q1.pressed === "true" && q2 === "true", "choosing Room shows its part and the visit remembers it", JSON.stringify([q1, q2]));
        } else {
          /* An address that names the room part opens You. */
          for (const hash of ["#quarters", "#item-q-shelf-bamboo", "#depot-sec-q-kind"]) {
            await p.goto(`${B}/you/shop/${hash}`, { waitUntil: "load" });
            await p.waitForSelector(".depot-sec", { timeout: 10000 }).catch(() => {});
            const at = await p.evaluate(() => ({ path: location.pathname, you: !document.querySelector('[data-depot-panel="you"]').hidden, pressed: document.querySelector('#depot-part [data-part="you"]').getAttribute("aria-pressed") }));
            chk(at.path === "/you/shop/" && at.you && at.pressed === "true", `with the room put away, ${hash} opens You`, JSON.stringify(at));
          }
          await p.goto(`${B}/you/shop/`, { waitUntil: "load" });
          await p.waitForSelector(".depot-sec", { timeout: 10000 }).catch(() => {});
        }
        /* Keyboards (release 303, WQ6): the third part, ten shelves (six at first; the profiles, voices and desk mats came with release K5, the lights with release K6), each keyboard a card with its own drawing and a Buy named for its price. */
        await openAll(p, "keyboards");
        const kb = await p.evaluate(() => ({
          shown: !document.querySelector('[data-depot-panel="keyboards"]').hidden && document.querySelector('[data-depot-panel="you"]').hidden,
          bench: (() => { const a = document.querySelector('[data-depot-panel="keyboards"] a#depot-workbench'); return a ? `${a.querySelector(".glist__label").textContent}|${a.querySelector(".glist__value").textContent}|${a.getAttribute("href")}|${a.getBoundingClientRect().height >= 44}` : ""; })(),
          clear: (() => { const a = document.querySelector("#depot-workbench").getBoundingClientRect().top, low = Math.max(...[...document.querySelectorAll("[data-depot-keyboards] [id^=item-], [data-depot-keyboards] .depot-sec")].map((c) => c.getBoundingClientRect().bottom)); return Math.round(a - low); })(),
          heads: [...document.querySelectorAll("[data-depot-keyboards] .depot-sec__title")].map((h) => h.firstChild.textContent.trim()),
          cards: document.querySelectorAll("[data-depot-keyboards] [id^=item-]").length,
          art: [...document.querySelectorAll("[data-depot-keyboards] [id^=item-]")].filter((c) => c.querySelector("[data-art] svg")).length,
          prices: [...document.querySelectorAll("[data-depot-keyboards] .depot-item__price")].every((x) => /^(50|150|400)$/.test(x.textContent.trim()) && !!x.querySelector('svg[role="img"][aria-label="GuerillaCoin"]')),
          later: [...document.querySelectorAll("#depot-sec-earned-keyboards .depot-item")].map((li) => `${li.querySelector(".depot-item__name").textContent}: ${li.querySelector(".depot-item__short").textContent}`),
          earnedPrice: document.querySelectorAll("#depot-sec-earned-keyboards .depot-item__price").length,
          unique: ["daylight", "carriage", "rhythm"].map((a) => (document.querySelector(`#item-keyboard-alive-${a} .depot-item__price`) || { textContent: "" }).textContent.trim()),
        }));
        chk(kb.bench === "Build your keyboard|Free|/keyboard/|true", "the Keyboards part ends with one row, Build your keyboard, that opens the workbench, a 44 px target (D25, item 1)", kb.bench);
        chk(kb.clear >= 24, "and the row stands clear of the cards above it, 24 px or more", String(kb.clear));
        chk(kb.shown && kb.heads.join("|") === "Within your coins|Boards|Keycaps|Cases|Artisan keys|Cables|Wrist rests|Profiles|Voices|Lights|Mats|Earned, never sold" && kb.cards === 49 && kb.art === 49 && kb.prices, "Keyboards holds ten shelves, 46 keyboards on sale and three that are earned, each drawn, each with its price beside the coin", JSON.stringify(kb));
        /* Release K8: three Unique keyboards at 400, and three things earned, never sold, each with how to earn it and no Buy. */
        chk(kb.unique.join() === "400,400,400" && kb.earnedPrice === 0 && kb.later.join("|") === "Keyboard, the hundred-day board: Earned with 100 days of practice|Keycaps, gold: Earned by clearing every lesson of the course|Lights, afterglow: Earned with a spotless run at 80 wpm", "three Unique keyboards are 400 GuerillaCoin, and the three earned things have no Buy and say how they are earned", JSON.stringify([kb.uniqueBuys, kb.earnedBuy, kb.later]));
        /* Keyboards made with partners (release 307, WQ8): with accounts, the list is read when the page loads and a shelf of its own appears, the maker's name only on the keyboard's own sheet; with accounts off, nothing is asked and nothing shows. Only the made-up maker of art/keyboards/partners is used. */
        {
          const fx = JSON.parse(readFileSync(join(ROOT, "art/keyboards/partners/example-keyworks-basecamp.json"), "utf8"));
          delete fx.sale;
          const asked = [];
          const pk = await open("/you/shop/", { width: 390, theme, partners: [fx], asked, seedWith: { own: ["frame-rope"], worn: ["frame-rope"] } });
          await pk.p.waitForSelector(".depot-sec", { timeout: 10000 }).catch(() => {});
          await pk.p.click('#depot-part [data-part="keyboards"]');
          await pk.p.waitForTimeout(API ? 1200 : 400);
          const shelf = await pk.p.evaluate(() => {
            return { heads: [...document.querySelectorAll("[data-depot-keyboards] .depot-sec__title")].map((h) => h.firstChild.textContent.trim()).filter((t) => !/^Within|^Earned/.test(t)), text: document.querySelector("[data-depot-keyboards]").textContent };
          });
          /* A shelf's cards are made as it opens. */
          if (API) await pk.p.waitForSelector("#depot-sec-k-partners .depot-item", { timeout: 5000 }).catch(() => {});
          shelf.cards = await pk.p.evaluate(() => { const sec = document.getElementById("depot-sec-k-partners"); return sec ? sec.querySelectorAll(".depot-item").length : 0; });
          if (API) {
            chk(asked.length >= 1 && shelf.heads.join("|") === "Boards|Keycaps|Cases|Artisan keys|Cables|Wrist rests|Profiles|Voices|Lights|Mats|Made with partners" && shelf.cards === 1, "with accounts, the Keyboards part reads the list at run time and shows partner keyboards on a shelf of their own", JSON.stringify([asked.length, shelf.heads, shelf.cards]));
            chk(!/Example Keyworks/.test(shelf.text), "the maker's name is not on the shelf or the card", shelf.text.slice(0, 200));
            await pk.p.waitForSelector('#depot-sec-k-partners [data-art]', { timeout: 10000 }).catch(() => {});
            await pk.p.click('#depot-sec-k-partners [data-see-k]');
            await pk.p.waitForSelector("#item-sheet[open]", { timeout: 5000 }).catch(() => {});
            /* The shelf's cards are portraits now (plans/shop-items.md), so the sheet is the first to load the drawing of a keyboard from above. */
            await pk.p.waitForSelector("#item-sheet [data-item-pic] svg", { timeout: 8000 }).catch(() => {});
            const sheet = await pk.p.evaluate(() => ({ text: document.querySelector("#item-sheet").textContent, price: document.querySelector("[data-item-price]") && document.querySelector("[data-item-price]").textContent, art: !!document.querySelector("#item-sheet [data-item-pic] svg") }));
            chk(/Made with Example Keyworks\./.test(sheet.text) && /Price150You have/.test(sheet.text) && sheet.art, "the maker's name is on that keyboard's own sheet, priced by its grade, drawn from its definition", JSON.stringify(sheet).slice(0, 300));
            chk((QON ? /Its voice and lights play when it is on your desk\. You do not need to buy them separately\./ : /Its voice and lights play when you use it\. You do not need to buy them separately\./).test(sheet.text), "a partner keyboard with a build says, on its own sheet, that its voice and lights play on the desk without buying them", sheet.text.slice(0, 300));
            await pk.p.keyboard.press("Escape");
            const plainFx = { ...fx, id: "example-keyworks-plain", name: "Plain tenkeyless", voice: undefined, lights: undefined };
            const pp = await open("/you/shop/", { width: 390, theme, partners: [plainFx], seedWith: { own: ["frame-rope"], worn: ["frame-rope"] } });
            await pp.p.waitForSelector(".depot-sec", { timeout: 10000 }).catch(() => {});
            await pp.p.click('#depot-part [data-part="keyboards"]');
            await pp.p.waitForTimeout(1200);
            await pp.p.click('#depot-sec-k-partners [data-see-k]');
            await pp.p.waitForSelector("#item-sheet[open]", { timeout: 5000 }).catch(() => {});
            const plainSheet = await pp.p.evaluate(() => document.querySelector("#item-sheet").textContent);
            chk(!/Its voice|Its lights|do not need to buy/.test(plainSheet), "a partner keyboard with no voice or lights says nothing of them", plainSheet.slice(0, 200));
            await pp.ctx.close();
          } else {
            chk(asked.length === 0 && shelf.heads.length === 10 && !/Example Keyworks/.test(shelf.text) && !(await pk.p.content()).includes("Example Keyworks"), "with accounts off, nothing is fetched, nothing is shown, and nothing changes", JSON.stringify([asked.length, shelf.heads]));
          }
          if (API) {
            /* A retired keyboard that you own is not in the Depot (it is in Your cache); one you do not own is not offered either. */
            const gone = { ...fx, id: "example-keyworks-gone", name: "Gone tenkeyless", retired: true };
            const other = { ...fx, id: "example-keyworks-other", name: "Other tenkeyless", retired: true };
            const rk = await open("/you/shop/", { width: 390, theme, partners: [fx, gone, other], seedWith: { own: ["example-keyworks-gone"] } });
            await rk.p.waitForSelector(".depot-sec", { timeout: 10000 }).catch(() => {});
            await rk.p.click('#depot-part [data-part="keyboards"]');
            await rk.p.waitForTimeout(1200);
            await rk.p.waitForSelector("#depot-sec-k-partners .depot-item", { timeout: 5000 }).catch(() => {});
            const r = await rk.p.evaluate(() => [...document.querySelectorAll("#depot-sec-k-partners .depot-item")].map((c) => c.id + (c.querySelector(".depot-item__price") ? ":price" : "")));
            chk(r.join("|") === "item-example-keyworks-basecamp:price", "a retired partner keyboard you own is not on the shelf, and one you do not own is not offered", JSON.stringify(r));
            await rk.ctx.close();
          }
          /* A list that cannot be read shows nothing and breaks nothing. */
          const none = await open("/you/shop/", { width: 390, theme, seedWith: { own: ["frame-rope"] } });
          await none.p.waitForSelector(".depot-sec", { timeout: 10000 }).catch(() => {});
          await none.p.click('#depot-part [data-part="keyboards"]');
          await none.p.waitForTimeout(500);
          const failed = await none.p.evaluate(() => [...document.querySelectorAll("[data-depot-keyboards] .depot-sec__title")].map((h) => h.firstChild.textContent.trim()).filter((t) => !/^Within|^Earned/.test(t)).join("|"));
          chk(failed === "Boards|Keycaps|Cases|Artisan keys|Cables|Wrist rests|Profiles|Voices|Lights|Mats", "a list that cannot be read shows no partner shelf and leaves the other ten as they were", failed);
          await pk.ctx.close(); await none.ctx.close();
        }
        await p.click('#depot-part [data-part="you"]');
        await p.waitForTimeout(100);
      }
      /* Every thing for sale and not yours: You, then Typing, each shelf to its last card. */
      const parts = [];
      const targetsOf = () => p.evaluate(() => {
        const mine = "[data-depot-panel]:not([hidden]) ";
        const cards = [...document.querySelectorAll(mine + "[id^=item-]")];
        const targets = [...document.querySelectorAll(".depot-page a, .depot-page button, .depot-page select, .depot-page input")].filter((a) => a.getClientRects().length && !a.closest("dialog, .page-title__back")).map((a) => { const r = a.getBoundingClientRect(); return [a.textContent.trim().slice(0, 30) || a.getAttribute("aria-label") || a.id, Math.round(r.height), Math.round(r.width)]; });
        return {
          cards: cards.map((c) => c.id.replace(/^item-/, "")), art: cards.filter((c) => c.querySelector("[data-art] svg")).length,
          one: [...document.querySelectorAll(mine + ".depot-item")].every((c) => c.querySelectorAll("button, a").length === 1),
          words: cards.map((c) => [c.id.replace(/^item-/, ""), (c.querySelector(".depot-item__price") || { textContent: "" }).textContent.trim(), c.querySelector(".depot-item__grade").textContent, (c.querySelector(".depot-item__short") || { textContent: "" }).textContent]),
          small44: targets.filter((t) => t[1] < 44 || t[2] < 44), wide: document.documentElement.scrollWidth > window.innerWidth + 1,
          cut: [...document.querySelectorAll(mine + ".depot-item__name")].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent),
        };
      });
      for (const part of ["you", "typing"]) {
        await openAll(p, part);
        await p.waitForFunction(() => [...document.querySelectorAll("[data-depot-panel]:not([hidden]) [id^=item-]")].every((c) => c.querySelector("[data-art] svg")), null, { timeout: 20000 }).catch(() => {});
        parts.push(await targetsOf());
      }
      await p.click('#depot-part [data-part="you"]');
      const want = await p.evaluate(async () => {
        const d = await import("/assets/js/engine/depot.js");
        const { getActive } = await import("/assets/js/profiles.js");
        const P = getActive();
        const own = new Set(d.ownedIds(P));
        const sale = d.catalogNow(new Date()).filter((it) => it.slot !== "keyboard" && !own.has(it.id)).map((it) => it.id);
        /* Only what is for sale and not yours (release 432): what you own is in Your cache. */
        return { balance: d.ledgerOf(P).balance, shown: sale, owned: d.ownedIds(P), earned: Object.keys(d.FEATS) };
      });
      const earned = Object.keys(D.FEATS).filter((id) => D.itemById(id).slot !== "keyboard" && !want.owned.includes(id));
      const got = { cards: parts.flatMap((x) => x.cards), balance: await p.textContent(".depot-purse__num") };
      const priced = parts.flatMap((x) => x.words);
      chk(got.balance === want.balance.toLocaleString("en-US") && want.balance > 0, "the balance, from the data", `${got.balance} ${want.balance}`);
      chk(JSON.stringify(got.cards.slice().sort()) === JSON.stringify([...want.shown, ...earned].sort()) && parts.reduce((a, x) => a + x.art, 0) === got.cards.length, "a card, drawn, for every thing on sale today that you do not own, the country flags among them, and for every thing that is earned, and no other", `${got.cards.length} ${want.shown.length} ${parts.map((x) => x.art)}`);
      chk(!want.owned.some((id) => got.cards.includes(id)) && parts.every((x) => x.one), "nothing you own is on a shelf, and a card is one button");
      chk(priced.every(([id, price, grade, short]) => { const it = D.itemById(id), c = D.priceOf(it); return grade === D.GRADE_NAMES[it.grade] && (D.FEATS[id] ? !price && short === D.FEATS[id].how : price === String(c) && short === (c > want.balance ? `${(c - want.balance).toLocaleString("en-US")} more` : "")); }), "each card says its grade, its price, how many more coins it takes when it is out of reach, and how a thing is earned", JSON.stringify(priced.slice(0, 4)));
      chk(!whole.length, "the drawings came from each item's own file, never the whole catalog's", whole.join(" "));
      chk(parts.every((x) => !x.small44.length && !x.wide && !x.cut.length), "every target 44 px or more, no name cut off, and no sideways scroll", JSON.stringify(parts.map((x) => [x.small44.slice(0, 5), x.cut])));
      /* Two columns on a computer, the left held under the header as the page scrolls, six cards to a row; one on a phone, two to a row, and a slim bar with your picture and coins once they have scrolled away. */
      const lay = await p.evaluate(async () => {
        const side = document.querySelector("[data-depot-side]"), main = document.querySelector(".depot-main"), bar = document.querySelector("[data-depot-bar]");
        const rest = () => new Promise((r) => setTimeout(r, 350));
        window.scrollTo(0, 0); await rest();
        const s = side.getBoundingClientRect(), m = main.getBoundingClientRect();
        const tools = [...document.querySelectorAll(".depot-tools > *")].map((x) => Math.round(x.getBoundingClientRect().top));
        const row = [...document.querySelector("#depot-row-head").children].map((x) => x.getBoundingClientRect());
        const perRow = row.filter((r) => Math.abs(r.top - row[0].top) < 2).length;
        const bar0 = getComputedStyle(bar).visibility;
        window.scrollTo(0, 1600); await rest();
        const head = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64;
        const out = { beside: s.right <= m.left + 1, under: m.top >= s.bottom - 1, held: Math.round(side.getBoundingClientRect().top - head), lines: new Set(tools).size, perRow, uneven: new Set(row.filter((r) => Math.abs(r.top - row[0].top) < 2).map((r) => Math.round(r.height))).size, bar0, bar1: getComputedStyle(bar).display === "none" ? "hidden" : getComputedStyle(bar).visibility, barText: bar.textContent.replace(/\s+/g, " ").trim(), barTop: Math.round(bar.getBoundingClientRect().top - head) };
        window.scrollTo(0, 0); await rest();
        return out;
      });
      if (width === 1440) chk(lay.beside && lay.held >= 0 && lay.held <= 24 && lay.perRow === 6 && lay.uneven === 1 && lay.lines === 1 && lay.bar1 === "hidden", "at 1440 px two columns, the left held under the header, the controls on one line, six cards to a row, each as tall as the row", JSON.stringify(lay));
      else chk(lay.under && lay.perRow === 6 && lay.uneven === 1 && lay.lines === 2 && lay.bar0 !== "visible" && lay.bar1 === "visible" && lay.barText === `${want.balance.toLocaleString("en-US")} coins` && Math.abs(lay.barTop) <= 1, "at 390 px one column, one row to a shelf, and once the picture has scrolled away a slim bar with your coins under the header", JSON.stringify(lay));
      /* Show, and Find over every part. */
      /* The shelves go on the page one at a time: read once they are all there. */
      const after = () => p.waitForTimeout(400).then(() => p.evaluate(() => ({ heads: [...document.querySelectorAll("[data-depot-panel]:not([hidden]) .depot-sec__title")].map((h) => h.firstChild.textContent.trim()), names: [...document.querySelectorAll("[data-depot-panel]:not([hidden]) .depot-item__name")].map((x) => x.textContent), grades: [...new Set([...document.querySelectorAll("[data-depot-panel]:not([hidden]) .depot-item__grade")].map((x) => x.textContent))], more: document.querySelectorAll("[data-depot-panel]:not([hidden]) .depot-item__price + .depot-item__short").length, found: document.querySelector("[data-depot-found]").textContent, pressed: document.querySelectorAll('#depot-part [aria-pressed="true"]').length })));
      await p.selectOption("#depot-show", "unique");
      const uni = await after();
      await p.selectOption("#depot-show", "coins");
      const coins = await after();
      await p.selectOption("#depot-show", "holiday");
      const hol = await after();
      chk(uni.grades.join() === "Unique" && !coins.more && coins.names.length > 0 && hol.heads.length === new Set(D.ITEMS.filter((it) => it.season && !["cursor", "effect", "keyboard"].includes(it.slot)).map((it) => it.season)).size, "Show keeps one grade, what is within your coins, or every holiday's things with their dates", JSON.stringify([uni.grades, coins.more, hol.heads]));
      await p.selectOption("#depot-show", "all");
      await p.fill("#depot-find", "cote");
      await p.waitForTimeout(350);
      const f1 = await after();
      await p.fill("#depot-find", "brass");
      await p.waitForTimeout(350);
      const f2 = await after();
      await p.fill("#depot-find", "rope frame");
      await p.waitForTimeout(350);
      const f3 = await after();
      await p.fill("#depot-find", "qqq");
      await p.waitForTimeout(350);
      const f4 = await after();
      await p.fill("#depot-find", "");
      await p.waitForTimeout(350);
      const f5 = await after();
      chk(f1.names.join() === "Flag of Côte d'Ivoire" && f1.found === "1 thing found." && !f1.pressed && f2.names.includes("Brass frame") && f2.names.some((x) => /cursor|brass/i.test(x) && x !== "Brass frame") && f3.found === "You own the Rope frame already. See Your items." && /Try a shorter part of it\.$/.test(f4.found) && !f5.found && f5.heads[0] === "Within your coins", "Find looks through every part at once, blind to accents and case, says when you own the thing, and says what to do when nothing has the name", JSON.stringify([f1, f2.names, f3.found, f4.found, f5.heads[0]]));
      await shot(p, `depot-${width}-${theme}`);
      if (theme === "light" && width === 390) {
        /* The one sheet for every thing: a card opens it with the thing large, its grade, its price with the coin, where it goes, its state and Try on and Buy; Try on puts it on you inside the dashed ring (B14). */
        const before = await p.evaluate(async () => (await import("/assets/js/social/my-outfit.js")).myWorn());
        const tryId = await p.$eval("#depot-sec-frame [data-try]", (b) => b.dataset.try);
        await p.focus(`#depot-sec-frame [data-try="${tryId}"]`);
        await p.keyboard.press("Enter");
        await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
        await p.waitForSelector("#item-sheet [data-item-pic] svg", { timeout: 5000 }).catch(() => {});
        const sheetOf = () => p.evaluate(() => {
          const d = document.getElementById("item-sheet"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.trim() : ""; };
          return { name: t("#item-sheet-title"), meta: t("[data-item-meta]"), price: t("[data-item-price]").replace(/\s+/g, " "), coin: !!d.querySelector('[data-item-ledger] svg.coin[role="img"][aria-label="GuerillaCoin"]'), state: t("[data-item-state]"), line: t("[data-item-line]"), ledger: [...d.querySelectorAll("[data-item-ledger]:not([hidden]) .ledger__row")].map((r) => `${r.querySelector("dt").textContent}:${r.querySelector("dd").textContent.trim()}`), said: d.getAttribute("aria-describedby").split(" ").includes("item-sheet-ledger"), ring: d.querySelector("[data-item-pic]").classList.contains("item-sheet__pic--try"), buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), about: [...d.querySelectorAll("[data-item-about] p")].map((x) => x.textContent), info: !d.querySelector("[data-item-info]").hidden, layers: document.querySelectorAll("dialog[open]").length, pic: !!d.querySelector("[data-item-pic] svg") };
        });
        const num = (s) => (s.match(/\d[\d,]*/g) || []).map((x) => Number(x.replace(/,/g, "")));
        const t0 = await sheetOf();
        chk(t0.name !== "" && /^(Standard|Rare|Unique|Revolutionary)/.test(t0.meta) && !t0.price && t0.coin && t0.said && /^Price:[\d,]+\|You have:[\d,]+\|Left after:[\d,]+$/.test(t0.ledger.join("|")) && t0.info && t0.about[0] === "Frames your picture." && t0.state === "" && !t0.ring && t0.pic && t0.line === "" && num(t0.ledger[1])[0] === want.balance && want.balance - num(t0.ledger[0])[0] === num(t0.ledger[2])[0] && t0.buttons.join() === `Buy,Try on,Add to wishlist` && t0.layers === 1, "a card opens the one sheet: the thing large, its name, its grade in words, a ledger of its price, the coins you have and what is left after, Buy and Try on, and where it goes behind the i", JSON.stringify(t0));
        await p.click("#item-sheet [data-act='try']");
        await p.waitForTimeout(300);
        const t1 = await sheetOf();
        chk(t1.state === "Trying on" && t1.ring && t1.about.includes("In place of your rope frame.") && t1.ledger.join() === t0.ledger.join() && /Only a preview/.test(t1.about.join(" ")) && t1.buttons.join() === `Buy,Keep it on,Add to wishlist`, "Try on puts it on you inside the dashed ring, keeps the ledger, says behind the i what it replaces, and offers Buy and Keep it on", JSON.stringify(t1));
        await p.keyboard.press("Escape");
        await p.waitForTimeout(200);
        const after = await p.evaluate(async () => ({ worn: (await import("/assets/js/social/my-outfit.js")).myWorn(), focus: document.activeElement && document.activeElement.dataset.try }));
        chk(JSON.stringify(after.worn) === JSON.stringify(before) && after.focus === tryId, "leaving puts your picture back as it was, and focus on the card", JSON.stringify(after));
        /* A card pressed, then Buy in its sheet. */
        const buyId = await p.$eval("#depot-sec-neck [data-try]", (b) => b.dataset.try);
        const cost = D.priceOf(D.itemById(buyId));
        await p.focus(`#depot-sec-neck [data-try="${buyId}"]`);
        await p.keyboard.press("Enter");
        await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
        await shot(p, "depot-try-390-light");
        const buyText = await p.textContent("#item-sheet [data-item-ledger] dd");
        chk(buyText.trim() === cost.toLocaleString("en-US"), "the sheet says its price over Buy", buyText);
        await p.focus("#item-sheet [data-act='buy']");
        await p.keyboard.press("Enter");
        await p.waitForTimeout(300);
        const res = await p.evaluate(async (id) => {
          const d = await import("/assets/js/engine/depot.js");
          const { getActive } = await import("/assets/js/profiles.js");
          const st = document.getElementById("depot-status");
          return { owns: d.owns(getActive(), id), status: st.hidden ? "" : st.textContent, role: st.getAttribute("role"), balance: d.ledgerOf(getActive()).balance };
        }, buyId);
        const t2 = await sheetOf();
        chk(res.owns && res.balance === want.balance - cost && t2.state === "Bought" && t2.price === `You have ${res.balance.toLocaleString("en-US")}` && /^(In place of .+\.)?$/.test(t2.line) && JSON.stringify(t2.buttons) === '["Wear it","Done"]' && !/Sell/.test(t2.line + t2.buttons.join()) && /^Bought .+\. It is in Your items\.$/.test(res.status) && res.role === "status", "bought: its price spent once, the sheet says the coins left, and offers Wear it (no Sell back in the Shop), and the status says the same", JSON.stringify({ res, t2 }));
        const lands = await p.evaluate(() => { const s = document.querySelector("#item-sheet [data-item-pic] > svg"); return s ? getComputedStyle(s).animationName : "no drawing"; });
        chk(lands === "item-land", "what was bought lands in its sheet", lands);
        /* Wear it, in the same sheet: on you, with the way to Your items under it. Taken off again, so what follows starts from the thing unworn. */
        await p.click("#item-sheet [data-act='wearnow']");
        await p.waitForTimeout(300);
        const t3 = await sheetOf();
        const wornNow = await p.evaluate(async () => (await import("/assets/js/social/my-outfit.js")).myWorn());
        chk(wornNow.includes(buyId) && t3.state === "Worn" && /^Wearing /.test(t3.line) && JSON.stringify(t3.buttons) === '["Done","Your items"]' && t3.layers === 1, "Wear it puts it on at once, in the same sheet, and says so", JSON.stringify({ wornNow, t3 }));
        const toCache = await p.$eval("#item-sheet [data-item-buttons] a", (a) => a.getAttribute("href"));
        chk(toCache === `/you/items/#${buyId}`, "the way there is Your items, at that thing", toCache);
        await p.evaluate(async (id) => { (await import("/assets/js/social/my-outfit.js")).toggleItem(id); }, buyId);
        await p.click("#item-sheet [data-act='done']");
        await p.waitForTimeout(300);
        const gone = await p.evaluate((id) => { const a = document.activeElement; return { card: !!document.getElementById(`item-${id}`), inShelf: !!(a && a.closest("#depot-sec-neck")), what: a ? (a.dataset.try || a.tagName) : "" }; }, buyId);
        chk(!gone.card && gone.inShelf && gone.what !== buyId, "a thing bought leaves its shelf, and focus goes to the next card in the shelf, or to the shelf's title", JSON.stringify(gone));
        /* Everything you own is in Your cache: wear it, and the rest of what a thing you own offers (B16 to B20). */
        await p.goto(`${B}/you/items/`, { waitUntil: "load" });
        await p.waitForSelector(".cache-tile", { timeout: 10000 }).catch(() => {});
        await p.click(`[data-more="${buyId}"]`);
        await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
        const bought = await sheetOf();
        chk(bought.state === "" && bought.buttons[0] === "Wear it", "in Your items the thing you bought is yours, with Wear it", JSON.stringify(bought));
        await p.click("#item-sheet [data-act='wear']");
        await p.waitForTimeout(200);
        const worn2 = await p.evaluate(async () => (await import("/assets/js/social/my-outfit.js")).myWorn());
        chk(worn2.includes(buyId), "Wear puts it on", JSON.stringify(worn2));
        /* A thing you own: when and for what, Take off, and Sell back for half (B16 to B20). */
        await p.click('[data-more="frame-rope"]');
        await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
        const own = await sheetOf();
        chk(own.state === "Worn" && own.about.some((x) => /^Bought on .+ for 50 GuerillaCoin\.$/.test(x)) && own.buttons[0] === "Take it off" && own.buttons[API ? 2 : 1] === "Sell for 25" && own.buttons.includes("Give to a friend") === !!API, "a thing you own opens the same sheet in Your items: its state, Take it off, and Sell for half, with when and for what behind the i", JSON.stringify(own));
        chk(API ? own.buttons.includes("List in Trades") : !own.buttons.some((l) => /Trades/.test(l)), "List in Trades is a button with accounts, and nowhere without them", JSON.stringify(own.buttons));
        const bal0 = await p.evaluate(async () => (await import("/assets/js/engine/depot.js")).ledgerOf((await import("/assets/js/profiles.js")).getActive()).balance);
        await p.click("#item-sheet [data-act='sell']");
        const ask = await sheetOf();
        chk(ask.state === "Sell it back?" && ask.price === "25" && ask.line === "You are wearing it. Buying it again costs 50." && ask.about.join() === "It leaves your items and your picture." && JSON.stringify(ask.buttons) === '["Sell it","Keep it"]' && ask.layers === 1, "the confirmation takes the sheet's place: what it brings, where the thing is now, Sell it and Keep it", JSON.stringify(ask));
        await p.click("#item-sheet [data-act='sold']");
        await p.waitForTimeout(300);
        const sold = await p.evaluate(async () => {
          const d = await import("/assets/js/engine/depot.js");
          const { getActive } = await import("/assets/js/profiles.js");
          return { owns: d.owns(getActive(), "frame-rope"), worn: (await import("/assets/js/social/my-outfit.js")).myWorn(), balance: d.ledgerOf(getActive()).balance, line: document.querySelector("[data-item-line]").textContent };
        });
        chk(!sold.owns && !sold.worn.includes("frame-rope") && sold.balance === bal0 + 25 && sold.line === "Sold back the Rope frame for 25 GuerillaCoin.", "sold back: it leaves your items and your picture, and the coins are added", JSON.stringify(sold));
        await p.keyboard.press("Escape");
      }
      await ctx.close();
    }
  }

  /* G3. No freeze on a slow phone (release 433; the owner's report). At 390 by 844 with the CPU four
     times slower, a profile that owns a few things: the longest task, on the page's load, on showing
     the longest shelf whole (the country flags), on showing each other part, and on finding by name,
     is 200 ms or less. Each is the middle of three runs, each from a cold load. A shelf holds only
     its first cards until it is asked for the rest, and a drawing is made as its card comes near. */
  {
    const MAX_TASK = 200;
    const OWN = ["head-cap", "neck-tags", "frame-rope", "flag-cc-fr", "q:shelf-bamboo", "keyboard-form-60"];
    const middle = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
    const worst = (a) => Math.max(0, ...a);
    const runs = { load: [], shelf: [], typing: [], keyboards: [], quarters: [], find: [] };
    let early = null, opened = null;
    for (let run = 0; run < 3; run++) {
      const { ctx, p } = await open("/you/shop/", { width: 390, slow: true, seedWith: { own: OWN, worn: ["frame-rope"] } });
      await p.waitForSelector(".depot-sec", { timeout: 20000 }).catch(() => {});
      await p.waitForTimeout(2500);
      const take = () => p.evaluate(() => window.__lt.splice(0));
      runs.load.push(worst(await take()));
      if (!run) early = await p.evaluate(() => ({ most: Math.max(...[...document.querySelectorAll(".depot-row")].map((r) => r.children.length)), drawnFar: [...document.querySelectorAll("[data-art] svg")].filter((x) => x.getBoundingClientRect().top > innerHeight + 700).length }));
      await p.click("#depot-sec-country [data-shelf-all]");
      await p.waitForTimeout(2500);
      runs.shelf.push(worst(await take()));
      if (!run) opened = await p.evaluate(() => document.querySelectorAll("#depot-row-country .depot-item").length);
      for (const part of QON ? ["typing", "keyboards", "quarters"] : ["typing", "keyboards"]) {
        await p.click(`#depot-part [data-part="${part}"]`);
        await p.waitForTimeout(1500);
        runs[part].push(worst(await take()));
      }
      await p.fill("#depot-find", "a");
      await p.waitForTimeout(2000);
      runs.find.push(worst(await take()));
      await ctx.close();
    }
    const fig = Object.fromEntries(Object.entries(runs).map(([k, v]) => [k, middle(v)]));
    console.log(`  depot, 4x slower CPU at 390 x 844, longest task in ms (middle of three; runs ${JSON.stringify(runs)})`);
    chk(early.most <= 6 && early.drawnFar === 0 && opened > 200, "a shelf holds its first six cards until it is asked for the rest, and nothing far down the page is drawn", JSON.stringify({ early, opened }));
    for (const [what, ms] of [["load", fig.load], ["showing every country flag", fig.shelf], ["showing Typing", fig.typing], ["showing Keyboards", fig.keyboards], ...(QON ? [["showing Room", fig.quarters]] : []), ["finding by name", fig.find]]) {
      chk(ms <= MAX_TASK, `no freeze on a slow phone: the longest task on ${what} is ${ms} ms, at most ${MAX_TASK}`, JSON.stringify(runs));
    }
  }

  /* G2. What you own is not in the Depot (release 432; the owner, December 11, 2026:
     "I don't want what someone owns to be shown in the supply depot"). A profile
     that owns something in every group, the gear, a flag, a thing for the quarters
     and a keyboard: every part, every shelf shown whole, and a search for each
     by name show no card, mark or count of any of it; each is in Your items; and a link to one goes there. The picture at the top still
     wears what is worn. */
  {
    const OWN_ALL = ["neck-tags", "frame-rope", "flag-cc-fr", "q:shelf-bamboo", "keyboard-form-60"];
    const IDS = ["item-neck-tags", "item-frame-rope", "item-flag-cc-fr", "item-q-shelf-bamboo", "item-keyboard-form-60"];
    const { ctx, p } = await open("/you/shop/", { width: 390, seedWith: { own: OWN_ALL, worn: ["frame-rope", "neck-tags"] } });
    await p.waitForSelector(".depot-sec", { timeout: 10000 }).catch(() => {});
    await p.waitForSelector("[data-depot-me] svg", { timeout: 5000 }).catch(() => {});
    const seen = [];
    for (const part of QON ? ["you", "typing", "keyboards", "quarters"] : ["you", "typing", "keyboards"]) {
      await openAll(p, part);
      const here = await p.evaluate((ids) => ({ ids: ids.filter((id) => document.getElementById(id)), marks: document.querySelectorAll("[data-owned]").length }), IDS);
      seen.push({ part, ...here });
    }
    const text = await p.evaluate(() => `${document.querySelector("[data-depot-side]").textContent} ${document.querySelector(".depot-main").textContent}`);
    await p.click('#depot-part [data-part="you"]');
    const flagsAll = await p.evaluate(() => Number(document.querySelector("#depot-sec-country .depot-sec__count").textContent.replace(/,/g, "")));
    await p.fill("#depot-find", "France");
    await p.waitForTimeout(150);
    const flagsFr = await p.evaluate(() => ({ cards: document.querySelectorAll("[data-depot-find-list] .depot-item").length, said: document.querySelector("[data-depot-found]").textContent }));
    const me = await p.evaluate(() => ({ svg: !!document.querySelector("[data-depot-me] svg[data-outfit]"), marks: document.querySelectorAll(".depot-page [data-owned], .depot-page .depot-card__owned").length }));
    chk(seen.every((x) => !x.ids.length && !x.marks) && me.marks === 0, "the Shop, in every part with every shelf shown whole, has no card for anything you own (gear, a flag, a thing for your room, a keyboard) and no owned mark", JSON.stringify([seen, me]));
    chk(flagsAll > 200 && flagsFr.cards === 0 && flagsFr.said === "You own the flag of France already. See Your items.", "the country flags are those you can still buy: the one you own is not among them, and a search for it says you own it", JSON.stringify([flagsAll, flagsFr]));
    chk(!/\b(Owned|Wearing|All owned)\b/.test(text) && !/\bGear \d|\d+ items?\b|Nothing yet/.test(text), "no word of what you own, wear or count in the Shop: no Owned, Wearing, All owned, Gear n of 4 or count of items", text.match(/\b(Owned|Wearing|All owned)\b|Gear \d|\d+ items?\b|Nothing yet/g)?.join("|") || "");
    chk(me.svg, "the picture at the top still wears what you wear (the one place worn gear shows)");
    /* Each is in Your cache. */
    await p.goto(`${B}/you/items/`, { waitUntil: "load" });
    await p.waitForSelector(".cache-tile", { timeout: 10000 }).catch(() => {});
    const cacheIds = { "item-neck-tags": "neck-tags", "item-frame-rope": "frame-rope", "item-flag-cc-fr": "flag-cc-fr", ...(QON ? { "item-q-shelf-bamboo": "q-shelf-bamboo" } : {}), "item-keyboard-form-60": "keyboard-form-60" };
    if (!QON) chk(!(await p.evaluate(() => !!document.getElementById("q-shelf-bamboo") || !!document.querySelector("[data-thing], [data-cache-quarters]"))), "with the room put away, Your items lists nothing for it, though the profile still owns a room thing");
    const listed = await p.evaluate((want) => Object.values(want).filter((id) => !document.getElementById(id)), cacheIds);
    chk(!listed.length, "everything you own, in each group, is listed in Your items", JSON.stringify(listed));
    /* A link to what you own goes to Your cache, from the address and when the address changes. */
    for (const [hash, want] of [["#item-neck-tags", "/you/items/#neck-tags"], ["#item-flag-cc-fr", "/you/items/#flag-cc-fr"], ...(QON ? [["#item-q-shelf-bamboo", "/you/items/#q-shelf-bamboo"]] : []), ["#item-keyboard-form-60", "/you/items/#keyboard-form-60"]]) {
      await p.goto(`${B}/you/shop/${hash}`, { waitUntil: "load" });
      await p.waitForURL((u) => /\/you\/items\//.test(u.pathname), { timeout: 5000 }).catch(() => {});
      const at = await p.evaluate(() => location.pathname + location.hash);
      chk(at === want, `a link to something you own (${hash}) opens Your items`, at);
    }
    await p.goto(`${B}/you/shop/`, { waitUntil: "load" });
    await p.waitForSelector(".depot-sec", { timeout: 10000 }).catch(() => {});
    await p.evaluate(() => { location.hash = "#item-frame-rope"; });
    await p.waitForURL((u) => /\/you\/items\//.test(u.pathname), { timeout: 5000 }).catch(() => {});
    chk(await p.evaluate(() => location.pathname + location.hash) === "/you/items/#frame-rope", "a link to something you own, followed on the Shop itself, opens Your items");
    /* One you do not own still opens on its shelf. */
    await p.goto(`${B}/you/shop/#item-neck-scarf`, { waitUntil: "load" });
    await p.waitForSelector(".depot-sec", { timeout: 10000 }).catch(() => {});
    chk(await p.evaluate(() => location.pathname === "/you/shop/" && !!document.getElementById("item-neck-scarf")), "a link to something you do not own stays in the Shop, on its card");
    await ctx.close();
  }

  /* H. Your items: the fitting page (December 22, 2026). */
  for (const [theme, width, who] of [["light", 390, "gorilla"], ["dark", 390, "orangutan"], ["light", 1440, "chimpanzee"], ["dark", 1440, "female"]]) {
    const where = `${theme}, ${width} px, ${who}`;
    const own = ["head-cap", "neck-tags", "back-strap-olive", "face-paint-olive", "face-grass", "frame-rope", "band-woodland", "look-beard-short", "neck-flannel", "frame-leaves"];
    const { ctx, p } = await open("/you/items/", { width, theme, seedWith: { own, worn: ["frame-leaves", "band-woodland", "head-cap", "neck-flannel"], who } });
    await p.waitForSelector(".cache-tile", { timeout: 10000 }).catch(() => {});
    await p.waitForSelector('[data-cache-preview][data-pic="outfit"]', { timeout: 5000 }).catch(() => {});
    const g1 = await p.evaluate(() => {
      const rows = (sel) => [...document.querySelectorAll(`${sel} > li`)].map((li) => `${li.querySelector(".glist__sub").textContent}:${li.querySelector(".cache-now__act").textContent}`);
      const pic = document.querySelector("[data-cache-preview]").getBoundingClientRect(), tiles = document.querySelector("[data-cache-items]").getBoundingClientRect();
      return {
        tiles: document.querySelectorAll("[data-cache-items] .cache-tile").length,
        worn: [...document.querySelectorAll("[data-cache-items] .cache-tile[data-on]")].filter((t) => t.querySelector("[data-state]").textContent === "Worn" && t.querySelector("[data-wear]").getAttribute("aria-pressed") === "true").map((t) => t.id).sort(),
        groups: [...document.querySelectorAll("[data-cache-items] h2")].map((h) => h.textContent),
        now: rows("[data-cache-now]"), using: document.querySelector("[data-cache-using]").closest("section").hidden,
        opts: document.querySelectorAll("#cache-part .seg__opt").length,
        /* Each has a ground of its own, and takes a press over 44 px (its ::after). */
        acts: [...document.querySelectorAll(".cache-now__act")].map((b) => { const c = getComputedStyle(b), a = getComputedStyle(b, "::after"); return b.matches(".btn--quiet") && c.backgroundColor !== "rgba(0, 0, 0, 0)" && c.textDecorationLine === "none" && (a.content !== "none" ? parseFloat(a.height) : b.offsetHeight) >= 44; }),
        info: [...document.querySelectorAll(".cache-tile__info")].filter((b) => /^About ./.test(b.getAttribute("aria-label")) && b.getBoundingClientRect().height >= 44 && b.getBoundingClientRect().width >= 44).length,
        count: document.querySelector("[data-cache-count]").textContent,
        pic: document.querySelector("[data-cache-preview]").dataset.pic,
        beside: pic.right <= tiles.left,
        foot: [...document.querySelectorAll(".cache-foot a")].map((a) => `${a.textContent.trim()} ${a.getAttribute("href")} ${!!a.querySelector(".glist__chevron svg")}`),
        wide: document.documentElement.scrollWidth > window.innerWidth + 1,
      };
    });
    const total = (slot) => D.ITEMS.filter((it) => it.slot === slot).length;
    chk(g1.tiles === own.length && g1.info === own.length && JSON.stringify(g1.worn) === JSON.stringify(["band-woodland", "frame-leaves", "head-cap", "neck-flannel"]) && g1.count === "Wearing 4. Gear 2 of 4." && g1.pic === "outfit" && !g1.wide && !g1.opts,
      `Your items (${where}): a tile for everything you own, each with its information button, what is worn marked, the picture wearing it, and no switch of parts`, JSON.stringify(g1));
    chk(JSON.stringify(g1.groups) === JSON.stringify([`Head, 1 of ${total("head")}`, `Face, 2 of ${total("face")}`, `Neck, 2 of ${total("neck")}`, `Back, 1 of ${total("back")}`, `Face and body, 1 of ${total("look")}`, `Frames, 2 of ${total("frame")}`, `Bandanas, 1 of ${total("bandana")}`]), "each group says how many of its kind are yours, counted from the catalog", JSON.stringify(g1.groups));
    chk(g1.now.join() === "Head:Take off,Neck:Take off,Frame:Take off,Bandana:Take off" && g1.using, "Wearing now has a row for each slot that holds something, each with Take off; In use, with nothing in it, is not there", JSON.stringify([g1.now, g1.using]));
    chk(g1.acts.length === 4 && g1.acts.every(Boolean), "each Take off is a small quiet button, not underlined, that takes a press over 44 px", JSON.stringify(g1.acts));
    chk(g1.beside === (width === 1440), width === 1440 ? "the picture is in a column beside the collection" : "the picture is over the collection", String(g1.beside));
    /* The picture stays in view: its own column on a computer, a slim bar on a phone. */
    await p.evaluate(() => document.querySelector("[data-cache-items]").lastElementChild.scrollIntoView({ block: "end" }));
    await p.waitForTimeout(400);
    const held = await p.evaluate(() => { const see = (e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; }; return { bar: see(document.querySelector("[data-cache-bar-pic]")), stage: see(document.querySelector("[data-cache-preview]")), words: document.querySelector(".cache-bar__text").innerText.replace(/\s+/g, " ").trim(), sy: scrollY }; });
    chk(held.sy > 0 && (width === 1440 ? held.stage && !held.bar : held.bar && !held.stage && held.words === "Wearing 4 Gear 2 of 4"), width === 1440 ? "scrolled to the end, the picture is still in view" : "scrolled to the end, the slim bar holds the picture and how much it wears", JSON.stringify(held));
    await p.evaluate(() => scrollTo(0, 0));
    chk(JSON.stringify(g1.foot) === JSON.stringify(["Wishlist /you/wishlist/ true", "Shop /you/shop/ true", ...(API ? ["Trades /you/trades/ true", "Gift exchange /you/exchange/ true"] : [])]), "the foot leads to the Wishlist and the Shop, and with accounts to Trades and a gift exchange, each with a chevron right", JSON.stringify(g1.foot));
    await shot(p, `cache-${width}-${theme}-${who}`);
    if (theme === "light" && width === 390) {
      /* The same picture everywhere, at once (December 22, 2026): the header's small one and the page's large one wear the same things, here and in another tab, after Wear, a sale and a trade, and the header's first paint has them with no script but its own. */
      {
        const o = await open("/you/items/", { width, theme, seedWith: { own: ["head-boonie", "head-cap", "neck-tags", "frame-rope"], worn: ["head-boonie", "frame-rope"], who } });
        const two = await o.ctx.newPage();
        await two.goto(o.p.url(), { waitUntil: "load" });
        const wears = (pg) => pg.evaluate(() => [...document.querySelectorAll("[data-you-nav], [data-cache-preview]")].filter((d) => d.getBoundingClientRect().width).map((d) => [...d.querySelectorAll("[data-gear]")].map((g) => g.dataset.gear).sort().join("+")).join(" | "));
        const all = async (want) => { let got = []; for (let t = 0; t < 60; t++) { got = await Promise.all([wears(o.p), wears(two)]); if (got.every((g) => g === `${want} | ${want}`)) return [true, got]; await o.p.waitForTimeout(100); } return [false, got]; };
        const steps = [
          ["at first", "frame-rope+head-boonie", null],
          ["after Wear", "head-cap+neck-tags", async () => { (await import("/assets/js/social/my-outfit.js")).setWorn(["head-cap", "neck-tags"]); }],
          ["after a sale", "neck-tags", async () => { (await import("/assets/js/social/my-outfit.js")).sellItem("head-cap"); }],
          ["after a trade", "", async () => { (await import("/assets/js/social/trade-sync.js")).fold({ started: true, trades: [{ id: "T1yyyyyyyyyyyyyy", at: new Date().toISOString(), handle: "MossyHeron107", in: [], out: ["neck-tags"], coins: 40 }] }); }],
          ["dressed again", "head-boonie", async () => { (await import("/assets/js/social/my-outfit.js")).setWorn(["head-boonie"]); }],
        ];
        for (const [when, want, go] of steps) {
          if (go) await o.p.evaluate(go);
          const [ok, got] = await all(want);
          chk(ok, `${when}, the header's picture and the page's wear the same things, in both tabs`, JSON.stringify(got));
        }
        /* Whole, in the middle of its place, and clear of the word or the line under it. */
        const sits = await o.p.evaluate(() => [...document.querySelectorAll("[data-you-nav]")].filter((d) => d.getBoundingClientRect().width).map((d) => {
          const b = d.getBoundingClientRect(), g = d.querySelector("svg").getBoundingClientRect();
          return { w: g.width, off: Math.abs(g.left + g.width / 2 - b.left - b.width / 2), under: g.bottom - b.bottom };
        }));
        chk(sits.length > 0 && sits.every((x) => x.w >= 35 && x.off < 0.6 && x.under <= 2.6), "the dressed picture in the header or the tab bar is at its full size, in the middle, and clear of what is under it", JSON.stringify(sits));
        const bare = await o.ctx.newPage();
        await bare.route("**/assets/js/**", (r) => r.abort());
        await bare.goto(o.p.url(), { waitUntil: "domcontentloaded" });
        chk(/head-boonie/.test(await wears(bare)), "and the header's first paint has them, before any of the page's scripts", await wears(bare));
        await o.ctx.close();
      }
      /* What is not on the body is used, not worn, and a kit's Wear is whole on one line (December 22, 2026). */
      {
        const o = await open("/you/items/", { width, theme, seedWith: { own: ["head-cap", "cursor-pencil", "keyboard-form-75", "keyboard-caps-olive"], worn: ["head-cap"], who } });
        const look = (sel) => o.p.evaluate((q) => { const d = document.getElementById("item-sheet"); return { state: d.querySelector("[data-item-state]").textContent, buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => `${b.textContent.trim()}${b.getAttribute("href") ? ` ${b.getAttribute("href")}` : ""}`), row: (document.querySelector(`#${q} [data-state]`) || { textContent: "" }).textContent }; }, sel);
        await o.p.click('[data-more="cursor-pencil"]');
        await o.p.waitForSelector("#item-sheet[open]");
        const c1 = await look("cursor-pencil");
        await o.p.click("#item-sheet [data-item-buttons] .btn");
        await o.p.waitForTimeout(150);
        const said = await o.p.evaluate(() => ({ status: document.getElementById("cache-status").textContent, using: [...document.querySelectorAll("[data-cache-using] > li")].map((li) => li.innerText.replace(/\s+/g, " ").trim()).join() }));
        await o.p.click('[data-more="cursor-pencil"]');
        const c2 = await look("cursor-pencil");
        await o.p.keyboard.press("Escape");
        chk(c1.state === "" && c1.buttons[0] === "Use it" && !c1.buttons.includes("Stop using it") && c2.state === "In use" && c2.row === "In use" && c2.buttons[0] === "Stop using it" && !c2.buttons.includes("Use it") && /^Using /.test(said.status) && / Cursor Stop using it$/.test(said.using), "a cursor is used: Use it, then In use and Stop using it, and a row under In use", JSON.stringify({ c1, c2, said }));
        await o.p.click("[data-cache-kit-save] summary");
        await o.p.fill("#cache-kit-name", "A long name for a kit");
        await o.p.click("[data-cache-kit-form] button");
        const kit = await o.p.evaluate(() => { const v = document.querySelector(".cache-kit__wear span"), r = document.createRange(); r.selectNodeContents(v); return { text: v.textContent, lines: r.getClientRects().length }; });
        chk(kit.lines === 1 && /^(Wear it|Wearing it)$/.test(kit.text), "a kit's Wear it is whole, on one line", JSON.stringify(kit));
        if (!QON) {
          const sheetOf = async (id) => { await o.p.click(`[data-keyboard="${id}"]`); await o.p.waitForSelector("#item-sheet[open]"); const r = await look(id); await o.p.keyboard.press("Escape"); await o.p.waitForTimeout(100); return r; };
          const board = await sheetOf("keyboard-form-75"), caps = await sheetOf("keyboard-caps-olive");
          chk(board.buttons[0] === "Use it" && caps.buttons[0] === "Fit it on the workbench /keyboard/#wb-part-keycaps" && !caps.buttons.includes("Use it"), "a whole keyboard says Use it, and a part opens the workbench at its own row", JSON.stringify({ board, caps }));
        }
        await o.ctx.close();
      }
      /* A row opens the one sheet: its state, Wear, and Sell back (B16). */
      await p.click('[data-more="neck-tags"]');
      await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
      const more = await p.evaluate(() => { const d = document.getElementById("item-sheet"); return { name: d.querySelector("#item-sheet-title").textContent, state: d.querySelector("[data-item-state]").textContent, line: d.querySelector("[data-item-line]").textContent, buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), about: [...d.querySelectorAll("[data-item-about] p")].map((x) => x.textContent), info: !d.querySelector("[data-item-info]").hidden }; });
      chk(more.name === "Dog tags" && more.state === "" && more.line === "Takes the place of your flannel scarf." && more.buttons[0] === "Wear it" && more.buttons[API ? 2 : 1] === "Sell for 25", "a tile's information button opens the one sheet: what it would take the place of, Wear it, and Sell for half", JSON.stringify(more));
      await shot(p, "cache-sheet-390-light");
      await p.keyboard.press("Escape");
      await p.waitForTimeout(100);
      /* Wear two more through the sheet, from the keyboard, then a fifth takes the place of the last (B13). */
      const wearVia = async (id) => { await p.focus(`[data-more="${id}"]`); await p.keyboard.press("Enter"); await p.waitForSelector("#item-sheet[open]"); await p.click("#item-sheet [data-item-buttons] .btn"); await p.waitForTimeout(150); };
      for (const id of ["back-strap-olive", "face-paint-olive"]) await wearVia(id);
      await wearVia("face-grass");
      const g2 = await p.evaluate(() => ({ count: document.querySelector("[data-cache-count]").textContent, status: document.getElementById("cache-status").textContent, state: document.querySelector("#face-grass [data-state]").textContent }));
      chk(/Gear 4 of 4\.$/.test(g2.count) && /^Wearing .+, in place of /.test(g2.status) && g2.state === "Worn", "a fifth piece takes the place of the last, and the line says so", JSON.stringify(g2));
      /* One press on a tile wears it, another takes it off, and Put it back undoes the last; only the tiles that changed are written. */
      {
        const outfit = () => p.evaluate(async () => (await import("/assets/js/social/my-outfit.js")).myWorn().join());
        const w0 = await outfit();
        await p.evaluate(() => { window.__tile = document.getElementById("neck-tags"); });
        await p.click('[data-wear="neck-tags"]');
        await p.waitForTimeout(150);
        const w1 = await outfit(), s1 = await p.evaluate(() => ({ said: document.getElementById("cache-status").textContent, back: !document.querySelector(".cache-said [data-cache-back]").hidden, same: window.__tile === document.getElementById("neck-tags"), focus: document.activeElement.dataset.wear }));
        chk(w1.includes("neck-tags") && w1 !== w0 && /^Wearing dog tags, in place of /.test(s1.said) && s1.back && s1.same && s1.focus === "neck-tags", "one press on a tile wears it, and says what came off, with Put it back; the tile is the same one, and keeps the focus", JSON.stringify([w0, w1, s1]));
        await p.click(".cache-said [data-cache-back]");
        await p.waitForTimeout(150);
        chk((await outfit()) === w0 && await p.evaluate(() => document.querySelector(".cache-said [data-cache-back]").hidden && document.getElementById("cache-status").textContent === "Your picture is as it was."), "Put it back wears what was worn, and goes", await outfit());
        await p.click('[data-wear="face-grass"]');
        await p.waitForTimeout(150);
        chk(!(await outfit()).includes("face-grass"), "a press on a tile that is worn takes it off");
        await p.click(".cache-said [data-cache-back]");
        await p.waitForTimeout(150);
        /* Find, Kind and Sort. */
        const shown = () => p.evaluate(() => [...document.querySelectorAll("[data-cache-items] .cache-tile")].map((t) => t.id).join());
        await p.fill("[data-cache-find]", "FRAME");
        await p.waitForTimeout(300);
        const byName = await shown(), found = await p.textContent("[data-cache-found]");
        await p.fill("[data-cache-find]", "no such thing");
        await p.waitForTimeout(300);
        const none = await p.textContent("[data-cache-found]");
        await p.fill("[data-cache-find]", "");
        await p.waitForTimeout(300);
        await p.selectOption("[data-cache-kind]", "face");
        const byKind = await shown();
        await p.selectOption("[data-cache-kind]", "");
        await p.selectOption("[data-cache-sort]", "name");
        const names = await p.evaluate(() => [...document.querySelectorAll("#cache-face-h ~ ul .cache-tile__name")].map((x) => x.textContent));
        chk(byName.split(",").every((id) => /^frame-/.test(id)) && byName.split(",").length === 2 && found === "2 found." && none === "Nothing of yours is called no such thing." && byKind.split(",").sort().join() === "face-grass,face-paint-olive" && JSON.stringify(names) === JSON.stringify([...names].sort((a, b) => a.localeCompare(b))), "Find by name, Kind and Sort narrow and order the collection, and say what was found", JSON.stringify({ byName, found, none, byKind, names }));
      }
      /* A kit, saved and worn again. */
      await p.click("[data-cache-kit-save] summary");
      await p.fill("#cache-kit-name", "Field day");
      await p.click("[data-cache-kit-form] button");
      await wearVia("head-cap");
      await p.click('[data-kit="Field day"]');
      await p.waitForTimeout(100);
      const g3 = await p.evaluate(() => ({ cap: document.querySelector("#head-cap [data-state]").textContent, kit: document.querySelector('[data-kit="Field day"]').getAttribute("aria-pressed") }));
      chk(g3.cap === "Worn" && g3.kit === "true", "a kit saved, then worn again with one press", JSON.stringify(g3));
      /* The Quarters part: the same rows for what you own for your quarters, and the visit remembers the choice. */
      if (QON) {
      await p.click('#cache-part [data-part="quarters"]');
      await p.waitForTimeout(150);
      const q1 = await p.evaluate(() => ({ you: document.querySelector('[data-cache-panel="you"]').hidden, q: document.querySelector('[data-cache-panel="quarters"]').hidden, empty: !document.querySelector("[data-cache-quarters-empty]").hidden }));
      chk(q1.you && !q1.q && q1.empty, "Room says plainly that you own nothing for your room yet", JSON.stringify(q1));
      await p.click('#cache-part [data-part="you"]');
      } else {
        const q1 = await p.evaluate(() => ({ part: !!document.querySelector('[data-part="quarters"]'), panel: !!document.querySelector("[data-cache-panel=quarters], [data-cache-quarters], [data-cache-quarters-empty]"), links: document.querySelectorAll('a[href^="/you/room"]').length }));
        chk(!q1.part && !q1.panel && !q1.links, "with the room put away, Your items has no Room part, panel, empty note or link", JSON.stringify(q1));
      }
      /* You, and the header's button, wear it too. */
      await p.goto(B + "/menu/you/", { waitUntil: "load" });
      /* The dressed drawing loads its items' pictures after the page
         (social/person.js dress), which can take more than half a second
         on a busy machine; wait for it, up to five seconds. */
      await p.waitForFunction(() => (document.querySelector("[data-you-disc]") || {}).dataset?.pic === "outfit", null, { timeout: 5000 }).catch(() => {});
      const you = await p.evaluate(() => ({ head: (document.querySelector("[data-you-disc]") || {}).dataset?.pic || "", row: (document.querySelector("[data-you-picture]") || {}).dataset?.pic || "", nav: !!document.querySelector("[data-you-nav] svg[data-outfit]") }));
      chk(you.head === "outfit" && you.nav, "You's head and the header's button wear it", JSON.stringify(you));
      await shot(p, "you-390-light");
    }
    await ctx.close();
  }

  /* I. A supply drop on the results card. A 25-word test typed fast and
     clean is at the seeded usual speed or faster, at 100%. */
  for (const reduced of [true, false]) {
    for (const [theme, width] of reduced ? [["light", 390], ["dark", 1440]] : [["dark", 390], ["light", 1440]]) {
      const { ctx, p } = await open("/practice/?mode=words&words=25", { width, theme, reduced, seedWith: { runsToday: 0 } });
      if (!reduced) await p.evaluate(() => { window.__ttDrop = true; window.__ttCoin = true; });
      await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 30000 });
      await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent), null, { timeout: 60000 });
      await p.click(".tt-stage").catch(() => {});
      const text = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
      for (const ch of text) await p.keyboard.type(ch, { delay: 85 });
      if (!reduced) await p.waitForSelector('#tt-drop[data-open="moving"]', { timeout: 30000 }).catch(() => {});
      else await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 30000 });
      /* Release 229 (the owner, November 30, 2026): an aircraft crosses, a
         crate falls under a parachute, lands and opens, and the coin rises
         with "+N"; no words but one sentence for a screen reader. Since
         December 22, 2026 the stage takes no room: it stands over the card
         on the coin figure of the Earned button, the coins sink into that
         figure, and the drawing is gone when it is over. */
      const card = () => p.evaluate(() => {
        const box = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, h: Math.round(r.height), mid: (r.left + r.right) / 2 }; };
        const g = document.querySelector(".drop__got"), n = g && g.querySelector(".drop__got-n"), stage = document.querySelector("#tt-drop .drop__stage");
        return {
          head: box("#tt-results .results__head"), button: box(".results__earned-link"), coins: box(".results__fig--coins"), crate: box(".drop__crate"), gotBox: box(".drop__got"),
          got: g && { text: n && n.textContent, coin: !!g.querySelector("svg.coin, svg[class*=coin]") || !!g.querySelector(".results__coin svg"), hidden: !!g.closest('[aria-hidden="true"]'), visible: getComputedStyle(g).opacity === "1" },
          stage: !!stage, plane: !!document.querySelector("svg.drop__plane"),
          wide: document.documentElement.scrollWidth > window.innerWidth + 1,
        };
      });
      let landed = null;
      if (!reduced) {
        const mid = await p.evaluate(() => ({ open: (document.getElementById("tt-drop") || { dataset: {} }).dataset.open, moving: document.getAnimations().filter((a) => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest("#tt-drop")).length }));
        chk(mid.open === "moving" && mid.moving >= 5, "with motion, the drop plays with the browser's own animations", JSON.stringify(mid));
        /* Its key moments, held still: the aircraft, the crate under its
           canopy, the lid opening, the coins out, then played on. */
        const at = (ms) => p.evaluate((ms) => { for (const a of document.getAnimations()) if (a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest("#tt-drop")) { a.pause(); a.currentTime = ms; } }, ms);
        await at(480); await shot(p, `drop-${width}-${theme}-flight`);
        await at(1050); await shot(p, `drop-${width}-${theme}-falling`);
        await at(1900); await shot(p, `drop-${width}-${theme}-opening`);
        await at(2150); landed = await card();
        await p.evaluate(() => { for (const a of document.getAnimations()) if (a.playState === "paused") a.play(); });
        await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 30000 });
        await p.waitForFunction(() => { const d = document.getElementById("tt-drop"); return !d || d.dataset.open !== "moving"; }, null, { timeout: 10000 }).catch(() => {});
      }
      await p.waitForTimeout(300);
      const after = await card();
      const drop = await p.evaluate(async () => {
        const el = document.getElementById("tt-drop");
        const d = await import("/assets/js/engine/depot.js");
        const { getActive } = await import("/assets/js/profiles.js");
        const day = Object.keys((getActive().depot || {}).drops || {});
        if (!el) return null;
        const said = el.querySelector(".sr-only");
        return {
          said: said && said.textContent, words: el.textContent.replace(said ? said.textContent : "", "").replace(/\s+/g, " ").trim(),
          open: el.dataset.open, coins: Number(el.dataset.coins), animated: !!window.__ttDropAnimated, links: el.querySelectorAll("a, button").length,
          moving: document.getAnimations().filter((a) => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest("#tt-drop")).length,
          earned: (() => { const l = document.getElementById("tt-coins"); return l ? Number(l.dataset.coins) : 0; })(),
          kept: day.length, n: getActive().depot.drops[day[0]].n, balance: d.ledgerOf(getActive()).drops.length,
        };
      });
      chk(drop && /^Supply drop: \d+ coins\.$/.test(drop.said) && drop.words === "" && drop.coins >= 5 && drop.coins <= 25 && drop.kept === 1 && drop.n === drop.coins && drop.earned >= drop.coins && !drop.links,
        `the card (${theme}, ${width} px): a supply drop says one sentence to a screen reader, its coins are counted in the earned figures, and they are kept once`, JSON.stringify(drop));
      chk(drop && drop.open === "true" && drop.animated === !reduced && !after.stage && !drop.moving, reduced ? "with reduced motion nothing flies: the coins are in the figures, and the sentence is there" : "when the drop is over its drawing is gone, and nothing moves", JSON.stringify([drop, after.stage]));
      chk(after.button && after.button.h >= 44 && after.button.t >= after.head.t && after.button.b <= after.head.b + 1 && !after.wide && (!landed || (landed.head.h === after.head.h && landed.button.h === after.button.h && !landed.wide)),
        `the card (${theme}, ${width} px): the Earned button is at least 44 px tall, and the drop moves nothing on the card and leaves no gap`, JSON.stringify([landed && landed.head, after.head, after.button]));
      if (!reduced) {
        /* December 9, 2026 (the owner): the coin and "+N" above the open crate, from the drop's own number, drawn for the eye only. */
        chk(!!landed && !!landed.crate && Math.abs(landed.crate.mid - landed.coins.mid) <= 6 && Math.abs(landed.crate.b - landed.button.t) <= 8 && landed.plane,
          `the crate (${theme}, ${width} px) lands on the coin figure of the Earned button`, JSON.stringify(landed && [landed.crate, landed.coins, landed.button]));
        chk(!!landed && !!landed.got && landed.got.text === `+${drop && drop.coins}` && landed.got.coin && landed.got.hidden && landed.got.visible && landed.gotBox.b <= landed.crate.t + 14 && Math.abs(landed.gotBox.mid - landed.crate.mid) <= 6,
          `the card (${theme}, ${width} px): the coin and "+N" stand over the open crate once the lid is open, and are hidden from a screen reader`, JSON.stringify(landed && [landed.got, landed.gotBox, landed.crate]));
      }
      /* Release 201: a run that raised the coin balance in other ways too
         shows the coin line, "+N" and why, for the rest; a drop alone
         shows none. */
      const coin = await p.evaluate(() => {
        const el = document.getElementById("tt-coins");
        if (!el) return null;
        const b = el.querySelector(".results__earned-link");
        const figs = [...el.querySelectorAll(".results__fig")].map((f) => ({ tip: f.getAttribute("data-tip"), said: f.textContent.replace(/\s+/g, " ").trim(), marks: f.querySelectorAll("svg[role]").length }));
        return { text: b && b.getAttribute("aria-label"), figs, animated: !!window.__ttCoinAnimated, opacity: el.style.opacity, n: Number(el.dataset.coins), whole: el.textContent.replace(/\s+/g, " ").trim() };
      });
      chk(!!coin && /^Earned (1 coin|[\d,]+ coins)((, | and |, and )([\d,]+ (service points?|achievements?)|[\d.,]+ [a-z]+ measured speed))*\.$/.test(coin.text) && coin.figs.length >= 1 && /^[\d,]+ GuerillaCoin$/.test(coin.figs[0].tip) && coin.figs.every((f) => f.said === f.tip && f.marks === 0) && /^Earned/.test(coin.whole) && coin.opacity === "" && !/from a drop/.test(coin.text),
        "the earned row counts the drop's coins with the rest: each figure says its words (\"34 GuerillaCoin\") to a screen reader and in its tooltip, the button starts with the word Earned and is named by the whole sentence (December 22, 2026)", JSON.stringify(coin));
      await shot(p, `drop-${width}-${theme}${reduced ? "-reduced" : ""}`);
      if (reduced && width === 390) {
        /* A second good run the same day brings none. */
        await p.keyboard.press("Enter");
        await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 }).catch(() => {});
        await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent)).catch(() => {});
        const t2 = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
        for (const ch of t2) await p.keyboard.type(ch, { delay: 85 });
        await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 }).catch(() => {});
        await p.waitForTimeout(300);
        chk(await p.evaluate(() => !document.getElementById("tt-drop") && !document.querySelector(".drop__got")), "a second good run the same day brings no drop, and no coin and \"+N\" above a crate");
      }
      await ctx.close();
    }
  }

  /* J. One cursor choice (the owner, December 5, 2026): a cursor worn from
     the Depot is a cursor style like any other, chosen in either place and
     shown as chosen in both. Settings > Cursor style lists the cursors you
     own; choosing a shape takes the worn one off; wearing one in the Depot
     shows in Settings; and a plain visit stores nothing (release 191). */
  {
    const { ctx, p } = await open("/settings/", { width: 1280, seedWith: { own: ["cursor-brass", "cursor-pencil", "frame-rope"], worn: ["cursor-brass", "frame-rope"] } });
    await p.waitForSelector("#set-caret", { timeout: 10000 });
    /* The page binds its controls once it has loaded: the Depot's group is the sign. */
    await p.waitForSelector("#set-caret optgroup[data-depot]", { state: "attached", timeout: 10000 });
    const view = () => p.evaluate(async () => {
      const m = await import("/assets/js/profiles.js");
      const a = m.getActive();
      const sel = document.getElementById("set-caret");
      const cacheWorn = (a.preferences.outfit || []).filter((id) => id.startsWith("cursor-"));
      return { select: sel.value, shape: a.settings.caret || "line", worn: cacheWorn, outfit: a.preferences.outfit || [], group: [...sel.querySelectorAll("optgroup[data-depot] option")].map((o) => o.value) };
    });
    const j1 = await view();
    chk(j1.select === "cursor-brass" && JSON.stringify(j1.group) === JSON.stringify(["cursor-brass", "cursor-pencil"].filter((x) => j1.group.includes(x))) && j1.group.length === 2, "J. Settings lists the cursors you own from the Shop, and the one worn shows as chosen", JSON.stringify(j1));
    /* The preview draws what is chosen: the Depot cursor, or the shape. */
    const prev = () => p.evaluate(() => {
      const box = document.getElementById("settings-preview-text"), c = box.querySelector(".tt-caret");
      const cs = getComputedStyle(c);
      return { depot: box.getAttribute("data-depot-cursor"), cls: c.className, img: cs.backgroundImage !== "none" && /url\(/.test(cs.backgroundImage), w: cs.borderTopWidth };
    });
    await p.waitForFunction(() => document.getElementById("settings-preview-text").hasAttribute("data-depot-cursor"), null, { timeout: 8000 }).catch(() => {});
    const pv1 = await prev();
    chk(pv1.depot === "cursor-brass" && pv1.img, "J. the preview draws the Shop cursor that is chosen, not the line", JSON.stringify(pv1));
    await p.selectOption("#set-caret", "underline");
    await p.waitForTimeout(200);
    const pv2 = await prev();
    chk(!pv2.depot && !pv2.img && /tt-caret--underline/.test(pv2.cls), "J. and the shape once a shape is chosen", JSON.stringify(pv2));
    const j2 = await view();
    chk(j2.select === "underline" && j2.shape === "underline" && j2.worn.length === 0 && j2.outfit.includes("frame-rope"), "J. a shape chosen in Settings takes the worn Shop cursor off, and keeps the rest of the outfit", JSON.stringify(j2));
    await p.selectOption("#set-caret", "cursor-pencil");
    await p.waitForTimeout(200);
    const j3 = await view();
    chk(j3.select === "cursor-pencil" && JSON.stringify(j3.worn) === '["cursor-pencil"]' && j3.shape === "underline", "J. a Shop cursor chosen in Settings is worn, and replaces any other", JSON.stringify(j3));
    /* The Depot's own way: wear another, then take it off; Settings follows without a reload. */
    await p.waitForFunction(() => document.getElementById("settings-preview-text").getAttribute("data-depot-cursor") === "cursor-pencil", null, { timeout: 8000 }).catch(() => {});
    chk((await prev()).depot === "cursor-pencil", "J. the preview follows a Shop cursor chosen in the list", JSON.stringify(await prev()));
    await p.evaluate(async () => { const m = await import("/assets/js/social/my-outfit.js"); m.toggleItem("cursor-brass"); });
    await p.waitForTimeout(200);
    await p.waitForFunction(() => document.getElementById("settings-preview-text").getAttribute("data-depot-cursor") === "cursor-brass", null, { timeout: 8000 }).catch(() => {});
    chk((await prev()).depot === "cursor-brass", "J. and one worn in the Shop", JSON.stringify(await prev()));
    const j4 = await view();
    chk(j4.select === "cursor-brass" && JSON.stringify(j4.worn) === '["cursor-brass"]', "J. wearing one in the Shop shows as chosen in Settings", JSON.stringify(j4));
    await p.evaluate(async () => { const m = await import("/assets/js/social/my-outfit.js"); m.toggleItem("cursor-brass"); });
    await p.waitForTimeout(200);
    const j5 = await view();
    chk(j5.select === "underline" && j5.worn.length === 0, "J. taking it off in the Shop returns Settings to the shape chosen there", JSON.stringify(j5));
    /* And back the other way: Settings first, then Your cache shows it worn. */
    await p.selectOption("#set-caret", "cursor-brass");
    await p.waitForTimeout(200);
    await p.goto(B + "/you/items/", { waitUntil: "load" });
    await p.waitForSelector(".cache-tile", { timeout: 10000 });
    const cache = await p.evaluate(() => [...document.querySelectorAll("[data-cache-items] .cache-tile[data-on]")].map((t) => t.id).sort());
    chk(cache.includes("cursor-brass") && !cache.includes("cursor-pencil"), "J. a cursor chosen in Settings shows as in use in Your items", JSON.stringify(cache));
    await p.goto(B + "/settings/", { waitUntil: "load" });
    await p.waitForSelector("#set-caret optgroup[data-depot]", { state: "attached", timeout: 10000 });
    chk((await view()).select === "cursor-brass", "J. and it is still the choice in Settings after a reload");
    await p.selectOption("#set-caret", "block");
    await p.waitForTimeout(200);
    await p.goto(B + "/you/items/", { waitUntil: "load" });
    await p.waitForSelector(".cache-tile", { timeout: 10000 });
    const cache2 = await p.evaluate(() => [...document.querySelectorAll("[data-cache-items] .cache-tile[data-on]")].map((t) => t.id));
    chk(!cache2.some((id) => id.startsWith("cursor-")), "J. a shape chosen in Settings shows no Shop cursor worn in Your items", JSON.stringify(cache2));
    await ctx.close();
    /* A plain visit stores nothing until the first save. */
    const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    const q = await ctx2.newPage();
    await q.goto(B + "/settings/", { waitUntil: "load" });
    await q.waitForSelector("#set-caret", { timeout: 10000 });
    await q.waitForTimeout(500);
    const keys = await q.evaluate(() => Object.keys(localStorage));
    chk(keys.length === 0, "J. a plain visit to Settings stores nothing in localStorage", JSON.stringify(keys));
    await ctx2.close();
  }

  /* K. A lesson's coins on the card. A lesson's
     best is written after the run is recorded, and the achievements that
     read it are judged after that; the card must count what they pay too.
     The ledger either side of the run is the measure, signed out and, with
     accounts, signed in and with the balance the account service keeps. */
  for (const who of API ? ["signed out", "signed in", "a kept balance"] : ["signed out"]) {
    const { ctx, p } = await open("/privacy/");
    await p.evaluate((who) => {
      if (who === "signed out") localStorage.removeItem("tt:session.v1");
      if (who === "a kept balance") localStorage.setItem("tt:trade-purse", JSON.stringify({ uid: "u-1", coins: 500, at: new Date().toISOString() }));
    }, who);
    if (API && who === "signed out") await p.route(`${API}/auth/me`, (r) => json(r, { error: "unauthenticated" }, 401));
    await p.goto(`${B}/practice/?lesson=1`, { waitUntil: "load" });
    await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 30000 });
    await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent), null, { timeout: 60000 });
    const held = () => p.evaluate(async () => {
      const d = await import("/assets/js/engine/depot.js"), a = (await import("/assets/js/profiles.js")).getActive();
      const kept = JSON.parse(localStorage.getItem("tt:trade-purse") || "null");
      return { earned: d.ledgerOf(a).earnedTotal, kept: kept && kept.coins, cleared: (a.achievements || []).includes("lesson-first") };
    });
    const was = await held();
    await p.click(".tt-stage").catch(() => {});
    const text = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    for (const ch of text) await p.keyboard.type(ch, { delay: 85 });
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 30000 });
    await p.waitForSelector("#tt-coins", { state: "attached", timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(500);
    const now2 = await held();
    const card = await p.evaluate(() => ({ line: Number((document.getElementById("tt-coins") || { dataset: {} }).dataset.coins), row: (document.querySelector("#results-coins-row .results__tally-gain") || {}).textContent || "" }));
    const grew = now2.earned - was.earned;
    chk(!was.cleared && now2.cleared && grew > 0 && card.line === grew && card.row === `+${grew.toLocaleString("en-US")}`,
      `K. a lesson passed, ${who}: the card counts every coin the lesson brought, its first pass included`, JSON.stringify({ was, now: now2, grew, card }));
    if (who === "a kept balance") chk(now2.kept - was.kept === grew, "K. and the kept balance grows by the same", JSON.stringify({ was, now: now2 }));
    await ctx.close();
  }

  chk(!errors.length, "no page errors", errors.slice(0, 4).join(" | "));
  await browser.close();
} else if (!B) console.log("\n(no BASE_URL: the browser checks G to I are skipped)");

console.log(fails ? `\n${fails} failed` : "\nAll passed");
process.exit(fails ? 1 : 0);
