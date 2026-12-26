/* This week, on the Rating page (src/rating.njk; the weekly leagues of
   release 55, plans/boards.md, "Release 55"; a part of Rating since
   plans/competing.md, release 4). Loaded by pages/rating-boot.js when
   the week is first shown. Built only with accounts.

   - Before you join, for everyone: what the leagues are (GET /leagues
     answers its numbers signed in or out), with Join weekly leagues
     signed in, or that they need an account.
   - A member: the league, last week's move in one line (55.3 A), and
     this week's board in three groups (55.2 A), each row a place, a
     handle (You for your own) and the best rated run of the week in
     points (an older service sends a speed, shown in the reader's unit); or that there is no board for you this week.
   - Leave weekly leagues, one press, takes you out (PUT /leagues).
   - An account service from before release 55 answers 404: one line
     says the leagues are not ready, and nothing else shows.

   The rules are in engine/leagues.js, shared with the account service;
   every number here is the service's own. */

import { resetText, ordinal } from "../lb/boards.js";
import { placeLabel } from "../lb/place-cell.js";
import { codenameBits, PROVEN } from "../social/rank-tag.js";
import {
  EMPTY, GROUPS, LEFT, NOTE, NO_BOARD, UNLISTED, entryLabel, failText, groupsOf, introText, leagueName, movedText, saveFailText, scoreText,
} from "../lb/leagues.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { mountFindField } from "../lb/find-field.js";

const $ = (id) => document.getElementById(id);
const el = {
  head: $("wl-head"),
  heading: $("wl-heading"),
  place: $("wl-place"),
  reset: $("wl-reset"),
  status: $("wl-status"),
  join: $("wl-join"),
  intro: $("wl-intro"),
  note: $("wl-note"),
  joinRow: $("wl-join-row"),
  joinBtn: $("wl-join-btn"),
  signedOut: $("wl-signed-out"),
  moved: $("wl-moved"),
  none: $("wl-none"),
  noneText: $("wl-none-text"),
  empty: $("wl-empty"),
  find: $("wl-find"),
  unlisted: $("wl-unlisted"),
  playRow: $("wl-play-row"),
  leave: $("wl-leave"),
  leaveBtn: $("wl-leave-btn"),
};
const groups = Object.fromEntries(GROUPS.map(([k]) => [k, { box: $(`wl-${k}`), rows: $(`wl-${k}-rows`) }]));

const UNIT = speedUnit();
const speed = (wpm) => speedText(wpm, UNIT);

let account = null;
let api = null;
let seq = 0;
let current = null;
let skew = 0;
let busy = false;

const signedIn = () => !!(account && account.getAccount());
const set = (node, text) => { if (node) node.textContent = text; };
const show = (node, on) => { if (node) node.hidden = !on; };

function say(text) {
  el.status.textContent = text || "";
  el.status.hidden = !text;
}

/* "Resets in 3 days", by the service's clock. */
function paintReset() {
  const at = current && current.on && Date.parse(current.resetsAt);
  if (!Number.isFinite(at)) { el.reset.hidden = true; return; }
  const left = at - (Date.now() + skew);
  if (left <= 0) { el.reset.hidden = true; load(); return; }
  el.reset.textContent = resetText(left);
  el.reset.hidden = false;
}
setInterval(() => { if (!document.hidden && current) paintReset(); }, 60000);

function row(e) {
  const li = document.createElement("li");
  const who = e.handle || (e.me && signedIn() ? account.getAccount().user.handle : "");
  if (who) li.dataset.handle = who;
  const r = document.createElement("div");
  r.className = "glist__row";
  if (e.me) r.setAttribute("aria-current", "true");
  const l = document.createElement("span");
  l.className = "glist__label";
  /* Your own row says You; anyone else's, their rank and codename. */
  placeLabel(l, e.rank, entryLabel({ ...e, me: false, handle: "" }), e.me ? "You" : codenameBits(e.handle, e.rankNo, PROVEN));
  const v = document.createElement("span");
  v.className = "glist__value";
  v.textContent = scoreText(e, speed);
  r.append(l, v);
  li.append(r);
  if (e.me) li.classList.add("is-me");
  return li;
}

