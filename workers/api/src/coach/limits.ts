import { HttpError } from "../http.js";
import type { Env } from "../env.js";
import { today } from "../help/limits.js";

/* Ask the coach's limits (plans/coach.md, section 5, "Limits"). The same
   table as the guide's (help_counts, migration 0083), a kind of its own,
   "coach", so neither can starve the other. The misuse check, the three
   strikes (kind "abuse") and the burst limiter are the guide's, shared.
   The sweep deletes a day's rows after two days whatever their kind. */

export const COACH_SIGNED_IN = 20;
export const COACH_SIGNED_OUT = 8;
export const COACH_TOTAL = 1000;

const num = (v: string | undefined, d: number) => {
  const n = Number(v);
  return v !== undefined && v !== "" && Number.isFinite(n) && n >= 0 ? Math.floor(n) : d;
};
export const coachCaps = (env: Env) => ({
  signedIn: num(env.COACH_DAILY_SIGNED_IN, COACH_SIGNED_IN),
  signedOut: num(env.COACH_DAILY_SIGNED_OUT, COACH_SIGNED_OUT),
  total: num(env.COACH_DAILY_TOTAL, COACH_TOTAL),
});

const SORRY = "The coach cannot answer questions right now. Your findings and your plan do not need it.";
export const unavailable = () => new HttpError(503, "coach_unavailable", SORRY);
export const coachBusy = () => new HttpError(503, "coach_busy", SORRY);

export async function coachCounts(env: Env, who: string): Promise<{ mine: number; abuse: number; total: number }> {
  const rows = await env.DB.prepare(
    `SELECT who, kind, n FROM help_counts WHERE day = ? AND ((who = ? AND kind IN ('coach', 'abuse')) OR (who = 'all' AND kind = 'coach'))`,
  ).bind(today(), who).all<{ who: string; kind: string; n: number }>();
  const c = { mine: 0, abuse: 0, total: 0 };
  for (const r of rows.results ?? []) {
    if (r.who === "all") c.total = r.n;
    else if (r.kind === "abuse") c.abuse = r.n;
    else c.mine = r.n;
  }
  return c;
}

export async function coachSpend(env: Env, who: string): Promise<void> {
  const day = today();
  const bump = (w: string) => env.DB.prepare(
    `INSERT INTO help_counts (day, who, kind, n) VALUES (?, ?, 'coach', 1) ON CONFLICT (day, who, kind) DO UPDATE SET n = n + 1`,
  ).bind(day, w);
  await env.DB.batch([bump(who), bump("all")]);
}
