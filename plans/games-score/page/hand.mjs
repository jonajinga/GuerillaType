/* A scripted typist for the trial page, run inside it. It asks each game what
   key comes next, and presses it at an even speed with a little unevenness. */
export const next = () => {
  const t = window.__trial, r = t.round; if (t.state !== "play" || !r) return null;
  if (t.id === "race") { const s = r.snapshot(); return s.next; }
  if (t.id === "boss") { const s = r.battle.s; if (s.phase !== "fight" || !s.word) return null; if (s.guard && (s.target === "guard" || s.typed === 0 || [...s.word].length - s.typed > 2)) return [...s.guard][s.guarded]; return [...s.word][s.typed]; }
  const s = r.snapshot();
  if (s.phase === "rest") return (s.card || s.cards[0])[s.cardAt];
  if (s.phase !== "wave") return null; if (s.flareAt) return "flare"[s.flareAt];
  const c = s.creatures.find((x) => x.id === s.target) || s.creatures.slice().sort((a, b) => a.p - b.p)[0]; if (!c) return null; return c.gnats ? c.gnats[0] : [...c.text][c.done];
};
export async function open(chromium, file, { width = 390, height = 500, phone = true, dark = false, slow = 1, init, scale = 1 } = {}) {
  const b = await chromium.launch({ ...(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {}), args: ["--autoplay-policy=user-gesture-required"] });
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: scale, isMobile: phone, hasTouch: phone, colorScheme: dark ? "dark" : "light" }), p = await c.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack).slice(0, 500))); p.on("console", (m) => m.type() === "error" && !/ERR_FAILED/.test(m.text()) && errors.push(m.text().slice(0, 300)));
  await p.route(/^https?:/, (r) => r.abort()); if (init) await p.addInitScript(init); await p.goto("file://" + file); await p.waitForFunction(() => window.__trial && __trial.state === "start", null, { timeout: 20000 });
  const cdp = await c.newCDPSession(p); return { b, p, errors, slow: () => cdp.send("Emulation.setCPUThrottlingRate", { rate: slow }) };
}
/* Types until `until` says so, or for so many keys. Every twenty-first is wrong. */
export async function type(p, { wpm = 80, keys = 1e9, until = () => false, wrong = 21, slips = 0 }) {
  const step = 12000 / wpm; let due = Date.now(), n = 0;
  while (n < keys && !(await until())) { const k = await p.evaluate(next); const st = await p.evaluate(() => __trial.state); if (st === "end") break; if (k) { n++; await p.keyboard.press(n % wrong === 0 ? "#" : k === " " ? "Space" : k); } due = Math.max(due + step * (0.85 + Math.random() * 0.3), Date.now() - 200); await p.waitForTimeout(Math.max(1, due - Date.now())); }
  return n;
}
