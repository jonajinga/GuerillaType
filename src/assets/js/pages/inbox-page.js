/* The Inbox page, /you/inbox/ (release 35; plans/boards.md, R1 to R10).

   Builds with accounts only (src/you-inbox.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in: GET /inbox, then one row for each notice, newest first, a
   plain mail list since the Apple way's family H (mailHead, below): who
   it is from, the subject and a quiet time, and the dispatch itself,
   with what to do next, opened under its row by a press. Built with DOM
   calls (a handle is generated and safe, but the page
   should not have to rely on that). Opening the page marks every notice
   seen, which clears the dot on You (social/notice-dot.js). The
   switches, in the sheet What can reach you, are the account service's (inbox_prefs); each is saved as it
   is pressed and put back if the save fails.

   An account service from before release 35 answers 404: the page says
   the inbox is not ready and shows no switches.

   A group race (release 41e) leaves one notice, which says how the race
   stands now: open until when, your place so far, or ended. Type it
   opens the race while it is open and untyped; Open goes to Group race
   after that.

   A suggestion (release 57) holds a kind and the site's own id for one
   of its things (social/suggest-item.js). The page names it by the
   site's own title, read from the site's lists when such a notice is
   there, and shows nothing it cannot find: "something this site no
   longer has", with Delete only. Open goes to it; a theme has Use it,
   which puts the theme on, as choosing it in Settings does. The switch
   for it shows only once the account service has answered with it.

   Notifications (release 78): once something has arrived, the offer at
   the top asks "Get these on this device?" (offer, below), and a
   notification pressed on a device opens /you/inbox/#notice-<id>, which
   marks that notice (opened). */

import { isShared } from "../engine/poem-id.js";
import { duelVerdict } from "../social/duel-verdict.js";
import { boardName, isBoard } from "../lb/boards.js";
import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { itemHref, testName } from "../social/suggest-item.js";
import { sharesLine, verdictLine, replayNote } from "../social/handicap.js";
import { browserAverage } from "../social/my-average.js";
import { earnedLine } from "../social/shared-achievements.js";
import { seriesLine } from "../social/best-of.js";
import { dispatchText, termsText } from "../engine/trading-post.js";
import { noteText } from "../engine/gifts.js";

/* Your average for a handicap duel you were asked to (release 58): the
   one the account service recorded from replayed runs, or this
   browser's, which Accept handicap sends. Null with neither. */
function handicapAverage(n) {
  const rec = n && n.handicap && n.handicap.mine;
  if (rec && rec.avg > 0) return { avg: rec.avg, replayed: !!rec.replayed };
  const own = browserAverage();
  return own ? { avg: own, replayed: false } : null;
}
import { PHRASES } from "../social/phrases.js";
import { setNoticeCount, setLocalNotices } from "../social/notice-dot.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { discNode } from "../social/person.js";
import { codenameText, insigniaInLine } from "../social/rank-tag.js";
import { $ } from "../util/dom.js";
import { STATUSES } from "../board/fields.js";
import { placeText, untilText } from "../social/group-race.js";
import { timeText as relayTime } from "../social/relay.js";
import { ownerFriendDispatch, welcomeDispatch } from "../social/welcome.js";
import { getActive, updateActive } from "../profiles.js";
import { fieldReports, markGone, markSeen, reportOn, FIELD_REPORT_KIND, COACH_LABEL } from "../engine/field-report.js";

let api = null;
const loadApi = () => (api ||= import("../net/inbox-api.js"));

const speed = (wpm) => speedText(Number(wpm) || 0, speedUnit());
/* A codename as the service makes it (a notice's own data, drawn as text). */
const TAKER = /^[A-Za-z0-9-]{3,64}$/;
const LIVE_CODE = /^[A-Z0-9]{4}-[A-Z0-9]{4}$/;

/* The quiet time at the right of a row (the Apple way, family H): the
   time today, Yesterday, the day of the week within the week, then the
   date. */
export function whenText(iso, now = new Date()) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.ceil((midnight - d) / 86400000);
  if (days <= 1) return "Yesterday";
  if (days < 7) return d.toLocaleDateString("en-US", { weekday: "long" });
  return d.toLocaleDateString("en-US", d.getFullYear() === now.getFullYear() ? { month: "long", day: "numeric" } : { month: "long", day: "numeric", year: "numeric" });
}

/* A dispatch as one row of a plain mail list (the Apple way, family H;
   the board's H2): who it is from, the time at the right, the subject
   under them, and an unread dot, with the unread row's sender in bold,
   so it is marked by weight and not by the dot alone. The row is a
   button; pressing it opens the dispatch under it (`body`): its picture,
   its words, and what to do next.

   The sender and the subject are the dispatch's own line: "Scout
   BrassKestrel482 asks to be your friend." is drawn as the sender, then
   "Asks to be your friend." (the first letter raised by CSS), and the
   line's words stay whole in .inbox__line for a screen reader. A line
   that does not begin with its sender (a duel's result, the welcome)
   keeps its words, with the sender, or GuerillaType, drawn above it. */
const SITE_NAME = "GuerillaType";
export function mailHead(line, { prefix = "", from = "", title = "", when = "", unread = false } = {}) {
  const head = document.createElement("button");
  head.type = "button";
  head.className = "inbox__head";
  head.setAttribute("aria-expanded", "false");
  const mark = document.createElement("span");
  mark.className = "inbox__mark";
  mark.setAttribute("aria-hidden", "true");
  head.append(mark);
  const main = document.createElement("span");
  main.className = "inbox__line";
  let rest = line;
  if (prefix && line.startsWith(prefix)) {
    const f = document.createElement("span");
    f.className = "inbox__from";
    f.textContent = prefix;
    main.append(f);
    rest = line.slice(prefix.length);
    const gap = /^[\s:,]*/.exec(rest)[0];
    if (gap) {
      const sep = document.createElement("span");
      sep.className = "inbox__sep";
      sep.textContent = gap;
      main.append(sep);
      rest = rest.slice(gap.length);
    }
  } else {
    const f = document.createElement("span");
    f.className = "inbox__from";
    f.textContent = from || SITE_NAME;
    head.append(f);
  }
  const subject = document.createElement("span");
  subject.className = "inbox__subject";
  if (title && rest.includes(title)) {
    /* A book's title in italics, as everywhere on the site. */
    const i = document.createElement("i");
    i.textContent = title;
    const at = rest.indexOf(title);
    subject.append(rest.slice(0, at), i, rest.slice(at + title.length));
  } else subject.textContent = rest;
  main.append(subject);
  head.append(main);
  const w = document.createElement("span");
  w.className = "inbox__when";
  w.textContent = when;
  head.append(w);
  if (unread) {
    const u = document.createElement("span");
    u.className = "sr-only inbox__unread";
    u.textContent = ", unread";
    head.append(u);
  }
  return head;
}

/* Opens or closes a row's dispatch. */
function setOpen(li, open) {
  const head = li.querySelector(":scope > .inbox__head");
  const body = li.querySelector(":scope > .inbox__body");
  if (!head || !body) return;
  head.setAttribute("aria-expanded", String(open));
  body.hidden = !open;
  /* Opened, it is read: the weight goes (the Field Post was marked seen
     when it opened). */
  if (open && li.hasAttribute("data-new")) {
    li.removeAttribute("data-new");
    const u = head.querySelector(".inbox__unread");
    if (u) u.remove();
  }
}

/* A row: the head, then the dispatch, closed. */
function mailRow(li, head, parts, open) {
  const body = document.createElement("div");
  body.className = "inbox__body";
  body.id = `inbox-body-${String(li.dataset.id || "").replace(/[^A-Za-z0-9_-]/g, "")}`;
  head.setAttribute("aria-controls", body.id);
  body.append(...parts);
  head.addEventListener("click", () => setOpen(li, head.getAttribute("aria-expanded") !== "true"));
  li.append(head, body);
  setOpen(li, !!open);
  return body;
}

