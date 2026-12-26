import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { generateGroupName } from "../auth/handle.js";
import { NO_STORE, limitUser, servedPicture } from "../social/common.js";
import { ranksByHandle } from "../social/ranks.js";
import { looksByHandle } from "../social/worn.js";
import { KINDS, type CodeRow } from "../live/codes.js";
import { isQuoteBoard } from "../../../../src/assets/js/engine/ranked.js";
import { normalizeInvite, randomInvite } from "../../../../src/assets/js/social/invites.js";
import RANKED_QUOTES from "../../../../src/assets/js/engine/ranked-quotes.js";
import type { Env } from "../env.js";

/* A competition (plans/competing.md, sections 4 and 5, release 5;
   migration 0130).

   A name the site makes, a few texts, and a window. One press makes it,
   with the maker in it, and its link is ready at once: the address
   /d/<code> that a race has, since a code is one thing (live/codes.ts).

     POST /comp -> { code, name, texts, endsAt }
     POST /comp/<code>/leave -> { left }
     GET /codes/<code> -> { kind: "competition", name, maker, endsAt, open,
                            texts, people, rows, me }   (KINDS, below)

   A text is a quote with a board of its own, so a run in a competition
   is an ordinary rated run on that board: its ticket is asked for with
   the competition's code (lb/routes.ts, ticket), which puts the person
   in, and the run that stands is scored here (score) with the points the
   rating gave it. The score is the sum of a person's best points on each
   text; a tie goes to whoever reached it first. Nothing here is typed by
   a person, so nothing here needs moderating.

   The standings are one row a person, written at each run, so a read is
   50 rows however many runs there were. A person blocked either way is
   left out of the rows a signed-in asker is shown, as on a board.

   Limits: three open competitions a person. Guests, the end, and its
   marks are the next release. */

export const TEXTS = 5;
export const DAY_MS = 86_400_000;
export const OPEN_LIMIT = 3;
const SHOWN = 50;

type Comp = { code: string; maker_id: string | null; name: string; texts: string; created_at: string; ends_at: string };
type Score = { points: number; typed: number; best: string; reached_at: string | null };
type Line = { user_id: string; handle: string; points: number; typed: number; best: string; reached_at: string | null; joined_at: string; pub: number; pic: string | null; hidden: number; guest?: true; made?: true };

export const textsOf = (c: { texts: string }): string[] => {
  try { const t = JSON.parse(c.texts); return Array.isArray(t) ? t.filter((x) => typeof x === "string") : []; } catch { return []; }
};
export const bestOf = (s: { best: string } | null): Record<string, number> => {
  try { const b = s ? JSON.parse(s.best) : {}; return b && typeof b === "object" && !Array.isArray(b) ? b : {}; } catch { return {}; }
};
export const tenth = (x: number) => Math.round(x * 10) / 10;

/* Five medium quotes, no two the same, each one with a board of its own. */
export function drawTexts(): string[] {
  const pool = ((RANKED_QUOTES as unknown as Record<string, { id: string }[]>).medium ?? []).map((q) => String(q.id)).filter((id) => isQuoteBoard(id));
  const out: string[] = [];
  const pick = new Uint32Array(TEXTS * 4);
  crypto.getRandomValues(pick);
  for (const n of pick) {
    const id = pool[n % pool.length];
    if (id && !out.includes(id)) out.push(id);
    if (out.length === TEXTS) break;
  }
  return out;
}

export const findCompetition = (env: Env, code: string) =>
  env.DB.prepare(`SELECT code, maker_id, name, texts, created_at, ends_at FROM competitions WHERE code = ?`).bind(code).first<Comp>();

