/* A page's clock held in the hand, for making a loop of a game
   (scripts/record-games.mjs). Until hold() the page runs as it always does.
   From then on its time stands still, and step(ms) moves all of it on by
   that much and no more: performance.now, Date, timers, animation frames,
   and every CSS and Web animation. So a frame may take as long as it needs
   to be drawn and kept, and the loop is as smooth as if the machine were
   never late. Chance is seeded
   again as the clock is taken, so the same words come each time. */
export function clock(seed) {
  /* Each script file draws from a chance of its own, seeded by its name, so
     sparks and rain, which fall by how the machine is doing, leave the
     words as they were. */
  const chances = new Map(), nameOf = (n) => { let h = seed >>> 0; for (const c of n) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  Math.random = () => {
    const was = Error.stackTraceLimit; Error.stackTraceLimit = 2; const from = (/([\w-]+\.js)[?:]/.exec((new Error().stack || "").split("\n")[2] || "") || ["", "page"])[1]; Error.stackTraceLimit = was;
    let a = ((chances.has(from) ? chances.get(from) : nameOf(from)) + 0x6d2b79f5) | 0; chances.set(from, a);
    let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const real = { now: performance.now.bind(performance), date: Date.now.bind(Date), raf: requestAnimationFrame.bind(window), caf: cancelAnimationFrame.bind(window), st: setTimeout.bind(window), ct: clearTimeout.bind(window), si: setInterval.bind(window), ci: clearInterval.bind(window) };
  let held = false, T = 0, day = 0, id = 1e6, frames = new Map(), timers = new Map();
  performance.now = () => (held ? T : real.now());
  Date.now = () => (held ? day + T : real.date());
  window.requestAnimationFrame = (f) => { if (!held) return real.raf(() => f(performance.now())); frames.set(++id, f); return id; };
  window.cancelAnimationFrame = (n) => { if (!frames.delete(n)) real.caf(n); };
  const later = (every) => (f, ms = 0, ...rest) => {
    if (!held || typeof f !== "function") return (every ? real.si : real.st)(f, ms, ...rest);
    timers.set(++id, { f, rest, at: T + Math.max(1, +ms || 0), every: every ? Math.max(4, +ms || 0) : 0 }); return id;
  };
  window.setTimeout = later(false); window.setInterval = later(true);
  window.clearTimeout = (n) => { if (!timers.delete(n)) real.ct(n); };
  window.clearInterval = (n) => { if (!timers.delete(n)) real.ci(n); };
  const seen = new WeakSet();
  const move = (ms) => {
    for (const an of document.getAnimations()) {
      try {
        if (!seen.has(an)) { seen.add(an); const at = an.currentTime; an.pause(); an.currentTime = at || 0; }
        const end = an.effect ? an.effect.getComputedTiming().endTime : 0, to = (Number(an.currentTime) || 0) + ms * an.playbackRate;
        if (to >= end) an.finish(); else an.currentTime = to;
      } catch {}
    }
  };
  window.__clock = {
    hold() { chances.clear(); T = real.now(); day = real.date() - T; held = true; move(0); },
    step(ms) {
      T += ms;
      for (;;) {
        const due = [...timers].filter(([, t]) => t.at <= T).sort((x, y) => x[1].at - y[1].at)[0];
        if (!due) break;
        const [n, t] = due; if (t.every) t.at += t.every; else timers.delete(n);
        try { t.f(...t.rest); } catch (e) { console.error(e); }
      }
      const now = frames; frames = new Map();
      for (const f of now.values()) { try { f(T); } catch (e) { console.error(e); } }
      move(ms);
    },
  };
}