function timeText(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/* The library's book titles, for an ask to type a book together, which
   names the book by its id. Fetched only when such a notice is there. */
let lib = null;
const loadTitles = () => (lib ||= fetch("/data/library-list.json").then((r) => (r.ok ? r.json() : null)).catch(() => null)
  .then((j) => new Map(((j && j.books) || []).map((b) => [b[0], b[1]]))));

/* The names of what friends suggest (release 57), each from the list the
   site's own pages read, fetched only when a suggestion needs it:
   { books, quotes (id -> author), poems, shelves, themes }, each a Map. */
const fetchJson = (url) => fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null);
const NAMES = {
  books: () => loadTitles(),
  quotes: () => fetchJson("/data/quotes-list.json").then((j) => {
    const authors = (j && j.authors) || [];
    return new Map(((j && j.rows) || []).map((q) => [q[0], (authors[q[2]] && authors[q[2]][0]) || ""]));
  }),
  poems: () => fetchJson("/data/poetry.json").then((j) => new Map((Array.isArray(j) ? j : []).map((p) => [p.id, p.title]))),
  themes: () => fetchJson("/data/themes.json").then((j) => new Map((Array.isArray(j) ? j : []).map((t) => [t.id, t.name]))),
  shelves: async () => {
    try { return new Map(JSON.parse(document.getElementById("inbox-shelves").textContent)); } catch { return new Map(); }
  },
};
const LIST_OF = { book: "books", quote: "quotes", poem: "poems", theme: "themes", shelf: "shelves" };
async function loadNames(notices) {
  const want = new Set(notices.filter((n) => n.kind === "suggest" && n.data).map((n) => LIST_OF[n.data.kind]).filter(Boolean));
  const out = {};
  await Promise.all([...want].map(async (k) => { out[k] = await NAMES[k](); }));
  /* A poem from the shared files is asked for by its id. */
  const shared = notices.filter((n) => n.kind === "suggest" && n.data && n.data.kind === "poem" && isShared(n.data.id)).map((n) => n.data.id);
  if (shared.length && out.poems) await import("../engine/poem-store.js").then((m) => m.poemsByIds(shared)).then((m) => { for (const [id, p] of m) out.poems.set(id, p.title); }).catch(() => {});
  return out;
}

/* A suggestion in words: [line, the part in italics or ""], or null for
   a thing the site cannot find. `names` is loadNames' answer. */
export function suggestion(n, names = {}) {
  const who = sender(n) || "Someone";
  const d = n.data || {};
  const get = (k) => (names[LIST_OF[d.kind]] && names[LIST_OF[d.kind]].get(d.id)) || "";
  switch (d.kind) {
    case "book": { const t = get(); return t ? [`${who} suggests ${t}.`, t] : null; }
    case "quote": { if (!names.quotes || !names.quotes.has(d.id)) return null; const a = get(); return [a ? `${who} suggests a quote by ${a}.` : `${who} suggests a quote.`, ""]; }
    case "poem": { const t = get(); return t ? [`${who} suggests the poem “${t}”.`, ""] : null; }
    case "shelf": { const t = get(); return t ? [`${who} suggests the shelf ${t}.`, ""] : null; }
    case "theme": { const t = get(); return t ? [`${who} suggests the theme ${t}.`, ""] : null; }
    case "test": { const t = testName(d); return t ? [`${who} suggests a test: ${t}.`, ""] : null; }
    default: return null;
  }
}

/* Where each ask is answered (15 November 2026): the notice points there. */
export const ASK_PAGES = {
  group_invite: { href: "/camps/", aria: "Open Camps, to join or decline" },
  partner_ask: { href: "/menu/you/", aria: "Open You, to answer" },
  book_ask: { href: "/you/books/", aria: "Open Books together, to join or decline" },
};

/* What a notice says: [line, sub]. The sub ends with the day. `titles`
   maps a library book's id to its title. */
/* Who sent a dispatch, rank and codename ("Scout BrassKestrel482"), or
   "" for nobody named. The rank is the account service's (fromRankNo). */
const sender = (n) => (n && n.from ? codenameText(n.from, n.fromRankNo) : "");

/* Race this (release 546): "2 people raced your race of December 14.
   CedarHeron219 beat you." The day is the race's, in UTC as kept. */
