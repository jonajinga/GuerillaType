import { notePresence } from "../live/online.js";
import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { ensureStars } from "../lb/stars-table.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS, nowIso, randomToken } from "../crypto.js";
import { limitUser, readJsonObject, userIdByHandle } from "./common.js";
import { isPhrase } from "../../../../src/assets/js/social/phrases.js";
import { picturesFor } from "./pictures.js";
import { noticeState } from "./group-races.js";
import { giftNotices } from "./gifts.js";
import { bracketNotice } from "./bracket.js";
import { relayNotice } from "./relay.js";
import { isOwner, unreadCount } from "../messages/routes.js";
import { clearHeld, pushNotice } from "../push/send.js";
import { welcomeFor } from "./welcome.js";
import { markPrefsWritten, prefsWritten } from "./defaults.js";
import { ownerFriendDispatch } from "../../../../src/assets/js/social/welcome.js";
import type { Env } from "../env.js";

/* The inbox (release 35; plans/boards.md, R1 to R10, and release 39's
   Limits).

   What can arrive, and from whom:
   - a race notice: someone raced a run you shared, and pressed "Tell
     <your handle>" at the end (R3, R5). Only a run that names you can
     bring one, so only someone holding such a link can send it, and only
     while your public page is on. Anybody may send one, friend or not;
     the inbox names the sender only while you are friends and calls
     anyone else "Someone" (R4). It holds two speeds and an accuracy:
     nothing anybody wrote.
   - a reaction: a friend sends back one phrase of the site's list
     (social/phrases.js) on a race notice or a duel's result (R6).
   - a run: a friend sent you one of their runs to beat (R9). Nothing
     sends one now: the button left in release 402. The kind stays for
     the notices still kept, and `runs` in the switches for older pages.
   - a duel: a friend asks you to type a fresh text the site picks; and a
     duel's result, once both have typed it (duels.ts). A handicap duel
     (release 58) asks you to accept the handicap first, and if you
     decline, the one who asked gets a notice that says only that.
   - a group race: the person who made a group you are in started a race
     (group-races.ts, release 41e). It needs no switch, as an ask does:
     the race waits on the Group race page either way.
   - a reply: the site's owner replied to a message you sent from the
     contact form (messages/routes.ts, release 46). One notice a thread,
     shown while the thread is yours; it needs no switch either.
   - a suggestion: a friend suggests a book, a quote, a poem, a shelf, a
     theme or a test from the site (suggest.ts, release 57), held as the
     site's own id for it.
   - a post on the board changed: its status, or an update from the
     owner (board/routes.ts, release 48). It reaches the post's followers
     while their switch, Posts you follow, is on (on by default, 48.6 A),
     and always the signed-in senders of the messages behind it. One
     notice a post, which the newest change replaces, shown while the
     post is there.
   - a shared achievement: you and a friend earned one together
     (shared.ts, release 62), from a duel the friend finished while you
     were away, or from a book you type together. It holds the
     achievement's id from the site's own list and needs no switch: it
     comes only from what the two of you did. It shows while you are
     friends; the achievement itself stays in Stats either way.

   - a new message on the desk (release 77; plans/boards.md, "Release
     77, the desk designed again", the owner's notes): only the account
     in OWNER_ACCOUNT gets one, for each new message sent from the
     contact page and each answer in a thread (messages/routes.ts,
     noticeOwner). One notice a thread, which the newest replaces, shown
     while the thread is there, and seen once the owner opens the thread
     on the desk. It holds the topic and the reference, never the words,
     and needs no switch.

   - the welcome (22 November 2026, social/welcome.ts): one dispatch,
     once, when the account is made, from the account itself, in the
     site's own words, with the owner's handle in its last lines

   - friends with the owner (22 November 2026, social/owner-friend.ts):
     one dispatch, once, to each account made before that day, from the
     owner, saying the two are now friends, in the owner's words
     (social/welcome.js). It shows only while the two are friends, and
     no notification is sent for it.

   - a friend request (release 83, social/friend-asks.ts): someone
     pressed Add friend on your handle. It names them, since asking is
     their own choice to be known to you, with their picture by the rule
     of release 41b, and shows Accept and Decline. It shows while their
     follow stands and you have not returned it, so it goes on its own
     once you answer, they withdraw, or either blocks the other. It needs
     no switch: one person can send you one at most once in 30 days, and
     a block stops them.

   - a trade (the Trading Post, social/trading-post.ts): an offer on
     your listing, a counter to your offer, or a trade finished by the
     other side. It names the other trader, whose codename the listing
     or the offer already showed you, and holds only what is said and
     the listed item's id. It has its own switch, Trading Post (0066),
     on to begin with; turned off, the trade still happens and only
     its dispatch is not made.

   - a thing on your wishlist (social/wishlist.ts): someone listed one in
     Trades that you may see. Once for each thing, and it holds the
     thing's id and what is wanted, never who listed it. It shows while
     the listing is open, and has its own switch (0118), on to begin with.

   - a gift from a friend, and word of one you gave (social/gifts.ts):
     thanks, or a right guess at a secret one. A secret present shows
     nothing of what it is before it is opened, nor of who gave it until
     the name is shown. Gifts have their own switch (0117), which stops
     the gift itself, so nothing arrives unannounced.

   - a gift exchange (social/exchanges.ts): an invitation from a friend,
     while it waits for an answer, and then word from the exchange itself,
     which names nobody: the names are drawn, yours has changed, it is
     off, or it has opened. The gifts switch keeps a person from being
     invited at all.

   Every switch is the recipient's, on the Inbox page (R10). Race
   notices start on, because a notice reaches only its recipient and
   publishes nothing (the owner's exception of 14 November 2026); the
   rest start off. A notice that a switch, a block or a closed public
   page stops is dropped without a word to its sender, so a stranger
   learns nothing from sending one. A friend is told when the other
   has a kind turned off, since the two already follow each other.

   Limits: one account may send at most 20 notices a UTC day (release
   39, Limits), and every notice is deleted 30 days after it was made
   (src/sweep.ts). Blocking deletes every notice between the two, both
   ways, and every duel (social/routes.ts block). */

