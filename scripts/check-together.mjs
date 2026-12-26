/* Play together: Boss raid and Tug of War (plans/games.md, section 7).

   Node half, the rooms' rules, which the service is to run unchanged:
     A. Boss raid: a hit past what a person can type is refused, and one on
        a boss that has gone; a strike costs a heart to whoever is not
        safe, and not before it has waited for a slow connection; a rally
        brings one back, and a party has as many as it has seats; the raid
        is lost when all are down; a seat given to the game plays on.
     B. Tug of War: a heave is taken once, for its own beat; a late one is
        refused; the long word pulls 2; nobody is waited for past the
        grace; the first heaves only measure; the lengths follow the
        hands; a pair's first keys differ; every match ends.
     C. The same messages at the same times give the same room, so two
        browsers never disagree.
     I. A room that slept in mid-round hurts nobody for the gap. A service
        that stops answering, in mid-round or before the room opens, ends
        in words within a minute and a half; a quiet lobby is left alone.
   Browser half, with BASE_URL and a build that has the page (accounts, and
   rooms: scripts/lib/rooms-switch.mjs):
     D. Each game played to its end with real keys, on a phone with its
        keyboard up and on a computer, with no page error.
     E. No text is cut, nothing scrolls sideways, and what is typed stays
        on the screen; every seat the game plays says so.
     F. With reduced motion nothing on the stage moves.
     G. A frame's own work is under 4 ms at the 95th percentile.
     H. The page as a screen reader meets it: one heading, every control
        named, the pace a slider that says its value, the drawing hidden;
        a round that says its start, its strikes and its words; focus in
        the typing field on Start, on Stay when asked about leaving, and
        on Play again at the end, whose result is a heading and whose
        table names its rows and columns. */
import { existsSync } from "node:fs";
import { mock } from "node:test";
import { makeRaid, raidState, strikeAt, SETTLE_MS as RAID_SETTLE } from "../src/assets/js/games/raid-rules.js";
import { ARRIVE_MS, HEARTS } from "../src/assets/js/games/boss-rules.js";
import { makeTug, tugState, wordsOf, lengths, measure, newMeasure, BEAT_MS, SETTLE_MS, WARM } from "../src/assets/js/games/tug-rules.js";
import { registerHooks } from "node:module";
/* The room's net reads how a seat looks (social/name-flags.js), which
   imports the flags from where the build serves lib/og. Node is shown
   the same file where it lives. */
