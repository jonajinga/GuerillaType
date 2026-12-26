import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { NO_STORE, limitClient, limitUser, readJsonObject } from "../social/common.js";
import { ensureDefaults, notOptedOut, optedOut, setOptOut } from "../social/defaults.js";
import { withRanks } from "../social/ranks.js";
import { MAX_LOG_CHARS, checkedRun } from "../social/replay.js";
import { placeRows } from "../../../../src/assets/js/engine/places.js";
import { kindOf, textKey } from "../../../../src/assets/js/engine/rating.js";
import { rankedText } from "../../../../src/assets/js/engine/ranked.js";
import { readNote, signNote, spendGuest, type GuestRule } from "../guests/rules.js";
import { BOARDS, RECS, chooseText, playable, type Cand, type Rec } from "./now.js";
import type { Env } from "../env.js";

/* Race now for someone who is not signed in (release RR7; plans/
   race-results.md, section 7): a race against up to three recordings. It
   needs no room and keeps nothing.

     POST /live/guest-race { wpm?, not?, token? } ->
       { note, key, board, seed, recs: [{ handle, pic, rankNo, wpm, acc, ms, log }] }
       `wpm` is the visitor's own recent speed, from their browser, for
       choosing alone; `not` the keys of the texts they have just raced;
       `token` the challenge's answer, asked for only on a day with more
       races than GUEST_RACE_DAILY.
     POST /live/guest-race/run { note, log } -> { ok, wpm, acc, ms, place, of }
       The run replayed against the note's text and placed among the note's
       recordings by engine/places.js. No row is written.
     GET and PUT /live/visitors-switch -> { on }
       Let visitors race my recordings, on from the start (an opt_outs row,
       visitor_races, only when turned off). A visitor cannot be told from
       any other, so a block cannot hold against one; this switch can.

   The recordings are posted leaderboard runs, the same runs Race now uses,
   which anyone can already watch from a board. The day's candidates are
   read once in five minutes and held here, so most races read only the
   chosen logs. */

export const DEFAULT_GUEST_RACES = 5_000;
export const GUEST_NETWORK_RACES = 60;
export const NOTE_MS = 10 * 60_000;
export const HOLD_MS = 5 * 60_000;
/* With no speed to go by: one slow, one middling, one quick. */
export const FIRST_SPEEDS = [35, 50, 65] as const;
const DAY_MS = 86_400_000;

export const guestRaceRule = (env: Env): GuestRule => {
  const n = Number(env.GUEST_RACE_DAILY);
  return {
    kind: "guest_race", perNetwork: GUEST_NETWORK_RACES,
    perDay: env.GUEST_RACE_DAILY !== undefined && env.GUEST_RACE_DAILY !== "" && Number.isFinite(n) && n >= 0 ? Math.floor(n) : DEFAULT_GUEST_RACES,
    refusal: `This network has had its ${GUEST_NETWORK_RACES} races without an account for today. Sign in to race on.`,
  };
};

let held: { at: number; cands: Cand[] } | null = null;
/* For the tests, which change the rows under it. */
export const dropHeld = () => { held = null; };
async function candidates(env: Env, now: number): Promise<Cand[]> {
  if (held && now - held.at < HOLD_MS && now >= held.at) return held.cands;
  const marks = BOARDS.map((_, i) => `?${i + 3}`).join(", ");
  const rows = await env.DB.prepare(
    `SELECT e.user_id, u.handle, e.board, e.seed, e.wpm, e.acc, e.ms, e.proof_key
       FROM lb_entries e JOIN users u ON u.id = e.user_id
      WHERE e.proof_key IS NOT NULL AND (e.board IN (${marks}) OR (e.board LIKE 'q-%' AND instr(e.board, '~') = 0)) AND e.at >= ?1
        AND (e.board != 'daily' OR (e.period = ?2 AND ${notOptedOut("e.user_id", "daily_duel")}))
        AND ${notOptedOut("e.user_id", "boards")} AND ${notOptedOut("e.user_id", "visitor_races")}
      ORDER BY e.at DESC LIMIT 400`,
  ).bind(new Date(now - 30 * DAY_MS).toISOString(), new Date(now).toISOString().slice(0, 10), ...BOARDS).all<Cand>();
  const cands = (rows.results ?? []).filter((c) => kindOf(c.board));
  /* An empty answer is not held: on a service with no kept run yet, the
     first run posted would stay out of visitors' races for five minutes,
     and whoever asked in between would be told there is nothing to race. */
  held = cands.length ? { at: now, cands } : null;
  return cands;
}

/* A first race: the text whose runs come nearest to a slow, a middling and
   a quick one, each a different person. Pure, for the tests. */