export const DAILY_SENDS = 20;
export const NOTICE_TTL_DAYS = 30;
const MAX_NOTICES = 200;
const MAX_WPM = 400;

export const KINDS = ["race", "reaction", "run", "duel", "duel_result", "phrase", "group_invite", "partner_ask", "book_ask", "group_race", "message", "suggest", "duel_declined", "board", "shared", "bracket", "relay", "desk", "friend_ask", "lb_reset", "open_duel", "open_duel_taken", "open_duel_more", "live_duel", "welcome", "owner_friend", "trade", "wish", "gift", "gift_news", "exchange", "chat", "letter", "daily_race", "past_race", "play_ask", "camp_keeper"] as const;
export type Kind = typeof KINDS[number];

/* Asks that wait for an answer elsewhere: an invitation to a group, an
   ask to be study partners, and an ask to type a book together. The ask
   itself lives in its own table and is answered on its own page; the
   notice only points there, so the person asked hears of it. It needs
   no switch, since the ask waits whether or not the notice is shown, and
   it comes only from a friend. A notice shows only while its ask still
   stands (STANDING), so answering, withdrawing or closing needs no
   second write here; the sweep deletes it after 30 days like any other.

   A group race's notice (release 41e, social/group-races.ts) stands the
   same way, while the race is there and you are in its group. It is
   one notice for the whole race, and shows the race's state as it is
   now: open, typed or ended.

   Word that a camp is yours to keep (social/groups.ts, passOnStatements)
   stands while it is. It is from nobody: its sender is the person told,
   so it does not say who left.

   A bracket's notice and a relay's (release 68, social/bracket.ts and
   relay.ts) stand the same way, while the bracket or relay is there and
   you are in its group. Each is one notice, which comes back unread when
   a duel of the bracket, or a part of the relay, is yours to type. */
