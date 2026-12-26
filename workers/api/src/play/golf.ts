import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { b64url, nowIso } from "../crypto.js";
import { generateHandle } from "../auth/handle.js";
import { NO_STORE, limitClient, limitUser, readJsonObject, servedPicture, userIdByHandle } from "../social/common.js";
import { areFriends, blockedEitherWay, prefsOf, putNotice } from "../social/inbox.js";
import { ranksByHandle } from "../social/ranks.js";
import { readNote, signNote, spendVisit, type VisitRule } from "../guests/rules.js";
import { guestMark, readGuest, signGuest, type GuestToken } from "../live/guest-token.js";
import { KINDS, type CodeRow } from "../live/codes.js";
import { judgeOf } from "../judge.js";
import { checkRound, readLog } from "../../../../src/assets/js/games/game-check.js";
import { HOLES, course, replayGolf } from "../../../../src/assets/js/games/golf-rules.js";
import { seeded } from "../../../../src/assets/js/games/ciphers-rules.js";
import { golfShortPool } from "../../../../src/assets/js/games/pools.js";
import { normalizeInvite, randomInvite } from "../../../../src/assets/js/social/invites.js";
import PROVERBS from "../../../../src/data/proverbs.json";
import type { Env } from "../env.js";

/* A golf match by a link (plans/golf-match.md, release G1; migration 0132).

   Nine holes drawn from a seed, the same for two to four people. Each
   plays them once, in their own time, within seven days, and the fewest
   strokes win. Its address is /d/<code>, as a race's is (live/codes.ts).

     POST /golf { again?, check? } -> { code, endsAt, token?, handle? }
       Makes a match. `again` is the code of a match the maker has
       finished: everybody with an account who finished it too is told.
       Signed out, the visit is given a codename and a token.
     GET /golf -> { matches: [{ code, endsAt, open, done, others, played }] }
       The ones an account made or has a round in, the newest first.
     POST /golf/<code>/ask { friend } -> { asked }
       Tells a friend of a match the person made or has a round in.
     POST /golf/<code>/start { token?, note?, check? }
         -> { seed, begunAt, others, token?, handle?, note? }
       The one round a person has in it. Asked again, it is the same round,
       since a round broken off is gone on with. `others` is each finished
       round's nine holes, for the balls that lie on them.
     POST /golf/<code>/card { log, claimed, token?, note? } -> { accepted, reason?, match? }
       The finished round, played again here on the game's own rules, as a
       board's is (games/game-check.js). `match` is the whole card.
     POST /golf/<code>/see { token } -> the match, as a guest who has
       finished a round may see it.
     POST /golf/<code>/leave {} -> { left }
       Takes the person's round out; with nobody else's in it, a match its
       maker leaves is gone.
     GET /codes/<code> -> { kind: "golf", maker, mine, endsAt, open, full,
                            shown, rows, me }   (KINDS, below)

   Strokes are shown to somebody with a finished round, and to all once the
   match has ended: told before they play, they would know how safely to
   type. Until then a row says only that its round is finished.

   A guest is racing's guest (live/guest-token.ts). Nothing is written of a
   guest's round until they send it, so a guest who only plays is not in the
   match and takes no place in it.

   No match is on a list, and nothing in one is typed by a person. */

export const DAYS = 7;
export const MOST = 4;
export const OPEN_LIMIT = 10;
export const KEPT_DAYS = 30;
const LISTED = 10;
const DAY_MS = 86_400_000;
const MAX_BODY = 96 * 1024;
export const MAKE_RULE: VisitRule = { kind: "golf_make", free: 10, most: 60, again: "press Make again", refusal: "No more matches can be made from this network today without an account. Sign in to make one." };
export const JOIN_RULE: VisitRule = { kind: "golf_guest", free: 40, most: 200, again: "press Start again", refusal: "No more guests can play from this network today. Sign in to play in this match." };
const POOL = golfShortPool(PROVERBS);