export function chooseFirst(cands: readonly Cand[], not: readonly string[] = []): { board: string; seed: number; recs: Rec[] } | null {
  const skip = new Set(not);
  const groups = new Map<string, Cand[]>();
  for (const c of cands) {
    let k: string;
    try { k = textKey(rankedText(c.board, c.seed)); } catch { continue; }
    if (skip.has(k)) continue;
    (groups.get(k) || groups.set(k, []).get(k)!).push(c);
  }
  let best: { list: Cand[]; off: number } | null = null;
  for (const g of groups.values()) {
    const list: Cand[] = [];
    let off = 0;
    for (const aim of FIRST_SPEEDS) {
      const c = [...g].filter((x) => !list.some((y) => y.user_id === x.user_id)).sort((a, b) => Math.abs(a.wpm - aim) - Math.abs(b.wpm - aim) || a.handle.localeCompare(b.handle))[0];
      /* A seat with nobody in it counts as far off as the aim itself. */
      if (!c) { off += aim; continue; }
      list.push(c);
      off += Math.abs(c.wpm - aim);
    }
    if (!best || off < best.off) best = { list, off };
  }
  if (!best) return null;
  return { board: best.list[0]!.board, seed: best.list[0]!.seed,
    recs: best.list.map((c) => ({ user_id: c.user_id, handle: c.handle, wpm: c.wpm, acc: c.acc, ms: c.ms, proof_key: c.proof_key })) };
}

type Note = { b: string; s: number; r: { w: number; m: number }[]; exp: number };

/* POST /live/guest-race */
export async function guestRace(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limitClient(env, request);
  const body = await readJsonObject(request, 8 * 1024, "That is too much to send.");
  if (Object.keys(body).some((k) => !["wpm", "not", "token"].includes(k))) throw new HttpError(400, "bad_request", "That is not a race.");
  const not = Array.isArray(body.not) ? body.not.filter((k): k is string => typeof k === "string" && /^t[0-9a-f]{8}$/.test(k)).slice(0, 20) : [];
  const h = Number(body.wpm);
  const wpm = body.wpm !== undefined && Number.isFinite(h) && h >= 5 && h <= 300 ? h : null;
  await spendGuest(env, request, guestRaceRule(env), body.token);
  await ensureDefaults(env);
  const now = Date.now();
  const cands = await candidates(env, now);
  const choose = (skip: readonly string[]) => (wpm === null ? chooseFirst(cands, skip) : chooseText(cands, skip, wpm, RECS));
  /* Every text raced already: the oldest may come round again. */
  const pick = choose(not) ?? choose([]);
  const recs = pick ? await playable(env, "", pick.board, pick.recs, true) : [];
  /* No recording to race (plans/good-company.md, GC1): a fresh text of
     50 words, as Race now gives a signed-in person, and no recordings.
     The page seats pacers there, which it makes itself; the service
     knows nothing of them. */
  const text = pick && recs.length ? { board: pick.board, seed: pick.seed } : { board: "words-50", seed: crypto.getRandomValues(new Uint32Array(1))[0]! };
  const note = await signNote(env, "race", { b: text.board, s: text.seed, r: recs.map((r) => ({ w: r.wpm, m: r.ms })) }, NOTE_MS, now);
  return withRanks(json({ note, key: textKey(rankedText(text.board, text.seed)), board: text.board, seed: text.seed, recs }, request, env, { headers: NO_STORE }), env);
}

/* POST /live/guest-race/run */
export async function guestRun(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limitClient(env, request);
  const body = await readJsonObject(request, MAX_LOG_CHARS + 2048, "That run is too long to send.");
  const note = await readNote<Note>(env, "race", body.note);
  if (!note) throw new HttpError(409, "no_race", "This race is over. Races without an account are open for ten minutes.");
  const run = checkedRun(note.b, note.s, body.log, () => new HttpError(404, "not_found", "That race is gone."), undefined, env);
  const rows = placeRows([
    { you: true, counted: true, wpm: run.wpm, ms: run.ms },
    ...note.r.map((r) => ({ you: false, counted: true, rec: true, wpm: r.w, ms: r.m })),
  ]) as { you: boolean; place: number }[];
  return json({ ok: true, wpm: run.wpm, acc: run.acc, ms: run.ms, place: rows.find((r) => r.you)!.place, of: rows.length }, request, env, { headers: NO_STORE });
}

/* GET and PUT /live/visitors-switch */
export async function getVisitorsSwitch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json({ on: !(await optedOut(env, user.id, "visitor_races")) }, request, env, { headers: NO_STORE });
}
export async function setVisitorsSwitch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (Object.keys(body).some((k) => k !== "on") || typeof body.on !== "boolean") throw new HttpError(400, "bad_visitors", "It is on or off.");
  await ensureDefaults(env);
  await setOptOut(env, user.id, "visitor_races", !body.on).run();
  return json({ on: body.on }, request, env, { headers: NO_STORE });
}
