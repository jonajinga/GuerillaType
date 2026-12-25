#!/usr/bin/env node
/* The games' music where it needs a build with accounts (plans/games-score.md):
   in the games played together (pages/play-together-page.js), in rounds beside
   seats the game plays, and in a child's place. What a theme sounds like is
   game-music's to hold.

     A. Nothing is started before the first key, nor by a key of the countdown.
        The first key makes no part of the music, and the music waits for its
        letter to be painted. A round left is silent.
     B. Each game is played to its win and its loss, with the silence and the
        right end, no other end over it, and nothing after.
     C. It gives way to a background sound and to a hidden page, and comes back.
        With Mute all sounds, or the music off, there is none and none is loaded.
        The one switch turns sounds and music off, and on again only what it
        turned off.

     D. Tug of War's own beat and the music's fall together.
     E. In a child's place the games have their music. Turned off there it stays
        off for that child, and another child's place and the adult's are as they
        were.

   Needs a build with accounts and rooms.
   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-together-music.mjs [--game=raid|tug|child] */
import { chromium } from "./lib/gate-browser.mjs";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
const wanted = (process.argv.find((a) => a.startsWith("--game=")) || "").slice(7);
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
const GAMES = ["raid", "tug"].filter((g) => !wanted || g === wanted), NAME = { raid: "Boss raid", tug: "Tug of War" };
const browser = await chromium.launch();

const ears = () => {
  window.__voices = 0; const join = AudioNode.prototype.connect, heard = [], live = (n) => !(n.context instanceof OfflineAudioContext);
  for (const K of [OscillatorNode, AudioBufferSourceNode]) { const own = K.prototype.start; K.prototype.start = function (...a) { if (live(this)) window.__voices++; return own.apply(this, a); }; }
  AudioNode.prototype.connect = function (to, ...a) { if (live(this) && to === this.context.destination && !(this instanceof AnalyserNode)) { const an = this.context.createAnalyser(); an.fftSize = 8192; join.call(this, an); heard.push(an); } return join.call(this, to, ...a); };
  window.__hear = () => heard.reduce((m, an) => { const d = new Float32Array(8192); an.getFloatTimeDomainData(d); return d.reduce((q, v) => Math.max(q, Math.abs(v)), m); }, 0);
};
async function open(game, prefs = {}, rate = 1) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 500 }, serviceWorkers: "block" }), p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await p.route("**/totals/run", (r) => r.fulfill({ status: 204, body: "" }));
  await p.addInitScript(ears);
  await p.addInitScript(([prefs, rate]) => { window.__ttGameRate = rate; if (localStorage.getItem("tt:profiles")) return; localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: { bestFireworks: false, ...prefs }, settings: {}, sessions: [], gameStats: { rounds: 0, totalCaught: 0, byMode: {} }, achievements: [] }])); localStorage.setItem("tt:active-profile", JSON.stringify("p_gate")); }, [prefs, rate]);
  await p.goto(`${B}/games/together/?game=${game}`); await p.waitForFunction(() => window.__ttRaid); await p.waitForSelector("#tg-go:not([hidden])");
  return { ctx, p, errors };
}
const snap = (p) => p.evaluate(() => window.__ttRaid.snapshot());
const music = (p) => p.evaluate(() => { const m = window.__ttRaid.music(); return { ...m, heard: (m.log || []).map(([, k, on]) => (on ? "" : "-") + k) }; });
const playing = (p, want = true, timeout = 15000) => p.waitForFunction((w) => !!window.__ttRaid.music().playing === w, want, { timeout }).then(() => true, () => false);
const hears = async (p, ms = 500) => { let h = 0; for (let t = 0; t < ms; t += 80) { h = Math.max(h, await p.evaluate(() => window.__hear())); await p.waitForTimeout(80); } return h; };
/* Under way: past the countdown, with a word to type. */
const ready = (p) => p.waitForFunction(() => { const s = window.__ttRaid.snapshot(); return s.state === "play" && (s.game === "raid" ? s.phase === "fight" && s.word : s.pair); }, null, { timeout: 40000 });
const begin = async (p) => { await p.click("#tg-go"); await ready(p); };
/* The key a good typist presses next. */
const next = (s) => {
  if (s.game === "tug") { if (!s.pair) return null; const i = s.mine ? s.mine - 1 : 150 + s.pair[1].length * (s.measure.key || 200) * 1.05 < s.left ? 1 : 0; return [...s.pair[i]][s.typed]; }
  if (s.phase !== "fight" || !s.word || !(s.hearts > 0)) return null;
  if (s.rally && !s.wind && (s.rally.typed || !s.typed)) return s.rally.word[s.rally.typed];
  return s.target === "guard" || (s.wind && [...s.word].length - s.typed > 3) ? [...s.guard][s.guarded] : [...s.word][s.typed];
};
async function type(p, { gap = 60, keys = Infinity, limit = 60000 } = {}) {
  for (let n = 0, end = Date.now() + limit; n < keys && Date.now() < end;) {
    const s = await snap(p); if (s.state === "end") return; const k = next(s);
    if (k) { n++; await p.keyboard.press(k === " " ? "Space" : k); } await p.waitForTimeout(k ? gap : 15);
  }
}

