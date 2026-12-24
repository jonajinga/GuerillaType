#!/usr/bin/env node
/* The games' sounds (assets/js/games/sounds.js; plans/games.md, section 8).

     A. Every sound, the shared fifteen and each game's own, renders in
        an OfflineAudioContext with a peak under 0.9 and over 0.05, and is
        silent once its stated length has passed. A sound is under 400 ms
        unless it is marked long.
     B. A hit rises with the combo, and stops rising at twelve.
     C. In a game: nothing plays before the first key, the countdown
        included; then keys play, a wrong key ticks, and pause and the
        round's end are heard. Never more than twelve voices at once.
     D. The switch is on every start screen and in the pause menu, 44 px
        or more, and is the Settings switch. Off, at a volume of 0, or
        with Mute all sounds on, nothing plays and no context is made.

     E. Held back (GAME_SOUNDS false, games/sounds-on.js), C and D wait and
        this holds instead: nothing plays, whatever the profile holds; no
        switch in the games or Settings; not a word in the guide.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-game-sounds.mjs */
import { GAME_SOUNDS } from "../src/assets/js/games/sounds-on.js";
import { chromium } from "./lib/gate-browser.mjs";
import GAMES from "../src/_data/games.js";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const FILES = { catch: "catch", race: "race", boss: "boss", storm: "storm", stars: "stars", golf: "golf", skyline: "skyline", ciphers: "ciphers", fireworks: "fireworks", fire: "fire", starbystar: "constellations" };
const browser = await chromium.launch();

async function open(url, prefs = {}, view = { width: 1280, height: 800 }) {
  const ctx = await browser.newContext({ viewport: view, serviceWorkers: "block" });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await p.addInitScript((prefs) => {
    /* Every context the page makes, counted. */
    window.__contexts = 0;
    const C = window.AudioContext;
    window.AudioContext = class extends C { constructor(...a) { super(...a); window.__contexts++; } };
    if (localStorage.getItem("tt:profiles")) return;
    localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: prefs, settings: {}, sessions: [], gameStats: { rounds: 0, totalCaught: 0, byMode: {} }, achievements: [] }]));
    localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
  }, prefs);
  await p.goto(B + url, { waitUntil: "load" });
  if (url.startsWith("/practice/")) await p.waitForFunction(() => !!window.__ttGame);
  return { ctx, p, errors };
}
const stateIs = (p, s, timeout = 15000) => p.waitForFunction((s) => window.__ttGame.state === s, s, { timeout });
const heard = (p) => p.evaluate(() => ({ ...window.__ttGame.sounds(), contexts: window.__contexts }));
const prefsOf = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences);

console.log("\nA. every sound");
{
  const { ctx, p } = await open(GAMES[0].url);
  const rows = await p.evaluate(async (files) => {
    const S = await import("/assets/js/games/sounds.js");
    const sets = { shared: S.SHARED };
    for (const [id, f] of Object.entries(files)) sets[id] = (await import(`/assets/js/games/${f}.js`)).default.sounds || {};
    const out = [];
    const one = async (spec, how) => {
      const rate = 44100;
      const c = new OfflineAudioContext(1, Math.ceil(rate * (spec.ms / 1000 + 0.3)), rate);
      S.render(c, c.destination, spec, { at: 0, ...how });
      const d = (await c.startRendering()).getChannelData(0);
      let peak = 0, late = 0, cross = 0;
      const end = Math.ceil((rate * spec.ms) / 1000);
      for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; if (i > end && a > late) late = a; if (i && d[i - 1] < 0 && d[i] >= 0) cross++; }
      return { peak, late, cross };
    };
    for (const [set, table] of Object.entries(sets)) for (const [id, spec] of Object.entries(table)) {
      const r = await one(spec, {});
      out.push({ id: `${set} ${id}`, ms: spec.ms, long: !!spec.long, ...r });
    }
    const pitch = [];
    for (const combo of [0, 6, 12, 30]) pitch.push((await one({ ms: 400, make: (v) => v.tone({ from: 440, ms: 390 }) }, { combo })).cross);
    return { out, pitch, shared: Object.keys(S.SHARED).length, longest: S.LONGEST_MS };
  }, FILES);
  chk(rows.shared === 15, "the shared set is fifteen sounds", rows.shared);
  const loud = rows.out.filter((r) => !(r.peak < 0.9 && r.peak > 0.05));
  chk(!loud.length, `all ${rows.out.length} peak under 0.9 and over 0.05`, loud.map((r) => `${r.id} ${r.peak.toFixed(3)}`).join(", "));
  const late = rows.out.filter((r) => r.late > 0.002);
  chk(!late.length, "each is silent once its length has passed", late.map((r) => `${r.id} ${r.late.toFixed(4)}`).join(", "));
  const long = rows.out.filter((r) => !r.long && r.ms > rows.longest);
  chk(!long.length, "none lasts over 400 ms but those marked long", long.map((r) => `${r.id} ${r.ms}`).join(", "));
  console.log("\nB. the combo");
  const [a, b, c, d] = rows.pitch;
  chk(a < b && b < c && c === d && Math.abs(c / a - 2) < 0.03, "a sound rises with the combo, to an octave at twelve and no further", rows.pitch.join(", "));
  await ctx.close();
}

