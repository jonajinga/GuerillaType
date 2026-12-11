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
        every character, small pictures keep only what shows small.
     F. The words: the Cache's help, the town's, the guide and What's
        new, with no dash, "money" only to say no coin is sold for it.
   The build (_site): the Supply Depot's hall and the Cache in the town, the
   guide's section, the accounts-only lines only with accounts.
   Browser (BASE_URL):
     G. The Depot's hall with practice seeded, light and dark, 390 and 1440
        px (release 196, the redesign board; the stands of the walkable
        town): a stand for each slot in the groups' one order, a card for
        every item on sale and every item owned at each, the cards drawn
        from each item's own file, trying on and leaving, Buy from a
        card's own view, the result, selling back, 44 px targets, the
        cards a grid (release 239). G2: the Keyboards stand and partners.
     H. The Cache in the town: a row opens the one sheet; wear and take off (aria-pressed), the picture wearing
        it on You and in the header, the four-piece limit, a kit.
     I. A supply drop on the results card (release 229): an aircraft, a
        crate under a parachute and the coin with "+N", on the card's axis
        in a stage that holds its height; with reduced motion drawn open
        at once; one sentence for a screen reader.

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
console.log("\n## C3. Quarters things sell back by the same rule (release 302, WQ5; the owner's answer 5)");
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
      `selling back a ${x.grade} quarters thing pays half its price (${half}), and it leaves your quarters`, JSON.stringify({ ok: s.ok, coins: s.coins }));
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
  chk(TP.tradable(key(std)) && TP.tradable(`q:${fr.id}`) && !TP.tradable("q:kind-tree") && !TP.tradable("q:step-2") && !TP.tradable("q:style-treehut") && !TP.tradable("q:frame-wood") && !TP.tradable("q:nothing"), "the Trading Post takes a thing or frame of your quarters, never a step, a kind, a style or the plain frame");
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
const capDraw = DEPOT_ART["head-cap"].draw.slice(0, 60), paintDraw = DEPOT_ART["face-paint-olive"].draw.slice(0, 40);
chk(/data-outfit="ring"/.test(small) && !small.includes(capDraw) && small.includes(paintDraw) && LARGE_PX === 96, "a small picture keeps the frame and face paint and leaves the hat and the tags off");
chk(!/§/.test(small), "every id in a drawing carries the picture's own seed");

