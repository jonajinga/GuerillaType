import { HttpError } from "../http.js";
import { randomToken, nowIso, sha256Hex } from "../crypto.js";
import { today } from "../help/limits.js";
import type { Env } from "../env.js";

/* Talk with the founder's limits (plans/live-help.md, L2, "Safety").

   - A daily cap on chat messages for each visitor: the account when
     signed in, otherwise the browser's random number, hashed, as the
     guide counts (help_counts, kind "chat").
   - The guide's burst limiter by address (GUIDE_LIMIT) on starting a
     conversation and on opening its socket; inside a socket, one message
     a second at most.
   - A check on each message, without any model: 1 to 1,000 characters,
     two links at most, words and not only symbols.
   - A conversation holds 200 messages at most.
   - A block by the founder, by account or by browser. A signed-out
     block can be undone by clearing the browser's number; the caps and
     the limiter by address are what holds then. */

export const DEFAULT_SIGNED_IN = 100;
export const DEFAULT_SIGNED_OUT = 40;
export const MAX_MESSAGE = 1000;
export const MAX_MESSAGES = 200;
export const GAP_MS = 1000;
export const BROWSER_RE = /^[A-Za-z0-9_-]{16,64}$/;

const num = (v: string | undefined, d: number) => {
  const n = Number(v);
  return v !== undefined && v !== "" && Number.isFinite(n) && n >= 0 ? Math.floor(n) : d;
};
export const chatCaps = (env: Env) => ({
  signedIn: num(env.CHAT_DAILY_SIGNED_IN, DEFAULT_SIGNED_IN),
  signedOut: num(env.CHAT_DAILY_SIGNED_OUT, DEFAULT_SIGNED_OUT),
});

/* A message cleaned, or the reason it is refused. */
export function cleanMessage(v: unknown): { body: string } | { why: string } {
  const body = typeof v === "string" ? v.replace(/\r\n?/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim() : "";
  if (!body) return { why: "Write a message first." };
  if (body.length > MAX_MESSAGE) return { why: `A message can be up to ${MAX_MESSAGE.toLocaleString("en-US")} characters. Say it more briefly.` };
  if (!/[\p{L}\p{N}]/u.test(body)) return { why: "Write your message in words." };
  if ((body.match(/https?:\/\/|www\./gi) || []).length > 2) return { why: "A message can hold two links at most." };
  return { body };
}

/* Who a visitor is, for the caps: "u:" and the account, or "b:" and the
   browser's number hashed. `keyHash` is that hash alone, as a signed-out
   conversation keeps it. */
export async function visitorOf(userId: string | null, browser: unknown): Promise<{ who: string; keyHash: string | null }> {
  if (userId) return { who: "u:" + userId, keyHash: typeof browser === "string" && BROWSER_RE.test(browser) ? await sha256Hex(browser) : null };
  if (typeof browser !== "string" || !BROWSER_RE.test(browser)) {
    throw new HttpError(400, "bad_browser", "This browser could not be counted. Reload the page and try again.");
  }
  const keyHash = await sha256Hex(browser);
  return { who: "b:" + keyHash, keyHash };
}

/* One message spent, or a refusal past the day's cap. Atomic: the count
   rises only while under the cap. */
export async function spendMessage(env: Env, who: string, signedIn: boolean): Promise<void> {
  const cap = signedIn ? chatCaps(env).signedIn : chatCaps(env).signedOut;
  const r = await env.DB.prepare(
    `INSERT INTO help_counts (day, who, kind, n) VALUES (?1, ?2, 'chat', 1)
     ON CONFLICT (day, who, kind) DO UPDATE SET n = n + 1 WHERE n < ?3
     RETURNING n`,
  ).bind(today(), who, cap).first<{ n: number }>();
  if (!r || cap === 0) {
    throw new HttpError(429, "daily_limit", `You can send ${cap} chat messages a day. Try again tomorrow, or use the contact form.`);
  }
}

/* Is this visitor blocked: by account, or by the browser's number. */
export async function isBlocked(env: Env, userId: string | null, keyHash: string | null): Promise<boolean> {
  if (!userId && !keyHash) return false;
  const r = await env.DB.prepare(
    `SELECT 1 AS x FROM chat_blocks WHERE (user_id IS NOT NULL AND user_id = ?1) OR (key_hash IS NOT NULL AND key_hash = ?2) LIMIT 1`,
  ).bind(userId, keyHash).first<{ x: number }>();
  return !!r;
}

export const blockedError = () => new HttpError(403, "chat_blocked", "Chat is not open to you. You can still ask the guide, or use the contact form.");

export async function addBlock(env: Env, userId: string | null, keyHash: string | null): Promise<void> {
  if (!userId && !keyHash) return;
  if (await isBlocked(env, userId, userId ? null : keyHash)) return;
  await env.DB.prepare(`INSERT INTO chat_blocks (id, user_id, key_hash, at) VALUES (?, ?, ?, ?)`)
    .bind(randomToken(12), userId, userId ? null : keyHash, nowIso()).run();
}
