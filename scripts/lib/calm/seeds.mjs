/* Profiles written into a page's own storage before it opens, for the
 * pages whose rows only show once there is something to show: Missions
 * and Achievements (pages.mjs, `seed`). Each `run` travels into the page
 * alone, through page.evaluate, so it uses nothing outside its own body.
 * They follow check-missions.mjs (seed) and check-achievements.mjs
 * (section M). */
export const SEEDS = {
  /* Two books of the library begun, for the Books page (/library/). */
  books: {
    arg: { slugs: ["dracula", "pride-and-prejudice"] },
    run: async ({ slugs }) => {
      const m = await import("/assets/js/profiles.js");
      const at = "2026-12-10T09:00:00.000Z";
      m.updateActive((x) => {
        x.bookProgress = Object.fromEntries(slugs.map((s) => [s, { typed: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`0:p${i}`, { wpm: 44, acc: 97, at }])), lastChapter: 0, lastPage: 0 }]));
        return x;
      });
    },
  },
  /* A text of your own with a place and runs in it (release 487): the
     text's page with its four numbers, Speed by chapter and a contents of
     six chapters, one done, one part typed. Follows seedTexts
     (scripts/lib/texts-pages.mjs) and check-text-page.mjs. */
  text: {
    arg: { id: "c_calm" },
    run: async ({ id }) => {
      const db = await import("/assets/js/engine/texts-db.js");
      const m = await import("/assets/js/profiles.js");
      const { addTextRun } = await import("/assets/js/engine/text-stats.js");
      const chapters = Array.from({ length: 6 }, (_, c) => ({
        title: `Chapter ${c + 1}: ${["The harbor", "A letter from home", "Rain on the road", "The long way round", "What the clerk said", "Home again"][c]}`,
        paragraphs: Array.from({ length: 9 }, (_, i) => ({ id: `p${i}`, text: `Paragraph ${i} of chapter ${c} has a few plain words in it.` })),
      }));
      const rec = { id, title: "A Quiet Book", createdAt: new Date().toISOString(), bytes: 3000, words: 540, segCount: 54, chapCount: 6, meta: null, v: 2 };
      await db.putText(id, chapters, rec);
      localStorage.setItem("tt:custom-texts", JSON.stringify([rec]));
      localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
      const at = "2026-12-10T09:00:00.000Z";
      m.updateActive((x) => {
        const typed = {};
        for (let i = 0; i < 9; i++) typed[`0:p${i}`] = { wpm: 44, acc: 97, at };
        for (let i = 0; i < 4; i++) typed[`1:p${i}`] = { wpm: 41, acc: 95, at };
        x.bookProgress = { ...(x.bookProgress || {}), ["custom:" + id]: { typed, lastChapter: 1, lastPage: 0 } };
        x.sessions = x.sessions || [];
        for (const [ch, wpm] of [[0, 44], [0, 46], [1, 41]]) {
          const entry = { id: `s_c${ch}_${wpm}`, at, mode: "book", wpm, raw: wpm + 2, acc: 96, chars: 400, correctChars: 390, errors: 6, ms: 100000, link: { v: 1, bookSlug: "custom:" + id, bookCh: ch } };
          addTextRun(x, entry, { bookSlug: "custom:" + id, bookCh: ch });
          x.sessions.unshift(entry);
        }
        return x;
      });
    },
  },
  /* A short text of two chapters, for Edit (release 8): Add a text
     opened on it, so what is measured is the page's own words and
     controls, not a book in the box. Follows seedTexts
     (scripts/lib/texts-pages.mjs). */
  edit: {
    arg: { id: "c_calm" },
    run: async ({ id }) => {
      const db = await import("/assets/js/engine/texts-db.js");
      const chapters = [
        { title: "The harbor", paragraphs: ["The boats came in before the rain.", "Nobody on the quay said a word."].map((text, i) => ({ id: `p${i}`, text })) },
        { title: "A letter from home", paragraphs: ["The letter was short and plain.", "It said the garden was doing well."].map((text, i) => ({ id: `p${i}`, text })) },
      ];
      const rec = { id, title: "A Quiet Book", createdAt: new Date().toISOString(), bytes: 140, words: 26, segCount: 4, chapCount: 2, meta: null, v: 2 };
      await db.putText(id, chapters, rec);
      localStorage.setItem("tt:custom-texts", JSON.stringify([rec]));
      localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
    },
  },
  /* Five texts, two folders and one text typed (release 7, Find and
     file): the list with every control drawn, the search field, the
     order, the folder and Add, and a row with its folder under its
     title. Follows seedTexts (scripts/lib/texts-pages.mjs). */
  organized: {
    arg: {},
    run: async () => {
      const db = await import("/assets/js/engine/texts-db.js");
      const m = await import("/assets/js/profiles.js");
      const names = ["A Quiet Book", "Notes for the autumn term", "Letters to a friend", "The garden year", "Poems to learn"];
      const list = [];
      for (const [i, title] of names.entries()) {
        const id = "c_calm" + i;
        const chapters = [{ title: "One", paragraphs: Array.from({ length: 6 }, (_, k) => ({ id: `p${k}`, text: `Paragraph ${k} has a few plain words in it.` })) }];
        const rec = { id, title, createdAt: new Date(Date.now() - i * 86400000).toISOString(), bytes: 1800, words: 360, segCount: 6, chapCount: 1, meta: null, v: 2 };
        if (i === 0) { rec.typedAt = new Date().toISOString(); }
        if (i === 1) rec.folder = "School";
        if (i === 4) rec.folder = "Poems";
        await db.putText(id, chapters, rec);
        list.push(rec);
      }
      localStorage.setItem("tt:custom-texts", JSON.stringify(list));
      localStorage.setItem("tt:custom-folders", JSON.stringify(["School", "Poems"]));
      localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
      const at = "2026-12-10T09:00:00.000Z";
      m.updateActive((x) => {
        const typed = {};
        for (let i = 0; i < 3; i++) typed[`0:p${i}`] = { wpm: 44, acc: 97, at };
        x.bookProgress = { ...(x.bookProgress || {}), ["custom:c_calm0"]: { typed, lastChapter: 0, lastPage: 0 } };
        return x;
      });
    },
  },
  /* Two texts a person removed (release 488): Removed texts at
     /texts/#removed, with each text's title, words, both dates and its two
     buttons. The list is empty, so the page's link is what is measured
     elsewhere with a text in it (texts-seeded has none removed). */
  removed: {
    arg: {},
    run: async () => {
      const db = await import("/assets/js/engine/texts-db.js");
      const day = 24 * 3600 * 1000;
      const list = [];
      for (const [i, title] of ["A Quiet Book", "Notes for the autumn term"].entries()) {
        const id = "c_calm" + i;
        const chapters = [{ title: "One", paragraphs: Array.from({ length: 6 }, (_, k) => ({ id: `p${k}`, text: `Paragraph ${k} has a few plain words in it.` })) }];
        const rec = { id, title, createdAt: new Date().toISOString(), bytes: 1800, words: 360, segCount: 6, chapCount: 1, meta: null, v: 2, removedAt: new Date(Date.now() - (i + 1) * 3 * day).toISOString(), removedFrom: i };
        await db.putText(id, chapters, rec);
        list.push(rec);
      }
      localStorage.setItem("tt:custom-texts", "[]");
      localStorage.setItem("tt:custom-removed", JSON.stringify(list));
      localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
    },
  },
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
  /* You with twelve ribbons worn (the board "Ribbons on You"): some of
     each family's achievements, from the catalog itself, and a month of
     2026 typed enough to meet its goal, for the campaign ribbon. */
  ribbons: {
    arg: { share: { speed: 0.8, accuracy: 0.55, endurance: 0.3, streaks: 0.12, volume: 0.6, lessons: 0.3, challenges: 0.05, library: 0.26, games: 0.11, exploration: 0.5, special: 0.2 } },
    run: async ({ share }) => {
      const [{ ACHIEVEMENTS }, { familyOfGroup }, m] = await Promise.all([import("/assets/js/engine/achievements.js"), import("/assets/js/engine/achievement-family-list.js"), import("/assets/js/profiles.js")]);
      const by = {};
      for (const a of ACHIEVEMENTS) { const f = familyOfGroup(a.group); if (f && !a.secret && !(by[f] || []).includes(a.id)) (by[f] ||= []).push(a.id); }
      const ach = Object.entries(share).flatMap(([f, s]) => (by[f] || []).slice(0, Math.max(1, Math.ceil((by[f] || []).length * s))));
      const nowMin = Math.floor(Date.now() / 60000);
      m.updateActive((x) => {
        x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal" };
        x.skill = { tracks: { "qwerty|keyboard": { pace: [0, 0, 0, 0, 0, 0], keys: {}, bg: {}, runs: [0, 0, 0], at: nowMin, cur: { x: 9620, w: 58, l: 12, p: [3300, 660, 660, 400], at: nowMin } } }, days: {}, peak: 0 };
        x.daily = {};
        for (let i = 1; i <= 28; i++) x.daily[`2026-11-${String(i).padStart(2, "0")}`] = { sessions: 30, timeMs: 3 * 3600000, chars: 40000 };
        x.sessions = [{ id: "s_r1", at: new Date().toISOString(), mode: "time", wpm: 58, raw: 60, acc: 98, cons: 82, chars: 250, correctChars: 245, errors: 5, ms: 60000, layout: "qwerty" }];
        x.lifetime = { ...(x.lifetime || {}), sessions: 900, chars: 900000, totalMs: 3e7 };
        x.achievements = ach;
        return x;
      });
    },
  },
  /* The Coach with a history that has findings (release C2): the made-up
     "improver-mistakes" of scripts/lib/coach/histories.mjs, written out
     here since a seed runs in the page and cannot import it: 120 runs of
     60 seconds a little over a month back from today, raw 61 and 54 wpm at
     93.8%, a model whose b, y and p slip, and the pairs th and ou slow.
     The page then makes the week's plan itself, on its first visit. */
  coach: {
    arg: { n: 120, wpm: 54, raw: 61, acc: 93.8, weak: { b: 7, y: 7, p: 8 }, slow: { th: 320, ou: 320 }, mix: [["t", "r", 9], ["i", "e", 7]] },
    run: async (a) => {
      const [m, ad, ty] = await Promise.all([import("/assets/js/profiles.js"), import("/assets/js/engine/adaptive.js"), import("/assets/js/engine/typed-instead.js")]);
      const WORDS = "the of and to in is that for it as was with be by on not he this are or his from at which but have an had they you were their one all we can her has there been if more when will would who so no said what up its about than into them only other new some could time these two may then do first any my now such like our over man me even most made after also did many before must through back years where much your way well down should because each just those people how too little state good very make world still own see men work long get here between both life being under never day same another know while last might us great old year off come since against go came right used take three".split(" ");
      const model = new ad.AdaptiveModel({}, { layout: "qwerty" });
      const count = {};
      let prev = null, prev2 = null;
      for (let i = 0; i < 1400; i++) {
        for (const ch of Array.from(WORDS[(i * 17) % WORDS.length] + " ")) {
          const c = (count[ch] = (count[ch] || 0) + 1);
          const ev = a.weak[ch] || 33;
          let ms = 150 + (c % 5) * 4;
          if (prev && a.slow[prev + ch]) ms = a.slow[prev + ch];
          model.record(prev, ch, c % ev !== Math.floor(ev / 2), ms, prev2);
          prev2 = prev; prev = ch;
        }
      }
      const now = Date.now(), DAY = 86400000;
      const MAG = [2.0, 1.2, 0.6, 1.6];
      const sessions = [];
      for (let i = 0; i < a.n; i++) {
        const k = Math.floor(i / 6), r = i % 6;
        const off = Math.floor(k / 5) * 7 + Math.floor(((k % 5) * 7) / 5);
        const sign = i % 2 ? -1 : 1, mag = MAG[(i >> 1) % 4];
        const raw = a.raw + sign * mag, acc = a.acc + sign * mag * 0.1;
        const chars = Math.round((raw * 60000) / 12000), errors = Math.round((chars * (100 - acc)) / 100);
        const k1 = Math.floor(chars / 2), w1 = Math.round(errors / 2);
        sessions.push({ id: `s_c_${i}`, at: new Date(now - (1 + off) * DAY - r * 600000).toISOString(), mode: "time", duration: 60, wpm: a.wpm + sign * mag, raw, acc, cons: 78 + sign * mag, chars, correctChars: chars - errors, errors, lang: "en-1k", layout: "qwerty", suspect: false, ms: 60000, cs: [chars - errors, errors, 0, 0], eh: [k1, w1, chars - k1, errors - w1], ek: [Math.round(errors * 0.3), Math.round(errors * 0.2), Math.round(errors * 0.15), Math.round(errors * 0.1), Math.round(errors * 0.1), Math.round(errors * 0.1), 0], rule: "standard" });
      }
      sessions.sort((x, y) => (x.at < y.at ? 1 : -1));
      m.updateActive((x) => {
        x.sessions = sessions;
        x.lifetime = { ...(x.lifetime || {}), sessions: sessions.length };
        for (const f of ["perKey", "perBigram", "perTrigram", "perFinger", "perCharDetail"]) x[f] = model[f];
        for (const e of Object.values(x.perCharDetail || {})) { e.lastSeen = now; if (e.lastError) e.lastError = now; }
        x.typedInstead = {}; x.typedInsteadDay = {};
        for (const [want, typed, n] of a.mix) {
          (x.typedInstead[want] = x.typedInstead[want] || {})[typed] = n;
          (x.typedInsteadDay[want] = x.typedInsteadDay[want] || {})[typed] = ty.dayNumber(now - 2 * DAY);
        }
        return x;
      });
    },
  },
};