type Match = { code: string; seed: number; from_code: string | null; maker_id: string | null; guest: string | null; created_at: string; ends_at: string };
type Round = { who: string; user_id: string | null; handle: string; guest: number; begun_at: string; in_at: string | null; strokes: string | null; over: number | null; pic: string | null; pub: number; hidden: number };
type Note = { c: string; g: string; i: number };
type Me = { who: string; user: string | null; handle: string; guest: GuestToken | null };

const gone = () => new HttpError(404, "no_match", "That match is not there. It may have ended, or the link is not one the site made.");
const ended = () => new HttpError(410, "match_over", "That match has ended.");
const full = () => new HttpError(409, "match_full", "Four people have played this match. Make another.");
const badTicket = () => new HttpError(400, "bad_ticket", "This round was not accepted. Open the match again.");

const findMatch = (env: Env, code: string) =>
  env.DB.prepare(`SELECT m.code, m.seed, m.from_code, p.maker_id, p.guest, p.created_at, p.ends_at FROM golf_matches m JOIN play_codes p ON p.code = m.code WHERE m.code = ?`).bind(code).first<Match>();

/* The match a code names, for this person: gone where either of them and
   its maker has blocked the other. */
async function matchFor(env: Env, raw: string, userId: string | null): Promise<Match> {
  const code = normalizeInvite(raw);
  const m = code ? await findMatch(env, code) : null;
  if (!m || (userId && m.maker_id && m.maker_id !== userId && (await blockedEitherWay(env, userId, m.maker_id)))) throw gone();
  return m;
}

const freshGuest = async (code: string, endsAt: string): Promise<{ g: GuestToken; mark: string }> => {
  const id = b64url(crypto.getRandomValues(new Uint8Array(9)));
  return { g: { r: code, id, h: generateHandle(), exp: Date.parse(endsAt) + DAY_MS }, mark: await guestMark(id) };
};

/* Every round, in the order of the card: finished ones first, the fewest
   strokes first, and those who are level by when they finished, which
   breaks no tie and only keeps the order still. */
async function roundsOf(env: Env, code: string, viewerId: string | null): Promise<Round[]> {
  const r = await env.DB.prepare(
    `SELECT r.who, r.user_id, COALESCE(u.handle, r.handle) AS handle, (r.user_id IS NULL) AS guest, r.begun_at, r.in_at, r.strokes, r.over,
            COALESCE(u.pic, p.pic) AS pic, (p.user_id IS NOT NULL) AS pub,
            EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?2 AND b.blocked_id = r.user_id) OR (b.user_id = r.user_id AND b.blocked_id = ?2)) AS hidden
       FROM golf_rounds r LEFT JOIN users u ON u.id = r.user_id LEFT JOIN public_profiles p ON p.user_id = r.user_id
      WHERE r.code = ?1
      ORDER BY r.over IS NULL, r.over, r.in_at, r.begun_at`,
  ).bind(code, viewerId ?? "").all<Round>();
  return r.results ?? [];
}
const holesOf = (r: Round) => (r.strokes ?? "").split(",").map(Number);

/* The match as `who` may see it. */
async function matchView(env: Env, m: Match, who: string | null, viewerId: string | null) {
  const all = await roundsOf(env, m.code, viewerId);
  const rows = all.filter((r) => !r.hidden);
  const open = Date.parse(m.ends_at) > Date.now();
  const mine = who ? all.find((r) => r.who === who) : undefined;
  const shown = !open || !!mine?.in_at;
  const ranks = await ranksByHandle(env, rows.filter((r) => !r.guest).map((r) => r.handle), true).catch(() => new Map<string, number>());
  const maker = m.maker_id ? await env.DB.prepare(`SELECT handle FROM users WHERE id = ?`).bind(m.maker_id).first<{ handle: string }>() : null;
  let place = 0;
  return {
    code: m.code, maker: maker?.handle ?? null, mine: m.maker_id ? viewerId === m.maker_id : !!who && who === "g:" + m.guest,
    endsAt: m.ends_at, open, full: all.length >= MOST, shown,
    rows: rows.map((r, i) => {
      const done = r.in_at !== null;
      if (done && (i === 0 || rows[i - 1]!.over !== r.over)) place = i + 1;
      return {
        handle: r.handle, pic: r.pub ? servedPicture(r.pic, r.handle) : null, rank: ranks.get(r.handle) ?? 0, done,
        ...(shown && done ? { place, over: r.over, holes: holesOf(r) } : {}),
        ...(r.guest ? { guest: true } : {}), ...(r.who === who ? { you: true } : {}),
      };
    }),
    me: mine ? { begunAt: mine.begun_at, done: mine.in_at !== null } : null,
  };
}

