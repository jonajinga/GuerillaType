/* Your quarters (plans/quarters.md, phase Q1).

   Node:
     A. The drawings in the site are the approved ones: the art copy,
        the catalog and the tokens are current (scripts/quarters-art.mjs).
     B. The rules (engine/quarters.js): the steps and their prices, a
        step needs coins and its achievements, asking twice builds or
        buys once, the Depot's ledger counts every quarters purchase at
        the table's price, places hold only what is owned and belongs
        there, sync keeps every purchase from either device.
     C. The build: the page, its menu row, its help in both builds.
   Browser (BASE_URL), in the build served there, accounts on or off:
     D. /you/room/ in light and dark at 390 and 1280 px: no console
        error, the room drawn and named, Build the Hut works and stays.
     E. The Supply Depot sells quarters beside the gear, a section a
        place, the kinds and the styles; a thing bought there is placed in the
        room through its row's sheet, from the keyboard, and the room's
        name says so; Escape gives the focus back to the row.
     F. Reduced motion: nothing in a drawing moves.
     G. At 360 px every row, label, button and caption shows all its
        words, wrapping rather than cut off.
     Release 230: the choice sheets are grids of picture cards (D and
        E check the Kind's and the shelf's); an empty place shows what
        the Depot sells for it and a button there; Hide spots.
   The living sky (QW2, quarters/sky.js):
     I. Node: the moon's phase on published dates, counted here again
        from a known new moon and the synodic month; dawn, day, dusk and
        night at their hours on a fixed date in a fixed time zone.
     J. Browser: the sky at four hours (?qtime, ?qdate), the moon's phase
        on three dates, the window's sky inside at night, a shooting star
        at night, motion paused while the page is hidden or the scene
        is off screen, and a still frame with reduced motion.

   With site.quarters.shown off (put away on December 20, 2026) the build is
   read for the switch (<meta name="gt-quarters">): the room's own tests
   (C's room page, D to J) are skipped, and the gate checks instead that
   /you/room/ is the small away page: its line, its link to You, noindex,
   no room script or style, out of the sitemap, and that no menu or page
   leads to it (section C, and the browser's section K).

   Run: node scripts/check-quarters.mjs
        BASE_URL=http://127.0.0.1:8880 node scripts/check-quarters.mjs */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as Q from "../src/assets/js/engine/quarters.js";
import * as D from "../src/assets/js/engine/depot.js";
import { mergeDepot } from "../src/assets/js/engine/depot.js";
import { expected } from "./quarters-art.mjs";
import { PLACE_FROM as R_PLACE_FROM } from "../art/quarters/room.mjs";
const QP0 = await import("../src/assets/js/engine/quarters-public.js");
import { QUARTERS_SHOWN, quartersInBuilt } from "./lib/help-switch.mjs";
const NAV = (await import("../src/_data/navigation.js")).default;

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let fails = 0, passes = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && extra !== "" && extra != null ? "  " + String(extra).slice(0, 400) : ""}`);
  if (ok) passes++; else fails++;
};

/* ---------------------------------------------------------------- A */
console.log("\n## A. The drawings and the catalog");
const files = await expected();
const stale = Object.entries(files).filter(([p, t]) => !existsSync(p) || readFileSync(p, "utf8") !== t).map(([p]) => p.replace(ROOT + "/", ""));
chk(!stale.length, "the site's drawing code, catalog and tokens are art/quarters's own, current (node scripts/quarters-art.mjs)", stale.join(", "));
/* The copy is checked current above, so its source draws the same. */
const I = await import("../art/quarters/items.mjs").catch((e) => ({ err: e }));
const RM = await import("../art/quarters/room.mjs").catch((e) => ({ err: e }));
/* the wallpapers and floorings are drawn by the room itself (release 288) */
const FINISHES = RM.err ? [] : [...RM.WALLPAPERS, ...RM.FLOORINGS];
chk(!I.err && !RM.err && Q.THINGS.filter((t) => t.kind !== "pet" && t.kind !== "home").every((t) => [...I.ITEMS, ...FINISHES].some((it) => it.id === t.id && it.place === t.place)), "every thing on sale has its drawing, in its place", I.err || RM.err);
chk(Q.THINGS.length >= 50 && Q.THINGS.every((t) => ["standard", "rare", "unique"].includes(t.grade) || (t.kind === "pet" && t.earn)), `Standard, Rare and Unique things, all sold but three earned pets (D1): ${Q.THINGS.length}`);
chk(!Q.THINGS.some((t) => t.id === "desk-lamp"), "the desk lamp comes with the desk and is not sold (the owner, November 28, 2026)");
chk(!Q.THINGS.some((t) => /beret/i.test(t.id + t.name)), "no beret among quarters things");
const css = readFileSync(join(ROOT, "src/assets/css/partials/pages/quarters-art.css"), "utf8");
chk(/prefers-reduced-motion:reduce\)\{\.qart \*\{animation:none!important\}/.test(css), "the drawings' motion stops when the device asks for less");
chk(/\.qart\{--q-ink:var\(--fg-0\);--q-paper:var\(--bg-0\)/.test(css) && /\[data-theme="dark"\]/.test(css), "ink and paper are the theme's, and a dark theme takes the dark tones");

/* ---------------------------------------------------------------- B */
console.log("\n## B. The rules");
const NOW = new Date(2026, 10, 23, 15);
const day = (n) => { const d = new Date(2026, 10, 23 - n, 10); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
function practice(days = 21) {
  const p = { id: "p1", preferences: {}, daily: {}, sessions: [], achievements: [], lifetime: { sessions: 0 } };
  for (let n = days; n >= 0; n--) {
    p.daily[day(n)] = { sessions: 6, timeMs: 20 * 60000, chars: 6000 };
    for (let k = 0; k < 6; k++) p.sessions.unshift({ id: `s${n}_${k}`, at: new Date(2026, 10, 23 - n, 10, k).toISOString(), mode: "time", wpm: 60 + k, acc: 97, chars: 300 });
  }
  p.lifetime.sessions = p.sessions.length;
  return p;
}
const fresh = { id: "p0", preferences: {}, daily: {}, sessions: [] };
chk(Q.stepOf(fresh) === 0 && Q.nextOf(fresh, 10000) === null, "no step before the first run");
const P = practice();
chk(Q.stepOf(P) === 1, "the Tent from the first run (decision 2)");
chk(Q.STEPS.map((s) => s.coins).join() === "0,250,1000,3000,8000" && Q.STEPS.map((s) => s.trophies).join() === "1,3,4,6,8" && Q.STEPS.map((s) => s.books).join() === "3,8,14,22,30", "the steps' coins, trophies and books are the board's (decisions 2 and 4)");
const bal = D.ledgerOf(P, NOW).balance;
chk(bal >= 250, `three weeks of missions earn enough for the Hut (${bal})`);
chk(Q.build(P, bal, NOW).reason === "needs", "the Hut needs Ten days of practice, not coins alone");
const P1 = { ...P, achievements: ["days-10"] };
/* The achievement pays 10 coins itself (release 206), so the balance to
   spend from is P1's. */
const bal1 = D.ledgerOf(P1, NOW).balance;
chk(bal1 === bal + 10, "Ten days of practice, an achievement, adds its 10 coins", `${bal} ${bal1}`);
const b1 = Q.build(P1, bal1, NOW);
chk(b1.ok && Q.stepOf(b1.profile) === 2 && D.ledgerOf(b1.profile, NOW).balance === bal1 - 250, "Build the Hut: 250 coins spent once, step 2");
chk(Q.build(b1.profile, D.ledgerOf(b1.profile, NOW).balance, NOW).reason === "needs", "the Bungalow waits for its practice");
chk(Q.build({ ...P, achievements: ["days-10"] }, 100, NOW).reason === "short", "too few coins: nothing is built");
const t = Q.THINGS.find((x) => x.grade === "rare");
const r1 = Q.buyThing(b1.profile, t.id, D.ledgerOf(b1.profile, NOW).balance, NOW);
const r2 = Q.buyThing(r1.profile, t.id, D.ledgerOf(r1.profile, NOW).balance, NOW);
chk(r1.ok && r2.ok && r2.reason === "owned" && D.ledgerOf(r2.profile, NOW).balance === bal1 - 250 - 150, "a Rare thing costs 150, and asking twice buys once");
const tamper = { ...r2.profile, depot: { ...r2.profile.depot, bought: { ...r2.profile.depot.bought, [`q:${t.id}`]: { at: "x", price: 1 } } } };
chk(D.ledgerOf(tamper, NOW).balance === bal1 - 251, "the browser's ledger counts the price its record says was paid (release 612b)");
{
  const { importPlan } = await import("../src/assets/js/engine/trading-post.js");
  const paid = importPlan({ bought: tamper.depot.bought, earned: ["annual:2026"] }, +NOW);
  chk(paid.spent === 400 && paid.coins === 600, "the account service's price is always the table's, never the profile's", JSON.stringify([paid.spent, paid.coins]));
}
chk(D.ownedIds(r2.profile).every((id) => !id.startsWith("q:")) && !D.ownedIds(r2.profile).length, "quarters things are not gear: your items and Trades never see them");
const placed = { ...r2.profile, preferences: { quarters: Q.setPlace(r2.profile, t.place, t.id) } };
chk(Q.placesOf(placed)[t.place] === t.id, "a thing you own stands in its place");
const other = Q.THINGS.find((x) => x.place !== t.place);
chk(Q.setPlace(placed, t.place, other.id) === null && Q.setPlace(placed, other.place, other.id) === null, "a thing stands only in its own place, and only once owned");
chk(!Q.placesOf({ ...placed, preferences: { quarters: { places: { [other.place]: other.id } } } })[other.place], "a place naming a thing not owned shows nothing");
const A = r2.profile.depot, Bdev = { bought: { "q:step-2": { at: "2026-11-20T00:00:00.000Z", price: 250 }, "q:floor-rug-red": { at: "2026-11-21T00:00:00.000Z", price: 50 } } };
const m = mergeDepot(A, Bdev);
chk(m.bought[`q:${t.id}`] && m.bought["q:floor-rug-red"] && m.bought["q:step-2"].at === "2026-11-20T00:00:00.000Z", "sync keeps every purchase from either device, the earlier kept");
chk(Q.typedOn(P, day(0)) && !Q.typedOn(P, "2026-01-01"), "the lamp knows a day you typed");
/* Q2: kinds and styles (decisions 49 to 58). */
chk(Q.KINDS.length === 13 && Q.KINDS.filter((k) => k.grade === "rare").map((k) => k.id).sort().join() === "boat,desert,mountain,tree" && Q.KINDS.filter((k) => k.grade === "unique").length === 6
  && Q.KINDS.filter((k) => k.grade === "revolutionary").map((k) => `${k.id}:${k.earn}`).sort().join() === "airship:wpm-100,sub:streak-365" && Q.KINDS.every((k) => k.steps.length === 5), "thirteen kinds, five steps each, at the grades of decision 53, the Airship and the Submarine earned");
chk(Q.STYLES.length === 12 && Q.STYLES.every((s) => s.step >= 1 && s.step <= 5) && Q.STYLES.find((s) => s.id === "style-lighthouse-hq").earn === "days-250", "twelve styles of the field quarters' steps (decision 57)");
const K0 = { ...b1.profile, preferences: { quarters: { kind: "tree" } } };
chk(Q.kindOf(K0).id === "field" && Q.kindOf({ ...K0, achievements: ["wpm-100"], preferences: { quarters: { kind: "airship" } } }).id === "airship", "a kind not had shows the field quarters; an earned one is yours");
const balK = D.ledgerOf(b1.profile, NOW).balance;
const kb1 = Q.buyLook(b1.profile, "kind-tree", balK, NOW), kb2 = Q.buyLook(kb1.profile, "kind-tree", balK - 150, NOW);
chk(kb1.ok && kb2.reason === "owned" && D.ledgerOf(kb2.profile, NOW).balance === balK - 150 && Q.buyLook(b1.profile, "kind-airship", 9999, NOW).reason === "not-sold", "a Rare kind costs 150 once; a Revolutionary one is never sold");
const lived = { ...kb2.profile, preferences: { quarters: Q.setKind(kb2.profile, "tree") } };
chk(Q.kindOf(lived).id === "tree" && Q.stepOf(lived) === Q.stepOf(kb2.profile), "changing kind keeps every step (decision 50)");
const sb = Q.buyLook(kb2.profile, "style-treehut", 999, NOW);
const styled = { ...sb.profile, preferences: { quarters: Q.setStyle(sb.profile, 2, "style-treehut") } };
chk(sb.ok && Q.styleOf(styled, 2).id === "style-treehut" && Q.setStyle(sb.profile, 3, "style-treehut") === null && Q.styleOf({ ...styled, preferences: { quarters: { ...styled.preferences.quarters, kind: "tree" } } }, 2) === null, "a style is for its own step of the field quarters only");
chk(Q.OUTSIDE.map((p) => p.id).join() === "door,roof,yard,flag" && !Q.THINGS.some((t) => t.place === "flag") && Q.THINGS.some((t) => t.place === "door") && Q.THINGS.some((t) => t.id === "roof-gorilla" && t.place === "roof" && t.grade === "unique"), "Door, Roof and Yard are sold, the gorilla vane among them now that the master mark is in the site (release 194); the Country flag sells nothing (release 240)");
const kitSite = readFileSync(join(ROOT, "src/assets/js/quarters/art/kit.js"), "utf8");
chk(/markSvg as SITE_MARK/.test(kitSite) && !/phase0\/mark/.test(kitSite), "the site's vane cuts the site's own mark (lib/og/picture.js markSvg), not the art's file");
const qp2 = (await import("../src/assets/js/engine/trading-post.js")).importPlan({ bought: { "q:kind-tree": {}, "q:style-treehut": {} }, earned: ["annual:2026"] });
chk(qp2.spent === 150 + 50, "Trades' import counts a kind and a style as spent too");
const qpage = readFileSync(join(ROOT, "src/assets/js/pages/quarters-page.js"), "utf8");
const dpage = readFileSync(join(ROOT, "src/assets/js/panels/depot.js"), "utf8");
const dq = readFileSync(join(ROOT, "src/assets/js/panels/depot-quarters.js"), "utf8");
chk(/keptPurse\(\)/.test(qpage) && /buyQuartersHere\(`\$\{PREFIX\}step-/.test(qpage) && /buyQuartersHere\(PREFIX \+ e\.key\)/.test(dq) && !/wait for a later release/.test(qpage + dpage),
  "while Trades keeps an account's coins, a step, a kind, a style and a thing are bought through the account service (Q2b)");
/* The Depot sells everything for quarters beside the gear (the owner,
   November 29, 2026); Your quarters builds a step and buys nothing else,
   and the price is only ever the tables'. */
