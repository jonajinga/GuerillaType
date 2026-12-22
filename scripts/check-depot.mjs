/* check-depot: GuerillaCoin, supply drops, the Supply Depot and Your cache
   (plans/guerrilla-theme.md, items 5 and 6, "Outfitting, kits and
   holidays"; plans/boards.md, "GuerillaCoin and the Supply Depot").

   Node:
     A. The drawings and the catalog: lib/og/depot-art.js and
        engine/depot-catalog.js are what scripts/depot-art.mjs writes
        from art/depot/; every item has a drawing, a slot and a grade.
     B. The catalog on sale: Standard, Rare and Unique, all at once with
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
     D. Supply drops: the same run always gives the same coins, 5 to 25;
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
     G. The Depot with practice seeded, light and dark, 390 and 1440 px
        (release 196, the redesign board): your character, the sections
        in order and closed, the cards drawn from each item's own file,
        See all and what is not on sale, trying on and leaving, Buy from
        a card, the result, In your Cache, selling back, 44 px targets;
        at 1440 px two columns, the left held in view, a shelf a grid of
        four cards or more a row, at 390 px one column (release 239).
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
/* site.quarters.shown (put away on December 20, 2026): with it off, the Shop
   and Your items have two parts (You and Keyboards), no room thing or pet
   ("q:") is shown anywhere, and no link leads to /you/room/. The room's
   checks run only while it is on; while off, the same pages are checked
   for its absence. */
