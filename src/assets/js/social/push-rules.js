/* Notifications on people's devices (release 78; plans/boards.md,
   "Release 78, notifications on people's devices", P.1 A to P.6 A).

   The rules the account service and the site share: which group each
   notice kind belongs to, what each group starts as, how often a device
   may be told (P.4), and the words of a notification (P.3). Plain data
   and pure functions, so the Worker (workers/api/src/push/), the
   Settings page, the inbox's offer and scripts/check-push.mjs all read
   the same file.

   P.1: five groups, each a switch on each device. Every one starts on
   once a device turns notifications on (the owner, 23 November 2026:
   "turn on all notifications and all features as default"), and each
   can be turned off. A sixth, `owner`, is the site owner's own (P.6): a new
   message on the desk, on by default, and shown in Settings only to the
   owner's account. A notice kind joins a group with one line in
   KIND_GROUP; a kind with no line never notifies.

   P.3: who and what, never what was typed. A notification is built from
   the sender's handle (generated, never typed), a group's name (made by
   the site from two words), a message's reference (M- and digits), a
   status of the board's own list, and this file's fixed words. Nothing
   else in a notice reaches it: no phrase, no run, no link, no title, no
   number. */

import { STATUSES } from "../board/fields.js";
import { TOPICS } from "../messages/fields.js";

/* The groups, in the order Settings shows them, with their names there
   and whether each starts on: all of them, since 23 November 2026. */
export const GROUPS = Object.freeze([
  { id: "duels", label: "Duels and races", on: true },
  { id: "replies", label: "Replies to my messages", on: true },
  { id: "asks", label: "Asks and friend requests", on: true },
  { id: "social", label: "Reactions and runs", on: true },
  { id: "board", label: "Board news", on: true },
  /* Starred leaderboards reset (release 95): on, as every group is. */
  { id: "boards", label: "Starred leaderboards", on: true },
  /* The daily race's reminder (release 542), apart from Duels and races,
     so it can be turned off without losing an ask to race. */
  { id: "reminders", label: "Race reminders", on: true },
]);
/* The owner's own group (P.6 A): on by default, for the owner alone,
   since only the owner's account is ever sent such a notice. */
export const OWNER_GROUP = Object.freeze({ id: "owner", label: "New messages on the desk", on: true });
export const GROUP_IDS = Object.freeze([...GROUPS.map((g) => g.id), OWNER_GROUP.id]);

/* Every inbox kind (workers/api/src/social/inbox.ts, KINDS) and its
   group. A later kind joins a group with one line here. */
export const KIND_GROUP = Object.freeze({
  /* The owner's desk (release 77): a new message or an answer in one. */
  desk: "owner",
  race: "duels",
  duel: "duels",
  duel_result: "duels",
  duel_declined: "duels",
  group_race: "duels",
  bracket: "duels",
  relay: "duels",
  message: "replies",
  /* My reply in a live chat, while your box is closed (plans/live-help.md,
     L2; the owner, December 10, 2026). */
  chat: "replies",
  group_invite: "asks",
  /* A camp passed to you when the person who kept it left. */
  camp_keeper: "asks",
  partner_ask: "asks",
  book_ask: "asks",
  /* A friend request (release 83). */
  friend_ask: "asks",
  reaction: "social",
  phrase: "social",
  run: "social",
  suggest: "social",
  shared: "social",
  board: "board",
  /* Your starred boards reset (release 95), in one notice. */
  lb_reset: "boards",
  /* Your open duel closed (release 97). */
  open_duel: "duels",
  /* Someone took your open duel, and the later ones in one notice a day (D2). */
  open_duel_taken: "duels",
  open_duel_more: "duels",
  /* A friend asks you to race now (release 479, L2). */
  live_duel: "duels",
  /* A golf match: a friend asks you to one, or somebody has played yours. */
  golf_ask: "duels",
  golf_in: "duels",
  /* A friend asks you to play together (workers/api/src/play). */
  play_ask: "duels",
  /* The daily race starts within the hour (release 542). */
  daily_race: "reminders",
  /* People raced your past race (release 546), one notice a day. */
  past_race: "duels",
  /* The welcome dispatch (22 November 2026), in my words like a reply.
     It is made with the account, before any device can turn
     notifications on, so it is in a group for completeness only. */
  welcome: "replies",
  /* An older account is now the owner's friend (22 November 2026). It
     is written straight to the Field Post, never through putNotice, so
     no device is sent it; it is in a group for completeness only. */
  owner_friend: "replies",
  /* The Trading Post: an offer on your listing, a counter, a trade done. */
  trade: "asks",
  /* A present from a friend, and word of one you gave. */
  gift: "asks",
  exchange: "asks",
  gift_news: "asks",
  /* A thing on your wishlist is listed in Trades. */
  wish: "asks",
  /* The yearly campaign's letter (plans/support.md), put in your own Field
     Post once a year. No push is ever sent for it (support/routes.ts), so
     it is in a group for completeness only, like the welcome. */
  letter: "replies",
});

