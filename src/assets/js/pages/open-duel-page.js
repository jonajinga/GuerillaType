/* /d/ and /d/<code>: open duels (release 97; src/d.njk).

   /d/ alone (release 203; the owner's answers of 28 November 2026): the
   open duels anyone can take, newest first (GET /duels/open), each with
   its maker's picture and codename, the test, how long ago and the speed
   to beat. On a phone the whole row takes it; on a computer a Take
   button does. One line of controls: All, Near my speed and Friends, and
   a pop-up button, Any test. A + button (a phone) or Make one (a
   computer) asks the account service for a duel and opens it to be typed
   first by its maker; their open duels then show in one line each, Your
   open duel, with Copy link, and the link and QR code are on its page.

   /d/<code>, to its maker: before they type it, Type it; after, its
   link with a QR code, Share and Copy, when it closes, and everyone
   counted, by handle and speed. To anyone else who has not typed it, while
   it is open (release 404, D3): the link goes straight to the text,
   /practice/?open=<code>, where the maker's picture, codename, speed
   and length stand above it, against the maker's run as a second cursor
   (part two), with Count my run, signed in, on to begin with (the
   owner's answer Q11), or where a signed-out run stays (pages/duel-run.js).
   This page shows the other states: a duel this viewer has typed, an ended
   one, an unknown code. */

import { normalizeInvite } from "../social/invites.js";
import { duelUrl, OPEN_DAYS } from "../social/open-duels.js";
import { signedInHandle } from "../social/add-friend.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { qrSvg } from "../og/qr.js";
import { setCodename } from "../social/rank-tag.js";
import { personRow, joinLine } from "../social/people-row.js";
import { popupButton } from "../util/popup-button.js";
import { browserAverage } from "../social/my-average.js";
import { boardSpec } from "../engine/ranked.js";

const $ = (id) => document.getElementById(id);
const api = () => import("../net/inbox-api.js");
const speed = (w) => speedText(Number(w) || 0, speedUnit());
/* The length of a duel's text, from its board. */
const wordsOfBoard = (board) => { const sp = boardSpec(board); return (sp && sp.words) || 25; };
const day = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric" });

function show(title, lede) {
  $("od-loading").hidden = true;
  $("od-card").hidden = false;
  $("od-title").textContent = title;
  $("od-lede").textContent = lede || "";
  $("od-title").focus();
}
const status = (t) => { $("od-status").textContent = t || ""; };

async function makeOne() {
  const bs = [$("od-make"), $("od-make-icon")];
  for (const b of bs) b.disabled = true;
  try {
    const d = await (await api()).makeOpenDuel();
    location.href = `/practice/?open=${encodeURIComponent(d.code)}`;
  } catch (e) {
    for (const b of bs) b.disabled = false;
    listSay(e && e.code === "too_many" ? e.message : (await api()).inboxErrorText(e));
  }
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
const testName = (d) => `${d.words || 25} words`;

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
  const take = document.createElement("a");
  take.className = "btn btn--primary od-take";
  take.href = link.href;
  take.textContent = "Take";
  take.setAttribute("aria-label", `Take ${d.handle}'s open duel`);
  acts.append(sp, take);
  return li;
}

async function copyOwn(code) {
  try { await navigator.clipboard.writeText(duelUrl(code, location.origin)); listSay("Link copied."); } catch { listSay("The link could not be copied."); }
}
function mineRows(mine) {
  const box = $("od-mine");
  box.replaceChildren(...(mine || []).map((m) => {
    const row = document.createElement("div");
    row.className = "od-mine";
    const t = document.createElement("a");
    t.className = "od-mine__text";
    t.href = m.made ? `/d/${encodeURIComponent(m.code)}` : `/practice/?open=${encodeURIComponent(m.code)}`;
    t.textContent = m.made ? joinLine("Your open duel", speed(m.wpm), testName(m), m.listed ? "" : "not listed") : joinLine("Your open duel", "type it first");
    row.append(t);
    const b = document.createElement(m.made ? "button" : "a");
    b.className = "btn";
    if (m.made) { b.type = "button"; b.textContent = "Copy link"; b.addEventListener("click", () => copyOwn(m.code)); }
    else { b.href = t.href; b.textContent = "Type"; }
    row.append(b);
    return row;
  }));
}

