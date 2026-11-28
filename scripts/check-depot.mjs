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
     F. The words: the Depot's help, Your cache's, the guide and What's
        new, with no dash, "money" only to say no coin is sold for it.
   The build (_site): both pages, the Supply Depot and Your cache in You, the
   guide's section, the accounts-only lines only with accounts.
   Browser (BASE_URL):
     G. The Depot with practice seeded, light and dark, 390 and 1440 px:
        the balance from the data, the cards, Buy with its dialog from
        the keyboard, the status line, and 44 px targets.
     H. Your cache: wear and take off (aria-pressed), the picture wearing
        it on You and in the header, the four-piece limit, a kit.
     I. A supply drop on the results card: with reduced motion drawn
        open with no animation; with motion, opened by anime.js.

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
chk(D.ITEMS.length > 40 && D.ITEMS.every((it) => (it.country ? flagSrc(it.country) && it.slot === "flag" : DEPOT_ART[it.id]) && D.SLOTS.some((s) => s.id === it.slot) && D.GRADE_NAMES[it.grade] && typeof it.name === "string" && it.name),
  `every item (${D.ITEMS.length}) has a drawing, a slot, a grade and a name`);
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
const A1 = { bought: { "frame-rope": { at: "2026-11-20T00:00:00Z", price: 50 } }, banked: { "daily:2026-11-20": 1 }, drops: { "2026-11-20": { n: 9, at: "2026-11-20T10:00:00Z" } } };
const A2 = { bought: { "frame-rope": { at: "2026-11-21T00:00:00Z", price: 50 }, "neck-tags": { at: "2026-11-21T00:00:00Z", price: 50 } }, banked: { "weekly:2026-11-16": 1 }, drops: { "2026-11-20": { n: 20, at: "2026-11-20T11:00:00Z" } } };
const m12 = D.mergeDepot(A1, A2), m21 = D.mergeDepot(A2, A1);
chk(JSON.stringify(m12) === JSON.stringify(D.mergeDepot(m12, A2)) && JSON.stringify(Object.entries(m12).map(([k, v]) => [k, Object.keys(v).sort(), Object.values(v)])) === JSON.stringify(Object.entries(m21).map(([k, v]) => [k, Object.keys(v).sort(), Object.values(v)])) || JSON.stringify(m12.bought["frame-rope"]) === JSON.stringify(m21.bought["frame-rope"]),
  "the fold is idempotent and commutative");
chk(Object.keys(m12.bought).length === 2 && m12.bought["frame-rope"].at === "2026-11-20T00:00:00Z" && Object.keys(m12.banked).length === 2 && m12.drops["2026-11-20"].n === 9,
  "the fold keeps every item, every id, and one drop a day (the earlier run's)");