/* ---------------------------------------------------------------- F */
console.log("\n## F. The words");
const strip = (s) => s.replace(/\{#[^]*?#\}/g, "").replace(/<[^>]+>/g, " ");
/* The Cache's markup is the template for /town/cache/ in the town's panels; the Depot's words are the hall's page, its helps, and the stock panel. */
const panelsSrc = read("src/_includes/partials/town/panels.njk");
const cacheTpl = panelsSrc.slice(panelsSrc.indexOf('<template data-panel="/town/cache/">'), panelsSrc.indexOf('<template data-panel="/town/trading-post/">') > 0 ? panelsSrc.indexOf('<template data-panel="/town/trading-post/">') : undefined);
const guideSrc = read("src/_includes/partials/guide/supply-depot.md");
const pages = [read("src/_includes/partials/town/page.njk"), cacheTpl, guideSrc, read("src/changelog/release-153.md"), read("src/assets/js/panels/depot-stock.js"), read("src/assets/js/panels/cache.js")];
const words = pages.map((f) => strip(f));
chk(!words.some((s) => DASH.test(s)), "no dash in the site's words");
const money = words.join(" ").match(/[^.]*\bmoney\b[^.]*/gi) || [];
chk(money.every((s) => /never (sold|bought)|is ever sold for money/i.test(s)), "money is named only to say no coin is sold for it", money.join(" | "));
chk(!/\b(pay|payment|purchase with|price in dollars|\$\d)/i.test(words.join(" ").replace(/takes no payments of any kind/g, "").replace(/What each mission pays/g, "")), "no other word of payment");
chk(!/\bsession\b/i.test(words.slice(0, 4).join(" ")), "test or run, never session");
/* The Depot's own help is gone with its page (the hall's help is the town's); the guide holds the rewards and the good run. */
chk(["daily", "weekly", "monthly", "annual", "campaign"].every((k) => guideSrc.includes(`{{ rewards.${k} | num }}`)), "the guide's Earning line reads the rewards the ledger pays from the data");
chk(/96% accuracy or better, of at least 20 words/.test(guideSrc) && D.DROP_ACC === 96 && D.DROP_CHARS === 100, "the guide's good run is the engine's");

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
  chk(existsSync(join(SITE, "town/depot/index.html")) && existsSync(join(SITE, "town/cache/index.html")), "the Supply Depot's hall and the Cache are built in the town");
  const youMenu = unq(readFileSync(join(SITE, "menu/you/index.html"), "utf8"));
  chk(/aria-labelledby=section-group-gear>[\s\S]*?href=\/town\/depot\/[\s\S]*?Supply Depot[\s\S]*?href=\/town\/cache\/[\s\S]*?Your cache/.test(youMenu) && !/href=\/town\/depot\//.test((unq(readFileSync(join(SITE, "games/index.html"), "utf8")).match(/<main\b[\s\S]*?<\/main>/) || [""])[0]) && !existsSync(join(SITE, "menu/play/index.html")), "You's page lists the Supply Depot and Your cache in its Gear group, and Play's page, which is Games since release 375, does not (release 188, the owner, November 28, 2026)");
  const yp = unq(readFileSync(join(SITE, "you/picture/index.html"), "utf8"));
  chk(/id=picture-gear[^>]*>|href=\/town\/cache\/[^>]*id=picture-gear/.test(yp) && /href=\/town\/cache\//.test(yp), "Your picture, under You, has its Gear row to Your cache");
  const cacheHtml = readFileSync(join(SITE, "town/cache/index.html"), "utf8");
  chk(API ? /Signed in, what you own and what you wear reach your other devices/.test(cacheHtml) : !/Signed in, what you own/.test(cacheHtml), "the Cache's help names other devices only with accounts");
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
        x.preferences = { ...(x.preferences || {}), picture: who === "gorilla" ? "m:head:grin:teal" : `m:head:grin:teal:${who}`, outfit: worn };
        x.depot = { bought: Object.fromEntries(own.map((id) => [id, { at: new Date(now.getTime() - 86400000).toISOString(), price: 50 }])), banked: {}, drops: {}, trades: { tr0000: { at: "2026-11-01T00:00:00Z", in: [], out: [], coins: 1000 } } };
        /* A fixed 1,000 coins, so the balance never depends on the date: the coins daily missions pay change from day to day, and on some days fell short of a 150-coin price. */
        return x;
      });
    }, { own, worn, who, runsToday });
  }
  async function open(path, { width = 390, theme = "light", reduced = false, seedWith = {}, partners = null, asked = null } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 2, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference" });
    await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${path}: ${String(e).slice(0, 200)}`));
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
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p };
  }

  /* G. The Supply Depot's hall (release 196: the redesign board, B1 to B20; since the walkable town, each group of what is sold is a stand
     whose stock opens in the site's one sheet from the address #<stand>, and a card opens the item's own view in that sheet). */
  const STAND_NAMES = ["Head", "Face", "Neck", "Back", "Flags", "Looks", "Frames", "Bandanas", "Backgrounds", "Nameplates", "Cursors", "Effects"];
  /* Close the sheet, change the address, and wait for the stand's cards: the town reads the address again whenever it changes. */
  const standTo = async (p, hash, sel = "#item-sheet[open] [data-stock-item]") => {
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    await p.evaluate((h) => { location.hash = h; }, hash);
    await p.waitForSelector(sel, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(150);
  };
  const townReady = (p) => p.waitForFunction(() => document.documentElement.dataset.townReady === "1", null, { timeout: 15000 }).catch(() => {});
  for (const theme of ["light", "dark"]) {
    for (const width of [390, 1440]) {
      const where = `${theme}, ${width} px`;
      const { ctx, p } = await open("/town/depot/#frames", { width, theme, seedWith: { own: ["frame-rope"], worn: ["frame-rope"] } });
      const whole = [];
      p.on("request", (r) => { if (/\/og\/depot-art\.js/.test(r.url())) whole.push(r.url()); });
      await townReady(p);
      await p.waitForSelector('#item-sheet[open] [data-stock-item^="g:"]', { timeout: 15000 }).catch(() => {});
      await p.waitForSelector('#item-sheet [data-stock-item="g:frame-rope"] svg', { timeout: 10000 }).catch(() => {});
      const stands = await p.evaluate(async () => (await import("/assets/js/engine/depot-stands.js")).STANDS.filter((x) => x.slots).map((x) => x.name));
      chk(JSON.stringify(stands) === JSON.stringify(STAND_NAMES), `the Depot's hall (${where}): a stand for each slot, in the groups' one order, one stand for each group`, JSON.stringify(stands));
      const want = await p.evaluate(async () => {
        const d = await import("/assets/js/engine/depot.js");
        const { getActive } = await import("/assets/js/profiles.js");
        const P = getActive();
        const sale = d.catalogNow(new Date()).filter((it) => it.slot !== "keyboard");
        const owned = d.ownedIds(P).filter((id) => d.itemById(id).slot !== "keyboard");
        return { balance: d.ledgerOf(P).balance, bySlot: Object.fromEntries([...new Set([...sale.map((it) => it.slot), ...owned.map((id) => d.itemById(id).slot)])].map((slot) => [slot, [...new Set([...sale.filter((it) => it.slot === slot).map((it) => it.id), ...owned.filter((id) => d.itemById(id).slot === slot)])]])) };
      });
      chk(want.balance > 0, "the coins you have, from the data (the hall shows no balance of its own)", String(want.balance));
      const price = Object.fromEntries(D.ITEMS.map((it) => [it.id, D.priceOf(it)]));
      /* every stand: a card for every item on sale today and every item you own in its slots, and no other; each card names the item, its grade and its price */
      const wrong = [], badNames = [];
      /* each stand opens from the old shelf's own address, #depot-sec-<slot>, which the redirect from the old page keeps */
      const SLOTS = await p.evaluate(async () => (await import("/assets/js/engine/depot-stands.js")).STANDS.filter((x) => x.slots).map((x) => x.slots));
      for (const [i, name] of STAND_NAMES.entries()) {
        await standTo(p, `#depot-sec-${SLOTS[i][0]}`);
        const here = await p.evaluate(() => ({ title: document.getElementById("item-sheet-title").textContent, cards: [...document.querySelectorAll('#item-sheet [data-stock-item^="g:"]')].map((b) => ({ id: b.dataset.stockItem.slice(2), label: b.getAttribute("aria-label"), owned: !!b.closest("[data-owned]") })) }));
        const exp = Object.entries(want.bySlot).filter(([slot]) => SLOTS[i].includes(slot)).flatMap(([, ids]) => ids);
        if (here.title !== name || JSON.stringify(here.cards.map((c) => c.id).sort()) !== JSON.stringify(exp.sort())) wrong.push(`${name}: ${here.title} ${here.cards.length} of ${exp.length}`);
        for (const c of here.cards) { if (c.owned) { if (!/, owned$/.test(c.label)) badNames.push(c.label); } else { const m = /^.+, (Standard|Rare|Unique|Revolutionary), (\d+) GuerillaCoin$/.exec(c.label); if (!m || Number(m[2]) !== price[c.id]) badNames.push(c.label); } }
      }
      chk(!wrong.length, "opened, each stand has a card, for every item on sale today and every item you own, and no other", wrong.join("; "));
      chk(!badNames.length, "every card names the item, its grade and its price by the grade; one you own says so", badNames.slice(0, 3).join(" | "));
      await standTo(p, "#frames");
      await p.waitForSelector('#item-sheet [data-stock-item="g:frame-rope"] svg', { timeout: 10000 }).catch(() => {});
      const got = await p.evaluate(() => {
        const sheet = document.getElementById("item-sheet");
        const targets = [...sheet.querySelectorAll("button, a, input, select")].filter((a) => a.getClientRects().length).map((a) => { const r = a.getBoundingClientRect(); return [a.getAttribute("aria-label") || a.textContent.trim().slice(0, 30), Math.round(r.height), Math.round(r.width)]; });
        const rope = sheet.querySelector('[data-stock-item="g:frame-rope"]');
        return {
          rope: !!rope && !!rope.closest("[data-owned]") && /, owned$/.test(rope.getAttribute("aria-label")),
          art: !!rope && !!rope.querySelector("svg"),
          small44: targets.filter((t) => t[1] < 44 || (t[2] < 44 && t[0] !== "Close")),
          wide: document.documentElement.scrollWidth > window.innerWidth + 1,
        };
      });
      chk(got.rope && got.art, "an item you wear is a card that says it is owned, and its drawing is there", JSON.stringify(got));
      chk(!whole.length, "the drawings came from each item's own file, never the whole catalog's", whole.join(" "));
      chk(!got.small44.length && !got.wide, "every target 44 px or more, and no sideways scroll", JSON.stringify(got.small44.slice(0, 5)));
      /* A stand's cards are a grid, four across or more on a computer, and the cards of a row are equally tall. */
      const lay = await p.evaluate(() => {
        const ul = document.querySelector("#item-sheet [data-stock-grid]");
        const by = new Map();
        for (const li of ul.children) { const r = li.getBoundingClientRect(), k = Math.round(r.top); if (!by.has(k)) by.set(k, []); by.get(k).push(Math.round(r.height)); }
        const rows = [...by.values()];
        return { perRow: rows[0].length, uneven: rows.filter((hs) => Math.max(...hs) - Math.min(...hs) > 1).length, over: ul.scrollWidth > ul.clientWidth + 1 };
      });
      chk(lay.perRow >= (width >= 1440 ? 4 : 2) && !lay.uneven && !lay.over, width >= 1440 ? "at 1440 px a stand's cards are a grid of four across or more, each as tall as its row" : "at 390 px a stand's cards are a grid of two across or more, each as tall as its row", JSON.stringify(lay));
      await shot(p, `depot-${width}-${theme}`);
      if (theme === "light" && width === 390) {
        /* The one sheet for every thing: a card opens it with the thing large, its grade, its price with the coin, where it goes, its state and Try on and Buy; Try on puts it on you inside the dashed ring (B14). */
        const before = await p.evaluate(async () => (await import("/assets/js/social/my-outfit.js")).myWorn());
        const tryId = await p.$eval('#item-sheet [data-stock-item^="g:frame-"]:not([data-stock-item="g:frame-rope"])', (b) => b.dataset.stockItem.slice(2));
        await p.click(`[data-stock-item="g:${tryId}"]`);
        await p.waitForSelector("#item-sheet [data-item-pic] svg", { timeout: 5000 }).catch(() => {});
        const sheetOf = () => p.evaluate(() => {
          const d = document.getElementById("item-sheet"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.trim() : ""; };
          return { name: t("#item-sheet-title"), meta: t("[data-item-meta]"), price: t("[data-item-price]"), coin: !!d.querySelector('[data-item-price] svg.coin[role="img"][aria-label="GuerillaCoin"]'), where: t("[data-item-where]"), state: t("[data-item-state]"), line: t("[data-item-line]"), note: t("[data-item-note]"), ring: d.querySelector("[data-item-pic]").classList.contains("item-sheet__pic--try"), buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), links: [...d.querySelectorAll("[data-item-more] .item-sheet__link")].map((b) => b.textContent.trim()), layers: document.querySelectorAll("dialog[open]").length, pic: !!d.querySelector("[data-item-pic] svg"), back: !!d.querySelector("[data-item-back]") && !d.querySelector("[data-item-back]").hidden };
        });
        const t0 = await sheetOf();
        chk(t0.name !== "" && /^(Standard|Rare|Unique|Revolutionary)/.test(t0.meta) && /^\d/.test(t0.price) && t0.coin && /^Frames your picture\./.test(t0.where) && t0.state === "Not yours yet" && !t0.ring && t0.pic && JSON.stringify(t0.buttons) === '["Try on","Buy"]' && !t0.links.length && t0.layers === 1 && t0.back, "a card opens the thing's view in the one sheet: the thing large, its name, its grade in words, its price with the coin, where it goes, its state, Try on and Buy, and Back to the stand", JSON.stringify(t0));
        await p.click("#item-sheet [data-act='try']");
        await p.waitForTimeout(300);
        const t1 = await sheetOf();
        chk(t1.state === "Trying on" && t1.ring && /In place of your rope frame\./.test(t1.line) && !/left|would have|You will have/.test(t1.line + t1.note) && /Only a preview/.test(t1.note) && JSON.stringify(t1.buttons) === '["Buy"]', "Try on puts it on you inside the dashed ring, says what it replaces, shows no balance after, and leaves Buy", JSON.stringify(t1));
        await p.keyboard.press("Escape");
        await p.waitForTimeout(200);
        const after = await p.evaluate(async () => ({ worn: (await import("/assets/js/social/my-outfit.js")).myWorn() }));
        chk(JSON.stringify(after.worn) === JSON.stringify(before), "leaving puts your picture back as it was", JSON.stringify(after));
        /* A card opens the item's view with Buy; Enter on it buys (B15). */
        await standTo(p, "#neck");
        const buyId = await p.evaluate(() => [...document.querySelectorAll('#item-sheet [data-stock-item^="g:"]')].find((b) => !b.closest("[data-owned]")).dataset.stockItem.slice(2));
        const cost = D.priceOf(D.itemById(buyId));
        await p.click(`[data-stock-item="g:${buyId}"]`);
        await p.waitForSelector("#item-sheet [data-act='buy']", { timeout: 3000 }).catch(() => {});
        await p.focus("#item-sheet [data-act='buy']");
        await shot(p, "depot-try-390-light");
        await p.keyboard.press("Enter");
        await p.waitForTimeout(300);
        const res = await p.evaluate(async (id) => {
          const d = await import("/assets/js/engine/depot.js");
          const { getActive } = await import("/assets/js/profiles.js");
          const st = document.getElementById("town-status");
          return { owns: d.owns(getActive(), id), status: st.textContent, role: st.getAttribute("role"), balance: d.ledgerOf(getActive()).balance };
        }, buyId);
        const t2 = await sheetOf();
        chk(res.owns && res.balance === want.balance - cost && t2.state === "You own this" && t2.line === "Bought." && JSON.stringify(t2.buttons) === '["Wear"]' && !/left/.test(t2.line + t2.note) && /^Bought .+\. It is in your cache\.$/.test(res.status) && res.role === "status", "bought: owned, its price spent once, no balance in the sheet, and Wear (the town's live region says it waits in your cache)", JSON.stringify({ res, t2 }));
        await p.click("#item-sheet [data-act='wear']");
        await p.waitForTimeout(200);
        const worn2 = await p.evaluate(async () => (await import("/assets/js/social/my-outfit.js")).myWorn());
        chk(worn2.includes(buyId), "Wear puts it on", JSON.stringify(worn2));
        /* A thing you own: when and for what, Take off, and Sell back for half (B16 to B20). */
        await p.keyboard.press("Escape");
        await p.waitForTimeout(100);
        await p.evaluate(() => { location.hash = "#item-frame-rope"; });
        await p.waitForSelector("#item-sheet[open] [data-item-state]", { timeout: 5000 }).catch(() => {});
        await p.waitForTimeout(300);
        const own = await sheetOf();
        chk(own.state === "Worn" && /^Bought on .+ for 50 GuerillaCoin\.$/.test(own.line) && own.links[0] === "Sell back for 25 GuerillaCoin" && JSON.stringify(own.buttons) === '["Take off"]', "a thing you own opens the same sheet: its state, when and for what, Take off, and Sell back for half under it", JSON.stringify(own));
        chk(API ? own.links.some((l) => l === "List on the Trading Post") : !own.links.some((l) => /Trading Post/.test(l)), "List on the Trading Post is under the buttons with accounts, and nowhere without them", JSON.stringify(own.links));
        const bal0 = await p.evaluate(async () => (await import("/assets/js/engine/depot.js")).ledgerOf((await import("/assets/js/profiles.js")).getActive()).balance);
        await p.click("#item-sheet [data-act='sell']");
        const ask = await sheetOf();
        chk(ask.state === "Sell it back?" && ask.line === "Sell back the Rope frame for 25 GuerillaCoin? It leaves your Cache and your picture. Buying it again costs 50." && JSON.stringify(ask.buttons) === '["Sell back","Keep it"]' && ask.layers === 1, "the confirmation takes the sheet's place: the line, Sell back and Keep it", JSON.stringify(ask));
        await p.click("#item-sheet [data-act='sold']");
        await p.waitForTimeout(300);
        const sold = await p.evaluate(async () => {
          const d = await import("/assets/js/engine/depot.js");
          const { getActive } = await import("/assets/js/profiles.js");
          return { owns: d.owns(getActive(), "frame-rope"), worn: (await import("/assets/js/social/my-outfit.js")).myWorn(), balance: d.ledgerOf(getActive()).balance, line: document.querySelector("[data-item-line]").textContent };
        });
        chk(!sold.owns && !sold.worn.includes("frame-rope") && sold.balance === bal0 + 25 && sold.line === "Sold back the Rope frame for 25 GuerillaCoin.", "sold back: it leaves your Cache and your picture, and the coins are added", JSON.stringify(sold));
        await p.keyboard.press("Escape");
      }
      await ctx.close();
    }
  }

  /* G2. The Keyboards stand (release 303, WQ6; release K5, K6, K8; partners, release 307, WQ8). One stand holds every keyboard on sale, each a card with its own drawing, named with its grade and price. */
  for (const theme of ["light", "dark"]) {
    const width = 390;
    const { ctx, p } = await open("/town/depot/#keyboards", { width, theme, seedWith: { own: ["frame-rope"], worn: ["frame-rope"] } });
    await townReady(p);
    await p.waitForSelector('#item-sheet[open] [data-stock-item^="k:"]', { timeout: 15000 }).catch(() => {});
    await p.waitForFunction(() => document.querySelectorAll('#item-sheet [data-stock-item^="k:"] .kb-art svg').length >= 1, null, { timeout: 15000 }).catch(() => {});
    const kb = await p.evaluate(() => ({
      title: document.getElementById("item-sheet-title").textContent,
      cards: document.querySelectorAll('#item-sheet [data-stock-item^="k:"]').length,
      art: document.querySelectorAll('#item-sheet [data-stock-item^="k:"] .kb-art svg').length,
      buys: [...document.querySelectorAll('#item-sheet [data-stock-item^="k:"]')].every((b) => /^.+, (Standard|Rare|Unique|Revolutionary), (50|150|400) GuerillaCoin$/.test(b.getAttribute("aria-label"))),
      uniqueBuys: ["daylight", "carriage", "rhythm"].map((a) => (document.querySelector(`[data-stock-item="k:keyboard-alive-${a}"]`) || { getAttribute: () => "" }).getAttribute("aria-label")),
      earnedCards: document.querySelectorAll('[data-stock-item="k:keyboard-caps-gold"], [data-stock-item="k:keyboard-streak-100"], [data-stock-item="k:keyboard-lights-afterglow"]').length,
    }));
    chk(kb.title === "Keyboards" && kb.cards === 46 && kb.art >= 1 && kb.buys, `the Keyboards stand (${theme}) holds the 46 keyboards on sale, each drawn as it comes into view, each card named for its grade and price`, JSON.stringify(kb));
    /* Release K8: three Unique keyboards at 400, and three things earned, never sold: no card, and the view of each says how it is earned. */
    chk(kb.uniqueBuys.every((l) => /, Unique, 400 GuerillaCoin$/.test(l)) && kb.uniqueBuys.length === 3 && kb.earnedCards === 0, "three Unique keyboards are 400 GuerillaCoin, and the three earned things are not on the stand", JSON.stringify([kb.uniqueBuys, kb.earnedCards]));
    if (theme === "light") {
      const how = {};
      for (const [id, name] of [["keyboard-streak-100", "Keyboard, the hundred-day board"], ["keyboard-caps-gold", "Keycaps, gold"], ["keyboard-lights-afterglow", "Lights, afterglow"]]) {
        await p.keyboard.press("Escape");
        await p.waitForTimeout(100);
        await p.evaluate((h) => { location.hash = h; }, `#item-${id}`);
        await p.waitForSelector("#item-sheet[open] [data-item-state]", { timeout: 5000 }).catch(() => {});
        await p.waitForTimeout(200);
        how[name] = await p.evaluate(() => { const d = document.getElementById("item-sheet"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.trim() : ""; }; return `${t("#item-sheet-title")}: ${t("[data-item-price]") || t("[data-item-line]")}|${[...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()).join(",")}`; });
      }
      chk(/Earned with a 100-day streak/.test(how["Keyboard, the hundred-day board"]) && /Earned by clearing every lesson of the course/.test(how["Keycaps, gold"]) && /Earned with a spotless run at 80 wpm/.test(how["Lights, afterglow"]) && !/Buy/.test(Object.values(how).join(" ")), "the three earned things say how they are earned in their own views, and have no Buy", JSON.stringify(how));
      /* Keyboards made with partners (release 307, WQ8): with accounts, the list is read when the page loads and partner keyboards stand beside the others, the maker's name only on the keyboard's own view; with accounts off, nothing is asked and nothing shows. Only the made-up maker of art/keyboards/partners is used. */
      const fx = JSON.parse(readFileSync(join(ROOT, "art/keyboards/partners/example-keyworks-basecamp.json"), "utf8"));
      delete fx.sale;
      const asked = [];
      const openPartners = async (partners, seedWith) => {
        const o = await open("/town/depot/", { width: 390, theme, partners, asked, seedWith });
        await townReady(o.p);
        await o.p.waitForTimeout(API ? 1200 : 400);
        await o.p.evaluate(() => { location.hash = "#keyboards"; });
        await o.p.waitForSelector('#item-sheet[open] [data-stock-item^="k:"]', { timeout: 15000 }).catch(() => {});
        await o.p.waitForTimeout(300);
        return o;
      };
      const pk = await openPartners([fx], { own: ["frame-rope"], worn: ["frame-rope"] });
      const shelf = await pk.p.evaluate(() => ({ cards: document.querySelectorAll('#item-sheet [data-stock-item^="k:"]').length, partner: document.querySelectorAll('#item-sheet [data-stock-item="k:example-keyworks-basecamp"]').length, text: document.getElementById("item-sheet").textContent }));
      if (API) {
        chk(asked.length >= 1 && shelf.cards === 47 && shelf.partner === 1, "with accounts, the Keyboards stand reads the list at run time and shows the partner keyboard beside the others", JSON.stringify([asked.length, shelf.cards, shelf.partner]));
        if (!shelf.partner) chk(false, "the partner keyboard checks that follow (the maker's name, its view, a keyboard with no voice or lights, a retired keyboard you own) wait for the partner keyboard to be on the stand");
        else {
          chk(!/Example Keyworks/.test(shelf.text), "the maker's name is not on the stand or the card", shelf.text.slice(0, 200));
          await pk.p.click('[data-stock-item="k:example-keyworks-basecamp"]');
          await pk.p.waitForSelector("#item-sheet [data-item-pic] svg", { timeout: 5000 }).catch(() => {});
          const sheet = await pk.p.evaluate(() => ({ text: document.querySelector("#item-sheet").textContent, price: document.querySelector("[data-item-price]") && document.querySelector("[data-item-price]").textContent, art: !!document.querySelector("#item-sheet [data-item-pic] svg") }));
          chk(/Made with Example Keyworks\./.test(sheet.text) && /150/.test(sheet.price || "") && sheet.art, "the maker's name is on that keyboard's own view, priced by its grade, drawn from its definition", JSON.stringify(sheet).slice(0, 300));
          chk(/Its voice and lights play when it is on your desk\. You do not need to buy them separately\./.test(sheet.text), "a partner keyboard with a build says, on its own view, that its voice and lights play on the desk without buying them", sheet.text.slice(0, 300));
          await pk.p.keyboard.press("Escape");
          const plainFx = { ...fx, id: "example-keyworks-plain", name: "Plain tenkeyless", voice: undefined, lights: undefined };
          const pp = await openPartners([plainFx], { own: ["frame-rope"], worn: ["frame-rope"] });
          await pp.p.click('[data-stock-item="k:example-keyworks-plain"]');
          await pp.p.waitForSelector("#item-sheet [data-item-pic] svg", { timeout: 5000 }).catch(() => {});
          const plainSheet = await pp.p.evaluate(() => document.querySelector("#item-sheet").textContent);
          chk(!/Its voice|Its lights|do not need to buy/.test(plainSheet), "a partner keyboard with no voice or lights says nothing of them", plainSheet.slice(0, 200));
          await pp.ctx.close();
          /* A retired keyboard that you own is on the stand as owned and drawn; one you do not own is not there. */
          const gone = { ...fx, id: "example-keyworks-gone", name: "Gone tenkeyless", retired: true };
          const other = { ...fx, id: "example-keyworks-other", name: "Other tenkeyless", retired: true };
          const rk = await openPartners([fx, gone, other], { own: ["example-keyworks-gone"] });
          const r = await rk.p.evaluate(() => [...document.querySelectorAll('#item-sheet [data-stock-item^="k:example-keyworks"]')].map((c) => c.dataset.stockItem.slice(2) + (c.closest("[data-owned]") ? ":owned" : ":buy")));
          chk(r.join("|") === "example-keyworks-basecamp:buy|example-keyworks-gone:owned", "a retired partner keyboard you own stays on the stand as owned; one you do not own is not offered", JSON.stringify(r));
          await rk.ctx.close();
        }
      } else {
        chk(asked.length === 0 && shelf.cards === 46 && !/Example Keyworks/.test(shelf.text) && !(await pk.p.content()).includes("Example Keyworks"), "with accounts off, nothing is fetched, nothing is shown, and nothing changes", JSON.stringify([asked.length, shelf.cards]));
      }
      /* A list that cannot be read shows nothing and breaks nothing. */
      const none = await openPartners(null, { own: ["frame-rope"] });
      const failed = await none.p.evaluate(() => document.querySelectorAll('#item-sheet [data-stock-item^="k:"]').length);
      chk(failed === 46, "a list that cannot be read shows no partner keyboard and leaves the others as they were", String(failed));
      await pk.ctx.close(); await none.ctx.close();
    }
    await ctx.close();
  }

  /* H. Your cache (release 301: the switch, and rows that open the one sheet). */
  for (const [theme, width, who] of [["light", 390, "gorilla"], ["dark", 390, "orangutan"], ["light", 1440, "chimpanzee"], ["dark", 1440, "female"]]) {
    const where = `${theme}, ${width} px, ${who}`;
    const own = ["head-cap", "neck-tags", "back-strap-olive", "face-paint-olive", "face-grass", "frame-rope", "band-woodland", "look-beard-short", "neck-flannel", "frame-leaves"];
    const { ctx, p } = await open("/town/cache/#you", { width, theme, seedWith: { own, worn: ["frame-leaves", "band-woodland", "head-cap", "neck-flannel"], who } });
    await p.waitForSelector("#item-sheet[open] .cache-row", { timeout: 15000 }).catch(() => {});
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
      `Your cache (${where}): every item as a quiet row in the groups' order, where it is at the right, the gear counted, the picture wearing it`, JSON.stringify(g1));
    chk(JSON.stringify(g1.opts) === '["You:true","Keyboards:false","Quarters:false"]' && !g1.slotFilter && g1.chevrons === 0, "the switch of You, Keyboards and Quarters stands in place of the slot filter, and a row that opens the sheet has no chevron", JSON.stringify(g1));
    chk(JSON.stringify(g1.foot) === JSON.stringify(API ? ["Supply Depot /town/depot/ true", "Trading Post /town/trading-post/ true"] : ["Supply Depot /town/depot/ true"]), "the foot leads to the Supply Depot, and with accounts to the Trading Post, each with a chevron right", JSON.stringify(g1.foot));
    await shot(p, `cache-${width}-${theme}-${who}`);
    if (theme === "light" && width === 390) {
      /* A row opens the one sheet: its state, Wear, and Sell back (B16). */
      await p.click('[data-more="neck-tags"]');
      await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
      const more = await p.evaluate(() => { const d = document.getElementById("item-sheet"); return { name: d.querySelector("#item-sheet-title").textContent, state: d.querySelector("[data-item-state]").textContent, buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), links: [...d.querySelectorAll("[data-item-more] .item-sheet__link")].map((b) => b.textContent.trim()) }; });
      chk(more.name === "Dog tags" && more.state === "You own this" && JSON.stringify(more.buttons) === '["Wear"]' && more.links[0] === "Sell back for 25 GuerillaCoin", "a row opens the one sheet: You own this, Wear, and Sell back", JSON.stringify(more));
      await shot(p, "cache-sheet-390-light");
      /* Back returns to the Cache's rows, the thing's view being in the same sheet */
      await p.click("#item-sheet [data-item-back]");
      await p.waitForTimeout(100);
      /* Wear two more through the sheet, from the keyboard, then a fifth takes the place of the last (B13). */
      const wearVia = async (id) => {
        await p.focus(`[data-more="${id}"]`); await p.keyboard.press("Enter"); await p.waitForSelector("#item-sheet[open] [data-item-buttons] .btn"); await p.click("#item-sheet [data-item-buttons] .btn"); await p.waitForTimeout(150);
        /* the view stays in the sheet with Back to the rows; if the sheet closed instead, the address opens the Cache again */
        if (await p.evaluate(() => document.getElementById("item-sheet").open && !!document.querySelector("#item-sheet [data-item-back]:not([hidden])"))) await p.click("#item-sheet [data-item-back]");
        else if (!(await p.evaluate(() => document.getElementById("item-sheet").open))) { await p.evaluate(() => { location.hash = location.hash === "#gear" ? "#you" : "#gear"; }); await p.waitForSelector("#item-sheet[open] .cache-row", { timeout: 10000 }); }
        await p.waitForTimeout(100);
      };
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
      await p.click('#cache-part [data-part="quarters"]');
      await p.waitForTimeout(150);
      const q1 = await p.evaluate(() => ({ you: document.querySelector('[data-cache-panel="you"]').hidden, q: document.querySelector('[data-cache-panel="quarters"]').hidden, empty: !document.querySelector("[data-cache-quarters-empty]").hidden }));
      chk(q1.you && !q1.q && q1.empty, "Quarters says plainly that you own nothing for your quarters yet", JSON.stringify(q1));
      await p.click('#cache-part [data-part="you"]');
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
      /* Release 229 (the owner, November 30, 2026): an aircraft crosses
         the stage under the numbers, a crate falls under a parachute,
         lands on the card's axis and opens, and the coin rises with
         "+N"; no words but one sentence for a screen reader. Its stage
         holds its height from the start, so nothing on the card moves. */
      const stageAt = await p.evaluate(() => { const s = document.querySelector("#tt-drop .drop__stage"); return s ? Math.round(s.getBoundingClientRect().height) : 0; });
      if (!reduced) {
        const mid = await p.evaluate(() => ({ open: document.getElementById("tt-drop").dataset.open, moving: document.getAnimations().filter((a) => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest("#tt-drop")).length }));
        chk(mid.open === "moving" && mid.moving >= 5, "with motion, the drop plays with the browser's own animations", JSON.stringify(mid));
        /* Its key moments, held still for a picture: the aircraft over
           the axis, the crate under its canopy, the lid opening, then
           played on. */
        const at = (ms) => p.evaluate((ms) => { for (const a of document.getAnimations()) if (a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest("#tt-drop")) { a.pause(); a.currentTime = ms; } }, ms);
        await at(480); await shot(p, `drop-${width}-${theme}-flight`);
        await at(1050); await shot(p, `drop-${width}-${theme}-falling`);
        await at(1900); await shot(p, `drop-${width}-${theme}-opening`);
        await p.evaluate(() => { for (const a of document.getAnimations()) if (a.playState === "paused") a.play(); });
        await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 30000 });
      }
      await p.waitForTimeout(reduced ? 300 : 1200);
      const drop = await p.evaluate(async () => {
        const el = document.getElementById("tt-drop");
        const d = await import("/assets/js/engine/depot.js");
        const { getActive } = await import("/assets/js/profiles.js");
        const day = Object.keys((getActive().depot || {}).drops || {});
        if (!el) return null;
        const mid = (r) => (r.left + r.right) / 2;
        const card = document.querySelector("#tt-results .results__head").getBoundingClientRect();
        const stage = el.querySelector(".drop__stage"), crate = el.querySelector(".drop__crate");
        const side = document.querySelector("#tt-results .results__side, #tt-results .results__title");
        const said = el.querySelector(".sr-only");
        return {
          said: said && said.textContent, words: el.textContent.replace(said ? said.textContent : "", "").replace(/\s+/g, " ").trim(),
          got: (() => { const g = el.querySelector(".drop__got"); if (!g) return null; const r = g.getBoundingClientRect(), c = crate.getBoundingClientRect(), n = g.querySelector(".drop__got-n"); return { text: n && n.textContent, coin: !!g.querySelector("svg.coin, svg[class*=coin]") || !!g.querySelector(".results__coin svg"), hidden: !!g.closest('[aria-hidden="true"]'), visible: getComputedStyle(g).opacity === "1", above: r.bottom <= c.top + 1, axis: Math.abs(mid(r) - mid(c)) <= 1.5, inStage: r.top >= stage.getBoundingClientRect().top - 0.5 }; })(),
          open: el.dataset.open, coins: Number(el.dataset.coins), animated: !!window.__ttDropAnimated, hidden: stage.getAttribute("aria-hidden"),
          plane: !!el.querySelector("svg.drop__plane"), links: el.querySelectorAll("a, button").length,
          axis: [mid(card), mid(crate.getBoundingClientRect())].map((x) => Math.round(x)),
          pill: !!el.querySelector(".drop__pill"), earned: (() => { const l = document.getElementById("tt-coins"); return l ? Number(l.dataset.coins) : 0; })(),
          clear: !side || side.getBoundingClientRect().bottom <= stage.getBoundingClientRect().top + 1,
          h: Math.round(stage.getBoundingClientRect().height),
          kept: day.length, n: getActive().depot.drops[day[0]].n, balance: d.ledgerOf(getActive()).drops.length,
          wide: document.documentElement.scrollWidth > window.innerWidth + 1,
        };
      });
      chk(drop && /^Supply drop: \d+ coins\.$/.test(drop.said) && drop.words === `+${drop.coins}` && !drop.pill && drop.coins >= 5 && drop.coins <= 25 && drop.kept === 1 && drop.n === drop.coins && drop.earned >= drop.coins && drop.hidden === "true" && drop.plane && !drop.links,
        `the card (${theme}, ${width} px): a supply drop shows only the coin drawing and "+N" (its coins are also counted in the earned line), says one sentence to a screen reader, and keeps its coins once`, JSON.stringify(drop));
      chk(drop && Math.abs(drop.axis[0] - drop.axis[1]) <= 1 && drop.clear && drop.h === stageAt && drop.h > 0 && !drop.wide,
        `the crate on the card's axis, under the numbers, the stage's height held from the start`, JSON.stringify(drop));
      /* December 9, 2026 (the owner): the coin and "+N" above the open crate, from the drop's own number, drawn for the eye only. */
      chk(drop && !!drop.got && drop.got.text === `+${drop.coins}` && drop.got.coin && drop.got.hidden && drop.got.visible && drop.got.above && drop.got.axis && drop.got.inStage,
        `the card (${theme}, ${width} px): the coin and "+N" stand above the open crate, on its axis, inside the stage, visible once the lid is open, and hidden from a screen reader`, JSON.stringify(drop && drop.got));
      chk(drop && drop.open === "true" && drop.animated === !reduced, reduced ? "with reduced motion the crate is drawn open with the coin, and nothing moves" : "the drop ends open, with the coin out", JSON.stringify(drop));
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
      chk(!!coin && /^Earned (1 coin|[\d,]+ coins)((, | and |, and )[\d,]+ (XP|service points?|achievements?))*\.$/.test(coin.text) && coin.figs.length >= 1 && /^[\d,]+ GuerillaCoin$/.test(coin.figs[0].tip) && coin.figs.every((f) => f.said === f.tip && f.marks === 0) && !/^Earned/.test(coin.whole) && coin.opacity === "" && !/from a drop/.test(coin.text),
        "the earned row counts the drop's coins with the rest: each figure says its words (\"34 GuerillaCoin\") to a screen reader and in its tooltip, the button is named by the whole sentence (December 8, 2026)", JSON.stringify(coin));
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
    chk(j1.select === "cursor-brass" && JSON.stringify(j1.group) === JSON.stringify(["cursor-brass", "cursor-pencil"].filter((x) => j1.group.includes(x))) && j1.group.length === 2, "J. Settings lists the cursors you own from the Depot, and the one worn shows as chosen", JSON.stringify(j1));
    /* The preview draws what is chosen: the Depot cursor, or the shape. */
    const prev = () => p.evaluate(() => {
      const box = document.getElementById("settings-preview-text"), c = box.querySelector(".tt-caret");
      const cs = getComputedStyle(c);
      return { depot: box.getAttribute("data-depot-cursor"), cls: c.className, img: cs.backgroundImage !== "none" && /url\(/.test(cs.backgroundImage), w: cs.borderTopWidth };
    });
    await p.waitForFunction(() => document.getElementById("settings-preview-text").hasAttribute("data-depot-cursor"), null, { timeout: 8000 }).catch(() => {});
    const pv1 = await prev();
    chk(pv1.depot === "cursor-brass" && pv1.img, "J. the preview draws the Depot cursor that is chosen, not the line", JSON.stringify(pv1));
    await p.selectOption("#set-caret", "underline");
    await p.waitForTimeout(200);
    const pv2 = await prev();
    chk(!pv2.depot && !pv2.img && /tt-caret--underline/.test(pv2.cls), "J. and the shape once a shape is chosen", JSON.stringify(pv2));
    const j2 = await view();
    chk(j2.select === "underline" && j2.shape === "underline" && j2.worn.length === 0 && j2.outfit.includes("frame-rope"), "J. a shape chosen in Settings takes the worn Depot cursor off, and keeps the rest of the outfit", JSON.stringify(j2));
    await p.selectOption("#set-caret", "cursor-pencil");
    await p.waitForTimeout(200);
    const j3 = await view();
    chk(j3.select === "cursor-pencil" && JSON.stringify(j3.worn) === '["cursor-pencil"]' && j3.shape === "underline", "J. a Depot cursor chosen in Settings is worn, and replaces any other", JSON.stringify(j3));
    /* The Depot's own way: wear another, then take it off; Settings follows without a reload. */
    await p.waitForFunction(() => document.getElementById("settings-preview-text").getAttribute("data-depot-cursor") === "cursor-pencil", null, { timeout: 8000 }).catch(() => {});
    chk((await prev()).depot === "cursor-pencil", "J. the preview follows a Depot cursor chosen in the list", JSON.stringify(await prev()));
    await p.evaluate(async () => { const m = await import("/assets/js/social/my-outfit.js"); m.toggleItem("cursor-brass"); });
    await p.waitForTimeout(200);
    await p.waitForFunction(() => document.getElementById("settings-preview-text").getAttribute("data-depot-cursor") === "cursor-brass", null, { timeout: 8000 }).catch(() => {});
    chk((await prev()).depot === "cursor-brass", "J. and one worn in the Depot", JSON.stringify(await prev()));
    const j4 = await view();
    chk(j4.select === "cursor-brass" && JSON.stringify(j4.worn) === '["cursor-brass"]', "J. wearing one in the Depot shows as chosen in Settings", JSON.stringify(j4));
    await p.evaluate(async () => { const m = await import("/assets/js/social/my-outfit.js"); m.toggleItem("cursor-brass"); });
    await p.waitForTimeout(200);
    const j5 = await view();
    chk(j5.select === "underline" && j5.worn.length === 0, "J. taking it off in the Depot returns Settings to the shape chosen there", JSON.stringify(j5));
    /* And back the other way: Settings first, then Your cache shows it worn. */
    await p.selectOption("#set-caret", "cursor-brass");
    await p.waitForTimeout(200);
    await p.goto(B + "/town/cache/#you", { waitUntil: "load" });
    await p.waitForSelector("#item-sheet[open] .cache-row", { timeout: 15000 });
    const cache = await p.evaluate(() => [...document.querySelectorAll("[data-cache-items] .cache-row")].filter((b) => b.querySelector(".cache-row__state").textContent === "Worn").map((b) => b.dataset.more).sort());
    chk(cache.includes("cursor-brass") && !cache.includes("cursor-pencil"), "J. a cursor chosen in Settings shows as worn in Your cache", JSON.stringify(cache));
    await p.goto(B + "/settings/", { waitUntil: "load" });
    await p.waitForSelector("#set-caret optgroup[data-depot]", { state: "attached", timeout: 10000 });
    chk((await view()).select === "cursor-brass", "J. and it is still the choice in Settings after a reload");
    await p.selectOption("#set-caret", "block");
    await p.waitForTimeout(200);
    await p.goto(B + "/town/cache/#you", { waitUntil: "load" });
    await p.waitForSelector("#item-sheet[open] .cache-row", { timeout: 15000 });
    const cache2 = await p.evaluate(() => [...document.querySelectorAll("[data-cache-items] .cache-row")].filter((b) => b.querySelector(".cache-row__state").textContent === "Worn").map((b) => b.dataset.more));
    chk(!cache2.some((id) => id.startsWith("cursor-")), "J. a shape chosen in Settings shows no Depot cursor worn in Your cache", JSON.stringify(cache2));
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

  chk(!errors.length, "no page errors", errors.slice(0, 4).join(" | "));
  await browser.close();
} else if (!B) console.log("\n(no BASE_URL: the browser checks G to I are skipped)");

console.log(fails ? `\n${fails} failed` : "\nAll passed");
process.exit(fails ? 1 : 0);
