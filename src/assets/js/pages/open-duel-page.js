/* /d/ and /d/<code>: duels and open duels (release 97; src/d.njk).

   /d/ alone is Duels (release 417; plans/duels-and-live-races.md, D6).
   Signed in, it opens with one row, Today's duel (release 418, D7: GET
   /duels/daily), then holds four parts, each a titled list that is left
   out while it is empty: Waiting for you (GET /duels/waiting: a friend's duel
   or a rematch you have not typed, with Type), Your duels (your open
   duels, each with its speed, how many took it and passed it on, and
   Copy link, or Type before it is typed; then, from release 477, your
   standing duels, "Beat 112 wpm on 25 words", with "Beaten 2/14"), Your record (GET /duels/record:
   a row for each person you dueled, written "3 to 1", yours first; a
   press opens the last ten results with them in a sheet, and, once you have
   typed one, a last row, Daily duels, written won of typed, "12/20") and
   Open duels.

   Open duels (release 203; the owner's answers of 28 November 2026): the
   open duels anyone can take, newest first (GET /duels/open), each with
   its maker's picture and codename, the test, how long ago and the speed
   to beat. On a phone the whole row takes it; on a computer a Take
   button does. One line of controls: All, Near my speed and Friends, and
   a pop-up button, Any test. A + button (a phone) or New duel (a
   computer) opens the Duel sheet (release 537), whose Anyone with the
   link, recorded, asks the account service for a duel and opens it to be
   typed first by its maker, and whose Live switch makes a race instead; their open duels then show in one line each, Your
   open duel, with Copy link, and the link and QR code are on its page.

   /d/<code>, to its maker: before they type it, Type it; after, its
   link with a QR code, Share and Copy, when it closes, and everyone
   counted, by handle and speed. To anyone else who has not typed it, while
   it is open (release 404, D3): the link goes straight to the text,
   /practice/?open=<code>, where the maker's picture, codename, speed
   and length stand above it, against the maker's run as a second cursor
   (part two), with Count my run, signed in, on to begin with (the
   owner's answer Q11), or where a signed-out run stays (pages/duel-run.js).
   A live race (release 479, L2; B2): when its maker has a room open for
   the code, this page asks GET /live/race/<code> first, and shows one
   primary action above all else, Join the race, to /practice/?live=<code>;
   the link goes to the lobby while the maker is in it, for a signed-out
   visitor too, who joins as a guest (L3, release 480). With no room open
   it is the page it was. Once the race is over and its room is gone (release
   483, L5; B4a), the link offers both doors where both are true: Watch the
   replay, kept 30 days for whoever could have watched the race, to
   /practice/?live=<code>&replay=1, and the recorded duel, which is still
   there to be taken. Neither takes the other's place. This page shows the other states: a duel this viewer has typed, with
   Watch the replay to its page on the typing page when the service keeps a
   replay of it (release 583), an ended one, an unknown code. */

import { normalizeInvite } from "../social/invites.js";
import { icon } from "../util/icons.js";
import { duelUrl, OPEN_DAYS, standingTitle, beatenText } from "../social/open-duels.js";
import { signedInHandle } from "../social/add-friend.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { qrSvg } from "../og/qr.js";
import { setCodename, PROVEN } from "../social/rank-tag.js";
import { personRow, joinLine } from "../social/people-row.js";
import { popupButton } from "../util/popup-button.js";
import { browserAverage } from "../social/my-average.js";
import { boardSpec } from "../engine/ranked.js";
import { openRecordSheet, recordWith, scoreText } from "../social/duel-record-sheet.js";

const $ = (id) => document.getElementById(id);
const api = () => import("../net/inbox-api.js");
const speed = (w) => speedText(Number(w) || 0, speedUnit());
/* The length of a duel's text, from its board. */
const wordsOfBoard = (board) => { const sp = boardSpec(board); return (sp && sp.words) || 25; };
/* What a duel's maker typed it on: "37 words", or "a quote" for a quote's
   own board (release 476, D9), whose text this page does not load. */
const testOfBoard = (board) => (/^q-/.test(String(board || "")) ? "a quote" : `${wordsOfBoard(board)} words`);
const day = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric" });

