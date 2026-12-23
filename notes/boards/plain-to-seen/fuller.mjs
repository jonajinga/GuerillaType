/* What scripts/lib/heavy-profile.mjs leaves out and the sweep needs: the
   kinds of each run's mistakes, slips, lessons, letters, texts, and a
   coach's plan. Run in the page, by its source. All of it is made up. */
export async function fuller() {
  const prof = await import("/assets/js/profiles.js");
  const day = Math.floor(Date.now() / 86400000), now = Date.now(), DAY = 86400000;
  prof.updateActive((x) => {
    x.sessions = x.sessions.map((s, i) => {
      const by = { quote: -7, book: -4, lesson: 3, words: 2, idiom: -2 }, slow = [0, 2, 1, 0, 1, 0, -2][new Date(s.at).getDay()];
      const wpm = Math.round((71 + ((i * 7) % 9) - 4 + (by[s.mode] || 0) + slow) * 100) / 100, raw = wpm + 5, acc = 93.4 + ((i % 5) - 2) * 0.6;
      const e = s.errors || 12, c = s.chars || 300;
      return { ...s, wpm, raw, acc, eh: [c >> 1, Math.round(e * 0.35), c - (c >> 1), e - Math.round(e * 0.35)], ek: [Math.round(e * 0.45), 2, 1, 1, 1, 1, Math.max(0, e - Math.round(e * 0.45) - 6)], q4: [wpm + 4, wpm + 1, wpm - 1, wpm - 4].map(Math.round) };
    });
    const pk = x.perKey, cd = x.perCharDetail;
    for (const [k, r] of [["q", 0.15], ["p", 0.12], ["b", 0.1]]) for (const m of [pk, cd]) if (m[k]) m[k].errors = Math.round(m[k].n * r);
    x.typedInstead = { g: { f: 5 }, y: { t: 7 }, e: { w: 6 } };
    x.typedInsteadDay = { g: { f: day }, y: { t: day - 9 }, e: { w: day - 5 } };
    x.lessonBests = Object.fromEntries(Array.from({ length: 14 }, (_, i) => [String(i + 1), { wpm: 40 + i, acc: 97, at: new Date(now - (30 - i) * DAY).toISOString() }]));
    /* A measured speed, so that Ranks has a rank to show. */
    const days = {}, cur = { x: 900, w: 74.6, p: [700, 100, 60, 40], l: 14, at: Math.floor(now / 60000) };
    for (let k = 40; k >= 0; k--) days[new Date(now - k * DAY).toISOString().slice(0, 10)] = { "qwerty|keyboard": [14, 71 + ((k * 3) % 5) / 10] };
    x.skill = { ...(x.skill || {}), tracks: { ...((x.skill || {}).tracks || {}), "qwerty|keyboard": { cur } }, days, peak: 14, kept: { n: 7, held: now } };
    return x;
  });
}
export const fullerSource = fuller.toString();
