#!/usr/bin/env node
/* Fireworks (plans/games.md, section 6; games/fireworks.js and its
   rules, show, stage, shells, shapes and lines): gate the game as it is played.

   In Node, with no page:
     1. The rules: a clean word joins the volley and its points are held;
        setting it off banks them times the volley's number; a wrong key
        or a burnt-out fuse keeps a quarter, at once, so a volley cannot
        be saved by setting it off after the slip.
     2. The balance, at paces from 15 to 130 with a scripted typist: a
        show lasts about 90 seconds at every pace; a person near their
        pace keeps most words joined; and hold or set it off is a real
        choice, so the best plan beats setting off at once, waiting for
        the fuse to run low, and never choosing.
     3. The shells: each can be earned, and across shows the career
        counts what it should and nothing for a day.
     4. The sentences: letters, spaces and a period, nothing the word
        filter blocks, none twice, enough for the fastest pace.
     5. Every one of the twelve shells has a drawing of its own on the
        card and a shell on the stage, no word sends one before it is
        earned, and between them words and lines can send every shell
        there is.
   In a browser:
     6. A whole show in each place, at 1440 and at 390: words launch,
        Enter and the Set off button bank a volley, the finale and the
        end come by themselves, the shells are kept, and no error.
     7. The frame: under 4 ms of the round's own work at the 95th
        percentile.
     8. Reduced motion: nothing flies, a still shell for a word.
     9. A phone: the line at 20 px or more and inside the screen, Set off
        44 px tall, and pressing it leaves the round running.
    10. Screen readers hear each line, a volley set off and one lost.
    11. Watch it again plays the sky back under the card.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-fireworks.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { readFileSync } from "node:fs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const R = await mod("src/assets/js/games/fireworks-rules.js");
const L0 = await mod("src/assets/js/games/fireworks-lines.js"), { MORE_PLACES } = await mod("src/assets/js/games/fireworks-far.js"), L = { ...L0, PLACES: [...L0.PLACES, ...MORE_PLACES] };
const { keptOf } = await mod("src/assets/js/games/kept.js");
const GAME = (await mod("src/_data/games.js")).default;
const S = await mod("src/assets/js/games/fireworks-shapes.js");
const T = await mod("src/assets/js/games/fireworks-shells.js");
const { blockedIn } = await mod("src/assets/js/engine/wordfilter.js");
const { mulberry32 } = await mod("src/assets/js/util/rng.js");
const avg = (a) => a.reduce((n, x) => n + x, 0) / a.length;

/* A show with a typist: `wpm`, one wrong key in 1/err, a freeze of a
   third of a second on every ninth word, and a plan: set off at `aim`
   rockets, or when the fuse is under `low`. */
function typeShow({ pace, wpm = pace, err = 1 / 30, aim = 0, low = 0, seed = 1, place = 0, stop = Infinity, log = null }) {
  const rand = mulberry32(seed), hand = mulberry32(seed * 31 + 7), key = 12 / wpm;
  const game = R.show({ pace, rand, acts: L.PLACES[place].acts.map((a) => a.lines), finale: L.FINALE_WORDS, on: (k, o) => log && log.push([k, o]) });
  const s = game.state;
  game.start();
  let at = 0.8, spaces = 0;
  while (s.phase !== "end" && s.t < stop) {
    game.advance(1 / 60);
    if (s.phase === "acts" && s.volley && ((aim && s.volley >= aim) || (low && s.volley > 1 && s.t > s.burstAt && game.fuse() < low))) game.setOff();
    while (at <= s.t && s.words[s.wi]) {
      const want = s.gap ? " " : s.words[s.wi].text[s.ci];
      if (!s.gap && hand() < err) { game.key(want === "q" ? "z" : "q"); game.backspace(); at += key * 2.6; continue; }
      const space = s.gap;
      game.key(want);
      at += key * (0.62 + 0.76 * hand()) + (space && ++spaces % 9 === 0 ? 0.35 : 0);
    }
  }
  return s;
}
const plain = () => { const log = []; const g = R.show({ pace: 50, rand: mulberry32(3), acts: L.PLACES[0].acts.map((a) => a.lines), finale: L.FINALE_WORDS, on: (k, o) => log.push([k, o]) }); g.start(); return { g, s: g.state, log }; };
const word = ({ g, s }) => { while (s.err !== null && g.backspace()); if (s.gap) g.key(" "); for (const c of s.words[s.wi].text.slice(s.ci)) g.key(c); };

