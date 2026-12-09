/* Profiles written into a page's own storage before it opens, for the
 * pages whose rows only show once there is something to show: Missions
 * and Achievements (pages.mjs, `seed`). Each `run` travels into the page
 * alone, through page.evaluate, so it uses nothing outside its own body.
 * They follow check-missions.mjs (seed) and check-achievements.mjs
 * (section M). */
export const SEEDS = {
  missions: {
    arg: { todayRuns: 3 },
    run: async ({ todayRuns }) => {
      const m = await import("/assets/js/profiles.js");
      const f = await import("/assets/js/util/format.js");
      const now = new Date();
      const d0 = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 10);
      m.updateActive((x) => {
        x.daily = {}; x.sessions = [];
        const modes = ["quote", "time", "lesson", "quote", "words"];
        for (let n = 14; n >= 1; n--) {
          const d = d0(n);
          x.daily[f.localDayIso(d)] = { sessions: 5, timeMs: 18 * 60000, chars: 4500, games: n % 3 ? 0 : 2, gameMs: n % 3 ? 0 : 120000, gameChars: n % 3 ? 0 : 300 };
          for (let k = 0; k < 5; k++) x.sessions.push({ id: `s_${n}_${k}`, at: new Date(d.getTime() + k * 600000).toISOString(), mode: modes[k], wpm: 38 + ((n + k) % 9), raw: 44, acc: 94 + ((n + k) % 6), cons: 80, chars: 900, correctChars: 880, errors: 4, ms: 210000, layout: "qwerty" });
        }
        x.daily[f.localDayIso(now)] = { sessions: todayRuns, timeMs: todayRuns * 3 * 60000, chars: todayRuns * 800 };
        for (let k = 0; k < todayRuns; k++) x.sessions.push({ id: `s_t_${k}`, at: new Date(now.getTime() - (k + 1) * 60000).toISOString(), mode: "quote", wpm: 41, raw: 44, acc: 97, cons: 80, chars: 800, correctChars: 790, errors: 3, ms: 180000, layout: "qwerty" });
        x.sessions.sort((a, b) => (a.at < b.at ? 1 : -1));
        x.lifetime = { ...(x.lifetime || {}), sessions: x.sessions.length, chars: 60000, correctChars: 59000, totalMs: 3e6, streakDays: 15, lastDay: f.localDayIso(now) };
        return x;
      });
    },
  },
  achievements: {
    arg: {
      lifetime: { sessions: 12, chars: 3000, correctChars: 2900, totalMs: 600000, bestTestWpm: 52, bestTestAcc: 98, streakDays: 1, lastDay: null },
      sessions: [{ id: "s_m1", at: "2026-11-12T10:00:00.000Z", mode: "poem", wpm: 52, raw: 54, acc: 98, cons: 82, chars: 250, correctChars: 245, errors: 5, ms: 30000, layout: "qwerty" }],
      achievements: ["first-session", "kind-poem", "game-first-round", "games-rounds-10"],
      achievementDates: { "first-session": "2026-11-01T10:00:00.000Z", "kind-poem": "2026-11-12T10:00:00.000Z" },
    },
    run: async (prof) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((x) => Object.assign(x, prof));
    },
  },
};