if (GAME_SOUNDS) {
console.log("\nC. in a round");
{
  const { ctx, p, errors } = await open("/practice/boss/");
  await p.click("#game-start");
  await stateIs(p, "play");
  const h0 = await heard(p);
  chk(h0.on && h0.played === 0 && h0.contexts === 0, "on, and silent through the countdown until a key is typed", JSON.stringify(h0));
  /* The first boss walks in before it can be hit. */
  await p.waitForFunction(() => window.__ttGame.snapshot().phase === "fight");
  await p.keyboard.press("#");
  const h1 = await heard(p);
  /* Boss Battle's own sound (games/bout/sound.js) is made just after the
     first key, and counts what it plays. */
  const bout = () => p.evaluate(() => window.__ttGame.snapshot().art.played);
  await p.waitForTimeout(150);
  chk(h1.played === 1 && h1.last === "wrong", "a wrong key makes the soft tick", JSON.stringify(h1));
  const word = await p.evaluate(() => window.__ttGame.snapshot().word);
  await p.keyboard.type(word);
  await p.waitForTimeout(300);
  const b2 = await bout();
  chk(b2 > word.length, "each letter of a word, and the word finished, are heard", `${b2} for ${word}`);
  await p.keyboard.press("Escape");
  await stateIs(p, "pause");
  chk((await heard(p)).last === "pause", "so is a pause");
  const pb = await p.evaluate(() => { const b = document.getElementById("gx-pause-sound"), r = b.getBoundingClientRect(); return { h: r.height, w: r.width, on: b.getAttribute("aria-pressed") }; });
  chk(pb.h >= 44 && pb.w >= 44 && pb.on === "true", "the pause menu has the switch, on", JSON.stringify(pb));
  await p.click("#gx-pause-sound");
  const n = (await heard(p)).played, bn = await bout();
  await p.click("#gx-resume");
  await stateIs(p, "play");
  await p.keyboard.press("#");
  await p.keyboard.press(await p.evaluate(() => { const s = window.__ttGame.snapshot(); return [...s.word][s.typed] || "#"; }));
  await p.waitForTimeout(100);
  chk((await bout()) === bn && (await heard(p)).played === n && (await prefsOf(p)).gameSounds === false, "turned off there, the round goes on in silence, and the profile keeps it");
  await p.evaluate(() => { window.__ttGameRate = 12; });
  await stateIs(p, "end", 30000);
  chk((await heard(p)).played === n, "to its end");
  await ctx.close();
  const { ctx: c2, p: p2 } = await open("/practice/boss/");
  await p2.click("#game-start");
  await stateIs(p2, "play");
  await p2.keyboard.press("#");
  await p2.evaluate(() => { window.__ttGameRate = 12; });
  await stateIs(p2, "end", 30000);
  chk((await heard(p2)).last === "lose", "a lost round closes with its own sound", (await heard(p2)).last);
  const voices = await p2.evaluate(async () => {
    const S = await import("/assets/js/games/sounds.js");
    const pl = S.gamePlayer({}, {});
    pl.key();
    let n = 0;
    for (let i = 0; i < 40; i++) if (pl.play("win")) n++;
    return { n, dropped: pl.stats.dropped, most: S.MAX_VOICES };
  });
  chk(voices.n === 12 && voices.most === 12 && voices.dropped === 28, "never more than twelve at once", JSON.stringify(voices));
  chk(errors.length === 0, "no page errors", errors.join(" | "));
  await c2.close();
}

console.log("\nD. the switch and the mute");
for (const g of GAMES) {
  const { ctx, p } = await open(g.url, {}, { width: 390, height: 844 });
  const s = await p.evaluate(() => { const b = document.getElementById("gx-sound"), r = b.getBoundingClientRect(); return { w: r.width, h: r.height, on: b.getAttribute("aria-pressed"), name: b.getAttribute("aria-label"), right: r.right }; });
  await p.click("#gx-sound");
  const off = await p.evaluate(() => document.getElementById("gx-sound").getAttribute("aria-pressed"));
  chk(s.w >= 44 && s.h >= 44 && s.right <= 390 && s.on === "true" && s.name === "Game sounds" && off === "false" && (await prefsOf(p)).gameSounds === false, `${g.title}: the start screen has the switch, on, and a press turns it off and keeps it`, JSON.stringify({ ...s, off }));
  await ctx.close();
}
for (const [name, prefs] of [["Game sounds off", { gameSounds: false }], ["Game volume at 0", { gameSoundVolume: 0 }], ["Mute all sounds on", { soundMuted: true, soundTheme: "click" }]]) {
  const { ctx, p } = await open("/practice/boss/", prefs);
  await p.click("#game-start");
  await stateIs(p, "play");
  await p.keyboard.press("#");
  await p.keyboard.type(await p.evaluate(() => window.__ttGame.snapshot().word));
  const h = await heard(p);
  chk(!h.on && h.played === 0 && h.contexts === 0, `${name}: nothing plays`, JSON.stringify(h));
  await ctx.close();
}
{
  const { ctx, p } = await open("/practice/boss/", { soundMuted: true });
  await p.click("#gx-sound");
  const pr = await prefsOf(p);
  chk(pr.gameSounds === true && pr.soundMuted === false && (await p.evaluate(() => document.getElementById("gx-sound").getAttribute("aria-pressed"))) === "true", "turning game sounds on while all sounds are muted ends the mute", JSON.stringify(pr));
  await p.goto(B + "/settings/sound/", { waitUntil: "load" });
  await p.waitForFunction(() => document.getElementById("pref-gameSoundVolume").value === "30");
  const set = await p.evaluate(() => ({ on: document.getElementById("pref-gameSounds").checked, vol: document.getElementById("pref-gameSoundVolume").value }));
  chk(set.on && set.vol === "30", "Settings, Sound shows the same switch, and a volume that starts at 30%", JSON.stringify(set));
  await ctx.close();
}
} else {
  console.log("\nE. held back");
  for (const g of GAMES) {
    const { ctx, p, errors } = await open(g.url, { gameSounds: true, gameSoundVolume: 1 });
    await p.click("#game-start");
    await stateIs(p, "play");
    await p.keyboard.type("a#e#");
    await p.keyboard.press("Escape");
    await stateIs(p, "pause");
    const h = await heard(p);
    const seen = await p.evaluate(() => document.querySelectorAll("[data-gx-sound]").length);
    chk(!h.on && h.played === 0 && h.contexts === 0 && seen === 0 && !errors.length, `${g.title}: silent, with no switch`, JSON.stringify({ ...h, seen, errors }));
    await ctx.close();
  }
  for (const url of ["/settings/sound/", "/guide/sound-settings/", "/guide/key-sounds/", "/guide/games/"]) {
    const t = await (await fetch(B + url)).text();
    chk(t.length > 2000 && !/game sounds|game volume|gameSound/i.test(t.replace(/<script[\s\S]*?<\/script>/g, "")), `${url} does not name them`);
  }
  const { ctx, p } = await open("/practice/boss/");
  chk(await p.evaluate(async () => { const m = await import("/assets/js/util/sound-switch.js"); return m.soundIsOn({}) === false && m.soundIsOn({ gameSounds: true }) === false && m.soundIsOn({ soundTheme: "click" }) === true; }), "the menu's Sound switch does not count them");
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