console.log("\n## 1. The rules");
{
  const a = plain();
  for (let i = 0; i < 3; i++) word(a);
  const held = a.s.held;
  chk(a.s.volley === 3 && held > 0 && a.s.score === 0, "three clean words hold a volley of 3, and score nothing yet", JSON.stringify({ volley: a.s.volley, held }));
  a.g.setOff();
  chk(a.s.volley === 0 && a.s.held === 0 && a.s.score === Math.round(held * 1.6), "set off, they score what was held times 1.6");
  const b = plain();
  for (let i = 0; i < 3; i++) word(b);
  const h = b.s.held;
  if (b.s.gap) b.g.key(" ");
  b.g.key(b.s.words[b.s.wi].text[0] === "q" ? "z" : "q");
  chk(b.s.volley === 0 && b.s.score === Math.round(h * 0.25) && !b.g.setOff(), "a wrong key keeps a quarter at once, and there is nothing left to set off");
  word(b);
  chk(b.s.duds === 1 && b.s.volley === 0 && b.s.chain === 0 && b.log.some(([k, o]) => k === "launch" && !o.clean), "the word it was in is a dud, and puts the fuses out");
  const c = plain();
  word(c); word(c);
  for (let i = 0; i < 60 * 12; i++) c.g.advance(1 / 60);
  chk(c.s.volley === 0 && c.log.some(([k, o]) => k === "lapse" && !o.dud), "a fuse that burns out loses the volley the same way");
  /* In an empty sky every shell opens when and where its word sent it, however
     heavy it counts, and at full strength; a second heavy one over it does not. */
  { const w = 768, h = 760, u = 760, thrown = (id, group) => T.throwShell(id, { x: w / 2, y: h * 0.3, w, h, u, lift: 0.4, rand: mulberry32(9), colors: [1, 4, 3], word: "lantern" }).map((e) => ({ ...e, group }));
    const moved = T.SHELLS.map((v) => v.id).filter((id) => { const ev = thrown(id, 1), was = JSON.stringify(ev.map((e) => [e.t, e.x, e.dim, e.faint])); T.space(ev, { w, u, most: 1.5, signs: true }); return JSON.stringify(ev.map((e) => [e.t, e.x, e.dim, e.faint])) !== was; });
    chk(!moved.length, "every shell opens at once in an empty sky", moved.join(" "));
    const two = [...thrown("swarm", 1), ...thrown("swarm", 2)]; T.space(two, { w, u, most: 1.5, signs: true }); const [p, q] = [1, 2].map((g) => two.find((e) => e.group === g && e.kind === "shell"));
    chk(p.x !== q.x || q.t - p.t > 1 || q.faint, "two that turn never open in full over each other"); }
  /* The word at the end of a line stands on a board in the middle. What a place
     is known by (a lighthouse, a clock, a castle) is over it, never behind it:
     no higher than 125 of the scene's units from the crowd's ground, and above
     their heads. */
  { const high = []; for (const [w, h] of [[320, 368], [390, 560], [1024, 640], [1440, 640], [1440, 900]]) for (const word of ["bravo", "extraordinary"]) { const u = Math.max(260, Math.min(760, Math.min(w * 1.05, h))), z = Math.max(0.5, Math.min(1.5, h / 720)), foot = h - 46 * z, b = T.throwShell("set-piece", { x: w / 2, y: h * 0.36, w, h, u, foot, at: Object.assign((x, y) => [w / 2 + x * z, h - y * z], { scale: z }), rand: mulberry32(9), colors: [1, 4, 3], word, size: 0.62 }).find((e) => e.kind === "board"), top = (foot - b.y) / z, under = (foot - b.y - b.h) / z; if (top > 125 || under < 25 || b.x < 0 || b.x + b.w > w) high.push(`${w}x${h} ${word}: ${top.toFixed(0)} to ${under.toFixed(0)}`); }
    chk(!high.length, "the word on its board stands under what a place is known by, and over the crowd", high.join("; ")); }
  const d = plain();
  const first1 = d.s.words[0].text[0];
  chk(first1 !== first1.toLowerCase() && d.g.key(first1.toLowerCase()) === "bad" && d.s.ci === 1 && d.g.backspace() && d.s.ci === 0, "a small letter is a wrong key for a capital, and Backspace takes it out", first1);
  d.s.wrong = 0; d.s.words[0].bad = false;
  for (const ch of d.s.words[0].text) d.g.key(ch);
  const next = d.s.words[1].text[0];
  chk(d.s.gap && d.g.key(next) === "bad" && d.s.ci === 0 && d.s.gap && !d.s.words[1].bad && d.s.volley === 1, "the next word waits for its space: a letter there is a wrong key, and spoils no word", JSON.stringify({ gap: d.s.gap, ci: d.s.ci, volley: d.s.volley }));
  chk(d.g.key(next) === "bad" && d.s.wrong === 2 && d.g.backspace() && d.g.backspace() && d.s.err === null && d.s.gap && d.s.ci === 0 && d.s.volley === 1, "two wrong keys after a word stand there, and two Backspaces take them out");
  chk(d.g.key(next) === "bad" && d.g.key(" ") === "ok" && d.s.err === null && !d.s.gap, "the right key after a wrong one goes on");
  chk(d.s.clean === 1 && d.g.key(" ") === "ignore" && d.g.key(next) === "ok", "a second space costs nothing");
  const l = plain(), first = l.s.line;
  while (l.s.line === first) word(l);
  chk(!l.s.gap && l.s.wi === 0 && l.g.key(" ") === "ignore" && l.g.key(l.s.words[0].text[0]) === "ok", "a new line begins with its first word, and a space before it costs nothing");
  { /* The space before a line's last word missed: the line is read as a test reads
       it, and the word's own last letter is no mistake in the next. */
    const m = plain(), was = m.s.line, i = was.lastIndexOf(" ");
    for (const c of was.slice(0, i) + was.slice(i + 1)) m.g.key(c);
    chk(m.s.line !== was && m.s.wi === 0 && m.s.ci === 0 && m.s.err === null, "a missed space before a line's last word puts no mistake in the next line", JSON.stringify([was, m.s.line, m.s.ci, m.s.err])); }
  chk(R.multOf(5) === 2 && R.multOf(10) === 3 && R.multOf(30) === 3, "the number is 2 at five rockets and 3 at ten, and goes no higher");
}

