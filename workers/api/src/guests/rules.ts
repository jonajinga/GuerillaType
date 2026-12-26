import { HttpError } from "../http.js";
import { b64urlText, hmacSha256, sha256Hex, textFromB64url, timingSafeEqual } from "../crypto.js";
import { clientKey } from "../auth/routes.js";
import { today } from "../help/limits.js";
import { checkPerson } from "../person-check.js";
import type { Env } from "../env.js";

/* What a visitor who is not signed in may do that the service must answer
   for (release RR7; plans/race-results.md, section 7). Nothing here knows
   of races, so anything else a visitor may do can keep the same rules.

   Two counts for a kind of thing, both for one UTC day and both in
   help_counts, the table the other daily limits use:

     one network   `perNetwork` a day, by the network's hashed key, so the
                   table holds no address. Past it, a plain refusal that
                   says signing in lifts it. A classroom behind one address
                   shares it.
     the whole site `perDay`. Past it nobody is refused: each visitor passes
                   the contact form's challenge first, so one script cannot
                   shut the door on everyone.

   Nothing else is kept, so an answer that must come back is signed: a note
   of what was asked, good for `ttlMs`, in a domain of its own so that it
   can never pass for another of the service's tokens. */

export type GuestRule = { kind: string; perNetwork: number; perDay: number; refusal: string };

export const networkKey = async (kind: string, address: string | null): Promise<string> =>
  "n:" + (await sha256Hex(`guest:${kind}:${clientKey(address)}`)).slice(0, 32);

export async function spendGuest(env: Env, request: Request, rule: GuestRule, token?: unknown): Promise<void> {
  const day = today();
  const who = await networkKey(rule.kind, request.headers.get("CF-Connecting-IP"));
  const rows = (await env.DB.prepare(`SELECT who, n FROM help_counts WHERE day = ?1 AND kind = ?2 AND who IN (?3, 'all')`)
    .bind(day, rule.kind, who).all<{ who: string; n: number }>()).results ?? [];
  const at = (k: string) => rows.find((r) => r.who === k)?.n ?? 0;
  if (at(who) >= rule.perNetwork) throw new HttpError(429, "guest_limit", rule.refusal);
  /* Without the challenge's secret there is nothing to ask, and the door
     stays open. */
  if (at("all") >= rule.perDay && env.TURNSTILE_SECRET) {
    if (typeof token !== "string" || !token) throw new HttpError(403, "challenge", "Many people are here today, so there is one quick check first.");
    await checkPerson(env, token, "The check that you are a person did not finish. Wait a moment, then press Race now again.",
      "The check that you are a person could not be reached. Try again shortly.");
  }
  const up = env.DB.prepare(`INSERT INTO help_counts (day, who, kind, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT (day, who, kind) DO UPDATE SET n = n + 1`);
  await env.DB.batch([up.bind(day, who, rule.kind), up.bind(day, "all", rule.kind)]);
}

/* A visitor's thing with a door that closes twice: `free` a day from one
   network with nothing asked, then the contact form's check for each
   (`check` is its answer), and none past `most`. Counted by the network's
   hashed key, as above. `again` is what to press once the check is done. */
export type VisitRule = { kind: string; free: number; most: number; refusal: string; again: string };
export async function spendVisit(env: Env, request: Request, rule: VisitRule, check: unknown): Promise<void> {
  const day = today();
  const who = await networkKey(rule.kind, request.headers.get("CF-Connecting-IP"));
  const n = (await env.DB.prepare(`SELECT n FROM help_counts WHERE day = ? AND who = ? AND kind = ?`).bind(day, who, rule.kind).first<{ n: number }>())?.n ?? 0;
  if (n >= rule.most || (n >= rule.free && !env.TURNSTILE_SECRET)) throw new HttpError(429, "guest_limit", rule.refusal);
  if (n >= rule.free) {
    if (typeof check !== "string" || !check) throw new HttpError(403, "challenge", "There is one quick check first.");
    await checkPerson(env, check, `The check that you are a person did not finish. Wait a moment, then ${rule.again}.`,
      "The check that you are a person could not be reached. Try again shortly.");
  }
  await env.DB.prepare(`INSERT INTO help_counts (day, who, kind, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT (day, who, kind) DO UPDATE SET n = n + 1`).bind(day, who, rule.kind).run();
}

/* A signed note, and what it holds: null when it is not this service's, not
   of this kind, or past its time. */
export async function signNote(env: Env, kind: string, data: Record<string, unknown>, ttlMs: number, nowMs = Date.now()): Promise<string> {
  const body = b64urlText(JSON.stringify({ ...data, exp: nowMs + ttlMs }));
  return `${body}.${await hmacSha256(env.STATE_SECRET, `guest-note:${kind}:${body}`)}`;
}
export async function readNote<T>(env: Env, kind: string, note: unknown, nowMs = Date.now()): Promise<T | null> {
  if (typeof note !== "string" || note.length > 2000) return null;
  const [body, sig] = note.split(".");
  if (!body || !sig || !timingSafeEqual(sig, await hmacSha256(env.STATE_SECRET, `guest-note:${kind}:${body}`))) return null;
  try {
    const x = JSON.parse(textFromB64url(body)) as T & { exp: number };
    return typeof x.exp === "number" && x.exp >= nowMs ? x : null;
  } catch { return null; }
}