function show(title, lede) {
  $("od-loading").hidden = true;
  $("od-card").hidden = false;
  $("od-title").textContent = title;
  $("od-lede").textContent = lede || "";
  $("od-title").focus();
}
const status = (t) => { $("od-status").textContent = t || ""; };

/* New duel (release 537; plans/races-more.md, change 1): the Duel sheet
   the results card opens, for 25 words, so a duel here may be recorded or
   live, for anyone with the link or for friends, the same one way the site
   makes them. Anyone with the link, recorded, is what New duel made
   before: an open duel, typed first by its maker. */
async function makeOne() {
  const { openDuelSheet } = await import("../social/duel-sheet.js");
  openDuelSheet({ words: 25 });
}

/* ---- the list, /d/ alone ---- */
const listSay = (t) => { const el = $("od-list-empty"); el.textContent = t || ""; el.hidden = !t; };

/* "just now", "5 min ago", "3 h ago", "2 days ago". */
export function agoText(iso, now = Date.now()) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  const min = Math.max(0, Math.floor((now - t) / 60000));
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  return `${d} ${d === 1 ? "day" : "days"} ago`;
}
/* "25 words", or for a quote with a board of its own (release 476, D9)
   "Quote, 37 words". */
const testName = (d) => (d.quote ? (d.words ? `Quote, ${d.words} words` : "Quote") : `${d.words || 25} words`);
/* The Test filter groups every quote as one: "Quote", or the length. */
const testKind = (d) => (d.quote ? "Quote" : testName(d));

function dutyRow(d) {
  const { li, acts } = personRow({
    handle: d.handle, pic: d.pic, rankNo: d.rankNo,
    sub: joinLine(testName(d), agoText(d.at)),
  });
  li.classList.add("od-item");
  /* The whole row is the link on a phone: the name's link stretches over it. */
  const who = li.querySelector(".plist__who");
  const link = document.createElement("a");
  link.className = "plist__who glist__hit";
  link.href = `/d/${encodeURIComponent(d.code)}`;
  link.setAttribute("aria-label", `Take ${d.handle}'s open duel, ${speed(d.wpm)} to beat`);
  link.append(...who.childNodes);
  who.replaceWith(link);
  const sp = document.createElement("span");
  sp.className = "od-speed";
  sp.innerHTML = "<b></b><small></small>";
  const txt = speed(d.wpm).split(" ");
  sp.firstChild.textContent = txt[0];
  sp.lastChild.textContent = txt.slice(1).join(" ");
  /* The row opens the duel at every width; a column of Take buttons on
     a computer went in release 566 (the duels and race board). */
  const chev = document.createElement("span");
  chev.className = "glist__chevron";
  chev.setAttribute("aria-hidden", "true");
  chev.innerHTML = icon("chevron-right");
  acts.append(sp, chev);
  return li;
}

/* A row of Your duels that opens its duel: the whole row is the link,
   44 px tall at least, with a chevron (release 566). */
function linkRow({ name, sub, href, value }) {
  const li = document.createElement("li");
  const a = document.createElement("a");
  a.className = "glist__row plist__item od-row-link";
  a.href = href;
  const who = document.createElement("span");
  who.className = "plist__who";
  const n = document.createElement("span");
  n.className = "plist__name";
  n.textContent = name;
  const line = document.createElement("span");
  line.className = "plist__sub";
  line.textContent = sub;
  who.append(n, line);
  const v = document.createElement("span");
  v.className = "glist__value";
  v.textContent = value || "";
  const chev = document.createElement("span");
  chev.className = "glist__chevron";
  chev.setAttribute("aria-hidden", "true");
  chev.innerHTML = icon("chevron-right");
  a.append(who, v, chev);
  li.append(a);
  return li;
}
/* A row of Your duels, Waiting for you or Your record: no person's
   picture for the first; the others use personRow. */