console.log("\n## 2. The balance");
{
  const N = 40, PACES = [15, 25, 40, 50, 70, 90, 110, 130];
  const run = (o) => Array.from({ length: N }, (_, i) => typeShow({ ...o, seed: i + 1 }));
  const score = (o) => avg(run(o).map((s) => s.score));
  const rows = PACES.map((pace) => {
    const plans = Object.fromEntries([2, 4, 6, 8, 10, 14, 18].map((aim) => [aim, score({ pace, aim, low: 0.3 })]));
    const best = Object.entries(plans).reduce((a, b) => (b[1] > a[1] ? b : a));
    const at = run({ pace, aim: 8, low: 0.3 });
    return { pace, aim: Number(best[0]), best: best[1], once: score({ pace, aim: 1 }) / best[1], wait: score({ pace, low: 0.3 }) / best[1], never: score({ pace }) / best[1], secs: avg(at.map((s) => s.t)), join: avg(at.map((s) => s.joins / Math.max(1, s.total))), slow: score({ pace, wpm: pace * 0.85, aim: 8, low: 0.3 }) / best[1], fast: score({ pace, wpm: pace * 1.15, aim: 8, low: 0.3 }) / best[1] };
  });
  for (const r of rows) console.log(`        pace ${String(r.pace).padStart(3)}: ${Math.round(r.best).toLocaleString("en-US").padStart(6)} points at ${r.aim} rockets; at once ${Math.round(r.once * 100)}%, waiting ${Math.round(r.wait * 100)}%, never ${Math.round(r.never * 100)}%; ${r.secs.toFixed(0)} s; ${Math.round(r.join * 100)}% joined; 0.85 of pace ${Math.round(r.slow * 100)}%, 1.15 ${Math.round(r.fast * 100)}%`);
  chk(rows.every((r) => r.secs >= 80 && r.secs <= 112), "a show lasts 80 to 112 seconds at every pace");
  chk(rows.every((r) => r.join >= 0.55 && r.join <= 0.9), "a typist at the pace joins most words, and not all");
  chk(rows.every((r) => r.once <= 0.93), "holding beats setting off at once, at every pace", rows.map((r) => r.once.toFixed(2)).join());
  chk(rows.every((r) => r.wait <= 0.75), "choosing beats waiting for the fuse to run low, at every pace", rows.map((r) => r.wait.toFixed(2)).join());
  chk(rows.every((r) => r.never <= 0.6), "never choosing earns under six tenths of the best plan", rows.map((r) => r.never.toFixed(2)).join());
  chk(rows.every((r) => r.slow < r.fast), "a faster typist scores more at the same pace");
  chk(rows.every((r, i) => !i || r.best > rows[i - 1].best), "a harder pace pays more");
  /* The pace has to be earned: past a person's own, it pays little more. */
  const own = [25, 50, 90].map((wpm) => {
    const at = PACES.concat([35, 60, 75]).map((pace) => [pace, Math.max(...[1, 4, 8].map((aim) => score({ pace, wpm, aim, low: 0.3 })))]);
    const mine = at.find((x) => x[0] === wpm)[1], over = at.filter((x) => x[0] > wpm).reduce((a, b) => (b[1] > a[1] ? b : a));
    return { wpm, pace: over[0], gain: over[1] / mine };
  });
  chk(own.every((o) => o.gain <= 1.2), "naming a pace past one's own gains a fifth at the most", own.map((o) => `${o.wpm} wpm at pace ${o.pace}: ${Math.round((o.gain - 1) * 100)}%`).join(", "));
}

