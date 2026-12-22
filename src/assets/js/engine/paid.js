/* What a profile's rewards are worked out from.

   A ranked run the account service did not count, or this browser's own
   check did not, for one of UNCOUNTED, is saved with `un: 1`
   (session-recorder.js). It is practice like any other: it stays in the
   history, the stats, the level and the streak. It earns nothing, so
   missions, achievements, coins and supply drops read the profile
   through paidView, which leaves it out.

   Pure: no imports but run-counts.js, no DOM, no storage. */
import { countsAsRun, TALLY_FIELDS, tallyRun } from "./run-counts.js";
import { localDayIso, localHourKey } from "../util/format.js";

/* The reasons, as the service and lb/boards.js name them. Every other
   refusal (accuracy, a run stopped early, a setting, posting turned off,
   an old ticket, no answer) leaves a run's rewards as they are. */
const UNCOUNTED = new Set(["bot", "bot_median", "bot_burst", "bot_even", "bot_shape", "copied", "too_quick"]);
export const uncounted = (reason) => UNCOUNTED.has(String(reason || ""));

const n0 = (v) => Math.max(0, Number(v) || 0);
const less = (o, k, by) => { if (o[k] !== undefined || by) o[k] = Math.max(0, n0(o[k]) - by); };

/* The profile without its uncounted runs: the same object when it has
   none, a copy otherwise. A day or an hour with one keeps its run, so
   the streak stands, and counts it with the runs too short to count. */
export function paidView(profile) {
  const list = profile && Array.isArray(profile.sessions) ? profile.sessions : [];
  if (!list.some((s) => s && s.un === 1)) return profile;
  const out = { ...profile, sessions: list.filter((s) => !(s && s.un === 1)), lifetime: { ...profile.lifetime }, daily: { ...profile.daily }, hourly: { ...profile.hourly } };
  for (const s of list) {
    if (!s || s.un !== 1 || s.suspect || !Number.isFinite(Date.parse(s.at))) continue;
    const ms = n0(s.am ?? s.ms), chars = n0(s.chars), whole = countsAsRun(s), at = new Date(s.at);
    const lt = out.lifetime;
    less(lt, "chars", chars); less(lt, "correctChars", n0(s.correctChars)); less(lt, "totalMs", ms);
    if (whole) lt.shortRuns = n0(lt.shortRuns) + 1;
    for (const [map, key] of [[out.daily, localDayIso(at)], [out.hourly, localHourKey(at)]]) {
      if (!map[key]) continue;
      const b = { ...map[key] };
      less(b, "timeMs", ms); less(b, "chars", chars);
      if (whole) b.short = n0(b.short) + 1;
      if (map === out.daily) {
        if (whole && b.ranked) less(b, "ranked", 1);
        const t = tallyRun({}, s);
        for (const f of TALLY_FIELDS) if (t[f] && b[f]) less(b, f, t[f]);
      }
      map[key] = b;
    }
  }
  return out;
}