export const groupOf = (kind) => (Object.prototype.hasOwnProperty.call(KIND_GROUP, kind) ? KIND_GROUP[kind] : null);

/** A device's switches as they start: each group's own default.
   @returns {Record<string, boolean>} */
export function defaultGroups() {
  /** @type {Record<string, boolean>} */
  const out = {};
  for (const g of GROUPS) out[g.id] = g.on;
  out[OWNER_GROUP.id] = OWNER_GROUP.on;
  return out;
}

/* The switches a device sent, made whole: a missing or wrong value takes
   the default; anything that is not a group is dropped. */
export function cleanGroups(v) {
  const out = defaultGroups();
  if (v && typeof v === "object") for (const id of GROUP_IDS) if (typeof v[id] === "boolean") out[id] = v[id];
  return out;
}

/* ---- P.4: how often ---- */

/* At most one notification every 15 minutes on a device. */
export const WINDOW_MS = 15 * 60 * 1000;
/* Quiet hours, 10 PM to 8 AM in the person's own time, on by default
   (P.4 A). Minutes after midnight. */
export const QUIET_DEFAULT = Object.freeze({ on: true, from: 22 * 60, to: 8 * 60 });

const isMinute = (x) => Number.isInteger(x) && x >= 0 && x < 1440;

/* Quiet hours as a device sent them, made whole. Settings offers whole
   hours; any minute of the day is kept. */
export function cleanQuiet(v) {
  const q = { ...QUIET_DEFAULT };
  if (v && typeof v === "object") {
    if (typeof v.on === "boolean") q.on = v.on;
    if (isMinute(v.from)) q.from = v.from;
    if (isMinute(v.to)) q.to = v.to;
  }
  return q;
}

/* An IANA time zone this runtime knows, or null. */
export function cleanZone(tz) {
  if (typeof tz !== "string" || !/^[A-Za-z][A-Za-z0-9_+\-/]{0,63}$/.test(tz)) return null;
  try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); return tz; } catch { return null; }
}
/* Minutes east of UTC, as a device last saw them (-getTimezoneOffset()). */
export const cleanOffset = (x) => (Number.isInteger(x) && x >= -840 && x <= 840 ? x : 0);

/* The minute of the day at `now` where the device is: by its time zone,
   which follows summer time, or else by the offset it last sent. */
export function localMinute(now, tz, offset) {
  if (tz) {
    try {
      const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(now));
      const h = Number((parts.find((p) => p.type === "hour") || {}).value);
      const m = Number((parts.find((p) => p.type === "minute") || {}).value);
      if (Number.isInteger(h) && Number.isInteger(m)) return ((h % 24) * 60 + m) % 1440;
    } catch {}
  }
  const utc = Math.floor(now / 60000) % 1440;
  return (((utc + cleanOffset(offset)) % 1440) + 1440) % 1440;
}