export const ASK_KINDS = ["group_invite", "partner_ask", "book_ask"] as const;
const STANDING = `(n.kind NOT IN ('group_invite', 'partner_ask', 'book_ask', 'group_race', 'message', 'board', 'bracket', 'relay', 'desk', 'friend_ask', 'owner_friend', 'wish', 'gift', 'exchange', 'camp_keeper')
  OR (n.kind = 'camp_keeper' AND EXISTS (SELECT 1 FROM friend_groups kg WHERE kg.id = n.ref AND kg.owner_id = n.user_id))
  OR (n.kind = 'exchange' AND EXISTS (SELECT 1 FROM exchanges ex JOIN exchange_people ep ON ep.exchange_id = ex.id
        WHERE ex.id = n.ref AND ep.user_id = n.user_id AND (n.data NOT LIKE '%"invite"%' OR (ep.joined = 0 AND ex.state = 'open'))))
  OR (n.kind = 'gift' AND EXISTS (SELECT 1 FROM gifts gi WHERE gi.id = n.ref AND gi.to_id = n.user_id))
  OR (n.kind = 'group_invite' AND EXISTS (SELECT 1 FROM group_members gm
        WHERE gm.group_id = n.ref AND gm.user_id = n.user_id AND gm.joined = 0))
  OR (n.kind = 'partner_ask' AND EXISTS (SELECT 1 FROM study_partners sp
        WHERE sp.a_id = n.from_id AND sp.b_id = n.user_id AND sp.joined = 0))
  OR (n.kind = 'book_ask' AND EXISTS (SELECT 1 FROM book_pairs bp
        WHERE bp.id = n.ref AND bp.b_id = n.user_id AND bp.joined = 0))
  OR (n.kind = 'group_race' AND EXISTS (SELECT 1 FROM group_races gr JOIN group_members gm ON gm.group_id = gr.group_id
        WHERE gr.id = n.ref AND gm.user_id = n.user_id AND gm.joined = 1))
  OR (n.kind = 'bracket' AND EXISTS (SELECT 1 FROM brackets br JOIN group_members gm ON gm.group_id = br.group_id
        WHERE br.id = n.ref AND gm.user_id = n.user_id AND gm.joined = 1))
  OR (n.kind = 'relay' AND EXISTS (SELECT 1 FROM relays rl JOIN group_members gm ON gm.group_id = rl.group_id
        WHERE rl.id = n.ref AND gm.user_id = n.user_id AND gm.joined = 1))
  OR (n.kind = 'message' AND EXISTS (SELECT 1 FROM messages m WHERE m.id = n.ref AND m.user_id = n.user_id))
  OR (n.kind = 'desk' AND EXISTS (SELECT 1 FROM messages m WHERE m.id = n.ref))
  OR (n.kind = 'friend_ask' AND EXISTS (SELECT 1 FROM follows fa WHERE fa.user_id = n.from_id AND fa.follows_id = n.user_id)
        AND NOT EXISTS (SELECT 1 FROM follows fb WHERE fb.user_id = n.user_id AND fb.follows_id = n.from_id))
  OR (n.kind = 'owner_friend' AND EXISTS (SELECT 1 FROM follows oa WHERE oa.user_id = n.from_id AND oa.follows_id = n.user_id)
        AND EXISTS (SELECT 1 FROM follows ob WHERE ob.user_id = n.user_id AND ob.follows_id = n.from_id))
  OR (n.kind = 'wish' AND EXISTS (SELECT 1 FROM trade_listings tl WHERE tl.id = n.ref AND tl.closed_at IS NULL))
  OR (n.kind = 'board' AND EXISTS (SELECT 1 FROM board_posts bp WHERE bp.id = CAST(n.ref AS INTEGER))))`;

/* Tell `to` of an ask from `from`. An earlier notice of the same ask goes
   first, so asking again after a decline shows one notice, not two. */
export async function putAsk(env: Env, to: string, from: string, kind: typeof ASK_KINDS[number], data: unknown, ref: string | null) {
  await env.DB.prepare(
    `DELETE FROM notices WHERE user_id = ? AND from_id = ? AND kind = ? AND (ref IS ? OR ref = ?)`,
  ).bind(to, from, kind, ref, ref).run();
  return putNotice(env, to, from, kind, data, ref);
}

export type Prefs = { race: boolean; reactions: boolean; runs: boolean; duels: boolean; suggestions: boolean; posts: boolean; boards: boolean; trades: boolean; wishes: boolean; gifts: boolean };
/* Every switch starts on (the owner, 23 November 2026: "turn on all
   notifications and all features as default"; social/defaults.ts). A
   person turns off what they do not want. */
export const DEFAULT_PREFS: Prefs = { race: true, reactions: true, runs: true, duels: true, suggestions: true, posts: true, boards: true, trades: true, wishes: true, gifts: true };
/* What each switch started as before then. A row written before then
   holds every switch; one still at an old default of off was never
   touched, and reads as on. */
export const OLD_PREFS: Prefs = { race: true, reactions: false, runs: false, duels: false, suggestions: false, posts: true, boards: false, trades: true, wishes: true, gifts: true };
const PREF_KEYS = Object.keys(DEFAULT_PREFS) as (keyof Prefs)[];

export async function prefsOf(env: Env, userId: string): Promise<Prefs> {
  await ensureStars(env);
  const [r, written] = await Promise.all([
    env.DB.prepare(`SELECT race, reactions, runs, duels, suggestions, posts, boards, trades, wishes, gifts FROM inbox_prefs WHERE user_id = ?`)
      .bind(userId).first<Record<keyof Prefs, number>>(),
    prefsWritten(env, userId, "inbox"),
  ]);
  if (!r) return { ...DEFAULT_PREFS };
  const out = { ...DEFAULT_PREFS };
  for (const k of PREF_KEYS) {
    const v = !!r[k];
    out[k] = written || v !== OLD_PREFS[k] ? v : DEFAULT_PREFS[k];
  }
  return out;
}

