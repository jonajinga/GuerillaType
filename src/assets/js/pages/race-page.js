/* The Race page, /race/ (release 537; plans/races-more.md, change 1;
   src/race.njk).

   - Race now, signed in (release 540): POST /live/now, then the page of
     the race it made, which starts by itself when the page reaches it
     (the quick start, release 978: it waited 10 seconds until then).
   - Make a race, signed in: the Duel sheet with Live on, for a 25-word
     text (social/duel-sheet.js). A service with live races off answers
     the sheet as it always does: the duel is recorded.
   - Have a code?: a race's code, XXXX-XXXX, or a link holding one
     (/d/<code>, /practice/?live=<code>), goes to /d/<code>, which shows
     the lobby while its room is open and the duel or its replay after.
     Anything else is answered in a plain sentence under the field.
   - The quiet line: "14 races today." from GET /live/today, with Watch
     while a race open to watching is under way. Left out when no race
     began today and none is on, and when the service does not answer.
   - Online now (release 539, social/online-now.js), signed in.
   - The daily race (release 542): one row, from GET /live/daily.
   - Open races (release 549), signed in: from GET /live/open, each row
     the maker's picture and codename, the test, the seats taken and
     Join, which goes to the lobby.
   - Races to watch (release 546), signed in: from GET /live/recent, each
     row the race's test, its racers' pictures and names, the winner's
     speed and Watch, which opens its replay (and Race this under it).
   - Signed out (release RR7): Race now against recordings, the field, and
     Sign in in place of Make a race. */

import { normalizeInvite } from "../social/invites.js";
import { signedInHandle } from "../social/add-friend.js";
import { discNode } from "../social/person.js";
import { personRow, joinLine } from "../social/people-row.js";
import { boardName } from "../lb/boards.js";
import { speedText, speedUnit } from "../util/speed-unit.js";

const $ = (id) => document.getElementById(id);

/* A code from whatever was typed or pasted: the code itself, or a link
   with one in its path (/d/ABCD-2345) or in ?live= or ?open=. */
export function codeFrom(raw) {
  const s = String(raw == null ? "" : raw).trim();
  if (!s) return null;
  const direct = normalizeInvite(s);
  if (direct) return direct;
  try {
    const u = new URL(s, typeof location !== "undefined" ? location.origin : "https://guerillatype.com");
    for (const k of ["live", "open"]) { const c = normalizeInvite(u.searchParams.get(k)); if (c) return c; }
    const m = /\/d\/([^/?#]+)/.exec(u.pathname);
    if (m) return normalizeInvite(decodeURIComponent(m[1]));
  } catch { /* not a link */ }
  return null;
}

/* "1 race today." or "14 races today.", or "" for none. */
export function todayText(n) {
  const k = Math.max(0, Math.floor(Number(n) || 0));
  return k === 0 ? "" : `${k.toLocaleString("en-US")} ${k === 1 ? "race" : "races"} today.`;
}

/* What to say of a code that will not do, or "" for one that will. */
export function codeProblem(raw) {
  if (!String(raw == null ? "" : raw).trim()) return "Enter a race's code, such as ABCD-2345, or paste its link.";
  if (!codeFrom(raw)) return "That is not a race's code. A code is eight letters and numbers, such as ABCD-2345. Check it and try again.";
  return "";
}

function setUpCode() {
  const form = $("race-code-form");
  const input = $("race-code");
  const status = $("race-code-status");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = input.value;
    const problem = codeProblem(raw);
    if (problem) { status.textContent = problem; input.focus(); return; }
    const code = codeFrom(raw);
    status.textContent = "";
    location.assign(`/d/${encodeURIComponent(code)}`);
  });
}

async function setUpQuiet() {
  if (!document.querySelector('meta[name="gt-api"]')) return;
  let r = null;
  try { r = await (await import("../net/live-api.js")).getLiveToday(); } catch { return; }
  if (!r || typeof r !== "object") return;
  const text = todayText(r.today);
  const on = typeof r.on === "string" ? normalizeInvite(r.on) : null;
  if (!text && !on) return;
  $("race-quiet-text").textContent = [text, on ? "A race is on now." : ""].filter(Boolean).join(" ");
  if (on) {
    const w = $("race-watch");
    w.href = `/practice/?live=${encodeURIComponent(on)}`;
    w.hidden = false;
  }
  $("race-quiet").hidden = false;
}