/* Whether a minute of the day falls in quiet hours. From 10 PM to 8 AM
   wraps past midnight; the same hour twice means none. */
export function inQuiet(minute, quiet) {
  if (!quiet || !quiet.on || quiet.from === quiet.to) return false;
  return quiet.from < quiet.to ? minute >= quiet.from && minute < quiet.to : minute >= quiet.from || minute < quiet.to;
}

/* What a device does with one notice that arrives at `now`. `state` is
   the device's own: `last`, when it was last told (ms, 0 for never), and
   `held`, how many arrived since then without a notification.

   - In quiet hours: nothing, now or later. What arrives waits in the
     inbox; the count of held notices is cleared, so the hours never end
     in a notification about them.
   - Fifteen minutes or more since the last: tell it now. With others
     held, they are gathered into this one ("3 new in your inbox").
   - Sooner: hold it, to be gathered into the next.

   Returns { send, count, state }: `count` is how many the notification
   covers (1 for the notice's own line). */
export function decide({ now, state, quiet, tz, offset }) {
  const last = Number(state && state.last) || 0;
  const held = Number(state && state.held) || 0;
  if (inQuiet(localMinute(now, tz, offset), quiet)) return { send: false, count: 0, state: { last, held: 0 } };
  if (now - last >= WINDOW_MS) return { send: true, count: held + 1, state: { last: now, held: 0 } };
  return { send: false, count: 0, state: { last, held: held + 1 } };
}

/* A live chat's notification (the owner, December 10, 2026): it goes at
   once, outside the fifteen minutes, since a chat waits for it; quiet
   hours still hold. What was held for the fifteen minutes stays held. */
export function decideNow({ now, state, quiet, tz, offset }) {
  const last = Number(state && state.last) || 0;
  const held = Number(state && state.held) || 0;
  if (inQuiet(localMinute(now, tz, offset), quiet)) return { send: false, count: 0, state: { last, held } };
  return { send: true, count: 1, state: { last, held } };
}

/* The hourly sweep's look at a device with notices held: once fifteen
   minutes have passed, they go as one notification, unless it is quiet
   hours, when they are dropped. */
export function flush({ now, state, quiet, tz, offset }) {
  const last = Number(state && state.last) || 0;
  const held = Number(state && state.held) || 0;
  if (!held) return { send: false, count: 0, state: { last, held: 0 } };
  if (inQuiet(localMinute(now, tz, offset), quiet)) return { send: false, count: 0, state: { last, held: 0 } };
  if (now - last >= WINDOW_MS) return { send: true, count: held, state: { last: now, held: 0 } };
  return { send: false, count: 0, state: { last, held } };
}

/* How long a push service may hold a notification for a device that is
   away, in seconds: never past the start of its quiet hours, so nothing
   arrives in them late (P.4), and four hours at most; a minute at least. */
export const TTL_MAX = 4 * 3600;
export function ttlFor({ now, quiet, tz, offset }) {
  if (!quiet || !quiet.on || quiet.from === quiet.to) return TTL_MAX;
  const minute = localMinute(now, tz, offset);
  const until = (quiet.from - minute + 1440) % 1440;
  return Math.max(60, Math.min(TTL_MAX, until * 60 - Math.floor((now % 60000) / 1000)));
}

/* ---- P.3: the words ---- */

