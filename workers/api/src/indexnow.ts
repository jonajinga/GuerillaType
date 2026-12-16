import { isDev, type Env } from "./env.js";

/* IndexNow: tell search engines which of the site's addresses changed.

   The site's build (scripts/indexnow-pages.mjs) writes /indexnow/pages.json:
   every address in the sitemap with a hash of what a reader sees and m, the
   time that hash last changed. Each hour (index.ts, scheduled) this reads
   that list from the live site and sends IndexNow every address whose m is
   newer than the newest it sent before, oldest first, at most
   INDEXNOW_DAILY in one UTC day. One POST to api.indexnow.org passes the
   addresses on to every search engine that takes part.

   State is one row: `through`, the newest m sent; `day` and `sent`, the
   count for the UTC day. No row means nothing was ever sent: the first run
   sends every address, which announces the site once. After that, a list
   marked fresh (the build found no earlier hashes, so every m is the
   build's time and says nothing about change) moves `through` on and sends
   nothing. Nothing here touches a person's data. */

export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const BATCH = 10_000;

type PagesList = { built: string; fresh: boolean; key: string; pages: Record<string, { h: string; m: string }> };
type Fetch = (input: RequestInfo, init?: RequestInit) => Promise<Response>;
export type IndexNowResult = { sent: number; status?: number; skipped?: string };

const CREATE = `CREATE TABLE IF NOT EXISTS indexnow_state (
  id INTEGER PRIMARY KEY CHECK (id = 1), through TEXT NOT NULL, day TEXT NOT NULL, sent INTEGER NOT NULL)`;

async function readState(env: Env): Promise<{ through: string; day: string; sent: number } | null> {
  await env.DB.prepare(CREATE).run();
  return env.DB.prepare(`SELECT through, day, sent FROM indexnow_state WHERE id = 1`).first();
}

async function writeState(env: Env, through: string, day: string, sent: number): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO indexnow_state (id, through, day, sent) VALUES (1, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET through = excluded.through, day = excluded.day, sent = excluded.sent`,
  ).bind(through, day, sent).run();
}

export async function runIndexNow(env: Env, now = new Date(), doFetch: Fetch = fetch): Promise<IndexNowResult> {
  if (env.INDEXNOW_ON !== "1") return { sent: 0, skipped: "off" };
  if (isDev(env)) return { sent: 0, skipped: "dev" };
  const origin = env.APP_ORIGIN.replace(/\/$/, "");
  const res = await doFetch(`${origin}/indexnow/pages.json`, { headers: { "cache-control": "no-cache" } });
  if (!res.ok) return { sent: 0, skipped: `list ${res.status}` };
  let list: PagesList;
  try {
    list = await res.json();
  } catch {
    return { sent: 0, skipped: "list unreadable" };
  }
  if (!list || typeof list.pages !== "object" || !/^[a-zA-Z0-9-]{8,128}$/.test(list.key || "")) return { sent: 0, skipped: "list unreadable" };

  const state = await readState(env);
  const today = now.toISOString().slice(0, 10);
  const sentToday = state && state.day === today ? state.sent : 0;
  if (state && list.fresh) {
    if (list.built > state.through) await writeState(env, list.built, today, sentToday);
    return { sent: 0, skipped: "fresh list" };
  }

  const changed = Object.entries(list.pages)
    .filter(([, p]) => !state || p.m > state.through)
    .sort((a, b) => (a[1].m < b[1].m ? -1 : a[1].m > b[1].m ? 1 : 0));
  if (!changed.length) return { sent: 0, skipped: "nothing changed" };

  const daily = Math.max(0, Number(env.INDEXNOW_DAILY ?? BATCH) || 0);
  const room = Math.min(BATCH, daily - sentToday);
  if (room <= 0) return { sent: 0, skipped: "daily limit" };
  const batch = changed.slice(0, room);

  const host = new URL(origin).host;
  const post = await doFetch(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host,
      key: list.key,
      keyLocation: `${origin}/${list.key}.txt`,
      urlList: batch.map(([path]) => origin + path),
    }),
  });
  if (post.status !== 200 && post.status !== 202) return { sent: 0, status: post.status, skipped: "refused" };

  /* Move `through` to the newest m sent, unless the day's limit cut a group
     of equal times in two: then only to the time before that group, so the
     rest of it goes tomorrow (a few addresses may go twice). */
  const last = batch[batch.length - 1]![1].m;
  const next = changed[batch.length]?.[1].m;
  let through = last;
  if (next === last) {
    const earlier = batch.filter(([, p]) => p.m < last);
    through = earlier.length ? earlier[earlier.length - 1]![1].m : state?.through ?? "";
  }
  await writeState(env, through, today, sentToday + batch.length);
  return { sent: batch.length, status: post.status };
}
