/* The pages the boards of plans/keys.md show, and a made-up person's runs for them. */
export const seed = async () => {
    const prof = await import("/assets/js/profiles.js");
    const T = await import("/assets/js/engine/test-rules.js");
    const now = Date.now();
    const pad = (n) => String(n).padStart(2, "0");
    const d = new Date();
    const today = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    prof.updateActive((x) => {
      x.sessions = Array.from({ length: 12 }, (_, i) => ({ id: `s_a${i}`, at: new Date(now - i * 60e3).toISOString(), mode: i % 3 ? "time" : "words", duration: 30, wpm: 70 - i, raw: 72 - i, acc: 96, cons: 80, chars: 200, correctChars: 194, errors: 6, ms: 30000, lang: "en-1k", layout: "qwerty", rule: "standard" }));
      x.lifetime = Object.assign(x.lifetime || {}, { sessions: 12 });
      const top = x.sessions.filter((s) => s.mode === "time").reduce((a, b) => (b.wpm > a.wpm ? b : a));
      x.testBests = { [T.testKey(T.setupOfRun(top))]: { wpm: top.wpm, acc: top.acc, at: top.at, id: top.id } };
      x.hourly = { [`${today}T${pad(d.getHours())}`]: { sessions: 12, timeMs: 6 * 60000, chars: 2400 } };
      x.daily = { [today]: { sessions: 12, timeMs: 6 * 60000, chars: 2400 } };
      const letters = "etaoinshrdlucmfwypvbgkqjxz";
      x.perCharDetail = Object.fromEntries([...letters].map((ch, i) => [ch, { n: 400 - i * 12, errors: i % 7, sumMs: (400 - i * 12) * (150 + i * 9), t: 400 - i * 12, tMs: (400 - i * 12) * (150 + i * 9), lastSeen: now, lastError: now - 3600e3 }]));
      x.perKey = JSON.parse(JSON.stringify(x.perCharDetail));
      x.perFinger = { L_index: { n: 900, errors: 27, sumMs: 900 * 160 }, R_index: { n: 800, errors: 8, sumMs: 800 * 150 } };
      x.missedWords = { their: { n: 5, last: now - 2 * 86400e3, since: now }, which: { n: 3, last: now - 60e3, since: now }, about: { n: 1, last: now - 9 * 86400e3, since: now } };
      x.lessonResults = [{ lessonId: 1, at: new Date(now - 7200e3).toISOString(), wpm: 30, acc: 95, passed: true }, { lessonId: 1, at: new Date(now - 3600e3).toISOString(), wpm: 34, acc: 96, passed: true }];
      return x;
    });
  };
const typeRun = async (p, n, pace = 25) => { await p.click("#tt-text"); await p.waitForTimeout(300); for (let i = 0; i < n; i++) { const ch = await p.evaluate(() => { const c = [...document.querySelectorAll(".tt-char")].find((e) => !/correct|incorrect/.test(e.className)); return c ? (c.classList.contains("tt-char--space") ? " " : c.textContent) : null; }); if (ch === null || await p.evaluate(() => !!document.querySelector(".results")?.getClientRects().length)) break; await p.keyboard.type(ch === "\u00a0" ? " " : ch); await p.waitForTimeout(pace); } };
export const SCENES = [
  { id: "start", name: "The button that starts typing", url: "/library/39-steps/", start: [".btn--primary"] },
  { id: "bar", name: "The mode bar", url: "/practice/", prep: async (p, w) => { if (w < 500) await p.click(".test-bar__summary"); } },
  { id: "choices", name: "Choices side by side", url: "/stats/", seed: true },
  { id: "results", name: "The results card", url: "/practice/?mode=words&count=10", start: [".results .btn--primary"], prep: async (p) => { await typeRun(p, 500, 110); await p.waitForTimeout(2500); } },
  { id: "tools", name: "A run's tools", url: "/practice/", prep: async (p, w) => { await typeRun(p, 9); if (w > 500) { await p.mouse.move(500, 600); await p.mouse.move(520, 620); } else await p.evaluate(() => { document.querySelector("#site-header").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); }); } },
  { id: "game", name: "A game's start", url: "/practice/fireworks/", start: ["#game-start"] },
  { id: "reader", name: "Icon buttons", url: "/poetry/p-blake-tyger/", start: [".btn--primary"], prep: async (p) => { await p.evaluate(() => document.querySelector(".btn--icon").scrollIntoView({ block: "center", behavior: "instant" })); } },
  { id: "shop", name: "Plain buttons", url: "/you/shop/", seed: true, prep: async (p) => { await p.getByText("Rope frame").first().click(); await p.waitForTimeout(600); } },
];
