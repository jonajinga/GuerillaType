#!/usr/bin/env node
/* check-pinned: release 43, Pinned (TODO.md, item 43; plans/boards.md,
   release 43; engine/pins.js, pins.js, pins-ui.js, pages/pinned-page.js).

   Node:
     A. What can be pinned: a test as set up, a ranked run, a board, a
        lesson, a drill, a challenge, a game with its mode, dictation,
        endurance, a book at its place, a quote collection, a list of the
        library, and a text of your own (kept on the device); never a
        duel, another site or any other page. A pin is an address of
        this site and a cleaned name: a list's search (?q=, words you
        typed) is left out, a collection's pin keeps no name (its own is
        read from the profile), and one address is one id everywhere.
     B. At most 12 pins, in their order; the eight lettered presets are
        pins ("preset-A" for slot A, named after its test or by its
        letter, carrying the preset's values), until a record of that id
        as new or newer moves or unpins it; a deleted preset is no pin.
     C. Pins sync and fold by last writer per pin: an unpin and a move
        travel, the fold is idempotent, commutative and convergent, a
        pin of your own text never leaves the device but survives every
        fold and a backup restored, and a blob from an older build
        without pins drops none.
     D. Recent: newest first, one per address, at most five, cleaned.
     E. The sources: Pin this setup, a switch in the Pinned and recent
        menu (release 228; in Options from release 80 to 227, and in More
        before), a dialog beside Options and before Restart, with no row
        of pins left in Options; Pin on a game's start screen, a
        leaderboard and a list's Filters; You, then Pinned in the
        navigation in both builds; Settings' Presets group one line to
        it; Recent kept in this browser (tt:recent:<profile>); the pin
        icon is our own; and the sentences this gate pins.
     F. With a build in _site: /you/pinned/ is built, and the menus,
        Settings and the typing page carry what E says.
   Browser (BASE_URL), signed out, at 1440 and 390 px:
     G. Pinned and recent, then Pin this setup, pins the test as it is
        set up (its address names the mode, the length, the word list,
        punctuation and numbers); the switch is on then; the menu lists
        the pin as a row, 44 px tall, a link to its test, no text under
        12 px; Options holds no pins; Pin again unpins.
     H. On a phone the menu is a sheet of its own (a modal dialog); the
        test's sheet holds no pins; Escape closes it and focus goes back
        to its button.
     I. A run begun goes to Recent, shown after the pins; Show recent
        off hides it; Clear recent empties it; Recent is never in the
        profile.
     P. The menu (release 228): its button is named Pinned and recent,
        says it opens a dialog and whether it is open; with nothing in
        it, it says how pinning works and offers Pin this setup; at 320
        px long names wrap onto more lines inside their rows, nothing is
        cut off and nothing scrolls sideways, and every row is the whole
        width; Down, Up, Home and End move between its rows and Tab goes
        through them; from 1,024 px Escape, a click outside or Tab out
        closes it, focus back on the button; Unpin in a row unpins it,
        with Undo; a row's link starts its setup in one press; Share
        this setup opens the share sheet with the ?setup= link.
     J. A thirteenth pin is refused, and says why.
     K. You, then Pinned: each pin with Move up, Move down and Unpin, 44
        px each; a move is saved and keeps the focus; "N of 12"; no text
        under 12 px; no primary button; How pins work opens its sheet.
     L. A preset's pin puts back the preset's settings, then opens its
        test.
     M. A game's Pin keeps the game with its mode; a list's Filters pin
        the list without its search.
     N. Nothing asks the account service, and no page error.

   Usage: node scripts/check-pinned.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-pinned.mjs */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  PINS_CAP, RECENT_CAP, cleanAddress, kindOfUrl, pinIdFor, pinsOf, cleanPin, sharedPins, addRecent, cleanRecent, recordOf, nextOrder,
} from "../src/assets/js/engine/pins.js";
import { toBlob, mergeRemote, mergeSnapshot, comparable } from "../src/assets/js/sync/merge.js";
import { settingsPagesHtml } from "./lib/settings-pages.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const B = process.env.BASE_URL || "";
const SITE = path.join(ROOT, "_site");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 600)}`);
  ok ? pass++ : fail++;
};
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const clone = (x) => JSON.parse(JSON.stringify(x));
const T = (d) => `2026-11-${String(d).padStart(2, "0")}T10:00:00.000Z`;

/* ---------------------------------------------------------------- A */
console.log("## A. What can be pinned");
const KINDS = [
  ["/practice/?mode=time&duration=30&lang=en-1k&punctuation=1&numbers=0", "test"],
  ["/practice/?mode=quote&quote=long", "test"],
  ["/?mode=words&words=25", "test"],
  ["/practice/?ranked=time-15", "ranked"],
  ["/leaderboards/?board=time-60&w=week", "board"],
  ["/practice/?lesson=12", "lesson"],
  ["/practice/?drill=home-row", "drill"],
  ["/practice/?challenge=no-backspace", "challenge"],
  ["/practice/race/?mode=ghost", "game"],
  ["/practice/game/", "game"],
  ["/practice/?mode=time&duration=60&dictation=1", "dictation"],
  ["/practice/?mode=time&duration=600&endurance=1", "endurance"],
  ["/practice/?book=pinocchio&ch=3&page=2", "book"],
  ["/practice/?mode=poem&pid=p-blake-tyger", "library"],
  ["/practice/?mode=quote&collection=c_ab12cd", "collection"],
  ["/poetry/?sort=title", "list"],
  ["/shelves/the-sea/", "list"],
  ["/drills/es/", "list"],
  ["/practice/?custom=t_1", "text"],
  ["/practice/?book=custom:t_1&ch=0&page=0", "text"],
  ["/practice/?mode=words&lang=own-ab12cd34", "text"],
];
const wrongKind = KINDS.filter(([u, k]) => kindOfUrl(u) !== k || cleanAddress(u) !== u);
chk(wrongKind.length === 0, "every thing a person can start is pinnable, each as its kind, its address kept as it is", wrongKind.map(([u, k]) => `${u}: ${kindOfUrl(u)} (want ${k})`).join(" | "));
const refused = ["/practice/?duel=abc", "https://example.com/", "//example.com/practice/", "/privacy/", "/stats/", "javascript:alert(1)", "/practice/?mode=x<y", "/" + "a".repeat(500)];
chk(refused.every((u) => cleanAddress(u) === null), "never a duel, another site, a page that starts nothing, markup or an address too long", refused.filter((u) => cleanAddress(u) !== null).join(" | "));
chk(cleanAddress("/poetry/?q=my+secret&sort=title") === "/poetry/?sort=title" && cleanAddress("/quotes/?collect=c_1") === "/quotes/", "a list's search, words a person typed, is left out of its pin", cleanAddress("/poetry/?q=my+secret&sort=title"));
chk(cleanAddress("/practice/?lesson=3#t=abc") === "/practice/?lesson=3", "and so is the part after #");
chk(pinIdFor("/practice/?lesson=3") === pinIdFor("/practice/?lesson=3") && pinIdFor("/practice/?lesson=3") !== pinIdFor("/practice/?lesson=4") && /^p-[a-z0-9]+$/.test(pinIdFor("/practice/?lesson=3")), "one address is one id, on every device", pinIdFor("/practice/?lesson=3"));
const cleaned = cleanPin({ at: T(1), url: "/practice/?lesson=3", label: "  Lesson 3:\n<b>Home</b> row " + "x".repeat(100), order: 2 });
chk(cleaned && cleaned.kind === "lesson" && !/[<>\n]/.test(cleaned.label) && cleaned.label.length <= 200 && !/…$/.test(cleaned.label), "a name is one line of at most 200 characters, with no markup and no ellipsis", JSON.stringify(cleaned));
const coll = cleanPin({ at: T(1), url: "/practice/?mode=quote&collection=c_ab12cd", label: "My secret list" });
chk(coll && !("label" in coll), "a collection's pin keeps no name: the collection's own is read from the profile", JSON.stringify(coll));
const collShown = pinsOf({ pins: { [pinIdFor(coll.url)]: coll }, collections: [{ id: "c_ab12cd", name: "Warm up" }] });
chk(collShown.length === 1 && collShown[0].label === "Collection: Warm up", "and shown by it", JSON.stringify(collShown));

/* ---------------------------------------------------------------- B */
console.log("\n## B. Twelve pins, in order; the presets are pins");
const many = {};
for (let i = 1; i <= 15; i++) { const u = `/practice/?lesson=${i}`; many[pinIdFor(u)] = { at: T(1), url: u, label: `Lesson ${i}`, order: 16 - i }; }
const twelve = pinsOf({ pins: many });
chk(PINS_CAP === 12 && twelve.length === 12, "at most 12 pins are shown", String(twelve.length));
chk(twelve.every((p, i) => i === 0 || p.order >= twelve[i - 1].order) && twelve[0].label === "Lesson 15", "in their order", twelve.map((p) => p.label).join(", "));
const presetProfile = {
  presets: {
    A: { at: T(2), practice: "time-60", auto: true, settings: { language: "en-1k" }, preferences: { difficulty: "expert" } },
    B: { at: T(2), practice: "quote", auto: false, settings: {}, preferences: {} },
    C: { at: T(3), deleted: true },
  },
};
let pp = pinsOf(presetProfile);
chk(pp.length === 2 && pp[0].id === "preset-A" && pp[0].label === "Time 60s" && pp[0].url === "/practice/?mode=time&duration=60" && pp[1].label === "Preset B", "each live preset is a pin, named after its test or by its letter, for its test; a deleted one is not", JSON.stringify(pp.map((p) => [p.id, p.label, p.url])));
chk(pp[0].values && pp[0].values.preferences.difficulty === "expert", "and carries the settings it saved", JSON.stringify(pp[0].values));
const moved = { ...presetProfile, pins: { "preset-A": recordOf({ ...pp[0], order: 0.5 }, T(4)) } };
pp = pinsOf(moved);
chk(pp.length === 2 && pp[0].id === "preset-A" && pp[0].order === 0.5 && pp[0].values && pp[0].values.preferences.difficulty === "expert", "moving one writes its record, with its values", JSON.stringify(pp[0]));
pp = pinsOf({ ...presetProfile, pins: { "preset-B": { at: T(4), deleted: true } } });
chk(pp.length === 1 && pp[0].id === "preset-A", "unpinning one is a stamp newer than the preset", JSON.stringify(pp.map((p) => p.id)));
pp = pinsOf({ presets: { ...presetProfile.presets, B: { ...presetProfile.presets.B, at: T(6) } }, pins: { "preset-B": { at: T(4), deleted: true } } });
chk(pp.some((p) => p.id === "preset-B"), "a preset saved again afterwards, on an older build, is a pin again");
chk(nextOrder(presetProfile) > 1000, "a new pin goes after every pin there is");

/* ---------------------------------------------------------------- C */
console.log("\n## C. Pins sync; your own texts' and Recent stay");
const blank = (id) => ({
  version: 8, id, name: "Default", createdAt: "2026-01-01T00:00:00.000Z", settings: { layout: "qwerty" }, preferences: {},
  lifetime: { sessions: 0, chars: 0, correctChars: 0, totalMs: 0 }, sessions: [], daily: {}, hourly: {}, perKey: {}, perBigram: {}, perTrigram: {}, perFinger: {}, perCharDetail: {},
  missedWords: {}, achievements: [], testBests: {}, challengeBests: {}, lessonBests: {}, lessonResults: [], bookProgress: {}, corpusProgress: {}, collections: [],
  gameStats: { rounds: 0, totalCaught: 0, highScore: 0, bestStreak: 0, byMode: {} },
});
const PID = "11111111-2222-4333-8444-555555555555";
const dev = (id) => ({ id, p: blank(PID) });
const up = (d) => clone(toBlob(d.p, d.id, "2026-11-15T00:00:00.000Z"));
const catchUp = (d, blobs) => { d.p = mergeRemote(d.p, blobs, { deviceId: d.id, now: Date.parse("2026-11-15T00:00:00Z") }); return d; };
const pinRec = (url, at, order, label = "x") => ({ [pinIdFor(url)]: { at, kind: kindOfUrl(url), url, label, order } });
const OWN = "/practice/?custom=t_secret";
const a = dev("dev-a"), b = dev("dev-b"), c = dev("dev-c");
a.p.pins = { ...pinRec("/practice/?lesson=1", T(1), 1, "Lesson 1"), ...pinRec(OWN, T(1), 2, "Your text: Diary") };
b.p.pins = { ...pinRec("/practice/race/", T(2), 1, "Typing Race") };
const blobA = up(a);
chk(blobA.pins && blobA.pins[pinIdFor("/practice/?lesson=1")] && !blobA.pins[pinIdFor(OWN)] && !JSON.stringify(blobA).includes("Diary"), "a device uploads its pins, but never a pin of your own text", JSON.stringify(blobA.pins));
for (let r = 0; r < 2; r++) { catchUp(a, [up(b), up(c)]); catchUp(b, [up(a), up(c)]); catchUp(c, [up(a), up(b)]); }
const ids = (d) => pinsOf(d.p).map((p) => p.id).sort().join();
chk(ids(b) === ids(c) && pinsOf(b.p).length === 2 && pinsOf(a.p).length === 3, "every device has every pin, and the one with your text keeps its own", `${ids(a)} / ${ids(b)} / ${ids(c)}`);
const sorted = (m) => JSON.stringify(Object.entries(m || {}).sort(([x], [y]) => (x < y ? -1 : 1)));
chk(sorted(comparable(a.p).pins) === sorted(comparable(b.p).pins), "and the devices agree, your text's pin aside", `${sorted(comparable(a.p).pins)} / ${sorted(comparable(b.p).pins)}`);
b.p.pins = { ...b.p.pins, [pinIdFor("/practice/?lesson=1")]: { at: T(5), deleted: true } };
const raceId = pinIdFor("/practice/race/");
b.p.pins[raceId] = { ...b.p.pins[raceId], order: 7, at: T(5) };
for (let r = 0; r < 2; r++) { catchUp(a, [up(b), up(c)]); catchUp(c, [up(a), up(b)]); }
chk(!pinsOf(a.p).some((p) => p.url === "/practice/?lesson=1") && !pinsOf(c.p).some((p) => p.url === "/practice/?lesson=1"), "an unpin travels, and an older copy does not bring the pin back");
chk(pinsOf(a.p).find((p) => p.id === raceId).order === 7 && pinsOf(c.p).find((p) => p.id === raceId).order === 7, "and so does a move");
chk(pinsOf(a.p).some((p) => p.url === OWN), "your text's pin is still here, on its own device");
const once = catchUp({ id: "dev-a", p: clone(a.p) }, [up(b), up(c)]).p;
const twice = catchUp({ id: "dev-a", p: clone(once) }, [up(b), up(c)]).p;
const flipped = catchUp({ id: "dev-a", p: clone(a.p) }, [up(c), up(b)]).p;
chk(JSON.stringify(once.pins) === JSON.stringify(twice.pins) && JSON.stringify(once.pins) === JSON.stringify(flipped.pins), "the fold is idempotent and commutative");
const old = up(c); delete old.pins;
const kept = catchUp({ id: "dev-a", p: clone(a.p) }, [old, up(b)]).p;
chk(JSON.stringify(kept.pins) === JSON.stringify(once.pins), "a blob from an older build, without pins, drops none");
const restored = mergeSnapshot(blank(PID), clone(a.p));
chk(pinsOf(restored).some((p) => p.url === OWN), "a backup restored brings your text's pin back with it");
const bad = catchUp({ id: "dev-x", p: blank(PID) }, [{ ...up(c), deviceId: "dev-z", pins: { "not an id": { at: T(9), url: "/practice/?lesson=2" }, [pinIdFor("/practice/?lesson=2")]: { at: T(9), url: "https://example.com/" } } }]).p;
chk(!bad.pins || Object.keys(bad.pins).length === 0, "a blob with a bad id or an address of another site folds in nothing", JSON.stringify(bad.pins));
chk(Object.keys(sharedPins({ x: { at: T(1), deleted: true } })).length === 1, "an unpin of any pin travels as a stamp, with no address");

/* ---------------------------------------------------------------- D */
console.log("\n## D. Recent");
let rec = [];
for (let i = 1; i <= 7; i++) rec = addRecent(rec, { url: `/practice/?lesson=${i}`, label: `Lesson ${i}`, at: T(i) });
rec = addRecent(rec, { url: "/practice/?lesson=5", label: "Lesson 5", at: T(9) });
chk(RECENT_CAP === 5 && rec.length === 5 && rec[0].url === "/practice/?lesson=5" && new Set(rec.map((e) => e.url)).size === 5, "newest first, one per address, at most five", rec.map((e) => e.url).join(", "));
chk(cleanRecent([{ url: "https://example.com/", at: T(1) }, { url: "/practice/?duel=1", at: T(1) }, null]).length === 0, "and only what a pin could hold");

/* ---------------------------------------------------------------- E */
console.log("\n## E. The sources");
const bar = read("src/_includes/partials/practice/shell/test-bar.njk");
{
  const menuAt = bar.indexOf('id="tt-pins-menu"'), pin = bar.indexOf('id="tt-pin"');
  const panelAt = bar.indexOf('id="tt-options-panel"');
  chk(menuAt > 0 && pin > menuAt && /id="tt-pin" role="switch" aria-checked="false" hidden><span class="glist__label">Pin this setup<\/span>/.test(bar), "Pin this setup is a switch in the Pinned and recent menu (release 228)");
  chk(!/id="tt-pins"/.test(bar) && !/pins-row/.test(bar) && !/id="tt-pin"/.test(bar.slice(panelAt, bar.indexOf('id="tt-pins-wrap"'))), "Options holds no row of pins and no Pin");
  chk(/<button type="button" class="test-bar__btn test-bar__pins-btn" id="tt-pins-btn" aria-haspopup="dialog" aria-expanded="false" aria-controls="tt-pins-menu" aria-label="Pinned and recent"/.test(bar) && /<dialog class="sheet pins-menu" id="tt-pins-menu" aria-labelledby="tt-pins-title">/.test(bar), "an icon button named Pinned and recent opens the menu, a dialog");
  chk(bar.indexOf('id="tt-pins-wrap"') > bar.indexOf('id="tt-mode-slot"') && bar.indexOf('id="tt-pins-wrap"') < bar.indexOf('class="test-bar__actions"'), "beside Options and before Restart");
  const ui = read("src/assets/js/pins-ui.js");
  chk(/menu\.showModal\(\)/.test(ui) && /menu\.show\(\)/.test(ui) && /"\(min-width: 1024px\)"/.test(ui) && !/sheetBody/.test(ui), "a panel from 1,024 px and a sheet below; nothing moves into the test's sheet");
  /* the menu's rules left global.css for its budget (batch 6a) */
  const css = read("src/assets/css/partials/pages/pins.css");
  chk(/\.pins-menu__name\{[^}]*white-space:normal;overflow-wrap:anywhere/.test(css) && !/\.pins-menu[^{]*\{[^}]*(text-overflow:ellipsis|white-space:nowrap|overflow-x:auto)/.test(css), "its names wrap, with no ellipsis and no sideways scroll");
}
for (const [f, what] of [["src/_includes/partials/game-shell.njk", "a game's start screen"], ["src/leaderboards.njk", "a leaderboard"], ["src/_includes/partials/list-controls.njk", "a list's Filters"]]) {
  const s = read(f);
  /* The list bar is a macro imported without the page's context, so
     main.js loads its script, with the build's version. */
  const loads = /\/assets\/js\/pin-here\.js/.test(s) || (/list-controls/.test(f) && /\.lc-pin\[data-pin-here\][\s\S]{0,80}pin-here\.js/.test(read("src/assets/js/main.js")));
  chk(/data-pin-here/.test(s) && loads, `Pin on ${what}`);
}
const navSrc = read("src/_data/navigation.js");
const youAt = navSrc.indexOf('id: "you"');
const pinAt = navSrc.indexOf('{ label: "Pinned", href: "/you/pinned/"');
const accAt = navSrc.indexOf("...(ACCOUNTS ? [", navSrc.indexOf('label: "Your collections"'));
chk(youAt > 0 && pinAt > youAt && pinAt < navSrc.indexOf('label: "Your collections"') && pinAt < accAt, "You, then Pinned, in the navigation, in both builds, before Your collections");
const pd = read("src/_includes/partials/settings/profile-and-data.njk");
const grp = pd.slice(pd.indexOf('{{ row.group("presets") }}'), pd.indexOf('{{ row.endgroup("presets") }}'));
chk((grp.match(/row\.\w+\(/g) || []).length === 2 && /row\.opens\("presets-pinned", \{ label: "Presets from before are pins", href: "\/you\/pinned\/" \}\)/.test(grp) && /id="setting-presets"/.test(grp), "Settings' Presets group holds the named presets (release 518) and one line to the lettered ones, under You, then Pinned", grp);
const pinsJs = read("src/assets/js/pins.js");
chk(/"tt:recent:" \+/.test(pinsJs) && !/p\.recent\b/.test(pinsJs), "Recent is kept in this browser, per profile, never in the profile");
chk(/pins: sharedPins\(p\.pins\)/.test(read("src/assets/js/sync/merge.js")), "the sync upload carries the pins through sharedPins");
const svg = read("src/assets/img/icons/pinned.svg");
chk(/<path d="M/i.test(svg), "the pin is our own");
const PINNED = [
  ["src/_includes/partials/guide/pinned-and-recent.md", "Recent stays on this device."],
  ["src/_includes/partials/guide/pinned-and-recent.md", "The lettered presets you saved in Settings before December 2026 are pins now: one opens its test and puts back the settings it saved."],
  ["src/you-pinned.njk", "The last five things you started. Recent stays on this device."],
  ["src/_includes/partials/practice/shell/test-bar.njk", "Pin a setup to start it again in one press. The tests you start show here too, under Recent."],
  ["src/privacy.md", "So do Recent, the last five things you started, and a pin of one of your own texts."],
  ["src/assets/js/pins-ui.js", "Unpin one under You, then Pinned, to pin this."],
];
const lost = PINNED.filter(([f, s]) => !read(f).includes(s));
chk(lost.length === 0, "the sentences this gate pins are where they were", lost.map(([f, s]) => `${f}: ${s}`).join(" | "));

/* ---------------------------------------------------------------- F */
console.log("\n## F. The build");
const built = (p) => { try { return fs.readFileSync(path.join(SITE, p), "utf8"); } catch { return null; } };
const pinnedHtml = built("you/pinned/index.html");
if (pinnedHtml) {
  /* The minifier may write the meta's attributes in either order. */
  const accounts = /<meta\b[^>]*\bname="?gt-api\b/.test(built("settings/index.html") || "");
  chk(/id="?pinned-list"?/.test(pinnedHtml) && /id="?recent-show"?/.test(pinnedHtml) && /id="?pinned-help"?/.test(pinnedHtml), `/you/pinned/ is built, with its list, Recent and How pins work (accounts ${accounts ? "on" : "off"})`);
  chk(accounts === /Your devices/.test(pinnedHtml), "its help names your devices only with accounts on");
  const you = built("menu/you/index.html") || "";
  chk(/href="?\/you\/pinned\/"?/.test(you), "the You page lists Pinned");
  /* Settings is a page for each group since release 128: all of them. */
  const st = settingsPagesHtml(SITE);
  chk(/id="?presets-pinned"?/.test(st) && !/id="?preset-slot"?/.test(st), "Settings has the one line and none of the old controls");
  const pr = built("practice/index.html") || "";
  chk(/id="?tt-pin"?/.test(pr) && /id="?tt-pins-menu"?/.test(pr) && !/id="?tt-pins"?[\s>]/.test(pr), "the typing page has Pin this setup and the menu, and no row");
} else {
  console.log("  (no build in _site: F is skipped)");
}

/* ---------------------------------------------------------------- browser */
if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const { storeDefault } = await import("./lib/stored-profile.mjs");
  /* The account service, where this build has one (its gt-api tag). */
  const tag = ((built("settings/index.html") || "").match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0] || "";
  const val = (tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i) || []).slice(1).find(Boolean);
  const API = val ? new URL(val).origin : null;
  const browser = await chromium.launch();
  const errors = [];
  const api = [];
  const fresh = async (width, height) => {
    const ctx = await browser.newContext({ viewport: { width, height }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 500)));
    p.on("request", (r) => { try { if (API && new URL(r.url()).origin === API) api.push(r.url()); } catch {} });
    return p;
  };
  const profileOf = (p) => p.evaluate(() => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    let id = null;
    try { id = JSON.parse(localStorage.getItem("tt:active-profile")); } catch {}
    return ps.find((x) => x && x.id === id) || ps[0] || null;
  });
  const livePins = (prof) => Object.entries((prof && prof.pins) || {}).filter(([, r]) => r && !r.deleted);
  const toastText = (p) => p.evaluate(() => (document.getElementById("toast") || {}).textContent || "");
  /* Pin this setup is in the Pinned and recent menu since release 228. */
  const openMore = async (p) => {
    if (!(await p.evaluate(() => document.getElementById("tt-pins-menu").open))) await p.click("#tt-pins-btn");
    await p.waitForFunction(() => document.getElementById("tt-pins-menu").open, null, { timeout: 5000 });
  };
  const closeMenu = async (p) => {
    if (await p.evaluate(() => document.getElementById("tt-pins-menu").open)) await p.keyboard.press("Escape");
    await p.waitForFunction(() => !document.getElementById("tt-pins-menu").open, null, { timeout: 5000 });
  };
  const smallText = (p, scope) => p.evaluate((sel) => [...document.querySelectorAll(`${sel} *`)].filter((e) => e.getClientRects().length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).map((e) => e.textContent.trim().slice(0, 30)), scope);
  const TEST = "/practice/?mode=time&duration=15&lang=en-1k&punctuation=0&numbers=0";

  try {
    console.log("\n## G. Pin this setup, and the menu");
    const p = await fresh(1440, 900);
    await p.goto(B + TEST, { waitUntil: "load" });
    await p.waitForSelector(".tt-char", { timeout: 15000 });
    await storeDefault(p);
    await p.reload({ waitUntil: "load" });
    await p.waitForSelector(".tt-char", { timeout: 15000 });
    await openMore(p);
    let item = await p.evaluate(() => { const i = document.getElementById("tt-pin"); return { shown: !i.hidden && i.getClientRects().length > 0, role: i.getAttribute("role"), checked: i.getAttribute("aria-checked"), h: i.offsetHeight, empty: (() => { const e = document.getElementById("tt-pins-empty"); return !e.hidden && e.getClientRects().length ? e.textContent.trim() : ""; })() }; });
    chk(item.shown && item.role === "switch" && item.checked === "false" && item.h >= 44, "the menu offers Pin this setup, a switch, off, 44 px tall", JSON.stringify(item));
    chk(item.empty === "Pin a setup to start it again in one press. The tests you start show here too, under Recent.", "with nothing pinned or recent, it says how pinning works", JSON.stringify(item));
    await p.click("#tt-pin");
    let prof = await profileOf(p);
    let live = livePins(prof);
    chk(live.length === 1 && live[0][1].url === TEST && /^Timed test, 15 seconds, English/.test(live[0][1].label), "it pins the test as it is set up, by its address and its name", JSON.stringify(live));
    chk(/^Pinned\./.test(await toastText(p)), "and says so", await toastText(p));
    chk((await p.getAttribute("#tt-pin", "aria-checked")) === "true", "Pin this setup is on while it is pinned");
    const row = await p.evaluate(() => {
      const box = document.getElementById("tt-pins-pinned");
      const rows = [...box.querySelectorAll(".pins-menu__open")];
      return { shown: !box.hidden && box.getClientRects().length > 0, title: box.querySelector(".glist__title").textContent, empty: !document.getElementById("tt-pins-empty").hidden, rows: rows.map((c) => [c.getAttribute("href"), Math.round(c.getBoundingClientRect().height), c.getAttribute("aria-current")]) };
    });
    chk(row.shown && !row.empty && row.title === "Pinned" && row.rows.length === 1 && row.rows[0][0] === TEST && row.rows[0][1] >= 44 && row.rows[0][2] === "page", "the menu lists the pin: a row 44 px tall, a link to its test, marked as this one", JSON.stringify(row));
    chk((await smallText(p, "#tt-pins-menu")).length === 0, "no text in it under 12 px");
    await closeMenu(p);
    await p.click("#tt-options");
    await p.waitForSelector("#tt-options-panel:not([hidden])", { timeout: 5000 });
    const opts = await p.evaluate(() => ({ chips: document.querySelectorAll("#tt-options-panel .pin-chip, #tt-options-panel .pins-row, #tt-options-panel #tt-pin").length, rows: [...document.querySelectorAll("#tt-options-panel .glist__label")].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim()) }));
    chk(opts.chips === 0 && !opts.rows.includes("Pin"), "Options holds no pins and no Pin", JSON.stringify(opts));
    await p.keyboard.press("Escape");
    await openMore(p);
    await p.click("#tt-pin");
    chk(livePins(await profileOf(p)).length === 0 && /^Unpinned/.test(await toastText(p)), "Pin again unpins");
    await closeMenu(p);

    console.log("\n## J. Twelve at most");
    await p.evaluate(() => {
      const ps = JSON.parse(localStorage.getItem("tt:profiles"));
      const pins = {};
      for (let i = 1; i <= 12; i++) pins["p-gate" + i] = { at: "2026-11-15T00:00:00.000Z", kind: "lesson", url: `/practice/?lesson=${i}`, label: `Lesson ${i}`, order: i };
      for (const x of ps) x.pins = pins;
      localStorage.setItem("tt:profiles", JSON.stringify(ps));
    });
    await p.reload({ waitUntil: "load" });
    await p.waitForSelector(".tt-char", { timeout: 15000 });
    await openMore(p);
    await p.click("#tt-pin");
    chk(livePins(await profileOf(p)).length === 12 && /12 pins, the most there can be/.test(await toastText(p)), "a thirteenth is refused, and the page says why", await toastText(p));
    const twelve = await p.evaluate(() => { const m = document.getElementById("tt-pins-menu"); return { rows: m.querySelectorAll("#tt-pins-list .pins-menu__row").length, sh: m.scrollHeight, ch: m.clientHeight, sw: m.scrollWidth, cw: m.clientWidth, oy: getComputedStyle(m).overflowY }; });
    chk(twelve.rows === 12 && twelve.sw <= twelve.cw + 1 && (twelve.sh <= twelve.ch + 1 || twelve.oy === "auto"), "twelve pins are twelve rows, which scroll up and down inside the menu and never sideways", JSON.stringify(twelve));
    await closeMenu(p);

    console.log("\n## I. Recent");
    await p.evaluate(() => { const ps = JSON.parse(localStorage.getItem("tt:profiles")); for (const x of ps) delete x.pins; localStorage.setItem("tt:profiles", JSON.stringify(ps)); });
    await p.goto(B + "/practice/?mode=words&words=10&lang=en-1k&punctuation=0&numbers=0", { waitUntil: "load" });
    await p.waitForSelector(".tt-char", { timeout: 15000 });
    await p.click(".tt-stage").catch(() => {});
    const first = await p.evaluate(() => (document.querySelector("#tt-text .tt-char") || {}).textContent || "a");
    await p.keyboard.type(first, { delay: 60 });
    await p.waitForTimeout(300);
    const early = await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("tt:recent:")).length);
    chk(early === 0, "nothing is written on the key that begins the run");
    /* Leaving the page writes it (pagehide), as the run's end would. */
    await p.goto(B + TEST, { waitUntil: "load" });
    await p.waitForSelector(".tt-char", { timeout: 15000 });
    const recent = await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("tt:recent:")).map((k) => JSON.parse(localStorage.getItem(k))).flat());
    chk(recent.length === 1 && /mode=words&words=10/.test(recent[0].url), "a run begun goes to Recent", JSON.stringify(recent));
    chk(!JSON.stringify(await profileOf(p)).includes("mode=words&words=10&lang"), "and Recent is not in the profile");
    await openMore(p);
    await p.click("#tt-pin");
    const both = await p.evaluate(() => ({ groups: [...document.querySelectorAll("#tt-pins-menu .pins-menu__group:not([hidden]) > .glist__title")].map((t) => t.textContent), rows: [...document.querySelectorAll("#tt-pins-menu .pins-menu__row")].map((c) => [c.classList.contains("pins-menu__row--recent"), c.querySelector("a").getAttribute("href")]) }));
    chk(both.groups.join() === "Pinned,Recent" && both.rows.length === 2 && !both.rows[0][0] && both.rows[1][0] && /mode=words&words=10/.test(both.rows[1][1]), "Recent comes after the pins, under its own name", JSON.stringify(both));
    await closeMenu(p);

    console.log("\n## K. You, then Pinned");
    await p.evaluate(() => {
      const ps = JSON.parse(localStorage.getItem("tt:profiles"));
      for (const x of ps) x.pins = { "p-gatea": { at: "2026-11-15T00:00:00.000Z", url: "/practice/?lesson=1", label: "Lesson 1", order: 1 }, "p-gateb": { at: "2026-11-15T00:00:00.000Z", url: "/practice/?lesson=2", label: "Lesson 2", order: 2 } };
      localStorage.setItem("tt:profiles", JSON.stringify(ps));
    });
    await p.goto(B + "/you/pinned/", { waitUntil: "load" });
    await p.waitForSelector("#pinned-list .pinned-row", { timeout: 10000 });
    const page = await p.evaluate(() => ({
      rows: [...document.querySelectorAll("#pinned-list .pinned-row")].map((r) => ({ name: r.querySelector("a").textContent.trim(), buttons: [...r.querySelectorAll("button")].map((b) => [b.getAttribute("aria-label"), Math.round(b.getBoundingClientRect().height), Math.round(b.getBoundingClientRect().width)]) })),
      count: document.getElementById("pinned-count").textContent,
      primary: document.querySelectorAll("main .btn--primary").length,
    }));
    chk(page.rows.length === 2 && page.rows.every((r) => r.buttons.length === 3 && r.buttons.every(([, h, w]) => h >= 44 && w >= 44)) && page.rows[0].buttons[0][0] === "Move Lesson 1 up" && page.rows[0].buttons[2][0] === "Unpin Lesson 1", "each pin, with Move up, Move down and Unpin, 44 px each, named", JSON.stringify(page.rows));
    chk(page.count === "2 of 12" && page.primary === 0, "how many of the twelve, and no primary button", JSON.stringify(page));
    chk((await smallText(p, "main")).length === 0, "no text under 12 px", (await smallText(p, "main")).join(" | "));
    await p.click('.pinned-row[data-id="p-gatea"] [data-move="down"]');
    const after = await p.evaluate(() => ({ names: [...document.querySelectorAll("#pinned-list .pinned-row a")].map((a) => a.textContent.trim()), focus: document.activeElement.getAttribute("aria-label") }));
    const orders = Object.fromEntries(Object.entries((await profileOf(p)).pins).map(([k, v]) => [k, v.order]));
    chk(after.names.join() === "Lesson 2,Lesson 1" && orders["p-gatea"] > orders["p-gateb"], "Move down is saved", JSON.stringify({ after, orders }));
    chk(/^Move Lesson 1 (up|down)$/.test(after.focus || ""), "and the focus stays on the moved pin", after.focus);
    await p.click('.pinned-row[data-id="p-gateb"] [data-unpin]');
    chk((await p.$$eval("#pinned-list .pinned-row", (r) => r.length)) === 1 && (await profileOf(p)).pins["p-gateb"].deleted === true, "Unpin takes it off, leaving a stamp that travels");
    await p.click("#recent-show");
    chk((await p.getAttribute("#recent-show", "aria-checked")) === "false" && (await p.evaluate(() => localStorage.getItem("tt:recent-off"))) === "1", "Show recent turns off");
    await p.click("#recent-show");
    await p.click("#recent-clear");
    chk((await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("tt:recent:") && localStorage.getItem(k) !== "[]").length)) === 0, "Clear recent empties Recent");
    await p.click("[data-opens='pinned-help']");
    chk(await p.waitForSelector("#pinned-help[open]", { timeout: 5000 }).then(() => true, () => false), "How pins work opens its sheet");
    await p.keyboard.press("Escape");

    console.log("\n## L. A preset's pin");
    await p.evaluate(() => {
      const ps = JSON.parse(localStorage.getItem("tt:profiles"));
      for (const x of ps) { delete x.pins; x.presets = { A: { at: "2026-11-01T00:00:00.000Z", practice: "time-60", auto: true, settings: {}, preferences: { difficulty: "expert" } } }; x.preferences = { ...(x.preferences || {}), difficulty: "normal" }; }
      localStorage.setItem("tt:profiles", JSON.stringify(ps));
    });
    await p.goto(B + "/you/pinned/", { waitUntil: "load" });
    await p.waitForSelector('#pinned-list a[data-pin-id="preset-A"]', { timeout: 10000 });
    await Promise.all([p.waitForURL(/\/practice\/\?mode=time&duration=60/, { timeout: 10000 }), p.click('#pinned-list a[data-pin-id="preset-A"]')]);
    chk((await profileOf(p)).preferences.difficulty === "expert", "opening it puts back the preset's settings, then opens its test");

    console.log("\n## M. A game, and a list");
    await p.goto(B + "/practice/race/", { waitUntil: "load" });
    await p.waitForSelector("#gx-pin:not([hidden])", { timeout: 10000 });
    await p.click("#gx-pin");
    const game = livePins(await profileOf(p)).find(([, r]) => r.url.startsWith("/practice/race/"));
    chk(game && /Race/.test(game[1].label) && (await p.getAttribute("#gx-pin", "aria-pressed")) === "true", "a game's start screen pins the game with its mode, and shows it pinned", JSON.stringify(game));
    await p.goto(B + "/poetry/?q=tyger", { waitUntil: "load" });
    await p.click("[data-lc-open]");
    await p.waitForSelector(".lc-pin:not([hidden])", { timeout: 10000 });
    await p.click(".lc-pin");
    const list = livePins(await profileOf(p)).find(([, r]) => r.url.startsWith("/poetry/"));
    chk(list && !/[?&]q=/.test(list[1].url) && (await p.getAttribute(".lc-pin", "aria-pressed")) === "true", "a list's Filters pin the list, without its search", JSON.stringify(list));

    console.log("\n## H. On a phone");
    const m = await fresh(390, 844);
    await m.goto(B + TEST, { waitUntil: "load" });
    await m.waitForSelector(".tt-char", { timeout: 15000 });
    await storeDefault(m);
    /* Under 400 px the header has no room for the button (it cut the
       mode's name short, batch 6a): the menu opens from a row of the
       test's sheet, Pinned and recent. */
    chk(await m.evaluate(() => document.getElementById("tt-pins-btn").getClientRects().length === 0), "at 390 px the header holds no Pinned and recent button");
    await m.click("#tt-mode-summary");
    await m.waitForSelector("#tt-mode-sheet[open]", { timeout: 5000 });
    const openRow = await m.evaluate(() => { const r = document.getElementById("tt-pinned-open"); const b = r && r.getBoundingClientRect(); return r ? { shown: r.getClientRects().length > 0, text: r.textContent.trim(), h: Math.round(b.height), popup: r.getAttribute("aria-haspopup") } : null; });
    chk(openRow && openRow.shown && openRow.text === "Pinned and recent" && openRow.h >= 44 && openRow.popup === "dialog", "the test's sheet has a Pinned and recent row, 44 px, saying it opens a dialog", JSON.stringify(openRow));
    await m.click("#tt-pinned-open");
    await m.waitForFunction(() => document.getElementById("tt-pins-menu").open, null, { timeout: 5000 });
    await m.waitForTimeout(400);
    chk(await m.evaluate(() => !document.getElementById("tt-mode-sheet").open), "and the test's sheet closes as the menu opens");
    const sheetM = await m.evaluate(() => { const d = document.getElementById("tt-pins-menu"); const r = d.getBoundingClientRect(); return { modal: d.matches(":modal"), left: Math.round(r.left), width: Math.round(r.width), bottom: Math.round(r.bottom), vw: innerWidth, vh: innerHeight, focus: d.contains(document.activeElement), close: Math.round(document.getElementById("tt-pins-close").getBoundingClientRect().height) }; });
    chk(sheetM.modal && sheetM.left === 0 && sheetM.width === sheetM.vw && Math.abs(sheetM.bottom - sheetM.vh) <= 1 && sheetM.focus && sheetM.close >= 44, "the menu is a sheet of its own, the full width, with focus inside and a 44 px Close", JSON.stringify(sheetM));
    await m.click("#tt-pin");
    await m.keyboard.press("Escape");
    await m.waitForFunction(() => !document.getElementById("tt-pins-menu").open, null, { timeout: 5000 });
    chk(await m.evaluate(() => document.activeElement && document.activeElement.id === "tt-mode-summary"), "Escape closes it, and focus goes back to the mode's name, which opens the sheet");
    await m.click("#tt-mode-summary");
    await m.waitForSelector("#tt-mode-sheet[open]", { timeout: 5000 });
    chk(await m.evaluate(() => !document.querySelector("#tt-mode-sheet .pin-chip, #tt-mode-sheet .pins-row, #tt-mode-sheet #tt-pin")), "the test's sheet holds no pins and no Pin, only the row that opens them");
    await m.keyboard.press("Escape");
    await m.waitForFunction(() => !document.getElementById("tt-mode-sheet").open, null, { timeout: 5000 });

    console.log("\n## P. The menu: names that wrap, the keyboard, a screen reader, Share");
    const LONG = "Ranked: Word count test, 100 words, English advanced vocabulary, with backward, mirrored, no e, hidden ahead";
    const n = await fresh(320, 640);
    await n.goto(B + TEST, { waitUntil: "load" });
    await n.waitForSelector(".tt-char", { timeout: 15000 });
    await storeDefault(n);
    await n.evaluate((LONG) => {
      const ps = JSON.parse(localStorage.getItem("tt:profiles"));
      const pins = {};
      pins["p-gatelong"] = { at: "2026-11-15T00:00:00.000Z", kind: "lesson", url: "/practice/?lesson=7", label: LONG, order: 1 };
      pins["p-gatedia"] = { at: "2026-11-15T00:00:00.000Z", kind: "test", url: "/practice/?mode=dialogue&dialogue=long", label: "A dialogue passage", order: 2 };
      pins["p-gateword"] = { at: "2026-11-15T00:00:00.000Z", kind: "lesson", url: "/practice/?lesson=8", label: "Supercalifragilisticexpialidociousnessofthepinnedsetups", order: 3 };
      for (const x of ps) x.pins = pins;
      localStorage.setItem("tt:profiles", JSON.stringify(ps));
    }, LONG);
    await n.reload({ waitUntil: "load" });
    await n.waitForSelector(".tt-char", { timeout: 15000 });
    /* At 320 px the menu opens from the test's sheet (batch 6a). */
    await n.click("#tt-mode-summary");
    await n.waitForSelector("#tt-mode-sheet[open]", { timeout: 5000 });
    await n.click("#tt-pinned-open");
    await n.waitForFunction(() => document.getElementById("tt-pins-menu").open, null, { timeout: 5000 });
    await n.waitForTimeout(300);
    const wrapM = await n.evaluate(() => {
      const d = document.getElementById("tt-pins-menu");
      const rows = [...d.querySelectorAll("#tt-pins-list .pins-menu__row")];
      const names = rows.map((r) => { const nm = r.querySelector(".pins-menu__name"); const cs = getComputedStyle(nm); const lh = parseFloat(cs.lineHeight) || 20; return { text: nm.textContent, lines: Math.round(nm.getBoundingClientRect().height / lh), cut: nm.scrollWidth > nm.clientWidth + 1 || cs.textOverflow === "ellipsis" || cs.whiteSpace === "nowrap", right: Math.round(nm.getBoundingClientRect().right), rowRight: Math.round(r.getBoundingClientRect().right), rowW: Math.round(r.getBoundingClientRect().width) }; });
      const list = d.querySelector("#tt-pins-list").getBoundingClientRect();
      return { names, listW: Math.round(list.width), sw: d.scrollWidth, cw: d.clientWidth, labelled: document.getElementById(d.getAttribute("aria-labelledby")).textContent, expanded: document.getElementById("tt-pins-btn").getAttribute("aria-expanded"), unpins: [...d.querySelectorAll(".pins-menu__unpin")].map((u) => [u.getAttribute("aria-label"), Math.round(u.getBoundingClientRect().width), Math.round(u.getBoundingClientRect().height)]) };
    });
    const longRow = wrapM.names.find((x) => x.text === LONG);
    chk(longRow && longRow.lines >= 2 && wrapM.names.every((x) => !x.cut && x.right <= x.rowRight + 1 && x.rowW === wrapM.listW), "at 320 px a long name wraps onto more lines inside its row, nothing is cut, and every row is the list's whole width", JSON.stringify(wrapM.names));
    chk(wrapM.sw <= wrapM.cw + 1, "nothing in the menu scrolls sideways", JSON.stringify({ sw: wrapM.sw, cw: wrapM.cw }));
    chk(wrapM.labelled === "Pinned and recent" && wrapM.expanded === "true" && wrapM.unpins.length === 3 && wrapM.unpins.every(([l, w, h]) => /^Unpin /.test(l) && w >= 44 && h >= 44) && wrapM.unpins[1][0] === "Unpin A dialogue passage", "a screen reader hears the menu's name, that it is open, and each Unpin with its pin's name, 44 px", JSON.stringify({ labelled: wrapM.labelled, expanded: wrapM.expanded, unpins: wrapM.unpins }));
    await n.screenshot({ path: process.env.GT_SHOTS ? `${process.env.GT_SHOTS}/menu-320-long-names.png` : "/dev/null" }).catch(() => {});
    await n.keyboard.press("Escape");
    await n.context().close();

    const k = await fresh(1440, 900);
    await k.goto(B + TEST, { waitUntil: "load" });
    await k.waitForSelector(".tt-char", { timeout: 15000 });
    await storeDefault(k);
    await k.evaluate(() => {
      const ps = JSON.parse(localStorage.getItem("tt:profiles"));
      const pins = {};
      for (let i = 1; i <= 3; i++) pins["p-gatek" + i] = { at: "2026-11-15T00:00:00.000Z", kind: "lesson", url: `/practice/?lesson=${i}`, label: `Lesson ${i}`, order: i };
      for (const x of ps) x.pins = pins;
      localStorage.setItem("tt:profiles", JSON.stringify(ps));
    });
    await k.reload({ waitUntil: "load" });
    await k.waitForSelector(".tt-char", { timeout: 15000 });
    await k.focus("#tt-pins-btn");
    await k.keyboard.press("Enter");
    await k.waitForFunction(() => document.getElementById("tt-pins-menu").open, null, { timeout: 5000 });
    const where = () => k.evaluate(() => { const a = document.activeElement; return a ? (a.getAttribute("href") || a.id || a.getAttribute("aria-label") || a.className) : ""; });
    /* It glides into its place: measured once it is there. */
    await k.evaluate(() => Promise.all(document.getElementById("tt-pins-menu").getAnimations().map((x) => x.finished.catch(() => {}))));
    const panel = await k.evaluate(() => { const d = document.getElementById("tt-pins-menu"); const r = d.getBoundingClientRect(), b = document.getElementById("tt-pins-btn").getBoundingClientRect(); return { modal: d.matches(":modal"), below: r.top >= b.bottom - 1, near: Math.abs(r.right - b.right) <= 4 }; });
    chk(!panel.modal && panel.below && panel.near, "from 1,024 px the menu drops down under its button, as Options' panel does", JSON.stringify(panel));
    const f0 = await where();
    await k.keyboard.press("ArrowDown");
    const f1 = await where();
    await k.keyboard.press("ArrowDown");
    const f2 = await where();
    await k.keyboard.press("ArrowUp");
    const f3 = await where();
    await k.keyboard.press("End");
    const fEnd = await where();
    await k.keyboard.press("Home");
    const fHome = await where();
    chk(f0 === "/practice/?lesson=1" && f1 === "Unpin Lesson 1" && f2 === "/practice/?lesson=2" && f3 === f1 && fEnd === "/you/pinned/" && fHome === f0, "focus starts on the first row; Down, Up, End and Home move between the rows", JSON.stringify([f0, f1, f2, f3, fEnd, fHome]));
    await k.keyboard.press("Tab");
    chk((await where()) === f1, "Tab goes through them too", await where());
    await k.keyboard.press("Escape");
    const esc = await k.evaluate(() => ({ open: document.getElementById("tt-pins-menu").open, focus: document.activeElement && document.activeElement.id, expanded: document.getElementById("tt-pins-btn").getAttribute("aria-expanded") }));
    chk(!esc.open && esc.focus === "tt-pins-btn" && esc.expanded === "false", "Escape closes it, and focus goes back to the button", JSON.stringify(esc));
    await k.click("#tt-pins-btn");
    await k.waitForFunction(() => document.getElementById("tt-pins-menu").open, null, { timeout: 5000 });
    await k.mouse.click(700, 600);
    chk(!(await k.evaluate(() => document.getElementById("tt-pins-menu").open)), "a click outside closes it, as it closes Options");
    await k.click("#tt-pins-btn");
    await k.waitForFunction(() => document.getElementById("tt-pins-menu").open, null, { timeout: 5000 });
    await k.click('.pins-menu__unpin[data-unpin="p-gatek2"]');
    const un = await k.evaluate(() => ({ rows: [...document.querySelectorAll("#tt-pins-list .pins-menu__open")].map((a) => a.textContent.trim()), open: document.getElementById("tt-pins-menu").open, focusIn: document.getElementById("tt-pins-menu").contains(document.activeElement) }));
    chk(un.rows.join() === "Lesson 1,Lesson 3" && un.open && un.focusIn && /^Unpinned/.test(await toastText(k)) && (await profileOf(k)).pins["p-gatek2"].deleted === true, "Unpin in a row unpins it, the menu stays open, and focus stays in it", JSON.stringify(un));
    await Promise.all([k.waitForURL(/\/practice\/\?lesson=3$/, { timeout: 10000 }), k.click('#tt-pins-list a[data-pin-id="p-gatek3"]')]);
    chk(true, "a row's link starts its setup in one press");
    await k.goto(B + TEST, { waitUntil: "load" });
    await k.waitForSelector(".tt-char", { timeout: 15000 });
    await openMore(k);
    chk(await k.isVisible("#tt-share-setup"), "Share this setup is in the menu for a test a link can set up");
    await k.click("#tt-share-setup");
    await k.waitForSelector("dialog.share-sheet[open]", { timeout: 5000 });
    const sh = await k.evaluate(() => { const d = document.querySelector("dialog.share-sheet"); const tg = d.querySelector('[data-share-target="telegram"]'); return { heading: d.querySelector("[data-share-heading]").textContent, url: tg ? new URL(tg.getAttribute("href")).searchParams.get("url") : "", menu: document.getElementById("tt-pins-menu").open }; });
    chk(sh.heading === "Share this setup" && sh.url === new URL("/practice/?setup=time/15/en-1k", B).href && !sh.menu, "Share this setup opens the share sheet with the ?setup= link", JSON.stringify(sh));
    await k.keyboard.press("Escape");
    await k.goto(B + "/practice/?lesson=1", { waitUntil: "load" });
    await k.waitForSelector(".tt-char", { timeout: 15000 });
    await openMore(k);
    chk(!(await k.isVisible("#tt-share-setup")) && (await k.isVisible("#tt-pin")), "a lesson has Pin this setup and no Share this setup, since a link cannot set it up");
    await closeMenu(k);
    await k.context().close();

    console.log("\n## N. Quiet");
    chk(api.length === 0, "nothing asks the account service", api.slice(0, 3).join(" | "));
    chk(errors.length === 0, "no page error", errors.slice(0, 3).join(" | "));
  } finally {
    await browser.close();
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