/* Who is asking: the account, or the visit whose token this is. */
async function asker(request: Request, env: Env, ctx: ExecutionContext): Promise<{ id: string; handle: string } | null> {
  const s = await authenticate(request, env, ctx);
  if (s) await limitUser(env, s.user.id); else await limitClient(env, request);
  return s ? { id: s.user.id, handle: s.user.handle } : null;
}
async function guestOf(env: Env, token: unknown, code: string): Promise<Me | null> {
  const g = await readGuest(env, token, code);
  return g ? { who: "g:" + (await guestMark(g.id)), user: null, handle: g.h, guest: g } : null;
}

/* POST /golf */
async function make(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await asker(request, env, ctx);
  const body = await readJsonObject(request, 8192, "That is too much to send.");
  const now = Date.now(), at = new Date(now).toISOString(), ends = new Date(now + DAYS * DAY_MS).toISOString();
  let tell: string[] = [], from: string | null = null;
  if (user) {
    const open = await env.DB.prepare(`SELECT COUNT(*) AS n FROM play_codes WHERE maker_id = ? AND kind = 'golf' AND ends_at > ?`).bind(user.id, at).first<{ n: number }>();
    if ((open?.n ?? 0) >= OPEN_LIMIT) throw new HttpError(409, "too_many", `You have ${OPEN_LIMIT} matches open. Make another when one has ended.`);
    if (body.again !== undefined) {
      const m = await matchFor(env, String(body.again), user.id);
      const rounds = await roundsOf(env, m.code, user.id);
      if (!rounds.some((r) => r.who === user.id && r.in_at)) throw gone();
      from = m.code;
      for (const r of rounds) if (r.user_id && r.user_id !== user.id && r.in_at && !r.hidden && (await prefsOf(env, r.user_id)).duels) tell.push(r.user_id);
    }
  } else {
    await spendVisit(env, request, MAKE_RULE, body.check);
  }
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
  for (let i = 0; i < 5; i++) {
    const code = randomInvite();
    const visit = user ? null : await freshGuest(code, ends);
    try {
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO play_codes (code, kind, maker_id, guest, created_at, ends_at) VALUES (?, 'golf', ?, ?, ?, ?)`).bind(code, user ? user.id : null, visit ? visit.mark : null, at, ends),
        env.DB.prepare(`INSERT INTO golf_matches (code, seed, from_code) VALUES (?, ?, ?)`).bind(code, seed, from),
      ]);
    } catch (e) {
      if (!/UNIQUE/i.test(String((e as Error)?.message || e))) throw e;
      continue;
    }
    for (const to of tell) await putNotice(env, to, user!.id, "golf_ask", { handle: user!.handle, again: true }, code);
    return json({ code, endsAt: ends, ...(visit ? { token: await signGuest(env, visit.g), handle: visit.g.h } : {}) }, request, env, { headers: NO_STORE });
  }
  throw new HttpError(503, "busy", "A match could not be made just now. Try again.");
}

/* GET /golf */
async function mine(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const list = await env.DB.prepare(
    `SELECT p.code, p.ends_at, r.in_at, (SELECT COUNT(*) FROM golf_rounds x WHERE x.code = p.code AND x.in_at IS NOT NULL) AS played,
            (SELECT GROUP_CONCAT(COALESCE(u.handle, o.handle)) FROM golf_rounds o LEFT JOIN users u ON u.id = o.user_id WHERE o.code = p.code AND o.who != ?1
               AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?1 AND b.blocked_id = o.user_id) OR (b.user_id = o.user_id AND b.blocked_id = ?1))) AS others
       FROM play_codes p JOIN golf_matches m ON m.code = p.code LEFT JOIN golf_rounds r ON r.code = p.code AND r.who = ?1
      WHERE p.maker_id = ?1 OR r.who IS NOT NULL ORDER BY p.created_at DESC LIMIT ${LISTED}`,
  ).bind(user.id).all<{ code: string; ends_at: string; in_at: string | null; played: number; others: string | null }>();
  const now = nowIso();
  return json({
    matches: (list.results ?? []).map((r) => ({ code: r.code, endsAt: r.ends_at, open: r.ends_at > now, done: r.in_at !== null, others: r.others ? r.others.split(",") : [], played: r.played })),
  }, request, env, { headers: NO_STORE });
}

/* POST /golf/<code>/ask */
async function ask(request: Request, env: Env, ctx: ExecutionContext, raw: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 1024, "That is too much to send.");
  const m = await matchFor(env, raw, user.id);
  if (Date.parse(m.ends_at) <= Date.now()) throw ended();
  const rounds = await roundsOf(env, m.code, user.id);
  if (m.maker_id !== user.id && !rounds.some((r) => r.who === user.id)) throw gone();
  if (rounds.length >= MOST) throw full();
  const to = typeof body.friend === "string" ? await userIdByHandle(env, body.friend) : null;
  if (!to || to === user.id || !(await areFriends(env, user.id, to)) || (await blockedEitherWay(env, user.id, to))) throw new HttpError(404, "not_friend", "You can ask only a friend.");
  if (!(await prefsOf(env, to)).duels) throw new HttpError(409, "off", "They have duels turned off.");
  /* Asked once for each match, however often it is pressed. */
  const had = await env.DB.prepare(`SELECT 1 FROM notices WHERE user_id = ? AND kind = 'golf_ask' AND ref = ?`).bind(to, m.code).first();
  if (!had) await putNotice(env, to, user.id, "golf_ask", { handle: user.handle }, m.code);
  return json({ asked: true }, request, env, { headers: NO_STORE });
}

/* POST /golf/<code>/start */
async function start(request: Request, env: Env, ctx: ExecutionContext, raw: string): Promise<Response> {
  const user = await asker(request, env, ctx);
  const body = await readJsonObject(request, 8192, "That is too much to send.");
  const m = await matchFor(env, raw, user ? user.id : null);
  const now = Date.now(), at = new Date(now).toISOString();
  if (Date.parse(m.ends_at) <= now) throw ended();
  const out: Record<string, unknown> = { seed: m.seed };
  let who: string;
  if (user) {
    who = user.id;
    /* A place is taken by one statement, so that of two at once for the
       last of them only one has it. */
    await env.DB.prepare(
      `INSERT INTO golf_rounds (code, who, user_id, begun_at) SELECT ?1, ?2, ?2, ?3 WHERE (SELECT COUNT(*) FROM golf_rounds WHERE code = ?1) < ${MOST} ON CONFLICT DO NOTHING`,
    ).bind(m.code, who, at).run();
    const row = await env.DB.prepare(`SELECT begun_at, in_at FROM golf_rounds WHERE code = ? AND who = ?`).bind(m.code, who).first<{ begun_at: string; in_at: string | null }>();
    if (!row) throw full();
    if (row.in_at) throw new HttpError(409, "played", "You have played this match.");
    out.begunAt = row.begun_at;
  } else {
    let me = await guestOf(env, body.token, m.code);
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n, SUM(who = ?2) AS mine FROM golf_rounds WHERE code = ?1`).bind(m.code, me ? me.who : "").first<{ n: number; mine: number | null }>();
    if (n?.mine) throw new HttpError(409, "played", "You have played this match.");
    if ((n?.n ?? 0) >= MOST) throw full();
    /* The guest who made it came by Make, and is not counted twice. */
    if (!me) {
      await spendVisit(env, request, JOIN_RULE, body.check);
      const { g, mark } = await freshGuest(m.code, m.ends_at);
      me = { who: "g:" + mark, user: null, handle: g.h, guest: g };
    }
    who = me.who;
    const had = await readNote<Note>(env, "golf", body.note);
    const i = had && had.c === m.code && had.g === who ? had.i : now;
    Object.assign(out, {
      begunAt: new Date(i).toISOString(), token: await signGuest(env, me.guest!), handle: me.handle,
      note: await signNote(env, "golf", { c: m.code, g: who, i }, Date.parse(m.ends_at) - now, now),
    });
  }
  const rounds = await roundsOf(env, m.code, user ? user.id : null);
  out.others = rounds.filter((r) => r.who !== who && r.in_at && !r.hidden)
    .map((r) => ({ handle: r.handle, pic: r.pub ? servedPicture(r.pic, r.handle) : null, holes: holesOf(r), ...(r.guest ? { guest: true } : {}) }));
  return json(out, request, env, { headers: NO_STORE });
}

