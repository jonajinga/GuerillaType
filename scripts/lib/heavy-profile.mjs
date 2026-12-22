/* A heavy profile, as a person who has typed most days for a year holds
   one: the 1,000 runs a profile keeps (engine/limits.js SESSIONS_CAP) of
   about 4,300 typed, spread over 365 days with their daily and hourly
   buckets; key, pair, three-key, finger and character tables built by
   the real adaptive model (engine/adaptive.js) from typed text; missed
   words; a year of Service weeks, the newest runs with their points;
   personal bests; and a year of coins: missions banked, supply drops,
   Depot purchases, sales, quarters steps and trades.

   seedHeavy is written to run in the page, by its source: a gate passes
   heavySeedSource to page.evaluate, which imports the site's own modules
   and saves the profile through profiles.js, then banks what the
   profile has done (engine/depot.js bankInto) so a first visit to a book
   finds nothing new to bank, as a returning person's would.
   It is deterministic: one seed, one profile, as of the day it runs.
   Used by check-book-speed. */

export async function seedHeavy({ runs = 1000, typed = 4300, speed = 1 } = {}) {
  const prof = await import("/assets/js/profiles.js");
  const { AdaptiveModel } = await import("/assets/js/engine/adaptive.js");
  const S = await import("/assets/js/engine/service.js");
  const D = await import("/assets/js/engine/depot.js");
  const F = await import("/assets/js/util/format.js");
  /* util/rng.js mulberry32, written out: this function runs in the page by
     its source. */
  let rnd;
  { let s = 20261210 >>> 0; rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; }
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const DAY = 86400000, now = Date.now();
  const iso = (ms) => new Date(ms).toISOString();

  /* The key tables, from typed text through the real model. */
  const model = new AdaptiveModel({});
  const words = "the quick brown fox jumps over a lazy dog while seven bright zebras quietly vex jolly kings who fix major problems with their gentle hands and plenty of patience before typing another long sentence about weather maps books rivers mountains coffee music history science numbers 1234567890 , . ; ' ? !".split(" ");
  let prev = "", prev2 = "";
  for (let i = 0; i < 60000; i++) {
    const w = pick(words) + " ";
    for (const ch of w) {
      model.record(prev, ch, rnd() > 0.04, 90 + Math.floor(rnd() * 260), prev2);
      prev2 = prev; prev = ch;
    }
  }
  const keys = model.serialize();

  const MODES = [["time", 60], ["time", 30], ["words", null], ["quote", null], ["time", 15], ["lesson", null], ["book", null], ["idiom", null]];
  const sessions = [], daily = {}, hourly = {};
  const life = { sessions: typed, chars: 0, correctChars: 0, totalMs: 0, bestTestWpm: 0, bestTestAcc: 0, streakDays: 40, lastDay: null };
  const service = {};
  /* About twelve runs a day on a day typed, over 360 days, newest first. */
  let left = runs;
  for (let d = 0; d < 365; d++) {
    if (d % 9 === 8) continue;
    const date = new Date(now - d * DAY);
    const dayIso = F.localDayIso(date);
    const n = 8 + Math.floor(rnd() * 8);
    const day = { sessions: 0, timeMs: 0, chars: 0, ws: 0, as: 0, wn: 0 };
    for (let k = 0; k < n; k++) {
      const at = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 7 + Math.floor((k * 14) / n), Math.floor(rnd() * 59)).getTime();
      if (at > now - 60000) continue;
      const [mode, dur] = pick(MODES);
      const ms = dur ? dur * 1000 : 20000 + Math.floor(rnd() * 70000);
      /* `speed` scales every run: 1 is the fast typist the speed gate
         wants; the guide's pictures ask for a learner (0.5). */
      const wpm = Math.round((48 + d / -20 + rnd() * 30 + 30) * speed * 100) / 100;
      const acc = Math.round((92 + rnd() * 7.9) * 10) / 10;
      const chars = Math.round((wpm * 5 * ms) / 60000);
      const errors = Math.round(chars * (1 - acc / 100));
      day.sessions++; day.timeMs += ms; day.chars += chars; day.ws += Math.round(wpm * 10); day.as += Math.round(acc * 10); day.wn++;
      const hk = `${dayIso}T${String(new Date(at).getHours()).padStart(2, "0")}`;
      const hr = hourly[hk] || (hourly[hk] = { sessions: 0, timeMs: 0, chars: 0 });
      hr.sessions++; hr.timeMs += ms; hr.chars += chars;
      life.chars += chars; life.correctChars += chars - errors; life.totalMs += ms;
      const svc = Math.max(0, Math.round(ms / 1000) - Math.max(0, Math.round(100 - acc)));
      const wk = S.weekOf(at);
      const e = service[wk] || (service[wk] = { pts: 0, ms: 0, runs: 0 });
      e.pts += svc; e.runs++;
      if (left > 0) {
        left--;
        const s = { id: `s_h${d}_${k}`, at: iso(at), mode, duration: dur || undefined, wpm, raw: Math.round((wpm + 4) * 100) / 100, acc, cons: Math.round((70 + rnd() * 25) * 10) / 10, chars, correctChars: chars - errors, errors, lang: "english", layout: "qwerty", suspect: false, ms, nc: Math.round((wpm * ms) / 12000), rk: Math.round(((wpm + 4) * ms) / 12000), cs: [chars - errors, errors, 0, 0], eh: [chars >> 1, errors >> 1, chars >> 1, errors - (errors >> 1)], ek: [errors, 0, 0, 0, 0, 0, 0], ex: [[0, "e", "r"], [1, "t", "y"]], rule: "standard" };
        if (mode === "words") s.len = "w:50";
        if (mode === "quote") s.len = "q:medium";
        if (d < 60) s.svc = svc;
        sessions.push(s);
      }
    }
    if (day.sessions) daily[dayIso] = day;
  }
  sessions.sort((a, b) => (a.at < b.at ? 1 : -1));
  for (const e of Object.values(service)) e.ms = Math.min(5, Math.floor(e.pts / 3600));
  const missedWords = {};
  for (let i = 0; i < 300; i++) missedWords[pick(words) + i] = { n: 1 + Math.floor(rnd() * 6), last: now - Math.floor(rnd() * 90) * DAY, since: now - 200 * DAY };
  const testBests = {
    "time:60:english:standard": { wpm: Math.round(92.4 * speed * 10) / 10, acc: 98.1, at: sessions[5].at, nc: 462, ms: 60000 },
    "time:30:english:standard": { wpm: Math.round(95.1 * speed * 10) / 10, acc: 97.6, at: sessions[9].at, nc: 238, ms: 30000 },
    "words:50:english:standard": { wpm: Math.round(88.2 * speed * 10) / 10, acc: 99.0, at: sessions[14].at },
  };

  /* A year of coins: drops on most days, purchases, a sale, quarters
     steps and trades (the missions are banked from the runs below). */
  const drops = {};
  for (let d = 0; d < 365; d += 1) if (d % 3 !== 2) drops[F.localDayIso(new Date(now - d * DAY))] = { n: 5 + Math.floor(rnd() * 20), at: iso(now - d * DAY - 3600000) };
  const bought = {}, sold = {}, trades = {};
  const sellable = D.ITEMS.filter((it) => D.priceOf(it) != null).slice(0, 60);
  sellable.forEach((it, i) => { bought[it.id] = { at: iso(now - (i * 6 + 1) * DAY), price: D.priceOf(it) }; });
  for (const it of sellable.slice(0, 6)) sold[it.id] = { at: iso(now - 2 * DAY) };
  for (let s = 2; s <= 4; s++) bought[`q:step-${s}`] = { at: iso(now - s * 40 * DAY), price: 250 * s };
  for (let t = 1; t <= 24; t++) trades[`tr${String(t).padStart(4, "0")}`] = { at: iso(now - t * 14 * DAY), in: [], out: [], coins: t % 2 ? 40 : -20, handle: "QuietHeron042" };

  prof.updateActive((x) => {
    Object.assign(x, keys);
    x.sessions = sessions;
    x.daily = daily;
    x.hourly = hourly;
    x.lifetime = life;
    x.service = service;
    x.serviceLast = null;
    x.missedWords = missedWords;
    x.testBests = testBests;
    x.achievements = [];
    x.depot = { banked: {}, drops, bought, sold, buys: {}, trades };
    return x;
  });
  /* Bank what is done, as the first visit after the runs would have. */
  const p = prof.getActive();
  const banked = D.bankInto(p, new Date());
  if (banked) prof.updateActive((q) => { q.depot = banked.depot; return q; });
  const out = prof.getActive();
  return { runs: out.sessions.length, typed: out.lifetime.sessions, weeks: Object.keys(out.service || {}).length, banked: Object.keys((out.depot || {}).banked || {}).length, bytes: (localStorage.getItem("tt:profiles") || "").length };
}

export const heavySeedSource = seedHeavy.toString();