/* The daily race (release 542): when it starts, in this device's time;
   Join while its lobby is open, Watch while it runs. */
export function dailyWhen(at, now = Date.now()) {
  const d = new Date(at);
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const today = new Date(now);
  const same = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  return same(d, today) ? `Today at ${time}` : same(d, tomorrow) ? `Tomorrow at ${time}` : `${d.toLocaleDateString("en-US", { month: "long", day: "numeric" })} at ${time}`;
}
export function dailyLine(r, now = Date.now()) {
  if (!r || !Number.isFinite(Number(r.at))) return null;
  const at = Number(r.at);
  if (r.state === "started") return { when: "Under way now", go: r.code ? "Watch" : "" };
  if (r.state === "open") {
    const m = Math.max(1, Math.ceil((at - now) / 60000));
    return { when: `${dailyWhen(at, now)}, in ${m} ${m === 1 ? "minute" : "minutes"}`, go: "Join" };
  }
  return { when: dailyWhen(at, now), go: "" };
}
async function setUpDaily() {
  if (!document.querySelector('meta[name="gt-api"]')) return;
  let r = null;
  try { r = await (await import("../net/live-api.js")).getDailyRace(); } catch { return; }
  const line = dailyLine(r);
  if (!line) return;
  $("race-daily-when").textContent = line.when;
  const go = $("race-daily-go");
  const canJoin = line.go === "Join" && signedInHandle();
  if (line.go && r.code && (canJoin || line.go === "Watch")) {
    go.textContent = line.go;
    go.href = `/practice/?live=${encodeURIComponent(r.code)}`;
    go.hidden = false;
  } else if (line.go === "Join" && !signedInHandle()) {
    go.textContent = "Sign in";
    go.href = "/you/account/";
    go.hidden = false;
  }
  $("race-daily").hidden = false;
}

/* Open races (release 549). "25 words · 2 of 8 seats taken · 58 wpm" */
export function openLine(r, unit = speedUnit()) {
  const name = boardName(r.board, "short");
  const seats = Number(r.cap) > 0 ? `${Number(r.seats) || 0} of ${Number(r.cap)} seats taken` : "";
  const wpm = Number(r.wpm) > 0 ? speedText(Number(r.wpm), unit) : "";
  return joinLine(name, seats, wpm);
}
async function setUpOpen() {
  if (!signedInHandle() || !document.querySelector('meta[name="gt-api"]')) return;
  let r = null;
  try { r = await (await import("../net/live-api.js")).getOpenRaces(); } catch { return; }
  const races = r && Array.isArray(r.races) ? r.races.filter((x) => x && typeof x.code === "string" && normalizeInvite(x.code)) : [];
  if (!races.length) return;
  const ul = $("race-open-list");
  for (const x of races) {
    const { li, acts } = personRow({ handle: x.handle, pic: x.pic, rankNo: x.rankNo, sub: openLine(x), href: `/u/${encodeURIComponent(x.handle)}` });
    const a = document.createElement("a");
    a.className = "btn";
    a.textContent = "Join";
    a.href = `/practice/?live=${encodeURIComponent(x.code)}`;
    a.setAttribute("aria-label", `Join ${x.handle}'s race`);
    acts.append(a);
    ul.append(li);
  }
  $("race-open").hidden = false;
}

/* Races to watch (release 546). "CedarHeron219, BrassKestrel482 and 2
   more · 87 wpm", the winner's speed: short, as a list row's line is
   (December 17, 2026). A race named for its test and its day. */