export async function blockedEitherWay(env: Env, a: string, b: string): Promise<boolean> {
  const r = await env.DB.prepare(
    `SELECT 1 FROM blocks WHERE (user_id = ? AND blocked_id = ?) OR (user_id = ? AND blocked_id = ?)`,
  ).bind(a, b, b, a).first();
  return !!r;
}

/* A friend is a follow returned, both ways. */
export async function areFriends(env: Env, a: string, b: string): Promise<boolean> {
  const r = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM follows WHERE (user_id = ? AND follows_id = ?) OR (user_id = ? AND follows_id = ?)`,
  ).bind(a, b, b, a).first<{ n: number }>();
  return (r?.n ?? 0) === 2;
}

/* One send from today's 20. Counted before anything is checked about
   the recipient, so a refused or dropped notice costs the same as a
   delivered one and the count tells a sender nothing. */
export async function spendSend(env: Env, userId: string): Promise<void> {
  const day = nowIso().slice(0, 10);
  const r = await env.DB.prepare(
    `INSERT INTO send_budget (user_id, day, n) VALUES (?, ?, 1)
     ON CONFLICT (user_id, day) DO UPDATE SET n = n + 1 WHERE n < ?
     RETURNING n`,
  ).bind(userId, day, DAILY_SENDS).first<{ n: number }>();
  if (!r) throw new HttpError(429, "daily_limit", `You can send ${DAILY_SENDS} a day. Try again tomorrow.`);
}

/* Every notice goes through here, and from here to the recipient's
   devices that turned notifications on (release 78, push/send.ts),
   which decides by the notice's kind whether and what to send. */
export async function putNotice(env: Env, to: string, from: string, kind: Kind, data: unknown, ref: string | null = null, opts: { now?: boolean } = {}) {
  const id = randomToken(12);
  await env.DB.prepare(
    `INSERT INTO notices (id, user_id, from_id, kind, data, ref, at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).bind(id, to, from, kind, JSON.stringify(data), ref, nowIso()).run();
  await pushNotice(env, { id, user_id: to, from_id: from, kind, data, ref, now: !!opts.now });
  return id;
}

/* An ask that waits for an answer: a second one to the same person takes
   the first one's place. The notice keeps its id, so a notification
   already on a phone still opens it, and it comes back unread with the
   new ask's duel or race. Their devices are told again only when the
   first ask is older than `quietMs`. An ask they have answered is left as
   it is, and the next is a notice of its own.

   `waiting` is SQL for an ask not yet answered, over the notice `n`. Each
   step is one statement or one batch, so of many asks at once one makes
   the notice and the rest take its place. Returns the ref of the ask that
   was replaced, or null. */
async function putAskInPlace(env: Env, to: string, from: string, kind: Kind, data: unknown, ref: string,
  o: { waiting: string; binds: unknown[]; quietMs: number; now?: boolean }): Promise<string | null> {
  const find = `SELECT n.id FROM notices n WHERE n.user_id = ? AND n.from_id = ? AND n.kind = ? AND ${o.waiting} ORDER BY n.at DESC LIMIT 1`;
  const who = [to, from, kind, ...o.binds];
  for (let i = 0; ; i++) {
    const [had] = await env.DB.batch<{ id: string; ref: string; at: string }>([
      env.DB.prepare(`SELECT id, ref, at FROM notices WHERE id = (${find})`).bind(...who),
      env.DB.prepare(`UPDATE notices SET ref = ?, data = ?, at = ?, seen = 0 WHERE id = (${find})`).bind(ref, JSON.stringify(data), nowIso(), ...who),
    ]);
    const old = had?.results?.[0];
    if (old) {
      if (Date.now() - Date.parse(old.at) >= o.quietMs) await pushNotice(env, { id: old.id, user_id: to, from_id: from, kind, data, ref, now: !!o.now });
      return old.ref;
    }
    const id = randomToken(12);
    const put = await env.DB.prepare(
      `INSERT INTO notices (id, user_id, from_id, kind, data, ref, at) SELECT ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (${find})`,
    ).bind(id, to, from, kind, JSON.stringify(data), ref, nowIso(), ...who).run();
    if (put.meta.changes) {
      await pushNotice(env, { id, user_id: to, from_id: from, kind, data, ref, now: !!o.now });
      return null;
    }
    if (i > 2) return null;
  }
}

/* An ask to race now (live/routes.ts, live/again.ts), answered once they
   have typed that race. The site shows an ask for two minutes, and so long
   is a second one quiet. */