chk(!/buyQuartersLook|buyQuartersThing|data-buy-look/.test(qpage) && /buyQuartersLook/.test(dq) && /buyQuartersThing/.test(dq) && /priceOfKey\(PREFIX \+ e\.key\)/.test(dq) && !/PRICES\[/.test(dq + qpage),
  "things, kinds and styles are bought in the Shop alone, at the tables' price; Your room builds the steps");
const kb = { ...r2.profile, preferences: { quarters: { places: { keyboard: "kb-test" } } } };
chk(!Q.placesOf(kb, []).keyboard && Q.placesOf(kb, ["kb-test"]).keyboard === "kb-test" && Q.setPlace(kb, "keyboard", "kb-other", ["kb-test"]) === null, "the Keyboard place holds only a keyboard owned in the Shop (the owner, November 28, 2026)");
/* The desk draws the active build (release K7): the parts it wears over the keyboard's own, and a board of the site's own where none is chosen. */
{
  const PT = await import("../src/assets/js/keyboards/parts.js");
  const PB = await import("../src/assets/js/keyboards/public-build.js");
  const base = { id: "kb-x", form: "60", keycaps: { colorway: "retro" }, case: { material: "graphite" }, cable: "red" };
  const dressed = PT.wearDef(base, { keycaps: "olive", case: "walnut", profile: "round", artisan: "gorilla", rest: "leather", mat: "navy" });
  chk(dressed.keycaps.colorway === "olive" && dressed.case.material === "walnut" && dressed.profile === "round" && dressed.artisan.shape === "gorilla" && dressed.rest === "leather" && dressed.mat === "navy" && dressed.cable === "red" && dressed.id === "kb-x", "the desk keyboard wears the build's parts over its own, and keeps what the build does not wear");
  chk(JSON.stringify(PT.wearDef(base, {})) === JSON.stringify(base) && base.keycaps.colorway === "retro", "a build that wears nothing leaves the keyboard as it was, and the definition is not changed");
  const pub = PB.cleanPublicBuild({ name: "Everyday", settings: {}, parts: ["keyboard-caps-olive"] }, PT.partOf);
  chk(PT.wornOf(PB.buildOfPublic(pub), new Set(pub.parts)).values.keycaps === "olive", "a build on a public page wears the parts its summary names");
  const mine = QP0.withQuarters({ show: { keyboard: true, quarters: false } }, { preferences: { keyboard: { active: "b1", builds: [{ id: "b1", name: "Sprint", parts: [], settings: { feel: "linear" } }] } } });
  chk(mine.build && mine.build.name === "Sprint", "the summary carries the active build while Show my keyboard is on");
  chk(QP0.withQuarters({ show: { keyboard: false } }, { preferences: { keyboard: { active: "b1", builds: [{ id: "b1", name: "Sprint", parts: [], settings: {} }] } } }).build === undefined && QP0.withQuarters({ show: { keyboard: true } }, { preferences: {} }).build === undefined, "and not while it is off, nor for a person who made no build");
}

/* The Country flag place (release 240): the flag worn, free and up from
   the first wear; Nothing keeps it down through other choices; the
   public part carries it, and the account service accepts it. */
{
  const worn = { ...r2.profile, preferences: { outfit: ["flag-cc-fr"] }, depot: { ...r2.profile.depot, bought: { ...r2.profile.depot.bought, "flag-cc-fr": { at: "2026-11-20T00:00:00.000Z", price: 50 } } } };
  const cc = D.countryWorn(worn);
  const off = { ...worn, preferences: { ...worn.preferences, quarters: Q.setPlace(worn, "flag", null, [], cc) } };
  const off2 = { ...off, preferences: { ...off.preferences, quarters: Q.setPlace(off, t.place, t.id, [], cc) } };
  chk(cc === "fr" && Q.placesOf(worn, [], cc).flag === "flag-cc-fr" && !Q.placesOf(worn, [], "").flag && !Q.placesOf(off, [], cc).flag && !Q.placesOf(off2, [], cc).flag && Q.placesOf(off2, [], cc)[t.place] === t.id
    && Q.setPlace(worn, "flag", "flag-cc-de", [], cc) === null && Q.placesOf({ ...off, preferences: { ...off.preferences, quarters: Q.setPlace(off, "flag", "flag-cc-fr", [], cc) } }, [], cc).flag === "flag-cc-fr",
  "the Country flag flies the flag worn, free and up from the first wear; Nothing keeps it down until it is put up again");
  const QPf = await import("../src/assets/js/engine/quarters-public.js");
  chk((QPf.quartersPart({ ...worn, lifetime: { sessions: 1 } }) || { places: {} }).places.flag === "flag-cc-fr" && /FLAG_PLACE \? \/\^flag-cc-\[a-z\]\{2\}\$\/\.test\(id\)/.test(readFileSync(join(ROOT, "workers/api/src/profile/routes.ts"), "utf8")),
    "the public part carries the country flag, and the account service accepts a Shop country flag there");
}

/* The Art place (release 253; the owner, November 30, 2026): the site's
   pictures in a frame, changing on their own. Six frames, the plain wood
   one free and everyone's, the rest at the quarters' grades; the place is
   one object; the piece up comes from the time and the list alone. */
{
  const QA = await import("../src/assets/js/engine/quarters-art.js");
  const F = Q.FRAMES;
  chk(F.length === 6 && F.filter((f) => f.grade === "free").map((f) => f.id).join() === Q.FREE_FRAME && ["standard", "rare", "unique"].every((g) => F.some((f) => f.grade === g))
    && F.every((f) => f.grade === "free" ? Q.priceOfKey(`q:${f.id}`) === null : Q.priceOfKey(`q:${f.id}`) === Q.PRICES[f.grade]), "six frames: the plain wood frame free, the rest Standard, Rare and Unique at the tables' prices", F.map((f) => `${f.id}:${Q.priceOfKey(`q:${f.id}`)}`).join());
  const base = { ...r2.profile };
  const fb1 = Q.buyFrame(base, "frame-gilt", 1000, NOW), fb2 = Q.buyFrame(fb1.profile, "frame-gilt", 600, NOW);
  chk(Q.ownsFrame(base, Q.FREE_FRAME) && !Q.ownsFrame(base, "frame-gilt") && fb1.ok && fb2.reason === "owned" && Q.buyFrame(base, Q.FREE_FRAME, 1000, NOW).reason === "owned" && Q.buyFrame(base, "frame-oak", 10, NOW).reason === "short"
    && Q.spentOf(fb2.profile) === Q.spentOf(base) + 400, "a frame is bought once, at its price, and the free one is everyone's already");
  const qp3 = (await import("../src/assets/js/engine/trading-post.js")).importPlan({ bought: { "q:frame-oak": {}, "q:frame-wood": {} }, earned: ["annual:2026"] });
  chk(qp3.spent === 50, "Trades' import counts a frame bought, never the free one", qp3.spent);
  chk(Q.PLACES.some((pl) => pl.id === "art" && pl.name === "Art") && R_PLACE_FROM.art === 2, "the Art place is a place of the room, shown from the Hut");
  const ids = QA.ART_PIECES.map((b) => b.id);
  const set = Q.setArt(fb2.profile, { pieces: [ids[0], "nope", ids[1], ids[0]], frame: "frame-gilt", every: "hour" }, QA.isPiece);
  const withArt = { ...fb2.profile, preferences: { quarters: set } };
  chk(JSON.stringify(QA.myArt(withArt)) === JSON.stringify({ pieces: [ids[0], ids[1]], frame: "frame-gilt", every: "hour" }) && Q.setArt(base, { frame: "frame-gilt" }) === null, "the place keeps the site's pictures, each once, and a frame owned", JSON.stringify(set));
  chk(JSON.stringify(Q.artOf({ preferences: { quarters: { places: { art: { pieces: ids.slice(0, 70) } } } } }).pieces) === JSON.stringify(ids.slice(0, Q.ART_MAX)) && Q.ART_MAX === 50 && Q.artOf({}).every === "day" && Q.artOf({}).frame === Q.FREE_FRAME, "at most 50 pictures; every feature starts on: the art changes each day, in the free frame, until changed");
  const moved = { ...withArt, preferences: { quarters: Q.setPlace(withArt, t.place, t.id) } };
  chk(JSON.stringify(moved.preferences.quarters.places.art) === JSON.stringify(set.places.art) && !("art" in Q.placesOf(withArt)) && Q.setPlace(withArt, "art", ids[0]) === null, "placing a thing elsewhere leaves the art as it was; the Art place is changed only as a whole");
  const art3 = { pieces: ["a", "b", "c"], every: "hour" };
  const h0 = new Date(2026, 10, 30, 9, 5), h1 = new Date(2026, 10, 30, 9, 55), h2 = new Date(2026, 10, 30, 10, 1);
  chk(Q.artIndex(art3, h0) === Q.artIndex(art3, h1) && Q.artIndex(art3, h2) === (Q.artIndex(art3, h1) + 1) % 3 && Q.artIndex({ ...art3, every: "never" }, h2) === 0 && Q.artIndex({ pieces: [] }, h2) === -1
    && Q.artIndex({ ...art3, every: "day" }, h0) === Q.artIndex({ ...art3, every: "day" }, new Date(2026, 10, 30, 23, 59)) && Q.artIndex({ ...art3, every: "day" }, new Date(2026, 11, 1, 0, 1)) === (Q.artIndex({ ...art3, every: "day" }, h0) + 1) % 3
    && Q.artIndex({ ...art3, every: "visit" }, h2, h0) === Q.artIndex({ ...art3, every: "visit" }, h1, h0) && Q.artChangesIn(art3, h1) === 5 * 60000 && Q.artChangesIn({ ...art3, every: "visit" }, h1) === null,
  "the piece up comes from the time and the list alone, so two tabs agree: by the hour, the day, the visit, and Never the first");
  const pub = QP0.quartersPart({ ...withArt, lifetime: { sessions: 3 } });
  chk(pub && JSON.stringify(pub.places.art) === JSON.stringify(set.places.art) && !("art" in (QP0.quartersPart({ ...base, lifetime: { sessions: 3 } }) || { places: {} }).places), "the public part carries the Art place whole, and nothing when no picture is chosen", JSON.stringify(pub && pub.places));
  chk(/if \(pl\.id === ART_PLACE\)/.test(readFileSync(join(ROOT, "workers/api/src/profile/routes.ts"), "utf8")) && /cleanArt\(id\)/.test(readFileSync(join(ROOT, "workers/api/src/profile/routes.ts"), "utf8")), "the account service keeps only the site's pictures and frames in the Art place (its tests: workers/api/test/profile.test.ts)");
  chk(/buyQuartersFrame/.test(dq) && !/buyQuartersFrame/.test(qpage), "frames are bought in the Shop alone, beside the things");
}

/* Q2b: your quarters on your public page (decisions 10, 11, 19, 26). */
const QP = await import("../src/assets/js/engine/quarters-public.js");
const PS = await import("../src/assets/js/engine/public-summary.js");
const pubP = { ...styled, lifetime: { sessions: 4, lastDay: "2026-11-28" }, preferences: { ...styled.preferences, quarters: { ...styled.preferences.quarters, places: { shelf: "shelf-brass", floor: "nope" } } } };
const part = QP.quartersPart(pubP);
chk(part && part.step === Q.stepOf(pubP) && part.kind === "field" && part.style === "style-treehut" && part.day === "2026-11-28" && Object.values(part.places).every((id) => typeof id === "string" && Q.thingById(id)), "the public part is the step, the kind, the style, what stands in each place and the days, as ids", JSON.stringify(part));
chk(QP.quartersPart({ preferences: {} }) === null && PS.SHOW_PARTS.includes("quarters") && PS.showOf({}).quarters === true, "no part before the tent; Show my room is a part, on from the start");
const sumOn = QP.withQuarters(PS.buildSummary(pubP), pubP), sumOff = QP.withQuarters(PS.buildSummary({ ...pubP, preferences: { ...pubP.preferences, publicShow: { quarters: false } } }), pubP);
chk(sumOn.quarters && !("quarters" in sumOff) && !("quarters" in PS.buildSummary(pubP)), "sent only while Show my room is on, and added by sync/publish.js, not by the summary every page loads");
chk(/withQuarters\(buildSummary\(p, now\), p\)/.test(readFileSync(join(ROOT, "src/assets/js/sync/publish.js"), "utf8")) && !/quarters/.test(readFileSync(join(ROOT, "src/assets/js/engine/public-summary.js"), "utf8").split("\n").filter((l) => /^import/.test(l)).join()), "the publisher adds the part; public-summary.js imports nothing of the quarters");
const youPageSrc = readFileSync(join(ROOT, "src/you-page.njk"), "utf8"), privacySrc = readFileSync(join(ROOT, "src/privacy.md"), "utf8");
chk(/Show my room<\/span><span class="switch"><input type="checkbox" data-pub-part="quarters">/.test(youPageSrc) && /Show my room, on Your public page, turns the room off/.test(privacySrc), "Your public page has the switch, and the privacy page says how to turn it off");
const routesTs = readFileSync(join(ROOT, "workers/api/src/profile/routes.ts"), "utf8"), tpTs = readFileSync(join(ROOT, "workers/api/src/social/trading-post.ts"), "utf8");
const mig74 = existsSync(join(ROOT, "workers/api/migrations/0074_trade_quarters.sql")) ? readFileSync(join(ROOT, "workers/api/migrations/0074_trade_quarters.sql"), "utf8") : "";
chk(/"quarters", "keyboard"(, "[a-z]+")*\] as const/.test(routesTs) && /cleanQuarters/.test(routesTs) && /CREATE TABLE IF NOT EXISTS trade_quarters/.test(mig74) && !/DROP|ALTER/i.test(mig74.replace(/--.*$/gm, "")) && /export async function buyQuarters/.test(tpTs), "the account service checks the part, and learns quarters purchases in migration 0074 (additive)");

/* With Your room put away (site.quarters.shown false; December 20, 2026):
   its address answers with a title, one line and a link to You, and nothing
   in the build leads to it. */
