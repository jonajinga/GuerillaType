import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { randomToken } from "../crypto.js";
import { limitUser, readJsonObject } from "./common.js";
import { pushTogether, type PushNotice } from "../push/send.js";
import { picturesFor } from "./pictures.js";
import { FRIEND_MS, HAS, delivery, freeThing, giveable } from "./gifts.js";
import { giverReady, tradeView } from "./trading-post.js";
import { publicWishlist } from "./wishlist.js";
import { NEW_MS, shopPrice } from "../../../../src/assets/js/engine/trading-post.js";
import { ITEMS, forSale, itemById, priceOf } from "../../../../src/assets/js/engine/depot.js";
import { GIVE_AGE_DAYS, isGiftNote } from "../../../../src/assets/js/engine/gifts.js";
import { DRAW_BEFORE_DAYS, MAX_INVITED, MAX_LIVE, MIN_INVITED, MIN_PEOPLE, OPENS_MAX_DAYS, OPENS_MIN_DAYS, SPEND_MAX, SPEND_MIN, SPEND_STEP, drawNames, isDay, nameFor, opensAt } from "../../../../src/assets/js/engine/exchange.js";
import type { Env } from "../env.js";

/* A gift exchange among friends, called Secret Santa in December (the
   owner, December 22, 2026; migration 0121; engine/exchange.js).

   One person asks 3 to 20 friends, and sets the most to spend and the day
   it opens. Joining sets that many coins aside. The names are drawn in
   one circle, so nobody has themselves; each person alone knows who they
   have, sees that person's wishlist, and chooses a present from the Shop
   or their own things. On the day, everything opens for everyone at
   once, with who gave what; what was not spent comes back.

   - Someone chooses nothing: the first thing on their person's wishlist
     within the amount, or a thing from the Shop the person does not have,
     is bought with the coins set aside. Nobody is left without.
   - Someone leaves (or deletes their account): whoever had them now has
     the person they had, and a present chosen for them goes back to its
     owner. Below three people it is off, and everything goes back.
   - Two people, one of whom has blocked the other, are never drawn for
     each other, and neither sees the other in it, as in a camp; a block
     made later draws again, changing as few names as it can. Nobody is
     told why.
   - Nobody writes to anybody: a present carries one of the site's notes.

   One request at a time changes an exchange (`held`), and every row that
   moves a thing or coins is marked in the batch that moves them (`done`),
   so the opening may run twice, or stop half way and run again, and each
   present is still given once. The notices are written in the batch that
   changes the state, so none is lost and none comes twice.

   A Worker may make 50 queries in one request on the free plan, and a
   batch counts as one, so nothing here asks once a person: 21 people are
   started, drawn, opened, and called off in well under that
   (test/exchanges.test.ts counts them). */

const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString();
const no = (code: string, text: string, status = 409) => new HttpError(status, code, text);
const gone = () => no("not_found", "That exchange is no longer here.", 404);

type Exchange = { id: string; by_id: string | null; most: number; opens_at: string; state: "open" | "drawn" | "done" | "off"; at: string };
type Person = { user_id: string; handle: string; joined: number; aside: number; gives_to: string | null; item: string | null; source: "mine" | "shop" | null; got_at: string | null; how: string | null; note: number | null; done: string | null };

async function me(request: Request, env: Env, ctx: ExecutionContext, write: boolean) {
  if (write) assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return user;
}
const exchangeOf = (env: Env, id: string) => env.DB.prepare(`SELECT id, by_id, most, opens_at, state, at FROM exchanges WHERE id = ?`).bind(id).first<Exchange>();
const peopleOf = async (env: Env, id: string) => (await env.DB.prepare(`SELECT p.*, u.handle FROM exchange_people p JOIN users u ON u.id = p.user_id WHERE p.exchange_id = ? ORDER BY p.at, u.handle`).bind(id).all<Person>()).results ?? [];
const inIt = (people: Person[]) => people.filter((p) => p.joined);

/* Hold an exchange for one change. A holder that died lets go after half
   a minute; another request waits a moment, then says to try again. */