export const LIVE_ASK_MS = 2 * 60_000;
export const putLiveAsk = (env: Env, to: string, from: string, code: string) =>
  putAskInPlace(env, to, from, "live_duel", {}, code, {
    waiting: `NOT EXISTS (SELECT 1 FROM live_race_runs r JOIN live_races l ON l.id = r.race_id WHERE l.code = n.ref AND r.user_id = n.user_id)`,
    binds: [], quietMs: LIVE_ASK_MS, now: true,
  });

/* A friend asks you to play together (play/routes.ts). One waits at a time
   from each friend, and a second within two minutes is quiet. */
export const putPlayAsk = (env: Env, to: string, from: string, code: string, game: string) =>
  putAskInPlace(env, to, from, "play_ask", { game }, code, { waiting: `n.at >= ?`, binds: [new Date(Date.now() - 15 * 60_000).toISOString()], quietMs: LIVE_ASK_MS, now: true });

/* A rematch waits while its duel is open and neither has typed it, nor
   answered its handicap. One that is waiting is never sent twice. */
export const WAITING_REMATCH = `json_extract(n.data, '$.rematch') = 1 AND EXISTS (SELECT 1 FROM duels w WHERE w.id = n.ref
  AND w.a_at IS NULL AND w.b_at IS NULL AND w.ends_at > ? AND (COALESCE(w.handicap, 0) = 0 OR w.b_ok IS NULL))`;
export const putRematch = (env: Env, to: string, from: string, data: unknown, duel: string) =>
  putAskInPlace(env, to, from, "duel", data, duel, { waiting: WAITING_REMATCH, binds: [nowIso()], quietMs: Infinity });

const speed = (x: unknown) => (typeof x === "number" && Number.isFinite(x) && x >= 0 && x <= MAX_WPM ? Math.round(x * 100) / 100 : null);
const percent = (x: unknown) => (typeof x === "number" && Number.isFinite(x) && x >= 0 && x <= 100 ? Math.round(x * 100) / 100 : null);

const notFriend = () => new HttpError(404, "not_friend", "You can send this only to a friend.");
const switchedOff = (what: string) => new HttpError(409, "off", `They have ${what} turned off.`);

async function friendTarget(env: Env, me: string, handle: unknown): Promise<string> {
  const target = typeof handle === "string" ? await userIdByHandle(env, handle) : null;
  if (!target) throw notFriend();
  if (target === me) throw new HttpError(400, "self", "That is your own codename.");
  if (!(await areFriends(env, me, target)) || (await blockedEitherWay(env, me, target))) throw notFriend();
  return target;
}

