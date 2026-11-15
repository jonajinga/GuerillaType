/* The Inbox page, /you/inbox/ (release 35; plans/boards.md, R1 to R10).

   Builds with accounts only (src/you-inbox.njk), mounted by
   pages/you-boot.js. Signed out, pages/account-panel.js shows the one
   Sign in row and nothing here asks anything.

   Signed in: GET /inbox, then one row for each notice, newest first,
   built with DOM calls (a handle is generated and safe, but the page
   should not have to rely on that). Opening the page marks every notice
   seen, which clears the dot on You (social/notice-dot.js). The four
   switches are the account service's (inbox_prefs); each is saved as it
   is pressed and put back if the save fails.

   An account service from before release 35 answers 404: the page says
   the inbox is not ready and shows no switches.

   A group race (release 41e) leaves one notice, which says how the race
   stands now: open until when, your place so far, or ended. Type it
   opens the race while it is open and untyped; Open goes to Group race
   after that. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { PHRASES } from "../social/phrases.js";
import { setNoticeCount } from "../social/notice-dot.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { icon } from "../util/icons.js";
import { discNode } from "../social/person.js";
import { $ } from "../util/dom.js";
import { placeText, untilText } from "../social/group-race.js";

let api = null;
const loadApi = () => (api ||= import("../net/inbox-api.js"));

const speed = (wpm) => speedText(Number(wpm) || 0, speedUnit());

function dayText(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return "Today";
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric" });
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

/* Where each ask is answered (15 November 2026): the notice points there. */
export const ASK_PAGES = {
  group_invite: { href: "/groups/", aria: "Open Groups, to join or decline" },
  partner_ask: { href: "/menu/you/", aria: "Open You, to answer" },
  book_ask: { href: "/you/books/", aria: "Open Books together, to join or decline" },
};

/* What a notice says: [line, sub]. The sub ends with the day. `titles`
   maps a library book's id to its title. */
export function noticeText(n, titles) {
  const who = n.from || "Someone";
  const d = n.data || {};
  const day = dayText(n.at);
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
      return [`${who} asked you to a duel.`, sub(state, day)];
    }
    case "duel_result": {
      const mine = Number(d.mine && d.mine.wpm) || 0, theirs = Number(d.theirs && d.theirs.wpm) || 0;
      const them = n.from || "they";
      const gap = Math.abs(mine - theirs);
      const verdict = gap < 0.005 ? "A tie." : mine > theirs ? `You won by ${speed(gap)}.` : `${n.from || "They"} won by ${speed(gap)}.`;
      return [`Duel: you ${speed(mine)}, ${them} ${speed(theirs)}. ${verdict}`, sub(said, day)];
    }
    case "group_invite":
      return [`${who} invites you to the group ${d.name || ""}.`, day];
    case "partner_ask":
      return [`${who} asks you to be study partners.`, day];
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
      return [`${n.from ? `${n.from} started` : "Someone started"} a race in ${d.name || "your group"}.`, sub(state, day)];
    }
    case "message":
      /* My reply to a message you sent (release 46): one notice a thread. */
      return [`A reply to your message ${d.ref || ""}.`, day];
    default:
      return ["", day];
  }
}

