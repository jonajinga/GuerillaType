/* How old is the community-stats snapshot, as of this build?
   communityStats.json is a committed file refreshed weekly by
   .github/workflows/refresh-stats.yml (and at build time when
   UMAMI_API_KEY is set). When the refresh stops, the pages must say so
   instead of quietly showing months-old numbers, which is what happened
   between 2026-05-11 and late September 2026.
   STALE_AFTER_DAYS is mirrored in scripts/check-community-stats.mjs.
   The snapshot itself (communityStats.json) was taken out of the
   repository on 8 November 2026, before it went public: the pages are
   retired, and the numbers were the analytics service's, not the
   project's. Without it this reports no date and stale. */
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/* Not a named export: Eleventy 3 reads a data file's named exports in
   preference to its default export, and the page then sees only the
   constant and no "stale" flag (that happened; the note vanished).
   scripts/check-community-stats.mjs reads staleAfterDays from the
   default export instead. */
const STALE_AFTER_DAYS = 45;

export default function () {
  const file = resolve(dirname(fileURLToPath(import.meta.url)), "communityStats.json");
  let updatedAt = null;
  try { updatedAt = JSON.parse(readFileSync(file, "utf8")).updatedAt || null; } catch {}
  const taken = updatedAt ? Date.parse(updatedAt) : NaN;
  const ageDays = Number.isFinite(taken) ? Math.max(0, Math.floor((Date.now() - taken) / 86400000)) : null;
  return {
    updatedAt,
    ageDays,
    staleAfterDays: STALE_AFTER_DAYS,
    stale: ageDays == null || ageDays > STALE_AFTER_DAYS,
  };
}