async function held<T>(env: Env, id: string, f: (ex: Exchange, people: Person[]) => Promise<T>): Promise<T> {
  const token = randomToken(12);
  for (let i = 0; ; i++) {
    const now = Date.now();
    const r = await env.DB.prepare(`UPDATE exchanges SET busy = ?1, busy_at = ?2 WHERE id = ?3 AND (busy IS NULL OR busy_at < ?4)`).bind(token, iso(now), id, iso(now - 30_000)).run();
    if (r.meta.changes) break;
    if (!(await exchangeOf(env, id))) throw gone();
    if (i >= 20) throw no("busy", "Somebody else is changing this just now. Try again in a moment.");
    await new Promise((ok) => setTimeout(ok, 100));
  }
  try {
    const ex = await exchangeOf(env, id);
    if (!ex) throw gone();
    return await f(ex, await peopleOf(env, id));
  } finally {
    await env.DB.prepare(`UPDATE exchanges SET busy = NULL WHERE id = ? AND busy = ?`).bind(id, token).run();
  }
}
/* The same notice for several people: the statements that write it, for
   the batch that makes it true, each only while the exchange is in the
   state it was read in; and what their devices are told after. One from
   the exchange itself names nobody. */
function tell(env: Env, to: string[], what: string, ex: Exchange, from: string | null = null, when: string = ex.state) {
  const data = { what, name: nameFor(ex.opens_at) }, at = iso(Date.now());
  const notes: PushNotice[] = to.map((u) => ({ id: randomToken(12), user_id: u, from_id: from ?? u, kind: "exchange", data, ref: ex.id }));
  return { notes, rows: notes.map((n) => env.DB.prepare(`INSERT INTO notices (id, user_id, from_id, kind, data, ref, at) SELECT ?1, ?2, ?3, 'exchange', ?4, ?5, ?6 WHERE EXISTS (SELECT 1 FROM exchanges WHERE id = ?5 AND state = ?7)`).bind(n.id, n.user_id, n.from_id, JSON.stringify(data), ex.id, at, when)) };
}

/* The chosen present back with its owner, as it was; when they have
   another by now, the coins it sells back for. */
function presentBack(env: Env, ex: Exchange, p: Person, now: string): D1PreparedStatement[] {
  const clear = env.DB.prepare(`UPDATE exchange_people SET item = NULL, source = NULL, got_at = NULL, how = NULL, note = NULL WHERE exchange_id = ? AND user_id = ?`).bind(ex.id, p.user_id);
  if (p.source !== "mine" || !p.item) return [clear];
  return [
    env.DB.prepare(`UPDATE trade_purses SET coins = coins + ?1, updated_at = ?2 WHERE user_id = ?3 AND EXISTS (SELECT 1 FROM trade_holdings WHERE user_id = ?3 AND item = ?4)`).bind(Math.floor((shopPrice(p.item) ?? 0) / 2), now, p.user_id, p.item),
    env.DB.prepare(`INSERT OR IGNORE INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, ?, NULL, ?, ?)`).bind(p.user_id, p.item, p.got_at ?? now, p.how ?? "trade"),
    clear,
  ];
}
const coinsBack = (env: Env, ex: Exchange, p: Person, now: string) => (p.aside > 0 ? [
  env.DB.prepare(`UPDATE trade_purses SET coins = coins + ?, updated_at = ? WHERE user_id = ?`).bind(p.aside, now, p.user_id),
  env.DB.prepare(`UPDATE exchange_people SET aside = 0 WHERE exchange_id = ? AND user_id = ?`).bind(ex.id, p.user_id),
] : []);

/* It is off: every present and every coin goes back. */
async function callOff(env: Env, ex: Exchange, people: Person[]): Promise<void> {
  const now = iso(Date.now()), say = tell(env, inIt(people).map((p) => p.user_id), "off", ex);
  await env.DB.batch([
    ...say.rows,
    env.DB.prepare(`UPDATE exchanges SET state = 'off' WHERE id = ?`).bind(ex.id),
    ...inIt(people).filter((p) => !p.done).flatMap((p) => [...presentBack(env, ex, p, now), ...coinsBack(env, ex, p, now)]),
  ]);
  await pushTogether(env, say.notes);
}

/* Who may not be drawn for whom: a block, either way. */
async function apartOf(env: Env, people: Person[]) {
  const { results } = await env.DB.prepare(`SELECT user_id, blocked_id FROM blocks WHERE user_id IN (SELECT value FROM json_each(?1)) AND blocked_id IN (SELECT value FROM json_each(?1))`).bind(JSON.stringify(people.map((p) => p.user_id))).all<{ user_id: string; blocked_id: string }>();
  const set = new Set((results ?? []).flatMap((b) => [`${b.user_id} ${b.blocked_id}`, `${b.blocked_id} ${b.user_id}`]));
  return (a: string, b: string) => set.has(`${a} ${b}`);
}

/* Draw the names, or draw them again after somebody left or was blocked,
   keeping every name that can stay. Those whose name changed hear of it,
   and have back what they had chosen. With too few people, or no circle
   that keeps two apart, it is off. */