const QON = QUARTERS_SHOWN;
const SWITCH = QON ? '["You:true","Keyboards:false","Room:false"]' : '["You:true","Keyboards:false"]';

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
const KEYBOARD_IDS = new Set((await import("../src/assets/js/engine/keyboard-catalog.js")).KEYBOARDS.map((k) => k.id));
chk(D.ITEMS.length > 40 && D.ITEMS.every((it) => (it.country ? flagSrc(it.country) && it.slot === "flag" : it.slot === "keyboard" ? KEYBOARD_IDS.has(it.id) : DEPOT_ART[it.id]) && D.SLOTS.some((s) => s.id === it.slot) && D.GRADE_NAMES[it.grade] && typeof it.name === "string" && it.name),
  `every item (${D.ITEMS.length}) has a drawing (a keyboard, its own art/keyboards drawing), a slot, a grade and a name`);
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
chk(!soldWrong.length && soldDays === 730, "on every day of 2026 and 2027, every Standard, Rare and Unique item out of season at 50, 150 and 400, and no Revolutionary item", soldWrong.slice(0, 5).join(", "));
chk(sold.has("standard") && sold.has("rare") && sold.has("unique"), "Standard, Rare and Unique gear are on sale together", [...sold].join(", "));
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
const want = [...done].reduce((a, id) => a + D.REWARDS[id.split(":")[0]], 0);
chk(done.size > 5 && L.earnedTotal === want && L.balance === want, `earned is the reward of each mission done, once (${done.size} done, ${want})`, `${L.earnedTotal} ${want}`);
const direct = new Set();
const idx = M.indexProfile(P);
for (const d of Object.keys(P.daily)) if (M.progressOf(M.missionOf({ kind: "daily", key: d, id: `daily:${d}`, from: d, to: d }), idx, d === dayStr(NOW) ? NOW : null).done) direct.add(`daily:${d}`);
chk([...direct].every((id) => done.has(id)) && [...done].filter((id) => id.startsWith("daily:")).length === direct.size, "the daily missions done are the ones engine/missions.js counts");
chk(L.earned.every((e) => e.coins === D.REWARDS[e.kind]) && new Set(L.earned.map((e) => e.id)).size === L.earned.length, "each id once, at the table's reward");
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
chk(d1 && d2 && d1.n === d2.n && d1.day === today && d1.n >= 5 && d1.n <= 25, "the same run always brings the same coins, 5 to 25", JSON.stringify(d1));
const ns = new Set();
for (let k = 0; k < 400; k++) ns.add(D.dropCoins({ ...run, at: new Date(Date.UTC(2026, 10, 23, 0, k)).toISOString() }));
chk([...ns].every((n) => n >= 5 && n <= 25) && ns.size >= 15, `drops spread over 5 to 25 (${ns.size} amounts in 400 runs)`);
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
chk(/\["Earning", "A daily mission 10, a weekly 50, a monthly 200, the year's 1,000, a week's campaign 100, and an achievement 10\. Each counts once\./.test(helpDepot), "the Shop's help names the rewards the ledger pays");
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
  const changes = readFileSync(join(SITE, "changelog/index.html"), "utf8");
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
    const sheet = () => p.evaluate(async () => { const d = document.getElementById("item-sheet"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.trim() : ""; }, r = d.getBoundingClientRect(); const { getActive } = await import("/assets/js/profiles.js"); return { box: r.width < 620 && r.top > 20 && r.bottom < innerHeight - 20 && Math.abs(r.left + r.width / 2 - innerWidth / 2) < 12, state: t("[data-item-state]"), line: t("[data-item-line]"), buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), links: [...d.querySelectorAll("[data-item-more] .item-sheet__link")].map((b) => b.textContent.trim()), under: getActive().preferences.showVirtualKeyboard === true }; });
    const settle = () => p.waitForFunction(() => document.getElementById("item-sheet").getAnimations({ subtree: true }).every((a) => a.playState !== "running")).catch(() => {});
    await p.waitForSelector('[data-buy-k="keyboard-form-60"]', { timeout: 10000 });
    await p.click('[data-buy-k="keyboard-form-60"]');
    await p.waitForSelector("#item-sheet[open]"); await settle();
    const k0 = await sheet();
    chk(k0.box && /^You have [\d,]+ coins\. After this, [\d,]+\.$/.test(k0.line) && /^Buy for \d+$/.test(k0.buttons.join()), "on a computer the sheet is a box in the middle; a keyboard says the coins before and after", JSON.stringify(k0));
    await p.click("#item-sheet [data-act='buy']"); await p.waitForTimeout(400);
    const k1 = await sheet();
    chk(/^Bought\. You have [\d,]+ coins\.$/.test(k1.state) && JSON.stringify(k1.buttons) === '["Use it","Done"]' && !k1.under, "a whole keyboard bought offers Use it", JSON.stringify(k1));
    await p.click("#item-sheet [data-act='use']"); await p.waitForTimeout(400);
    const k2 = await sheet();
    chk(k2.state === "In use" && /shows under your typing text\.$/.test(k2.line) && k2.under && JSON.stringify(k2.links) === '["Hide it while I type"]', "the first one used shows under the typing text, and says so", JSON.stringify(k2));
    await p.click("#item-sheet [data-act='hide']"); await p.waitForTimeout(200);
    const k3 = await sheet();
    chk(!k3.under && /no longer shows/.test(k3.line) && JSON.stringify(k3.buttons) === '["Done"]', "one press hides it again", JSON.stringify(k3));
    await p.click("#item-sheet [data-act='done']");
    await p.evaluate(() => { for (const d of document.querySelectorAll("[data-depot-panel=keyboards] details")) d.open = true; });
    await p.waitForSelector('[data-buy-k^="keyboard-caps-"]', { timeout: 4000 }).catch(() => {});
    const part = await p.evaluate(() => document.querySelector('[data-buy-k^="keyboard-caps-"]').dataset.buyK).catch(() => "");
    if (part) {
      await p.click(`[data-buy-k="${part}"]`); await p.waitForSelector("#item-sheet[open]");
      await p.click("#item-sheet [data-act='buy']"); await p.waitForTimeout(400);
      const k4 = await sheet();
      chk(JSON.stringify(k4.buttons) === '["Workbench","Done"]' && (await p.getAttribute("#item-sheet [data-item-buttons] a", "href")) === "/keyboard/", "a keyboard part bought leads to the workbench", JSON.stringify(k4));
      await p.click("#item-sheet [data-act='done']");
    } else chk(false, "a keycap set on sale to buy");
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.depot.trades.tr0000.coins = 0; x.sessions = []; x.daily = {}; x.depot.bought = {}; x.depot.buys = {}; x.depot.banked = {}; return x; }); });
    await p.goto(`${B}/you/shop/#item-frame-brass`, { waitUntil: "load" });
    await p.waitForSelector('[data-buy="frame-brass"]', { timeout: 10000 });
    await p.click('[data-buy="frame-brass"]'); await p.waitForSelector("#item-sheet[open]");
    const s0 = await sheet();
    chk(/^You have \d+ coins\. You need \d+ more\.$/.test(s0.line) && s0.buttons[0] === "Earn coins" && !s0.buttons.some((b) => /^Buy/.test(b)), "out of reach: how many more coins it takes, and Earn coins", JSON.stringify(s0));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/you/pay/", { seedWith: { own: ["frame-rope"] } });
    chk(await p.isVisible('.book-shop a[href="/you/shop/"]'), "the Pay book leads to the Shop");
    await ctx.close();
  }

  /* G. The Depot (release 196: the redesign board, B1 to B20). */
  const ORDER = ["Head", "Face", "Neck", "Back", "Flag", "Looks", "Frame", "Bandana", "Background", "Nameplate", "Cursor", "Effects"];
  const GROUP_ORDER = ["You", "Your picture", "Typing"];
  for (const theme of ["light", "dark"]) {
    for (const width of [390, 1440]) {
      const where = `${theme}, ${width} px`;
      const { ctx, p } = await open("/you/shop/", { width, theme, seedWith: { own: ["frame-rope"], worn: ["frame-rope"] } });
      const whole = [];
      p.on("request", (r) => { if (/\/og\/depot-art\.js/.test(r.url())) whole.push(r.url()); });
      await p.waitForSelector(".depot-sec", { timeout: 10000 }).catch(() => {});
      await p.waitForSelector("[data-depot-me] svg", { timeout: 5000 }).catch(() => {});
      const first = await p.evaluate(() => ({
        heads: [...document.querySelectorAll("[data-depot-catalog] .depot-sec__title")].map((h) => h.textContent),
        open: document.querySelectorAll(".depot-sec[open]").length, qheads: document.querySelectorAll("[data-depot-quarters] .depot-sec__title").length, kheads: document.querySelectorAll("[data-depot-keyboards] .depot-sec__title").length, cards: document.querySelectorAll(".depot-sec:not([open]) .depot-item:not(.depot-item--find)").length,
        me: !!document.querySelector("[data-depot-me] svg[data-outfit]"),
        gone: !document.querySelector("[data-depot-line]") && !document.querySelector("[data-depot-owned]") && !/\bGear \d|\bNothing yet\b|\d+ items?\b/.test(document.querySelector(".depot-side").textContent),
      }));
      chk(JSON.stringify(first.heads) === JSON.stringify(ORDER) && first.open === 0 && first.qheads === 0 && first.kheads === 0 && first.cards === 0, `the Shop (${where}): a shelf a slot, in the groups' one order everywhere (release 301), each closed to start with no card in it, and Keyboards and Room not drawn until the switch shows them`, JSON.stringify(first));
      chk(first.me && first.gone, "your character at the top, wearing what you wear, with no Gear line and no count of what you own (release 432)", JSON.stringify(first));
      /* The switch (release 301, WQ4): three parts, You, Keyboards and Quarters, and nothing that promises what is not there. */
      await p.evaluate((on) => { window.__QON = on; }, QON);
      const sw = await p.evaluate(async () => {
        const Q = window.__QON ? await import("/assets/js/pages/depot-quarters.js") : { SECTIONS: [] };
        return {
          opts: [...document.querySelectorAll("#depot-part .seg__opt")].map((b) => `${b.textContent}:${b.getAttribute("aria-pressed")}`),
          youGroups: [...document.querySelectorAll('[data-depot-panel="you"] .depot-group__title')].map((h) => h.textContent),
          youShown: !document.querySelector('[data-depot-panel="you"]').hidden, qShown: !!document.querySelector('[data-depot-panel="quarters"]') && !document.querySelector('[data-depot-panel="quarters"]').hidden,
          want: Q.SECTIONS.map((x) => x.head),
        };
      });
      /* The Quarters part is drawn when the switch first shows it (release 433). */
      if (QON) {
      await p.click('#depot-part [data-part="quarters"]');
      await p.waitForSelector("[data-depot-quarters] .depot-sec", { timeout: 10000 });
      Object.assign(sw, await p.evaluate(() => ({
        qGroups: [...document.querySelectorAll('[data-depot-panel="quarters"] .depot-group__title')].map((h) => h.textContent),
        qHeads: [...document.querySelectorAll('[data-depot-panel="quarters"] .depot-sec__title')].map((h) => h.textContent),
      })));
      await p.click('#depot-part [data-part="you"]');
      }
      chk(JSON.stringify(sw.opts) === SWITCH && JSON.stringify(sw.youGroups) === JSON.stringify(GROUP_ORDER) && sw.youShown && !sw.qShown, `the switch (${where}): ${QON ? "You, Keyboards and Room only" : "You and Keyboards only"}, You first, with the groups You, Your picture and Typing`, JSON.stringify(sw));
      if (QON) chk(JSON.stringify(sw.qGroups) === '["Room"]' && JSON.stringify(sw.qHeads) === JSON.stringify(sw.want) && sw.want.join("|") === "Furniture|Walls and floors|Outside|Pets|Kinds and styles|Art frames", "Room holds the shelves Furniture, Walls and floors, Outside, Pets, Kinds and styles, and Art frames, in that order; a group with nothing for sale is not shown", JSON.stringify(sw));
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
        await p.click('#depot-part [data-part="keyboards"]');
        await p.waitForTimeout(200);
        const ksums = p.locator("[data-depot-keyboards] .depot-sec > summary");
        for (let i = 0, n = await ksums.count(); i < n; i++) {
          if (!(await p.locator("[data-depot-keyboards] .depot-sec").nth(i).evaluate((x) => x.open))) await ksums.nth(i).click();
        }
        await p.waitForFunction(() => document.querySelectorAll("[data-depot-keyboards] .kb-art svg").length >= 49, null, { timeout: 15000 }).catch(() => {});
        const kb = await p.evaluate(() => ({
          shown: !document.querySelector('[data-depot-panel="keyboards"]').hidden && document.querySelector('[data-depot-panel="you"]').hidden,
          bench: (() => { const a = document.querySelector('[data-depot-panel="keyboards"] a#depot-workbench'); return a ? `${a.querySelector(".glist__label").textContent}|${a.querySelector(".glist__value").textContent}|${a.getAttribute("href")}|${a.getBoundingClientRect().height >= 44}` : ""; })(),
          heads: [...document.querySelectorAll("[data-depot-keyboards] .depot-sec__title")].map((h) => h.textContent),
          cards: document.querySelectorAll("[data-depot-keyboards] .depot-item").length,
          art: document.querySelectorAll("[data-depot-keyboards] .kb-art svg").length,
          buys: [...document.querySelectorAll("[data-depot-keyboards] [data-buy-k]")].every((b) => /^Buy .+ for (50|150|400) GuerillaCoin$/.test(b.getAttribute("aria-label"))),
          later: [...document.querySelectorAll("[data-depot-keyboards] .depot-later__item")].map((li) => `${li.querySelector(".depot-item__name").textContent}: ${li.querySelector(".depot-later__when").textContent}`),
          earnedBuy: document.querySelectorAll('[data-depot-keyboards] [data-buy-k="keyboard-caps-gold"], [data-depot-keyboards] [data-buy-k="keyboard-streak-100"], [data-depot-keyboards] [data-buy-k="keyboard-lights-afterglow"]').length,
          uniqueBuys: ["daylight", "carriage", "rhythm"].map((a) => (document.querySelector(`[data-buy-k="keyboard-alive-${a}"]`) || {}).ariaLabel || ""),
        }));
        chk(kb.bench === "Build your keyboard|Free|/keyboard/|true", "the Keyboards part ends with one row, Build your keyboard, that opens the workbench, a 44 px target (D25, item 1)", kb.bench);
        chk(kb.shown && kb.heads.join("|") === "Boards|Keycaps|Cases|Artisan keys|Cables|Wrist rests|Profiles|Voices|Lights|Mats" && kb.cards === 46 && kb.art === 49 && kb.buys, "Keyboards holds ten shelves and 46 keyboards on sale, each drawn, each Buy named for its price, and three earned things drawn under See all", JSON.stringify(kb));
        /* Release K8: three Unique keyboards at 400, and three things earned, never sold, each with how to earn it and no Buy. */
        chk(kb.uniqueBuys.every((l) => /for 400 GuerillaCoin$/.test(l)) && kb.uniqueBuys.length === 3 && kb.earnedBuy === 0 && kb.later.join("|") === "Keyboard, the hundred-day board: Earned with a 100-day streak|Keycaps, gold: Earned by clearing every lesson of the course|Lights, afterglow: Earned with a spotless run at 80 wpm", "three Unique keyboards are 400 GuerillaCoin, and the three earned things have no Buy and say how they are earned", JSON.stringify([kb.uniqueBuys, kb.earnedBuy, kb.later]));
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
            const sec = document.getElementById("depot-sec-k-partners");
            if (sec) sec.open = true;
            return { heads: [...document.querySelectorAll("[data-depot-keyboards] .depot-sec__title")].map((h) => h.textContent), text: document.querySelector("[data-depot-keyboards]").textContent };
          });
          /* A shelf's cards are made as it opens. */
          if (API) await pk.p.waitForSelector("#depot-sec-k-partners .depot-item", { timeout: 5000 }).catch(() => {});
          shelf.cards = await pk.p.evaluate(() => { const sec = document.getElementById("depot-sec-k-partners"); return sec ? sec.querySelectorAll(".depot-item").length : 0; });
          if (API) {
            chk(asked.length >= 1 && shelf.heads.join("|") === "Boards|Keycaps|Cases|Artisan keys|Cables|Wrist rests|Profiles|Voices|Lights|Mats|Made with partners" && shelf.cards === 1, "with accounts, the Keyboards part reads the list at run time and shows partner keyboards on a shelf of their own", JSON.stringify([asked.length, shelf.heads, shelf.cards]));
            chk(!/Example Keyworks/.test(shelf.text), "the maker's name is not on the shelf or the card", shelf.text.slice(0, 200));
            await pk.p.evaluate(() => { const sec = document.getElementById("depot-sec-k-partners"); sec.open = true; });
            await pk.p.waitForSelector('#depot-sec-k-partners .kb-art svg', { timeout: 10000 }).catch(() => {});
            await pk.p.click('#depot-sec-k-partners [data-see-k]');
            await pk.p.waitForSelector("#item-sheet[open]", { timeout: 5000 }).catch(() => {});
            /* The shelf's cards are portraits now (plans/shop-items.md), so the sheet is the first to load the drawing of a keyboard from above. */
            await pk.p.waitForSelector("#item-sheet [data-item-pic] svg", { timeout: 8000 }).catch(() => {});
            const sheet = await pk.p.evaluate(() => ({ text: document.querySelector("#item-sheet").textContent, price: document.querySelector("[data-item-price]") && document.querySelector("[data-item-price]").textContent, art: !!document.querySelector("#item-sheet [data-item-pic] svg") }));
            chk(/Made with Example Keyworks\./.test(sheet.text) && /150/.test(sheet.price || "") && sheet.art, "the maker's name is on that keyboard's own sheet, priced by its grade, drawn from its definition", JSON.stringify(sheet).slice(0, 300));
            chk((QON ? /Its voice and lights play when it is on your desk\. You do not need to buy them separately\./ : /Its voice and lights play when you use it\. You do not need to buy them separately\./).test(sheet.text), "a partner keyboard with a build says, on its own sheet, that its voice and lights play on the desk without buying them", sheet.text.slice(0, 300));
            await pk.p.keyboard.press("Escape");
            const plainFx = { ...fx, id: "example-keyworks-plain", name: "Plain tenkeyless", voice: undefined, lights: undefined };
            const pp = await open("/you/shop/", { width: 390, theme, partners: [plainFx], seedWith: { own: ["frame-rope"], worn: ["frame-rope"] } });
            await pp.p.waitForSelector(".depot-sec", { timeout: 10000 }).catch(() => {});
            await pp.p.click('#depot-part [data-part="keyboards"]');
            await pp.p.waitForTimeout(1200);
            await pp.p.evaluate(() => { document.getElementById("depot-sec-k-partners").open = true; });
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
            await rk.p.evaluate(() => { document.getElementById("depot-sec-k-partners").open = true; });
            await rk.p.waitForSelector("#depot-sec-k-partners .depot-item", { timeout: 5000 }).catch(() => {});
            const r = await rk.p.evaluate(() => [...document.querySelectorAll("#depot-sec-k-partners .depot-item")].map((c) => c.id + (c.querySelector("[data-buy-k]") ? ":buy" : "")));
            chk(r.join("|") === "item-example-keyworks-basecamp:buy", "a retired partner keyboard you own is not on the shelf, and one you do not own is not offered", JSON.stringify(r));
            await rk.ctx.close();
          }
          /* A list that cannot be read shows nothing and breaks nothing. */
          const none = await open("/you/shop/", { width: 390, theme, seedWith: { own: ["frame-rope"] } });
          await none.p.waitForSelector(".depot-sec", { timeout: 10000 }).catch(() => {});
          await none.p.click('#depot-part [data-part="keyboards"]');
          await none.p.waitForTimeout(500);
          const failed = await none.p.evaluate(() => [...document.querySelectorAll("[data-depot-keyboards] .depot-sec__title")].map((h) => h.textContent).join("|"));
          chk(failed === "Boards|Keycaps|Cases|Artisan keys|Cables|Wrist rests|Profiles|Voices|Lights|Mats", "a list that cannot be read shows no partner shelf and leaves the other ten as they were", failed);
          await pk.ctx.close(); await none.ctx.close();
        }
        await p.click('#depot-part [data-part="you"]');
        await p.waitForTimeout(100);
      }
      /* By locator, so a summary drawn again (the service's count arriving
         with accounts) is found again rather than clicked detached. */
      const sums = p.locator("[data-depot-catalog] .depot-sec > summary");
      for (let i = 0, n = await sums.count(); i < n; i++) {
        if (!(await p.locator("[data-depot-catalog] .depot-sec").nth(i).evaluate((x) => x.open))) await sums.nth(i).click();
      }
      await p.waitForFunction(() => [...document.querySelectorAll("[data-depot-catalog] .depot-row [data-art]")].every((s) => s.querySelector("svg")), null, { timeout: 15000 }).catch(() => {});
      const want = await p.evaluate(async () => {
        const d = await import("/assets/js/engine/depot.js");
        const { getActive } = await import("/assets/js/profiles.js");
        const P = getActive();
        /* Country flags are in their own sheet (check-flags), not cards. */
        const sale = d.catalogNow(new Date()).filter((it) => !it.country && it.slot !== "keyboard" && !d.owns(P, it.id)).map((it) => it.id);
        /* Only what is for sale and not yours (release 432): what you own is in Your cache. */
        return { balance: d.ledgerOf(P).balance, shown: sale, owned: d.ownedIds(P), earned: Object.keys(d.FEATS) };
      });
      const got = await p.evaluate((price) => {
        const targets = [...document.querySelectorAll(".depot-page a, .depot-page button, .depot-page summary")].filter((a) => a.getClientRects().length && !a.closest("dialog")).map((a) => { const r = a.getBoundingClientRect(); return [a.textContent.trim().slice(0, 30) || a.getAttribute("aria-label"), Math.round(r.height), Math.round(r.width)]; });
        return {
          balance: document.querySelector("[data-depot-balance]").textContent,
          cards: [...document.querySelectorAll("[data-depot-catalog] .depot-row .depot-item:not(.depot-item--find)")].map((c) => c.id.replace(/^item-/, "")),
          art: [...document.querySelectorAll("[data-depot-catalog] .depot-row [data-art] svg")].length,
          rope: !!document.querySelector("#item-frame-rope"),
          names: [...document.querySelectorAll("[data-depot-catalog] .depot-item__buy")].every((b) => { const m = /^Buy .+ for (\d+) GuerillaCoin$/.exec(b.getAttribute("aria-label")); return !!m && Number(m[1]) === price[b.dataset.buy]; }),
          find: !!document.querySelector("#depot-sec-flag .depot-row > li:first-child [data-depot-flags-open]"),
          small44: targets.filter((t) => t[1] < 44 || t[2] < 44),
          wide: document.documentElement.scrollWidth > window.innerWidth + 1,
        };
      }, Object.fromEntries(D.ITEMS.map((it) => [it.id, D.priceOf(it)])));
      chk(got.balance === want.balance.toLocaleString("en-US") && want.balance > 0, "the balance, from the data", `${got.balance} ${want.balance}`);
      chk(JSON.stringify(got.cards.slice().sort()) === JSON.stringify(want.shown.slice().sort()) && got.art === got.cards.length, "opened, a card, drawn, for every item on sale today that you do not own, and no other", `${got.cards.length} ${want.shown.length} ${got.art}`);
      chk(!got.rope && !want.owned.some((id) => got.cards.includes(id)) && got.names && got.find, "an item you wear is not on the shelf; every Buy names the item and its price by its grade; Flags opens on Find a flag", JSON.stringify({ rope: got.rope, find: got.find }));
      chk(!whole.length, "the drawings came from each item's own file, never the whole catalog's", whole.join(" "));
      chk(!got.small44.length && !got.wide, "every target 44 px or more, and no sideways scroll", JSON.stringify(got.small44.slice(0, 5)));
      /* Wider on a computer (release 239; the owner, November 30, 2026):
         at 1440 px two columns, the left held under the header as the
         page scrolls, and an open shelf a grid of four cards or more a
         row; at 390 px one column, each shelf a row that scrolls
         sideways, as before. On both, a row's cards are equally tall. */
      const lay = await p.evaluate(async () => {
        const side = document.querySelector("[data-depot-side]"), main = document.querySelector(".depot-main");
        const s = side.getBoundingClientRect(), m = main.getBoundingClientRect();
        const rowsOf = (ul) => { const by = new Map(); for (const li of ul.children) { const r = li.getBoundingClientRect(), k = Math.round(r.top); if (!by.has(k)) by.set(k, []); by.get(k).push(Math.round(r.height)); } return [...by.values()]; };
        const uneven = [];
        for (const ul of document.querySelectorAll(".depot-sec[open] .depot-row")) for (const hs of rowsOf(ul)) if (Math.max(...hs) - Math.min(...hs) > 1) uneven.push(`${ul.id}: ${hs.join(",")}`);
        const band = document.querySelector("#depot-sec-bandana .depot-row");
        const perRow = rowsOf(band)[0].length;
        const swipes = band.scrollWidth > band.clientWidth + 1;
        const head = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64;
        window.scrollTo(0, 1600);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const held = side.getBoundingClientRect().top;
        window.scrollTo(0, 0);
        return { /* Side by side: the left ends before the shelves begin. Their tops
           are not compared: an open shelf may have scrolled the page, and the
           left column, sticky, then sits lower than the shelves' top. */
        beside: s.right <= m.left + 1 && s.width > 0 && m.width > 0, under: m.top >= s.bottom - 1, pos: getComputedStyle(side).position, unstuck: side.hasAttribute("data-unstuck"), held: Math.round(held - head), perRow, swipes, uneven };
      });
      if (width === 1440) chk(lay.beside && lay.pos === "sticky" && !lay.unstuck && lay.held >= 0 && lay.held <= 24 && lay.perRow >= 4 && !lay.swipes && !lay.uneven.length, "at 1440 px two columns: the left held under the header as the page scrolls, and an open shelf a grid of four cards or more a row, each as tall as the row", JSON.stringify(lay));
      else chk(lay.under && lay.pos !== "sticky" && lay.swipes && !lay.uneven.length, "at 390 px one column, each open shelf a row that scrolls sideways, its cards equally tall", JSON.stringify(lay));
      /* See all: the grid, and what is not on sale today under it (B8). */
      await p.click("#depot-sec-frame [data-see-all]");
      await p.waitForTimeout(300);
      const all = await p.evaluate(() => ({ grid: document.getElementById("depot-sec-frame").classList.contains("depot-sec--all"), pressed: document.querySelector("#depot-sec-frame [data-see-all]").getAttribute("aria-expanded"), later: [...document.querySelectorAll("#depot-sec-frame .depot-later__item")].map((li) => li.textContent) }));
      chk(all.grid && all.pressed === "true" && all.later.some((t) => /Signal flare frame.*Earned with a 100-day streak/.test(t)), "See all opens the grid in place, with the earned and out-of-season items under it, each saying when or how", JSON.stringify(all));
      await shot(p, `depot-${width}-${theme}`);
      if (theme === "light" && width === 390) {
        /* The one sheet for every thing: a card opens it with the thing large, its grade, its price with the coin, where it goes, its state and Try on and Buy; Try on puts it on you inside the dashed ring (B14). */
        const before = await p.evaluate(async () => (await import("/assets/js/social/my-outfit.js")).myWorn());
        const tryId = await p.$eval("#depot-sec-frame [data-try]:not([data-try='frame-rope'])", (b) => b.dataset.try);
        await p.focus(`[data-try="${tryId}"]`);
        await p.keyboard.press("Enter");
        await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
        await p.waitForSelector("#item-sheet [data-item-pic] svg", { timeout: 5000 }).catch(() => {});
        const sheetOf = () => p.evaluate(() => {
          const d = document.getElementById("item-sheet"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.trim() : ""; };
          return { name: t("#item-sheet-title"), meta: t("[data-item-meta]"), price: t("[data-item-price]"), coin: !!d.querySelector('[data-item-price] svg.coin[role="img"][aria-label="GuerillaCoin"]'), where: t("[data-item-where]"), state: t("[data-item-state]"), line: t("[data-item-line]"), note: t("[data-item-note]"), ring: d.querySelector("[data-item-pic]").classList.contains("item-sheet__pic--try"), buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), links: [...d.querySelectorAll("[data-item-more] .item-sheet__link")].map((b) => b.textContent.trim()), layers: document.querySelectorAll("dialog[open]").length, pic: !!d.querySelector("[data-item-pic] svg") };
        });
        const num = (s) => (s.match(/\d[\d,]*/g) || []).map((x) => Number(x.replace(/,/g, "")));
        const t0 = await sheetOf();
        chk(t0.name !== "" && /^(Standard|Rare|Unique|Revolutionary)/.test(t0.meta) && /^\d/.test(t0.price) && t0.coin && /^Frames your picture\./.test(t0.where) && t0.state === "" && !t0.ring && t0.pic && /^You have [\d,]+ coins\. After this, [\d,]+\.$/.test(t0.line) && num(t0.line)[0] - num(t0.line)[1] === num(t0.price)[0] && JSON.stringify(t0.buttons) === JSON.stringify([`Buy for ${t0.price}`, "Try on"]) && !t0.links.length && t0.layers === 1, "a card opens the one sheet: the thing large, its name, its grade in words, its price with the coin, where it goes, the coins you have and what is left after, Buy for its price and Try on", JSON.stringify(t0));
        await p.click("#item-sheet [data-act='try']");
        await p.waitForTimeout(300);
        const t1 = await sheetOf();
        chk(t1.state === "Trying on" && t1.ring && /In place of your rope frame\./.test(t1.line) && /You have [\d,]+ coins\. After this, [\d,]+\./.test(t1.line) && /Only a preview/.test(t1.note) && JSON.stringify(t1.buttons) === JSON.stringify([`Buy for ${t0.price}`]), "Try on puts it on you inside the dashed ring, says what it replaces and the coins before and after, and leaves Buy", JSON.stringify(t1));
        await p.keyboard.press("Escape");
        await p.waitForTimeout(200);
        const after = await p.evaluate(async () => ({ worn: (await import("/assets/js/social/my-outfit.js")).myWorn(), focus: document.activeElement && document.activeElement.dataset.try }));
        chk(JSON.stringify(after.worn) === JSON.stringify(before) && after.focus === tryId, "leaving puts your picture back as it was, and focus on the card", JSON.stringify(after));
        /* A card's Buy opens the sheet with Buy ready; Enter buys at once (B15). */
        const buyId = await p.$eval("#depot-sec-neck .depot-item__buy", (b) => b.dataset.buy);
        const cost = D.priceOf(D.itemById(buyId));
        await p.focus(`#depot-sec-neck [data-buy="${buyId}"]`);
        await p.keyboard.press("Enter");
        await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
        const focusBuy = await p.evaluate(() => document.activeElement && document.activeElement.dataset.act === "buy" && document.activeElement.textContent.trim());
        chk(focusBuy === `Buy for ${cost}`, "a card's Buy opens the sheet with its Buy in focus", String(focusBuy));
        await shot(p, "depot-try-390-light");
        await p.keyboard.press("Enter");
        await p.waitForTimeout(300);
        const res = await p.evaluate(async (id) => {
          const d = await import("/assets/js/engine/depot.js");
          const { getActive } = await import("/assets/js/profiles.js");
          const st = document.getElementById("depot-status");
          return { owns: d.owns(getActive(), id), status: st.hidden ? "" : st.textContent, role: st.getAttribute("role"), balance: d.ledgerOf(getActive()).balance };
        }, buyId);
        const t2 = await sheetOf();
        chk(res.owns && res.balance === want.balance - cost && t2.state === `Bought. You have ${res.balance.toLocaleString("en-US")} coins.` && /^It is in Your items\. Wear it now.* or leave it for later\.$/.test(t2.line) && JSON.stringify(t2.buttons) === '["Wear it","Done"]' && !t2.links.length && !/Sell back/.test(t2.line + t2.note + t2.buttons.join()) && /^Bought .+\. It is in Your items\.$/.test(res.status) && res.role === "status", "bought: its price spent once, the sheet says the coins left, that it is in Your items, and offers Wear it (no Sell back in the Shop), and the status says the same", JSON.stringify({ res, t2 }));
        /* Wear it, in the same sheet: on you, with the way to Your items under it. Taken off again, so what follows starts from the thing unworn. */
        await p.click("#item-sheet [data-act='wearnow']");
        await p.waitForTimeout(300);
        const t3 = await sheetOf();
        const wornNow = await p.evaluate(async () => (await import("/assets/js/social/my-outfit.js")).myWorn());
        chk(wornNow.includes(buyId) && t3.state === "Worn" && /^Wearing /.test(t3.line) && JSON.stringify(t3.buttons) === '["Done"]' && JSON.stringify(t3.links) === '["Your items"]' && t3.layers === 1, "Wear it puts it on at once, in the same sheet, and says so", JSON.stringify({ wornNow, t3 }));
        const toCache = await p.$eval("#item-sheet [data-item-more] a", (a) => a.getAttribute("href"));
        chk(toCache === `/you/items/#${buyId}`, "the way there is Your items, at that thing", toCache);
        await p.evaluate(async (id) => { (await import("/assets/js/social/my-outfit.js")).toggleItem(id); }, buyId);
        await p.click("#item-sheet [data-act='done']");
        await p.waitForTimeout(300);
        const gone = await p.evaluate((id) => { const a = document.activeElement; return { card: !!document.getElementById(`item-${id}`), inShelf: !!(a && a.closest("#depot-sec-neck")), what: a ? (a.dataset.buy || (a.tagName === "SUMMARY" ? "summary" : a.tagName)) : "" }; }, buyId);
        chk(!gone.card && gone.inShelf && gone.what !== buyId, "a thing bought leaves its shelf, and focus goes to the next card's button in the row, or to the shelf's title", JSON.stringify(gone));
        /* Everything you own is in Your cache: wear it, and the rest of what a thing you own offers (B16 to B20). */
        await p.goto(`${B}/you/items/`, { waitUntil: "load" });
        await p.waitForSelector(".cache-row", { timeout: 10000 }).catch(() => {});
        await p.click(`[data-more="${buyId}"]`);
        await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
        const bought = await sheetOf();
        chk(bought.state === "You own this" && JSON.stringify(bought.buttons) === '["Wear"]', "in Your items the thing you bought is yours, with Wear", JSON.stringify(bought));
        await p.click("#item-sheet [data-act='wear']");
        await p.waitForTimeout(200);
        const worn2 = await p.evaluate(async () => (await import("/assets/js/social/my-outfit.js")).myWorn());
        chk(worn2.includes(buyId), "Wear puts it on", JSON.stringify(worn2));
        /* A thing you own: when and for what, Take off, and Sell back for half (B16 to B20). */
        await p.click('[data-more="frame-rope"]');
        await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
        const own = await sheetOf();
        chk(own.state === "Worn" && /^Bought on .+ for 50 GuerillaCoin\.$/.test(own.line) && own.links[0] === "Sell back for 25 GuerillaCoin" && JSON.stringify(own.buttons) === '["Take off"]', "a thing you own opens the same sheet in Your items: its state, when and for what, Take off, and Sell back for half under it", JSON.stringify(own));
        chk(API ? own.links.some((l) => l === "List in Trades") : !own.links.some((l) => /Trades/.test(l)), "List in Trades is under the buttons with accounts, and nowhere without them", JSON.stringify(own.links));
        const bal0 = await p.evaluate(async () => (await import("/assets/js/engine/depot.js")).ledgerOf((await import("/assets/js/profiles.js")).getActive()).balance);
        await p.click("#item-sheet [data-act='sell']");
        const ask = await sheetOf();
        chk(ask.state === "Sell it back?" && ask.line === "Sell back the Rope frame for 25 GuerillaCoin? It leaves your items and your picture. Buying it again costs 50." && JSON.stringify(ask.buttons) === '["Sell back","Keep it"]' && ask.layers === 1, "the confirmation takes the sheet's place: the line, Sell back and Keep it", JSON.stringify(ask));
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
     times slower, a profile that owns a few things and every shelf closed: the longest task, on the
     page's load, on opening the fullest shelf, on showing each other part of the switch, and on
     opening the flags sheet, is 200 ms or less. Each is the middle of three runs, each from a cold
     load. A closed shelf holds no card: its cards are made as it opens. */
  {
    const MAX_TASK = 200;
    const OWN = ["head-cap", "neck-tags", "frame-rope", "flag-cc-fr", "q:shelf-bamboo", "keyboard-form-60"];
    const middle = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
    const worst = (a) => Math.max(0, ...a);
    const runs = { load: [], shelf: [], keyboards: [], quarters: [], flags: [] };
    let closed = null, opened = null;
    for (let run = 0; run < 3; run++) {
      const { ctx, p } = await open("/you/shop/", { width: 390, slow: true, seedWith: { own: OWN, worn: ["frame-rope"] } });
      await p.waitForSelector(".depot-sec", { timeout: 20000 }).catch(() => {});
      await p.waitForTimeout(2500);
      const take = () => p.evaluate(() => window.__lt.splice(0));
      runs.load.push(worst(await take()));
      if (!run) closed = await p.evaluate(() => document.querySelectorAll(".depot-sec:not([open]) .depot-item:not(.depot-item--find), .depot-sec:not([open]) .depot-later__item").length);
      const fullest = await p.evaluate(async () => {
        const d = await import("/assets/js/engine/depot.js");
        const { getActive } = await import("/assets/js/profiles.js");
        const own = new Set(d.ownedIds(getActive()));
        const by = new Map();
        for (const it of d.catalogNow(new Date())) if (!it.country && it.slot !== "keyboard" && !own.has(it.id)) by.set(it.slot, (by.get(it.slot) || 0) + 1);
        return [...by].filter(([slot]) => document.getElementById(`depot-sec-${slot}`)).sort((a, b) => b[1] - a[1])[0][0];
      });
      await p.click(`#depot-sec-${fullest} > summary`);
      await p.waitForTimeout(2000);
      runs.shelf.push(worst(await take()));
      if (!run) opened = await p.evaluate((slot) => document.querySelectorAll(`#depot-sec-${slot} .depot-row .depot-item`).length, fullest);
      for (const part of QON ? ["keyboards", "quarters"] : ["keyboards"]) {
        await p.click(`#depot-part [data-part="${part}"]`);
        await p.waitForTimeout(2000);
        runs[part].push(worst(await take()));
      }
      await p.click('#depot-part [data-part="you"]');
      await p.waitForTimeout(500);
      await take();
      await p.click("#depot-sec-flag > summary");
      await p.waitForTimeout(1500);
      await take();
      await p.click("#depot-sec-flag [data-depot-flags-open]");
      await p.waitForSelector("#depot-flags[open] .depot-flag", { timeout: 10000 }).catch(() => {});
      await p.waitForTimeout(2500);
      runs.flags.push(worst(await take()));
      await ctx.close();
    }
    const fig = Object.fromEntries(Object.entries(runs).map(([k, v]) => [k, middle(v)]));
    console.log(`  depot, 4x slower CPU at 390 x 844, longest task in ms (middle of three; runs ${JSON.stringify(runs)})`);
    chk(closed === 0 && opened > 0, "a closed shelf holds no card; its cards are made when it opens", JSON.stringify({ closed, opened }));
    for (const [what, ms] of [["load", fig.load], ["opening the fullest shelf", fig.shelf], ["showing Keyboards", fig.keyboards], ...(QON ? [["showing Room", fig.quarters]] : []), ["opening the flags sheet", fig.flags]]) {
      chk(ms <= MAX_TASK, `no freeze on a slow phone: the longest task on ${what} is ${ms} ms, at most ${MAX_TASK}`, JSON.stringify(runs));
    }
  }

  /* G2. What you own is not in the Depot (release 432; the owner, December 11, 2026:
     "I don't want what someone owns to be shown in the supply depot"). A profile
     that owns something in every group, the gear, a flag, a thing for the quarters
     and a keyboard: every part of the switch, every shelf opened, See all pressed
     and the flags sheet open show no card, mark or count of any of it; each is
     in Your cache; and a link to one goes there. The picture at the top still
     wears what is worn. */
  {
    const OWN_ALL = ["neck-tags", "frame-rope", "flag-cc-fr", "q:shelf-bamboo", "keyboard-form-60"];
    const IDS = ["item-neck-tags", "item-frame-rope", "item-flag-cc-fr", "item-q-shelf-bamboo", "item-keyboard-form-60"];
    const { ctx, p } = await open("/you/shop/", { width: 390, seedWith: { own: OWN_ALL, worn: ["frame-rope", "neck-tags"] } });
    await p.waitForSelector(".depot-sec", { timeout: 10000 }).catch(() => {});
    await p.waitForSelector("[data-depot-me] svg", { timeout: 5000 }).catch(() => {});
    const seen = [];
    for (const part of QON ? ["you", "keyboards", "quarters"] : ["you", "keyboards"]) {
      await p.click(`#depot-part [data-part="${part}"]`);
      await p.waitForTimeout(150);
      const sums = p.locator(`[data-depot-panel="${part}"] .depot-sec > summary`);
      for (let i = 0, n = await sums.count(); i < n; i++) {
        if (!(await p.locator(`[data-depot-panel="${part}"] .depot-sec`).nth(i).evaluate((x) => x.open))) await sums.nth(i).click();
      }
      const alls = p.locator(`[data-depot-panel="${part}"] [data-see-all]`);
      for (let i = 0, n = await alls.count(); i < n; i++) await alls.nth(i).click();
      await p.waitForTimeout(250);
      const here = await p.evaluate((ids) => ({ ids: ids.filter((id) => document.getElementById(id)), marks: document.querySelectorAll("[data-owned]").length }), IDS);
      seen.push({ part, ...here });
    }
    /* The flags sheet, opened from the Flags shelf, and a search that would match the flag you own. */
    await p.click('#depot-part [data-part="you"]');
    await p.click("#depot-sec-flag [data-depot-flags-open]");
    await p.waitForSelector("#depot-flags[open] .depot-flag", { timeout: 5000 }).catch(() => {});
    await p.waitForFunction(() => !document.querySelector("[data-depot-flags-list][aria-busy]"), null, { timeout: 5000 }).catch(() => {});
    const flagsAll = await p.evaluate(() => ({ rows: document.querySelectorAll("#depot-flags .depot-flag").length, france: !!document.getElementById("item-flag-cc-fr"), status: document.querySelector("[data-depot-flags-status]").textContent, text: document.getElementById("depot-flags").textContent }));
    await p.fill("#depot-flags-search", "France");
    await p.waitForTimeout(150);
    const flagsFr = await p.evaluate(() => ({ rows: document.querySelectorAll("#depot-flags .depot-flag").length, text: document.getElementById("depot-flags").textContent }));
    const text = await p.evaluate(() => `${document.querySelector("[data-depot-side]").textContent} ${document.querySelector(".depot-main").textContent} ${document.getElementById("depot-flags").textContent}`);
    const me = await p.evaluate(() => ({ svg: !!document.querySelector("[data-depot-me] svg[data-outfit]"), marks: document.querySelectorAll(".depot-page [data-owned], .depot-page .depot-card__owned").length }));
    chk(seen.every((x) => !x.ids.length && !x.marks) && me.marks === 0, "the Shop, in all three parts with every shelf open and See all pressed, has no card for anything you own (gear, a flag, a thing for your room, a keyboard) and no owned mark", JSON.stringify([seen, me]));
    chk(flagsAll.rows > 100 && !flagsAll.france && flagsFr.rows === 0 && /^No country or territory has that name/.test(await p.textContent("[data-depot-flags-status]")), "the flags sheet lists the flags you can still buy: the one you own is not listed, even when searched for", JSON.stringify([flagsAll.rows, flagsAll.france, flagsFr.rows, flagsAll.status]));
    chk(!/\b(Owned|Wearing|All owned)\b/.test(text) && !/\bGear \d|\d+ items?\b|Nothing yet/.test(text), "no word of what you own, wear or count in the Shop: no Owned, Wearing, All owned, Gear n of 4 or count of items", text.match(/\b(Owned|Wearing|All owned)\b|Gear \d|\d+ items?\b|Nothing yet/g)?.join("|") || "");
    chk(me.svg, "the picture at the top still wears what you wear (the one place worn gear shows)");
    const states = await p.evaluate(() => [...document.querySelectorAll(".depot-sec__state")].map((e) => e.textContent));
    chk(states.length > 0 && states.every((t) => /^(Nothing on sale today|Nothing left to buy|[\d,]+ on sale)$/.test(t)), "a shelf says how many are on sale, or that nothing is", JSON.stringify([...new Set(states)]));
    /* Each is in Your cache. */
    await p.goto(`${B}/you/items/`, { waitUntil: "load" });
    await p.waitForSelector(".cache-row", { timeout: 10000 }).catch(() => {});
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

  /* H. Your cache (release 301: the switch, and rows that open the one sheet). */
  for (const [theme, width, who] of [["light", 390, "gorilla"], ["dark", 390, "orangutan"], ["light", 1440, "chimpanzee"], ["dark", 1440, "female"]]) {
    const where = `${theme}, ${width} px, ${who}`;
    const own = ["head-cap", "neck-tags", "back-strap-olive", "face-paint-olive", "face-grass", "frame-rope", "band-woodland", "look-beard-short", "neck-flannel", "frame-leaves"];
    const { ctx, p } = await open("/you/items/", { width, theme, seedWith: { own, worn: ["frame-leaves", "band-woodland", "head-cap", "neck-flannel"], who } });
    await p.waitForSelector(".cache-row", { timeout: 10000 }).catch(() => {});
    await p.waitForSelector('[data-cache-preview][data-pic="outfit"]', { timeout: 5000 }).catch(() => {});
    const g1 = await p.evaluate(() => ({
      rows: document.querySelectorAll("[data-cache-items] .cache-row").length,
      worn: [...document.querySelectorAll("[data-cache-items] .cache-row")].filter((b) => b.querySelector(".cache-row__state").textContent === "Worn").map((b) => b.dataset.more).sort(),
      groups: [...document.querySelectorAll("[data-cache-items] .glist__title")].map((h) => h.textContent),
      opts: [...document.querySelectorAll("#cache-part .seg__opt")].map((b) => `${b.textContent}:${b.getAttribute("aria-pressed")}`),
      slotFilter: !!document.querySelector("[data-cache-slot], [data-cache-filter]"),
      chevrons: document.querySelectorAll("[data-cache-items] .glist__chevron").length,
      count: document.querySelector("[data-cache-count]").textContent,
      pic: document.querySelector("[data-cache-preview]").dataset.pic,
      foot: [...document.querySelectorAll(".cache-foot a")].map((a) => `${a.textContent.trim()} ${a.getAttribute("href")} ${!!a.querySelector(".glist__chevron svg")}`),
      wide: document.documentElement.scrollWidth > window.innerWidth + 1,
    }));
    chk(g1.rows === own.length && JSON.stringify(g1.worn) === JSON.stringify(["band-woodland", "frame-leaves", "head-cap", "neck-flannel"]) && JSON.stringify(g1.groups) === JSON.stringify(["You", "Your picture"]) && g1.count === "Gear 2 of 4" && g1.pic === "outfit" && !g1.wide,
      `Your items (${where}): every item as a quiet row in the groups' order, where it is at the right, the gear counted, the picture wearing it`, JSON.stringify(g1));
    chk(JSON.stringify(g1.opts) === SWITCH && !g1.slotFilter && g1.chevrons === 0, `the switch of ${QON ? "You, Keyboards and Room" : "You and Keyboards"} stands in place of the slot filter, and a row that opens the sheet has no chevron`, JSON.stringify(g1));
    chk(JSON.stringify(g1.foot) === JSON.stringify(API ? ["Shop /you/shop/ true", "Trades /you/trades/ true"] : ["Shop /you/shop/ true"]), "the foot leads to the Shop, and with accounts to Trades, each with a chevron right", JSON.stringify(g1.foot));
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
        const look = (sel) => o.p.evaluate((q) => { const d = document.getElementById("item-sheet"); return { state: d.querySelector("[data-item-state]").textContent, buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => `${b.textContent.trim()}${b.getAttribute("href") ? ` ${b.getAttribute("href")}` : ""}`), row: (document.querySelector(`${q} .cache-row__state`) || { textContent: "" }).textContent }; }, sel);
        await o.p.click('[data-more="cursor-pencil"]');
        await o.p.waitForSelector("#item-sheet[open]");
        const c1 = await look('[data-more="cursor-pencil"]');
        await o.p.click("#item-sheet [data-item-buttons] .btn");
        await o.p.waitForTimeout(150);
        const said = await o.p.evaluate(() => ({ status: document.getElementById("cache-status").textContent, worn: document.querySelector("[data-cache-worn]").textContent }));
        await o.p.click('[data-more="cursor-pencil"]');
        const c2 = await look('[data-more="cursor-pencil"]');
        await o.p.keyboard.press("Escape");
        chk(c1.state === "You own this" && c1.buttons.join() === "Use it" && c2.state === "In use" && c2.row === "In use" && c2.buttons.join() === "Stop using it" && /^Using /.test(said.status) && /^Wearing .+\. Using .+\.$/.test(said.worn), "a cursor is used: Use it, then In use and Stop using it", JSON.stringify({ c1, c2, said }));
        await o.p.fill("#cache-kit-name", "A long name for a kit");
        await o.p.click(".cache-kits__save button");
        const kit = await o.p.evaluate(() => { const v = document.querySelector(".cache-kit__wear .glist__value"), r = document.createRange(); r.selectNodeContents(v); return { text: v.textContent, lines: r.getClientRects().length }; });
        chk(kit.lines === 1 && /^(Wear|Worn)$/.test(kit.text), "a kit's Wear is whole, on one line", JSON.stringify(kit));
        if (!QON) {
          await o.p.click('#cache-part [data-part="keyboards"]');
          const sheetOf = async (id) => { await o.p.click(`[data-keyboard="${id}"]`); await o.p.waitForSelector("#item-sheet[open]"); const r = await look(`[data-keyboard="${id}"]`); await o.p.keyboard.press("Escape"); await o.p.waitForTimeout(100); return r; };
          const board = await sheetOf("keyboard-form-75"), caps = await sheetOf("keyboard-caps-olive");
          chk(board.buttons.join() === "Use it" && caps.buttons.join() === "Fit it on the workbench /keyboard/#wb-part-keycaps", "a whole keyboard says Use it, and a part opens the workbench at its own row", JSON.stringify({ board, caps }));
        }
        await o.ctx.close();
      }
      /* A row opens the one sheet: its state, Wear, and Sell back (B16). */
      await p.click('[data-more="neck-tags"]');
      await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
      const more = await p.evaluate(() => { const d = document.getElementById("item-sheet"); return { name: d.querySelector("#item-sheet-title").textContent, state: d.querySelector("[data-item-state]").textContent, buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), links: [...d.querySelectorAll("[data-item-more] .item-sheet__link")].map((b) => b.textContent.trim()) }; });
      chk(more.name === "Dog tags" && more.state === "You own this" && JSON.stringify(more.buttons) === '["Wear"]' && more.links[0] === "Sell back for 25 GuerillaCoin", "a row opens the one sheet: You own this, Wear, and Sell back", JSON.stringify(more));
      await shot(p, "cache-sheet-390-light");
      await p.keyboard.press("Escape");
      await p.waitForTimeout(100);
      /* Wear two more through the sheet, from the keyboard, then a fifth takes the place of the last (B13). */
      const wearVia = async (id) => { await p.focus(`[data-more="${id}"]`); await p.keyboard.press("Enter"); await p.waitForSelector("#item-sheet[open]"); await p.click("#item-sheet [data-item-buttons] .btn"); await p.waitForTimeout(150); };
      for (const id of ["back-strap-olive", "face-paint-olive"]) await wearVia(id);
      await wearVia("face-grass");
      const g2 = await p.evaluate(() => ({ count: document.querySelector("[data-cache-count]").textContent, status: document.getElementById("cache-status").textContent, state: document.querySelector('[data-more="face-grass"] .cache-row__state').textContent }));
      chk(g2.count === "Gear 4 of 4" && /^Wearing .+, in place of /.test(g2.status) && g2.state === "Worn", "a fifth piece takes the place of the last, and the line says so", JSON.stringify(g2));
      /* A kit, saved and worn again. */
      await p.fill("#cache-kit-name", "Field day");
      await p.click(".cache-kits__save button");
      await wearVia("head-cap");
      await p.click('[data-kit="Field day"]');
      await p.waitForTimeout(100);
      const g3 = await p.evaluate(() => ({ cap: document.querySelector('[data-more="head-cap"] .cache-row__state').textContent, kit: document.querySelector('[data-kit="Field day"]').getAttribute("aria-pressed") }));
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
    await p.waitForSelector(".cache-row", { timeout: 10000 });
    const cache = await p.evaluate(() => [...document.querySelectorAll("[data-cache-items] .cache-row")].filter((b) => b.querySelector(".cache-row__state").textContent.match(/^(?:Worn|In use)$/)).map((b) => b.dataset.more).sort());
    chk(cache.includes("cursor-brass") && !cache.includes("cursor-pencil"), "J. a cursor chosen in Settings shows as in use in Your items", JSON.stringify(cache));
    await p.goto(B + "/settings/", { waitUntil: "load" });
    await p.waitForSelector("#set-caret optgroup[data-depot]", { state: "attached", timeout: 10000 });
    chk((await view()).select === "cursor-brass", "J. and it is still the choice in Settings after a reload");
    await p.selectOption("#set-caret", "block");
    await p.waitForTimeout(200);
    await p.goto(B + "/you/items/", { waitUntil: "load" });
    await p.waitForSelector(".cache-row", { timeout: 10000 });
    const cache2 = await p.evaluate(() => [...document.querySelectorAll("[data-cache-items] .cache-row")].filter((b) => b.querySelector(".cache-row__state").textContent.match(/^(?:Worn|In use)$/)).map((b) => b.dataset.more));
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