console.log("\n## 3. The shells");
{
  const seen = new Set();
  for (let i = 0; i < 12; i++) for (const id of typeShow({ pace: 50, err: 0, aim: 4 + i, seed: i + 1 }).shells) seen.add(id);
  chk(R.SHELLS.length === 12 && R.SHELLS.filter((k) => k.row < 2).every((k) => seen.has(k.id)), "the eight for one show can be earned in one", [...seen].join());
  let c = R.cleanCareer(null), best = 0;
  const got = [];
  for (const [place, pace, score] of [["square", 40, 100], ["harbor", 45, 200], ["fair", 50, 300], ["fair", 50, 400]]) { const r = R.afterShow(c, { place, pace, noDuds: true, score, best }); c = r.career; got.push(...r.got); best = Math.max(best, score); }
  chk(got.sort().join() === "bell,flower,moon,star", "and four come across shows: three with no duds, each place, three paces, three bests running", got.join());
  chk(R.afterShow(c, { place: "square", pace: 40, noDuds: false, score: 1, best: 400 }).career.shells.length === 4, "a poor show takes nothing back");
  chk(JSON.stringify(R.cleanCareer({ shells: ["ring", "nope"], clean: -3, places: 4, paces: [40, "x", 999] })) === '{"shells":["ring"],"clean":0,"beat":0,"places":[],"paces":[40]}', "a profile that does not read as it should counts as none");
  const M = await mod("src/assets/js/sync/merge.js").catch(() => null);
  chk(!!M, "the sync module loads");
  chk(R.SHELLS.every((k) => R.shellFeat(k.id, 50)), "each says what earns it");
}

console.log("\n## 4. The sentences");
{
  const all = L.PLACES.flatMap((p) => p.acts.flatMap((a) => a.lines));
  chk(L.PLACES.length === 22 && L.PLACES.every((p) => p.acts.length === 3 && p.acts.every((a) => a.lines.length >= 14)), "twenty-two places of three acts, 14 sentences or more in each", all.length);
  const odd = all.filter((t) => !/^[A-Z][A-Za-z ]+\.$/.test(t) || t.split(" ").length < 5 || t.split(" ").length > 9 || t.length > 52);
  chk(!odd.length, "each is five to nine words of letters and one period", odd.join(" | "));
  chk(new Set(all).size === all.length, "none comes twice");
  const bad = [...all, ...L.FINALE_WORDS].filter((t) => blockedIn(t).length);
  chk(!bad.length, "the word filter passes them all", bad.join(" | "));
  /* What an act needs at the fastest pace: 130 wpm for 24 seconds. */
  chk(L.PLACES.every((p) => p.acts.every((a) => a.lines.join(" ").length >= (130 * 5 * R.ACT_S) / 60)), "an act never runs out of new sentences at pace 130");
}