async function settleNames(env: Env, ex: Exchange, all: Person[], bridged: Record<string, string> = {}): Promise<void> {
  const people = inIt(all), ids = people.map((p) => p.user_id), first = ex.state === "open";
  const was: Record<string, string> = {};
  for (const p of people) { const to = bridged[p.user_id] ?? p.gives_to; if (to && ids.includes(to) && to !== p.user_id) was[p.user_id] = to; }
  const names: Map<string, string> | null = ids.length < MIN_PEOPLE ? null : (drawNames as (x: string[], o: object) => Map<string, string> | null)(ids, { apart: await apartOf(env, people), was: first ? {} : was, random: () => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32 });
  if (!names) { await callOff(env, ex, all); return; }
  const now = iso(Date.now()), moved = people.filter((p) => names.get(p.user_id) !== p.gives_to), say = tell(env, moved.map((p) => p.user_id), first ? "drawn" : "moved", ex);
  await env.DB.batch([
    ...say.rows,
    env.DB.prepare(`UPDATE exchanges SET state = 'drawn' WHERE id = ?`).bind(ex.id),
    /* Whoever never answered is out of it. */
    env.DB.prepare(`DELETE FROM exchange_people WHERE exchange_id = ? AND joined = 0`).bind(ex.id),
    ...moved.flatMap((p) => [...presentBack(env, ex, p, now), env.DB.prepare(`UPDATE exchange_people SET gives_to = ? WHERE exchange_id = ? AND user_id = ?`).bind(names.get(p.user_id)!, ex.id, p.user_id)]),
  ]);
  await pushTogether(env, say.notes);
}
/* Everyone has answered: draw, or call it off. */
async function whenAnswered(env: Env, id: string): Promise<void> {
  const ex = await exchangeOf(env, id), people = await peopleOf(env, id);
  if (ex && ex.state === "open" && people.every((p) => p.joined)) await settleNames(env, ex, people);
}

/* ---- What a person sees ---- */
async function view(env: Env, id: string, userId: string) {
  const ex = await exchangeOf(env, id), everyone = await peopleOf(env, id), mine = everyone.find((p) => p.user_id === userId);
  if (!ex || !mine) throw gone();
  /* Two people with a block between them do not see each other here. */
  const apart = await apartOf(env, everyone), people = everyone.filter((p) => !apart(userId, p.user_id)), hidden = new Set(everyone.filter((p) => apart(userId, p.user_id)).map((p) => p.user_id));
  const pics = await picturesFor(env, userId, people.map((p) => p.handle)), who = (p?: Person | null) => (p ? { handle: p.handle, pic: pics.get(p.handle) ?? null } : null);
  const by = people.find((p) => p.user_id === ex.by_id), to = people.find((p) => p.user_id === mine.gives_to);
  const out: Record<string, unknown> = {
    id: ex.id, name: nameFor(ex.opens_at), state: ex.state, most: ex.most, opensAt: ex.opens_at, mine: ex.by_id === userId, joined: !!mine.joined, by: who(by),
    people: people.filter((p) => p.user_id !== userId).map((p) => ({ ...who(p)!, joined: !!p.joined })),
    ready: people.filter((p) => p.joined && p.item).length, count: inIt(people).length,
  };
  if (ex.state === "drawn" && to) {
    const list = ((await publicWishlist(env, to.user_id)) ?? []).filter((i) => (shopPrice(i) ?? Infinity) <= ex.most);
    out.to = { ...who(to)!, wishlist: list };
    out.present = mine.item ? { item: mine.item, source: mine.source, note: mine.note } : null;
  }
  if (ex.state === "done") {
    const { results } = await env.DB.prepare(`SELECT g.id, g.item, g.note, g.thanked, g.paid, g.price, g.from_id, g.to_id, a.handle AS giver, b.handle AS getter FROM gifts g LEFT JOIN users a ON a.id = g.from_id JOIN users b ON b.id = g.to_id WHERE g.exchange = ? ORDER BY b.handle`).bind(ex.id).all<any>();
    out.gifts = (results ?? []).filter((g) => !hidden.has(g.from_id) && !hidden.has(g.to_id)).map((g) => ({ item: g.item, to: g.getter, from: g.giver, pic: pics.get(g.getter) ?? null }));
    const got = (results ?? []).find((g) => g.to_id === userId), gave = (results ?? []).find((g) => g.from_id === userId);
    out.got = got ? { id: got.id, secret: false, opened: true, item: got.item, note: got.note, from: hidden.has(got.from_id) ? null : got.giver, guessed: 0, thanked: !!got.thanked, canGuess: false, paid: got.paid } : null;
    out.gave = gave ? { item: gave.item, to: hidden.has(gave.to_id) ? null : gave.getter, chosen: mine.item === gave.item, changed: !!mine.item && mine.item !== gave.item, price: gave.price } : null;
  }
  return out;
}

