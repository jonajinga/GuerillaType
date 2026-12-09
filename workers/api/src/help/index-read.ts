import type { Env } from "../env.js";
import { busy } from "./limits.js";

/* The passage index the build writes (scripts/guide-index.mjs), read from
   the site itself: /data/guide/index.json on APP_ORIGIN. Kept in the
   Cache API for ten minutes, and in memory while the isolate lives, so
   a question costs no read most of the time. A new build is seen within
   ten minutes. */

export type Passage = { id: number; url: string; title: string; heading: string; text: string };
export type GuideIndex = { built: string; passages: Passage[]; terms: Record<string, number[]> };

const KEEP_MS = 10 * 60 * 1000;
let held: { at: number; origin: string; index: GuideIndex } | null = null;

const valid = (x: unknown): x is GuideIndex => {
  const v = x as GuideIndex;
  return !!v && Array.isArray(v.passages) && !!v.terms && typeof v.terms === "object";
};

export async function readIndex(env: Env): Promise<GuideIndex> {
  const origin = env.APP_ORIGIN.replace(/\/$/, "");
  if (held && held.origin === origin && Date.now() - held.at < KEEP_MS) return held.index;
  const url = origin + "/data/guide/index.json";
  let res: Response | undefined;
  const cache = typeof caches !== "undefined" ? caches.default : null;
  try { res = (await cache?.match(url)) ?? undefined; } catch { res = undefined; }
  if (!res) {
    try { res = await fetch(url, { headers: { Accept: "application/json" } }); } catch { throw busy(); }
    if (!res.ok) { console.error("[guerillatype-api] guide index unavailable", res.status); throw busy(); }
    const copy = new Response(res.clone().body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=600" } });
    try { await cache?.put(url, copy); } catch {}
  }
  let index: unknown;
  try { index = await res.json(); } catch { throw busy(); }
  if (!valid(index)) throw busy();
  held = { at: Date.now(), origin, index };
  return index;
}

/* For the tests: forget what is held in memory. */
export const forgetIndex = () => { held = null; };