export function pastRaceLine(d) {
  const n = Math.max(1, Math.floor(Number(d && d.n)) || 1);
  const at = d && /^\d{4}-\d{2}-\d{2}$/.test(d.day || "") ? new Date(`${d.day}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" }) : "";
  const beat = Math.max(0, Math.floor(Number(d && d.beat)) || 0);
  const by = d && typeof d.by === "string" && TAKER.test(d.by) ? d.by : "";
  const first = `${n} ${n === 1 ? "person" : "people"} raced your race${at ? ` of ${at}` : ""}.`;
  const second = !beat ? (n === 1 ? "You stayed ahead." : "You stayed ahead of every one.")
    : by ? (beat === 1 ? `${by} beat you.` : `${by} and ${beat - 1} more beat you.`)
    : beat === 1 ? (n === 1 ? "They beat you." : "One of them beat you.") : `${beat} of them beat you.`;
  return `${first} ${second}`;
}

/* A result between two as a score (the owner, December 22, 2026;
   plans/small-details.md, number 5): what it was, two names over two
   figures, and the one ahead ticked. Null for a notice that is not a
   result, or whose two speeds did not both come: its sentence stands.
   { what, unit, note, sides: [{ name, value, won }, ...] }, yours first. */
export function scoreOf(n) {
  const d = (n && n.data) || {}, them = sender(n) || "Someone";
  const two = (a, b, what, name, outcome, note = "") => {
    if (!(Number(a) > 0) || !(Number(b) > 0)) return null;
    const unit = speedUnit(), tie = outcome ? outcome === "tie" : Math.abs(a - b) < 0.005, mine = outcome ? outcome === "mine" : a > b;
    const value = (w) => speed(w).replace(/\s+\S+$/, "");
    return { what, unit, note, sides: [{ name: "You", value: value(a), won: !tie && mine }, { name, value: value(b), won: !tie && !mine }] };
  };
  if (n.kind === "race") return two(d.theirs, d.wpm, "raced your run", them);
  if (n.kind === "open_duel_taken") return two(d.theirs, d.wpm, "", typeof d.handle === "string" && TAKER.test(d.handle) ? d.handle : "Someone");
  if (n.kind === "duel_result" && !(d.handicap && d.handicap.mine)) {
    return two(d.mine && d.mine.wpm, d.theirs && d.theirs.wpm, d.series ? `Round ${Number(d.series.round) || 1}` : "Duel", them, d.outcome, d.series ? seriesLine(d.series, sender(n) || "your friend") : "");
  }
  return null;
}
/* The score drawn, for the eye alone: the notice's sentence stays in the
   row for a screen reader. */
function drawScore(head, s) {
  const subject = head.querySelector(".inbox__subject");
  subject.classList.add("visually-hidden");
  const el = (cls, text = "") => { const x = document.createElement("span"); x.className = cls; x.textContent = text; return x; };
  const box = el("inbox__score");
  box.setAttribute("aria-hidden", "true");
  for (const p of s.sides) {
    const side = el("inbox__side"), v = el("inbox__fig", p.value);
    if (p.won) { side.dataset.won = ""; v.insertAdjacentHTML("beforeend", icon("check")); }
    side.append(el("inbox__who", p.name), v);
    box.append(side);
  }
  box.append(el("inbox__unit", s.unit));
  if (s.note) box.append(el("inbox__note", s.note));
  if (s.what) { const w = el("inbox__what", ` ${s.what}`); w.setAttribute("aria-hidden", "true"); head.querySelector(".inbox__from").append(w); }
  subject.after(box);
}

export function noticeText(n, titles, names) {
  const who = sender(n) || "Someone";
  const from = sender(n);
  const d = n.data || {};
  /* The day is not repeated here: the time at the right of the notice's
     head already says it (whenText), and both showed "6:36 AM" and
     "Today" (the owner's survey, December 19, 2026). */
  const day = "";
  const said = n.reply != null && PHRASES[n.reply] ? `You said: ${PHRASES[n.reply]}` : "";
  const sub = (...bits) => bits.filter(Boolean).join(" · ");
  switch (n.kind) {
    case "race":
      return [`${who} raced your run: ${speed(d.wpm)} to your ${speed(d.theirs)}.`, sub(said, day)];
    case "reaction":
      return [`${who}: ${PHRASES[d.phrase] || ""}`, sub(d.about === "duel" ? "On your duel" : "On your race", day)];
    case "phrase":
      return [`${who}: ${PHRASES[d.phrase] || ""}`, day];
    case "run":
      return [`${who} sent you a run to beat: ${speed(d.wpm)}.`, day];
    case "duel": {
      const state = n.open ? `Open until ${timeText(n.endsAt)}` : n.endsAt && Date.parse(n.endsAt) > Date.now() ? "You typed it. The result comes when they have." : "This duel has ended.";
      /* A handicap duel (release 58): accept it first, with your own
         average beside the ask; the other sees it only if you do (58.2). */
      if (n.handicap && !n.handicap.accepted) {
        const avg = handicapAverage(n);
        const yours = !avg ? "A handicap duel needs your average. Type a few tests first."
          : `Your average is ${speed(avg.avg)}, ${avg.replayed ? "from runs I replayed" : "from your last 30 runs in this browser"}. ${who} sees it only if you accept.`;
        return [`${who} invites you to a handicap duel.`, sub(n.open ? yours : "This duel has ended.", day)];
      }
      /* A best of three (open duels, part two): its first round is the
         ask; each later round is told to both when it opens. */
      if (d.best === 3) {
        return [Number(d.round) > 1 ? `Round ${Number(d.round)} of your best of three with ${who} is open.`
          : d.rematch ? `${who} asked you to a rematch, best of three.` : `${who} asked you to a best of three.`, sub(state, day)];
      }
      if (d.rematch) return [n.handicap ? `${who} asked you to a handicap rematch.` : `${who} asked you to a rematch.`, sub(state, day)];
      return [n.handicap ? `${who} asked you to a handicap duel.` : `${who} asked you to a duel.`, sub(state, day)];
    }
    case "duel_declined":
      return [`${who} declined your handicap duel.`, day];
    case "duel_result": {
      const mine = Number(d.mine && d.mine.wpm) || 0, theirs = Number(d.theirs && d.theirs.wpm) || 0;
      const them = from || "they";
      /* A handicap duel's result: each share over its own average, and
         who won by it (release 58, 58.1: the line alone). */
      const h = d.handicap;
      if (h && h.mine && h.theirs) {
        const other = from || "your friend";
        const line = sharesLine(h.mine.share, h.theirs.share, other);
        return [`Handicap duel: ${line.charAt(0).toLowerCase()}${line.slice(1)} ${verdictLine(h.mine.share, h.theirs.share, other)}`,
          sub(replayNote(h.mine.replayed, h.theirs.replayed, other), said, day)];
      }
      const verdict = duelVerdict({ mine: d.mine, theirs: d.theirs, outcome: d.outcome }, from || "They");
      /* A round of a best of three: the score so far, or who won it. */
      if (d.series) return [`Round ${Number(d.series.round) || 1}: you ${speed(mine)}, ${them} ${speed(theirs)}. ${seriesLine(d.series, from || "your friend")}`, sub(said, day)];
      return [`Duel: you ${speed(mine)}, ${them} ${speed(theirs)}. ${verdict}`, sub(said, day)];
    }
    case "group_invite":
      return [`${who} invites you to the camp ${d.name || ""}.`, day];
    /* It does not say who left. */
    case "camp_keeper":
      return [`You now keep the camp ${d.name || ""}.`, day];
    case "partner_ask":
      return [`${who} asks you to be study partners.`, day];
    case "friend_ask":
      /* A friend request (release 83): Accept and Decline beside it. */
      return [`${who} asks to be your friend.`, day];
    case "book_ask": {
      const title = (titles && titles.get(d.book)) || "a book";
      return [`${who} asks you to type ${title} together.`, day];
    }
    case "group_race": {
      /* One notice for the whole race (release 41e), as it is now. */
      const state = n.ended
        ? (n.typed ? `The race ended. You were ${placeText(n.place, n.of)}.` : "The race ended.")
        : n.typed ? `You typed it: ${placeText(n.place, n.of)} so far.`
        : `Open until ${untilText(n.endsAt)}`;
      return [`${from ? `${from} started` : "Someone started"} a race in ${d.name || "your camp"}.`, sub(state, day)];
    }
    case "bracket": {
      /* One notice for the whole bracket (release 68), as it is now; it
         comes back unread when a duel of yours opens. */
      const by = d.mine ? "You" : who;
      const state = n.ended ? (n.won ? "The bracket has ended. You won it." : "The bracket has ended.")
        : n.match ? `A duel of yours is open until ${untilText(n.endsAt)}.` : "";
      return [`${by} started a bracket in ${d.name || "your camp"}.`, sub(state, day)];
    }
    case "relay": {
      /* One notice for the whole relay (release 68); it comes back unread
         when your part opens. */
      const by = d.mine ? "You" : who;
      const state = n.ended ? (n.finished ? `The relay is done: ${relayTime(n.totalMs)} in all.` : "The relay has ended.")
        : n.turn ? `Your part is open until ${untilText(n.turnEndsAt)}.` : "";
      return [`${by} started a relay in ${d.name || "your camp"}.`, sub(state, day)];
    }
    case "message":
      /* My reply to a message you sent (release 46): one notice a thread. */
      return [`A reply to your message ${d.ref || ""}.`, day];
    case "chat":
      /* My reply in a live chat while your box was closed (plans/live-help.md,
         L2): one notice a conversation, the newest reply's. */
      return ["A reply in your chat with the founder.", day];
    case "desk":
      /* The owner's account only (release 77): a new message, or an
         answer in a thread, one notice a thread. */
      return [d.answer ? `An answer in ${d.ref || "a message"}.` : `A new message, ${d.ref || ""}.`, day];
    case "board": {
      /* A post on the board you follow, or that your message asked for,
         changed (release 48): one notice a post, the newest change. */
      const t = typeof d.title === "string" ? d.title : "A post";
      if (typeof d.merged === "string") return [`${d.merged} is now part of ${t}.`, sub("Feedback", day)];
      if (d.status && STATUSES[d.status]) return [`${t} is now ${STATUSES[d.status]}.`, sub("Feedback", day)];
      return [`${t} has an update.`, sub("Feedback", day)];
    }
    case "suggest": {
      const s = suggestion(n, names);
      return [s ? s[0] : `${who} suggested something this site no longer has.`, day];
    }
    case "play_ask":
      return [`${who} asks you to play ${n.playGame === "tug" ? "Tug of War" : "Boss raid"} now.`, day];
    case "live_duel":
      /* A friend asks you to race now (release 479, L2): one fixed sentence. */
      return [`${who} asks you to race now.`, day];
    case "daily_race": {
      /* The daily race's reminder (release 542): its start in this
         device's own time. */
      const at = n.data && Number.isFinite(Number(n.data.at)) ? new Date(Number(n.data.at)) : null;
      return [at ? `The daily race starts at ${at.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}.` : "The daily race starts within the hour.", day];
    }
    case "open_duel_taken": {
      /* Someone took your open duel and was counted (D2): who, their
         speed and yours. */
      const h = typeof d.handle === "string" && TAKER.test(d.handle) ? d.handle : "Someone";
      return [`${h} took your duel: ${speed(d.wpm)} to your ${speed(d.theirs)}.`, day];
    }
    case "past_race": {
      /* Race this (release 546): the day's runs against your race,
         gathered into one notice, and one who beat you, if any. */
      return [pastRaceLine(d), day];
    }
    case "open_duel_more": {
      /* The takers since, gathered into one notice a day (D2). */
      const m = Math.max(1, Math.floor(Number(d.more)) || 1);
      const best = d.best && typeof d.best.handle === "string" && TAKER.test(d.best.handle) ? `${d.best.handle} is fastest.` : "";
      return [`${m} more ${m === 1 ? "person" : "people"} took your duel.${best ? " " + best : ""}`, day];
    }
    case "open_duel": {
      /* Your open duel closed (release 97): how many took it, and the
         best run, by handle as the duel's page shows them. */
      const t = Number(d.takers) || 0;
      const best = d.best && typeof d.best.handle === "string" ? `${d.best.handle} was fastest.` : "";
      return [t ? `Your open duel has closed: ${t} ${t === 1 ? "person" : "people"} took it.` : "Your open duel has closed. Nobody took it.", sub(best, day)];
    }
    case "trade":
      /* The Trading Post: an offer on your listing, a counter to your
         offer, or a trade finished by the other side. */
      return [dispatchText(d.what, from, d.item), sub("Trades", day)];
    case "gift": {
      const g = n.gift || {};
      if (g.secret && !g.opened) return ["A secret friend sent you a present.", day];
      const thing = termsText({ item: g.item }) || "present";
      return [`${g.from || "A secret friend"} gave you ${g.item ? `the ${thing.replace(/^./, (c) => c.toLowerCase())}` : "a present"}.`, sub(noteText(g.note), day)];
    }
    case "exchange": {
      const what = d.name === "Secret Santa" ? "Secret Santa" : "gift exchange";
      if (d.what === "invite") return [`${who} invites you to a ${what}.`, day];
      if (d.what === "drawn") return [`The names are drawn for the ${what}. See who you have.`, day];
      if (d.what === "moved") return [`The names changed in the ${what}. See who you have now.`, day];
      if (d.what === "open") return [`The ${what} is open. See what you were given.`, day];
      return [`The ${what} is off. What you set aside is back with you.`, day];
    }
    case "gift_news":
      return [d.what === "guessed" ? `${from || "Someone"} guessed you sent the ${(termsText({ item: d.item }) || "present").replace(/^./, (c) => c.toLowerCase())}.` : `${from || "Someone"} says thank you for the ${(termsText({ item: d.item }) || "present").replace(/^./, (c) => c.toLowerCase())}.`, day];
    case "wish":
      /* A thing on your wishlist is listed: which, and what is wanted. */
      return [`From your wishlist, now listed in Trades: ${termsText({ item: d.item }) || "a thing"}.`, sub(Number(d.coins) > 0 ? `Wants ${Number(d.coins).toLocaleString("en-US")} coins.` : "", day)];
    case "lb_reset": {
      /* Starred boards reset (release 95): one notice for every starred
         board that reset in that hour, named. */
      const ids = Array.isArray(d.boards) ? d.boards.filter((b) => typeof b === "string" && isBoard(b)) : [];
      const list = ids.map((b) => boardName(b));
      if (!list.length) return ["Leaderboards you starred reset.", day];
      return [list.length === 1 ? `${list[0]} reset.` : `${list.length} of your starred leaderboards reset.`, sub(list.length === 1 ? "A new period is open." : list.join(", "), day)];
    }
    case "welcome":
      /* The welcome dispatch (22 November 2026, social/welcome.js): its
         title here, its words below it (welcomeBody). */
      return [(n.welcome && n.welcome.title) || welcomeDispatch("").title, day];
    case "letter":
      /* A letter from the site (once a year): its own title, its words
         below it (letterBody). */
      return [typeof d.title === "string" && d.title ? d.title : "A letter", day];
    case "owner_friend":
      /* Friends with the owner (22 November 2026): drawn as the welcome
         is, its title here and its words below it. */
      return [(n.ownerFriend && n.ownerFriend.title) || ownerFriendDispatch(n.from || "").title, day];
    case "shared":
      /* A shared achievement (release 62): earned with this friend, from
         a duel they finished while you were away, or a book together. */
      return [earnedLine([d.ach], n.from) || `You and ${from || "a friend"} earned an achievement together.`, day];
    default:
      return ["", day];
  }
}

export function mountInbox() {
  const list = $("#inbox-list");
  const status = $("#inbox-status");
  const switches = $("#inbox-switches");
  /* What can reach you (release 231): the switches sit in a sheet the
     button by the title opens (src/you-inbox.njk), shown and hidden
     with them. */
  const switchesOpen = $("#inbox-switches-open");
  const switchesSheet = $("#inbox-switches-sheet");
  const showSwitches = (on) => { switches.hidden = !on; if (switchesOpen) switchesOpen.hidden = !on; };
  const replyBox = $("#inbox-reply");
  const phrasesBox = $("#inbox-phrases");
  if (!list) return;
  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  let replyFor = null;

  /* The phrases, once: a row each. */
  PHRASES.forEach((p, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "glist__row";
    b.dataset.phrase = String(i);
    b.innerHTML = `<span class="glist__label"></span>`;
    b.firstChild.textContent = p;
    b.addEventListener("click", async () => {
      const target = replyFor;
      replyBox.close();
      if (!target) return;
      try {
        const m = await loadApi();
        await m.replyTo(target.n.id, i);
        target.n.reply = i;
        target.n.canReply = false;
        target.li.replaceWith(row(target.n, true));
        say(target.n.from ? `Sent to ${target.n.from}.` : "Sent.");
      } catch (e) {
        say((await loadApi()).inboxErrorText(e));
      }
    });
    phrasesBox.append(b);
  });

  /* An ask to race older than this has no race to join (Asking). */
  const ASK_OLD_MS = 10 * 60_000;
  const hereNow = new Map();
  function action(label, name, { href, onClick, iconName, aria, main } = {}) {
    const el = document.createElement(href ? "a" : "button");
    if (href) el.href = href; else el.type = "button";
    /* An icon button weighs what a word button beside it does (release
       568): the same small, filled button, never an outline beside a fill. */
    el.className = iconName ? "btn btn--small btn--icon inbox__icon" : `btn btn--small${main ? " btn--primary" : ""}`;
    el.dataset.action = name;
    if (iconName) { el.innerHTML = icon(iconName); el.setAttribute("aria-label", aria || label); }
    else { el.textContent = label; if (aria) el.setAttribute("aria-label", aria); }
    if (onClick) el.addEventListener("click", onClick);
    return el;
  }

  function row(n, open = false) {
    const li = document.createElement("li");
    li.className = "inbox__row person";
    li.dataset.kind = n.kind;
    li.dataset.id = n.id;
    if (!n.seen) li.dataset.new = "";
    const [line, subText] = noticeText(n, titles, names);
    const sug = n.kind === "suggest" ? suggestion(n, names) : null;
    const who = sender(n);
    const title = (n.kind === "book_ask" && titles && titles.get(n.data && n.data.book)) || (sug && sug[1]) || "";
    const head = mailHead(line, {
      prefix: who && line.startsWith(who) ? who : !who && line.startsWith("Someone") ? "Someone" : !who && line.startsWith("A secret friend") ? "A secret friend" : "",
      from: who, title, when: whenText(n.at), unread: !n.seen,
    });
    /* The sender's insignia before their rank and codename, in the line
       and, where the sender is drawn above it, there too. */
    /* Once only (release 252): above the line where the sender is drawn
       there, or else in the line; the picture in the dispatch then has
       no patch. */
    const above = head.querySelector(":scope > .inbox__from");
    const written = above && who ? insigniaInLine(above, n.from, n.fromRankNo) || insigniaInLine(head.querySelector(".inbox__line"), n.from, n.fromRankNo) : insigniaInLine(head.querySelector(".inbox__line"), n.from, n.fromRankNo);
    const score = scoreOf(n);
    if (score) drawScore(head, score);
    const what = document.createElement("span");
    what.className = "glist__label";
    if (subText) {
      const sub = document.createElement("span");
      sub.className = "glist__sub";
      sub.textContent = subText;
      what.append(sub);
    }
    if (n.kind === "welcome") what.append(welcomeBody(n.welcome || welcomeDispatch("")));
    if (n.kind === "letter") what.append(letterBody(n.data || {}));
    if (n.kind === "owner_friend") what.append(welcomeBody(n.ownerFriend || ownerFriendDispatch(n.from || "")));
    /* Who sent it: a person's picture or letter (release 41b). A notice
       from the site, or from Someone, has no disc: an empty circle told
       nobody anything (the owner, November 30, 2026), and its words
       line up under the title. */
    /* A present, wrapped until it is opened, and then what it is. */
    if (n.kind === "gift" && n.gift) {
      const pic = document.createElement("span");
      pic.className = "inbox__present";
      pic.setAttribute("aria-hidden", "true");
      what.append(pic);
      if (!n.gift.opened) import("../social/present.js").then((m) => { pic.innerHTML = m.presentHtml(); });
      else if (n.gift.item) import("../social/thing-pics.js").then((m) => { pic.innerHTML = m.thingMark(n.gift.item, 72); m.fillThings(pic); });
    }
    const box = mailRow(li, head, n.from ? [discNode(n.from, "", n.pic, n.fromRankNo, { patch: !written }), what] : [what], open);
    if (n.kind === "run" && n.data && n.data.q) {
      box.append(action("Race", "race", { href: `/r/?${n.data.q}${n.data.f ? "#" + n.data.f : ""}` }));
    } else if (n.kind === "duel" && n.open && n.handicap && !n.handicap.accepted) {
      /* A handicap duel (release 58): Accept handicap, which sends your
         average if the service has none of its own, or Decline, which
         ends the duel (58.3). Typing it comes after Accept. */
      const answer = (accept) => async (ev) => {
        const b = ev.currentTarget;
        for (const x of li.querySelectorAll("[data-action]")) x.disabled = true;
        try {
          const m = await loadApi();
          if (accept) {
            const avg = handicapAverage(n);
            await m.acceptDuel(n.duel, avg && !avg.replayed ? avg.avg : undefined);
            n.handicap = { ...n.handicap, accepted: true };
            li.replaceWith(row(n, true));
            say("Accepted. Type it when you are ready.");
          } else {
            await m.declineDuel(n.duel);
            li.remove();
            if (!list.children.length) empty();
            say(`Declined. The duel has ended, and all ${n.from ? `${n.from} learns` : "they learn"} is that you declined.`);
          }
        } catch (e) {
          for (const x of li.querySelectorAll("[data-action]")) x.disabled = false;
          b.focus();
          say((await loadApi()).inboxErrorText(e));
        }
      };
      box.append(action("Accept handicap", "accept", { onClick: answer(true) }), action("Decline", "decline", { onClick: answer(false) }));
    } else if (n.kind === "friend_ask" && n.from) {
      /* A friend request (release 83): Accept makes you friends; Decline
         ends the request, and the one who asked is not told. Either way
         the notice has done its work and goes. */
      const answer = (accept) => async (ev) => {
        const b = ev.currentTarget;
        for (const x of li.querySelectorAll("[data-action]")) x.disabled = true;
        try {
          const social = await import("../net/social-api.js");
          if (accept) await social.askFriend(n.from);
          else await social.declineFriend(n.from);
          li.remove();
          if (!list.children.length) empty();
          say(accept ? `You and ${n.from} are friends.` : `Declined. ${n.from} is not told.`);
        } catch (e) {
          for (const x of li.querySelectorAll("[data-action]")) x.disabled = false;
          b.focus();
          const { explain } = await import("../social/add-friend.js");
          say(explain(e));
        }
      };
      box.append(action("Accept", "accept", { main: true, onClick: answer(true), aria: `Accept ${n.from}'s friend request` }),
        action("Decline", "decline", { onClick: answer(false), aria: `Decline ${n.from}'s friend request` }));
    } else if (n.kind === "duel" && n.open) {
      box.append(action("Type", "duel", { href: `/practice/?duel=${encodeURIComponent(n.duel)}` }));
    } else if (n.kind === "duel_result" && n.from && n.duel && !(n.data && n.data.series && !n.data.series.done)) {
      /* Rematch (open duels, part two): one press asks for a new duel of
         the same kind on a fresh text, which opens to be typed first. */
      box.append(action("Rematch", "rematch", {
        aria: `Rematch ${n.from}`,
        onClick: async (ev) => {
          const b = ev.currentTarget;
          b.disabled = true;
          try {
            const m = await loadApi();
            const re = await m.rematchDuel(n.duel, n.data && n.data.handicap ? browserAverage() : undefined);
            location.assign(`/practice/?duel=${encodeURIComponent(re.id)}`);
          } catch (e) {
            b.disabled = false;
            b.focus();
            say((await loadApi()).inboxErrorText(e));
          }
        },
      }));
    } else if (n.kind === "group_race" && n.open) {
      box.append(action("Type", "grouprace", { href: `/practice/?grouprace=${encodeURIComponent(n.race)}` }));
    } else if (n.kind === "group_race") {
      box.append(action("Open", "open", { href: "/camps/race/", aria: "Open Camp race" }));
    } else if (n.kind === "bracket" && n.match) {
      box.append(action("Type", "bracket", { href: `/practice/?bracket=${encodeURIComponent(n.match)}` }));
    } else if (n.kind === "relay" && n.turn) {
      box.append(action("Type", "relay", { href: `/practice/?relay=${encodeURIComponent(n.relay)}` }));
    } else if (n.kind === "camp_keeper") {
      box.append(action("Open", "open", { href: "/camps/", aria: "Open Camps" }));
    } else if ((n.kind === "bracket" || n.kind === "relay") && n.group) {
      box.append(action("Open", "open", { href: `/${n.kind}/?g=${encodeURIComponent(n.group)}`, aria: n.kind === "bracket" ? "Open the bracket" : "Open the relay" }));
    } else if (n.kind === "desk" && n.desk) {
      box.append(action("Open", "open", { href: `/desk/#${encodeURIComponent(n.desk)}`, aria: "Open the message" }));
    } else if (n.kind === "chat" && typeof n.chat === "string" && /^[A-Za-z0-9_-]{8,40}$/.test(n.chat)) {
      box.append(action("Open", "open", { href: `/?chat=${encodeURIComponent(n.chat)}`, aria: "Open the chat" }));
    } else if (n.kind === "message" && n.message) {
      box.append(action("Open", "open", { href: `/you/messages/#${encodeURIComponent(n.message)}`, aria: "Open the message and the reply" }));
    } else if (n.kind === "board" && Number.isInteger(n.post) && n.post > 0) {
      box.append(action("Open", "open", { href: `/board/${n.post}/`, aria: "Open the post" }));
    } else if (n.kind === "daily_race") {
      box.append(action("Open", "open", { href: "/race/#race-daily", aria: "Open the daily race" }));
    } else if (n.kind === "play_ask" && typeof n.playRoom === "string" && LIVE_CODE.test(n.playRoom)) {
      box.append(action("Join", "join", { href: `/games/together/?room=${encodeURIComponent(n.playRoom)}`, aria: n.from ? `Join ${n.from}'s room` : "Join the room" }));
    } else if (n.kind === "live_duel" && typeof n.liveDuel === "string" && LIVE_CODE.test(n.liveDuel)) {
      /* Join goes to the room's lobby, /practice/?live=<code>; a room that
         has closed since says so there and offers the recorded duel. */
      /* An ask from more than ten minutes ago (Asking): its race has gone,
         so Join would lead nowhere. Race asks them in turn, while the
         service says they are online and may be asked; otherwise the row
         has no button. The service is asked once for a person, and for no
         more than three people. */
      const old = Date.now() - Date.parse(n.at) > ASK_OLD_MS;
      if (!old) {
        box.append(action("Join", "join", { href: `/practice/?live=${encodeURIComponent(n.liveDuel)}`, aria: n.from ? `Join the race with ${n.from}` : "Join the race" }));
      } else if (typeof n.from === "string" && n.from && (hereNow.has(n.from) || hereNow.size < 3)) {
        const who = n.from;
        if (!hereNow.has(who)) hereNow.set(who, import("../net/live-api.js").then((lv) => lv.getOnlineOne(who)).catch(() => null));
        hereNow.get(who).then((r) => {
          if (!r || !r.online || !r.race || !box.isConnected) return;
          const race = action("Race", "race", { aria: `Race ${who}`, onClick: () => import("../social/online-now.js").then((m) => m.raceWith(who, say, race)).catch(() => {}) });
          box.append(race);
        }).catch(() => {});
      }
    } else if (n.kind === "open_duel_taken" && typeof n.openDuel === "string" && n.data && TAKER.test(String(n.data.handle || ""))) {
      /* Someone took your open duel (D2): Rematch, a plain duel between
         the two on a fresh text, friends or not, and Add friend, which a
         friend does not need (the inbox names a friend). */
      const them = n.data.handle;
      box.append(action("Rematch", "rematch", {
        aria: `Rematch ${them}`,
        onClick: async (ev) => {
          const b = ev.currentTarget;
          b.disabled = true;
          try {
            const m = await loadApi();
            const re = await m.rematchOpenDuel(n.openDuel, them);
            location.assign(`/practice/?duel=${encodeURIComponent(re.id)}`);
          } catch (e) {
            b.disabled = false;
            b.focus();
            say((await loadApi()).inboxErrorText(e));
          }
        },
      }));
      if (!n.from) {
        const add = action("Add friend", "addfriend", {});
        add.hidden = true;
        box.append(add);
        import("../social/add-friend.js").then(async (m) => {
          const states = await m.friendStates([them]);
          const state = states ? states.get(them) : "none";
          if (!state || state === "friends") { add.remove(); return; }
          m.wireFriendButton(add, them, state, say);
        }).catch(() => add.remove());
      }
    } else if (n.kind === "past_race" && typeof n.pastRace === "string" && LIVE_CODE.test(n.pastRace)) {
      /* The race that was raced, on its replay, where Race this is. */
      box.append(action("Open", "open", { href: `/practice/?live=${encodeURIComponent(n.pastRace)}&replay=1`, aria: "Open the race's replay" }));
    } else if (n.kind === "open_duel_more" && typeof n.openDuel === "string") {
      box.append(action("Open", "open", { href: `/d/${encodeURIComponent(n.openDuel)}`, aria: "Open the duel" }));
    } else if (n.kind === "open_duel" && typeof n.openDuel === "string") {
      box.append(action("Open", "open", { href: `/d/${encodeURIComponent(n.openDuel)}`, aria: "Open the duel" }));
      /* Nobody took it: a new one is made from the duels page (D2). */
      if (!(Number(n.data && n.data.takers) > 0)) box.append(action("Make another", "another", { href: "/d/", aria: "Make another open duel" }));
    } else if (n.kind === "trade") {
      const at = typeof n.trade === "string" && /^[A-Za-z0-9_-]{4,64}$/.test(n.trade) && n.data && n.data.what !== "done"
        ? `#${n.data.what === "counter" ? "out" : "offer"}-${encodeURIComponent(n.trade)}` : "";
      box.append(action("Open", "open", { href: `/you/trades/${at}`, aria: "Open Trades" }));
    } else if (n.kind === "exchange" && typeof n.exchange === "string" && n.data && n.data.what !== "off") {
      box.append(action(n.data.what === "invite" ? "Answer" : "Open", "open", { href: `/you/exchange/#${encodeURIComponent(n.exchange)}`, aria: "Open the exchange" }));
    } else if (n.kind === "gift" && n.gift) {
      const shut = !n.gift.opened;
      box.append(action(shut ? "Open it" : "See it", "gift", { aria: shut ? "Open the present" : "See the present", onClick: async () => {
        const [{ sheetCore }, m] = await Promise.all([import("../social/item-sheet.js"), import("../social/gift-sheet.js")]);
        const core = sheetCore();
        if (core) m.showGift(core, n.gift, { changed: (g) => { n.gift = g; if (g.from) n.from = g.from; const at = document.getElementById(`notice-${n.id}`); if (at) at.replaceWith(row(n, true)); } });
      } }));
    } else if (n.kind === "wish") {
      box.append(action("See it", "open", { href: `/you/trades/${typeof n.trade === "string" && /^[A-Za-z0-9_-]{4,64}$/.test(n.trade) ? `#listing-${encodeURIComponent(n.trade)}` : ""}`, aria: "See the listing in Trades" }));
    } else if (n.kind === "lb_reset") {
      box.append(action("Open", "open", { href: "/leaderboards/", aria: "Open the leaderboards" }));
    } else if (n.kind === "shared") {
      box.append(action("Open", "open", { href: "/stats/#achievements-together", aria: "Open your achievements together" }));
    } else if (ASK_PAGES[n.kind]) {
      box.append(action("Open", "open", { href: ASK_PAGES[n.kind].href, aria: ASK_PAGES[n.kind].aria }));
    } else if (sug && n.data.kind === "theme") {
      /* A theme has no page: Use it puts it on, as Settings does. */
      box.append(action("Use it", "theme", {
        onClick: async (ev) => {
          const b = ev.currentTarget;
          b.disabled = true;
          const name = names.themes && names.themes.get(n.data.id);
          try {
            const m = await import("../util/theme-choose.js");
            const r = await m.chooseTheme(n.data.id);
            say(r === "failed" ? "This did not load. Check your connection and try again." : `Your theme is now ${name}. Settings, under Look, changes it.`);
          } catch {
            say("This did not load. Check your connection and try again.");
          } finally {
            b.disabled = false;
          }
        },
      }));
    } else if (sug && itemHref(n.data)) {
      box.append(action("Open", "open", { href: itemHref(n.data) }));
    } else if (n.canReply) {
      box.append(action("React", "react", {
        onClick: () => {
          replyFor = { n, li };
          replyBox.showModal();
        },
      }));
    }
    box.append(action("Delete", "delete", {
      iconName: "trash-2",
      aria: "Delete this notice",
      onClick: async (ev) => {
        const b = ev.currentTarget;
        b.disabled = true;
        try {
          const m = await loadApi();
          await m.deleteNotice(n.id);
          li.remove();
          say("Deleted.");
          if (!list.children.length) empty();
        } catch (e) {
          b.disabled = false;
          say((await loadApi()).inboxErrorText(e));
        }
      },
    }));
    return li;
  }

  /* The welcome dispatch's words (22 November 2026), and those of the
     dispatch that says an older account is now the owner's friend: the
     paragraphs, the list, the close and the name, and, when the account
     service named the owner, the owner's lines with their way on, Send a duel,
     which asks the account service for a duel with the owner and opens
     it, as Duel on Friends does. A new account is the owner's friend
     from the start (the owner, 22 November 2026), so a duel can follow
     straight away; a duel needs the two to be friends, and once someone
     has removed the owner the button says so. A link with the action
     "friend" (none is sent since then) still draws Add friend, as
     social/add-friend.js does everywhere. Every word is text, never
     markup. */
  /* A letter's words: the paragraphs, then one link, only when it goes
     to a page on this site. Every word is text, never markup. */
  function letterBody(d) {
    const box = document.createElement("div");
    box.className = "inbox__welcome";
    for (const t of Array.isArray(d.body) ? d.body : []) {
      if (typeof t !== "string") continue;
      const p = document.createElement("p");
      p.textContent = t;
      box.append(p);
    }
    if (typeof d.href === "string" && /^\/(?![/\\])/.test(d.href) && typeof d.label === "string" && d.label) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = d.href;
      a.textContent = d.label;
      p.append(a);
      box.append(p);
    }
    return box;
  }

  function welcomeBody(w) {
    const box = document.createElement("div");
    box.className = "inbox__welcome";
    const para = (text, cls) => {
      const p = document.createElement("p");
      if (cls) p.className = cls;
      p.textContent = text;
      box.append(p);
      return p;
    };
    for (const t of w.body || []) para(t);
    if (w.lead) para(w.lead);
    if (Array.isArray(w.list) && w.list.length) {
      const ul = document.createElement("ul");
      for (const t of w.list) {
        const item = document.createElement("li");
        item.textContent = t;
        ul.append(item);
      }
      box.append(ul);
    }
    if (w.close) para(w.close);
    if (w.sign) para(w.sign, "inbox__welcome-sign");
    if (w.ps) {
      const ps = para(w.ps, "inbox__welcome-ps");
      /* The owner's picture beside those lines (22 November 2026): the
         one the owner chose, which the account service names. */
      const boss = (Array.isArray(w.links) && w.links[0] && w.links[0].handle) || "";
      if (w.psPic) {
        ps.textContent = "";
        const words = document.createElement("span");
        words.textContent = w.ps;
        ps.append(discNode(boss, "inbox__welcome-pic", w.psPic), words);
      }
    }
    const links = Array.isArray(w.links) ? w.links : [];
    if (links.length) {
      const acts = document.createElement("div");
      acts.className = "inbox__welcome-acts";
      for (const l of links) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn btn--small";
        b.dataset.action = l.action === "duel" ? "welcome-duel" : "welcome-friend";
        b.textContent = l.label;
        if (l.action === "friend") {
          b.setAttribute("aria-label", l.label);
          import("../social/add-friend.js").then(async (m) => {
            const states = await m.friendStates([l.handle]);
            const state = states ? states.get(l.handle) || "none" : "none";
            m.wireFriendButton(b, l.handle, state, say);
            /* The dispatch's own words stay on the button until it has
               something else to say. */
            if (state === "none") { b.textContent = l.label; b.setAttribute("aria-label", l.label); }
          }).catch(() => {});
        } else {
          b.addEventListener("click", async () => {
            b.disabled = true;
            const m = await loadApi();
            try {
              const d = await m.startDuel(l.handle);
              location.assign(`/practice/?duel=${encodeURIComponent(d.id)}`);
            } catch (e) {
              b.disabled = false;
              say(e && e.code === "not_friend" ? `A duel is only between friends. Add ${l.handle} as a friend under You → Friends → People, then send a duel.`
                : e && e.code === "open" ? `You already have a duel open with ${l.handle}.`
                : e && e.code === "off" ? `${l.handle} has duels turned off.`
                : m.inboxErrorText(e));
            }
          });
        }
        acts.append(b);
      }
      box.append(acts);
    }
    return box;
  }

  /* The field report (engine/field-report.js): written in this browser
     from the open profile, drawn among the account service's dispatches
     by its date. Open goes to Missions; Delete keeps it away, as a
     preference of the profile. */
  function reportRow(r) {
    const li = document.createElement("li");
    li.className = "inbox__row person";
    li.dataset.kind = FIELD_REPORT_KIND;
    li.dataset.id = r.id;
    if (r.unseen) li.dataset.new = "";
    /* "Field report: the week of November 16" as the sender, Field
       report, and the subject, the week. */
    const head = mailHead(r.title, { prefix: "Field report", when: whenText(r.at), unread: !!r.unseen });
    const what = document.createElement("span");
    what.className = "glist__label";
    /* No second line with the day: the head's time already gives it
       (release 568). */
    /* The week as a ledger: a name at the left, its figure at the right
       (the owner, December 22, 2026). */
    const box = document.createElement("div");
    box.className = "inbox__report glist";
    const dl = document.createElement("ul");
    dl.className = "glist__rows";
    const span = (cls, text) => { const x = document.createElement("span"); x.className = cls; x.textContent = text; return x; };
    const add = (label, sub, value, href = "") => {
      const item = document.createElement("li"), line = document.createElement(href ? "a" : "div");
      line.className = "glist__row";
      if (href) line.href = href;
      const l = span("glist__label", label);
      if (sub) l.append(span("glist__sub", sub));
      line.append(l);
      if (value) line.append(value);
      if (href) { const c = span("glist__chevron", ""); c.setAttribute("aria-hidden", "true"); c.innerHTML = icon("chevron-right"); line.append(c); }
      item.append(line);
      dl.append(item);
    };
    for (const x of r.rows) {
      const v = span("glist__value", x.value);
      if (x.id === "key" && r.key) { const k = document.createElement("kbd"); k.textContent = r.key.k; v.prepend(k, " "); }
      add(x.label, x.sub, v);
    }
    /* The Coach's result for the week, linked to the Coach. */
    if (r.coach) add(COACH_LABEL, r.coach.text, null, r.coach.href);
    box.append(dl);
    const body = mailRow(li, head, [what], false);
    body.append(box);
    body.append(action(r.close, "open", { href: "/you/missions/" }));
    body.append(action("Delete", "delete", {
      iconName: "trash-2",
      aria: "Delete this notice",
      onClick: () => {
        const saved = updateActive((p) => markGone(p, r.week));
        if (!saved) { say("Not deleted: this browser has no room left to save it."); return; }
        li.remove();
        say("Deleted.");
        if (!list.children.length) empty();
      },
    }));
    return li;
  }

  /* The reports to show now, each marked new until the Field Post has
     been opened once since it came. */
  function reportsNow() {
    const p = getActive();
    const seen = p && p.preferences && p.preferences.fieldReportSeen;
    return fieldReports(p, { speed, unit: speedUnit() }).map((r) => ({ ...r, unseen: !(typeof seen === "string" && seen >= r.week) }));
  }

  /* The account service's notices and the reports, newest first. */
  function draw(notices, reports) {
    list.textContent = "";
    const all = [...notices.map((n) => ({ at: Date.parse(n.at) || 0, n })), ...reports.map((r) => ({ at: Date.parse(r.at) || 0, r }))]
      .sort((a, b) => b.at - a.at);
    for (const x of all) list.append(x.n ? row(x.n) : reportRow(x.r));
    if (!all.length) empty();
  }

  function empty() {
    const li = document.createElement("li");
    li.className = "inbox__empty";
    li.textContent = "Nothing yet.";
    list.append(li);
  }

  function paintPrefs(prefs) {
    /* A switch the account service does not know yet stays hidden. */
    for (const li of switches.querySelectorAll("[data-inbox-pref-row]")) {
      li.hidden = !(prefs && Object.prototype.hasOwnProperty.call(prefs, li.dataset.inboxPrefRow));
    }
    for (const input of switches.querySelectorAll("[data-inbox-pref]")) {
      const k = input.dataset.inboxPref;
      input.checked = !!(prefs && prefs[k]);
      input.disabled = false;
    }
  }

  for (const input of switches.querySelectorAll("[data-inbox-pref]")) {
    input.addEventListener("change", async () => {
      const k = input.dataset.inboxPref;
      const want = input.checked;
      input.disabled = true;
      try {
        const m = await loadApi();
        const r = await m.putInboxPrefs({ [k]: want });
        if (r && r.prefs) paintPrefs(r.prefs);
        /* Starred boards reset on (release 95): the service needs the
           list of boards to watch. */
        if (k === "boards" && want) (await import("../lb/stars.js")).syncStars();
        say("");
      } catch (e) {
        input.checked = !want;
        say((await loadApi()).inboxErrorText(e));
      } finally {
        input.disabled = false;
      }
    });
  }

  /* A notification pressed on a device (release 78) opens the inbox at
     /you/inbox/#notice-<id>: that notice is marked and brought into
     view, with focus on its first action. */
  function opened() {
    const m = /^#notice-([A-Za-z0-9_-]{8,40})$/.exec(location.hash);
    for (const li of list.querySelectorAll("[data-opened]")) li.removeAttribute("data-opened");
    if (!m) return;
    const li = [...list.querySelectorAll("li[data-id]")].find((x) => x.dataset.id === m[1]);
    if (!li) return;
    li.setAttribute("data-opened", "");
    setOpen(li, true);
    li.scrollIntoView({ block: "center" });
    const first = li.querySelector(".inbox__body a, .inbox__body button");
    if (first) first.focus({ preventScroll: true });
  }
  window.addEventListener("hashchange", opened);

  /* An address that names the switches, /you/inbox/#inbox-switches or
     one switch's id (#inbox-duels), opens the sheet with that switch
     focused, as the group at the foot of the page was found before
     release 231. */
  function openSwitchesFromHash() {
    const id = /^#(inbox-[a-z]+)$/.exec(location.hash);
    if (!id || !switchesSheet || !switchesOpen || switchesOpen.hidden || switchesSheet.open) return;
    const at = id[1] === "inbox-switches" ? null : switchesSheet.querySelector(`input[id="${id[1]}"]`);
    if (id[1] !== "inbox-switches" && !at) return;
    switchesOpen.click();
    if (at && !at.closest("[hidden]")) at.focus();
  }
  window.addEventListener("hashchange", openSwitchesFromHash);

  /* The offer at the top (release 78, P.2 A): see src/you-inbox.njk.
     Shown whether or not anything has arrived (23 November 2026), so the
     one ask is easy to find; the browser asks only when Turn on is
     pressed, and Not now hides it for 30 days. */
  const pushBox = $("#inbox-push");
  async function offer(notices, mine) {
    if (!pushBox) return;
    pushBox.hidden = true;
    const pd = await import("../social/push-device.js");
    if (mine !== seq || pd.offerHidden()) return;
    const steps = pd.needsHomeScreen();
    if (!steps && (!pd.canPush() || pd.permission() === "denied")) return;
    let info;
    try { info = await (await import("../net/push-api.js")).getPush(); } catch { return; }
    if (mine !== seq || !info || !info.key) return;
    if (!steps) {
      const sub = await pd.currentSubscription();
      if (mine !== seq || (info.device && sub && sub.endpoint === info.device.endpoint)) return;
    }
    const row = pushBox.querySelector(".inbox-push__row");
    const on = $("#inbox-push-on");
    const later = $("#inbox-push-later");
    const pushSay = $("#inbox-push-status");
    const tell = (msg) => { pushSay.textContent = msg || ""; pushSay.hidden = !msg; };
    row.hidden = false;
    tell("");
    $("#inbox-push-steps").hidden = !steps;
    on.hidden = steps;
    on.disabled = later.disabled = false;
    on.onclick = async () => {
      on.disabled = later.disabled = true;
      const r = await pd.turnOn(info.key, info.defaults || {});
      if (r.ok) {
        row.hidden = true;
        tell("Notifications are on for this device.");
        return;
      }
      if (r.why === "denied") {
        row.hidden = true;
        tell("This browser blocks notifications from this site. Allow them in the browser's settings to turn these on.");
        return;
      }
      on.disabled = later.disabled = false;
      tell(r.why === "dismissed" ? "" : "Notifications could not be turned on. Check your connection and try again.");
    };
    later.onclick = () => {
      pd.hideOffer();
      pushBox.hidden = true;
    };
    pushBox.hidden = false;
  }

  let titles = null;
  let names = {};
  let seq = 0;
  let lastNotices = [];

  /* Field reports' switch, in What can reach you: a preference of the
     profile (engine/field-report.js), on unless turned off, so it works
     at once and follows the profile through sync. */
  const reportSwitch = $("#inbox-fieldreport");
  function paintReportSwitch() {
    if (!reportSwitch) return;
    reportSwitch.checked = reportOn(getActive());
    reportSwitch.disabled = false;
  }
  if (reportSwitch) {
    reportSwitch.addEventListener("change", () => {
      const want = reportSwitch.checked;
      const saved = updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.fieldReport = want; return p; });
      if (!saved) { reportSwitch.checked = !want; say("Not saved: this browser has no room left for it."); return; }
      say("");
      draw(lastNotices, reportsNow());
    });
  }
  async function load(session) {
    const mine = ++seq;
    list.textContent = "";
    if (pushBox) pushBox.hidden = true;
    if (!session) return;
    list.setAttribute("aria-busy", "true");
    let box;
    try {
      const m = await loadApi();
      box = await m.getInbox();
    } catch (e) {
      if (mine !== seq) return;
      list.removeAttribute("aria-busy");
      showSwitches(false);
      const m = await loadApi();
      say(m.notReady(e) ? "This is not ready yet. Try again later." : m.inboxErrorText(e));
      return;
    }
    if (mine !== seq) return;
    showSwitches(true);
    const notices = Array.isArray(box && box.notices) ? box.notices : [];
    if (notices.some((n) => n.kind === "book_ask")) {
      titles = await loadTitles();
      if (mine !== seq) return;
    }
    if (notices.some((n) => n.kind === "suggest")) {
      names = await loadNames(notices);
      if (mine !== seq) return;
    }
    lastNotices = notices;
    const reports = reportsNow();
    draw(notices, reports);
    paintReportSwitch();
    if (reports.some((r) => r.unseen)) updateActive((p) => markSeen(p, reports));
    setLocalNotices(0);
    /* Busy until the rows are drawn: a book's title or a suggestion's
       name is fetched first, and until then the list was empty and not
       busy, which said "nothing here" to a screen reader and to
       pages/you-boot.js (check-suggest-handicap read it so). */
    list.removeAttribute("aria-busy");
    /* After pages/you-boot.js has shown the list in place of the kept
       copy, and kept it without the mark. */
    setTimeout(opened, 0);
    offer(notices, mine);
    paintPrefs(box && box.prefs);
    openSwitchesFromHash();
    if (box && box.unseen) {
      try { await (await loadApi()).markSeen(); } catch {}
    }
    setNoticeCount(0);
  }

  bootAccount().then(() => load(getAccount()));
  onAccountChange((s) => load(s));
}

export default { mountInbox, noticeText };