/* GET /inbox -> { notices, prefs, unseen }

   Newest first. `from` is the sender's handle while the two are friends,
   and null otherwise ("Someone"), with `pic`, their picture, beside it
   (release 41b, social/pictures.ts). A reaction, a run or a duel from
   someone who is no longer a friend is left out, and so is anything
   from someone either has blocked. `canReply` says whether a phrase may
   be sent back. A duel's notice carries the duel's state. */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const since = new Date(Date.now() - NOTICE_TTL_DAYS * DAY_MS).toISOString();
  const [rows, prefs] = await Promise.all([
    env.DB.prepare(
      `SELECT n.id, n.kind, n.data, n.ref, n.reply, n.at, n.seen, n.from_id, u.handle,
              (SELECT COUNT(*) FROM follows f WHERE (f.user_id = n.user_id AND f.follows_id = n.from_id)
                                                 OR (f.user_id = n.from_id AND f.follows_id = n.user_id)) AS ties,
              d.ends_at, d.a_id, d.a_at, d.b_at, d.handicap, d.b_ok, d.b_avg, d.b_avg_replayed
         FROM notices n
         JOIN users u ON u.id = n.from_id
         LEFT JOIN duels d ON d.id = n.ref AND n.kind = 'duel'
        WHERE n.user_id = ? AND n.at >= ? AND ${STANDING}
          AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = n.user_id AND b.blocked_id = n.from_id)
                                                    OR (b.user_id = n.from_id AND b.blocked_id = n.user_id))
        ORDER BY n.at DESC LIMIT ?`,
    ).bind(user.id, since, MAX_NOTICES).all<any>(),
    prefsOf(env, user.id),
  ]);
  const now = nowIso();
  const notices = [];
  /* A group race's notice names who started it whether or not you are
     friends: the people in a group see each other's handles (groups.ts). */
  /* A trade's dispatch (the Trading Post) names the other trader too:
     a listing shows its trader's codename, and an offer is a choice to
     be known to them. */
  /* A rematch between two who shared an open duel (D2) names its asker,
     whose codename the other has seen on that duel already. */
  const openRematch = (r: any) => (r.kind === "duel" || r.kind === "duel_result") && typeof r.data === "string" && r.data.includes('"openRematch":true');
  /* An ask to race now (release 539) names its asker, friend or not: the
     ask route took it only from a friend or under Let anyone challenge me,
     and the asker chose to be known by asking. */
  /* A gift names its giver only as its own rules allow (gifts.ts): never
     while it is a secret, friend or not. */
  const gifts = await giftNotices(env, user.id, (rows.results ?? []).filter((r: any) => r.kind === "gift").map((r: any) => r.ref));
  const named = (r: any) => r.kind === "gift" ? !!gifts.get(r.ref)?.from : (r.ties === 2 && r.kind !== "wish") || openRematch(r) || r.kind === "group_race" || r.kind === "bracket" || r.kind === "relay" || r.kind === "friend_ask" || r.kind === "trade" || r.kind === "live_duel";
  const pics = await picturesFor(env, user.id, (rows.results ?? []).filter(named).map((r: any) => r.handle));
  for (const r of rows.results ?? []) {
    const friend = r.ties === 2;
    if (!friend && !openRematch(r) && (r.kind === "reaction" || r.kind === "owner_friend" || r.kind === "run" || r.kind === "duel" || r.kind === "phrase" || r.kind === "suggest" || r.kind === "duel_declined" || r.kind === "shared"
      || (ASK_KINDS as readonly string[]).includes(r.kind))) continue;
    let data: any = {};
    try { data = JSON.parse(r.data); } catch {}
    const out: Record<string, unknown> = {
      id: r.id, kind: r.kind, from: named(r) ? r.handle : null, pic: named(r) ? pics.get(r.handle) ?? null : null, at: r.at, seen: !!r.seen, data,
      reply: r.reply ?? null,
      canReply: friend && r.reply == null && (r.kind === "race" || r.kind === "duel_result"),
    };
    if (r.kind === "duel" || r.kind === "duel_result" || r.kind === "duel_declined") out.duel = r.ref;
    /* A reply to a message you sent (release 46): which thread. */
    if (r.kind === "message") out.message = r.ref;
    /* My reply in a live chat (plans/live-help.md, L2): which conversation. */
    if (r.kind === "chat") out.chat = r.ref;
    /* A new message on the desk, for the owner (release 77): which thread. */
    if (r.kind === "desk") out.desk = r.ref;
    /* A post you follow, or one your message asked for (release 48). */
    if (r.kind === "board") out.post = Number(r.ref);
    /* The welcome dispatch (22 November 2026, social/welcome.ts): its
       words, with the handle as it is now and the owner's for the last lines */
    if (r.kind === "welcome") out.welcome = await welcomeFor(env, user.id, user.handle);
    /* Friends with the owner (22 November 2026, social/owner-friend.ts):
       its words, with the owner's handle as it is now. */
    if (r.kind === "owner_friend") out.ownerFriend = ownerFriendDispatch(r.handle);
    /* An open duel that closed (release 97): which one. */
    if (r.kind === "open_duel" || r.kind === "open_duel_taken" || r.kind === "open_duel_more") out.openDuel = r.ref;
    /* A friend asks you to race now (release 479, live/routes.ts): the
       duel's code, which is the room's. */
    if (r.kind === "live_duel") out.liveDuel = r.ref;
    if (r.kind === "play_ask") { out.playRoom = r.ref; out.playGame = data.game; }
    if (r.kind === "past_race") out.pastRace = r.ref;
    /* The Trading Post: the offer or listing it is about. */
    if (r.kind === "trade" || r.kind === "wish") out.trade = r.ref;
    /* A gift: what its receiver may see of it now. */
    if (r.kind === "exchange") out.exchange = r.ref;
    if (r.kind === "gift") { const g = gifts.get(r.ref); if (!g) continue; out.gift = g; }
    if (r.kind === "duel") {
      const mineAt = r.a_id === user.id ? r.a_at : r.b_at;
      out.open = !!r.ends_at && r.ends_at > now && !mineAt;
      out.endsAt = r.ends_at ?? null;
      /* A handicap duel (release 58): whether you have accepted it, and
         your own average, when the server has recorded it already. */
      if (r.handicap) {
        out.handicap = {
          accepted: r.b_ok === 1,
          mine: r.b_avg == null ? null : { avg: r.b_avg, replayed: r.b_avg_replayed === 1 },
        };
      }
    }
    if (r.kind === "group_race") {
      /* The race as it is now: open, typed (your place so far) or ended. */
      const st = await noticeState(env, r.ref, user.id);
      if (!st) continue;
      Object.assign(out, { race: r.ref, ...st });
    }
    if (r.kind === "bracket") {
      /* A bracket (release 68): the duel of yours open now, if any. */
      const st = await bracketNotice(env, r.ref, user.id);
      if (!st) continue;
      Object.assign(out, { bracket: r.ref, ...st });
    }
    if (r.kind === "relay") {
      /* A relay (release 68): whether it is your turn, or its time. */
      const st = await relayNotice(env, r.ref, user.id);
      if (!st) continue;
      Object.assign(out, { relay: r.ref, ...st });
    }
    notices.push(out);
  }
  const unseen = notices.filter((n) => !n.seen).length;
  return json({ notices, prefs, unseen }, request, env);
}