console.log("\n## 5. The drawings and the colors");
{
  chk(R.SHELLS.every((k) => S.SHAPE_IDS.includes(k.id)) && new Set(R.SHELLS.map((k) => JSON.stringify(S.shapeOf(k.id).dots))).size === 12, "each shell has a drawing of its own");
  const twelve = R.SHELLS.map((k) => ({ ring: "two-hoops", cross: "crossette" })[k.id] || k.id), locked = new Set(twelve), rand = mulberry32(77), sent = new Set(), early = new Set();
  chk(twelve.every((id) => T.SHELL[id]), "each of the twelve is a shell of the stage", twelve.filter((id) => !T.SHELL[id]).join());
  const words = L.PLACES.flatMap((q) => q.acts.flatMap((c) => c.lines)).flatMap((v) => v.replace(".", "").split(" ")).concat("jazz", "quiet", "extraordinary");
  for (const place of Object.keys(T.OWN)) for (let i = 0; i < 4000; i++) {
    const o = { chain: i % 7, fast: i % 5 === 0, place, rand }, w = words[Math.floor(rand() * words.length)];
    early.add(T.shellFor(w, { ...o, seen: early, locked }).id); sent.add(T.shellFor(w, { ...o, seen: sent }).id);
  }
  chk(twelve.every((id) => !early.has(id)), "no word sends one of the twelve before it is earned", twelve.filter((id) => early.has(id)).join());
  for (const id of [...T.LINE_PIECES, ...T.OUR_FIGURES, "set-piece", ...[0, 0.3, 0.5, 0.7, 0.9].map((v) => T.lineFor(v)), ...Object.values(T.OWN).flat()]) sent.add(id);
  const never = T.SHELLS.map((k) => k.id).filter((id) => !sent.has(id));
  chk(!never.length, "words and lines between them can send every shell there is", never.join());
  chk(S.SHAPE_IDS.every((id) => S.shapeOf(id).dots.length <= 60 && S.shapeOf(id).dots.every((d) => d.length === 3 && Math.hypot(d[0], d[1]) <= 1.45)), "every drawing is sixty dots or fewer, near its circle", S.SHAPE_IDS.map((id) => `${id} ${S.shapeOf(id).dots.length}`).join(", "));
  const css = readFileSync(join(ROOT, "src/assets/css/partials/pages/game.css"), "utf8");
  const v = Object.fromEntries([...css.matchAll(/--fw-([a-z0-9]+):(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const stage = Object.keys(v).filter((k) => /^\d$/.test(k));
  const low = stage.flatMap((k) => ["sky", "ground"].map((g) => [k, g, ratio(v[k], v[g])])).filter((x) => x[2] < 3);
  chk(stage.length === 5 && !low.length, "five stage colors, each 3 to 1 or better on the sky and the ground", stage.map((k) => `${v[k]} ${ratio(v[k], v.sky).toFixed(1)}`).join(", "));
}

console.log("\n## 5b. The places, and the bests from before them");
{
  const list = typeof GAME === "function" ? await GAME() : GAME, g = list.find((v) => v.id === "fireworks"), ids = g.places.flatMap((v) => v.list.map((p) => p.id));
  chk(ids.length === 22 && ids.slice().sort().join() === L.PLACES.map((p) => p.id).sort().join() && g.places.flatMap((v) => v.list).every((v) => L.PLACES.find((p) => p.id === v.id).name === v.label), "the chooser offers every place there is, by its name", ids.join());
  chk(ids.every((id) => T.OWN[id] && T.OWN[id].some((k) => T.LOW.has(k)) && T.OWN[id].every((k) => T.SHELL[k])), "each place has shells of its own, one of them on the ground");
  const m = g.modes.find((v) => v.id === "show"), old = { "fireworks-square": { highScore: 900, rounds: 4, wins: 1, bestCount: 40, topPace: 55, lastPlayedAt: "2026-12-22T10:00:00.000Z" }, "fireworks-harbor": { highScore: 2400, rounds: 2, wins: 2, bestCount: 31, topPace: 40, lastPlayedAt: "2026-12-23T10:00:00.000Z" }, "fireworks-fair": { highScore: 100, rounds: 1, lastPlayedAt: "2026-12-20T10:00:00.000Z" } };
  const was = JSON.stringify(old), a = keptOf({ gameStats: { byMode: old } }, m), b = keptOf({ gameStats: { byMode: { ...old, "fireworks-show": { highScore: 1200, rounds: 3 } } } }, m), c = keptOf({ gameStats: { byMode: { ...old, "fireworks-show": { highScore: 5000, rounds: 3 } } } }, m);
  chk(a.highScore === 2400 && a.rounds === 7 && a.wins === 3 && a.bestCount === 40 && a.topPace === 55 && a.lastPlayedAt.startsWith("2026-12-23"), "every old best is found: the highest of the three places is the show's, and their rounds add up", JSON.stringify(a));
  chk(b.highScore === 2400 && b.rounds === 10 && c.highScore === 5000 && JSON.stringify(old) === was, "a lower score since does not hide it, a higher one passes it, and the old records are not touched");
  chk(Object.keys(old).every((k) => m.was.includes(k)) && ["square", "harbor", "fair"].every((k) => g.aliases[k] === "show"), "an old address of a place opens the show");
}

if (!B) { console.log(`\n(no BASE_URL: the browser half is skipped)\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

const browser = await chromium.launch();
const snap = (p) => p.evaluate(() => (window.__ttGame ? window.__ttGame.snapshot() : null));
async function open(mode, { view = { width: 1440, height: 900 }, mobile = false, reduced = false, scheme = "light", rate = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: view, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference", colorScheme: scheme });
  const p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
  await p.goto(`${B}/practice/fireworks/${mode === "square" ? "" : `?place=${mode}`}`, { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  await p.evaluate((r) => {
    window.__ttGameRate = r; window.__gtLive = [];
    new MutationObserver((recs) => { for (const x of recs) for (const n of x.addedNodes) if (n.textContent.trim()) window.__gtLive.push(n.textContent); }).observe(document.getElementById("gx-live"), { childList: true, subtree: true });
  }, rate);
  if (mobile) await p.tap("#game-start"); else await p.click("#game-start");
  await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 12000 });
  return { ctx, p, errors };
}
/* Type the next word in the page, one real key at a time. */
async function typeWord(p, slip = false) {
  const s = await snap(p);
  if (!s || s.state !== "play" || !s.word) return s;
  if (slip) { if (s.gap) await p.keyboard.type(" "); await p.keyboard.type(s.word[0].toLowerCase() === "q" ? "z" : "q"); await p.keyboard.press("Backspace"); await p.keyboard.type(s.word); }
  else await p.keyboard.type((s.gap ? " " : "") + s.word.slice(s.gap ? 0 : s.at));
  return snap(p);
}

console.log("\n## 6, 10, 11. A show in each place");
await Promise.all([["square", { width: 1440, height: 900 }, false, "light"], ["harbor", { width: 390, height: 844 }, true, "dark"], ["fair", { width: 1440, height: 900 }, false, "dark"], ["moon", { width: 390, height: 844 }, true, "light"], ["mars", { width: 1440, height: 900 }, false, "light"], ["storm", { width: 390, height: 844 }, true, "dark"], ["jupiter", { width: 1440, height: 900 }, false, "dark"]].map(async ([place, view, mobile, scheme]) => {
  const { ctx, p, errors } = await open(place, { view, mobile, scheme });
  for (let i = 0; i < 3; i++) await typeWord(p);
  const a = await snap(p);
  chk(a.volley >= 1 && a.held > 0 && a.clean === 3, `${place}: clean words are held in a volley`, JSON.stringify({ volley: a.volley, held: a.held }));
  if (mobile) await p.tap(".gx-fw__off"); else await p.keyboard.press("Enter");
  const b = await snap(p);
  chk(b.volley === 0 && b.points > a.points && b.offs === 1 && b.state === "play", `${place}: ${mobile ? "the Set off button" : "Enter"} banks it, and the round goes on`, JSON.stringify({ points: b.points, state: b.state }));
  await typeWord(p); await typeWord(p, true);
  const d = await snap(p);
  if (place === "square") {
    /* As a hand does it: a letter where the space belongs, then the right keys. */
    /* Not before a line's last word, which ends the line when its space is missed. */
    const last = () => p.evaluate(() => { const g = [...document.querySelectorAll(".gx-fw__now .gx-fw__sp")]; return g.at(-1).classList.contains("is-cur"); });
    while (!(await snap(p)).gap || await last()) await typeWord(p);
    const mark = () => p.evaluate(() => { const c = document.querySelector(".gx-fw__now .is-cur"); return { sp: c.className.includes("gx-fw__sp"), text: c.textContent, red: document.getElementById("gx-line").hasAttribute("data-bad"), all: document.querySelectorAll(".gx-fw__now .is-cur").length }; });
    const w = await snap(p), m0 = await mark();
    await p.keyboard.type(w.word); const x = await snap(p), m1 = await mark();
    await p.keyboard.press("Backspace"); await p.keyboard.type(" "); const y = await snap(p), m2 = await mark();
    chk(m0.sp && !m0.red && m0.all === 1 && x.gap && x.at === 0 && x.word === w.word && m1.sp && m1.red && !y.gap && y.err === null && !m2.sp && !m2.red, "the mark stands on the space, and the word cannot be typed until the space is", JSON.stringify([m0, m1, m2]));
    /* As in a test, the wrong letter is typed and the mark goes on, or to the
       space after a word of one letter; Backspace brings it back. */
    const bad = y.word[0].toLowerCase() === "x" ? "v" : "x";
    const wrongs = () => p.evaluate(() => document.querySelectorAll(".gx-fw__now .is-wrong").length), w0 = await wrongs();
    await p.keyboard.type(bad); const z = await snap(p), m3 = await mark(), stands = (await wrongs()) - w0;
    await p.keyboard.press("Backspace"); const m4 = await mark(); await p.keyboard.type(y.word[0]); const v = await snap(p);
    chk((y.word.length > 1 ? z.at === 1 : z.gap) && z.err === bad && stands === 1 && m3.red && m4.text === y.word[0] && !m4.red && (y.word.length > 1 ? v.at === 1 : v.gap || v.word !== y.word), "a wrong letter shows in red until Backspace takes it out", JSON.stringify([m3, m4, stands, z.at]));
    await p.keyboard.type(y.word.slice(1));
  }
  chk(d.duds === 1 && d.volley === 0, `${place}: a wrong key makes a dud and loses the volley`, JSON.stringify({ duds: d.duds, lost: d.lost }));
  /* The rest of the show in less time. The checks above run at true
     speed, so that a slow machine does not let the fuse run out. */
  await p.evaluate(() => { window.__ttGameRate = 3; });
  let sent = 0, finale = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 70000) {
    const s = await typeWord(p);
    if (!s || s.state !== "play") break;
    sent = Math.max(sent, s.sent);
    if (s.phase === "finale") finale = true;
    if (!s.word) await p.waitForTimeout(60);
    else if (s.volley >= 6) await p.keyboard.press("Enter");
  }
  const ended = await p.waitForFunction(() => window.__ttGame.state === "end", null, { timeout: 15000 }).then(() => true, () => false);
  const e = await p.evaluate(() => ({
    title: document.getElementById("gx-end-title").textContent, stats: document.getElementById("gx-end-stats").textContent, shells: document.querySelectorAll(".gx-shell").length, mine: document.querySelectorAll(".gx-shell.is-mine").length,
    tip: document.getElementById("gx-end").textContent, wide: document.documentElement.scrollWidth > innerWidth, said: window.__gtLive.slice(),
    kept: (JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {}).gameStats,
  }));
  chk(ended && finale && /Largest volley/.test(e.stats) && /Best set off/.test(e.stats), `${place}: the finale and the end come by themselves`, e.title);
  const mode = (e.kept.byMode || {})["fireworks-show"] || {};
  chk(mode.highScore > 0 && e.kept.fireworks && e.kept.fireworks.places.join() === place && e.kept.fireworks.shells.length === e.mine, `${place}: its best and the shells are kept in the profile`, JSON.stringify(e.kept.fireworks));
  chk(e.shells === 12 && /earns the|All twelve/.test(e.tip) && !e.wide, `${place}: the card shows the twelve shells and names the nearest one left`);
  chk(sent >= 24, `${place}: a show sends many kinds of shell`, `${sent} kinds`);
  chk(e.said.some((t) => t === a.line || /^[A-Z][a-z A-Z]+\.$/.test(t)) && e.said.some((t) => /^Set off\. [\d,]+ points?\.$/.test(t)) && e.said.includes("Volley lost.") && e.said.some((t) => /finale/i.test(t)), `${place}: a screen reader hears the lines, a volley set off, one lost, and the finale`, JSON.stringify(e.said.slice(0, 5)));
  /* The card takes no press at first where the round was typed on the screen, so
     that a finger still typing presses nothing (games/shell.js, openCardKeys). */
  if (mobile) await p.waitForTimeout(1000);
  await p.click("[data-fw-replay]");
  await p.waitForTimeout(1500);
  /* Eight looks in two seconds: a show has quiet moments between its bursts,
     and one look may fall in one. The light must be there, and must move. */
  const again = []; for (let i = 0; i < 8; i++) { again.push(await p.evaluate(() => { const c = document.querySelector(".gx-shells__sky canvas:nth-child(2)"); if (!c || !c.offsetParent) return 0; const d = c.getContext("2d").getImageData(0, 0, c.width, Math.floor(c.height * 0.6)).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 420) n++; return n; })); await p.waitForTimeout(250); }
  chk(Math.max(...again) > 50 && new Set(again).size >= 4, `${place}: Watch it again plays the sky back`, `bright pixels: ${again.join(", ")}`);
  chk(!errors.length, `${place}: no console errors`, errors.join(" | "));
  await ctx.close();
}));

console.log("\n## 7. The frame, one show alone");
{
  /* The harbor, whose water costs the most, by a quick typist, from the
     second act through the finale. Nothing else of this gate runs. */
  const { ctx, p } = await open("harbor", { rate: 3 });
  const t0 = Date.now();
  let from = false;
  while (Date.now() - t0 < 45000) {
    const s = await typeWord(p);
    if (!s || s.state !== "play") break;
    if (!from && s.act >= 1) { from = true; await p.evaluate(() => window.__ttGame.resetCosts()); }
    if (!s.word) await p.waitForTimeout(40); else if (s.volley >= 10) await p.keyboard.press("Enter");
  }
  const c = await p.evaluate(() => window.__ttGame.frameCosts().sort((x, y) => x - y));
  const at = (q) => c[Math.floor(c.length * q)];
  chk(from && c.length > 200 && at(0.95) < 4, "the round's own work is under 4 ms a frame at the 95th percentile", `median ${at(0.5).toFixed(2)}, 95th ${at(0.95).toFixed(2)} ms, ${c.length} frames`);
  await ctx.close();
}

console.log("\n## 7a. The first word on a slow phone");
/* What the first rocket needs, the lit houses, the lights of the shells and
   their sound desk, is made while the count goes down. Each round is in a
   browser of its own, slowed four times; the slowest key of the first word,
   from the press to the screen, by the middle of seven. At 390 by 500 the
   phone's own keyboard has taken its room, so the site's is closed there; at
   390 by 844 the site's is up, and a finger taps it. This browser, slowed, is
   some 40 ms late in telling a page of any touch, one on the bare stage as much
   as one on a key, so a finger is timed from when the page hears of it, and the
   whole wait is printed beside one for a touch that does nothing. */
for (const taps of [false, true]) {
  const worst = [], whole = [], bare = [];
  for (let i = 0; i < 7; i++) {
    const own = await chromium.launch(), ctx = await own.newContext({ viewport: { width: 390, height: taps ? 844 : 500 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" }), p = await ctx.newPage();
    await p.goto(`${B}/practice/fireworks/`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame);
    if (!taps) {
      await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.preferences = { ...pr.preferences, mobileKeyboard: "off" }; return pr; }); });
      await p.reload({ waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame);
    }
    await (await ctx.newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.tap("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 30000 });
    await p.evaluate((name) => { window.__waits = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === name) window.__waits.push([e.duration, name === "keydown" ? e.duration : e.duration - (e.processingStart - e.startTime)]); }).observe({ type: "event", durationThreshold: 16 }); }, taps ? "pointerdown" : "keydown");
    if (taps) { await p.touchscreen.tap(195, 250); await p.waitForTimeout(300); bare.push(await p.evaluate(() => { const [w] = window.__waits; window.__waits = []; return w ? w[0] : 16; })); }
    const first = await snap(p);
    for (const ch of first.word) {
      if (taps) {
        const tap = async (q) => { const at = await p.evaluate((x) => { const k = document.querySelector(x), r = k && k.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.top + r.height / 2] : null; }, `#tt-vkbd ${q}`); if (at) await p.touchscreen.tap(...at); };
        if (ch !== ch.toLowerCase()) await tap('[data-action="shift"]');
        await tap(`[data-k="${ch}"]`);
      } else await p.keyboard.press(ch);
      await p.waitForTimeout(220);
    }
    await p.waitForTimeout(300);
    const typed = await snap(p);
    const waits = await p.evaluate(() => window.__waits), done = typed.word !== first.word || typed.gap;
    worst.push(done ? Math.round(Math.max(0, ...waits.map((w) => w[1]))) : Infinity);
    whole.push(Math.max(0, ...waits.map((w) => w[0])));
    await own.close();
  }
  const middle = (x) => x.slice().sort((a, b) => a - b)[3], mid = middle(worst);
  chk(mid <= 60, `${taps ? "on the site's keyboard" : "on the phone's keyboard"}, each key of the first word, its rocket's too, shows within 60 ms`, `middle ${mid} ms of ${worst.join(", ")}${taps ? `; with the browser's own delay ${middle(whole)}, where a touch on the bare stage has ${middle(bare)}` : ""}`);
}

console.log("\n## 7b. The place, and an old best, on the start screen");
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage();
  await ctx.addInitScript(() => { if (!localStorage.getItem("tt:profiles")) { localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: {}, settings: {}, sessions: [], achievements: [], gameStats: { rounds: 3, byMode: { "fireworks-square": { highScore: 900, rounds: 1 }, "fireworks-harbor": { highScore: 2468, rounds: 1, topPace: 55 }, "fireworks-fair": { highScore: 5, rounds: 1 } } } }])); localStorage.setItem("tt:active-profile", JSON.stringify("p_gate")); } });
  const at = () => p.evaluate(() => ({ now: document.getElementById("gx-now").textContent, place: document.getElementById("gx-place-in").value, top: document.getElementById("gx-pace-top").textContent, url: location.search }));
  await p.goto(`${B}/practice/fireworks/?mode=harbor`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame);
  const a = await at();
  chk(/Show/.test(a.now) && /2,468/.test(a.now) && a.place === "harbor" && /55/.test(a.top), "an old address opens the show at its place, with the best and the pace from before", JSON.stringify(a));
  await p.selectOption("#gx-place-in", "moon"); const b = await at();
  await p.goto(`${B}/practice/fireworks/`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame); const c = await at();
  chk(/place=moon/.test(b.url) && c.place === "moon", "the place chosen is in the address, and is kept for next time", JSON.stringify([b.url, c.place]));
  await p.goto(`${B}/stats/`, { waitUntil: "load" });
  const row = await p.waitForFunction(() => { const r = document.querySelector('.game-stats__game[data-game="fireworks"]'); return r && r.textContent; }, null, { timeout: 15000 }).then((h) => h.jsonValue(), () => "");
  chk(/Show/.test(row) && /2,468/.test(row) && !(await p.evaluate(() => !!document.querySelector('.game-stats__game[data-game="retired"]'))), "Stats shows the same best under Show, and none as retired", row);
  await ctx.close();
}