function textRow({ name, sub, href }) {
  const li = document.createElement("li");
  li.className = "glist__row plist__item";
  const who = document.createElement("span");
  who.className = "plist__who";
  const n = document.createElement("a");
  n.className = "plist__name";
  n.href = href;
  n.textContent = name;
  const line = document.createElement("span");
  line.className = "plist__sub";
  line.textContent = sub;
  who.append(n, line);
  const acts = document.createElement("div");
  acts.className = "plist__acts";
  li.append(who, acts);
  return { li, acts };
}
const part = (boxId, listId, rows) => {
  $(listId).replaceChildren(...rows);
  $(boxId).hidden = !rows.length;
};
/* "Taken 3 · passed on 1": a part that is 0 is left out. */
export function takenText(m) {
  const taken = Number(m.takers) || 0, passed = Number(m.passedOn) || 0;
  const said = joinLine(taken ? `Taken ${taken}` : "", passed ? `passed on ${passed}` : "");
  return joinLine(said || "Not taken yet", m.listed === false ? "not listed" : "");
}
/* A standing duel of yours (release 477, D10): "Beat 112 wpm on 25 words",
   with "Beaten 2/14" under it, and Copy link. It has no closing day. */
function standingRow(m) {
  const li = linkRow({ name: standingTitle(m, speed(m.wpm)), sub: beatenText(m), href: `/d/${encodeURIComponent(m.code)}` });
  li.classList.add("od-mine", "od-standing");
  return li;
}
function mineRows(mine, standing) {
  const own = (Array.isArray(standing) ? standing : []).filter((m) => m && typeof m.code === "string").map(standingRow);
  /* Each one row that opens: a duel typed opens its page, which has its
     link, Copy link and the QR code; one not typed yet opens its text. */
  part("od-mine-box", "od-mine", [...(mine || []).map((m) => {
    const li = m.made
      ? linkRow({ name: joinLine(speed(m.wpm), testName(m)), sub: takenText(m), href: `/d/${encodeURIComponent(m.code)}` })
      : linkRow({ name: "Type it first", sub: testName(m), href: `/practice/?open=${encodeURIComponent(m.code)}` });
    li.classList.add("od-mine");
    return li;
  }), ...own]);
}

/* Waiting for you: "Round 2 of 3 · 25 words", "Rematch · 25 words". */
export function waitingText(d) {
  return joinLine(d.best ? `Round ${d.round || 1} of ${d.best}` : "", d.rematch ? "Rematch" : "", d.handicap ? "Handicap" : "", d.quote ? testName(d) : d.words ? `${d.words} words` : "");
}
function waitingRows(duels) {
  part("od-waiting-box", "od-waiting", (duels || []).map((d) => {
    const { li, acts } = personRow({ handle: d.with, pic: d.pic, rankNo: d.withRankNo, sub: waitingText(d) });
    li.classList.add("od-item");
    const a = document.createElement("a");
    a.className = "btn btn--primary";
    a.dataset.startKey = "";
    a.href = `/practice/?duel=${encodeURIComponent(d.id)}`;
    a.textContent = "Type";
    a.setAttribute("aria-label", `Type your duel with ${d.with}`);
    acts.append(a);
    return li;
  }));
}

/* Today's duel (release 418; D7): one row above Waiting for you. Not
   chosen yet nobody can be: "No one else has typed today's text yet"; chosen
   and not typed: the opponent's codename and speed, with Type; typed: the
   two speeds. It is asked for only when the page is signed in. */
export function dailyText(d) {
  if (!d || d.none) return "No one else has typed today's text yet";
  const them = d.opponent && d.opponent.handle;
  if (d.typed) {
    const mineTxt = d.me ? `You ${speed(d.me.wpm)}` : "You typed it";
    return them ? joinLine(mineTxt, `${them} ${speed(d.opponent.wpm)}`) : mineTxt;
  }
  return them ? joinLine(them, speed(d.opponent.wpm)) : "";
}
function dailyRow(d) {
  if (!d || (!d.none && !d.day)) return;
  const typeHref = "/practice/?dailyduel=1";
  const { li, acts } = textRow({ name: "Today's duel", sub: dailyText(d), href: d.none ? "/practice/?ranked=daily" : typeHref });
  li.classList.add("od-item", "od-daily");
  if (!d.none && !d.typed) {
    const a = document.createElement("a");
    a.className = "btn btn--primary";
    a.dataset.startKey = "";
    a.id = "od-daily-type";
    a.href = typeHref;
    a.textContent = "Type";
    a.setAttribute("aria-label", "Type today's duel");
    acts.append(a);
  }
  part("od-daily-box", "od-daily", [li]);
}