async function listView() {
  $("od-loading").hidden = true;
  $("od-list-view").hidden = false;
  $("od-root").classList.add("od-page--list");
  const signed = !!signedInHandle();
  if (signed) { $("od-make").hidden = false; $("od-make-icon").hidden = false; $("od-make").addEventListener("click", makeOne); $("od-make-icon").addEventListener("click", makeOne); }
  else $("od-list-signin").hidden = false;
  $("od-seg").hidden = !signed;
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
    const list = rows.filter((d) => !test || testName(d) === test);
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
    mineRows(r && r.mine);
    const tests = [...new Set(rows.map(testName))];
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
  show(`Your open duel: ${speed(d.maker.wpm)}`, d.ended ? "It has closed." : `Anyone with its link can take it until ${day(d.endsAt)}.`);
  fromLine(d);
  /* How far it went: the duels made from it by Pass it on. */
  if (Number(d.passedOn) > 0) { $("od-passed").textContent = String(d.passedOn); $("od-passed-box").hidden = false; }
  if (!d.ended) {
    /* On the list, or taken off it with its link kept. */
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
    $("od-share").hidden = false;
    $("od-qr").innerHTML = qrSvg(url, { size: 200, ink: "#111111", paper: "#FFFFFF", margin: 4 });
    const text = `Beat my ${speed(d.maker.wpm)} on GuerillaType.`;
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
    setCodename(a, r.handle, r.rankNo);
    const v = document.createElement("span");
    v.className = "glist__value";
    v.textContent = speed(r.wpm);
    li.append(a, v);
    return li;
  }));
}

function takerView(d) {
  const them = d.maker.handle;
  try { import("../social/person.js").then((m) => { m.fillDisc($("od-disc"), them, d.maker.pic, d.maker.rankNo); $("od-disc").hidden = false; }); } catch {}
  fromLine(d);
  if (d.me) {
    const a = Number(d.me.wpm) || 0, b = Number(d.maker.wpm) || 0;
    show(`You typed ${speed(a)}`, `${them} typed ${speed(b)}. ${Math.abs(a - b) < 0.5 ? "Dead even." : a > b ? "You were faster." : `${them} was faster.`}`);
    return;
  }
  if (!d.open) { show("This duel has ended", `An open duel stays open for ${OPEN_DAYS} days.`); return; }
  /* An open duel for a viewer who has not typed it goes to the text
     (boot); this is only the fallback if the page is drawn for one. */
  show(`${them} challenges you`, `${them} typed ${speed(d.maker.wpm)} on ${wordsOfBoard(d.board)} words.`);
  const type = $("od-type");
  type.href = `/practice/?open=${encodeURIComponent(d.code)}`;
  type.hidden = false;
}

async function boot() {
  const raw = decodeURIComponent(location.pathname.replace(/^\/d\/?/, "").replace(/\/$/, ""));
  if (!raw) { await listView(); return; }
  const code = normalizeInvite(raw);
  let d = null;
  try { if (code) d = await (await api()).getOpenDuel(code); } catch { d = null; }
  if (!d) { show("This duel is not open", "It may have ended, or the link is not one the site made."); return; }
  /* The link opens on the text (release 404; plans/duels-and-live-races.md,
     D3): anyone but its maker, with the duel open and not typed yet, goes
     straight to the run, and Back does not bounce. Every other state
     keeps this page. */
  if (!d.mine && d.open && !d.me) { location.replace(`/practice/?open=${encodeURIComponent(d.code || code)}`); return; }
  if (d.mine) makerView(d); else takerView(d);
}

boot();