export const TITLE = "GuerillaType";
const HANDLE = /^[A-Za-z0-9-]{3,64}$/;
const NAME = /^[A-Za-z][A-Za-z' -]{0,39}$/;
const REF = /^M-\d{4,8}$/;
const ID = /^[A-Za-z0-9_-]{8,40}$/;

/* A group's name, as the site made it, or null. */
const nameOf = (d) => (d && typeof d.name === "string" && NAME.test(d.name) ? d.name : null);

/* One notice's line: who and what. `who` is the sender's handle where the
   inbox would name them, or null for "Someone". `turn` marks a bracket's
   or relay's notice come back because it is your turn. */
export function lineFor(n, who) {
  const by = typeof who === "string" && HANDLE.test(who) ? who : "Someone";
  const d = n && n.data && typeof n.data === "object" ? n.data : {};
  const name = nameOf(d);
  const inGroup = name ? ` in ${name}` : " in your camp";
  switch (n && n.kind) {
    case "race": return `${by} raced your run.`;
    case "reaction": return `${by} reacted to your ${d.about === "duel" ? "duel" : "race"}.`;
    case "phrase": return `${by} sent you a phrase.`;
    case "run": return `${by} sent you a run to beat.`;
    case "duel": return d.handicap ? `${by} invites you to a handicap duel.` : `${by} sent you a duel.`;
    case "duel_result": return `Your duel with ${by === "Someone" ? "a friend" : by} has a result.`;
    case "duel_declined": return `${by} declined your handicap duel.`;
    case "group_invite": return name ? `${by} invites you to the camp ${name}.` : `${by} invites you to a camp.`;
    case "camp_keeper": return name ? `You now keep the camp ${name}.` : "You now keep your camp.";
    case "partner_ask": return `${by} asks you to be study partners.`;
    case "book_ask": return `${by} asks you to type a book together.`;
    case "friend_ask": return `${by} asks to be your friend.`;
    case "group_race": return `${by} started a race${inGroup}.`;
    case "bracket": return n.turn ? `A duel of yours is open in the bracket${inGroup}.` : `${by} started a bracket${inGroup}.`;
    case "relay": return n.turn ? `Your part of the relay${inGroup} is open.` : `${by} started a relay${inGroup}.`;
    case "welcome": return "Welcome to the Revolution, Comrade.";
    case "owner_friend": return `You are now friends with ${by === "Someone" ? "the site's owner" : by}.`;
    case "message": return typeof d.ref === "string" && REF.test(d.ref) ? `I replied to your message ${d.ref}.` : "I replied to your message.";
    case "chat": return "I replied in our chat.";
    case "board": return d.status && Object.prototype.hasOwnProperty.call(STATUSES, d.status) ? `A post you follow is now ${STATUSES[d.status]}.` : "A post you follow has an update.";
    case "suggest": return `${by} suggests something for you to type.`;
    case "shared": return `You and ${by === "Someone" ? "a friend" : by} earned an achievement together.`;
    /* The Trading Post: who and what, never the item or the coins. */
    case "trade":
      if (d.what === "offer") return `${by} made an offer on your listing.`;
      if (d.what === "counter") return `${by} countered your offer.`;
      if (d.what === "done") return `Your trade with ${by === "Someone" ? "another trader" : by} is done.`;
      return "Something new in Trades.";
    case "play_ask": return `${by} asks you to play ${d.game === "tug" ? "Tug of War" : "Boss raid"} now.`;
    /* A gift's own notice never says from whom: it may be a secret. */
    case "gift": return "A friend gave you a present.";
    case "gift_news": return d.what === "guessed" ? `${by} guessed who sent the present.` : `${by} says thank you for your present.`;
    /* A gift exchange: an invitation names its sender, and nothing after it
       names anybody. */
    case "exchange": {
      const what = d.name === "Secret Santa" ? "Secret Santa" : "gift exchange";
      if (d.what === "invite") return `${by} invites you to a ${what}.`;
      if (d.what === "drawn") return `The names are drawn for the ${what}.`;
      if (d.what === "moved") return `You have a new name in the ${what}.`;
      if (d.what === "open") return `The ${what} is open.`;
      return `The ${what} is off.`;
    }
    case "wish": return "A thing on your wishlist is listed in Trades.";
    case "golf_ask": return `${by} asks you to a golf match.`;
    case "golf_in": return `${typeof d.handle === "string" && HANDLE.test(d.handle) ? d.handle : by} played your golf match.`;
    case "live_duel": return `${by} asks you to race now.`;
    case "daily_race": return "The daily race starts within the hour.";
    case "past_race": {
      const m = Number(d.n) || 0;
      return m === 1 ? "1 person raced your race." : `${m > 1 ? m : "Some"} people raced your race.`;
    }
    case "open_duel_taken": return `${typeof d.handle === "string" && HANDLE.test(d.handle) ? d.handle : by} took your open duel.`;
    case "open_duel_more": {
      const m = Number(d.more) || 0;
      return m === 1 ? "1 more person took your open duel." : `${m > 1 ? m : "More"} people took your open duel.`;
    }
    case "open_duel": {
      const t = Number(d.takers) || 0;
      return t ? `Your open duel has closed: ${t} ${t === 1 ? "person" : "people"} took it.` : "Your open duel has closed.";
    }
    case "lb_reset": {
      const n2 = Array.isArray(d.boards) ? d.boards.length : 0;
      return n2 > 1 ? `${n2} of your starred leaderboards reset.` : "A starred leaderboard reset.";
    }
    default: break;
  }
  if (n && groupOf(n.kind) === OWNER_GROUP.id) return ownerLine(d);
  return "Something new in your inbox.";
}

/* The owner's own group (P.6 A): "New message M-4822: Problem.", from
   the notice's data as messages/routes.ts writes it, { ref, topic }:
   the message's reference and its topic's name, never its words. */
export function ownerLine(d) {
  /* A live chat (plans/live-help.md, L2; workers/api/src/chat/alert.ts):
     never its words, only that one began or that a message waits. */
  if (d && d.chat === "new") return "A new conversation.";
  if (d && d.chat === "msg") return "A new message in a conversation.";
  const ref = d && typeof d.ref === "string" && REF.test(d.ref) ? ` ${d.ref}` : "";
  const topic = d && typeof d.topic === "string" && Object.prototype.hasOwnProperty.call(TOPICS, d.topic) ? `: ${TOPICS[d.topic].name}` : "";
  /* A sender's answer in a thread (release 77 writes `answer`), as the
     inbox says it: "An answer in M-4821". */
  if (d && d.answer === true) return `An answer in${ref || " a message"}${topic}.`;
  return `New message${ref}${topic}.`;
}
/* And where it goes: the thread on the desk, by the notice's ref, the
   message's id, as the owner's alert links to it (/desk/#<id>). */
export const ownerUrl = (ref) => (typeof ref === "string" && ID.test(ref) ? `/desk/#${ref}` : "/desk/");

/* Where pressing it goes: that notice in the inbox, or for the owner's
   group the thread on the desk. */
export function urlFor(n) {
  if (n && groupOf(n.kind) === OWNER_GROUP.id) return n.data && (n.data.chat === "new" || n.data.chat === "msg") ? "/desk/#chat" : ownerUrl(n.ref);
  /* A reply in a live chat opens the box on that conversation. */
  if (n && n.kind === "chat") return typeof n.ref === "string" && ID.test(n.ref) ? `/?chat=${n.ref}` : "/";
  return n && typeof n.id === "string" && ID.test(n.id) ? `/you/inbox/#notice-${n.id}` : "/you/inbox/";
}

/** What is sent to a device, before it is encrypted for it: the title,
   one line, where pressing it goes, and a tag, so a newer notification
   about the same notice replaces an older one. `count` over 1 gathers
   that many into one (P.4).
   @param {any} n
   @param {{ who?: string | null, count?: number }} [o] */
export function payloadFor(n, { who = null, count = 1 } = {}) {
  if (count > 1) return { title: TITLE, body: `${count} new in your inbox.`, url: "/you/inbox/", tag: "gt-inbox" };
  return { title: TITLE, body: lineFor(n, who), url: urlFor(n), tag: n && typeof n.id === "string" && ID.test(n.id) ? `gt-${n.id}` : "gt-inbox" };
}