/* Your record: "3 to 1", yours first. A press opens the last ten. */
async function openRecord(handle, rankNo, opener) {
  const r = await recordWith(handle);
  if (!r) { listSay("That record could not be opened. Try again."); return; }
  openRecordSheet(r, { rankNo, opener });
}
/* "12/20": the duels of the day you won, of those you typed. */
export const dailyScore = (daily) => `${Number(daily && daily.won) || 0}/${Number(daily && daily.typed) || 0}`;
function dailyTotalRow(daily) {
  const li = document.createElement("li");
  li.className = "glist__row plist__item od-rec od-rec--daily";
  const who = document.createElement("span");
  who.className = "plist__who";
  const name = document.createElement("span");
  name.className = "plist__name";
  name.textContent = "Daily duels";
  who.append(name);
  const acts = document.createElement("div");
  acts.className = "plist__acts";
  const v = document.createElement("span");
  v.className = "od-speed";
  v.textContent = dailyScore(daily);
  acts.append(v);
  li.append(who, acts);
  return li;
}
function recordRows(rows, daily) {
  const made = (rows || []).map((x) => {
    const { li, acts } = personRow({ handle: x.handle, pic: x.pic, rankNo: x.rankNo });
    li.classList.add("od-rec");
    const who = li.querySelector(".plist__who");
    const hit = document.createElement("button");
    hit.type = "button";
    hit.className = "plist__who glist__hit od-rec__hit";
    hit.setAttribute("aria-label", `Your duels with ${x.handle}, ${scoreText(x.mine, x.theirs)}`);
    hit.setAttribute("aria-haspopup", "dialog");
    hit.append(...who.childNodes);
    who.replaceWith(hit);
    hit.addEventListener("click", () => openRecord(x.handle, x.rankNo, hit));
    const v = document.createElement("span");
    v.className = "od-speed";
    v.textContent = scoreText(x.mine, x.theirs);
    acts.append(v);
    return li;
  });
  if (daily && Number(daily.typed) > 0) made.push(dailyTotalRow(daily));
  part("od-record-box", "od-record", made);
  /* One row with the whole count (release 566); a press opens the row for
     each person in place, and the list stays shut until then. */
  const mineAll = (rows || []).reduce((n, x) => n + (Number(x.mine) || 0), 0);
  const theirsAll = (rows || []).reduce((n, x) => n + (Number(x.theirs) || 0), 0);
  $("od-record-total").textContent = (rows || []).length ? scoreText(mineAll, theirsAll) : dailyScore(daily);
  $("od-record").hidden = $("od-record-all").getAttribute("aria-expanded") !== "true";
}

async function lead() {
  const a = await api();
  const [w, r, t] = await Promise.allSettled([a.getDuelsWaiting(), a.getDuelRecord(), a.getDailyDuel(browserAverage() || 0)]);
  if (w.status === "fulfilled") waitingRows(w.value && w.value.duels);
  if (r.status === "fulfilled") recordRows(r.value && r.value.rows, r.value && r.value.daily);
  if (t.status === "fulfilled") dailyRow(t.value);
}

