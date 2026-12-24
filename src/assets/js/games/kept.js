/* What a profile keeps of a game's mode (gameStats.byMode), read as one.

   A mode may take the place of older ones, named in its `was`
   (src/_data/games.js): Fireworks' Show took that of a show in each of its
   first three places. The older records stay where they were saved, on every
   device, and are never moved or written again; whoever reads the mode reads
   all of them together, so no best is lost. Bests are the highest of any,
   and counts are added up. */
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const MOST = ["highScore", "bestSeconds", "bestStreak", "bestCount", "topPace", "bestAcc"], SUM = ["rounds", "wins", "hardWins", "totalCaught"];

/* `mode` is a game's mode, or a key alone. */
export const keysOf = (mode) => (typeof mode === "string" ? [mode] : [mode.key, ...(mode.was || [])]);
export function keptOf(profile, mode) {
  const by = ((profile || {}).gameStats || {}).byMode || {}, all = keysOf(mode).map((k) => by[k]).filter((m) => m && typeof m === "object");
  if (all.length < 2) return all[0] || {};
  const out = { ...all[0] };
  for (const f of MOST) if (all.some((m) => m[f] != null)) out[f] = Math.max(...all.map((m) => num(m[f])));
  for (const f of SUM) if (all.some((m) => m[f] != null)) out[f] = all.reduce((n, m) => n + num(m[f]), 0);
  const at = all.map((m) => m.lastPlayedAt).filter((v) => typeof v === "string").sort().pop();
  if (at) out.lastPlayedAt = at;
  return out;
}