for (const game of GAMES) {
  console.log(`\n${NAME[game]}`);
  const jobs = [
    async () => {
      const { ctx, p, errors } = await open(game); await p.click("#tg-go"); await p.waitForFunction(() => window.__ttRaid.state === "play");
      await p.evaluate(() => { window.__ready = window.__voices; }); for (const k of "xq") { await p.keyboard.press(k); await p.waitForTimeout(200); }
      const early = await music(p); chk(!early.playing && !early.heard.length, "A. a key of the countdown begins no music");
      await ready(p); await p.waitForTimeout(600);
      await p.evaluate(() => {
        const made = {}; let typed = 0; const own = window.requestAnimationFrame.bind(window);
        for (const n of ["createOscillator", "createBufferSource", "createGain", "createBuffer"]) { const o = BaseAudioContext.prototype[n]; BaseAudioContext.prototype[n] = function (...a) { made[n] = (made[n] || 0) + 1; return o.apply(this, a); }; }
        window.requestAnimationFrame = (f) => (typed && performance.now() < typed + 400 ? setTimeout(() => own(f), 400) : own(f));
        addEventListener("keydown", () => { typed = performance.now(); for (const k in made) delete made[k]; window.__waits = null; }, { once: true, capture: true });
        addEventListener("keydown", () => { window.__made = { ...made }; setTimeout(() => { window.__waits = !window.__ttRaid.music().playing; }, 250); }, { once: true });
      });
      await type(p, { keys: 1 }); await p.waitForFunction(() => window.__waits != null); const { waits, made } = await p.evaluate(() => ({ waits: window.__waits, made: window.__made }));
      chk(waits && await playing(p) && !Object.keys(made).length, "A. the first key makes no sound part, and the music begins once its letter is painted", JSON.stringify(made));
      await p.keyboard.press("Escape"); await p.click("#tg-quit"); await p.waitForTimeout(1500); const h = await hears(p); chk(h < 0.0005 && !(await music(p)).playing, "A. a round left is silent", h.toFixed(5));
      chk(!errors.length, "A. no page errors", errors.join(" | ")); await ctx.close();
    },
    async () => {
      const { ctx, p } = await open(game); await begin(p); await type(p, { keys: 6, gap: 90 }); const was = await playing(p);
      await p.evaluate(async () => { const m = await import(performance.getEntriesByType("resource").map((r) => r.name).find((n) => /engine\/audio-context\.js/.test(n))); window.__give = m.setBackgroundOn; window.__give(true); });
      const gone = await playing(p, false, 3000); await p.evaluate(() => window.__give(false)); const back = await playing(p, true, 8000);
      chk(was && gone && back, "C. it gives way to a background sound, and comes back", [was, gone, back].join());
      const hide = (on) => p.evaluate((on) => { Object.defineProperty(document, "hidden", { configurable: true, get: () => on }); document.dispatchEvent(new Event("visibilitychange")); }, on);
      await hide(true); const hid = await playing(p, false, 3000); await hide(false); chk(hid && await playing(p, true, 8000), "C. it is silent while the page is hidden, and comes back"); await ctx.close();
    },
    ...[["Mute all sounds on", { soundMuted: true }], ["Game music off", { gameMusic: false }]].map(([name, prefs]) => async () => {
      const { ctx, p } = await open(game, prefs); await begin(p); await type(p, { keys: 6, gap: 90 }); await p.waitForTimeout(900); const m = await music(p), got = await p.evaluate(() => performance.getEntriesByType("resource").some((r) => /score\/(player|worker)\.js/.test(r.name)));
      chk(!m.on && !m.playing && !got, `C. ${name}: no music, and none is loaded`); await ctx.close();
    }),
    async () => {
      const { ctx, p } = await open(game, { gameSounds: false }), prefs = () => p.evaluate(() => { const q = JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences; return [q.gameSounds, q.gameMusic]; }), shown = () => p.getAttribute("#tg-sound", "aria-pressed");
      const a = await shown(); await p.click("#tg-sound"); const b = await prefs(), c = await shown(); await p.click("#tg-sound"); const d = await prefs();
      chk(a === "true" && b.join() === "false,false" && c === "false" && d.join() === "false,true" && (await shown()) === "true", "C. the switch turns both off, and on again only what it turned off", JSON.stringify([a, b, c, d])); await ctx.close();
    },
  ];
  const played = (want, prefs, rate, how) => async () => {
    const { ctx, p, errors } = await open(game, prefs, rate); await begin(p);
    const over = async () => { await type(p, how); await p.waitForFunction(() => window.__ttRaid.state === "end", null, { timeout: 90000 }).catch(() => {}); };
    await over();
    /* The seats the game plays may win a match that was well typed. */
    for (let n = 0; n < 4 && want === "win" && /Their side/.test(await p.textContent("#tg-end-title")); n++) { await p.waitForTimeout(900); await p.click("#tg-again"); await ready(p); await over(); }
    const m = await music(p), end = m.heard.slice(-2).join(), last = await p.evaluate(() => window.__ttRaid.sounds().last);
    /* A raid lost before the next boss's music is made has the game's own end. */
    const early = game === "raid" && want === "loss" && m.heard.at(-1) === "hush" && last === "lose";
    chk(early || (end === `hush,${want}` && !["win", "lose"].includes(last)), `B. ${want === "win" ? "won" : "lost"}, with the silence and the end, and no other end`, `${m.heard.slice(-10).join(" ")}; ${last}`);
    const sung = await hears(p, 1200); await p.waitForTimeout(6500); const after = await hears(p, 600);
    chk((game === "tug" || early || sung > 0.003) && after < 0.0005, "B. and then nothing sounds", `${sung.toFixed(3)}, ${after.toFixed(5)}`); chk(!errors.length, "B. no page errors", errors.join(" | ")); await ctx.close();
  };
  if (game === "raid") jobs.push(played("win", { gamePace: { raid: 15 } }, 3, { gap: 0, limit: 200000 }), played("loss", { gamePace: { raid: 130 } }, 4, { gap: 1500, limit: 120000 }));
  else jobs.push(played("win", {}, 2, { gap: 0, limit: 200000 }), played("loss", {}, 2, { gap: 900, limit: 200000 }));
  if (game === "tug") jobs.push(async () => {
    /* The round's own beat falls on the first of every eight, to 40 ms, in the
       first pull, after a silence, and in the next pull. */
    const { ctx, p } = await open(game); await begin(p); await type(p, { keys: 3, gap: 90 }); await playing(p);
    const off = () => p.evaluate(() => { const s = window.__ttRaid.snapshot(), m = window.__ttRaid.music(); if (m.at === null) return null; const beat = 3800 / 8, to = (8 - (((m.at % 8) + 8) % 8)) * beat, d = (((to - s.left) % 3800) + 3800) % 3800; return Math.min(d, 3800 - d); });
    const a = await off(); await p.evaluate(async () => { const m = await import(performance.getEntriesByType("resource").map((r) => r.name).find((n) => /engine\/audio-context\.js/.test(n))); m.setBackgroundOn(true); await new Promise((r) => setTimeout(r, 1300)); m.setBackgroundOn(false); });
    await playing(p); const b = await off(); await type(p, { gap: 40, limit: 1 });
    for (const end = Date.now() + 150000; Date.now() < end && (await snap(p)).pull < 1 && (await snap(p)).state === "play";) await type(p, { keys: 5, gap: 20 });
    await playing(p, true, 20000); await p.waitForTimeout(400); const c = await off(), one = (await snap(p)).pull === 1;
    chk(one && [a, b, c].every((v) => v !== null && v < 40), "D. each heave falls on the first beat of a chord, after a silence and in the next pull too", JSON.stringify([a, b, c]));
    await ctx.close();
  });
  let at = 0; await Promise.all([0, 1, 2].map(async () => { while (at < jobs.length) { const j = jobs[at++]; try { await j(); } catch (e) { chk(false, "a round could not be played", String(e).split("\n")[0]); } } }));
}
if (!wanted || wanted === "child") {
  console.log("\nA child's place");
  const mods = `const v = (document.querySelector('script[src*="main.js"]')?.src.match(/\\?v=.*$/) || [""])[0], m = (f) => import("/assets/js/" + f + v);`, run = (p, body) => p.evaluate(`(async () => { ${mods} ${body} })()`);
  const URLS = ["/practice/race/", "/practice/keep-the-fire/", "/practice/boss/"], ctx = await browser.newContext({ viewport: { width: 1280, height: 850 }, serviceWorkers: "block" }), p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  const key = () => {
    const s = window.__ttGame.snapshot(); if (s.state !== "play") return null; if (s.game === "race") return s.next;
    if (s.game === "boss") return s.phase !== "fight" || !s.word ? null : s.guard && s.target === "guard" ? [...s.guard][s.guarded] : [...s.word][s.typed];
    if (s.phase === "rest") return (s.card || s.cards[0])[s.cardAt]; if (s.phase !== "wave") return null;
    const c = s.creatures.find((x) => x.id === s.target) || s.creatures.slice().sort((a, b) => a.p - b.p)[0]; return !c ? null : c.gnats ? c.gnats[0] : [...c.text][c.done];
  };
  /* A round begun, and what its start screen, its place, and its music are. */
  const look = async (url) => {
    await p.goto(B + url, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame);
    const at = await p.evaluate(() => ({ child: document.documentElement.hasAttribute("data-child"), shown: document.getElementById("gx-sound").checkVisibility() && document.getElementById("gx-sound").getAttribute("aria-pressed") }));
    await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 30000 });
    for (let n = 0, end = Date.now() + 25000; n < 8 && Date.now() < end;) { const k = await p.evaluate(key); if (k) { n++; await p.keyboard.press(k === " " ? "Space" : k); } await p.waitForTimeout(k ? 90 : 20); }
    const want = at.shown === "true", got = await p.waitForFunction((w) => !!window.__ttGame.music().playing === w, want, { timeout: 10000 }).then(() => true, () => false);
    if (!want) await p.waitForTimeout(900);
    return { ...at, plays: await p.evaluate(() => !!window.__ttGame.music().playing), got, name: await run(p, `return (await m("profiles.js")).getActive().name;`) };
  };
  const all = async (urls, name, child, on, what) => { const rows = []; for (const u of urls) rows.push(await look(u)); chk(rows.every((r) => r.name === name && r.child === child && r.shown === String(on) && r.plays === on), `E. ${what}`, JSON.stringify(rows)); };
  await p.goto(`${B}/privacy/`, { waitUntil: "load" });
  await run(p, `(await m("profiles.js")).updateActive((x) => { x.name = "The adult"; return x; }); const k = await m("child-room.js"); await k.addChild({ name: "Mia" }); await k.choose(await k.addChild({ name: "Leo" })); await (await m("room-move.js")).moveTo("child");`);
  await all(URLS, "Leo", true, true, "in a child's place each game has its music");
  await p.goto(B + URLS[0], { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame); await p.click("#gx-sound");
  await all(URLS, "Leo", true, false, "turned off there on one start screen, it stays off in each");
  await run(p, `const P = await m("profiles.js"); P.setActiveId(P.getProfiles().find((x) => x.name === "Mia").id);`);
  await all(URLS.slice(0, 1), "Mia", true, true, "another child still has it");
  await p.goto(`${B}/who/`, { waitUntil: "load" }); await run(p, `await (await m("room-move.js")).moveTo("own");`);
  await all(URLS, "The adult", false, true, "and so has the adult");
  chk(!errors.length, "E. no page errors", errors.join(" | ")); await ctx.close();
}
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