/* POST /comp */
export async function make(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const now = Date.now();
  const at = new Date(now).toISOString();
  const open = await env.DB.prepare(`SELECT COUNT(*) AS n FROM competitions WHERE maker_id = ? AND ends_at > ?`).bind(user.id, at).first<{ n: number }>();
  if ((open?.n ?? 0) >= OPEN_LIMIT) {
    throw new HttpError(409, "too_many", "You have three competitions open. Make another when one has ended.");
  }
  const texts = drawTexts();
  if (texts.length < TEXTS) throw new HttpError(503, "busy", "A competition could not be made just now. Try again.");
  const name = generateGroupName();
  const ends = new Date(now + DAY_MS).toISOString();
  for (let i = 0; i < 5; i++) {
    const code = randomInvite();
    try {
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO play_codes (code, kind, maker_id, guest, created_at, ends_at) VALUES (?, 'competition', ?, NULL, ?, ?)`).bind(code, user.id, at, ends),
        env.DB.prepare(`INSERT INTO competitions (code, maker_id, name, texts, created_at, ends_at) VALUES (?, ?, ?, ?, ?, ?)`).bind(code, user.id, name, JSON.stringify(texts), at, ends),
        env.DB.prepare(`INSERT INTO competition_scores (code, user_id, joined_at) VALUES (?, ?, ?)`).bind(code, user.id, at),
      ]);
      return json({ code, name, texts, endsAt: ends }, request, env, { headers: NO_STORE });
    } catch (e) {
      if (!/UNIQUE/i.test(String((e as Error)?.message || e))) throw e;
    }
  }
  throw new HttpError(503, "busy", "A competition could not be made just now. Try again.");
}

/* POST /comp/<code>/leave -> { left }: the person's row goes, and their
   score with it. Their runs stay on the quotes' own boards, as any run
   does. The maker may leave too; the competition stays for the others. */
export async function leave(request: Request, env: Env, ctx: ExecutionContext, raw: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const code = normalizeInvite(raw);
  const r = code ? await env.DB.prepare(`DELETE FROM competition_scores WHERE code = ? AND user_id = ?`).bind(code, user.id).run() : null;
  return json({ left: !!(r && r.meta.changes) }, request, env, { headers: NO_STORE });
}

/* A ticket asked for with a competition's code (lb/routes.ts): the
   competition must be open and hold this text, and neither the person
   nor its maker may have blocked the other. It puts the person in. The
   answer rides on the ticket's: the texts, and the person's best on
   each, so the page knows the next text before the run is typed. */
export async function enter(env: Env, userId: string, raw: unknown, board: string, nowMs: number) {
  const code = normalizeInvite(typeof raw === "string" ? raw : "");
  const c = code ? await findCompetition(env, code) : null;
  if (!c) throw new HttpError(404, "no_competition", "That competition is not there. It may have ended, or the link is not one the site made.");
  if (Date.parse(c.ends_at) <= nowMs) throw new HttpError(410, "competition_over", "That competition has ended.");
  const texts = textsOf(c);
  if (!texts.includes(board)) throw new HttpError(400, "wrong_text", "That text is not in this competition.");
  if (c.maker_id && c.maker_id !== userId) {
    const b = await env.DB.prepare(`SELECT 1 AS x FROM blocks WHERE (user_id = ?1 AND blocked_id = ?2) OR (user_id = ?2 AND blocked_id = ?1) LIMIT 1`)
      .bind(userId, c.maker_id).first<{ x: number }>();
    if (b) throw new HttpError(404, "no_competition", "That competition is not there. It may have ended, or the link is not one the site made.");
  }
  await env.DB.prepare(`INSERT OR IGNORE INTO competition_scores (code, user_id, joined_at) VALUES (?, ?, ?)`).bind(c.code, userId, new Date(nowMs).toISOString()).run();
  const s = await env.DB.prepare(`SELECT best FROM competition_scores WHERE code = ? AND user_id = ?`).bind(c.code, userId).first<{ best: string }>();
  return { code: c.code, texts, best: bestOf(s) };
}

/* A run that stands, with the points the rating gave it: the person's
   row keeps the best on each text, and their sum. Returns the row as it
   is now and the person's place, or null when the competition or the
   person's row is gone. Two reads and at most one write. */
export async function score(env: Env, userId: string, code: string, board: string, points: number, nowMs: number) {
  const row = await env.DB.prepare(
    `SELECT s.points, s.typed, s.best, s.reached_at, c.texts FROM competition_scores s JOIN competitions c ON c.code = s.code WHERE s.code = ? AND s.user_id = ?`,
  ).bind(code, userId).first<Score & { texts: string }>();
  if (!row) return null;
  const texts = textsOf(row);
  if (!texts.includes(board) || !(points > 0)) return null;
  const best = bestOf(row);
  let total = row.points;
  const improved = !(Number(best[board]) >= points);
  if (improved) {
    best[board] = tenth(points);
    total = tenth(texts.reduce((sum, id) => sum + (Number(best[id]) || 0), 0));
    await env.DB.prepare(`UPDATE competition_scores SET points = ?, typed = ?, best = ?, reached_at = ? WHERE code = ? AND user_id = ?`)
      .bind(total, texts.filter((id) => Number(best[id]) > 0).length, JSON.stringify(best), new Date(nowMs).toISOString(), code, userId).run();
  }
  const p = await placeIn(env, code, total);
  return { code, points: total, improved, place: p.place, of: p.of, best };
}

/* A score's place among everyone with a run in the competition, people
   with accounts and guests alike. Quiet before migration 0133, when
   there are no guests to count. */
export async function placeIn(env: Env, code: string, total: number): Promise<{ place: number; of: number }> {
  const a = await env.DB.prepare(
    `SELECT (SELECT COUNT(*) FROM competition_scores WHERE code = ?1 AND typed > 0) AS people,
            (SELECT COUNT(*) FROM competition_scores WHERE code = ?1 AND points > ?2) AS ahead`,
  ).bind(code, total).first<{ people: number; ahead: number }>();
  const g = await env.DB.prepare(
    `SELECT (SELECT COUNT(*) FROM competition_guests WHERE code = ?1 AND typed > 0) AS people,
            (SELECT COUNT(*) FROM competition_guests WHERE code = ?1 AND points > ?2) AS ahead`,
  ).bind(code, total).first<{ people: number; ahead: number }>().catch(() => null);
  return { place: 1 + (a?.ahead ?? 0) + (g?.ahead ?? 0), of: Math.max(1, (a?.people ?? 0) + (g?.people ?? 0)) };
}

/* GET /codes/<code>, for a competition. */
KINDS.competition = async (env: Env, row: CodeRow, viewerId: string | null) => {
  const c = await findCompetition(env, row.code);
  if (!c) return null;
  const maker = c.maker_id ? await env.DB.prepare(`SELECT handle FROM users WHERE id = ?`).bind(c.maker_id).first<{ handle: string }>() : null;
  const list = await env.DB.prepare(
    `SELECT s.user_id, u.handle, s.points, s.typed, s.best, s.reached_at, s.joined_at, (p.user_id IS NOT NULL) AS pub, COALESCE(u.pic, p.pic) AS pic,
            ${viewerId ? `EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?2 AND b.blocked_id = s.user_id) OR (b.user_id = s.user_id AND b.blocked_id = ?2))` : `0`} AS hidden
       FROM competition_scores s JOIN users u ON u.id = s.user_id
       LEFT JOIN public_profiles p ON p.user_id = s.user_id
      WHERE s.code = ?1
      ORDER BY s.points DESC, s.reached_at IS NULL, s.reached_at, s.joined_at
      LIMIT ${SHOWN}`,
  ).bind(...(viewerId ? [c.code, viewerId] : [c.code])).all<Line>();
  const all = list.results ?? [];
  /* Guests (release 6): a codename made for the visit, no picture and
     no rank, among the others by the same order. Quiet before their
     table is there. */
  const guests = await env.DB.prepare(
    `SELECT mark, handle, points, typed, reached_at, joined_at FROM competition_guests WHERE code = ? ORDER BY points DESC, reached_at IS NULL, reached_at, joined_at LIMIT ${SHOWN}`,
  ).bind(c.code).all<{ mark: string; handle: string; points: number; typed: number; reached_at: string | null; joined_at: string }>().catch(() => ({ results: [] }));
  const seen = [
    ...all.filter((r) => !r.hidden),
    /* The guest who made it, by the mark its code keeps; the mark itself is never sent. */
    ...(guests.results ?? []).map(({ mark, ...r }): Line => ({ ...r, user_id: "", best: "{}", pub: 0, pic: null, hidden: 0, guest: true, ...(!c.maker_id && row.guest && mark === row.guest ? { made: true as const } : {}) })),
  ].sort((x, y) => y.points - x.points || Number(!x.reached_at) - Number(!y.reached_at) || String(x.reached_at || "").localeCompare(String(y.reached_at || "")) || x.joined_at.localeCompare(y.joined_at)).slice(0, SHOWN);
  const ranks = await ranksByHandle(env, seen.filter((r) => !r.guest).map((r) => r.handle), true).catch(() => new Map<string, number>());
  /* The asker's own row, also when it is past the rows shown. */
  const mine = !viewerId ? null : all.find((r) => r.user_id === viewerId)
    ?? (all.length < SHOWN ? null : await env.DB.prepare(`SELECT points, typed, best FROM competition_scores WHERE code = ? AND user_id = ?`).bind(c.code, viewerId).first<{ points: number; typed: number; best: string }>());
  /* What each shown person wears, and their body (social/worn.ts), so
     that the stand at the end draws them as they are: sent only with a
     picture, and nothing for a person who shows nothing. */
  const looks = await looksByHandle(env, seen.filter((r) => !r.guest && r.pub).map((r) => r.handle)).catch(() => null);
  let place = 0;
  const rows = seen.map((r, i) => {
    /* A place is given only to a score; people level on points share it. */
    if (r.typed > 0 && (i === 0 || seen[i - 1]!.points !== r.points)) place = i + 1;
    return {
      handle: r.handle, pic: r.pub ? servedPicture(r.pic, r.handle) : null, rank: ranks.get(r.handle) ?? 0,
      points: r.points, typed: r.typed, place: r.typed > 0 ? place : 0,
      ...(looks && r.pub && looks.worn.get(r.handle) ? { worn: looks.worn.get(r.handle) } : {}),
      ...(looks && r.pub && looks.body.get(r.handle) ? { body: looks.body.get(r.handle) } : {}),
      ...(r.guest ? { guest: true } : {}), ...(r.made ? { made: true } : {}), ...(!r.guest && r.user_id === viewerId ? { you: true } : {}),
    };
  });
  const hiddenMaker = !!(c.maker_id && all.some((r) => r.hidden && r.user_id === c.maker_id));
  return {
    name: c.name, maker: maker && !hiddenMaker ? maker.handle : null, mine: !!viewerId && viewerId === c.maker_id,
    /* Made with no account: its maker is a guest among its rows. */
    ...(c.maker_id ? {} : { visitor: true }),
    endsAt: c.ends_at, open: Date.parse(c.ends_at) > Date.now(),
    texts: textsOf(c), people: seen.length, rows,
    me: mine ? { points: mine.points, typed: mine.typed, best: bestOf(mine) } : null,
  };
};