async function listView() {
  $("od-loading").hidden = true;
  $("od-list-view").hidden = false;
  $("od-root").classList.add("od-page--list");
  const signed = !!signedInHandle();
  if (signed) { $("od-make").hidden = false; $("od-make-icon").hidden = false; $("od-make").addEventListener("click", makeOne); $("od-make-icon").addEventListener("click", makeOne); }
  /* Online now (release 539): five at most here, the rest on the Race page. */
  /* Online now (release 539): one row with how many, to the Race page's
     whole list (release 566), shown only when someone is. */
  if (signed && $("od-online-host") && document.querySelector('meta[name="gt-api"]')) {
    import("../net/live-api.js").then((m) => m.getOnline()).then((r) => {
      const n = r && Array.isArray(r.people) ? r.people.length + Math.max(0, Number(r.more) || 0) : 0;
      $("od-online-count").textContent = n ? String(n) : "";
      $("od-online-host").hidden = !n;
    }).catch(() => {});
  }
  if (!signed) { $("od-list-signin").hidden = false; $("od-lede-out").hidden = false; }
  $("od-record-all").addEventListener("click", () => {
    const open = $("od-record-all").getAttribute("aria-expanded") !== "true";
    $("od-record-all").setAttribute("aria-expanded", open ? "true" : "false");
    $("od-record").hidden = !open;
  });
  $("od-seg").hidden = !signed;
  if (signed) lead();
  let show = "all";
  let test = "";
  let rows = [];
  let seq = 0;
  const pop = popupButton({
    name: "Test",
    options: [{ value: "", label: "Any test" }],
    value: "",
    onChange: (v) => { test = v; draw(); },
  });
  $("od-test-pop").replaceWith(pop.el);
  function draw() {
    const list = rows.filter((d) => !test || testKind(d) === test);
    const ul = $("od-list");
    ul.replaceChildren(...list.map(dutyRow));
    ul.removeAttribute("aria-busy");
    ul.hidden = !list.length;
    if (!list.length) {
      listSay(show === "near" && !browserAverage() ? "Type a few runs first, so the site knows your speed."
        : show === "friends" ? "None of your friends has an open duel right now."
        : show === "near" ? "No open duel near your speed right now."
        : test ? "No open duel for that test right now."
        : "No open duels right now. Make one and it is the first.");
    } else listSay("");
  }
  async function load() {
    const mine = ++seq;
    $("od-list").setAttribute("aria-busy", "true");
    let r;
    try {
      r = await (await api()).listOpenDuels(show, show === "near" ? browserAverage() || 0 : 0);
    } catch (e) {
      if (mine !== seq) return;
      $("od-list").removeAttribute("aria-busy");
      listSay((await api()).inboxErrorText(e));
      return;
    }
    if (mine !== seq) return;
    rows = Array.isArray(r && r.duels) ? r.duels : [];
    mineRows(r && r.mine, r && r.standing);
    const tests = [...new Set(rows.map(testKind))];
    pop.setOptions([{ value: "", label: "Any test" }, ...tests.map((t) => ({ value: t, label: t }))]);
    if (test && !tests.includes(test)) { test = ""; }
    pop.set(test);
    $("od-bar").hidden = false;
    draw();
  }
  for (const b of document.querySelectorAll("[data-od-show]")) {
    b.addEventListener("click", () => {
      show = b.dataset.odShow;
      for (const o of document.querySelectorAll("[data-od-show]")) o.setAttribute("aria-pressed", String(o === b));
      load();
    });
  }
  $("od-bar").hidden = false;
  await load();
}

/* A duel passed on from another (release 405; D4) says so under its title. */
function fromLine(d) {
  const el = $("od-from");
  if (!el || !d.from || !d.from.handle) return;
  el.textContent = `From ${d.from.handle}'s duel`;
  el.hidden = false;
}