/* GET /inbox/count -> { unseen, groups }: the dot on the You tab and
   button, and how many groups you are in, which shows or hides the
   Group race row (release 41e, social/in-group.js on the site). */
/* How long an ask to race stands before a person (Asking). */
const ASK_STANDS_MS = 90_000;
export async function count(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  /* Online now (release 539, live/online.ts): this request, which every
     signed-in tab makes at most once every two minutes, is how the service
     knows who is here. Written after the answer, and never in its way.
     With ?here=0, from a profile that does not speak for the account
     (src/assets/js/social/speaks.js), it is somebody else who is. */
  if (new URL(request.url).searchParams.get("here") !== "0") ctx.waitUntil(notePresence(env, user.id));
  const since = new Date(Date.now() - NOTICE_TTL_DAYS * DAY_MS).toISOString();
  const [r, g] = await Promise.all([
    env.DB.prepare(
      `SELECT COUNT(*) AS n FROM notices n WHERE n.user_id = ? AND n.seen = 0 AND n.at >= ? AND ${STANDING}
         AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = n.user_id AND b.blocked_id = n.from_id)
                                                   OR (b.user_id = n.from_id AND b.blocked_id = n.user_id))`,
    ).bind(user.id, since).first<{ n: number }>(),
    env.DB.prepare(`SELECT COUNT(*) AS n FROM group_members WHERE user_id = ? AND joined = 1`).bind(user.id).first<{ n: number }>(),
  ]);
  /* The owner alone also hears how many threads on the desk are new
     (release 77), for the Desk row under You; anyone else gets no `desk`
     at all, so the answer says nothing of the desk to them. */
  const desk = isOwner(env, user.id) ? { desk: await unreadCount(env) } : {};
  /* With ?ask=1 (Asking; social/ask-line.js on the site): the newest ask
     to race that is unread and no more than 90 seconds old, so that the
     page can show it as a line without reading the whole inbox, and can
     tell a second ask from the same person, which changes no count. */
  let ask = {};
  if (new URL(request.url).searchParams.get("ask") === "1") {
    const a = await env.DB.prepare(
      `SELECT n.ref AS code, n.at AS at, u.handle AS who FROM notices n JOIN users u ON u.id = n.from_id
        WHERE n.user_id = ? AND n.kind = 'live_duel' AND n.seen = 0 AND n.at >= ?
          AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = n.user_id AND b.blocked_id = n.from_id)
                                                    OR (b.user_id = n.from_id AND b.blocked_id = n.user_id))
        ORDER BY n.at DESC LIMIT 1`,
    ).bind(user.id, new Date(Date.now() - ASK_STANDS_MS).toISOString()).first<{ code: string; at: string; who: string }>();
    if (a) ask = { ask: { from: a.who, liveDuel: a.code, at: a.at } };
  }
  return json({ unseen: r?.n ?? 0, groups: g?.n ?? 0, ...desk, ...ask }, request, env);
}

/* POST /inbox/seen -> { ok }: everything in the inbox has been seen. */
export async function seen(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await env.DB.prepare(`UPDATE notices SET seen = 1 WHERE user_id = ? AND seen = 0`).bind(user.id).run();
  /* Seen, so nothing held for a gathered notification is left to send
     (release 78, P.4). */
  await clearHeld(env, user.id);
  return json({ ok: true }, request, env);
}

/* DELETE /inbox/:id -> { ok } (idempotent): gone for good. */
export async function remove(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await env.DB.prepare(`DELETE FROM notices WHERE id = ? AND user_id = ?`).bind(id, user.id).run();
  return json({ ok: true }, request, env);
}