/* POST /golf/<code>/card */
async function card(request: Request, env: Env, ctx: ExecutionContext, raw: string): Promise<Response> {
  const user = await asker(request, env, ctx);
  const body = await readJsonObject(request, MAX_BODY, "That round is too long to send.");
  const m = await matchFor(env, raw, user ? user.id : null);
  const now = Date.now(), at = new Date(now).toISOString();
  if (Date.parse(m.ends_at) <= now) throw ended();
  let who: string, begun: number, me: Me | null = null;
  if (user) {
    who = user.id;
    const row = await env.DB.prepare(`SELECT begun_at, in_at FROM golf_rounds WHERE code = ? AND who = ?`).bind(m.code, who).first<{ begun_at: string; in_at: string | null }>();
    if (!row) throw badTicket();
    if (row.in_at) return json({ accepted: true, match: await matchView(env, m, who, who) }, request, env, { headers: NO_STORE });
    begun = Date.parse(row.begun_at);
  } else {
    me = await guestOf(env, body.token, m.code);
    const note = await readNote<Note>(env, "golf", body.note);
    if (!me || !note || note.c !== m.code || note.g !== me.who) throw badTicket();
    who = me.who; begun = note.i;
  }
  const refuse = (reason: string) => json({ accepted: false, reason }, request, env, { headers: NO_STORE });
  const log = body.log as { v?: number } | null;
  const v = checkRound({ board: "golf-short", seed: m.seed, log, claimed: body.claimed, pools: { golfShort: POOL }, wallMs: now - begun, issuedAt: begun, limits: judgeOf(env).game });
  if (!v.ok) return refuse(v.reason || "rejected");
  const events = (readLog(log) as [number, string, string][]).map(([t, k]) => [t, k] as [number, string]);
  const played = replayGolf({ holes: course(POOL, seeded(m.seed >>> 0)), events, held: !((log?.v ?? 0) >= 2) });
  if (played.holes !== HOLES) return refuse("not_finished");
  const strokes = (played.card as number[]).join(",");
  let first = false;
  if (user) {
    const r = await env.DB.prepare(`UPDATE golf_rounds SET in_at = ?, strokes = ?, over = ? WHERE code = ? AND who = ? AND in_at IS NULL`).bind(at, strokes, played.over, m.code, who).run();
    first = !!r.meta.changes;
  } else {
    const r = await env.DB.prepare(
      `INSERT INTO golf_rounds (code, who, handle, begun_at, in_at, strokes, over) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7 WHERE (SELECT COUNT(*) FROM golf_rounds WHERE code = ?1) < ${MOST} ON CONFLICT DO NOTHING`,
    ).bind(m.code, who, me!.handle, new Date(begun).toISOString(), at, strokes, played.over).run();
    first = !!r.meta.changes;
    if (!first && !(await env.DB.prepare(`SELECT 1 FROM golf_rounds WHERE code = ? AND who = ?`).bind(m.code, who).first())) throw full();
  }
  /* Everyone with an account who has finished is told, once for each
     round after theirs, and the maker whether they have or not. */
  if (first) await tellPlayed(env, m, who, user ? user.handle : me!.handle, user ? user.id : null).catch((e) => console.error("[golf] telling of a round failed", e));
  return json({ accepted: true, match: await matchView(env, m, who, user ? user.id : null) }, request, env, { headers: NO_STORE });
}