export function recentLine(r, unit = speedUnit()) {
  const names = (r.racers || []).map((x) => x.handle);
  const more = Math.max(0, (Number(r.n) || names.length) - names.length);
  const who = names.length <= 1 && !more ? names.join("")
    : more ? `${names.join(", ")} and ${more} more`
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return Number(r.wpm) > 0 ? `${who} · ${speedText(Number(r.wpm), unit)}` : who;
}
export function recentTitle(r) {
  const long = boardName(r.board, "long");
  const name = long.includes("\u2026") ? boardName(r.board, "short") : long;
  const d = new Date(r.endedAt);
  return Number.isFinite(d.getTime()) ? `${name}, ${d.toLocaleDateString("en-US", { month: "long", day: "numeric" })}` : name;
}
async function setUpRecent() {
  if (!signedInHandle() || !document.querySelector('meta[name="gt-api"]')) return;
  let r = null;
  try { r = await (await import("../net/live-api.js")).getRecentRaces(); } catch { return; }
  const races = r && Array.isArray(r.races) ? r.races.filter((x) => x && typeof x.code === "string" && normalizeInvite(x.code)) : [];
  if (!races.length) return;
  const ul = $("race-recent-list");
  for (const x of races) {
    const li = document.createElement("li");
    li.className = "glist__row person plist__item race-recent__row";
    const pics = document.createElement("span");
    pics.className = "race-recent__pics";
    for (const p of (x.racers || []).slice(0, 4)) pics.append(discNode(p.handle, "disc--small", p.pic || null));
    const who = document.createElement("span");
    who.className = "plist__who";
    const name = document.createElement("span");
    name.className = "plist__name";
    name.textContent = recentTitle(x);
    const line = document.createElement("span");
    line.className = "plist__sub";
    line.textContent = recentLine(x);
    who.append(name, line);
    const a = document.createElement("a");
    a.className = "btn";
    a.textContent = "Watch";
    a.href = `/practice/?live=${encodeURIComponent(x.code)}&replay=1`;
    a.setAttribute("aria-label", `Watch the race: ${recentTitle(x)}`);
    const acts = document.createElement("div");
    acts.className = "plist__acts";
    acts.append(a);
    li.append(pics, who, acts);
    ul.append(li);
  }
  $("race-recent").hidden = false;
}

/* Online now (release 539): the whole list, signed in. */
async function setUpOnline() {
  if (!signedInHandle()) return;
  const host = $("race-online-host");
  if (!host) return;
  try { (await import("../social/online-now.js")).mountOnlineNow(host, { limit: 20, id: "race-online" }); } catch { /* the page stands without it */ }
}

/* Race now without an account (release RR7; live/solo-race.js): a race
   against recordings, with no lobby. On a day with very many races the
   service asks for the contact form's check first, drawn here. */
function setUpSolo() {
  $("race-signin").hidden = false;
  if (!document.querySelector('meta[name="gt-api"]')) return;
  $("race-actions").hidden = false;
  $("race-now-line").hidden = false;
  const b = $("race-now"), status = $("race-now-status");
  /* The shared check (util/person-check.js); once asked for, every press
     carries its answer. */
  let check = null;
  const go = async (checked = !!check) => {
    b.disabled = true;
    status.textContent = "Finding a race…";
    try {
      const { askSolo, SOLO_HREF } = await import("../live/solo-race.js");
      const wpm = await import("../social/my-average.js").then((m) => m.browserAverage()).catch(() => undefined);
      let token = "";
      if (checked) {
        status.textContent = "Many people are here today, so there is one quick check first.";
        if (!check) check = (await import("../util/person-check.js")).personCheck($("race-check"), $("race-actions").dataset.turnstile || "");
        token = await check.token();
        if (!token && check.asking) { b.disabled = false; status.textContent = "Answer the check, then press Race now again."; return; }
        check.reset();
      }
      await askSolo(wpm, token);
      location.assign(SOLO_HREF);
    } catch (e) {
      if (e && e.code === "challenge" && !checked) { go(true); return; }
      b.disabled = false;
      const lv = await import("../net/live-api.js").catch(() => null);
      status.textContent = e && e.code === "challenge" ? "The check that you are a person did not finish. Press Race now again."
        : e && e.status === 404 ? "Races are not open just now. Try again later." : lv ? lv.liveErrorText(e) : "That did not work. Try again.";
    }
  };
  b.addEventListener("click", () => go());
  /* From a room where the other racer is away (release 983,
     pages/live-run.js): /race/#now presses Race now. */
  if (location.hash === "#now") { history.replaceState(null, "", location.pathname); go(); }
  /* The last race's Race again met the check: carry on here. */
  if (new URLSearchParams(location.search).get("check") === "1") go(true);
  /* Make a race with no account (plans/racing.md, section 3): one press,
     as it is signed in. The service makes the race and a codename for
     this visit; the token that says so is kept in this tab alone, where
     the room looks for it (pages/live-run.js), and the link is copied in
     the press. Past ten a day from one network the service asks for the
     contact form's check, drawn where Race now draws it. */
  const mk = $("race-make");
  mk.hidden = false;
  const make = async (checked = false) => {
    mk.disabled = true;
    status.textContent = "";
    try {
      const [lv, od] = await Promise.all([import("../net/live-api.js"), import("../social/open-duels.js")]);
      let token = "";
      if (checked) {
        status.textContent = "There is one quick check first.";
        if (!check) check = (await import("../util/person-check.js")).personCheck($("race-check"), $("race-actions").dataset.turnstile || "");
        token = await check.token();
        if (!token && check.asking) { mk.disabled = false; status.textContent = "Answer the check, then press Make a race again."; return; }
        check.reset();
      }
      const made = await lv.makeGuestRace(token);
      try { sessionStorage.setItem(`gt-live-guest:${made.code}`, JSON.stringify({ token: made.token, handle: made.handle, expiresAt: made.expiresAt })); } catch { throw new Error("no tab storage"); }
      let copied = false;
      try { await navigator.clipboard.writeText(od.duelUrl(made.code, location.origin)); copied = true; } catch { /* the room has Copy link */ }
      try { if (copied) sessionStorage.setItem("gt-live-copied", made.code); } catch { /* the room says nothing of it */ }
      location.assign(`/practice/?live=${encodeURIComponent(made.code)}`);
    } catch (e) {
      if (e && e.code === "challenge" && !checked) { make(true); return; }
      mk.disabled = false;
      const lv = await import("../net/live-api.js").catch(() => null);
      status.textContent = e && e.code === "challenge" ? "The check that you are a person did not finish. Press Make a race again."
        : e && e.status === 404 ? "Races are not open just now. Try again later." : lv && e && e.status ? lv.liveErrorText(e) : "That did not work. Try again.";
    }
  };
  mk.addEventListener("click", () => make());
}