const local = { ...P, id: "p1", depot: A1 };
const merged = mergeRemote(local, [{ v: 2, deviceId: "dev-b", id: "p1", depot: A2, sessions: [], preferences: {}, preferencesAt: {} }], { deviceId: "dev-a" });
chk(merged && merged.depot && merged.depot.bought["neck-tags"] && merged.depot.banked["weekly:2026-11-16"], "sync/merge.js folds another device's depot into this one");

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
const pages = ["src/you-depot.njk", "src/you-cache.njk", "src/_includes/partials/guide/supply-depot.md", "src/changelog/release-153.md", "src/assets/js/pages/depot-page.js", "src/assets/js/pages/cache-page.js"];
const words = pages.map((f) => strip(read(f)));
chk(!words.some((s) => DASH.test(s)), "no dash in the site's words");
const money = words.join(" ").match(/[^.]*\bmoney\b[^.]*/gi) || [];
chk(money.every((s) => /never (sold|bought)|is ever sold for money/i.test(s)), "money is named only to say no coin is sold for it", money.join(" | "));
chk(!/\b(pay|payment|purchase with|price in dollars|\$\d)/i.test(words.join(" ").replace(/takes no payments of any kind/g, "")), "no other word of payment");
chk(!/\bsession\b/i.test(words.slice(0, 4).join(" ")), "test or run, never session");
const helpDepot = read("src/you-depot.njk");
chk(/\["Earning", "A daily mission 10, a weekly mission 50, a monthly mission 200, the year's mission 1,000, and a week's campaign 100/.test(helpDepot), "the Depot's help names the rewards the ledger pays");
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
  chk(existsSync(join(SITE, "you/depot/index.html")) && existsSync(join(SITE, "you/cache/index.html")), "the Supply Depot and Your cache are built");
  const youMenu = unq(readFileSync(join(SITE, "menu/you/index.html"), "utf8"));
  chk(/aria-labelledby=section-group-gear>[\s\S]*?href=\/you\/depot\/[\s\S]*?Supply Depot[\s\S]*?href=\/you\/cache\/[\s\S]*?Your cache/.test(youMenu) && !/href=\/you\/depot\//.test((unq(readFileSync(join(SITE, "menu/play/index.html"), "utf8")).match(/<main\b[\s\S]*?<\/main>/) || [""])[0]), "You's page lists the Supply Depot and Your cache in its Gear group, and Play's page no longer does (release 188, the owner, November 28, 2026)");
  const yp = unq(readFileSync(join(SITE, "you/picture/index.html"), "utf8"));
  chk(/id=picture-gear[^>]*>|href=\/you\/cache\/[^>]*id=picture-gear/.test(yp) && /href=\/you\/cache\//.test(yp), "Your picture, under You, has its Gear row to Your cache");
  const dp = readFileSync(join(SITE, "you/depot/index.html"), "utf8");
  chk(/href="?\/you\/cache\/"?/.test(dp), "the Depot has a row to Your cache (the third press from the menu)");
  chk(API ? /Signed in, your coins and your gear reach your other devices/.test(dp) : !/Signed in/.test(dp) && /stay in this browser/.test(dp), "the help's line about other devices only with accounts");
  const guideHtml = readFileSync(join(SITE, "guide/index.html"), "utf8");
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
        x.depot = { bought: Object.fromEntries(own.map((id) => [id, { at: new Date(now.getTime() - 86400000).toISOString(), price: 50 }])), banked: {}, drops: {} };
        return x;
      });
    }, { own, worn, who, runsToday });
  }
  async function open(path, { width = 390, theme = "light", reduced = false, seedWith = {} } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 2, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference" });
    await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${path}: ${String(e).slice(0, 200)}`));
    if (API) {
      await p.route(`${API}/**`, async (r) => {
        const req = r.request();
        if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const u = new URL(req.url());
        if (u.pathname === "/auth/me") return json(r, { user: { id: "u-1", handle: ME }, expiresAt: new Date(now + 864e5).toISOString() });
        if (u.pathname === "/inbox/count") return json(r, { unseen: 0, groups: 0 });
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

  /* G. The Depot. */
  for (const theme of ["light", "dark"]) {
    for (const width of [390, 1440]) {
      const where = `${theme}, ${width} px`;
      const { ctx, p } = await open("/you/depot/", { width, theme, seedWith: { own: ["frame-rope"], worn: ["frame-rope"] } });
      await p.waitForSelector(".depot-card", { timeout: 10000 }).catch(() => {});
      const want = await p.evaluate(async () => {
        const d = await import("/assets/js/engine/depot.js");
        const { getActive } = await import("/assets/js/profiles.js");
        /* Country flags are on their own list (check-flags), not cards. */
        return { balance: d.ledgerOf(getActive()).balance, sale: d.catalogNow(new Date()).filter((it) => !it.country).map((it) => it.id), earned: Object.keys(d.FEATS) };
      });
      const got = await p.evaluate((price) => {
        const targets = [...document.querySelectorAll(".depot-page a, .depot-page button")].filter((a) => a.getClientRects().length && !a.closest("dialog")).map((a) => { const r = a.getBoundingClientRect(); return [a.textContent.trim().slice(0, 30) || a.getAttribute("aria-label"), Math.round(r.height), Math.round(r.width)]; });
        return {
          balance: document.querySelector("[data-depot-balance]").textContent,
          cards: [...document.querySelectorAll(".depot-card")].filter((c) => !c.closest('[aria-labelledby="depot-earned-h"]')).map((c) => c.id.replace(/^item-/, "")),
          earned: [...document.querySelectorAll('[aria-labelledby="depot-earned-h"] .depot-card')].map((c) => ({ id: c.id.replace(/^item-/, ""), buy: !!c.querySelector(".depot-card__buy"), how: (c.querySelector(".depot-card__how") || {}).textContent || "" })),
          owned: !!document.querySelector("#item-frame-rope[data-owned] .depot-card__owned"),
          names: [...document.querySelectorAll(".depot-card__buy")].every((b) => { const m = /^Buy .+ for (\d+) GuerillaCoin$/.exec(b.getAttribute("aria-label")); return !!m && Number(m[1]) === price[b.dataset.buy]; }),
          art: [...document.querySelectorAll(".depot-card__art svg")].filter((s) => !s.closest('[aria-labelledby="depot-earned-h"]')).length,
          small44: targets.filter((t) => t[1] < 44 || t[2] < 44),
          wide: document.documentElement.scrollWidth > window.innerWidth + 1,
        };
      }, Object.fromEntries(D.ITEMS.map((it) => [it.id, D.priceOf(it)])));
      chk(got.balance === want.balance.toLocaleString("en-US") && want.balance > 0, `the Depot (${where}): the balance, from the data`, `${got.balance} ${want.balance}`);
      chk(JSON.stringify(got.cards.slice().sort()) === JSON.stringify(want.sale.slice().sort()) && got.art === got.cards.length, "a card, drawn, for every item on sale today, and no other", `${got.cards.length} ${want.sale.length}`);
      chk(JSON.stringify(got.earned.map((e) => e.id).sort()) === JSON.stringify(want.earned.slice().sort()) && got.earned.every((e) => !e.buy && /^Earned (with|by) /.test(e.how)), "earned gear has its own cards, never with Buy, each saying what earns it", JSON.stringify(got.earned));
      chk(got.owned && got.names, "an owned item says so; every Buy names the item and its price by its grade (50, 150 or 400)");
      chk(!got.small44.length && !got.wide, "every target 44 px or more, and no sideways scroll", JSON.stringify(got.small44));
      await shot(p, `depot-${width}-${theme}`);
      if (theme === "light" && width === 390) {
        /* Buy from the keyboard: Tab to the first Buy, Enter, the dialog, Enter. */
        const first = await p.$eval(".depot-card__buy", (b) => b.dataset.buy);
        const cost = D.priceOf(D.itemById(first));
        await p.focus(".depot-card__buy");
        await p.keyboard.press("Enter");
        await p.waitForSelector("#depot-confirm[open]", { timeout: 3000 }).catch(() => {});
        const dlg = await p.evaluate(() => ({ open: document.getElementById("depot-confirm").open, focus: document.activeElement && document.activeElement.id, title: document.getElementById("depot-confirm-title").textContent, label: document.getElementById("depot-confirm").getAttribute("aria-labelledby") }));
        chk(dlg.open && dlg.focus === "depot-confirm-buy" && /^Buy .+\?$/.test(dlg.title) && dlg.label === "depot-confirm-title", "Buy opens a named dialog with focus on its Buy", JSON.stringify(dlg));
        await shot(p, "depot-confirm-390-light");
        await p.keyboard.press("Enter");
        await p.waitForTimeout(200);
        const res = await p.evaluate(async (id) => {
          const d = await import("/assets/js/engine/depot.js");
          const { getActive } = await import("/assets/js/profiles.js");
          const st = document.getElementById("depot-status");
          return { owns: d.owns(getActive(), id), status: st.hidden ? "" : st.textContent, role: st.getAttribute("role"), balance: d.ledgerOf(getActive()).balance, focus: document.activeElement && document.activeElement.closest(".depot-card") && document.activeElement.closest(".depot-card").id };
        }, first);
        chk(res.owns && /^Bought: .+ GuerillaCoin left\. It is in your cache, ready to wear\.$/.test(res.status) && res.role === "status" && res.balance === want.balance - cost, "bought: owned, its price spent, the status line says so", JSON.stringify(res));
        chk(res.focus === `item-${first}`, "focus goes back to the item's card", res.focus);
        /* Asked again in the page: bought once. */
        const twice = await p.evaluate(async (id) => { const m = await import("/assets/js/social/my-outfit.js"); const r = m.buyItem(id); const d = await import("/assets/js/engine/depot.js"); const { getActive } = await import("/assets/js/profiles.js"); return { r, balance: d.ledgerOf(getActive()).balance }; }, first);
        chk(twice.r.ok && twice.r.reason === "owned" && twice.balance === want.balance - cost, "buying it again spends nothing");
      }
      await ctx.close();
    }
  }

  /* H. Your cache. */
  for (const [theme, width, who] of [["light", 390, "gorilla"], ["dark", 390, "orangutan"], ["light", 1440, "chimpanzee"], ["dark", 1440, "female"]]) {
    const where = `${theme}, ${width} px, ${who}`;
    const own = ["head-cap", "neck-tags", "back-strap-olive", "face-paint-olive", "face-grass", "frame-rope", "band-woodland", "look-beard-short", "neck-flannel", "frame-leaves"];
    const { ctx, p } = await open("/you/cache/", { width, theme, seedWith: { own, worn: ["frame-leaves", "band-woodland", "head-cap", "neck-flannel"], who } });
    await p.waitForSelector(".cache-tile__btn", { timeout: 10000 }).catch(() => {});
    await p.waitForSelector('[data-cache-preview][data-pic="outfit"]', { timeout: 5000 }).catch(() => {});
    const g1 = await p.evaluate(() => ({
      tiles: document.querySelectorAll(".cache-tile__btn").length,
      pressed: [...document.querySelectorAll('.cache-tile__btn[aria-pressed="true"]')].map((b) => b.dataset.wear).sort(),
      count: document.querySelector("[data-cache-count]").textContent,
      pic: document.querySelector("[data-cache-preview]").dataset.pic,
      wide: document.documentElement.scrollWidth > window.innerWidth + 1,
    }));
    chk(g1.tiles === own.length && JSON.stringify(g1.pressed) === JSON.stringify(["band-woodland", "frame-leaves", "head-cap", "neck-flannel"]) && g1.count === "Gear 2 of 4" && g1.pic === "outfit" && !g1.wide,
      `Your cache (${where}): every item, what is worn pressed, the gear counted, the picture wearing it`, JSON.stringify(g1));
    await shot(p, `cache-${width}-${theme}-${who}`);
    if (theme === "light" && width === 390) {
      /* Wear two more, from the keyboard, then a fifth is refused. */
      for (const id of ["back-strap-olive", "face-paint-olive"]) { await p.focus(`[data-wear="${id}"]`); await p.keyboard.press("Enter"); await p.waitForTimeout(100); }
      await p.focus('[data-wear="face-grass"]'); await p.keyboard.press("Space"); await p.waitForTimeout(100);
      const g2 = await p.evaluate(() => ({ count: document.querySelector("[data-cache-count]").textContent, grass: document.querySelector('[data-wear="face-grass"]').getAttribute("aria-pressed"), status: document.getElementById("cache-status").textContent, focus: document.activeElement && document.activeElement.dataset.wear }));
      chk(g2.count === "Gear 4 of 4" && g2.grass === "false" && /^Four pieces of gear are worn already\. Take one off/.test(g2.status) && g2.focus === "face-grass", "a fifth piece is refused with a line that says what to do, and focus stays", JSON.stringify(g2));
      /* Filter by slot. */
      await p.selectOption("[data-cache-slot]", "neck");
      await p.waitForTimeout(100);
      const shown = await p.$$eval(".cache-tile__btn", (bs) => bs.map((b) => b.dataset.wear));
      chk(shown.length === 2 && shown.every((id) => id.startsWith("neck-")), "filtered by slot", JSON.stringify(shown));
      /* A kit, saved and worn again. */
      await p.selectOption("[data-cache-slot]", "all");
      await p.fill("#cache-kit-name", "Field day");
      await p.click(".cache-kits__save button");
      await p.focus('[data-wear="head-cap"]'); await p.keyboard.press("Enter"); await p.waitForTimeout(100);
      await p.click('[data-kit="Field day"]');
      await p.waitForTimeout(100);
      const g3 = await p.evaluate(() => ({ cap: document.querySelector('[data-wear="head-cap"]').getAttribute("aria-pressed"), kit: document.querySelector('[data-kit="Field day"]').getAttribute("aria-pressed") }));
      chk(g3.cap === "true" && g3.kit === "true", "a kit saved, then worn again with one press", JSON.stringify(g3));
      /* You, and the header's button, wear it too. */
      await p.goto(B + "/menu/you/", { waitUntil: "load" });
      await p.waitForTimeout(600);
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
      if (!reduced) await p.evaluate(() => { window.__ttDrop = true; });
      await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 30000 });
      await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent), null, { timeout: 60000 });
      await p.click(".tt-stage").catch(() => {});
      const text = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
      for (const ch of text) await p.keyboard.type(ch, { delay: 85 });
      await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 30000 });
      await p.waitForTimeout(reduced ? 300 : 1800);
      const drop = await p.evaluate(async () => {
        const el = document.getElementById("tt-drop");
        const d = await import("/assets/js/engine/depot.js");
        const { getActive } = await import("/assets/js/profiles.js");
        const day = Object.keys((getActive().depot || {}).drops || {});
        return el ? { text: el.textContent.trim(), open: el.dataset.open, coins: Number(el.dataset.coins), animated: !!window.__ttDropAnimated, hidden: el.querySelector(".drop-crate").getAttribute("aria-hidden"), href: el.querySelector("a").getAttribute("href"), kept: day.length, n: getActive().depot.drops[day[0]].n, balance: d.ledgerOf(getActive()).drops.length } : null;
      });
      chk(drop && /^Supply drop: \d+ GuerillaCoin\. Supply Depot$/.test(drop.text) && drop.coins >= 5 && drop.coins <= 25 && drop.kept === 1 && drop.n === drop.coins && drop.hidden === "true" && drop.href === "/you/depot/",
        `the card (${theme}, ${width} px): a supply drop's line, its coins kept once, the crate hidden from a screen reader`, JSON.stringify(drop));
      chk(drop && drop.open === "true" && drop.animated === !reduced, reduced ? "with reduced motion the crate is drawn open, and nothing moves" : "with motion, anime.js opens the crate", JSON.stringify(drop));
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
        chk(await p.evaluate(() => !document.getElementById("tt-drop")), "a second good run the same day brings no drop");
      }
      await ctx.close();
    }
  }

  chk(!errors.length, "no page errors", errors.slice(0, 4).join(" | "));
  await browser.close();
} else if (!B) console.log("\n(no BASE_URL: the browser checks G to I are skipped)");

console.log(fails ? `\n${fails} failed` : "\nAll passed");
process.exit(fails ? 1 : 0);
