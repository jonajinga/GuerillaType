import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireOwner } from "../messages/routes.js";
import { NO_STORE, readJsonObject } from "../social/common.js";
import { toBase64Url } from "../../../../src/assets/js/share/codec.js";
import { periodFor, rankedText } from "../../../../src/assets/js/engine/ranked.js";
import { ensureFairness } from "./fairness.js";
import { applyRun, type AcceptedRun } from "./routes.js";
import { postingOff } from "./posting.js";
import type { Env } from "../env.js";

/* Runs to review (release 246; lb/fairness.ts): the desk's queue of runs
   faster than REVIEW_WPM, which show on no board until the owner clears
   them. 404 to everyone but OWNER_ACCOUNT, as the rest of the desk.

   GET  /desk/review              -> { runs: [{ id, handle, board, layout, wpm, raw, acc, consistency, ms, at }] }
   GET  /desk/review/:id/proof    -> the run as a proof is sent (lb/routes.ts proof), for Watch
   POST /desk/review/:id { clear } -> { ok, cleared }

   Clear puts the run on its boards and counts it everywhere a run
   counts, as POST /lb/submit would have, at the time it is cleared; a
   run whose typist has since turned Post my runs to the boards off is
   removed instead. Remove deletes the run and its keystroke log; the
   log's fingerprint stays, so the same log cannot be sent again. */

type Pending = {
  id: string; user_id: string; handle: string; board: string; layout: string; seed: number; start_ms: number;
  wpm: number; raw: number; acc: number; consistency: number; ms: number; chars: number; correct: number;
  proof_key: string; at: string;
};

const SELECT = `SELECT p.*, u.handle FROM lb_pending p JOIN users u ON u.id = p.user_id`;

/* How many runs wait, for GET /desk/count. Never throws. */
export async function reviewCount(env: Env): Promise<number> {
  try {
    await ensureFairness(env);
    const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM lb_pending`).first<{ n: number }>();
    return r?.n ?? 0;
  } catch { return 0; }
}

export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  await ensureFairness(env);
  const { results } = await env.DB.prepare(`${SELECT} ORDER BY p.at ASC LIMIT 200`).all<Pending>();
  const runs = (results ?? []).map((r) => ({
    id: r.id, handle: r.handle, board: r.board, layout: r.layout || null, period: periodFor(r.board, r.start_ms),
    wpm: r.wpm, raw: r.raw, acc: r.acc, consistency: r.consistency, ms: r.ms, at: r.at,
  }));
  return json({ runs }, request, env, { headers: NO_STORE });
}

async function pendingRun(env: Env, id: string): Promise<Pending> {
  await ensureFairness(env);
  const r = await env.DB.prepare(`${SELECT} WHERE p.id = ?`).bind(id).first<Pending>();
  if (!r) throw new HttpError(404, "not_found", "That run is no longer waiting.");
  return r;
}

export async function proof(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  await requireOwner(request, env, ctx);
  const r = await pendingRun(env, id);
  const obj = await env.SYNC.get(r.proof_key);
  if (!obj) throw new HttpError(404, "not_found", "That run's keystrokes are gone.");
  return json({
    board: r.board, period: periodFor(r.board, r.start_ms), handle: r.handle, seed: r.seed, text: rankedText(r.board, r.seed), prefs: 0,
    log: toBase64Url(new Uint8Array(await obj.arrayBuffer())), wpm: r.wpm, raw: r.raw, acc: r.acc,
    consistency: r.consistency, ms: r.ms, at: r.at, layout: r.layout || null,
  }, request, env, { headers: NO_STORE });
}

export async function decide(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const body = await readJsonObject(request, 256, "Too much to send.");
  if (typeof body.clear !== "boolean") throw new HttpError(400, "bad_request", "Send clear: true or clear: false.");
  const r = await pendingRun(env, id);
  /* Taken off the queue first, so two presses decide it once. */
  const gone = await env.DB.prepare(`DELETE FROM lb_pending WHERE id = ?`).bind(id).run();
  if (!gone.meta.changes) throw new HttpError(404, "not_found", "That run is no longer waiting.");
  const clear = body.clear && !(await postingOff(env, r.user_id));
  if (clear) {
    const run: AcceptedRun = {
      board: r.board, layout: r.layout, seed: r.seed, startMs: r.start_ms, nonce: r.id,
      computed: { wpm: r.wpm, raw: r.raw, acc: r.acc, consistency: r.consistency, ms: r.ms },
      chars: r.chars, correct: r.correct,
    };
    await applyRun(env, r.user_id, run, { key: r.proof_key }, Date.now());
  } else {
    try { await env.SYNC.delete(r.proof_key); } catch (e) {
      console.error("[guerillatype-api] could not delete a removed run's keystrokes", e);
    }
  }
  return json({ ok: true, cleared: clear }, request, env);
}