function setUpMake() {
  if (!signedInHandle()) { setUpSolo(); return; }
  $("race-actions").hidden = false;
  $("race-make").hidden = false;
  $("race-now").addEventListener("click", async () => {
    const b = $("race-now");
    const status = $("race-now-status");
    b.disabled = true;
    status.textContent = "Finding a race…";
    try {
      const lv = await import("../net/live-api.js");
      let wpm;
      try { const m = await import("../social/my-average.js"); wpm = m.browserAverage ? m.browserAverage() : undefined; } catch { wpm = undefined; }
      const r = await lv.raceNow(wpm);
      /* A person's open race, if one is waiting (release 983): said here,
         and its lobby shows who is in it. Otherwise recordings, each
         marked Recording in the race. */
      if (r && typeof r.open === "string" && r.open) status.textContent = `You are joining a race ${r.open} made.`;
      location.assign(`/practice/?live=${encodeURIComponent(r.code)}`);
    } catch (e) {
      b.disabled = false;
      const lv = await import("../net/live-api.js").catch(() => null);
      status.textContent = lv ? lv.liveErrorText(e) : "That did not work. Try again.";
    }
  });
  /* From a room whose maker would rather not wait (release 983,
     pages/live-run.js): /race/#now presses Race now for them. */
  if (location.hash === "#now") { history.replaceState(null, "", location.pathname); $("race-now").click(); }
  /* Make a race, in one press (release 990; plans/racing.md, section 3):
     the race exists at once, a group race of up to eight seats on 25
     words, and this press goes to its room. Its link is copied here, in
     the press itself, since a browser lets a page copy only then; the
     room says "Link copied." and has Share. What can be chosen is chosen
     in the room. If the race cannot be made, the Duel sheet opens as it
     did, where a recorded duel can still be made. */
  $("race-make").addEventListener("click", async () => {
    const b = $("race-make"), status = $("race-now-status");
    b.disabled = true;
    try {
      const [lv, ib, od] = await Promise.all([import("../net/live-api.js"), import("../net/inbox-api.js"), import("../social/open-duels.js")]);
      const made = await ib.makeOpenDuel("words-25");
      await lv.makeLiveGroup(made.code);
      let copied = false;
      try { await navigator.clipboard.writeText(od.duelUrl(made.code, location.origin)); copied = true; } catch { /* the room has Copy link */ }
      try { if (copied) sessionStorage.setItem("gt-live-copied", made.code); } catch { /* the room says nothing of it */ }
      location.assign(`/practice/?live=${encodeURIComponent(made.code)}`);
    } catch {
      b.disabled = false;
      status.textContent = "";
      const { openDuelSheet } = await import("../social/duel-sheet.js");
      openDuelSheet({ words: 25, live: true });
    }
  });
}

if (typeof document !== "undefined" && $("race-root")) {
  setUpCode();
  setUpMake();
  setUpQuiet();
  setUpOnline();
  setUpDaily();
  setUpOpen();
  setUpRecent();
}