/* GET /exchanges -> { exchanges }: yours, newest first, those over for a
   month left out. */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await me(request, env, ctx, false);
  const { results } = await env.DB.prepare(`SELECT e.id, e.state, e.opens_at, p.joined FROM exchanges e JOIN exchange_people p ON p.exchange_id = e.id
     WHERE p.user_id = ?1 AND e.opens_at > ?2 AND NOT (e.state = 'off') ORDER BY e.at DESC LIMIT 20`).bind(user.id, iso(Date.now() - 30 * DAY)).all<any>();
  return json({ exchanges: (results ?? []).map((e) => ({ id: e.id, name: nameFor(e.opens_at), state: e.state, opensAt: e.opens_at, joined: !!e.joined })) }, request, env);
}
export async function get(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const user = await me(request, env, ctx, false);
  const ex = await exchangeOf(env, id);
  /* Due: it opens for whoever looks first, and so for everyone. */
  if (ex && (ex.state === "drawn" || ex.state === "open") && Date.parse(ex.opens_at) <= Date.now()) await openDue(env, id);
  return json(await view(env, id, user.id), request, env);
}

/* What joining asks of a person: a week-old account, and the coins. */
async function mayJoin(env: Env, userId: string, most: number): Promise<void> {
  const u = await env.DB.prepare(`SELECT created_at FROM users WHERE id = ?`).bind(userId).first<{ created_at: string }>(), old = Date.parse(u?.created_at ?? iso(Date.now())) + GIVE_AGE_DAYS * DAY;
  if (old > Date.now()) throw no("new_account", `You can join once your account is ${GIVE_AGE_DAYS} days old.`);
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM exchange_people p JOIN exchanges e ON e.id = p.exchange_id WHERE p.user_id = ? AND p.joined = 1 AND e.state IN ('open', 'drawn')`).bind(userId).first<{ n: number }>();
  if ((n?.n ?? 0) >= MAX_LIVE) throw no("too_many", `You are in ${MAX_LIVE} exchanges, the most at once. Try again once one has opened.`);
  await giverReady(env, userId, { coins: most }, Date.now());
}
/* Join, and set the coins aside, in one batch: `done` marks the join that
   takes them, and is empty again at the end of it. */
async function takeIn(env: Env, id: string, userId: string, most: number, before: D1PreparedStatement[] = [], after: D1PreparedStatement[] = []): Promise<void> {
  const claim = randomToken(12), now = iso(Date.now());
  try {
    await env.DB.batch([
      ...before,
      env.DB.prepare(`UPDATE exchange_people SET joined = 1, aside = ?1, done = ?2 WHERE exchange_id = ?3 AND user_id = ?4 AND joined = 0`).bind(most, claim, id, userId),
      env.DB.prepare(`UPDATE trade_purses SET coins = coins - ?1, updated_at = ?2 WHERE user_id = ?3 AND EXISTS (SELECT 1 FROM exchange_people WHERE exchange_id = ?4 AND user_id = ?3 AND done = ?5)`).bind(most, now, userId, id, claim),
      env.DB.prepare(`UPDATE exchange_people SET done = NULL WHERE done = ?`).bind(claim),
      ...after,
    ]);
  } catch (e) {
    if (/CHECK constraint/i.test(String((e as Error)?.message ?? e))) throw no("short", `Joining sets ${most} coins aside, and you do not have that many yet.`);
    throw e;
  }
}

/* POST /exchanges { friends: [handle], most, opens: "2026-12-24" } -> the
   view. Whoever starts it is in it. */
export async function start(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await me(request, env, ctx, true);
  const body = await readJsonObject(request, 4096, "Too many people.");
  const most = Number(body.most), opens = body.opens, nowMs = Date.now(), now = iso(nowMs);
  if (!Number.isInteger(most) || most < SPEND_MIN || most > SPEND_MAX || most % SPEND_STEP) throw no("bad_most", `The most to spend is ${SPEND_MIN} to ${SPEND_MAX} coins, in steps of ${SPEND_STEP}.`, 400);
  if (!isDay(opens) || Date.parse(opensAt(opens as string)) < nowMs + (OPENS_MIN_DAYS - 1) * DAY || Date.parse(opensAt(opens as string)) > nowMs + (OPENS_MAX_DAYS + 1) * DAY) throw no("bad_day", `Choose a day ${OPENS_MIN_DAYS} to ${OPENS_MAX_DAYS} days from now.`, 400);
  const handles = [...new Set(Array.isArray(body.friends) ? body.friends : [])];
  if (handles.length < MIN_INVITED || handles.length > MAX_INVITED) throw no("bad_friends", `Invite ${MIN_INVITED} to ${MAX_INVITED} friends.`, 400);
  /* Friends for a day, with no block between you, who let friends give them things. */
  const { results: may } = await env.DB.prepare(`SELECT u.id, u.handle FROM users u
     WHERE u.handle IN (SELECT value FROM json_each(?2)) AND (SELECT COUNT(*) FROM follows f WHERE ((f.user_id = ?1 AND f.follows_id = u.id) OR (f.user_id = u.id AND f.follows_id = ?1)) AND f.at <= ?3) = 2
       AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?1 AND b.blocked_id = u.id) OR (b.user_id = u.id AND b.blocked_id = ?1))
       AND NOT EXISTS (SELECT 1 FROM inbox_prefs p WHERE p.user_id = u.id AND p.gifts = 0)`).bind(user.id, JSON.stringify(handles), iso(nowMs - FRIEND_MS)).all<{ id: string; handle: string }>();
  const friends = may ?? [], not = handles.find((h) => !friends.some((f) => f.handle === h));
  if (not !== undefined) throw no("not_friend", `${typeof not === "string" ? not : "Somebody"} cannot be invited now. Leave them out and try again.`);
  const ids = friends.map((f) => f.id);
  await mayJoin(env, user.id, most);
  const id = randomToken(12), ex: Exchange = { id, by_id: user.id, most, opens_at: opensAt(opens as string), state: "open", at: now };
  const say = tell(env, ids, "invite", ex, user.id);
  await takeIn(env, id, user.id, most, [
    env.DB.prepare(`INSERT INTO exchanges (id, by_id, most, opens_at, at) VALUES (?, ?, ?, ?, ?)`).bind(id, user.id, most, ex.opens_at, now),
    ...[user.id, ...ids].map((p) => env.DB.prepare(`INSERT INTO exchange_people (exchange_id, user_id, at) VALUES (?, ?, ?)`).bind(id, p, now)),
  ], say.rows);
  await pushTogether(env, say.notes, user.handle);
  return json(await view(env, id, user.id), request, env);
}

/* POST /exchanges/:id/join -> the view */
export async function join(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const user = await me(request, env, ctx, true);
  await held(env, id, async (ex, people) => {
    const p = people.find((x) => x.user_id === user.id);
    if (!p) throw gone();
    if (p.joined) return;
    if (ex.state !== "open" || opening(ex, people)) throw no("drawn", "The names are drawn already, so nobody can join now.");
    await mayJoin(env, user.id, ex.most);
    await takeIn(env, id, user.id, ex.most);
    await whenAnswered(env, id);
  });
  return json(await view(env, id, user.id), request, env);
}

/* The day has come, or the opening has begun: nothing changes now. */
const opening = (ex: Exchange, people: Person[]) => Date.parse(ex.opens_at) <= Date.now() || people.some((p) => p.done);
/* One person out of it, before it opens. */
async function takeOut(env: Env, ex: Exchange, people: Person[], userId: string): Promise<void> {
  const p = people.find((x) => x.user_id === userId);
  if (!p || (ex.state !== "open" && ex.state !== "drawn") || opening(ex, people)) return;
  const now = iso(Date.now());
  await env.DB.batch([
    ...(p.joined ? [...presentBack(env, ex, p, now), ...coinsBack(env, ex, p, now)] : []),
    env.DB.prepare(`DELETE FROM exchange_people WHERE exchange_id = ? AND user_id = ?`).bind(ex.id, userId),
  ]);
  const left = people.filter((x) => x.user_id !== userId);
  if (ex.state === "drawn") {
    /* Whoever had them has the one they had. */
    const giver = left.find((x) => x.gives_to === userId);
    await settleNames(env, ex, left, giver && p.gives_to ? { [giver.user_id]: p.gives_to } : {});
  } else if (left.every((x) => x.joined)) await settleNames(env, ex, left);
}
/* POST /exchanges/:id/leave -> { ok }: No thanks to an invitation, or out
   of it before it opens. */
export async function leave(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const user = await me(request, env, ctx, true);
  await held(env, id, async (ex, people) => {
    if (!people.some((x) => x.user_id === user.id)) throw gone();
    if ((ex.state !== "open" && ex.state !== "drawn") || opening(ex, people)) throw no("over", "It has opened already.");
    await takeOut(env, ex, people, user.id);
  });
  return json({ ok: true }, request, env);
}
/* Before an account goes (auth/routes.ts): out of every exchange they
   joined (three at most), so the circle closes behind them. An
   invitation goes with the account. What this misses, the opening finds. */
export async function leaveAll(env: Env, userId: string): Promise<void> {
  const { results } = await env.DB.prepare(`SELECT e.id FROM exchanges e JOIN exchange_people p ON p.exchange_id = e.id WHERE p.user_id = ? AND p.joined = 1 AND e.state IN ('open', 'drawn')`).bind(userId).all<{ id: string }>();
  for (const r of results ?? []) await held(env, r.id, (ex, people) => takeOut(env, ex, people, userId));
}
/* After a block (social/routes.ts): the two are not left drawn for each
   other. */
export async function keepApart(env: Env, a: string, b: string): Promise<void> {
  const { results } = await env.DB.prepare(`SELECT DISTINCT e.id FROM exchanges e JOIN exchange_people p ON p.exchange_id = e.id
     WHERE e.state = 'drawn' AND ((p.user_id = ?1 AND p.gives_to = ?2) OR (p.user_id = ?2 AND p.gives_to = ?1))`).bind(a, b).all<{ id: string }>();
  for (const r of results ?? []) await held(env, r.id, async (ex, people) => { if (ex.state === "drawn" && !opening(ex, people)) await settleNames(env, ex, people); });
}

/* POST /exchanges/:id/draw -> the view: whoever started it need not wait
   for the last answers. */
export async function draw(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const user = await me(request, env, ctx, true);
  await held(env, id, async (ex, people) => {
    if (ex.by_id !== user.id) throw gone();
    if (ex.state !== "open") throw no("drawn", "The names are drawn already.");
    if (inIt(people).length < MIN_PEOPLE) throw no("few", `Names can be drawn once ${MIN_PEOPLE} people are in.`);
    await settleNames(env, ex, people);
  });
  return json(await view(env, id, user.id), request, env);
}

/* POST /exchanges/:id/give { item, from: "mine" | "shop", note? } -> the
   view, with `trade` (the Trades view). A present chosen, or another in
   its place; the first goes back. */
export async function choose(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const user = await me(request, env, ctx, true);
  const body = await readJsonObject(request, 1024, "Too much to give.");
  const item = body.item, shop = body.from === "shop", note = body.note ?? null;
  if (!giveable(item) || (body.from !== "shop" && body.from !== "mine")) throw no("bad_item", "That thing cannot be given.", 400);
  if (note !== null && !isGiftNote(note)) throw no("bad_note", "Choose one of the notes, or none.", 400);
  await held(env, id, async (ex, people) => {
    const p = people.find((x) => x.user_id === user.id);
    if (!p || !p.joined) throw gone();
    if (ex.state !== "drawn" || !p.gives_to || Date.parse(ex.opens_at) <= Date.now()) throw no("not_now", ex.state === "open" ? "The names are not drawn yet." : "It has opened already.");
    if ((shopPrice(item) as number) > ex.most) throw no("over_most", `The most to spend is ${ex.most} coins.`);
    if (await env.DB.prepare(`SELECT 1 WHERE ${HAS("?1", "?2")}`).bind(p.gives_to, item).first()) throw no("have_it", "They have one already. Choose another.");
    const now = iso(Date.now());
    if (p.source === "mine" && p.item === item && !shop) { await env.DB.prepare(`UPDATE exchange_people SET note = ? WHERE exchange_id = ? AND user_id = ?`).bind(note, id, user.id).run(); return; }
    if (shop) {
      if (!forSale(itemById(item)!, new Date())) throw no("not_sold", "That item is not on sale today.");
      await env.DB.batch([...presentBack(env, ex, p, now), env.DB.prepare(`UPDATE exchange_people SET item = ?, source = 'shop', note = ? WHERE exchange_id = ? AND user_id = ?`).bind(item, note, id, user.id)]);
      return;
    }
    await giverReady(env, user.id, { item }, Date.now());
    await freeThing(env, user.id, item);
    const h = await env.DB.prepare(`SELECT got_at, how FROM trade_holdings WHERE user_id = ? AND item = ?`).bind(user.id, item).first<{ got_at: string; how: string }>();
    if (!h) throw no("not_owned", "You do not own that item.");
    /* The row takes it only if it is still there and in nothing else. */
    await env.DB.batch([
      ...presentBack(env, ex, p, now),
      env.DB.prepare(`UPDATE exchange_people SET item = ?1, source = 'mine', got_at = ?2, how = ?3, note = ?4 WHERE exchange_id = ?5 AND user_id = ?6 AND EXISTS (SELECT 1 FROM trade_holdings WHERE user_id = ?6 AND item = ?1)
          AND NOT EXISTS (SELECT 1 FROM trade_listings WHERE user_id = ?6 AND item = ?1 AND closed_at IS NULL)`).bind(item, h.got_at, h.how, note, id, user.id),
      env.DB.prepare(`DELETE FROM trade_holdings WHERE user_id = ?1 AND item = ?2 AND EXISTS (SELECT 1 FROM exchange_people WHERE exchange_id = ?3 AND user_id = ?1 AND item = ?2 AND source = 'mine')`).bind(user.id, item, id),
    ]);
  });
  return json({ ...(await view(env, id, user.id)), trade: await tradeView(env, user.id) }, request, env);
}

/* ---- The day ---- */
/* What goes out for someone who chose nothing, or whose choice cannot be
   bought any more: the first thing their person wishes for within the
   coins set aside, else one of the dearest things the Shop sells within
   them that the person does not have. */
type Stock = { wishes: Map<string, string[]>; has: Set<string>; fresh: Set<string> };
async function stockOf(env: Env, people: Person[]): Promise<Stock> {
  const ids = JSON.stringify(people.map((p) => p.user_id)), read = (sql: string) => env.DB.prepare(sql).bind(ids);
  const [w, h, b] = await env.DB.batch<any>([
    read(`SELECT user_id, item FROM wishlists WHERE user_id IN (SELECT value FROM json_each(?1)) ORDER BY user_id, pos`),
    read(`SELECT user_id, item FROM trade_holdings WHERE user_id IN (SELECT value FROM json_each(?1)) UNION SELECT to_id, item FROM gifts WHERE to_id IN (SELECT value FROM json_each(?1)) AND held_at IS NULL`),
    read(`SELECT id, created_at FROM users WHERE id IN (SELECT value FROM json_each(?1))`),
  ]);
  const wishes = new Map<string, string[]>();
  for (const r of w!.results) wishes.set(r.user_id, [...(wishes.get(r.user_id) ?? []), r.item]);
  return { wishes, has: new Set(h!.results.map((r) => `${r.user_id} ${r.item}`)), fresh: new Set(b!.results.filter((r) => Date.now() - Date.parse(r.created_at) < NEW_MS).map((r) => r.id)) };
}
const buyable = (stock: Stock, to: string, aside: number, i: string, today: Date) => giveable(i) && !stock.has.has(`${to} ${i}`) && (priceOf(itemById(i)!) as number) <= aside && forSale(itemById(i)!, today);
function instead(stock: Stock, to: string, aside: number, today: Date): string | null {
  const fits = (i: string) => buyable(stock, to, aside, i, today);
  const wished = (stock.wishes.get(to) ?? []).find(fits);
  if (wished) return wished;
  const shop = ITEMS.filter((i: any) => !i.country && fits(i.id)), top = Math.max(0, ...shop.map((i: any) => priceOf(i) as number)), best = shop.filter((i: any) => priceOf(i) === top);
  return best.length ? best[crypto.getRandomValues(new Uint32Array(1))[0]! % best.length]!.id : null;
}
/* One person's present, given and received: the statements, which do
   nothing when their row is marked already. */
function giving(env: Env, ex: Exchange, p: Person, people: Person[], stock: Stock, today: Date): D1PreparedStatement[] {
  const to = people.find((x) => x.user_id === p.gives_to), now = iso(Date.now()), claim = randomToken(12);
  /* A thing from the Shop chosen days ago may cost more now, or have left
     it, or have reached them another way: another goes in its place. */
  const kept = !!p.item && (p.source === "mine" || (!!to && buyable(stock, to.user_id, p.aside, p.item, today)));
  const item = to ? (kept ? p.item : instead(stock, to.user_id, p.aside, today)) : null;
  const mark = env.DB.prepare(`UPDATE exchange_people SET done = ? WHERE exchange_id = ? AND user_id = ? AND done IS NULL`).bind(claim, ex.id, p.user_id);
  const mine = `EXISTS (SELECT 1 FROM exchange_people WHERE exchange_id = '${ex.id.replace(/[^\w-]/g, "")}' AND user_id = ?1 AND done = ?2)`;
  /* Nobody to give to, or nothing in the Shop they lack: all back. */
  if (!to || !item) return [mark, ...presentBack(env, ex, p, now), ...coinsBack(env, ex, p, now)];
  const price = kept && p.source === "mine" ? 0 : (priceOf(itemById(item)!) as number), worth = shopPrice(item) as number, fresh = stock.fresh.has(p.user_id), gift = randomToken(12);
  return [
    mark,
    env.DB.prepare(`INSERT INTO gifts (id, from_id, to_id, item, price, worth, fresh, note, secret, named, opened_at, at, ok, exchange) SELECT ?3, ?1, ?4, ?5, ?6, ?7, ?8, ?9, 0, 1, ?10, ?10, 1, ?11 WHERE ${mine}`)
      .bind(p.user_id, claim, gift, to.user_id, item, price, worth, +fresh, kept ? p.note : null, now, ex.id),
    env.DB.prepare(`UPDATE trade_purses SET coins = coins + ?3, updated_at = ?4 WHERE user_id = ?1 AND ${mine}`).bind(p.user_id, claim, p.aside - price, now),
    ...(fresh ? [env.DB.prepare(`INSERT INTO trade_new_coins (id, user_id, coins, at) SELECT ?3, ?4, ?5, ?6 WHERE ${mine}`).bind(p.user_id, claim, gift, to.user_id, worth, now)] : []),
    ...delivery(env, gift, to.user_id, claim, now),
  ];
}
/* Open it for everyone: the presents three to a batch, each marked in the
   batch that gives it, so a second run gives only what is left; then the
   notices and the end of it together. Until those are written it is not
   over, and the next look or the next sweep goes on. */
const AT_ONCE = 3;
async function openDue(env: Env, id: string): Promise<void> {
  await held(env, id, async (ex0, all0) => {
    let ex = ex0, all = all0;
    if ((ex.state !== "drawn" && ex.state !== "open") || Date.parse(ex.opens_at) > Date.now()) return;
    const started = all.some((p) => p.done);
    /* Never drawn, or somebody's account has gone since: names first. */
    const ids = new Set(inIt(all).map((p) => p.user_id));
    if (ex.state === "open" || (!started && inIt(all).some((p) => !p.gives_to || !ids.has(p.gives_to)))) {
      await settleNames(env, ex, all);
      ex = (await exchangeOf(env, id))!; all = await peopleOf(env, id);
      if (ex.state !== "drawn") return;
    }
    const people = inIt(all), left = people.filter((p) => !p.done), today = new Date();
    if (left.length) {
      const stock = await stockOf(env, people);
      for (let i = 0; i < left.length; i += AT_ONCE) {
        const some = left.slice(i, i + AT_ONCE);
        try { await env.DB.batch(some.flatMap((p) => giving(env, ex, p, all, stock, today))); } catch {
          /* One of them could not be: each alone, so the others are given. */
          for (const p of some) await env.DB.batch(giving(env, ex, p, all, stock, today));
        }
      }
    }
    const say = tell(env, people.map((p) => p.user_id), "open", ex);
    await env.DB.batch([...say.rows, env.DB.prepare(`UPDATE exchanges SET state = 'done' WHERE id = ?`).bind(id)]);
    await pushTogether(env, say.notes);
  });
}
/* The hourly sweep (src/sweep.ts): draw what is a day from opening, and
   open what is due. A few at a time, the longest untouched first, so one
   that cannot be opened never keeps the others waiting; whoever looks at
   theirs opens it at once. */
const A_SWEEP = 2;
export async function sweepExchanges(env: Env, nowMs = Date.now()): Promise<void> {
  const { results } = await env.DB.prepare(`SELECT id, opens_at FROM exchanges WHERE (state = 'open' AND opens_at <= ?1) OR (state = 'drawn' AND opens_at <= ?2) ORDER BY COALESCE(busy_at, ''), opens_at LIMIT ${A_SWEEP}`).bind(iso(nowMs + DRAW_BEFORE_DAYS * DAY), iso(nowMs)).all<{ id: string; opens_at: string }>();
  for (const e of results ?? []) {
    try {
      if (Date.parse(e.opens_at) <= nowMs) await openDue(env, e.id);
      else await held(env, e.id, async (ex, people) => { if (ex.state === "open") await settleNames(env, ex, people); });
    } catch (err) { console.error("[guerillatype-api] an exchange could not be drawn or opened; the next sweep tries again", err); }
  }
}