console.log("\n## 8. Reduced motion");
{
  const { ctx, p, errors } = await open("harbor", { reduced: true });
  let flying = 0, stills = 0;
  for (let i = 0; i < 6; i++) { await typeWord(p); await p.waitForTimeout(150); const s = await snap(p); flying += s.flying; stills = Math.max(stills, s.stills); }
  await p.keyboard.press("Enter");
  chk(flying === 0 && stills >= 3, "nothing flies, and each word lights a still shell", JSON.stringify({ flying, stills }));
  chk(!errors.length, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 9. A phone");
{
  const { ctx, p } = await open("square", { view: { width: 390, height: 844 }, mobile: true });
  await typeWord(p);
  const u = await p.evaluate(() => {
    const now = document.querySelector(".gx-fw__now"), off = document.querySelector(".gx-fw__off").getBoundingClientRect(), r = now.getBoundingClientRect();
    const words = [...now.children].map((w) => w.getBoundingClientRect());
    return { font: parseFloat(getComputedStyle(now).fontSize), inside: words.every((w) => w.left >= 0 && w.right <= innerWidth) && r.bottom <= innerHeight, off: [off.width, off.height, off.right], sky: document.getElementById("gx-stage").getBoundingClientRect().height, wide: document.documentElement.scrollWidth > innerWidth };
  });
  chk(u.font >= 20 && u.inside && !u.wide, "the line at 20 px or more, whole and on the screen", JSON.stringify(u));
  chk(u.off[1] >= 44 && u.off[2] <= 390, "Set off is 44 px tall and on the screen", u.off.join());
  await p.setViewportSize({ width: 390, height: 500 });
  await p.waitForTimeout(200);
  const k = await p.evaluate(() => { const n = document.querySelector(".gx-fw__now").getBoundingClientRect(), st = document.getElementById("gx-stage").getBoundingClientRect(); return { bottom: n.bottom, sky: st.height, h: innerHeight }; });
  chk(k.bottom <= k.h && k.sky >= 150, "with a phone's keyboard up, the sky keeps 150 px and the line stays in view", JSON.stringify(k));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