function makerView(d) {
  if (!d.made) {
    show("Type your duel first", "Once you have typed it, anyone with its link can take it, for 7 days.");
    const t = $("od-type");
    t.href = `/practice/?open=${encodeURIComponent(d.code)}`;
    t.hidden = false;
    return;
  }
  const url = duelUrl(d.code, location.origin);
  if (d.standing) show(`Your standing duel: ${speed(d.maker.wpm)}`, `${standingTitle({ words: wordsOfBoard(d.board) }, speed(d.maker.wpm))}. Anyone with its link can take it, and a faster best of yours replaces it.`);
  else show(`Your open duel: ${speed(d.maker.wpm)}`, d.ended ? "It has closed." : `Anyone with its link can take it until ${day(d.endsAt)}.`);
  fromLine(d);
  /* How far it went: the duels made from it by Pass it on. */
  if (Number(d.passedOn) > 0) { $("od-passed").textContent = String(d.passedOn); $("od-passed-box").hidden = false; }
  if (!d.ended) {
    /* On the list, or taken off it with its link kept. A standing duel is
       never on the list. */
    if (!d.standing) {
      const box = $("od-listed-box"), sw = $("od-listed"), note = $("od-listed-note");
      const paintNote = () => {
        note.textContent = d.listing === false ? "List my open duels is off in Settings, under Privacy, so none of your open duels is on the list. Its link works all the same."
          : sw.checked ? "Anyone can find it on the list of open duels, newest first." : "It is off the list. Its link still works.";
      };
      box.hidden = false;
      sw.checked = d.listed !== false;
      paintNote();
      sw.addEventListener("change", async () => {
        const want = sw.checked;
        sw.disabled = true;
        try { await (await api()).setOpenDuelListed(d.code, want); paintNote(); }
        catch (e) { sw.checked = !want; status((await api()).inboxErrorText(e)); }
        finally { sw.disabled = false; }
      });
    }
    $("od-share").hidden = false;
    $("od-qr").innerHTML = qrSvg(url, { size: 200, ink: "#111111", paper: "#FFFFFF", margin: 4 });
    const text = d.standing ? `Beat my best, ${speed(d.maker.wpm)} on ${wordsOfBoard(d.board)} words, on GuerillaType.` : `Beat my ${speed(d.maker.wpm)} on GuerillaType.`;
    $("od-share-btn").addEventListener("click", async () => {
      if (navigator.share) { try { await navigator.share({ title: "GuerillaType", text, url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
      $("od-copy").click();
    });
    $("od-copy").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(url); status("Link copied."); } catch { status("The link could not be copied."); }
    });
  }
  const runs = Array.isArray(d.runs) ? d.runs : [];
  $("od-runs-box").hidden = false;
  const list = $("od-runs");
  if (!runs.length) {
    const li = document.createElement("li");
    li.className = "glist__row";
    li.textContent = "Nobody has taken it yet.";
    list.replaceChildren(li);
    return;
  }
  list.replaceChildren(...runs.map((r) => {
    const li = document.createElement("li");
    li.className = "glist__row";
    const a = document.createElement("a");
    a.className = "glist__label";
    a.href = `/u/${encodeURIComponent(r.handle)}`;
    setCodename(a, r.handle, r.rankNo, PROVEN);
    const v = document.createElement("span");
    v.className = "glist__value";
    v.textContent = speed(r.wpm);
    li.append(a, v);
    return li;
  }));
}

/* Watch the replay (release 583): a duel this viewer typed, open or ended,
   whose two runs the service can play back together, leads to the duel's
   page on the typing page (/practice/?open=<code>), where the replay plays
   (social/duel-replay.js). Asked quietly; with no replay (a run from before
   runs were kept, or either of the two turned off Let others replay my
   races), the page is as it was. */
async function offerReplay(d) {
  try {
    const r = await (await api()).getOpenDuelReplay(d.code);
    if (!r || !Array.isArray(r.racers) || r.racers.length < 2) return;
  } catch { return; }
  const a = $("od-type");
  a.href = `/practice/?open=${encodeURIComponent(d.code)}`;
  a.textContent = "Watch the replay";
  a.hidden = false;
}

function takerView(d) {
  const them = d.maker.handle;
  try { import("../social/person.js").then((m) => { m.fillDisc($("od-disc"), them, d.maker.pic, d.maker.rankNo, undefined, PROVEN); $("od-disc").hidden = false; }); /* The two of the duel stand whole and face each other, you on the left, each with a name beneath: the maker's body alone above "You typed" could be taken for the reader's own (plans/gorilla-body.md). Where either picture is no character, the maker's round picture stands as before. */
    Promise.all([import("../social/body-stand.js"), import("../social/my-picture.js"), import("../social/worn.js")]).then(([m, mine, w]) => {
      const host = document.querySelector("[data-od-body]"), pair = host && m.standPair({ handle: "", name: "You", pic: mine.shownPicture(), body: mine.myBodyValue(), worn: w.ownWorn() }, { handle: them, name: them, pic: d.maker.pic }, { names: true });
      if (!pair) return;
      host.closest(".page-title").setAttribute("data-od-pair", "");
      host.replaceWith(pair);
    }).catch(() => {}); } catch {}
  fromLine(d);
  if (d.me) {
    const a = Number(d.me.wpm) || 0, b = Number(d.maker.wpm) || 0;
    show(`You typed ${speed(a)}`, `${them} typed ${speed(b)}. ${(d.me.outcome ? d.me.outcome === "tie" : Math.abs(a - b) < 0.5) ? "Dead even." : (d.me.outcome ? d.me.outcome === "mine" : a > b) ? "You were faster." : `${them} was faster.`}`);
    offerReplay(d);
    return;
  }
  if (!d.open) { show("This duel has ended", `An open duel stays open for ${OPEN_DAYS} days.`); return; }
  /* An open duel for a viewer who has not typed it goes to the text
     (boot); this is only the fallback if the page is drawn for one. */
  show(`${them} challenges you`, `${them} typed ${speed(d.maker.wpm)} on ${testOfBoard(d.board)}.`);
  const type = $("od-type");
  type.href = `/practice/?open=${encodeURIComponent(d.code)}`;
  type.hidden = false;
}

/* What the live room says of this code. Quiet: a service with live races
   off answers 404, and the page is as it was. */
async function liveFacts(code) {
  if (!code) return null;
  try { return (await (await import("../net/live-api.js")).getLiveFacts(code)) || null; } catch { return null; }
}
/* A race under way or just over, open to watch (L5): the link offers to
   watch it. */
const watchable = (f) => !!f && f.open === false && f.watch === true && ["countdown", "racing", "finished"].includes(f.state);
function watchRace(code, f) {
  const a = $("od-join");
  a.href = `/practice/?live=${encodeURIComponent(code)}`;
  a.textContent = f.state === "finished" ? "See the results" : "Watch the race";
  a.removeAttribute("aria-label");
  a.hidden = false;
  const n = Math.max(0, Number(f.watching) || 0);
  status(n > 0 ? `${n} watching.` : "");
}
/* The rounds of this race that may be replayed (release 483), or none. Quiet:
   a service with live races off, or a race with nothing kept, answers 404. */
async function replayRounds(code) {
  if (!code) return [];
  try {
    const r = await (await import("../net/live-api.js")).getLiveReplayRounds(code);
    return r && Array.isArray(r.rounds) ? r.rounds : [];
  } catch { return []; }
}
function replayLink(code) {
  const a = $("od-replay");
  a.href = `/practice/?live=${encodeURIComponent(code)}&replay=1`;
  a.hidden = false;
  return a;
}
function joinRace(code, f) {
  const a = $("od-join");
  a.href = `/practice/?live=${encodeURIComponent(code)}`;
  a.hidden = false;
  a.setAttribute("aria-label", "Join the race");
  const n = Math.max(0, Number(f && f.here) || 0);
  status(n === 1 ? "1 person is here." : `${n} people are here.`);
  /* Who is in it (release 995): each seat as its row in the room shows
     it, above the button, in place of the count. A service from before
     the release has no such answer, and the count stands. */
  (async () => {
    let r = null;
    try { r = await (await import("../net/live-api.js")).getCode(code); } catch { return; }
    if (!r || r.kind !== "race" || !Array.isArray(r.seats) || !r.seats.length) return;
    const { personRow } = await import("../social/people-row.js");
    const ul = $("od-who");
    ul.replaceChildren(...r.seats.map((s) => personRow({ handle: s.handle, pic: s.pic, rankNo: s.rank || undefined, sub: s.guest ? "Guest" : s.away ? "Away" : "" }).li));
    ul.hidden = false;
    status("");
  })();
}

/* Race me (release 548): is the duel's maker online and willing to be
   asked? Asked once, and given a second and a half; otherwise the link
   opens on the text as before. On a yes the card says so, with Race live
   (social/online-now.js raceWith: a live duel, the maker asked) and the
   recorded duel. */
async function makerOnline(d, code) {
  let r = null;
  try {
    const lv = await import("../net/live-api.js");
    r = await Promise.race([lv.getOnlineOne(d.maker.handle), new Promise((ok) => setTimeout(() => ok(null), 1500))]);
  } catch { return false; }
  if (!r || !r.online || !r.race) return false;
  const h = d.maker.handle;
  show(`${h} is online now`, `Race ${h} live on a new text, or take the duel as a recording: ${speed(d.maker.wpm)} to beat.`);
  const b = $("od-race-live");
  b.textContent = `Race ${h} live`;
  b.hidden = false;
  b.addEventListener("click", async () => {
    const m = await import("../social/online-now.js");
    m.raceWith(h, status, b);
  });
  const type = $("od-type");
  type.href = `/practice/?open=${encodeURIComponent(d.code || code)}`;
  type.textContent = "Take the recorded duel";
  type.classList.remove("btn--primary");
  type.hidden = false;
  b.focus();
  return true;
}

async function boot() {
  const raw = decodeURIComponent(location.pathname.replace(/^\/d\/?/, "").replace(/\/$/, ""));
  if (!raw) { await listView(); return; }
  const code = normalizeInvite(raw);
  /* A competition's code (plans/competing.md, release 5): its own view,
     asked for beside the race's questions so neither waits on the other. */
  const what = code ? import("../net/live-api.js").then((m) => m.getCode(code)).catch(() => null) : null;
  const facts = await liveFacts(code);
  const room = facts && facts.open === true ? facts : null;
  let d = null;
  try { if (code) d = await (await api()).getOpenDuel(code); } catch { d = null; }
  /* A race that has ended may be watched again (release 483). */
  const rounds = room || (facts && facts.open === false && ["countdown", "racing"].includes(facts.state)) ? [] : await replayRounds(code);
  const again = rounds.length > 0;
  if (watchable(facts) && !(d && d.mine)) {
    show(facts.state === "finished" ? "A live race has just ended" : "A live race is under way",
      "Anyone with this link can watch it.");
    watchRace(code, facts);
    if (again) { replayLink(code); $("od-replay").classList.remove("btn--primary"); }
    $("od-join").focus();
    return;
  }
  if (room) {
    /* The lobby is this page's one action, above what it shows today. */
    show("A live race is waiting", room.kind === "group" ? "Everyone in the race types the same text at the same time." : "Both of you type the same text at the same time.");
    joinRace(code, room);
    if (d && d.mine) makerView(d);
    $("od-join").focus();
    return;
  }
  if (!d && again) {
    show("This race is over", "It can be watched again.");
    replayLink(code).classList.add("btn--primary");
    $("od-replay").focus();
    return;
  }
  if (!d) {
    const c = await what;
    if (c && c.kind === "competition") { await (await import("./competition-view.js")).competitionView(code, c, { show, status }); return; }
    if (c && c.kind === "golf") { await (await import("./golf-match-view.js")).golfMatchView(code, c, { show, status }); return; }
    show("This duel is not open", "It may have ended, or the link is not one the site made.");
    return;
  }
  /* A live race that is over, whose duel is still there to be taken: both
     doors, the replay first (release 483). */
  if (again && !d.mine && d.open && !d.me) {
    show("This race is over", "You can watch it again, or take the duel as a recording.");
    replayLink(code).classList.add("btn--primary");
    const type = $("od-type");
    type.href = `/practice/?open=${encodeURIComponent(d.code || code)}`;
    type.textContent = "Take the recorded duel";
    type.classList.remove("btn--primary");
    type.hidden = false;
    $("od-replay").focus();
    return;
  }
  /* The link opens on the text (release 404; plans/duels-and-live-races.md,
     D3): anyone but its maker, with the duel open and not typed yet, goes
     straight to the run, and Back does not bounce. Every other state
     keeps this page. */
  /* Race me (release 548; plans/races-more.md, change 12): signed in, a
     duel whose maker is online now, and may be asked, offers a live race
     with them first, and the recorded duel beside it. */
  if (!d.mine && d.open && !d.me && signedInHandle() && d.maker && d.maker.handle && await makerOnline(d, code)) return;
  if (!d.mine && d.open && !d.me) { location.replace(`/practice/?open=${encodeURIComponent(d.code || code)}`); return; }
  if (d.mine) makerView(d); else takerView(d);
  /* The same race, for a person who made it or has typed it already. */
  if (again) replayLink(code);
}

boot();