async function tellPlayed(env: Env, m: Match, who: string, handle: string, userId: string | null) {
  const rounds = await roundsOf(env, m.code, userId);
  const to = new Set(rounds.filter((r) => r.user_id && r.in_at && r.who !== who && !r.hidden).map((r) => r.user_id!));
  if (m.maker_id && m.maker_id !== userId) to.add(m.maker_id);
  for (const id of to) {
    if (!(await prefsOf(env, id)).duels) continue;
    /* A notice has a sender: the one who played, or, for a guest, who has
       no account, the person told. The words name the codename. */
    await putNotice(env, id, userId ?? id, "golf_in", { handle, ...(userId ? {} : { guest: true }) }, m.code);
  }
}

/* POST /golf/<code>/see */
async function see(request: Request, env: Env, raw: string): Promise<Response> {
  await limitClient(env, request);
  const body = await readJsonObject(request, 8192, "That is too much to send.");
  const m = await matchFor(env, raw, null);
  const me = await guestOf(env, body.token, m.code);
  return json({ kind: "golf", ...(await matchView(env, m, me ? me.who : null, null)) }, request, env, { headers: NO_STORE });
}

/* POST /golf/<code>/leave */
async function leave(request: Request, env: Env, ctx: ExecutionContext, raw: string): Promise<Response> {
  const user = await asker(request, env, ctx);
  const body = await readJsonObject(request, 8192, "That is too much to send.");
  const m = await matchFor(env, raw, user ? user.id : null);
  const who = user ? user.id : (await guestOf(env, body.token, m.code))?.who;
  if (!who) throw badTicket();
  const r = await env.DB.prepare(`DELETE FROM golf_rounds WHERE code = ? AND who = ?`).bind(m.code, who).run();
  const made = user ? m.maker_id === user.id : who === "g:" + m.guest;
  if (made) await env.DB.prepare(`DELETE FROM play_codes WHERE code = ?1 AND kind = 'golf' AND NOT EXISTS (SELECT 1 FROM golf_rounds WHERE code = ?1)`).bind(m.code).run();
  return json({ left: made || !!r.meta.changes }, request, env, { headers: NO_STORE });
}

