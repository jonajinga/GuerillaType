/* /weekly-hour/: the Weekly hour page (src/weekly-hour.njk; release 63,
   plans/boards.md, "Release 63"). Built only with accounts.

   - The card counts down to the next hour by the service's clock, in
     the reader's own time (63.1 A). During the hour it holds one
     button, Type the hour's text: signed in, the one ranked run of the
     hour (63.2 A); signed out, or once that run is started, the same
     text unranked.
   - Below it, the last hour that closed (63.4 A): your own result,
     signed in; the top ten and the number who typed it, only at 10 or
     more.
   - When the hour opens or closes, the page asks again.
   - An account service from before release 63 answers 404: one line
     says the hour is not ready, and nothing else shows.

   The rules are in engine/hour.js, shared with the account service;
   every result here is the service's own. */

import { ordinal } from "../lb/boards.js";
import { codenameBits, PROVEN } from "../social/rank-tag.js";
import { cardView, closedLine, countLine, failText, startedText, RANKED_URL, UNRANKED_URL } from "../lb/hour.js";
import { speedUnit, speedText } from "../util/speed-unit.js";
import { mountFindField } from "../lb/find-field.js";

const $ = (id) => document.getElementById(id);
const el = {
  status: $("wh-status"),
  card: $("wh-card"),
  label: $("wh-card-label"),
  left: $("wh-left"),
  line: $("wh-line"),
  mine: $("wh-mine"),
  goP: $("wh-go-p"),
  go: $("wh-go"),
  results: $("wh-results"),
  you: $("wh-you"),
  youRows: $("wh-you-rows"),
  closed: $("wh-closed"),
  entries: $("wh-entries"),
  find: $("wh-find"),
  count: $("wh-count"),
  signedOut: $("wh-signed-out"),
};

const UNIT = speedUnit();
const speed = (wpm) => speedText(wpm, UNIT);

let account = null;
let api = null;
let seq = 0;
let current = null;
let skew = 0;

const signedIn = () => !!(account && account.getAccount());
const set = (node, text) => { if (node) node.textContent = text || ""; };

function say(text) {
  set(el.status, text);
  el.status.hidden = !text;
}

function row(label, value) {
  const li = document.createElement("li");
  const r = document.createElement("div");
  r.className = "glist__row";
  const l = document.createElement("span");
  l.className = "glist__label";
  /* A label is words, or words and a codename with its rank. */
  if (Array.isArray(label)) l.append(...label); else l.textContent = label;
  const v = document.createElement("span");
  v.className = "glist__value";
  v.textContent = value;
  r.append(l, v);
  li.append(r);
  return li;
}

/* The card, by the service's clock. When the hour opens or closes, the
   service is asked again, for the seed and for the board. */
function paintCard() {
  if (!current) return;
  const now = Date.now() + skew;
  const flip = current.state === "open" ? Date.parse(current.closesAt) : Date.parse(current.nextOpensAt);
  if (Number.isFinite(flip) && now >= flip) { load(); return; }
  const v = cardView(current, now);
  set(el.label, v.label);
  set(el.left, v.big);
  set(el.line, v.line);
  const me = signedIn() ? current.me : null;
  const note = v.open ? startedText(me) : "";
  set(el.mine, note);
  el.mine.hidden = !note;
  /* One button, during the hour: the ranked run while it may still
     start and is not yet started, else the same text unranked. */
  const ranked = signedIn() && !(me && me.started) && now < Date.parse(current.lastStartAt);
  el.go.href = ranked ? RANKED_URL : UNRANKED_URL;
  el.goP.hidden = !v.open;
  el.card.hidden = false;
}
setInterval(() => { if (!document.hidden) paintCard(); }, 30000);

function paintResults(data) {
  const res = data.results || {};
  set(el.closed, closedLine(res));
  set(el.count, countLine(res));
  const entries = Array.isArray(res.entries) ? res.entries : [];
  const me = signedIn() ? account.getAccount().user.handle : null;
  el.entries.replaceChildren(...entries.map((e) => {
    const li = row([`${ordinal(e.rank)} `, codenameBits(e.handle, e.rankNo, PROVEN)], speed(e.wpm));
    li.dataset.handle = e.handle;
    if (me && e.handle === me) li.classList.add("is-me");
    return li;
  }));
  el.entries.hidden = !entries.length;
  el.find.hidden = !entries.length;
  const mine = signedIn() && data.me ? data.me.result : null;
  if (mine) {
    el.youRows.replaceChildren(
      ...(mine.rank ? [row("Place", ordinal(mine.rank))] : []),
      row("Speed", speed(mine.wpm)),
      row("Accuracy", `${Math.round(Number(mine.acc) * 10) / 10}%`),
    );
  }
  el.you.hidden = !mine;
  el.signedOut.hidden = signedIn();
  el.results.hidden = false;
}

async function load() {
  const mine = ++seq;
  if (!current) say("Loading the weekly hour…");
  try {
    if (!api) api = await import("../net/lb-api.js");
    const data = await api.getHour();
    if (mine !== seq) return;
    current = data;
    const t = Date.parse(data.now);
    if (Number.isFinite(t)) skew = t - Date.now();
    say("");
    paintCard();
    paintResults(data);
  } catch (err) {
    if (mine !== seq) return;
    current = null;
    el.card.hidden = true;
    el.results.hidden = true;
    say(failText(err));
  }
}

async function boot() {
  mountFindField({ host: el.find, watch: el.entries, local: () => [...el.entries.querySelectorAll("li[data-handle]")] });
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