function awayBuild(built, unq, you) {
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (["assets", "og", "data"].includes(e.name) && dir === SITE ? [] : walk(join(dir, e.name))) : /\.html$/.test(e.name) ? [join(dir, e.name)] : []));
  if (!built) return;
  const page = readFileSync(join(SITE, "you/room/index.html"), "utf8");
  const main = unq(page);
  const text = page.replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  chk(/<h1\b[^>]*>Your room<\/h1>/.test(page) && /Your room is away for a while as I rework it\. Everything you own stays yours\./.test(text), "the away page has its title and its one line");
  chk(/href=\/menu\/you\/[ >]/.test(main), "the away page links back to You (/menu/you/)");
  /* The minifier may write content before name, so either order counts. */
  chk(/<meta\b(?=[^>]*name=["']?robots["']?)(?=[^>]*content=["']?[^"'>]*noindex)[^>]*>/i.test(page), "the away page carries noindex");
  chk(!/quarters-page\.js|data-quarters|quarters\/art|quarters-art|assets\/css\/page-profile\.css/.test(page), "the away page loads none of the room's scripts or styles");
  const sitemap = existsSync(join(SITE, "sitemap.xml")) ? readFileSync(join(SITE, "sitemap.xml"), "utf8") : "";
  chk(sitemap !== "" && !/\/you\/room\//.test(sitemap), "the away page is out of the sitemap");
  const search = existsSync(join(SITE, "data/search-pages.json")) ? readFileSync(join(SITE, "data/search-pages.json"), "utf8") : "";
  chk(search !== "" && !/\/you\/room\/|Your room/.test(search), "the site search does not list it");
  chk(!/\/you\/room\//.test(you) && !/Your room/.test(you.replace(/<script[\s\S]*?<\/script>/g, "")), "You's section page names no room");
  /* The group's line is data the menus read (src/_data/navigation.js),
     not words drawn on You's page, so it is read from there, in the build
     the gate was started for (GT_ACCOUNTS). */
  const gear = NAV.sections.flatMap((x) => x.groups).find((g) => g.id === "gear");
  chk(!!gear && /^(Shop, keyboards, your items, and Trades|The Shop, keyboards, and your items)$/.test(gear.line) && !gear.items.some((i) => i.href === "/you/room/"), "the Gear group's line is true with no room, and the group has no room link", gear && gear.line);
  /* Keyboards takes the room's row (December 21, 2026), and opens the Shop at its Keyboards part. */
  const kb = gear ? gear.items.filter((i) => i.label === "Keyboards") : [];
  chk(kb.length === 1 && kb[0].href === "/you/shop/#keyboards" && kb[0].icon === "keyboards", "Gear has one Keyboards row, with the Keyboards icon, that opens the Shop at its Keyboards part", JSON.stringify(kb));
  const linking = walk(SITE).filter((f) => !f.endsWith("/you/room/index.html") && /href=["']?\/you\/room\//.test(readFileSync(f, "utf8"))).map((f) => f.replace(SITE, ""));
  chk(!linking.length, "no built page links to /you/room/", linking.slice(0, 5).join(", "));
  const u = join(SITE, "u/index.html");
  if (existsSync(u)) {
    const h = readFileSync(u, "utf8");
    chk(!/data-u-part="?quarters/.test(h) && !/id="?u-quarters/.test(h) && />Trophies</.test(h) && />Reading</.test(h) && !/Trophy shelf|Library shelf/.test(h), "a public page has no room section, and its trophies and reading rows carry their plain headings");
  }
}

/* ---------------------------------------------------------------- C */
const built = existsSync(join(SITE, "you/room/index.html"));
let API = null;
/* Your room's switch, read from the built site (QUARTERS_SHOWN with no build). */
const QON = existsSync(join(SITE, "index.html")) ? quartersInBuilt(readFileSync(join(SITE, "index.html"), "utf8")) : QUARTERS_SHOWN;
if (existsSync(join(SITE, "index.html"))) {
  console.log(`\n## C. The build (Your room ${QON ? "shown" : "put away"})`);
  /* The switch's words must be run, not printed: a tag inside a string of
     a {% set %} list is written out as it stands (seen while building the
     switch, December 20, 2026). */
  const raw = ["you/shop", "you/items", "you/pay", "you/room", "you/trades", "you", "u", "menu/you", "privacy", "guide"].map((d) => join(SITE, d, "index.html")).filter((f) => existsSync(f) && /\{%|%\}|\{\{|\}\}/.test(readFileSync(f, "utf8").replace(/<script\b[\s\S]*?<\/script>/gi, ""))).map((f) => f.replace(SITE, ""));
  chk(!raw.length, "the Shop, your items, the Pay book, Trades, Your room, You, a public page, privacy and the guide show no template tag as text", raw.join(", "));
  const html = readFileSync(join(SITE, "index.html"), "utf8");
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const mm = tag && tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  API = mm ? (mm[1] ?? mm[2] ?? mm[3]).replace(/\/$/, "") : null;
  chk(built, QON ? "Your room is built, at /you/room/" : "the address /you/room/ still answers while the room is away");
  const unq = (s) => s.replace(/="([^"\s>]*)"/g, "=$1");
  const you = unq(readFileSync(join(SITE, "menu/you/index.html"), "utf8"));
  if (QON) chk(/aria-labelledby=section-group-gear>[\s\S]*?href=\/you\/shop\/[\s\S]*?href=\/you\/items\/[\s\S]*?href=\/you\/room\/[\s\S]*?Your room/.test(you), "You's Gear group lists Your room after the Shop and Your items");
  if (QON) { const g = NAV.sections.flatMap((x) => x.groups).find((x) => x.id === "gear"); chk(!!g && !g.items.some((i) => i.label === "Keyboards"), "while the room is shown, Gear has no Keyboards row of its own"); }
  if (!QON) awayBuild(built, unq, you);
  if (built && QON) {
    const page = readFileSync(join(SITE, "you/room/index.html"), "utf8");
    chk(API ? /reaches your other devices with your profile/.test(page) && !/stays in this browser/.test(page) : /stays in this browser/.test(page) && !/Signed in/.test(page), "the help's line about other devices only with accounts");
    if (API && existsSync(join(SITE, "u/index.html"))) {
      const u = readFileSync(join(SITE, "u/index.html"), "utf8");
      chk(/data-u-part="?quarters/.test(u) && /id="?u-quarters-art/.test(u) && /Trophy shelf/.test(u) && /Library shelf/.test(u) && existsSync(join(SITE, "assets/js/quarters/public-room.js")), "with accounts, a public page has the room, the trophy shelf and the library shelf, drawn by quarters/public-room.js");
    }
    chk(/quarters-page\.js/.test(page) && existsSync(join(SITE, "assets/js/quarters/art/room.js")) && existsSync(join(SITE, "assets/js/og/outfit.js")), "the page's script and the drawing code are served");
  }
}

/* ---------------------------------------------------------------- L */
console.log("\n## L. What the room shows of your practice (release 299), in node");
const RS = await import("../src/assets/js/engine/quarters-state.js");
{
  const at = new Date(2026, 11, 15, 14);        // December 15, 2026, a Tuesday
  const iso = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const mk = (daily, extra = {}) => ({ id: "rs", preferences: {}, daily, sessions: [], achievements: [], lifetime: { sessions: 0 }, ...extra });
  const none = RS.roomState(mk({}), at);
  chk(none.daysThisMonth.length === 0 && none.practicedToday === false && none.month.length === 31 && none.month.first === 1 && none.month.month === 11, "no runs: no days marked, not practiced today, December 2026 has 31 days and begins on a Tuesday (1, Monday 0)", JSON.stringify(none.month));
  const three = RS.roomState(mk({ [iso(2026, 12, 3)]: { sessions: 2 }, [iso(2026, 12, 9)]: { games: 1 }, [iso(2026, 12, 12)]: { sessions: 1 }, [iso(2026, 11, 30)]: { sessions: 4 } }), at);
  chk(JSON.stringify(three.daysThisMonth) === "[3,9,12]" && three.practicedToday === false, "runs on three days this month and one last month: those three days, in order, and last month's day is not counted", JSON.stringify(three.daysThisMonth));
  const today = RS.roomState(mk({ [iso(2026, 12, 15)]: { sessions: 1 }, [iso(2026, 12, 2)]: { sessions: 0, games: 0 }, [iso(2026, 12, 20)]: { sessions: 3 } }), at);
  chk(JSON.stringify(today.daysThisMonth) === "[15]" && today.practicedToday === true, "practiced today: today is marked and practicedToday is true; a day with no runs and a day after today are not marked", JSON.stringify(today.daysThisMonth));
  /* The same reading as the desk lamp's (engine/quarters.js typedOn), day by day. */
  const mixed = mk({ [iso(2026, 12, 1)]: { sessions: 1 }, [iso(2026, 12, 4)]: { games: 2 }, [iso(2026, 12, 5)]: { timeMs: 60000 } });
  chk(RS.roomState(mixed, at).daysThisMonth.every((d) => Q.typedOn(mixed, iso(2026, 12, d))) && JSON.stringify(RS.roomState(mixed, at).daysThisMonth) === "[1,4]", "a day counts as the desk lamp counts it: a test or a game, not time alone");
  /* February in a leap year and a Sunday start, for the grid. */
  const feb = RS.roomState(mk({}), new Date(2028, 1, 10));
  chk(feb.month.length === 29 && feb.month.first === 1, "February 2028 has 29 days and begins on a Tuesday", JSON.stringify(feb.month));
  const sun = RS.roomState(mk({}), new Date(2026, 10, 10));
  chk(sun.month.length === 30 && sun.month.first === 6, "November 2026 has 30 days and begins on a Sunday (6)", JSON.stringify(sun.month));
  /* A mission partly done: today's daily mission, with each task's state. */
  const M = await import("../src/assets/js/engine/missions.js");
  const base = mk({});
  const m0 = RS.roomState(base, at).mission;
  chk(m0 && m0.tasksTotal >= 1 && m0.tasksDone === 0 && m0.complete === false && m0.tasks.length === m0.tasksTotal && m0.line === `Today's mission: 0 of ${m0.tasksTotal} done.` && m0.id === M.periodsOf(at).daily.id, "today's mission with nothing done: 0 tasks done, its id is today's daily, and the line says so", JSON.stringify(m0));
  /* Today's daily (December 15, 2026) is two dictionary runs and ten minutes. Ten minutes typed meets the second task only. */
  const day15 = iso(2026, 12, 15);
  const part = mk({ [day15]: { timeMs: 10 * 60000 } });
  const m1 = RS.roomState(part, at).mission;
  chk(m1 && m1.tasksTotal === 2 && m1.tasksDone === 1 && m1.tasks[0].met === false && m1.tasks[1].met === true && m1.complete === false && m1.line === "Today's mission: 1 of 2 done.", "a mission partly done: ten minutes meets one of its two tasks, the line says \"1 of 2 done\", and it is not complete", JSON.stringify(m1));
  const dict = [0, 1].map((k) => ({ id: `d${k}`, at: new Date(2026, 11, 15, 9, k * 6).toISOString(), mode: "dictionary", wpm: 60, raw: 62, acc: 97, cons: 80, chars: 900, correctChars: 880, errors: 2, ms: 300000, layout: "qwerty" }));
  const full = mk({ [day15]: { sessions: 2, timeMs: 12 * 60000, chars: 1800 } }, { sessions: dict, lifetime: { sessions: 2 } });
  const m2 = RS.roomState(full, at).mission;
  chk(m2 && m2.complete === true && m2.tasksDone === 2 && m2.line === "Today's mission: done.", "a mission with every task met is complete, and its line says done", JSON.stringify(m2));
  /* Trophies and books: what the step holds, never more than earned. */
  const six = mk({}, { achievements: ["a1", "a2", "a3", "a4", "a5", "a6", 7, null], lifetime: { sessions: 1 } });
  const hut = { ...six, depot: { bought: { "q:step-2": { at: "2026-12-01T00:00:00Z", price: 250 } } } };
  const rsHut = RS.roomState(hut, at);
  chk(RS.roomState(six, at).step === 1 && RS.roomState(six, at).trophies === 1 && RS.roomState(six, at).books === 3 && rsHut.step === 2 && rsHut.trophies === 3 && rsHut.books === 8, "trophies are the achievements earned up to the step's shelf (1 at the Tent, 3 at the Hut), and books are the step's (3, 8)", JSON.stringify([RS.roomState(six, at).trophies, rsHut.trophies, rsHut.books]));
  chk(RS.roomState(null, at).daysThisMonth.length === 0 && RS.roomState(undefined, at).step === 1, "a missing profile is read as an empty one");
  /* The room's names. */
  const ART = await import("../art/quarters/room.mjs");
  await (await import("../art/quarters/kit.mjs")).loadMark();
  chk(ART.calendarName({ days: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }) === "A calendar marks 12 days practiced this month." && ART.calendarName({ days: [4] }) === "A calendar marks 1 day practiced this month." && !/miss|lost|skip/i.test(ART.calendarName({ days: [] })), "the calendar's name is a plain sentence with the count, and never speaks of a miss");
  chk(ART.missionName({ tasks: [true, true, false] }) === "Today's mission: 2 of 3 done." && ART.missionName({ tasks: [false], complete: true }) === "Today's mission: done.", "the card's name counts the tasks done");
  /* The drawings: a calendar marks exactly the practiced days and crosses nothing out; the card ticks the tasks done. */
  const cal = (days) => ART.roomBody({ step: 3, w: 800, calendar: { first: 1, length: 31, days }, mission: { tasks: [true, false, true] } });
  const body = cal([1, 2, 5]), body0 = cal([]);
  const marks = (b) => { const g = (b.match(/<g data-q-fixed="calendar">[\s\S]*?<\/g><\/g>/) || [""])[0]; return ((g.match(/<path d="([^"]*)" fill="var\(--vb-leaf\)"/) || [0, ""])[1].match(/M/g) || []).length; };
  chk(marks(body) === 3 && marks(body0) === 0 && body !== body0, "the calendar marks each practiced day with a leaf-green square (3 days, 3 squares), and an empty month has none", `${marks(body)} ${marks(body0)}`);
  chk(!/<g data-q-fixed="calendar">[\s\S]*?<\/g><\/g>/.test(body) || !/stroke="var\(--vb-red/.test((body.match(/<g data-q-fixed="calendar">[\s\S]*?<\/g><\/g>/) || [""])[0]), "no day is struck through in red");
  const has = (step, shelter) => { const b = ART.roomBody({ step, shelter, w: 800, calendar: { first: 0, length: 30, days: [1] }, mission: { tasks: [false, false] } }); return { cal: /data-q-fixed="calendar"/.test(b), mis: /data-q-fixed="mission"/.test(b) }; };
  const grid = { 1: has(1), 2: has(2), 3: has(3), 4: has(4), 5: has(5), cave: has(1, "cave"), open: has(1, "open"), bell: has(1, "bell") };
  chk([1, 2, 3, 4, 5, "cave", "open", "bell"].every((k) => grid[k].cal) && !grid[1].mis && !grid[2].mis && !grid.open.mis && grid[3].mis && grid[4].mis && grid[5].mis, "the calendar is drawn from the Tent (at every kind's tent, cave, open sides and bell), the mission card from the Bungalow (step 3) and not below", JSON.stringify(grid));
  chk(!ART.roomBody({ step: 5, w: 800 }).includes("data-q-fixed=\"calendar\"") && !ART.roomBody({ step: 5, w: 800 }).includes("data-q-fixed=\"mission\""), "a room drawn with no state shows neither (a page that has not read the profile)");
  chk(ART.FIXED_FROM.calendar === 1 && ART.FIXED_FROM.mission === Q.STEPS.findIndex((x) => x.name === "Bungalow") + 1, "the card comes from the Bungalow, step 3 of engine/quarters.js", JSON.stringify(ART.FIXED_FROM));
}

/* ---------------------------------------------------------------- N */
console.log("\n## N. Your bests and your reading on the shelves (release 300), in node");
{
  const at = new Date(2026, 11, 15, 14);
  const mk = (extra) => ({ id: "rb", preferences: {}, daily: {}, sessions: [], achievements: [], lifetime: { sessions: 0 }, ...extra });
  const tb = {
    "time:60|en-1k|-|standard|qwerty": { wpm: 72.4, acc: 97, at: "2026-12-01T10:00:00Z" },
    "time:60|en-5k|-|standard|qwerty": { wpm: 68, acc: 98, at: "2026-12-02T10:00:00Z" },
    "time:15|en-1k|-|standard|qwerty": { wpm: 80, acc: 95, at: "2026-12-01T10:00:00Z" },
    "words:25|en-1k|-|assisted|qwerty": { wpm: 99, acc: 90, at: "2026-12-01T10:00:00Z" },
    "words:25|en-1k|-|standard|qwerty": { wpm: 55, acc: 96, at: "2026-12-01T10:00:00Z" },
    "words:10|en-1k|-|standard|dvorak": { wpm: 61, acc: 99, at: "2026-12-01T10:00:00Z" },
    "quote:short|-|-|standard|qwerty": { wpm: 90, acc: 99, at: "2026-12-01T10:00:00Z" },
  };
  const none = RS.roomState(mk({}), at);
  chk(Array.isArray(none.bests) && none.bests.length === 0 && none.reading === null, "no test and no book: no bests and no reading");
  const rs = RS.roomState(mk({ testBests: tb }), at);
  chk(JSON.stringify(rs.bests.map((b) => b.key)) === '["time:15","time:60","words:10","words:25"]', "bests are one for each kind of test, the standard lengths first (15 and 60 seconds, then 10 and 25 words); a quote's best is left out", JSON.stringify(rs.bests.map((b) => b.key)));
  chk(rs.bests[1].wpm === 72.4 && rs.bests[3].wpm === 55, "a kind's best is the fastest of its setups (72.4 over 68 at 60 seconds), and an assisted run's 99 is left out of the 25-word test", JSON.stringify(rs.bests.map((b) => b.wpm)));
  chk(rs.bests[1].line === "Your best is 72.4 wpm in the 60-second test." && rs.bests[2].line === "Your best is 61 wpm in the 10-word test." && rs.bests[1].name === "60-second test", "each best has its sentence, in wpm by default", JSON.stringify(rs.bests.map((b) => b.line)));
  chk(/ wps in the 60-second test\.$/.test(RS.roomState(mk({ testBests: tb, preferences: { speedUnit: "wps" } }), at).bests[1].line), "the sentence is in the person's own unit", RS.roomState(mk({ testBests: tb, preferences: { speedUnit: "wps" } }), at).bests[1].line);
  /* the public profile counts the same bests */
  const PS = await import("../src/assets/js/engine/public-summary.js");
  const pub = PS.buildSummary(mk({ testBests: tb }), at).bests;
  chk(JSON.stringify(Object.keys(pub)) === JSON.stringify(rs.bests.map((b) => b.key)) && rs.bests.every((b) => pub[b.key].wpm === b.wpm), "the room's bests are the public profile's: the same kinds, the same order, the same speeds", JSON.stringify(pub));
  chk(RS.roomState(mk({ testBests: { "time:60|-|-|standard|qwerty": { wpm: "x" }, junk: 5, "time:30|-|-|standard|qwerty": null } }), at).bests.length === 0 && RS.roomState(mk({ testBests: [] }), at).bests.length === 0, "a damaged record is not a best");
  /* reading */
  const reading = {
    "book:alpha-one": { at: "2026-12-01T10:00:00Z", ch: 2, para: 5 },
    "book:gamma-three": { at: "2026-12-02T10:00:00Z", ch: 1, para: 3, sig: "s1" },
    "book:beta-two": { at: "2026-12-03T10:00:00Z", ch: 0, para: 1, done: "2026-12-03T10:00:00Z" },
    "book:no-place": { at: "2026-12-04T10:00:00Z" },
    "poem:ozymandias": { at: "2026-12-05T10:00:00Z", para: 2 },
  };
  const rd = RS.roomState(mk({ reading }), at).reading;
  chk(rd && rd.id === "gamma-three" && rd.ch === 1 && rd.para === 3 && rd.href === "/read/?book=gamma-three&zen=1" && rd.line === "A ribbon marks your place in the book you are reading.", "the book in progress is the latest saved place in a book not read to its end (not a finished book, a record with no place, or a poem), with the reader's address", JSON.stringify(rd));
  chk(RS.roomState(mk({ reading: { "book:beta-two": { at: "2026-12-03T10:00:00Z", para: 1, done: "2026-12-03T10:00:00Z" }, "song:x": { at: "2026-12-03T10:00:00Z", para: 0 } } }), at).reading === null && RS.roomState(mk({ reading: "no" }), at).reading === null, "with every book read to its end, or a damaged record, there is no ribbon");
  chk(RS.roomState(mk({ reading: { "book:custom:my-text": { at: "2026-12-03T10:00:00Z", para: 1 }, "book:song:wild-rover": { at: "2026-12-03T10:00:00Z", para: 1 }, "book:wiki:en:123": { at: "2026-12-03T10:00:00Z", para: 1 } } }), at).reading === null, "your texts, songs and articles are not a book on the library's shelf, so they leave no ribbon");
  /* the drawings */
  const ART = await import("../art/quarters/room.mjs");
  await (await import("../art/quarters/kit.mjs")).loadMark();
  const count = (b, k) => (b.match(new RegExp(`data-q-fixed="${k}"`, "g")) || []).length;
  const B4 = rs.bests;
  const grid = [1, 2, 3, 4, 5].map((step) => ({ step, plaques: count(ART.roomBody({ step, w: 800, trophies: 1, bests: B4 }), "best"), full: count(ART.roomBody({ step, w: 800, trophies: ART.STEP[step].trophies, bests: B4 }), "best"), none: count(ART.roomBody({ step, w: 800, trophies: 1 }), "best") }));
  chk(JSON.stringify(grid.map((g) => g.plaques)) === "[0,2,3,4,4]" && grid.every((g) => g.full === 0 && g.none === 0), "a plaque stands in each place the trophies leave free (none at the Tent, which has no shelf; 2, 3, 4 and 4 of the four with one trophy), none on a shelf full of trophies, none without the state", JSON.stringify(grid));
  const eight = ART.roomBody({ step: 5, w: 800, trophies: 0, bests: Array.from({ length: 12 }, (_, i) => ({ key: `time:${i + 1}`, mode: "time", length: i + 1, wpm: 50 })) });
  chk(count(eight, "best") === 8, "never more plaques than the shelf has room for (8 at the Estate)", count(eight, "best"));
  const titled = (b) => [...b.matchAll(/<g data-q-fixed="best" data-q-best="([^"]*)"><title>([^<]*)<\/title>/g)].map((m) => [m[1], m[2]]);
  chk(JSON.stringify(titled(ART.roomBody({ step: 4, w: 800, trophies: 1, bests: B4 }))) === JSON.stringify(B4.map((b) => [b.key, b.line])), "each plaque is named by its sentence", JSON.stringify(titled(ART.roomBody({ step: 4, w: 800, trophies: 1, bests: B4 }))));
  const timeP = ART.roomBody({ step: 3, w: 800, trophies: 0, bests: [B4[1]] }), wordsP = ART.roomBody({ step: 3, w: 800, trophies: 0, bests: [B4[3]] });
  chk(timeP !== wordsP && count(timeP, "best") === 1 && count(wordsP, "best") === 1, "a timed test's plaque and a words test's plaque are drawn differently");
  const ribs = {};
  for (const step of [1, 2, 3, 4, 5]) for (const lib of ["", "lib-crate", "lib-case"]) ribs[`${step}${lib ? " " + lib : ""}`] = count(ART.roomBody({ step, w: 800, places: lib ? { library: lib } : {}, reading: rd }), "ribbon");
  chk(Object.entries(ribs).every(([k, n]) => n === (k[0] === "1" ? 0 : 1)), "the ribbon hangs from a book of the library at every step from the Hut up, with the wall shelf, the bookcase and the crate bookcase, and not at the Tent", JSON.stringify(ribs));
  chk(count(ART.roomBody({ step: 4, w: 800 }), "ribbon") === 0 && ART.FIXED_FROM.best === 2 && ART.FIXED_FROM.ribbon === 2, "no ribbon without a book in progress, and both come from the Hut");
  const ribT = (ART.roomBody({ step: 4, w: 800, reading: rd }).match(/<g data-q-fixed="ribbon"><title>([^<]*)<\/title>/) || [])[1];
  chk(ribT === rd.line, "the ribbon is named by its sentence", ribT);
}

/* ---------------------------------------------------------------- I */
console.log("\n## I. The living sky, in node");
const SKY = await import("../src/assets/js/quarters/sky.js");
/* The moon counted here again, not with the page's code: the age in
   days since the new moon of January 6, 2000, 18:14 UTC, over the mean
   synodic month, and its lit part. */
const SYN = 29.530588853, REF = Date.UTC(2000, 0, 6, 18, 14);
const ageAt = (ms) => ((((ms - REF) / 864e5) % SYN) + SYN) % SYN;
const litAt = (ms) => (1 - Math.cos((2 * Math.PI * ageAt(ms)) / SYN)) / 2;
/* Published moments (UTC): the full moon of December 4, 2025, 23:14,
   the new moon of December 20, 2025, 01:43, and the first quarter of
   November 28, 2025, 06:59. */
const MOONS = [
  { name: "full moon", ms: Date.UTC(2025, 11, 4, 23, 14), ok: (l) => l > 0.97 },
  { name: "new moon", ms: Date.UTC(2025, 11, 20, 1, 43), ok: (l) => l < 0.03 },
  { name: "first quarter", ms: Date.UTC(2025, 10, 28, 6, 59), ok: (l) => l > 0.38 && l < 0.62 },
];
for (const m of MOONS) {
  const mine = litAt(m.ms), page = SKY.moonPhase(new Date(m.ms));
  chk(m.ok(mine) && Math.abs(page.lit - mine) < 1e-9 && page.name === m.name && (m.name !== "first quarter" || page.waxing), `the moon on ${new Date(m.ms).toISOString().slice(0, 16)} UTC: ${m.name} (${(mine * 100).toFixed(1)} percent lit)`, `${page.name} ${page.lit}`);
}
chk(SKY.SYNODIC === SYN, "the page counts the synodic month as 29.530588853 days");
/* The hours, in New York on December 25, 2026 (40 degrees north by the
   clock's summer time; noon at 12:00 standard time). */
const TZ0 = process.env.TZ;
process.env.TZ = "America/New_York";
const XMAS = (h, m) => new Date(2026, 11, 25, h, m);
const sunNY = SKY.sunTimes(XMAS(12, 0));
const HOURS = [["dawn", "07:20"], ["day", "12:00"], ["dusk", "16:40"], ["night", "21:30"]];
const nodeSky = Object.fromEntries(HOURS.map(([want, t]) => [want, SKY.skyAt(XMAS(+t.slice(0, 2), +t.slice(3)))]));
chk(sunNY.hemi === "north" && Math.abs(sunNY.rise - 442) < 15 && Math.abs(sunNY.set - 998) < 15, `New York on December 25: sunrise ${Math.floor(sunNY.rise / 60)}:${String(Math.round(sunNY.rise % 60)).padStart(2, "0")}, sunset ${Math.floor(sunNY.set / 60)}:${String(Math.round(sunNY.set % 60)).padStart(2, "0")} (published 7:17 and 4:35)`, JSON.stringify(sunNY));
chk(HOURS.every(([want]) => nodeSky[want].phase === want), `dawn, day, dusk and night at ${HOURS.map((h) => h[1]).join(", ")}`, HOURS.map(([w]) => nodeSky[w].phase).join());
chk(nodeSky.day.moon.show === 0 && nodeSky.night.light === 0 && nodeSky.day.light === 1 && nodeSky.dawn.light > 0 && nodeSky.dawn.light < 1, "the moon is gone by day; the light blends at dawn");
chk(nodeSky.night.season === "winter" && SKY.seasonOf(new Date(2026, 9, 10), "north") === "autumn" && SKY.seasonOf(new Date(2026, 11, 25), "south") === "summer", "the season by month and half of the world");
const sum = SKY.sunTimes(new Date(2026, 5, 21, 12));
chk(sum.set - sum.rise > nodeSky.day.set - nodeSky.day.rise + 300 && sum.noon === 780, "a June day is five hours longer, its noon at 13:00 summer time");
if (TZ0 === undefined) delete process.env.TZ; else process.env.TZ = TZ0;
chk(SKY.clockFrom("?qtime=21:30&qdate=2026-12-25").getHours() === 21 && SKY.clockFrom("") === null && SKY.clockFrom("?qtime=nope") === null, "?qtime and ?qdate set the clock, and nothing else does");

/* ---------------------------------------------------------------- D-G */
if (B && built && !QON) {
  console.log("\n## K. Your room away, in a browser");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [], asked = [];
  for (const width of [390, 1280]) {
    const ctx = await browser.newContext({ viewport: { width, height: 800 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    p.on("request", (r) => asked.push(r.url()));
    await p.goto(`${B}/you/room/`, { waitUntil: "load" });
    const v = await p.evaluate(() => ({ h1: (document.querySelector("h1") || {}).textContent, text: document.body.innerText, back: [...document.querySelectorAll("a")].some((a) => a.getAttribute("href") === "/menu/you/" && a.getBoundingClientRect().width > 0), scene: !!document.querySelector("[data-quarters-scene], .qscene") }));
    chk(v.h1 === "Your room" && /Your room is away for a while as I rework it\./.test(v.text) && v.back && !v.scene, `at ${width} px the room's address shows its title, its line and a link to You, and no room`, JSON.stringify(v).slice(0, 200));
    await ctx.close();
  }
  /* The room's own page, art, styles and panels. The engine's quarters
     modules are not among them: keyboards/skin.js reads which keyboard a
     person uses from them, and that keyboard skins the live keyboard on
     every page, this one too. */
  const ROOM_OWN = /\/(pages\/quarters-page|social\/my-quarters|panels\/depot-quarters|panels\/quarters-part)\.js|\/quarters\/|\/css\/pages?\/?quarters[^/]*\.css|page-profile\.css/;
  chk(!asked.some((u) => ROOM_OWN.test(u)), "the away page asks for no room script or style", asked.filter((u) => ROOM_OWN.test(u)).join(", "));
  chk(!errors.length, "no page or console errors on the away page", errors.slice(0, 5).join(" | "));
  await browser.close();
} else if (B && built && QON) {
  console.log(`\n## D to G. In a browser (accounts ${API ? "on, against a stand-in service" : "off"})`);
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = API ? { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" } : {};
  const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
  /* Twenty-four supply drops of 25 coins (the run's own earning, engine/depot.js)
     leave the profile enough after the Hut for the Treehouse village (150).
     The missions' share changes with the date (which daily missions the
     seeded runs happen to meet): on December 8, 2026 it came to 150, so
     four drops left exactly the Hut's 250 and nothing for the village. On December 12 twelve left 130 after the Hut, 20 short of the
     village, so the drops are 600 coins whatever the missions pay. */
  async function seed(p, { own = [], achievements = ["days-10"], testBests = null, reading = null, places = {}, keyboard = null, pets = null, quarters = {} } = {}) {
    await p.evaluate(async ({ own, achievements, testBests, reading, places, keyboard, pets, quarters }) => {
      const m = await import("/assets/js/profiles.js");
      const f = await import("/assets/js/util/format.js");
      const now = new Date();
      m.updateActive((x) => {
        x.daily = {}; x.sessions = [];
        for (let n = 21; n >= 0; n--) {
          const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 9);
          x.daily[f.localDayIso(d)] = { sessions: 6, timeMs: 20 * 60000, chars: 6000 };
          for (let k = 0; k < 6; k++) x.sessions.push({ id: `s_${n}_${k}`, at: new Date(Math.min(d.getTime() + k * 60000, now.getTime() - 60000 * (k + 1))).toISOString(), mode: "time", wpm: 40 + k, raw: 44, acc: 97, cons: 80, chars: 600, correctChars: 590, errors: 3, ms: 120000, layout: "qwerty" });
        }
        x.sessions.sort((a, b) => (a.at < b.at ? 1 : -1));
        x.lifetime = { ...(x.lifetime || {}), sessions: x.sessions.length };
        x.achievements = achievements;
        if (testBests) x.testBests = testBests;
        if (reading) x.reading = reading;
        x.depot = { bought: Object.fromEntries(own.map((id) => [id, { at: new Date(now.getTime() - 86400000).toISOString(), price: 50 }])), banked: {}, drops: Object.fromEntries(Array.from({ length: 24 }, (_, i) => i + 1).map((n) => [f.localDayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 9)), { n: 25, at: new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 9).toISOString() }])) };
        x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal", quarters: { places, ...(pets ? { pets } : {}), ...quarters }, ...(keyboard ? { keyboard } : {}) };
        return x;
      });
    }, { own, achievements, testBests, reading, places, keyboard, pets, quarters });
  }
  async function open(path, { width = 390, theme = "light", reduced = false, seedWith = {}, reseed = true, tz = undefined } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference", ...(tz ? { timezoneId: tz } : {}) });
    await ctx.addInitScript((th) => { try { localStorage.setItem("tt:theme", th); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${path}: ${String(e).slice(0, 200)}`));
    p.on("console", (c) => { if (c.type() === "error" && !/Failed to load resource/.test(c.text())) errors.push(`${path}: console: ${c.text().slice(0, 200)}`); });
    if (API) {
      await p.route(`${API}/**`, async (r) => {
        const req = r.request();
        if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const u = new URL(req.url());
        if (u.pathname === "/auth/me") return json(r, { user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
        if (u.pathname === "/inbox/count") return json(r, { unseen: 0, groups: 0 });
        if (req.method() !== "GET") return json(r, { ok: true });
        return json(r, { error: "not_found" }, 404);
      });
    }
    if (reseed) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await seed(p, seedWith);
    }
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p };
  }
  const stepText = (p) => p.locator("[data-quarters-step]").textContent();

  /* D. The page, light and dark, phone and computer. */
  for (const theme of ["light", "dark"]) for (const width of [390, 1280]) {
    const where = `${theme}, ${width} px`;
    const { ctx, p } = await open("/you/room/", { width, theme });
    await p.waitForSelector(".quarters-room__svg", { state: "attached", timeout: 10000 }).catch(() => {});
    const label = await p.locator(".quarters-room__svg").getAttribute("aria-label").catch(() => "");
    chk(/^Your room, the Tent\./.test(label || ""), `${where}: the room is drawn and named`, label);
    chk((await stepText(p)) === "Step 1 of 5: Tent", `${where}: its step under it`);
    chk(await p.locator(".quarters-outside__svg").count() === 1, `${where}: the quarters from outside`);
    const rows = await p.locator("[data-quarters-places] button").count();
    chk(rows === 12, `${where}: the twelve places of the room, the desk's Keyboard, the Art place, the Wallpaper and the Flooring among them`, rows);
    chk(await p.locator("[data-quarters-outside-list] button").count() === 6 && await p.locator('.qscene [data-look="kind"]').count() === 1, `${where}: outside, the Kind, Outside, Door, Roof, Yard and Country flag rows`);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    chk(over <= 0, `${where}: nothing runs off the page sideways`, over);
    if (theme === "light" && width === 390) {
      await p.locator("[data-quarters-scaffold]").click();
      await p.waitForSelector("#quarters-next-sheet[open]", { timeout: 3000 }).catch(() => {});
      const build = p.locator("#quarters-next-sheet [data-quarters-build]");
      chk(!(await build.isDisabled()), "the scaffolding opens the next step: Build the Hut is ready, coins and Ten days of practice");
      await build.click();
      await p.waitForTimeout(150);
      chk((await stepText(p)) === "Step 2 of 5: Hut" && /^Built: the Hut\./.test(await p.locator("#quarters-status").textContent()), "Build the Hut: step 2, and the page says so");
      await p.reload({ waitUntil: "load" });
      await p.waitForSelector(".quarters-room__svg", { state: "attached" });
      chk((await stepText(p)) === "Step 2 of 5: Hut", "the Hut stays after a reload");
      chk(await p.locator(".quarters-room__svg svg").count() >= 1, "your own picture hangs on the wall from the Hut up");
      /* Q2: buy a kind and live in it. */
      await p.keyboard.press("Escape");
      await p.locator('.qscene [data-look="kind"]').click();
      await p.waitForTimeout(100);
      chk(await p.locator("#quarters-look[open]").count() === 1 && await p.locator('#quarters-look input[value="field"]:checked').count() === 1, "the Kind button opens every kind, the field quarters yours and chosen");
      /* Release 230: a grid of picture cards (the owner, November 30,
         2026), each the drawing and only the name, never cut; a row's
         cards one height; what you own a radio, with a ring and a check;
         what you do not, a price on the picture and a lock, or an award. */
      const g = await p.evaluate(() => {
        const cards = [...document.querySelectorAll("#quarters-look .qgrid > .qcard")];
        const rows = new Map();
        for (const c of cards) { const r = c.getBoundingClientRect(), k = Math.round(r.top); rows.set(k, [...(rows.get(k) || []), Math.round(r.height)]); }
        const cs = getComputedStyle(document.querySelector("#quarters-look .qgrid"));
        return {
          n: cards.length, cols: cs.gridTemplateColumns.split(" ").length,
          art: cards.every((c) => c.querySelector(".qcard__pic svg path")),
          cut: cards.map((c) => c.querySelector(".qcard__name")).filter((l) => { const s = getComputedStyle(l); return s.textOverflow === "ellipsis" || l.scrollWidth > l.clientWidth + 1 || l.scrollHeight > l.clientHeight + 1; }).map((l) => l.textContent),
          extra: cards.filter((c) => c.querySelectorAll(".qcard__name").length !== 1 || /at your step|Shop|Earned with/.test(c.textContent)).length,
          even: [...rows.values()].every((h) => Math.max(...h) - Math.min(...h) <= 1),
          ring: (() => { const c = document.querySelector('#quarters-look input[value="field"]').closest(".qcard"); return getComputedStyle(c).boxShadow !== "none" && getComputedStyle(c.querySelector(".qcard__check")).display !== "none"; })(),
          radios: document.querySelectorAll("#quarters-look fieldset input[type=radio]").length,
          price: [...document.querySelectorAll("#quarters-look [data-q-see]")].map((b) => ({ k: b.dataset.qSee, badge: (b.querySelector(".qcard__badge") || {}).textContent || "", coin: !!b.querySelector(".qcard__badge svg.coin"), award: !!b.querySelector(".qcard__badge .icon--award"), lock: !!b.querySelector(".qcard__lock .icon--lock"), label: b.getAttribute("aria-label") })),
        };
      });
      const sale = Q.KINDS.filter((k) => k.grade !== "free" && !k.earn), earned = Q.KINDS.filter((k) => k.earn);
      chk(g.n === Q.KINDS.length && g.art && !g.cut.length && !g.extra && g.cols === 2, "each kind is a card in two columns at 390 px: its drawing and its whole name, nothing more", JSON.stringify(g).slice(0, 300));
      chk(g.even, "cards in a row are the same height");
      chk(g.ring && g.radios === 1, "the kind you have is a radio, chosen with a ring and a check");
      chk(sale.every((k) => g.price.some((x) => x.k === `kind-${k.id}` && x.coin && x.lock && x.badge.trim() === String(Q.priceOfKey(`q:kind-${k.id}`)) && x.label === `${k.name}, ${Q.GRADE_NAMES[k.grade]}, ${Q.priceOfKey(`q:kind-${k.id}`)} GuerillaCoin in the Shop`)), "a kind on sale shows its price with the coin and a lock, and says so to a screen reader", JSON.stringify(g.price.slice(0, 3)));
      chk(earned.every((k) => g.price.some((x) => x.k === `kind-${k.id}` && x.award && x.lock && !x.coin && /^.+, earned with .+$/.test(x.label))), "an earned kind shows an award and a lock in place of a price", JSON.stringify(g.price.filter((x) => x.award)));
      /* The card of a kind not yours: drawn large, its grade and price,
         and Get it in the Supply Depot, at its own card there. */
      await p.locator('[data-q-see="kind-tree"]').click();
      await p.waitForSelector("#item-sheet[open] [data-item-pic] svg", { timeout: 5000 }).catch(() => {});
      const sheetNow = () => p.evaluate(() => { const d = document.getElementById("item-sheet"), a = d.querySelector("[data-item-buttons] a"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.trim() : ""; }; return { open: d.open, name: t("#item-sheet-title"), focus: document.activeElement && document.activeElement.id === "item-sheet-title", meta: t("[data-item-meta]"), price: t("[data-item-price]"), coin: !!d.querySelector("[data-item-price] svg.coin"), art: !!d.querySelector("[data-item-pic] svg path"), where: t("[data-item-where]"), state: t("[data-item-state]"), href: a && a.getAttribute("href"), go: a && a.textContent.trim(), primary: a && a.classList.contains("btn--primary"), look: document.getElementById("quarters-look").open }; });
      const det = await sheetNow();
      chk(det.open && det.name === "Treehouse village" && det.focus && det.art && det.coin && det.meta === "Rare" && det.price === "150" && det.state === "Not yours yet" && /^At your step, the .+\.$/.test(det.where) && det.look, "pressing a kind on sale opens the one sheet over the choices, the focus on its name: drawn large, Rare, 150 coins, where it goes, its state", JSON.stringify(det));
      chk(det.href === "/you/shop/#item-q-kind-tree" && det.go === "Get it in the Shop" && det.primary, "its one button, Get it in the Shop, goes to its own card there", JSON.stringify(det));
      await p.keyboard.press("Escape");
      await p.waitForTimeout(100);
      chk(await p.evaluate(() => document.getElementById("quarters-look").open && !document.getElementById("item-sheet").open && document.activeElement && document.activeElement.dataset.qSee === "kind-tree"), "Escape goes back one step, to the grid and the card pressed");
      await p.locator('[data-q-see="kind-airship"]').click();
      await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
      const ea = await sheetNow();
      chk(/^Earned with Triple digits$/.test(ea.price) && !ea.coin && ea.meta === "" && ea.href === "/stats/#achievements" && ea.go === "See achievements", "an earned kind's sheet names its achievement and leads to the achievements", JSON.stringify(ea));
      await p.keyboard.press("Escape");
      await p.waitForTimeout(50);
      chk(await p.evaluate(() => document.activeElement && document.activeElement.dataset.qSee === "kind-airship"), "closing returns to the grid, on the card pressed");
      await p.keyboard.press("Escape");
      chk(await p.evaluate(() => !document.getElementById("quarters-look").open), "Escape on the grid closes the sheet");
      /* Q2 in the Depot: Get it in the Supply Depot lands on its card;
         buy the kind there, and live in it. */
      await p.goto(`${B}/you/shop/#item-q-kind-tree`, { waitUntil: "load" });
      await p.waitForSelector("#depot-sec-q-kinds[open] #item-q-kind-tree .depot-item__art svg", { timeout: 15000 }).catch(() => {});
      chk(await p.locator("#item-q-kind-tree .depot-item__art svg").count() === 1 && await p.evaluate(() => !!document.activeElement && !!document.activeElement.closest("#item-q-kind-tree")), "the card's link opens the Shop's Room part and its Kinds and styles shelf, draws each kind, and puts the focus on the Treehouse village");
      await p.locator('[data-buy-q="kind-tree"]').click();
      await p.locator("#item-sheet [data-act='buy']").click();
      await p.waitForTimeout(150);
      chk(/^Bought: Treehouse village\./.test(await p.locator("#depot-status").textContent()), "buy the Treehouse village in the Shop", await p.locator("#depot-status").textContent());
      await p.goto(`${B}/you/room/`, { waitUntil: "load" });
      await p.waitForSelector(".quarters-room__svg", { state: "attached" });
      chk((await stepText(p)) === "Step 2 of 5: Tree hut", "the Hut becomes the Tree hut, every step kept");
      await p.reload({ waitUntil: "load" });
      await p.waitForSelector(".quarters-room__svg", { state: "attached" });
      chk((await stepText(p)) === "Step 2 of 5: Tree hut" && /Tree hut/.test(await p.locator(".quarters-outside__svg").getAttribute("aria-label")), "the kind stays, inside and out");
    }
    await ctx.close();
  }

  /* E. Buy in the Depot, then place it, from the keyboard. */
  {
    const { ctx, p } = await open("/you/shop/", { width: 390, seedWith: { own: ["q:step-2"] } });
    await p.click('#depot-part [data-part="quarters"]');
    await p.waitForSelector("[data-depot-quarters] .depot-sec", { timeout: 10000 }).catch(() => {});
    const heads = await p.evaluate(() => ({ group: (document.querySelector("[data-depot-quarters] .depot-group__title") || {}).textContent, secs: [...document.querySelectorAll("[data-depot-quarters] .depot-sec__title")].map((h) => h.textContent), state: [...document.querySelectorAll("[data-depot-quarters] .depot-sec__state")].map((h) => h.textContent), confirm: !!document.getElementById("depot-q-confirm") }));
    chk(heads.group === "Room" && JSON.stringify(heads.secs) === JSON.stringify(["Furniture", "Walls and floors", "Outside", "Pets", "Kinds and styles", "Art frames"]) && !heads.confirm, "the Shop sells quarters in its Room part, in the groups' one order: Furniture, Walls and floors, Outside, Pets, Kinds and styles, and Art frames (release 253), and asks in the one sheet, with no confirmation of its own", JSON.stringify(heads));
    const FURNITURE = ["shelf", "library", "desk", "wall", "window", "floor", "light"];
    const sold = Q.THINGS.filter((t) => FURNITURE.includes(t.place)).length;
    chk(heads.state[0] === `${sold} on sale`, "each shelf counts what is on sale in it, from the data", heads.state[0]);
    for (const sec of ["furniture", "outside"]) await p.click(`#depot-sec-q-${sec} > summary`);
    await p.waitForSelector("#item-q-shelf-bamboo .depot-item__art svg", { timeout: 15000 }).catch(() => {});
    await p.waitForSelector("#item-q-roof-gorilla .depot-item__art svg", { timeout: 15000 }).catch(() => {});
    chk(await p.locator("#item-q-shelf-bamboo .depot-item__art svg").count() === 1, "each quarters card draws its thing as its shelf opens");
    chk(await p.locator("#item-q-roof-gorilla .depot-item__art svg mask").count() >= 1 && await p.locator('[data-buy-q="roof-gorilla"]').count() === 1, "the gorilla weather vane is sold, cut from the site's own mark");
    const before = Number((await p.locator("[data-depot-balance]").textContent()).replace(/,/g, ""));
    await p.locator('[data-buy-q="shelf-bamboo"]').click();
    await p.waitForSelector("#item-sheet[open] [data-item-pic] svg", { timeout: 5000 }).catch(() => {});
    const bam = await p.evaluate(() => { const d = document.getElementById("item-sheet"); return { meta: d.querySelector("[data-item-meta]").textContent, where: d.querySelector("[data-item-where]").textContent, state: d.querySelector("[data-item-state]").textContent, buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), svg: d.querySelectorAll("[data-item-pic] svg").length, coin: !!d.querySelector("[data-item-price] svg.coin") }; });
    chk(bam.meta === "Standard" && bam.where === "For the trophy shelf place." && bam.state === "Not yours yet" && JSON.stringify(bam.buttons) === '["Buy"]' && bam.svg === 1 && bam.coin, "Buy opens the one sheet, with the thing drawn larger, its grade, its price with the coin, where it goes", JSON.stringify(bam));
    await p.locator("#item-sheet [data-act='buy']").click();
    await p.waitForTimeout(250);
    const placed = await p.evaluate(() => { const d = document.getElementById("item-sheet"); return { state: d.querySelector("[data-item-state]").textContent, line: d.querySelector("[data-item-line]").textContent, buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), links: [...d.querySelectorAll("[data-item-more] .item-sheet__link")].map((l) => l.textContent.trim()) }; });
    chk(placed.state === "Bought" && placed.line === "It is in Your items." && JSON.stringify(placed.buttons) === '["Your items","Done"]' && !placed.links.length, "bought: the sheet says it is in Your items and offers the way there; the Shop offers no Place and no Sell back for what you own (release 432)", JSON.stringify(placed));
    chk(await p.locator("#item-sheet [data-item-buttons] a.btn").getAttribute("href") === "/you/items/#q-shelf-bamboo", "the way there is Your items, at that thing");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    const after = Number((await p.locator("[data-depot-balance]").textContent()).replace(/,/g, ""));
    chk(after === before - 50 && /^Bought: bamboo shelf\. It is in Your items\.$/.test(await p.locator("#depot-status").textContent()) && await p.locator("#item-q-shelf-bamboo").count() === 0, "buying the Bamboo shelf spends 50, and it leaves the shelf for Your items", `${before} ${after}`);
    /* Place it from Your cache's sheet: Place in your quarters, then Move and Put away. */
    await p.goto(`${B}/you/items/#q-shelf-bamboo`, { waitUntil: "load" });
    await p.waitForSelector('[data-thing="shelf-bamboo"]', { timeout: 10000 });
    await p.locator('[data-thing="shelf-bamboo"]').click();
    await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
    await p.locator("#item-sheet [data-act='place']").click();
    await p.waitForTimeout(150);
    chk(/^Bamboo shelf stands in the trophy shelf place\.$/.test(await p.locator("#cache-status").textContent()), "Place in your room puts it in its place", await p.locator("#cache-status").textContent());
    await p.locator('[data-thing="shelf-bamboo"]').click();
    await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
    const mv = await p.evaluate(() => { const d = document.getElementById("item-sheet"); return { state: d.querySelector("[data-item-state]").textContent, buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), href: (d.querySelector("[data-item-buttons] a") || {}).href || "" }; });
    chk(mv.state === "On your trophy shelf" && JSON.stringify(mv.buttons) === '["Move in your room","Put away"]' && /\/you\/room\/$/.test(mv.href), "a placed thing says where it is, and has Move in your room and Put away", JSON.stringify(mv));
    await p.locator("#item-sheet [data-act='away']").click();
    await p.waitForTimeout(150);
    chk(/^The trophy shelf place is empty\.$/.test(await p.locator("#cache-status").textContent()), "Put away empties the place", await p.locator("#cache-status").textContent());
    await p.goto(`${B}/you/room/`, { waitUntil: "load" });
    await p.waitForSelector(".quarters-room__svg", { state: "attached" });
    await p.locator("[data-quarters-in]").click();
    await p.waitForSelector('.qspot[data-place="shelf"]', { state: "visible", timeout: 3000 }).catch(() => {});
    const row = p.locator('.qspot[data-place="shelf"]');
    await row.focus();
    await p.keyboard.press("Enter");
    await p.waitForTimeout(100);
    chk(await p.locator("#quarters-sheet[open]").count() === 1, "Enter on the Trophy shelf's spot in the room opens its choices");
    const radio = p.locator('#quarters-sheet input[value="shelf-bamboo"]');
    const sh = await p.evaluate(() => { const cards = [...document.querySelectorAll("#quarters-sheet .qgrid > .qcard")]; return { first: cards[0] && cards[0].querySelector('input[value=""]') && cards[0].textContent.trim(), none: cards[0] && !!cards[0].querySelector(".qcard__pic--none"), radios: document.querySelectorAll("#quarters-sheet fieldset input[type=radio][name=quarters-choice]").length, sale: [...document.querySelectorAll("#quarters-sheet [data-q-see]")].map((b) => b.dataset.qSee + ":" + b.querySelector(".qcard__badge").textContent.trim()), shop: (document.querySelector("#quarters-sheet .qsheet__shop") || {}).className || "" }; });
    const others = Q.THINGS.filter((t) => t.place === "shelf" && t.id !== "shelf-bamboo").map((t) => `${t.id}:${Q.priceOfThing(t)}`);
    chk(await radio.count() === 1 && sh.first === "Nothing" && sh.none && sh.radios === 2, "the sheet offers Nothing, an empty frame first, and the shelf you own, as radios", JSON.stringify(sh));
    chk(JSON.stringify(sh.sale) === JSON.stringify(others) && !/btn--primary/.test(sh.shop), "and the shelves you do not own, each with its price, then a plain button to the Shop", JSON.stringify(sh));
    /* The arrow keys move between the radios, as a radio group does. */
    await p.locator('#quarters-sheet input[value=""]').focus();
    await p.keyboard.press("ArrowRight");
    await p.waitForTimeout(150);
    chk(await p.evaluate(() => document.activeElement && document.activeElement.value === "shelf-bamboo"), "an arrow key moves from Nothing to the bamboo shelf");
    await p.locator('#quarters-sheet input[value=""]').focus();
    await p.keyboard.press("Space");
    await p.waitForTimeout(150);
    await radio.focus();
    await p.keyboard.press("Space");
    await p.waitForTimeout(150);
    const lab = await p.locator(".quarters-room__svg").getAttribute("aria-label");
    chk(/In it: bamboo shelf\./.test(lab) && (await p.locator('.glist__row[data-place="shelf"] .glist__value').textContent()) === "Bamboo shelf" && (await p.locator('.qspot[data-place="shelf"]').textContent()) === "Trophy shelf: bamboo shelf", "placed: the room, its spot and the row say so", lab);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    chk(await p.evaluate(() => document.activeElement && document.activeElement.dataset.place === "shelf" && document.activeElement.classList.contains("qspot")), "Escape gives the focus back to the spot");
    /* Every control has a name a screen reader can say. */
    const unnamed = await p.evaluate(() => [...document.querySelectorAll("main button, main a, main input")].filter((e) => e.offsetParent || e.closest("dialog[open]")).filter((e) => {
      const n = (e.getAttribute("aria-label") || (e.labels && e.labels[0] && e.labels[0].textContent) || e.textContent || "").trim();
      return !n;
    }).map((e) => e.outerHTML.slice(0, 80)));
    chk(!unnamed.length, "every control on the page has a name", unnamed.join(" | "));
    await ctx.close();
  }

  /* H. Your cache holds your quarters things (release 302, WQ5): every
     thing, kind, style and frame you own, by the Quarters groups in
     their one order, each with where it is; the one sheet places it,
     moves it, puts it away and sells it back at half. */
  for (const width of [390, 1280]) {
    const wp = Q.THINGS.find((x) => x.place === "wallpaper");
    const own = ["q:shelf-bamboo", "q:desk-mug", "q:roof-gorilla", `q:${wp.id}`, "q:frame-oak", "q:kind-tree", "q:style-treehut"];
    const { ctx, p } = await open("/you/items/", { width, seedWith: { own, achievements: ["days-10", "wpm-100"] } });
    /* A year's mission banked (1,000 coins), so the balance stays above zero and each change of it can be read. */
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.depot = { ...x.depot, banked: { ...x.depot.banked, [`annual:${new Date().getFullYear() - 1}`]: 1 } }; return x; }); });
    await p.reload({ waitUntil: "load" });
    await p.waitForSelector(".cache-row, [data-cache-empty]", { timeout: 10000 }).catch(() => {});
    await p.click('#cache-part [data-part="quarters"]');
    await p.waitForFunction(() => { const a = document.querySelectorAll("[data-cache-quarters] .cache-row .qart"); return a.length > 0 && [...a].every((x) => x.querySelector("svg")); }, null, { timeout: 15000 }).catch(() => {});
    const g = await p.evaluate(() => ({
      groups: [...document.querySelectorAll("[data-cache-quarters] .glist__title")].map((h) => h.textContent),
      rows: [...document.querySelectorAll("[data-cache-quarters] .cache-row")].map((b) => `${b.dataset.thing}:${b.querySelector(".cache-row__name").textContent}:${b.querySelector(".cache-row__state").textContent}`),
      drawn: [...document.querySelectorAll("[data-cache-quarters] .cache-row")].filter((b) => b.querySelector(".qart svg")).length,
      empty: document.querySelector("[data-cache-quarters-empty]").hidden, youHidden: document.querySelector('[data-cache-panel="you"]').hidden,
    }));
    chk(JSON.stringify(g.groups) === JSON.stringify(["Furniture", "Walls and floors", "Outside", "Pets", "Kinds and styles", "Art frames"]) && g.empty && g.youHidden, `${width} px: Your items' Room part lists the groups you own something in, in the one order`, JSON.stringify(g));
    const want = [`shelf-bamboo:Bamboo shelf:Not placed`, `desk-mug:Tin mug:Not placed`, `${wp.id}:${wp.name}:Not placed`, `roof-gorilla:${Q.thingById("roof-gorilla").name}:Not placed`, `animal-panther:${Q.thingById("animal-panther").name}:Not placed`, `home-cot:${Q.thingById("home-cot").name}:Your pet lives in it`, `kind-tree:${Q.kindById("tree").name}:Not placed`, `style-treehut:${Q.styleById("style-treehut").name}:Not placed`, `kind-airship:${Q.kindById("airship").name}:Not placed`, `frame-oak:${Q.frameById("frame-oak").name}:Not placed`];
    chk(g.rows.length === want.length && want.every((w) => g.rows.includes(w)) && g.drawn === g.rows.length, `${width} px: every thing you own is a row, with its drawing, its name and where it is`, JSON.stringify(g.rows));
    const sheet = () => p.evaluate(() => { const d = document.getElementById("item-sheet"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.replace(/\s+/g, " ").trim() : ""; }; return { open: d.open, name: t("#item-sheet-title"), state: t("[data-item-state]"), line: t("[data-item-line]"), note: t("[data-item-note]"), buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), links: [...d.querySelectorAll("[data-item-more] .item-sheet__link")].map((l) => l.textContent.trim()) }; });
    const rowState = (key) => p.locator(`[data-thing="${key}"] .cache-row__state`).textContent();
    const ledger = () => p.evaluate(async () => (await import("/assets/js/engine/depot.js")).ledgerOf((await import("/assets/js/profiles.js")).getActive()).balance);
    /* Place, move, put away. */
    await p.locator('[data-thing="desk-mug"]').click();
    await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
    const sellLinks = API ? ["Sell back for 25 GuerillaCoin", "List in Trades"] : ["Sell back for 25 GuerillaCoin"];
    let sh = await sheet();
    chk(sh.name === "Tin mug" && sh.state === "Not placed" && JSON.stringify(sh.buttons) === '["Place in your room"]' && JSON.stringify(sh.links) === JSON.stringify(sellLinks), `${width} px: a thing not placed has Place in your room, and under it Sell back${API ? " and List in Trades" : ""}`, JSON.stringify(sh));
    await p.locator("#item-sheet [data-act='place']").click();
    await p.waitForTimeout(250);
    chk((await rowState("desk-mug")) === "On your desk", `${width} px: Place in your room, and the row says On your desk`, await rowState("desk-mug"));
    await p.locator('[data-thing="desk-mug"]').click();
    await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
    sh = await sheet();
    chk(sh.state === "On your desk" && JSON.stringify(sh.buttons) === '["Move in your room","Put away"]', `${width} px: a thing placed has Move in your room and Put away`, JSON.stringify(sh));
    await p.locator("#item-sheet [data-act='away']").click();
    await p.waitForTimeout(250);
    chk((await rowState("desk-mug")) === "Not placed", `${width} px: Put away, and the row says Not placed`);
    /* A kind, a style and an earned kind say why they are never sold back, in one line, and offer no link. */
    for (const [key, line] of [["kind-tree", "A kind shapes every step of your room, so it is never sold back."], ["style-treehut", "A style shapes the outside of a step, so it is never sold back."], ["kind-airship", "Earned things are never sold back."]]) {
      await p.locator(`[data-thing="${key}"]`).click();
      await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
      sh = await sheet();
      chk(sh.note === line && !sh.links.length, `${width} px: ${key} says in one line why it is never sold back, and offers no link`, JSON.stringify(sh));
      await p.keyboard.press("Escape");
      await p.waitForTimeout(150);
    }
    /* Selling a placed thing takes it out of its place, pays half, and a second purchase loses coins. */
    await p.locator('[data-thing="desk-mug"]').click();
    await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
    await p.locator("#item-sheet [data-act='place']").click();
    await p.waitForTimeout(250);
    const before = await ledger();
    await p.locator('[data-thing="desk-mug"]').click();
    await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
    await p.locator("#item-sheet [data-act='sell']").click();
    await p.waitForTimeout(150);
    sh = await sheet();
    chk(sh.state === "Sell it back?" && sh.line === "Sell back the tin mug for 25 GuerillaCoin? It leaves your items and your room. Buying it again costs 50." && JSON.stringify(sh.buttons) === '["Sell back","Keep it"]', `${width} px: Sell back asks once, and says it leaves the quarters too`, JSON.stringify(sh));
    await p.locator("#item-sheet [data-act='sold']").click();
    await p.waitForTimeout(400);
    sh = await sheet();
    const after = await p.evaluate(async () => {
      const q = await import("/assets/js/engine/quarters.js"), { getActive } = await import("/assets/js/profiles.js");
      const me = getActive();
      return { owns: q.ownsThing(me, "desk-mug"), desk: (me.preferences.quarters && me.preferences.quarters.places || {}).desk || "", rows: document.querySelectorAll('[data-thing="desk-mug"]').length };
    });
    chk(sh.state === "Sold back" && sh.line === "Sold back the tin mug for 25 GuerillaCoin." && JSON.stringify(sh.buttons) === '["Done"]' && !after.owns && !after.desk && !after.rows && (await ledger()) === before + 25, `${width} px: sold back for half, taken out of its place, gone from the cache, the coins added`, JSON.stringify({ sh, after }));
    await p.keyboard.press("Escape");
    await p.waitForTimeout(150);
    const rebuy = await p.evaluate(async () => {
      const m = await import("/assets/js/social/my-quarters.js"), d = await import("/assets/js/engine/depot.js"), { getActive } = await import("/assets/js/profiles.js");
      const b0 = d.ledgerOf(getActive()).balance;
      const r = m.buyQuartersThing("desk-mug");
      return { ok: r.ok, lost: b0 - d.ledgerOf(getActive()).balance };
    });
    chk(rebuy.ok && rebuy.lost === 50 && (await ledger()) === before - 25, `${width} px: buying it again costs the full 50, so selling and buying again lost 25`, JSON.stringify(rebuy));
    await ctx.close();
  }

  /* F. Reduced motion. */
  {
    const { ctx, p } = await open("/you/room/", { width: 1280, reduced: true, seedWith: { own: ["q:wall-pennants", "q:floor-stove"] } });
    await p.evaluate(async () => { const m = await import("/assets/js/social/my-quarters.js"); m.placeThing("wall", "wall-pennants"); m.placeThing("floor", "floor-stove"); });
    await p.waitForTimeout(200);
    const moving = await p.evaluate(() => [...document.querySelectorAll(".qart *")].filter((e) => getComputedStyle(e).animationName !== "none").length);
    const loops = await p.evaluate(() => document.querySelectorAll(".qart .sway, .qart .flicker").length);
    chk(loops > 0 && moving === 0, `with reduced motion nothing moves (${loops} looping parts drawn, ${moving} moving)`);
    await ctx.close();
  }

  /* G. Nothing cut off at 360 px (the owner, November 29, 2026: text
     never gets cut off): every label, value, button and caption shows
     all its words, wrapping where a line is too narrow, and no row runs
     past the page. */
  {
    const { ctx, p } = await open("/you/room/", { width: 360, seedWith: { own: ["q:wall-wheel"] } });
    await p.waitForSelector(".quarters-room__svg", { state: "attached" });
    const cut = await p.evaluate(() => {
      const els = [...document.querySelectorAll("main .glist__label, main .glist__value, main .btn, main figcaption, main .you-title, main h1, main h2")].filter((e) => e.offsetParent && !e.closest(".visually-hidden"));
      return els.filter((e) => { const cs = getComputedStyle(e); return cs.textOverflow === "ellipsis" || e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > document.documentElement.clientWidth + 1; }).map((e) => e.textContent.trim().slice(0, 60));
    });
    chk(!cut.length, "at 360 px every label, value, button and caption shows all its words", cut.join(" | "));
    await ctx.close();
  }


  /* K. Release 230 (the owner, November 30, 2026). A place you own
     nothing for: one line, the Depot's things for it with their prices,
     and a full-width button to its section there; with one owned,
     Nothing comes back first. Hide spots: the dots go, the places to
     press stay, a spot the keyboard is on shows itself, and the choice
     is kept on reload. */
  for (const width of [390, 1440]) {
    const { ctx, p } = await open("/you/room/", { width });
    await p.waitForSelector(".quarters-outside__svg", { timeout: 10000 }).catch(() => {});
    await p.locator("[data-quarters-in]").click();
    await p.waitForTimeout(700);
    await p.locator('.qspot[data-place="window"]').click();
    await p.waitForTimeout(250);
    const w = await p.evaluate(() => {
      const d = document.getElementById("quarters-sheet"), a = d.querySelector(".qsheet__shop"), cards = [...d.querySelectorAll(".qgrid > .qcard")], r = a && a.getBoundingClientRect(), body = d.querySelector(".qsheet__main").getBoundingClientRect();
      return { lead: d.querySelector("[data-quarters-sheet-lead]").textContent, radios: d.querySelectorAll("input[type=radio]").length, cards: cards.length, badges: cards.filter((c) => c.matches("[data-q-see]") && c.querySelector(".qcard__badge svg.coin") && /^\d+$/.test(c.querySelector(".qcard__badge").textContent.trim())).length, href: a && a.getAttribute("href"), text: a && a.textContent, primary: a && a.classList.contains("btn--primary"), full: r && Math.abs(r.width - body.width) <= 1, cols: getComputedStyle(d.querySelector(".qgrid")).gridTemplateColumns.split(" ").length, inside: cards.every((c) => { const b = c.getBoundingClientRect(), o = d.getBoundingClientRect(); return b.left >= o.left + 8 && b.right <= o.right - 8; }) };
    });
    const sold = Q.THINGS.filter((t) => t.place === "window").length;
    /* at the Tent, which has no window yet, the lead says so first (release 240) */
    chk(w.lead === "The Tent has no window yet: what you choose shows from the Hut. Nothing here yet." && w.radios === 0 && w.cards === sold && w.badges === sold, `${width} px: an empty Window says Nothing here yet. and shows the ${sold} windows things on sale, each with its price`, JSON.stringify(w));
    chk(w.href === "/you/shop/#depot-sec-q-window" && w.text === "Get windows in the Shop" && w.primary && w.full, `${width} px: a full-width primary button, Get windows in the Shop, opens the Shop's Window section`, JSON.stringify(w));
    chk(w.cols === (width < 600 ? 2 : 4) && w.inside, `${width} px: the grid is ${width < 600 ? 2 : 4} across, clear of the sheet's edges`, JSON.stringify(w));
    await p.keyboard.press("Escape");
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/you/room/", { width: 390, seedWith: { own: ["q:win-curtains"] } });
    await p.waitForSelector(".quarters-outside__svg", { timeout: 10000 }).catch(() => {});
    await p.locator("[data-quarters-in]").click();
    await p.waitForTimeout(700);
    await p.locator('.qspot[data-place="window"]').click();
    await p.waitForTimeout(250);
    const o = await p.evaluate(() => { const d = document.getElementById("quarters-sheet"), a = d.querySelector(".qsheet__shop"); return { lead: d.querySelector("[data-quarters-sheet-lead]").textContent, first: d.querySelector(".qgrid > .qcard").textContent.trim(), radios: [...d.querySelectorAll("input[type=radio]")].map((r) => r.value), primary: a && a.classList.contains("btn--primary") }; });
    chk(o.lead === "The Tent has no window yet: what you choose shows from the Hut." && o.first === "Nothing" && JSON.stringify(o.radios) === JSON.stringify(["", "win-curtains"]) && o.primary === false, "with one window owned, Nothing comes first to clear the place, then the curtains, and the Shop's button is a plain one; the Tent says the window shows from the Hut", JSON.stringify(o));
    await p.keyboard.press("Escape");
    await p.locator("[data-quarters-out]").click();
    await p.waitForTimeout(700);
    /* Hide spots. */
    const t = p.locator("[data-quarters-spots-toggle]");
    const dot = () => p.evaluate(() => { const b = document.querySelector("[data-quarters-in]"); return { dot: getComputedStyle(b, "::before").display !== "none", tag: getComputedStyle(b.querySelector(".qspot__tag")).opacity }; });
    chk(await t.getAttribute("aria-pressed") === "false" && (await t.textContent()).trim() === "Hide spots" && (await dot()).dot, "spots show at first, and Hide spots is not pressed");
    await t.click();
    await p.waitForTimeout(300);
    const h = await dot();
    chk(await t.getAttribute("aria-pressed") === "true" && !h.dot && h.tag === "0", "Hide spots takes away the dots and the door's tag", JSON.stringify(h));
    await p.reload({ waitUntil: "load" });
    await p.waitForSelector(".quarters-outside__svg", { timeout: 10000 }).catch(() => {});
    chk(await p.locator("[data-quarters-spots-toggle]").getAttribute("aria-pressed") === "true" && !(await dot()).dot, "the choice is kept on reload");
    await p.locator('.qspot[data-place="roof"]').click();
    await p.waitForTimeout(250);
    chk(await p.evaluate(() => document.getElementById("quarters-sheet").open && document.getElementById("quarters-sheet-title").textContent === "Roof"), "pressing a hidden spot still opens its place");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    await p.locator("[data-quarters-in]").focus();
    await p.keyboard.press("Shift+Tab");
    await p.keyboard.press("Tab");
    await p.waitForTimeout(300);
    const f = await p.evaluate(() => { const b = document.activeElement; return { door: b.matches("[data-quarters-in]"), dot: getComputedStyle(b, "::before").display !== "none", tag: getComputedStyle(b.querySelector(".qspot__tag")).opacity }; });
    chk(f.door && f.dot && f.tag !== "0", "Tab to a hidden spot shows it, its dot and its name", JSON.stringify(f));
    await p.locator("[data-quarters-spots-toggle]").click();
    await p.waitForTimeout(300);
    chk(await p.locator("[data-quarters-spots-toggle]").getAttribute("aria-pressed") === "false" && (await dot()).dot, "pressed again, the spots come back");
    await ctx.close();
  }

  /* H. The scene is the page (QW1; the owner, November 29, 2026): the
     outside first, its door a button into the room (#inside), and Back
     out again; a button over each place, lined up with the drawing at
     every width and in both themes; the choices beside the spot on a
     computer and as a sheet on a phone; List view, remembered; the
     keyboard's path; and no motion when the device asks for less. */
  const aligned = (p, sel) => p.evaluate((sel) => {
    const view = document.querySelector(sel), svg = view.querySelector(".qscene__art svg"), stage = view.closest(".qscene__stage");
    const sr = svg.getBoundingClientRect(), st = stage.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    const bad = [];
    if (Math.abs(sr.width - st.width) > 1 || Math.abs(sr.height - st.height) > 1) bad.push(`drawing ${sr.width}x${sr.height} in a stage ${st.width}x${st.height}`);
    const spots = [...view.querySelectorAll(".qspot")];
    for (const b of spots) {
      const r = b.getBoundingClientRect();
      const ux = ((r.left + r.width / 2 - sr.left) / sr.width) * vb.width, uy = ((r.top + r.height / 2 - sr.top) / sr.height) * vb.height;
      if (Math.abs(ux - Number(b.dataset.cx)) > 0.6 || Math.abs(uy - Number(b.dataset.cy)) > 0.6) bad.push(`${b.textContent} off by ${(ux - b.dataset.cx).toFixed(1)},${(uy - b.dataset.cy).toFixed(1)}`);
      if (r.width < 43.5 || r.height < 43.5) bad.push(`${b.textContent} ${r.width}x${r.height}`);
      if (!b.textContent.trim()) bad.push("a spot with no name");
    }
    /* the name a screen reader hears: words marked aria-hidden (the Hut's short "250/250" tag) are left out */
    const heard = (b) => { const c = b.cloneNode(true); for (const h of c.querySelectorAll('[aria-hidden="true"]')) h.remove(); return c.textContent; };
    return { n: spots.length, bad, names: spots.map(heard) };
  }, sel);
  for (const theme of ["light", "dark"]) for (const width of [320, 390, 768, 1440]) {
    const where = `${theme}, ${width} px`;
    const { ctx, p } = await open("/you/room/", { width, theme });
    await p.waitForSelector(".quarters-outside__svg", { timeout: 10000 }).catch(() => {});
    const first = await p.evaluate(() => ({ out: !document.querySelector("[data-quarters-outside]").hidden, inn: !document.querySelector("[data-quarters-room]").hidden, list: !document.querySelector("[data-quarters-list]").hidden, top: document.querySelector(".qscene").getBoundingClientRect().top }));
    chk(first.out && !first.inn && !first.list && first.top < 400, `${where}: the page opens on the outside, near the top, with no list above it`, JSON.stringify(first));
    const o = await aligned(p, "[data-quarters-outside]");
    chk(!o.bad.length && o.names.some((x) => x === "Go inside the Tent") && o.names.some((x) => /^Hut: [\d,]+ of 250 coins, ten days of practice earned$/.test(x)) && ["Door", "Roof", "Yard"].every((k) => o.names.some((x) => x.startsWith(`${k}: `))), `${where}: outside, the door, the Door, Roof and Yard, and the scaffolding are named buttons on their places, 44 px at least`, o.bad.concat(o.names).join(" | "));
    await p.locator("[data-quarters-in]").click();
    await p.waitForTimeout(700);
    const i = await aligned(p, "[data-quarters-room]");
    const st = await p.evaluate(() => ({ hash: location.hash, out: !document.querySelector("[data-quarters-outside]").hidden, inn: !document.querySelector("[data-quarters-room]").hidden }));
    chk(st.hash === "#inside" && st.inn && !st.out, `${where}: the door takes you inside, and the address says #inside`, JSON.stringify(st));
    /* the Wallpaper and the Flooring are the walls and the floor as a whole: rows in List view, not spots (release 288) */
    chk(i.n === 10 && !i.bad.length && Q.PLACES.filter((pl) => !["wallpaper", "flooring"].includes(pl.id)).every((pl) => i.names.some((x) => x.startsWith(`${pl.name}: `))), `${where}: inside, a named button over each of the ten places with a spot, lined up with the drawing`, i.bad.concat(i.names).join(" | "));
    if (theme === "light" && width === 1440) {
      await p.locator('.qspot[data-place="desk"]').click();
      await p.waitForTimeout(250);
      const pop = await p.evaluate(() => { const d = document.getElementById("quarters-sheet"), r = d.getBoundingClientRect(), s = document.querySelector('.qspot[data-place="desk"]').getBoundingClientRect(); return { pop: d.open && d.classList.contains("is-pop"), beside: r.left >= s.right - 1 || r.right <= s.left + 1, inView: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, link: !!d.querySelector('a[href="/you/shop/#depot-sec-q-desk"]') }; });
      chk(pop.pop && pop.beside && pop.inView && pop.link, "on a computer the desk's choices open beside its spot, with the Shop's desk section a link away", JSON.stringify(pop));
      await p.keyboard.press("Escape");
      await p.goBack();
      await p.waitForTimeout(700);
      const back = await p.evaluate(() => ({ hash: location.hash, out: !document.querySelector("[data-quarters-outside]").hidden, inn: !document.querySelector("[data-quarters-room]").hidden }));
      chk(back.hash === "" && back.out && !back.inn, "the browser's Back steps outside", JSON.stringify(back));
    }
    if (theme === "light" && width === 390) {
      await p.locator('.qspot[data-place="pet"]').click();
      await p.waitForTimeout(250);
      const sh = await p.evaluate(() => { const d = document.getElementById("quarters-sheet"), r = d.getBoundingClientRect(); return { open: d.open, pop: d.classList.contains("is-pop"), bottom: Math.abs(r.bottom - innerHeight) <= 2 }; });
      chk(sh.open && !sh.pop && sh.bottom, "on a phone the choices rise as a sheet", JSON.stringify(sh));
      await p.keyboard.press("Escape");
      await p.locator("[data-quarters-out]").click();
      await p.waitForTimeout(700);
      chk(await p.evaluate(() => location.hash === "" && !document.querySelector("[data-quarters-outside]").hidden), "Step outside brings the view out again");
      /* The keyboard's path: Enter on the door, Tab through the room in
         the order it is read, Escape out to the door. */
      await p.locator("[data-quarters-in]").focus();
      await p.keyboard.press("Enter");
      await p.waitForTimeout(700);
      const order = [];
      chk(await p.evaluate(() => document.activeElement === document.querySelector("[data-quarters-room]")), "Enter on the door goes in, the focus on the room");
      for (let k = 0; k < 11; k++) { await p.keyboard.press("Tab"); order.push(await p.evaluate(() => document.activeElement.dataset.place || (document.activeElement.matches("[data-quarters-out]") ? "out" : document.activeElement.tagName))); }
      chk(JSON.stringify(order) === JSON.stringify(["window", "art", "light", "wall", "shelf", "library", "desk", "keyboard", "floor", "pet", "out"]), "Tab goes through the room top to bottom, then Step outside", order.join(","));
      const ring = await p.evaluate(() => { const b = document.querySelector('.qspot[data-place="desk"]'); b.focus(); const cs = getComputedStyle(b); return cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2; });
      chk(ring, "a spot in focus shows a ring");
      await p.keyboard.press("Escape");
      await p.waitForTimeout(700);
      chk(await p.evaluate(() => !document.querySelector("[data-quarters-outside]").hidden && document.activeElement && document.activeElement.matches("[data-quarters-in]")), "Escape steps outside, the focus back on the door");
      /* List view, remembered in this browser. */
      await p.locator("[data-quarters-listview]").click();
      const lv = async () => p.evaluate(() => ({ pressed: document.querySelector("[data-quarters-listview]").getAttribute("aria-pressed"), scene: !document.querySelector("[data-quarters-scene]").hidden, list: !document.querySelector("[data-quarters-list]").hidden, rows: [...document.querySelectorAll("[data-quarters-places] button")].filter((b) => b.offsetParent).length }));
      const a = await lv();
      await p.reload({ waitUntil: "load" });
      await p.waitForTimeout(300);
      const b2 = await lv();
      chk(a.pressed === "true" && !a.scene && a.list && a.rows === 12 && JSON.stringify(a) === JSON.stringify(b2), "List view shows the twelve places as rows, and stays after a reload", JSON.stringify([a, b2]));
      await p.locator("[data-quarters-listview]").click();
      chk((await lv()).scene, "List view off brings the scene back");
    }
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/you/room/", { width: 390, reduced: true });
    await p.waitForSelector(".quarters-outside__svg", { timeout: 10000 }).catch(() => {});
    await p.locator("[data-quarters-in]").click();
    const r = await p.evaluate(() => ({ inn: !document.querySelector("[data-quarters-room]").hidden, out: !document.querySelector("[data-quarters-outside]").hidden, anims: document.getAnimations().filter((a) => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest(".qscene")).length }));
    chk(r.inn && !r.out && r.anims === 0, "with reduced motion the door goes in at once, with nothing moving", JSON.stringify(r));
    await ctx.close();
  }

  /* J. The living sky. */
  console.log("\n## J. The living sky, in a browser");
  const skyState = (p) => p.evaluate(() => {
    const sc = document.querySelector("[data-quarters-scene]"), L = document.querySelector(".qsky");
    const op = (sel) => { const e = L && L.querySelector(sel); return e ? +getComputedStyle(e).opacity : -1; };
    const hidden = document.querySelector("[data-quarters-outside] svg [data-sky]");
    const anims = document.getAnimations().filter((a) => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest(".qscene"));
    return {
      sky: sc.dataset.sky, moon: sc.dataset.moon, lit: +sc.dataset.moonLit, up: sc.dataset.moonUp,
      layer: !!L && !L.hidden && getComputedStyle(L).display !== "none", bg: L ? L.style.background : "",
      stars: op(".qsky__stars"), sun: op("[data-sky-sun]"), moonOp: op("[data-sky-moon]"),
      artSkyHidden: !!hidden && getComputedStyle(hidden).display === "none",
      label: (document.querySelector(".quarters-outside__svg") || { getAttribute: () => "" }).getAttribute("aria-label"),
      running: anims.filter((a) => a.playState === "running").length, all: anims.length,
      transitions: L ? getComputedStyle(L.querySelector(".qsky__track")).transitionDuration : "",
    };
  });
  const NY = "America/New_York";
  for (const theme of ["light", "dark"]) for (const [want, t] of HOURS) {
    const { ctx, p } = await open(`/you/room/?qdate=2026-12-25&qtime=${t}`, { width: theme === "light" ? 390 : 1280, theme, tz: NY });
    await p.waitForSelector(".quarters-outside__svg", { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(150);
    const s2 = await skyState(p), n2 = nodeSky[want];
    const where = `${theme}, December 25 at ${t}`;
    chk(s2.layer && s2.artSkyHidden && s2.sky === want && /color-mix/.test(s2.bg), `${where}: the sky is ${want}, drawn behind the scene from the theme's paper`, JSON.stringify(s2));
    const lightOk = want === "day" ? s2.stars < 0.02 && s2.sun > 0.9 && s2.moonOp === 0 : want === "night" ? s2.stars > 0.98 && s2.sun === 0 : s2.stars < 0.9;
    chk(lightOk && s2.moon === n2.moon.name && Math.abs(s2.lit - n2.moon.lit) < 0.002 && (want !== "night" || (n2.moon.up && s2.moonOp > 0.9)), `${where}: stars ${s2.stars.toFixed(2)}, sun ${s2.sun.toFixed(2)}, the ${s2.moon} ${s2.moonOp > 0 ? "up" : "not shown"}`, JSON.stringify(s2));
    chk(new RegExp(`, ${({ dawn: "at dawn", day: "by day", dusk: "at dusk", night: "at night" })[want]}`).test(s2.label) && /snow on the ground/.test(s2.label), `${where}: the outside's name says the hour and the snow`, s2.label);
    if (want === "night" && theme === "light") {
      chk(s2.running > 20, `${where}: the stars twinkle (${s2.running} running)`);
      /* Hidden: everything in the scene stops, and starts again. */
      await p.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); document.dispatchEvent(new Event("visibilitychange")); });
      const hid = await skyState(p);
      await p.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" }); document.dispatchEvent(new Event("visibilitychange")); });
      const back = await skyState(p);
      chk(hid.running === 0 && hid.all > 20 && back.running > 20, `while the page is hidden nothing moves (${hid.all} paused), and it moves again on return`, JSON.stringify([hid.running, back.running]));
      /* Off screen: the same. */
      await p.evaluate(() => { document.body.style.paddingBottom = "4000px"; scrollTo(0, 3500); });
      await p.waitForTimeout(400);
      const away = await skyState(p);
      await p.evaluate(() => scrollTo(0, 0));
      await p.waitForTimeout(400);
      const near = await skyState(p);
      chk(away.running === 0 && near.running > 20, "while the scene is off screen nothing moves, and it moves again in view", JSON.stringify([away.running, near.running]));
      /* A shooting star, now and then: the first within half a minute. */
      const shot = await p.waitForSelector(".qsky__shoot", { state: "attached", timeout: 30000 }).then(() => true).catch(() => false);
      chk(shot, "a shooting star crosses the night sky within half a minute");
    }
    await ctx.close();
  }
  /* The moon's phase on three dates, against the count above. */
  for (const m of MOONS) {
    const d = new Date(m.ms);
    const iso = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
    const hm = `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
    const { ctx, p } = await open(`/you/room/?qdate=${iso}&qtime=${hm}`, { width: 390, tz: "UTC", reseed: false });
    await p.waitForSelector(".quarters-outside__svg", { timeout: 10000 }).catch(() => {});
    const s3 = await skyState(p);
    chk(s3.moon === m.name && Math.abs(s3.lit - litAt(m.ms)) < 0.002, `the page's moon on ${iso}: ${s3.moon}, ${(s3.lit * 100).toFixed(1)} percent lit`, JSON.stringify(s3));
    await ctx.close();
  }
  /* Inside at night: the window shows the hour's sky; with less motion,
     a still frame, the right moon, nothing moving. */
  for (const reduced of [false, true]) {
    const { ctx, p } = await open("/you/room/?qdate=2026-12-25&qtime=21:30#inside", { width: 390, reduced, tz: NY, seedWith: { own: ["q:step-2", "q:step-3", "q:pet-cat"] } });
    await p.evaluate(async () => { const m = await import("/assets/js/social/my-quarters.js"); m.placeThing("pet", "pet-cat"); });
    await p.waitForTimeout(250);
    const w = await p.evaluate(() => { const h = document.querySelector("[data-quarters-room] [data-window-sky]"); return { stars: h ? h.querySelectorAll("circle").length : -1, moon: !!(h && h.querySelector("[data-window-moon]")), book: !!document.querySelector("[data-quarters-room] .page-turn"), pet: !!document.querySelector("[data-quarters-room] .breathe"), glow: getComputedStyle(document.querySelector("[data-quarters-room] svg")).getPropertyValue("--qs-glow").trim() }; });
    const s4 = await skyState(p);
    if (!reduced) chk(w.stars >= 8 && w.moon && w.book && w.pet && +w.glow > 1.2 && s4.running > 0, "inside at night: the window has the stars and the moon, the lights glow larger, the book and the pet move", JSON.stringify({ ...w, running: s4.running }));
    else {
      await p.locator("[data-quarters-out]").click();
      await p.waitForTimeout(200);
      const s5 = await skyState(p);
      await p.waitForTimeout(1200);
      chk(s5.sky === "night" && s5.moon === nodeSky.night.moon.name && s5.moonOp > 0.9 && w.stars >= 8 && s5.all === 0 && s5.transitions === "0s" && !(await p.locator(".qsky__shoot").count()), "with reduced motion: a still frame of the night, the right moon, nothing moving, no shooting star", JSON.stringify(s5));
    }
    await ctx.close();
  }
  /* L. The Art place (release 253): its sheet, from its spot. The
     pictures first, under one row: Frame (its swatch and name, opening
     the frames as release 230's cards in a panel of the sheet, the free
     one yours, the Depot a link away) and Change the art, starting at
     Every day; the site's pictures as check boxes, each named in full; a
     search; and what is chosen hangs in the room, in the frame chosen. On
     a phone the row and the first pictures are on the first screen. At
     the Tent the sheet says it shows from the Hut. */
  {
    const QA = await import("../src/assets/js/engine/quarters-art.js");
    const { ctx, p } = await open("/you/room/#inside", { width: 1280, seedWith: { own: ["q:step-2", "q:frame-oak"] } });
    await p.waitForSelector('.qspot[data-place="art"]', { state: "attached", timeout: 10000 }).catch(() => {});
    chk(/^Art: nothing yet$/.test((await p.locator('.qspot[data-place="art"]').textContent().catch(() => "")) || "") && await p.locator("[data-quarters-room] [data-art-frame]").count() === 0, "the Art place: a named spot under your picture, empty at first");
    await p.locator('.qspot[data-place="art"]').click();
    await p.waitForSelector("#quarters-art[open]", { timeout: 3000 }).catch(() => {});
    const a0 = await p.evaluate(() => {
      const d = document.getElementById("quarters-art");
      return {
        lead: d.querySelector("[data-quarters-art-lead]").textContent,
        order: [...d.querySelectorAll("[data-quarters-art-frame-open], [data-quarters-art-every], [data-quarters-art-search], [data-art-piece]")].slice(0, 4).map((e) => e.matches("[data-quarters-art-frame-open]") ? "frame" : e.matches("select") ? "every" : e.matches("[type=search]") ? "search" : "piece"),
        row: (() => { const a = d.querySelector("[data-quarters-art-frame-open]").getBoundingClientRect(), b = d.querySelector("[data-quarters-art-every]").getBoundingClientRect(); return Math.abs(a.top - b.top) < a.height; })(),
        btn: d.querySelector("[data-quarters-art-frame-open]").getAttribute("aria-label"), swatch: !!d.querySelector("[data-quarters-art-frame-swatch] svg path"),
        framesHidden: d.querySelector("[data-q-frames]").hidden,
        radios: [...d.querySelectorAll('[data-quarters-art-frames] input[type=radio]')].map((r) => `${r.value}:${r.checked}`),
        locked: [...d.querySelectorAll("[data-quarters-art-frames] [data-q-see]")].map((b) => `${b.dataset.qSee}:${b.querySelector(".qcard__badge").textContent.trim()}`),
        shop: (d.querySelector("[data-quarters-art-shop] a") || {}).getAttribute?.("href") || "",
        every: [...d.querySelectorAll("[data-quarters-art-every] option")].map((o) => o.textContent), value: d.querySelector("[data-quarters-art-every]").value,
        everyName: (d.querySelector("[data-quarters-art-every]").labels[0] || {}).textContent,
        cards: d.querySelectorAll("[data-art-piece]").length, imgs: d.querySelectorAll(".qcard--piece img").length,
        named: [...d.querySelectorAll(".qcard--piece")].every((c) => c.querySelector(".qcard__name").textContent.trim() && c.querySelector("input").labels[0] === c),
        count: d.querySelector("[data-quarters-art-count]").textContent, pop: d.classList.contains("is-pop"),
      };
    });
    const sold = Q.FRAMES.filter((f) => f.grade !== "free");
    chk(JSON.stringify(a0.order) === JSON.stringify(["frame", "every", "search", "piece"]) && a0.row && a0.btn === "Frame: Plain wood frame" && a0.swatch && a0.framesHidden, "the pictures come first, under one row of Frame, with its swatch and name, and Change the art", JSON.stringify(a0));
    await p.locator("#quarters-art [data-quarters-art-frame-open]").click();
    await p.waitForTimeout(150);
    const fp = await p.evaluate(() => { const d = document.getElementById("quarters-art"); return { panel: !d.querySelector("[data-q-frames]").hidden, main: !d.querySelector("[data-q-main]").hidden, focus: document.activeElement && document.activeElement.matches(".qframes__title") }; });
    chk(fp.panel && !fp.main && fp.focus, "Frame opens the frames in the sheet, the focus on its title", JSON.stringify(fp));
    chk(a0.lead === "" && JSON.stringify(a0.radios) === JSON.stringify(["frame-wood:true", "frame-oak:false"]) && JSON.stringify(a0.locked) === JSON.stringify(sold.filter((f) => f.id !== "frame-oak").map((f) => `${f.id}:${Q.priceOfKey(`q:${f.id}`)}`)) && a0.shop === "/you/shop/#depot-sec-q-art" && a0.pop,
      "the Art sheet opens beside its spot; its frames: those you own as choices, the plain wood one chosen, the rest with their prices, and the Shop's frames a link away", JSON.stringify(a0));
    await p.locator('#quarters-art label.qcard:has(input[value="frame-oak"])').click();
    await p.waitForTimeout(150);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(150);
    const fb = await p.evaluate(() => { const d = document.getElementById("quarters-art"); return { open: d.open, main: !d.querySelector("[data-q-main]").hidden, focus: document.activeElement && document.activeElement.matches("[data-quarters-art-frame-open]"), name: d.querySelector("[data-quarters-art-frame-name]").textContent }; });
    chk(fb.open && fb.main && fb.focus && fb.name === "Dark oak frame", "a frame chosen, Escape goes back to the pictures, the focus on Frame, which names it", JSON.stringify(fb));
    chk(JSON.stringify(a0.every) === JSON.stringify(["Never", "Each visit", "Every hour", "Every day"]) && a0.value === "day" && /Change the art/.test(a0.everyName), "Change the art: Never, Each visit, Every hour and Every day, on from the start at Every day", JSON.stringify(a0));
    chk(a0.cards === QA.ART_PIECES.length && a0.imgs === a0.cards && a0.named && /^None chosen yet/.test(a0.count), `every one of the site's ${QA.ART_PIECES.length} pictures is a card with its small picture and its name, none chosen yet`, JSON.stringify(a0));
    const [p1, p2] = [QA.ART_PIECES[0], QA.ART_PIECES[1]];
    await p.locator(`#quarters-art label[data-piece="${p1.id}"]`).click();
    await p.locator(`#quarters-art label[data-piece="${p2.id}"]`).click();
    await p.waitForTimeout(200);
    const a1 = await p.evaluate(() => ({ frame: (document.querySelector("[data-quarters-room] [data-art-frame]") || { dataset: {} }).dataset.artFrame, pieces: [...document.querySelectorAll("[data-quarters-room] [data-art-piece]")].map((x) => x.dataset.artPiece), ring: [...document.querySelectorAll("#quarters-art .qcard--piece")].filter((c) => c.querySelector("input:checked")).every((c) => getComputedStyle(c).boxShadow !== "none" && getComputedStyle(c.querySelector(".qcard__check")).display !== "none"), count: document.querySelector("[data-quarters-art-count]").textContent, label: document.querySelector(".quarters-room__svg").getAttribute("aria-label"), note: document.getElementById("quarters-status").textContent }));
    const up = QA.pieceNow({ pieces: [p1.id, p2.id], every: "day" }, new Date());
    chk(a1.frame === "frame-oak" && a1.pieces.length >= 1 && a1.pieces.every((x) => [p1.id, p2.id].includes(x)) && a1.ring && /^2 chosen\. They take turns/.test(a1.count) && a1.label.includes(`On the wall: ${QA.pieceLabel(up)}, in the dark oak frame.`) && / added\. 2 pictures take turns in the frame\.$/.test(a1.note),
      "two pictures chosen, ringed and ticked, hang in turn in the dark oak frame, and the room's name says which is up", JSON.stringify(a1));
    await p.fill("#quarters-art [data-quarters-art-search]", "cezanne");
    const s1 = await p.evaluate(() => [...document.querySelectorAll("#quarters-art .qcard--piece")].filter((c) => !c.hidden).map((c) => c.textContent));
    chk(s1.length > 0 && s1.length < a0.cards && s1.every((t) => /C.zanne/.test(t)), "the search finds a painter's pictures, accents or none", s1.length);
    await p.fill("#quarters-art [data-quarters-art-search]", "");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(150);
    chk(await p.evaluate(() => !document.getElementById("quarters-art").open && document.activeElement && document.activeElement.dataset.place === "art"), "Escape closes the sheet, the focus back on the Art spot");
    await p.setViewportSize({ width: 390, height: 844 });
    await p.locator('.qspot[data-place="art"]').click();
    await p.waitForTimeout(400);
    const ph = await p.evaluate(() => { const d = document.getElementById("quarters-art"), r = d.querySelector(".qart-bar").getBoundingClientRect(), c = d.querySelector(".qcard--piece").getBoundingClientRect(); return { pop: d.classList.contains("is-pop"), bar: r.bottom <= innerHeight, card: c.top < innerHeight - 40 }; });
    chk(!ph.pop && ph.bar && ph.card, "on a phone the sheet's first screen shows the row and the first pictures", JSON.stringify(ph));
    await p.keyboard.press("Escape");
    await p.setViewportSize({ width: 360, height: 780 });
    await p.locator('.qspot[data-place="art"]').click();
    await p.waitForTimeout(300);
    const cut = await p.evaluate(() => [...document.querySelectorAll("#quarters-art .qcard__name, #quarters-art .qcard__by, #quarters-art .qart-every__label, #quarters-art .qart-frame-btn__name")].filter((l) => { const cs = getComputedStyle(l); return cs.textOverflow === "ellipsis" || l.scrollWidth > l.clientWidth + 1; }).map((l) => l.textContent).slice(0, 5));
    chk(!cut.length, "at 360 px every picture's name and painter in the Art sheet wraps, never cut", cut.join(" | "));
    await p.keyboard.press("Escape");
    await ctx.close();
    const t2 = await open("/you/room/#inside", { width: 390 });
    await t2.p.waitForSelector('.qspot[data-place="art"]', { state: "attached", timeout: 10000 }).catch(() => {});
    await t2.p.locator('.qspot[data-place="art"]').click();
    await t2.p.waitForTimeout(250);
    chk((await t2.p.locator("#quarters-art [data-quarters-art-lead]").textContent()) === "The Tent has no wall for art yet: what you choose shows from the Hut.", "at the Tent the Art sheet says the art shows from the Hut");
    await t2.ctx.close();
  }
  /* M. The room shows your practice (release 299): the calendar from
     the Tent, today's mission card from the Bungalow, each named, and
     the room's own name says so. */
  for (const [own, calendar, mission] of [[[], true, false], [["q:step-2"], true, false], [["q:step-2", "q:step-3"], true, true], [["q:step-2", "q:step-3", "q:step-4", "q:step-5"], true, true]]) {
    const step = own.length + 1, where = `step ${step}`;
    const { ctx, p } = await open("/you/room/#inside", { width: 1280, seedWith: { own } });
    await p.waitForSelector(".quarters-room__svg", { state: "attached", timeout: 10000 }).catch(() => {});
    const r = await p.evaluate(() => {
      const svg = document.querySelector("[data-quarters-room] .quarters-room__svg");
      const cal = svg.querySelector('[data-q-fixed="calendar"]'), mis = svg.querySelector('[data-q-fixed="mission"]');
      const leaf = cal ? (cal.querySelector('path[fill="var(--vb-leaf)"]') || { getAttribute: () => "" }).getAttribute("d") : "";
      const box = (g) => { if (!g) return null; const b = g.getBoundingClientRect(), s = svg.getBoundingClientRect(); return b.width > 4 && b.height > 4 && b.left >= s.left && b.right <= s.right && b.top >= s.top && b.bottom <= s.bottom; };
      return { cal: !!cal, mis: !!mis, calName: cal && cal.querySelector("title") ? cal.querySelector("title").textContent : "", misName: mis && mis.querySelector("title") ? mis.querySelector("title").textContent : "", marks: (leaf.match(/M/g) || []).length, today: new Date().getDate(), label: svg.getAttribute("aria-label"), calIn: box(cal), misIn: box(mis), ticks: mis ? mis.querySelectorAll('path[fill="var(--vb-leaf)"]').length : 0 };
    });
    const want = Math.min(r.today, 22);
    chk(r.cal === calendar && r.mis === mission, `${where}: the calendar ${calendar ? "hangs" : "is not drawn"} and the mission card ${mission ? "is pinned" : "is not drawn"}`, JSON.stringify(r));
    chk(r.cal && r.marks === want && r.calName === `A calendar marks ${want} ${want === 1 ? "day" : "days"} practiced this month.`, `${where}: the calendar marks each of the ${want} days practiced this month, and is named so`, JSON.stringify(r));
    chk(r.cal && r.calIn === true && (!mission || r.misIn === true), `${where}: the drawings are in the room, whole`, JSON.stringify(r));
    chk((r.label || "").includes(`A calendar marks ${want} ${want === 1 ? "day" : "days"} practiced this month.`) && (mission ? /Today's mission: (\d of \d done|done)\./.test(r.label) && /^Today's mission: (\d of \d done|done)\.$/.test(r.misName) && r.label.includes(r.misName) : !/Today's mission/.test(r.label)), `${where}: the room's name carries the calendar's sentence${mission ? " and the mission's" : ", and no mission"}`, r.label);
    chk(!/\bmissed\b|\bmiss\b|\blost\b|skipped/i.test(r.label), `${where}: the room's name never speaks of a loss`);
    await ctx.close();
  }
  /* O. Your bests and your reading (release 300): plaques on the trophy
     shelf and a ribbon in the book in progress, each named by its
     sentence; the room's name carries them; pressing the shelf and the
     library still opens their sheets, each with one link that leads on
     (the achievements; the reader at the saved place); a visitor sees
     bests only when the profile shows them, and never the ribbon. */
  {
    const TB = { "time:60|en-1k|-|standard|qwerty": { wpm: 72, acc: 97, at: "2026-12-01T10:00:00Z" }, "time:15|en-1k|-|standard|qwerty": { wpm: 81, acc: 96, at: "2026-12-01T10:00:00Z" }, "words:25|en-1k|-|standard|qwerty": { wpm: 64, acc: 98, at: "2026-12-01T10:00:00Z" } };
    const RD = { "book:pride-and-prejudice": { at: "2026-12-02T10:00:00Z", ch: 3, para: 4 } };
    const LINES = ["Your best is 81 wpm in the 15-second test.", "Your best is 72 wpm in the 60-second test.", "Your best is 64 wpm in the 25-word test."];
    const RIBBON = "A ribbon marks your place in the book you are reading.";
    const read = (p) => p.evaluate(() => {
      const svg = document.querySelector("[data-quarters-room] .quarters-room__svg"), s = svg.getBoundingClientRect();
      const whole = (g) => { const b = g.getBoundingClientRect(); return b.width > 2 && b.height > 4 && b.left >= s.left && b.right <= s.right && b.top >= s.top && b.bottom <= s.bottom; };
      const best = [...svg.querySelectorAll('[data-q-fixed="best"]')], rib = svg.querySelector('[data-q-fixed="ribbon"]');
      return { n: best.length, names: best.map((g) => g.querySelector("title").textContent), whole: best.every(whole), rib: !!rib, ribName: rib ? rib.querySelector("title").textContent : "", ribWhole: rib ? whole(rib) : null, label: svg.getAttribute("aria-label") };
    });
    const hut = ["q:step-2", "q:step-3", "q:step-4"];
    {
      const { ctx, p } = await open("/you/room/#inside", { width: 1280, seedWith: { own: hut, testBests: TB, reading: RD } });
      await p.waitForSelector('.quarters-room__svg [data-q-fixed="best"]', { state: "attached", timeout: 10000 }).catch(() => {});
      const r = await read(p);
      chk(r.n === 3 && JSON.stringify(r.names) === JSON.stringify(LINES) && r.whole, "step 4: three bests stand on the trophy shelf, in the standard order, each named by its sentence, whole in the room", JSON.stringify(r));
      chk(r.rib && r.ribName === RIBBON && r.ribWhole === true, "step 4: a ribbon hangs from a book of the library, named, whole in the room", JSON.stringify(r));
      chk(LINES.every((l) => r.label.includes(l)) && r.label.includes(RIBBON), "the room's name carries each best's sentence and the ribbon's", r.label);
      chk(!/\bmissed\b|\blost\b|never set/i.test(r.label), "the room's name never speaks of a loss");
      /* the trophy shelf: its sheet, with one link to the achievements */
      await p.locator('.qspot[data-place="shelf"]').click();
      await p.waitForFunction(() => document.getElementById("quarters-sheet").open, null, { timeout: 4000 }).catch(() => {});
      const sh = await p.evaluate(() => { const d = document.getElementById("quarters-sheet"), a = [...d.querySelectorAll("[data-quarters-sheet-foot] a.qsheet__go")]; return { open: d.open, title: document.getElementById("quarters-sheet-title").textContent, links: a.map((x) => [x.textContent, x.getAttribute("href")]), choices: d.querySelectorAll("[data-quarters-choices] .qcard").length }; });
      chk(sh.open && sh.title === "Trophy shelf" && sh.choices > 0 && sh.links.length === 1 && sh.links[0][1] === "/stats/#achievements" && sh.links[0][0] === "See your achievements", "pressing the trophy shelf still opens its sheet, with one link to your achievements", JSON.stringify(sh));
      await p.locator("#quarters-sheet a.qsheet__go").click();
      await p.waitForURL(/\/stats\/#achievements$/, { timeout: 8000 }).catch(() => {});
      chk(/\/stats\/#achievements$/.test(p.url()), "the link opens Stats at the achievements", p.url());
      await ctx.close();
    }
    {
      const { ctx, p } = await open("/you/room/#inside", { width: 1280, seedWith: { own: hut, testBests: TB, reading: RD } });
      await p.waitForSelector('.qspot[data-place="library"]', { state: "attached", timeout: 10000 }).catch(() => {});
      await p.locator('.qspot[data-place="library"]').click();
      await p.waitForFunction(() => document.getElementById("quarters-sheet").open, null, { timeout: 4000 }).catch(() => {});
      const lb = await p.evaluate(() => { const d = document.getElementById("quarters-sheet"), a = [...d.querySelectorAll("[data-quarters-sheet-foot] a.qsheet__go")]; return { open: d.open, title: document.getElementById("quarters-sheet-title").textContent, links: a.map((x) => [x.textContent, x.getAttribute("href")]), choices: d.querySelectorAll("[data-quarters-choices] .qcard").length }; });
      chk(lb.open && lb.title === "Library shelf" && lb.choices > 0 && lb.links.length === 1 && lb.links[0][0] === "Open your book at your place" && lb.links[0][1] === "/read/?book=pride-and-prejudice&zen=1", "pressing the library shelf with a book in progress still opens its sheet, with one link that opens the reader at your place", JSON.stringify(lb));
      await p.locator("#quarters-sheet a.qsheet__go").click();
      await p.waitForURL(/\/read\/\?book=pride-and-prejudice/, { timeout: 8000 }).catch(() => {});
      chk(/\/read\/\?book=pride-and-prejudice/.test(p.url()), "the link opens the reader on that book", p.url());
      await ctx.close();
    }
    {
      /* the keyboard's place is the bench: its sheet opens the workbench (after release 327) */
      const { ctx, p } = await open("/you/room/#inside", { width: 1280, seedWith: { own: hut } });
      await p.waitForSelector('.qspot[data-place="keyboard"]', { state: "attached", timeout: 10000 }).catch(() => {});
      await p.locator('.qspot[data-place="keyboard"]').click();
      await p.waitForFunction(() => document.getElementById("quarters-sheet").open, null, { timeout: 4000 }).catch(() => {});
      const kb = await p.evaluate(() => { const d = document.getElementById("quarters-sheet"), a = [...d.querySelectorAll("[data-quarters-sheet-foot] a.qsheet__go")]; return { open: d.open, title: document.getElementById("quarters-sheet-title").textContent, links: a.map((x) => [x.textContent, x.getAttribute("href")]) }; });
      chk(kb.open && kb.title === "Keyboard" && kb.links.length === 1 && kb.links[0][0] === "Build your keyboard" && kb.links[0][1] === "/keyboard/", "pressing the keyboard's place opens its sheet, with one link to the workbench", JSON.stringify(kb));
      await ctx.close();
    }
    {
      /* no book in progress: no ribbon, no link; the shelf's link stays */
      const { ctx, p } = await open("/you/room/#inside", { width: 1280, seedWith: { own: hut, testBests: TB } });
      await p.waitForSelector('.qspot[data-place="library"]', { state: "attached", timeout: 10000 }).catch(() => {});
      const r = await read(p);
      await p.locator('.qspot[data-place="library"]').click();
      await p.waitForFunction(() => document.getElementById("quarters-sheet").open, null, { timeout: 4000 }).catch(() => {});
      const n = await p.locator("#quarters-sheet a.qsheet__go").count();
      chk(!r.rib && !r.label.includes("ribbon") && n === 0, "with no book in progress there is no ribbon and the library's sheet has no link", JSON.stringify([r.rib, n]));
      await ctx.close();
    }
    {
      /* the Tent has no shelf and no library; a full shelf has no room */
      const t = await open("/you/room/#inside", { width: 1280, seedWith: { testBests: TB, reading: RD } });
      await t.p.waitForSelector(".quarters-room__svg", { state: "attached", timeout: 10000 }).catch(() => {});
      const rt = await read(t.p);
      chk(rt.n === 0 && !rt.rib && !/Your best is|ribbon/.test(rt.label), "at the Tent no best and no ribbon is drawn or said", JSON.stringify(rt));
      await t.ctx.close();
      const f = await open("/you/room/#inside", { width: 1280, seedWith: { own: ["q:step-2"], achievements: ["days-10", "days-30", "days-100"], testBests: TB, reading: RD } });
      await f.p.waitForSelector(".quarters-room__svg", { state: "attached", timeout: 10000 }).catch(() => {});
      const rf = await read(f.p);
      chk(rf.n === 0 && rf.rib && !/Your best is/.test(rf.label), "a Hut shelf full of its three trophies has no room for a plaque and says none, and the ribbon still hangs", JSON.stringify(rf));
      await f.ctx.close();
    }
    {
      /* a visitor's room, drawn by the page's own code */
      const { ctx, p } = await open("/you/room/", { width: 1280 });
      const v = await p.evaluate(async () => {
        const PR = await import("/assets/js/quarters/public-room.js");
        const q = { kind: "field", step: 4, places: {} }, bests = { "time:60": { wpm: 72.4, acc: 97 }, "time:15": { wpm: 80, acc: 95 } };
        const on = PR.publicRoom(q, { achievements: 1, handle: "QuietOtter", bests }), off = PR.publicRoom(q, { achievements: 1, handle: "QuietOtter", bests: null });
        const n = (r, k) => (r.svg.match(new RegExp(`data-q-fixed="${k}"`, "g")) || []).length;
        const lab = (r) => (r.svg.match(/aria-label="([^"]*)"/) || [0, ""])[1];
        return { onN: n(on, "best"), offN: n(off, "best"), ribbon: n(on, "ribbon") + n(off, "ribbon"), label: lab(on), offLabel: lab(off), link: /\/read\//.test(on.svg + on.label) };
      });
      chk(v.onN === 2 && v.label.includes("QuietOtter's best is 80 wpm in the 15-second test.") && v.label.includes("QuietOtter's best is 72.4 wpm in the 60-second test."), "a visitor sees the bests a profile shows, in the standard order, named in the room's name", JSON.stringify(v));
      chk(v.offN === 0 && !/best is/.test(v.offLabel), "with Show my records off, a visitor's room has no plaque and no sentence", JSON.stringify(v));
      chk(v.ribbon === 0 && !v.link, "a visitor never sees the reading ribbon or a link to the reader", JSON.stringify(v));
      await ctx.close();
    }
  }

  chk(!errors.length, "no page or console errors", errors.slice(0, 5).join(" | "));
  await browser.close();
}
if (!B) console.log("\n(no BASE_URL: the browser checks are skipped)");

console.log(`\n${fails ? "FAIL" : "PASS"}: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