/* GET /codes/<code>, for a golf match. */
KINDS.golf = async (env: Env, row: CodeRow, viewerId: string | null) => {
  const m = await matchFor(env, row.code, viewerId).catch(() => null);
  return m ? matchView(env, m, viewerId, viewerId) : null;
};

export async function route(request: Request, env: Env, ctx: ExecutionContext, pathname: string): Promise<Response | null> {
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] !== "golf" || parts.length > 3 || parts.length === 2) return null;
  if (request.method === "GET" && parts.length === 1) return mine(request, env, ctx);
  if (request.method !== "POST") return null;
  assertTrustedOrigin(request, env);
  if (parts.length === 1) return make(request, env, ctx);
  const code = decodeURIComponent(parts[1]!);
  switch (parts[2]) {
    case "ask": return ask(request, env, ctx, code);
    case "start": return start(request, env, ctx, code);
    case "card": return card(request, env, ctx, code);
    case "see": return see(request, env, code);
    case "leave": return leave(request, env, ctx, code);
    default: return null;
  }
}

/* The hourly sweep: 30 days after a match ends it goes whole, with its
   rounds. Quiet before the migration. */
export async function sweepGolf(env: Env, nowMs = Date.now()): Promise<number> {
  const r = await env.DB.prepare(`DELETE FROM play_codes WHERE kind = 'golf' AND ends_at < ?`).bind(new Date(nowMs - KEPT_DAYS * DAY_MS).toISOString()).run().catch(() => null);
  return r?.meta?.changes ?? 0;
}
