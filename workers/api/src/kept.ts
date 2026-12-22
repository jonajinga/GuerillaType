import { HttpError, json } from "./http.js";
import { clientKey } from "./auth/routes.js";
import type { Env } from "./env.js";

/* Answers that are the same for everyone, kept for a while.

   A public read here is asked for again and again and changes slowly, so
   its answer is kept in the Cache API for as long as its own
   Cache-Control says, and D1 is read only when nothing is kept. The
   Cache-Control header alone does not do that: it speaks to the browser,
   and the Worker still runs for each one.

   `key` must be made only from values already checked against what the
   site has (a book's slug, a language, a month), never from the address
   as it was asked. Only a read that finds nothing kept counts toward the
   limiter, so a class or a library behind one address is never refused
   an answer that is already here.

   The Cache API keeps nothing on a workers.dev address; there every read
   is a fresh one, and still counted. */

/* For the tests: forget what is kept, and with `never`, keep nothing from
   then on (test/applyMigrations.ts), so a test reads what it has just
   written. `turn` is in every key, and is the test's own. */
let turn = "", off = false;
export const forgetKept = (never = false) => { turn = crypto.randomUUID() + "/"; off = never; };

const cacheOf = () => (typeof caches !== "undefined" ? caches.default : null);
const urlOf = (env: Env, key: string) => `${env.APP_ORIGIN.replace(/\/$/, "")}/kept-by-the-service/${turn}${encodeURIComponent(key)}`;

async function look(env: Env, key: string): Promise<unknown | undefined> {
  if (off) return undefined;
  try {
    const hit = await cacheOf()?.match(urlOf(env, key));
    return hit ? await hit.json() : undefined;
  } catch { return undefined; }
}
async function keep(env: Env, key: string, seconds: number, value: unknown): Promise<void> {
  if (off) return;
  try {
    await cacheOf()?.put(urlOf(env, key), new Response(JSON.stringify(value), {
      headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${seconds}` },
    }));
  } catch { /* not kept: the next read is a fresh one */ }
}

/* One fresh public read for this address (READ_LIMIT, wrangler.jsonc),
   counted once a request, however many kept values it is made from. */
const counted = new WeakSet<Request>();
export async function limitRead(env: Env, request: Request): Promise<void> {
  if (!env.READ_LIMIT || counted.has(request)) return;
  counted.add(request);
  const { success } = await env.READ_LIMIT.limit({ key: "ip:" + clientKey(request.headers.get("CF-Connecting-IP")) });
  if (!success) throw new HttpError(429, "rate_limited", "Too many requests. Try again shortly.");
}

/* A value kept under `key`, or made now, once the read is counted. */
export async function kept<T>(request: Request, env: Env, key: string, seconds: number, make: () => Promise<T>): Promise<T> {
  const had = await look(env, key);
  if (had !== undefined) return had as T;
  await limitRead(env, request);
  const value = await make();
  await keep(env, key, seconds, value);
  return value;
}

/* The same, as the answer to a public read. */
export async function keptAnswer(request: Request, env: Env, key: string, seconds: number, make: () => Promise<unknown>): Promise<Response> {
  const value = await kept(request, env, key, seconds, make);
  return json(value, request, env, { headers: { "Cache-Control": `public, max-age=${seconds}` } });
}