/* PUT /inbox/prefs { race?, reactions?, runs?, duels?, suggestions?, posts?, boards?, trades?, wishes?, gifts? } -> { prefs } */
export async function putPrefs(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 1024, "Too much to save.");
  const next = await prefsOf(env, user.id);
  for (const k of PREF_KEYS) {
    if (body[k] === undefined) continue;
    if (typeof body[k] !== "boolean") throw new HttpError(400, "bad_prefs", "Each switch is on or off.");
    next[k] = body[k] as boolean;
  }
  await env.DB.prepare(
    `INSERT INTO inbox_prefs (user_id, race, reactions, runs, duels, suggestions, posts, boards, trades, wishes, gifts, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (user_id) DO UPDATE SET race = excluded.race, reactions = excluded.reactions,
       runs = excluded.runs, duels = excluded.duels, suggestions = excluded.suggestions, posts = excluded.posts, boards = excluded.boards, trades = excluded.trades, wishes = excluded.wishes, gifts = excluded.gifts, at = excluded.at`,
  ).bind(user.id, +next.race, +next.reactions, +next.runs, +next.duels, +next.suggestions, +next.posts, +next.boards, +next.trades, +next.wishes, +next.gifts, nowIso()).run();
  /* Every value in the row is now the person's own: the ones they did
     not send were written as they read, on unless turned off. */
  await markPrefsWritten(env, user.id, "inbox").run();
  /* The switch off: the service forgets the starred boards it kept for
     it (release 95). */
  if (!next.boards) await env.DB.prepare(`DELETE FROM lb_stars WHERE user_id = ?`).bind(user.id).run();
  return json({ prefs: next }, request, env);
}

/* POST /inbox/race { to, wpm, acc, theirs } -> { ok }

   "Tell <handle>" at the end of a race against a shared run that names
   its sharer (R3, R5). `wpm` and `acc` are the racer's, `theirs` is the
   sharer's speed as their link carries it. The answer is { ok: true }
   whether or not the notice was kept: a closed public page, a block or
   the switch turned off drops it without a word. */
export async function race(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 1024, "Too much to send.");
  const wpm = speed(body.wpm), theirs = speed(body.theirs), acc = percent(body.acc);
  if (wpm == null || theirs == null || acc == null) throw new HttpError(400, "bad_run", "Those numbers are not a run.");
  const target = typeof body.to === "string" ? await userIdByHandle(env, body.to) : null;
  if (target === user.id) throw new HttpError(400, "self", "That is your own run.");
  await spendSend(env, user.id);
  if (!target) return json({ ok: true }, request, env);
  const pub = await env.DB.prepare(`SELECT 1 FROM public_profiles WHERE user_id = ?`).bind(target).first();
  if (!pub || (await blockedEitherWay(env, user.id, target)) || !(await prefsOf(env, target)).race) {
    return json({ ok: true }, request, env);
  }
  await putNotice(env, target, user.id, "race", { wpm, acc, theirs });
  return json({ ok: true }, request, env);
}

/* POST /inbox/:id/reply { phrase } -> { ok, reply }

   A phrase sent back on a race notice or a duel's result in your own
   inbox, to the friend it came from (R6). Once per notice. */
export async function reply(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to send.");
  const phrase = body.phrase;
  if (!isPhrase(phrase)) throw new HttpError(400, "bad_phrase", "That is not one of the phrases.");
  const n = await env.DB.prepare(`SELECT id, from_id, kind, reply FROM notices WHERE id = ? AND user_id = ?`)
    .bind(id, user.id).first<{ id: string; from_id: string; kind: string; reply: number | null }>();
  if (!n || (n.kind !== "race" && n.kind !== "duel_result")) throw new HttpError(404, "not_found", "That notice is gone.");
  if (n.reply != null) throw new HttpError(409, "replied", "You have already answered this one.");
  if (!(await areFriends(env, user.id, n.from_id)) || (await blockedEitherWay(env, user.id, n.from_id))) throw notFriend();
  await spendSend(env, user.id);
  const done = await env.DB.prepare(`UPDATE notices SET reply = ? WHERE id = ? AND user_id = ? AND reply IS NULL`)
    .bind(phrase, id, user.id).run();
  if (!done.meta.changes) throw new HttpError(409, "replied", "You have already answered this one.");
  if ((await prefsOf(env, n.from_id)).reactions) {
    await putNotice(env, n.from_id, user.id, "reaction", { phrase, about: n.kind === "race" ? "race" : "duel" });
  }
  return json({ ok: true, reply: phrase }, request, env);
}

/* POST /inbox/phrase { to, phrase } -> { ok }

   A phrase sent to a friend from the sheet behind their three dots on
   Friends (release 39, F4 and F5). It arrives only while the friend has
   reactions turned on: phrases and reactions share that switch, since
   both are the site's own words picked from one list. One of the day's
   20 sends (Limits). */
export async function phrase(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to send.");
  if (!isPhrase(body.phrase)) throw new HttpError(400, "bad_phrase", "That is not one of the phrases.");
  const target = await friendTarget(env, user.id, body.to);
  if (!(await prefsOf(env, target)).reactions) throw switchedOff("phrases from friends");
  await spendSend(env, user.id);
  await putNotice(env, target, user.id, "phrase", { phrase: body.phrase });
  return json({ ok: true }, request, env);
}