export function mountInbox() {
  const list = $("#inbox-list");
  const status = $("#inbox-status");
  const switches = $("#inbox-switches");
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
        target.li.replaceWith(row(target.n));
        say(target.n.from ? `Sent to ${target.n.from}.` : "Sent.");
      } catch (e) {
        say((await loadApi()).inboxErrorText(e));
      }
    });
    phrasesBox.append(b);
  });

  function action(label, name, { href, onClick, iconName, aria } = {}) {
    const el = document.createElement(href ? "a" : "button");
    if (href) el.href = href; else el.type = "button";
    el.className = iconName ? "btn btn--quiet btn--icon inbox__icon" : "btn btn--small";
    el.dataset.action = name;
    if (iconName) { el.innerHTML = icon(iconName); el.setAttribute("aria-label", aria || label); }
    else { el.textContent = label; if (aria) el.setAttribute("aria-label", aria); }
    if (onClick) el.addEventListener("click", onClick);
    return el;
  }

  function row(n) {
    const li = document.createElement("li");
    li.className = "glist__row inbox__row person";
    li.dataset.kind = n.kind;
    li.dataset.id = n.id;
    if (!n.seen) li.dataset.new = "";
    const [line, subText] = noticeText(n, titles);
    const what = document.createElement("span");
    what.className = "glist__label";
    const main = document.createElement("span");
    main.className = "inbox__line";
    const title = n.kind === "book_ask" && titles && titles.get(n.data && n.data.book);
    if (title) {
      /* A book's title in italics, as everywhere on the site. */
      const i = document.createElement("i");
      i.textContent = title;
      const [before, after] = line.split(title);
      main.append(before, i, after);
    } else main.textContent = line;
    what.append(main);
    if (subText) {
      const sub = document.createElement("span");
      sub.className = "glist__sub";
      sub.textContent = subText;
      what.append(sub);
    }
    /* Who sent it: a friend's picture or letter, always (release 41b);
       Someone, an empty disc. */
    li.append(discNode(n.from || "", "", n.from ? n.pic : ""), what);
    if (n.kind === "run" && n.data && n.data.q) {
      li.append(action("Race", "race", { href: `/r/?${n.data.q}${n.data.f ? "#" + n.data.f : ""}` }));
    } else if (n.kind === "duel" && n.open) {
      li.append(action("Type it", "duel", { href: `/practice/?duel=${encodeURIComponent(n.duel)}` }));
    } else if (n.kind === "group_race" && n.open) {
      li.append(action("Type it", "grouprace", { href: `/practice/?grouprace=${encodeURIComponent(n.race)}` }));
    } else if (n.kind === "group_race") {
      li.append(action("Open", "open", { href: "/groups/race/", aria: "Open Group race" }));
    } else if (n.kind === "message" && n.message) {
      li.append(action("Open", "open", { href: `/you/messages/#${encodeURIComponent(n.message)}`, aria: "Open the message and the reply" }));
    } else if (ASK_PAGES[n.kind]) {
      li.append(action("Open", "open", { href: ASK_PAGES[n.kind].href, aria: ASK_PAGES[n.kind].aria }));
    } else if (n.canReply) {
      li.append(action("React", "react", {
        onClick: () => {
          replyFor = { n, li };
          replyBox.showModal();
        },
      }));
    }
    li.append(action("Delete", "delete", {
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

  function empty() {
    const li = document.createElement("li");
    li.className = "glist__row inbox__empty";
    li.textContent = "Nothing yet.";
    list.append(li);
  }

  function paintPrefs(prefs) {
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
        say("");
      } catch (e) {
        input.checked = !want;
        say((await loadApi()).inboxErrorText(e));
      } finally {
        input.disabled = false;
      }
    });
  }

  let titles = null;
  let seq = 0;
  async function load(session) {
    const mine = ++seq;
    list.textContent = "";
    if (!session) return;
    list.setAttribute("aria-busy", "true");
    let box;
    try {
      const m = await loadApi();
      box = await m.getInbox();
    } catch (e) {
      if (mine !== seq) return;
      list.removeAttribute("aria-busy");
      switches.hidden = true;
      const m = await loadApi();
      say(m.notReady(e) ? "The inbox is not ready yet. Try again later." : m.inboxErrorText(e));
      return;
    }
    if (mine !== seq) return;
    list.removeAttribute("aria-busy");
    switches.hidden = false;
    const notices = Array.isArray(box && box.notices) ? box.notices : [];
    if (notices.some((n) => n.kind === "book_ask")) {
      titles = await loadTitles();
      if (mine !== seq) return;
    }
    for (const n of notices) list.append(row(n));
    if (!notices.length) empty();
    paintPrefs(box && box.prefs);
    if (box && box.unseen) {
      try { await (await loadApi()).markSeen(); } catch {}
    }
    setNoticeCount(0);
  }

  bootAccount().then(() => load(getAccount()));
  onAccountChange((s) => load(s));
}

export default { mountInbox, noticeText };