function hideAll() {
  for (const n of [el.find, el.head, el.join, el.moved, el.none, el.empty, el.unlisted, el.playRow, el.leave]) show(n, false);
  for (const g of Object.values(groups)) show(g.box, false);
}

function render(data) {
  hideAll();
  if (!data.on) {
    set(el.intro, introText(data.up, data.down));
    set(el.note, NOTE);
    show(el.joinRow, signedIn());
    show(el.signedOut, !signedIn());
    show(el.join, true);
    return;
  }
  set(el.heading, leagueName(data.level));
  show(el.head, true);
  paintReset();
  const moved = movedText(data.moved);
  set(el.moved, moved);
  show(el.moved, !!moved);
  const board = data.board;
  /* Your place in it, from the board's own rows (the Apple way, family E). */
  const meRow = board && (board.entries || []).find((e) => e.me);
  set(el.place, meRow ? `You are ${ordinal(meRow.rank)}, at ${scoreText(meRow, speed)}.` : "");
  show(el.place, !!meRow);
  if (!board) {
    set(el.noneText, NO_BOARD);
    show(el.none, true);
    show(el.playRow, true);
  } else {
    const by = groupsOf(board.entries);
    for (const [k] of GROUPS) {
      groups[k].rows.replaceChildren(...by[k].map(row));
      show(groups[k].box, by[k].length > 0);
    }
    const empty = !(board.entries || []).length;
    set(el.empty, EMPTY);
    show(el.empty, empty);
    show(el.find, !empty);
    set(el.unlisted, UNLISTED);
    show(el.unlisted, !board.listed);
    show(el.playRow, !board.listed);
  }
  show(el.leave, true);
}

async function load() {
  const mine = ++seq;
  say("Loading…");
  try {
    if (!api) api = await import("../net/lb-api.js");
    const data = await api.getLeagues();
    if (mine !== seq) return;
    current = data;
    const t = Date.parse(data.now);
    if (Number.isFinite(t)) skew = t - Date.now();
    say("");
    render(data);
  } catch (err) {
    if (mine !== seq) return;
    current = null;
    hideAll();
    say(failText(err));
  }
}

async function save(on) {
  if (busy) return;
  busy = true;
  el.joinBtn.disabled = true;
  el.leaveBtn.disabled = true;
  const mine = ++seq;
  try {
    if (!api) api = await import("../net/lb-api.js");
    const data = await api.setLeagues(on);
    if (mine !== seq) return;
    current = data;
    render(data);
    say(on ? "" : LEFT);
    try { (on ? el.heading : el.joinBtn).focus({ preventScroll: true }); } catch {}
  } catch (err) {
    if (mine === seq) say(saveFailText(err));
  } finally {
    busy = false;
    el.joinBtn.disabled = false;
    el.leaveBtn.disabled = false;
  }
}

/* Find a codename (lb/find-field.js): among the places drawn here, your
   whole group; the service is not asked. */
function mountFind() {
  const lists = Object.values(groups).map((g) => g.rows);
  mountFindField({
    host: el.find,
    watch: lists,
    mine: () => { for (const l of lists) { const r = l.querySelector("[aria-current='true']"); if (r) return r; } return null; },
    local: () => lists.flatMap((l) => [...l.querySelectorAll("li[data-handle]")]),
  });
}

function wire() {
  mountFind();
  el.joinBtn.addEventListener("click", () => save(true));
  el.leaveBtn.addEventListener("click", () => save(false));
}

async function boot() {
  wire();
  if (!document.querySelector('meta[name="gt-api"]')) {
    // Not reachable in a real build (the page is only built with
    // accounts), but a page with no service must not ask it.
    say(failText({ status: 404 }));
    return;
  }
  try {
    account = await import("../account.js");
    await account.bootAccount();
    let who = signedIn() ? account.getAccount().user.handle : null;
    account.onAccountChange(() => {
      const now = signedIn() ? account.getAccount().user.handle : null;
      if (now === who) return;
      who = now;
      load();
    });
  } catch {
    account = null;
  }
  load();
}

boot();
