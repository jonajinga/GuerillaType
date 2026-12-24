import type { Env } from "../env.js";
import { busy } from "./limits.js";
import { termsOf, termFile, openPages } from "../../../../src/assets/js/help/terms.js";

/* The passage index the build writes (scripts/guide-index.mjs), read from
   the site itself: /data/guide/index.json on APP_ORIGIN, and the passages'
   texts from the files beside it. Kept in the
   Cache API for ten minutes, and in memory while the isolate lives, so
   a question costs no read most of the time. A new build is seen within
   ten minutes. */

/* Two forms (the index in parts). In the older one each passage carries
   its text. In the newer one the index has `per`, and the texts are kept
   apart, `per` passages to a file: /data/guide/text-<n>.json holds
   { built, texts } for the passages from n * per on. withTexts() below
   reads the files of the passages a question chose, and no others. */
export type Passage = { url: string; title: string; heading: string; text?: string };
/* The terms in parts: the newest form has `termFiles` and no `terms`;
   /data/guide/terms-<n>.json holds { built, terms } for the terms whose
   letters name that file (help/terms.js, termFile). withTerms() below
   reads the files of a question's own terms, and no others. */
export type GuideIndex = { built: string; per?: number; termFiles?: number; passages: Passage[]; terms?: Record<string, number[]> };
export type RankIndex = GuideIndex & { terms: Record<string, number[]> };
type Part = { built: string; texts: string[] };
type TermPart = { built: string; terms: Record<string, number[]> };

const KEEP_MS = 10 * 60 * 1000;
let held: { at: number; origin: string; index: GuideIndex } | null = null;

const valid = (x: unknown): x is GuideIndex => {
  const v = x as GuideIndex;
  return !!v && Array.isArray(v.passages) && ((!!v.terms && typeof v.terms === "object") || (Number.isInteger(v.termFiles) && (v.termFiles as number) > 0));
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
  try { index = openPages(await res.json()); } catch { throw busy(); }
  if (!valid(index)) throw busy();
  held = { at: Date.now(), origin, index };
  return index;
}

/* A file beside the index, of the index's own build: kept in memory
   while the isolate lives and in the Cache API for ten minutes. */
const parts = new Map<string, { built: string }>();
const partUrl = (origin: string, kind: "text" | "terms", n: number, built: string) => `${origin}/data/guide/${kind}-${n}.json?b=${encodeURIComponent(built)}`;

async function readFile<T extends { built: string }>(origin: string, kind: "text" | "terms", n: number, built: string, shaped: (v: T) => boolean): Promise<T> {
  const url = partUrl(origin, kind, n, built);
  const have = parts.get(url);
  if (have) return have as T;
  let res: Response | undefined;
  const cache = typeof caches !== "undefined" ? caches.default : null;
  try { res = (await cache?.match(url)) ?? undefined; } catch { res = undefined; }
  if (!res) {
    try { res = await fetch(url, { headers: { Accept: "application/json" } }); } catch { throw busy(); }
    if (!res.ok) { console.error("[guerillatype-api] guide file unavailable", kind, n, res.status); throw busy(); }
    const copy = new Response(res.clone().body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=600" } });
    try { await cache?.put(url, copy); } catch {}
  }
  let part: unknown;
  try { part = await res.json(); } catch { throw busy(); }
  const v = part as T;
  if (!v || !shaped(v)) throw busy();
  /* A file of another build than the index (a deploy between the two
     reads) would put the wrong words under a heading: refuse it, and let
     the next question read the index afresh. */
  if (v.built !== built) { held = null; throw busy(); }
  if (parts.size > 64) parts.clear();
  parts.set(url, v);
  return v;
}
const readPart = (origin: string, n: number, built: string) => readFile<Part>(origin, "text", n, built, (v) => Array.isArray(v.texts));
const readTerms = (origin: string, n: number, built: string) => readFile<TermPart>(origin, "terms", n, built, (v) => !!v.terms && typeof v.terms === "object");

/* The index with the terms a question needs: an index that carries its
   terms is returned as it is; otherwise the files of the question's own
   terms are read, and only those terms are put in. */
export async function withTerms(env: Env, index: GuideIndex, question: string): Promise<RankIndex> {
  if (index.terms) return index as RankIndex;
  const files = index.termFiles as number;
  const origin = env.APP_ORIGIN.replace(/\/$/, "");
  const qs = [...new Set(termsOf(question) as string[])];
  const need = [...new Set(qs.map((t) => termFile(t, files) as number))];
  const got = new Map<number, TermPart>();
  await Promise.all(need.map(async (n) => { got.set(n, await readTerms(origin, n, index.built)); }));
  const terms: Record<string, number[]> = {};
  for (const t of qs) { const list = got.get(termFile(t, files) as number)?.terms[t]; if (Array.isArray(list)) terms[t] = list; }
  return { ...index, terms };
}

/* The chosen passages (by their places in the index) with their texts. An
   index of the older form has them already. */
export async function withTexts(env: Env, index: GuideIndex, places: number[]): Promise<(Passage & { text: string })[]> {
  const origin = env.APP_ORIGIN.replace(/\/$/, "");
  const per = Number.isInteger(index.per) && (index.per as number) > 0 ? (index.per as number) : 0;
  const need = per ? [...new Set(places.filter((i) => index.passages[i] && typeof index.passages[i]!.text !== "string").map((i) => Math.floor(i / per)))] : [];
  const got = new Map<number, Part>();
  await Promise.all(need.map(async (n) => { got.set(n, await readPart(origin, n, index.built)); }));
  const out: (Passage & { text: string })[] = [];
  for (const i of places) {
    const p = index.passages[i];
    if (!p) continue;
    const text = typeof p.text === "string" ? p.text : per ? got.get(Math.floor(i / per))?.texts[i % per] : undefined;
    if (typeof text !== "string" || !text) continue;
    out.push({ ...p, text });
  }
  return out;
}

/* For the tests: forget what is held in memory. */
export const forgetIndex = () => { held = null; parts.clear(); };