registerHooks({ resolve: (spec, ctx, next) => next(/\/og\/[\w-]+\.js$/.test(spec) && /\/src\/assets\/js\//.test(ctx.parentURL || "") ? new URL("../lib/og/" + spec.split("/").pop(), import.meta.url).href : spec, ctx) });
const { netRoom } = await import("../src/assets/js/together/net-room.js");

let passed = 0, failed = 0;
const chk = (ok, what, seen = "") => { ok ? passed++ : failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${what}${!ok && seen !== "" ? `: ${seen}` : ""}`); };

{
  const seed = 5, make = (n = 2, game = []) => makeRaid({ seed, seats: Array.from({ length: n }, (_, i) => ({ pace: 50, game: game.includes(i) })) });
  const S = (boss, i) => ARRIVE_MS + strikeAt(seed, boss, i);
  const r = make(); const t = ARRIVE_MS + 1000;
  chk(!r.hit(0, { at: 0, points: 5000 }, t) && !r.hit(0, { at: 1, points: 5 }, t) && r.hit(0, { at: 0, points: 12 }, t), "A. a hit past a person's hands is refused, and one on another boss; an honest one is taken");
  chk(r.safe(0, { at: 0, n: 0 }, S(0, 0) - 100) && !r.safe(0, { at: 0, n: 0 }, S(0, 0) - 50), "A. a guard counts once");
  r.to(S(0, 0) + RAID_SETTLE - 10); const before = r.s.seats.map((x) => x.hearts).join(); r.to(S(0, 0) + RAID_SETTLE + 10);
  chk(before === "3,3" && r.s.seats.map((x) => x.hearts).join() === "3,2", "A. a strike waits for a slow connection, then takes a heart from whoever was not safe", `${before}, then ${r.s.seats.map((x) => x.hearts)}`);
  for (let i = 1; i < 3; i++) { r.safe(0, { at: 0, n: i }, S(0, i) - 50); r.to(S(0, i) + RAID_SETTLE + 10); }
  const down = r.s.seats[1].hearts, at = r.s.now + 1500;
  chk(down === 0 && !r.hit(1, { at: 0, points: 5 }, at) && r.rally(0, { who: 1 }, at) && r.s.seats[1].hearts === 1 && r.s.rallies === 1, "A. a seat with no hearts can do nothing until a rally brings it back with one");
  const l = make(); l.to(S(0, HEARTS - 1) + RAID_SETTLE + 10);
  chk(l.s.over === "lost", "A. the raid is lost when all are down");
  const g = make(); g.give(1, true, t); g.to(t + 20000); chk(g.s.seats[1].dealt > 0, "A. a seat given to the game plays on");
  const a = make(4, [1, 2, 3]), b = make(4, [1, 2, 3]);
  for (let x = 0; x < 200000; x += 1700) { a.to(x); if (x % 5100 === 0) a.hit(0, { at: a.s.at, points: 4 }, x); }
  for (let x = 0; x < 200000; x += 100) { b.to(x); if (x % 1700 === 0 && x % 5100 === 0) b.hit(0, { at: b.s.at, points: 4 }, x); }
  chk(JSON.stringify(raidState(a)) === JSON.stringify(raidState(b)), "C. a raid asked seldom and one asked often are the same raid");
}
{
  const two = () => makeTug({ seed: 7, seats: [{ side: 0 }, { side: 1 }] }), say = (h, got, p = 0) => ({ p, h, got, letters: 6, wait: 500, ms: 1200 });
  const r = two();
  chk(r.heave(0, say(0, 2), 2000) && !r.heave(0, say(0, 2), 2100) && !r.heave(0, say(3, 2), 2200) && !r.heave(0, { ...say(1, 2), got: 3 }, 2300), "B. a heave is taken once, for its own beat or the next, and only as 0, 1 or 2");
  r.to(BEAT_MS + SETTLE_MS - 20); const h0 = r.s.heave; r.to(BEAT_MS + SETTLE_MS + 20);
  chk(h0 === 0 && r.s.heave === 1 && !r.heave(1, say(0, 2), BEAT_MS + SETTLE_MS + 30), "B. nobody is waited for past the grace, and a late heave is refused");
  chk(r.s.rope === 0 && r.s.seats[0].heaves === 0, "B. the first heaves only measure");
  for (let h = 1; h < WARM; h++) r.to((h + 1) * BEAT_MS + SETTLE_MS + 1);
  r.heave(0, say(WARM, 2), (WARM + 0.5) * BEAT_MS); r.heave(1, say(WARM, 1), (WARM + 0.5) * BEAT_MS); r.to((WARM + 1) * BEAT_MS + 1);
  chk(r.s.rope === 1 && r.s.heave === WARM + 1, "B. the long word pulls 2 and the short 1, and a heave heard from all settles on its beat", `${r.s.rope}, ${r.s.heave}`);
  let slow = newMeasure(), quick = newMeasure(); for (let i = 0; i < 6; i++) { slow = measure(slow, { letters: 4, wait: 700, ms: 4 * 480 }); quick = measure(quick, { letters: 12, wait: 400, ms: 12 * 130 }); }
  const mean = (m) => { let n = 0; for (let i = 0; i < 200; i++) n += lengths(m, Math.random).long; return n / 200; };
  chk(mean(quick) > 2.5 * mean(slow), "B. the words follow the hands", `${mean(slow)}, ${mean(quick)}`);
  const W = "a go we cat sun hat lamp wind tree bread table river garden winter morning kitchen mountain question adventure beautiful".split(" ");
  const pick = ({ min, max, avoid }) => { const l = W.filter((w) => w.length >= min && w.length <= max && !(avoid && avoid(w))); return l[Math.floor(Math.random() * l.length)] || null; };
  let clash = 0, off = 0; for (let n = 3; n < 60; n++) for (let i = 0; i < 20; i++) { const x = wordsOf(n, pick), y = wordsOf(n + 3, pick, (c) => c === x[0]); if (x[0] === y[0]) clash++; if (Math.abs(x.length - n) > 2) off++; }
  chk(!clash && !off, "B. a pair's first keys differ, and a length asked for is met", `${clash}, ${off}`);
  let open = 0; for (let seed = 1; seed < 200; seed++) { const m = makeTug({ seed, seats: Array.from({ length: 4 }, (_, i) => ({ side: i >> 1, game: true })) }); m.to(1e6); if (!m.s.over) open++; }
  chk(!open, "B. every match ends", open);
  const all = [0, 1].map((k) => { const m = makeTug({ seed: 3, seats: [{ side: 0, game: true }, { side: 1, game: true }] }); for (let x = 0; x < 90000; x += k ? 60 : 4300) m.to(x); m.to(90000); return JSON.stringify(tugState(m)); });
  chk(all[0] === all[1], "C. a match asked seldom and one asked often are the same match");
}

{
  const seed = 5, two = () => ({ seed, seats: [{ pace: 50 }, { pace: 50 }] }), at = (i) => ARRIVE_MS + strikeAt(seed, 0, i);
  const kept = makeRaid(two()); kept.to(ARRIVE_MS + 500);
  const woke = makeRaid({ ...two(), saved: kept.save() }); woke.woke(at(1) + 500); woke.to(at(1) + 500);
  chk(woke.s.strike === 2 && woke.s.seats.every((x) => x.hearts === HEARTS) && woke.s.version > kept.s.version + 900, "I. a raid taken up from an older copy costs nobody a heart, and is told as news", JSON.stringify(woke.s.seats.map((x) => x.hearts)));
  woke.to(at(2) + RAID_SETTLE + 10);
  chk(woke.s.seats.every((x) => x.hearts === HEARTS - 1), "I. the next strike counts again");

  mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"], now: 1e12 });
  const room = (state) => ({ t: "room", game: "raid", size: 2, state, maker: 0, you: { n: 0, token: "t".repeat(20) }, seats: [], round: 1, seed: 1, at: 1, order: [] });
  /* A room that answers `first`, and then nothing at all. */
  const silent = (state, answers = 1) => {
    let made = 0;
    class Sock { constructor() { made++; this.readyState = 1; this.n = made; setTimeout(() => this.onopen(), 1); } send(raw) { if (this.n <= answers && JSON.parse(raw).t === "hello") setTimeout(() => this.onmessage({ data: JSON.stringify(room(state)) }), 1); } close() {} }
    const net = netRoom({ code: "X", url: "x", pace: 40, Sock }), saw = [];
    net.on("status", (s) => saw.push(s));
    let ms = 0; while (net.status !== "lost" && ms < 300_000) { mock.timers.tick(500); ms += 500; }
    net.leave();
    return { saw: saw.join(), ms, made };
  };
  const mid = silent("play"), never = silent("play", 0), lobby = silent("lobby");
  chk(/^open,reconnecting,lost/.test(mid.saw) && mid.ms <= 90_000, "I. a service that stops answering in mid-round is given up, not waited for", JSON.stringify(mid));
  chk(/^lost/.test(never.saw) && never.ms <= 60_000 && never.made === 3, "I. a room that never answers is given up after three tries", JSON.stringify(never));
  chk(lobby.saw.startsWith("open") && lobby.ms >= 300_000 && lobby.made === 1, "I. a quiet lobby is left alone, so that it can sleep", JSON.stringify(lobby));
  mock.timers.reset();
}

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B || !existsSync(new URL("../_site/games/together/index.html", import.meta.url))) console.log("(the page's half needs BASE_URL and a build with accounts and rooms: GT_PLAY_ROOMS=1 while PLAY_ON is \"0\". It is skipped)");
else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  async function play(name, game, size, view, { reduced = false, theme = "light" } = {}) {
    const ctx = await browser.newContext({ viewport: view, colorScheme: theme, reducedMotion: reduced ? "reduce" : "no-preference" });
    const p = await ctx.newPage(), errors = [], faults = new Set(), moving = new Set();
    p.on("pageerror", (e) => errors.push(String(e)));
    /* No account service runs here; the round's typing has nowhere to go. */
    await p.route("**/totals/run", (r) => r.fulfill({ status: 204, body: "" }));
    /* A night is the longest round here, so it is played quicker. */
    await p.addInitScript((rate) => { window.__ttGameRate = rate; }, game === "fire" ? 4 : 2);
    await p.goto(`${B}/games/together/?game=${game}`);
    await p.waitForFunction(() => window.__ttRaid);
    await p.click(`[data-tg-seats="${size}"]`);
    const said = await p.evaluate(() => document.querySelectorAll(".tg-seat").length - 1 === [...document.querySelectorAll(".tg-seat__note")].filter((e) => e.textContent === "Played by the game").length);
    const cut = (root) => p.evaluate((root) => {
      const out = [];
      if (document.documentElement.scrollWidth > innerWidth) out.push("the page scrolls sideways");
      for (const e of document.querySelectorAll(`${root} button, ${root} p, ${root} th, ${root} td, ${root} dd, ${root} h1, ${root} h2, ${root} li span`)) if (e.getClientRects().length && !e.classList.contains("visually-hidden") && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline") out.push(`"${e.textContent.trim().slice(0, 24)}" is cut`);
      const l = document.querySelector("#gx-line").getBoundingClientRect(); if (l.height && l.bottom > innerHeight + 1) out.push("the typed line leaves the screen");
      return out;
    }, root);
    (await cut("#tg-start")).forEach((x) => faults.add(x));
    await p.click("#tg-go");
    const t0 = Date.now(), lairs = new Set(), heard = new Set(), fire = { dim: false, lit: false, logs: 99, waves: 0, sitters: 0, marks: 0, mine: 0, looks: 0, onFace: new Set() }; let s = {}, n = 0;
    while (Date.now() - t0 < (game === "fire" ? 150000 : 100000)) {
      s = await p.evaluate(() => window.__ttRaid.snapshot());
      if (s.state === "end") break;
      if (game === "fire") heard.add(await p.evaluate(() => window.__ttRaid.sounds().last));
      if (game === "tug" && s.room) lairs.add(s.art ? s.art.place : "none");
      if (game === "raid" && s.phase === "fight") lairs.add(s.art && s.art.lair === s.bossId ? "" : `${s.bossId} in ${s.art ? s.art.lair : "no lair"}`);
      let key = null;
      if (game === "fire") {
        if (s.phase === "wave") lairs.add(s.baked > 0 && s.keeper > 0 ? "" : "the wood or its keeper is not drawn");
        /* The word in hand; else the nearest the fire that is this seat's to type. */
        const all = s.creatures || [], held = all.find((c) => c.id === s.target), next = held || all.filter((c) => !c.dim && !c.held).sort((a, b) => a.p - b.p)[0];
        if (s.phase === "wave" && next) key = [...next.text][next.done];
        if (all.some((c) => c.dim)) fire.dim = true; if (all.some((c) => c.seat !== 0 && !c.dim)) fire.lit = true;
        if (s.room) { fire.logs = Math.min(fire.logs, s.room.logs); fire.waves = Math.max(fire.waves, s.room.wave + 1); }
        /* The friends at the fire: a sitter for each seat, its mark under it, and no plate on a sitter. */
        if (s.phase === "wave" && n % 6 === 0) {
          const at = await p.evaluate((sit) => { const st = document.getElementById("gx-stage").getBoundingClientRect(); const hit = [...document.querySelectorAll(".gx-fire__plate")].filter((e) => { const r = e.getBoundingClientRect(); return sit.some((q) => r.left < st.left + q.x + q.w * 0.3 && r.right > st.left + q.x - q.w * 0.3 && r.top < st.top + q.y - q.h * 0.45 && r.bottom > st.top + q.y - q.h * 0.95); }).map((e) => e.textContent); return { hit, marks: document.querySelectorAll(".gx-fire__seat").length, mine: document.querySelectorAll(".gx-fire__seat.is-mine").length }; }, s.sitters || []);
          fire.sitters = Math.max(fire.sitters, (s.sitters || []).length); fire.marks = at.marks; fire.mine = at.mine; fire.looks++; for (const w of at.hit) fire.onFace.add(w);
        }
      }
      if (game === "tug" && s.pair) { const i = s.mine ? s.mine - 1 : 1100 + s.pair[1].length * 260 < s.left ? 1 : 0; key = [...s.pair[i]][s.typed]; }
      if (game === "raid" && s.phase === "fight" && s.word && s.hearts > 0) key = s.rally && !s.wind && (s.rally.typed || !s.typed) ? s.rally.word[s.rally.typed] : s.target === "guard" || (s.wind && [...s.word].length - s.typed > 3) ? [...s.guard][s.guarded] : [...s.word][s.typed];
      if (!key) { await p.waitForTimeout(25); continue; }
      if (n++ % 25 === 0) {
        (await cut("#tg-arena")).forEach((x) => faults.add(x));
        if (reduced) (await p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect.target.closest("#gx-stage, #gx-line")).map((a) => a.effect.target.className.baseVal || a.effect.target.className))).forEach((x) => moving.add(x));
      }
      await p.keyboard.press(key === " " ? "Space" : key);
      await p.waitForTimeout(game === "fire" ? 45 : 80);
    }
    await p.waitForTimeout(300);
    (await cut("#tg-end")).forEach((x) => faults.add(x));
    const end = await p.evaluate(() => ({ title: document.getElementById("tg-end-title").textContent, played: document.querySelectorAll(".tg-played").length, costs: window.__ttRaid.frameCosts().sort((a, b) => a - b), kept: localStorage.getItem("tt:profiles") || "", day: null }));
    end.day = await p.evaluate(async () => Object.values((await import("/assets/js/profiles.js")).getActive().daily || {}).find((d) => d.games) || null);
    const seats = game === "tug" ? size * 2 : size;
    if (game === "fire") {
      chk([...lairs].join() === "", `D. ${name}: the wood is painted and the keeper sits by the fire (games/fire-stage.js)`, [...lairs].join("; "));
      chk(fire.dim && fire.lit && fire.waves === 5, `D. ${name}: another side's creatures are dim among the trees and plain in the light, through five waves`, JSON.stringify(fire));
      chk(heard.has("scatter") || heard.has("spark"), `D. ${name}: the fire's own sounds play here as they do in the game alone`, [...heard].join(" "));
      chk(fire.sitters === size && fire.marks === size && fire.mine === 1 && fire.looks > 20 && !fire.onFace.size, `D. ${name}: each seat's own character sits by the fire with the seat's mark under it, the person's own the plainest, and no word stands on a face`, `${fire.sitters} sitters, ${fire.marks} marks, ${fire.mine} own, looked at ${fire.looks} times; on a face: ${[...fire.onFace].slice(0, 5).join(", ") || "none"}`);
      const card = await p.evaluate(() => ({ head: [...document.querySelectorAll("#tg-end-card thead th")].map((e) => e.textContent).join(), mine: Number((document.querySelector("#tg-end-card tbody td") || {}).textContent), big: document.getElementById("tg-end-big").textContent }));
      chk(card.head === "Seat,Scattered,For others,Logs lost" && card.mine > 20 && /logs? left|Wave \d of 5/.test(card.big), `D. ${name}: the end card says what each seat scattered, how many for others, and the logs its side cost`, JSON.stringify(card));
    } else if (game === "raid") chk([...lairs].join() === "", `D. ${name}: each boss is in its own painted lair (games/bout/)`, [...lairs].join("; "));
    else chk(/^(ford|bridge|snow)$/.test([...lairs].join()), `D. ${name}: it is pulled in one painted place (games/bout/pull.js)`, [...lairs].join() || "none");
    chk(s.state === "end" && /won|down|side wins|till dawn|fire is out/.test(end.title) && end.kept.includes(`"${game === "fire" ? "fire-together" : game}":{`) && !errors.length, `D. ${name}: played to its end and kept, with no page error`, `${s.state}, ${end.title}, ${errors[0] || ""}`);
    chk(end.day && end.day.games === 1 && end.day.gameMs > 1000 && end.day.gameChars > 10 && end.day.sessions === 0, `D. ${name}: the round counts toward the day, and as no typing test`, JSON.stringify(end.day));
    if (name === "tug, computer") {
      await p.goto(`${B}/stats/`); await p.waitForSelector("#game-stats-names", { state: "attached" });
      const list = await p.evaluate(async () => { const V = await import("/assets/js/stats/games-view.js"); const host = document.createElement("div"); V.renderGames(host, (await import("/assets/js/profiles.js")).getActive(), { games: JSON.parse(document.getElementById("game-stats-names").textContent), speedText: String, unit: "wpm", dateText: () => "today" }); return host.innerText || host.textContent; });
      chk(/Play together/.test(list) && /Tug of War/.test(list) && !/Retired|Best score/.test(list), "D. Stats lists it under Play together, with no score", list);
    }
    chk(!faults.size && said && end.played === seats - 1, `E. ${name}: no text is cut, and every seat the game plays says so`, [...faults].slice(0, 5).join("; ") + ` ${end.played} of ${seats - 1}`);
    if (reduced) chk(!moving.size, `F. ${name}: with reduced motion nothing moves`, [...moving].join(", "));
    const p95 = end.costs[Math.floor(end.costs.length * 0.95)];
    chk(p95 < 4, `G. ${name}: a frame's own work is under 4 ms at the 95th percentile`, p95);
    await ctx.close();
  }
  async function heard() {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }), p = await ctx.newPage();
    await p.route("**/totals/run", (r) => r.fulfill({ status: 204, body: "" }));
    await p.addInitScript(() => { window.__ttGameRate = 3; window.__said = []; document.addEventListener("DOMContentLoaded", () => { const l = document.getElementById("tg-live"); new MutationObserver(() => { if (l.textContent) window.__said.push(l.textContent); }).observe(l, { childList: true, characterData: true, subtree: true }); }); });
    await p.goto(`${B}/games/together/`);
    await p.waitForFunction(() => window.__ttRaid);
    await p.waitForSelector("#tg-go:not([hidden])");
    const start = await p.locator("#tg").ariaSnapshot(), unnamed = (t) => t.split("\n").filter((l) => /^\s*- (button|link|slider|textbox|dialog)(:| \[|$)/.test(l));
    chk((await p.locator("h1").count()) === 1 && /heading "Play together" \[level=1\]/.test(start) && !unnamed(start).length && /button "Boss raid" \[expanded=false\]|button "Boss raid"(?! \[pressed)/.test(start) && /list "Seats"/.test(start) && /slider "Pace"/.test(start) && (await p.getAttribute("#tg-pace-in", "aria-valuetext")) === "40 wpm", "H. the start: one heading, every control named, the pace says its value", start.slice(0, 900));
    await p.click("#tg-go");
    await p.waitForFunction(() => window.__ttRaid.snapshot().phase === "fight");
    const inField = await p.evaluate(() => document.activeElement.id), round = await p.locator("#tg-arena").ariaSnapshot();
    chk(inField === "tg-input" && /textbox "Type here"/.test(round) && !unnamed(round).length && (await p.getAttribute("#gx-stage", "aria-hidden")) === "true", "H. a round: focus is in the field, every control is named, the drawing is hidden", round.slice(0, 600));
    await p.waitForFunction(() => /strikes/.test(window.__said.join(" ")), null, { timeout: 20000 }).catch(() => {});
    await p.keyboard.press("Escape");
    const asked = await p.evaluate(() => [document.activeElement.id, document.getElementById("tg-ask").getAttribute("role"), document.getElementById("tg-ask").getAttribute("aria-labelledby")]);
    chk(asked.join() === "tg-stay,dialog,tg-ask-title", "H. Escape asks, in a named dialog, with focus on Stay", asked);
    await p.keyboard.press("Enter");
    const back = await p.evaluate(() => document.activeElement.id);
    /* A seat the game plays may carry the raid for minutes: let them fly. */
    await p.evaluate(() => { window.__ttGameRate = 20; });
    await p.waitForFunction(() => window.__ttRaid.state === "end", null, { timeout: 90000 });
    const said = (await p.evaluate(() => window.__said)).join(" "), end = await p.locator("#tg-end").ariaSnapshot();
    chk(back === "tg-input" && /Boss raid\. Type words to hit the boss\./.test(said) && /The Typo/.test(said) && /winds up|Guard/i.test(said) && /strikes\. 2 hearts left/.test(said), "H. a round says its start, its boss, a wind-up and a strike", said.slice(0, 700));
    chk((await p.evaluate(() => document.activeElement.id)) === "tg-again" && /heading "[^"]+" \[level=2\]/.test(end) && /table "The party"/.test(end) && /columnheader "Damage"/.test(end) && /rowheader "You /.test(end) && !unnamed(end).length, "H. the end: focus on Play again, the result a heading, the table named", end.slice(0, 700));
    /* The one frame (together/end-card.js): each seat's mark, its pace where the game has one, who typed it, and that no board holds the round. */
    const frame = await p.evaluate(() => { const rows = [...document.querySelectorAll("#tg-end-card tbody th[scope=row]")]; return { rows: rows.length, marks: rows.filter((r) => r.querySelector(".tg-mark")).length, paces: rows.filter((r) => /^\d+ wpm$/.test((r.querySelector(".tg-end__pace") || {}).textContent || "")).length, game: rows.filter((r) => (r.querySelector(".tg-played") || {}).textContent === "Played by the game").length, mine: !!rows[0] && !rows[0].querySelector(".tg-played"), board: (document.querySelector(".tg-end__board") || {}).textContent || "" }; });
    chk(frame.rows === 2 && frame.marks === 2 && frame.paces === 2 && frame.game === 1 && frame.mine && frame.board === "A round played here is on no board.", "H. the end card's frame: each seat's mark and pace, the game's seat named as the game's, your own claiming nothing, and no board", JSON.stringify(frame));
    await ctx.close();
  }
  const phone = { width: 390, height: 500 }, desk = { width: 1440, height: 900 };
  await Promise.all([
    play("raid, phone", "raid", 4, phone, { reduced: true, theme: "dark" }), play("raid, computer", "raid", 2, desk),
    play("tug, phone", "tug", 4, { width: 360, height: 500 }, { theme: "dark", reduced: true }), play("tug, computer", "tug", 1, desk), heard(),
  ]);
  /* A night of the fire, after the rest and one at a time: a wood for four holds four woods' creatures, and its frame time is measured alone. */
  await play("fire, phone", "fire", 2, phone, { reduced: true, theme: "dark" });
  await play("fire, computer", "fire", 4, desk);
  await browser.close();
}
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
