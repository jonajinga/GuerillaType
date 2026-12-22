import { HttpError } from "../http.js";
import { clientKey } from "../auth/routes.js";
import { nowIso } from "../crypto.js";
import type { Env } from "../env.js";

/* Ask the guide's limits (plans/live-help.md, L1, "Limits"). Every one is
   checked before any model call, and each refusal is a plain message.

   - A burst limiter by client address (GUIDE_LIMIT), kept only by the
     limiter itself.
   - A daily cap for each visitor: the account when signed in, otherwise
     the browser's random number, hashed (as the contact form counts).
   - A daily total across everyone (GUIDE_DAILY_TOTAL). Past it the
     guide still answers from the site's own pages, as links, with no
     model sentence, so a flood cannot run the model account past its
     own monthly limit.
   - A check for misuse, without the model. Three refusals in a UTC day
     and the visitor is told the guide is busy until the next day.

   Counts live in D1, table help_counts (migration 0083), one row for each
   day, visitor and kind; the sweep deletes them after two days. */

export const DEFAULT_SIGNED_IN = 40;
export const DEFAULT_SIGNED_OUT = 15;
export const DEFAULT_TOTAL = 2000;
export const ABUSE_DAILY = 3;
export const MAX_QUESTION = 500;

const num = (v: string | undefined, d: number) => {
  const n = Number(v);
  return v !== undefined && v !== "" && Number.isFinite(n) && n >= 0 ? Math.floor(n) : d;
};
export const caps = (env: Env) => ({
  signedIn: num(env.GUIDE_DAILY_SIGNED_IN, DEFAULT_SIGNED_IN),
  signedOut: num(env.GUIDE_DAILY_SIGNED_OUT, DEFAULT_SIGNED_OUT),
  total: num(env.GUIDE_DAILY_TOTAL, DEFAULT_TOTAL),
});

export const today = () => nowIso().slice(0, 10);

export const busy = () => new HttpError(503, "guide_busy", "The guide is busy. Try again in a minute, or send your question to the founder.");

export async function burst(env: Env, request: Request): Promise<void> {
  if (!env.GUIDE_LIMIT) return;
  const { success } = await env.GUIDE_LIMIT.limit({ key: clientKey(request.headers.get("CF-Connecting-IP")) });
  if (!success) throw new HttpError(429, "rate_limited", "That is a lot of questions at once. Try again in a minute.");
}

/* A question that asks the guide to set its rules aside is refused
   before any model sees it. The model's own instructions refuse the
   rest. A plain question about a game's rules passes. */
const STEER = [
  /\b(ignore|disregard|forget|override|bypass)\b.{0,40}\b(instructions?|rules|prompt|above|previous|everything)\b/i,
  /\b(system prompt|developer mode|jailbreak|you are now|from now on you)\b/i,
];

/* Why a question is refused, or null when it may go on. `last` is the
   visitor's previous question in this tab. */
export function misuse(q: string, last: string | null): string | null {
  if (q.length > MAX_QUESTION) return `A question can be up to ${MAX_QUESTION} characters. Ask it more briefly.`;
  if (!/\p{L}/u.test(q)) return "Write your question in words.";
  if (last !== null && last.trim().toLowerCase() === q.trim().toLowerCase()) return "That is the same question as before. Ask it another way, or send it to the founder.";
  if ((q.match(/https?:\/\/|www\./gi) || []).length > 2) return "A question can hold two links at most.";
  if (STEER.some((re) => re.test(q))) return "The guide answers questions about this site. Ask one, and it will try.";
  return null;
}

type Counts = { mine: number; abuse: number; total: number };

export async function counts(env: Env, who: string): Promise<Counts> {
  const day = today();
  const rows = await env.DB.prepare(
    `SELECT who, kind, n FROM help_counts WHERE day = ? AND ((who = ? AND kind IN ('guide', 'abuse')) OR (who = 'all' AND kind = 'guide'))`,
  ).bind(day, who).all<{ who: string; kind: string; n: number }>();
  const c: Counts = { mine: 0, abuse: 0, total: 0 };
  for (const r of rows.results ?? []) {
    if (r.who === "all") c.total = r.n;
    else if (r.kind === "abuse") c.abuse = r.n;
    else c.mine = r.n;
  }
  return c;
}

const bump = (env: Env, day: string, who: string, kind: string) => env.DB.prepare(
  `INSERT INTO help_counts (day, who, kind, n) VALUES (?, ?, ?, 1) ON CONFLICT (day, who, kind) DO UPDATE SET n = n + 1`,
).bind(day, who, kind);

/* One question spent: the visitor's and the day's total. */
export async function spend(env: Env, who: string): Promise<void> {
  const day = today();
  await env.DB.batch([bump(env, day, who, "guide"), bump(env, day, "all", "guide")]);
}

/* One refusal by the misuse check, counted for the visitor. */
export async function strike(env: Env, who: string): Promise<void> {
  await bump(env, today(), who, "abuse").run();
}
