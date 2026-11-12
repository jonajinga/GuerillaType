/* /u/<handle>: somebody's public profile (M4). Paints src/u.njk.

   Where the data comes from, in order:

   1. The page itself. functions/u/[[handle]].js asks the account API
      for GET /u/<handle> while serving the page and appends the answer
      as <script type="application/json" id="gt-u-data">. That is the
      normal case, and in it this file makes no request at all: a visitor
      reading somebody's profile is not a visitor the API hears about.
   2. The API, asked once, without credentials, when that block is not
      there: a static host with no Functions (the local gates serve the
      site that way), or an API the Function could not reach. A public
      read needs nobody's session, so it is not sent one.

   Nothing on this page acts for whoever is looking at it. It does not
   load the sync engine, the publisher or the Account card, and it does
   not care whether the visitor is signed in; main.js loads account.js
   on every page of a build with accounts, and for an anonymous visitor
   that module returns before making a request (see the top of it).

   Two kinds of number, and every one of them is labelled with which it
   is. "Verified" is a leaderboard run the server replayed keystroke by
   keystroke (M5): the server knows those itself. Everything else is
   "as recorded in the owner's browser", because the server never reads
   a person's synced data and so cannot check what their browser chose
   to publish. Drawing the two the same would be claiming more than is
   known.

   All of it goes into the page as text (textContent), never as markup,
   though there is no free text in a profile to begin with: the handle
   is generated, the rest are numbers and fixed keys. */

import { apiConfigured, getPublicProfile } from "../net/api.js";
import { renderContribution } from "../stats/viz-contribution.js";
import { trackLabel } from "../stats/xp-view.js";
import { trackId } from "../engine/skill-summary.js";
import { localDayIso } from "../util/format.js";
import { speedUnit, speedValue, fillUnitLabels } from "../util/speed-unit.js";
import { readSession } from "../auth/session.js";
import { setProfileShare } from "../share/profile-share.js";

const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;
const $ = (id) => document.getElementById(id);

/* Leaderboards (M5) and the self-reported bests that match them, in the
   order the table lists them. A verified board and the browser's own
   best for the same test sit on adjacent rows, verified first. */
const BOARDS = [
  { board: "time-15", key: "time:15" },
  { board: "time-60", key: "time:60" },
  { board: "words-50", key: "words:50" },
];
const BADGE_NAMES = { "early-adopter": "Early adopter" };

function handleFromPath() {
  const m = /^\/u\/([^/]+)\/?$/.exec(location.pathname);
  if (!m) return null;
  try { const h = decodeURIComponent(m[1]); return HANDLE_RE.test(h) ? h : null; } catch { return null; }
}

function embedded() {
  const el = $("gt-u-data");
  if (!el) return null;
  try { return JSON.parse(el.textContent || ""); } catch { return null; }
}

const num = (v, lo, hi) => (typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi ? v : null);
const fmt = (v) => Math.round(v).toLocaleString();
/* The reader's own speed unit (util/speed-unit.js), whoever's page
   this is: the page publishes wpm, and each reader sees their unit. */
const UNIT = speedUnit();
fillUnitLabels(document, UNIT);
const fmtAcc = (v) => (Math.round(v * 10) / 10).toLocaleString() + "%";

function testName(key) {
  const m = /^(time|words):(\d{1,4})$/.exec(key);
  if (!m) return key;
  return m[1] === "time" ? `${m[2]} seconds` : `${m[2]} words`;
}

function longDate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}/.test(String(iso || ""))) return "";
  const [y, mo, d] = String(iso).slice(0, 10).split("-").map(Number);
  try { return new Date(y, mo - 1, d).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }); }
  catch { return String(iso).slice(0, 10); }
}

function show(which) {
  $("u-loading").hidden = true;
  for (const id of ["u-missing", "u-error", "u-card"]) $(id).hidden = id !== which;
}

function tag(kind) {
  const s = document.createElement("span");
  s.className = `u-tag u-tag--${kind}`;
  s.textContent = kind === "verified" ? "Verified: replayed by the server" : "As recorded in the owner’s browser";
  s.dataset.source = kind;
  return s;
}

function paint(data) {
  const s = data.summary || {};
  document.title = `${data.handle} | GuerillaType`;
  $("u-handle").textContent = data.handle;

  const since = longDate(data.since), updated = longDate(data.updatedAt);
  $("u-since").textContent = [since && `On GuerillaType since ${since}.`, updated && `Last published ${updated}.`].filter(Boolean).join(" ");

  const badges = (Array.isArray(data.badges) ? data.badges : []).filter((b) => b && BADGE_NAMES[b.id]);
  const ul = $("u-badges");
  ul.textContent = "";
  for (const b of badges) {
    const li = document.createElement("li");
    li.textContent = BADGE_NAMES[b.id];
    li.dataset.badge = b.id;
    ul.append(li);
  }
  ul.hidden = !badges.length;

  /* The level and its XP measure skill on one keyboard layout (engine/
     skill.js), so the layout is said with the level: "on QWERTY (US)".
     A profile with no level yet says so. The server has already checked
     the layout against the site's list; it is checked again here. */
  const card = $("u-card");
  const set = (k, v) => { const el = card.querySelector(`[data-u="${k}"]`); if (el) el.textContent = v; };
  const sk = s.skill && typeof s.skill === "object" ? s.skill : null;
  const level = sk ? num(sk.level, 1, 1000) : null;
  const label = level != null && typeof sk.layout === "string" ? trackLabel(trackId(sk.layout, sk.input, sk.script)) : "";
  if (level != null && label) {
    set("level", fmt(level));
    set("into", `on ${label}`);
    set("xp", fmt(num(sk.xp, 0, 1e9) ?? 0));
  } else {
    set("level", "None yet");
    set("into", "");
    set("xp", "None yet");
  }
  set("streak", `${fmt(num(s.streakDays, 0, 36500) ?? 0)}d`);
  set("achievements", fmt(num(s.achievements, 0, 10000) ?? 0));

  paintBests(s.bests || {}, data.verified || {}, data.handle);
  paintActivity(s.activity || {});
}

function paintBests(bests, verified, handle) {
  const rows = [];
  const used = new Set();
  const selfRow = (key) => {
    const b = bests[key];
    if (!b || num(b.wpm, 0, 400) == null) return;
    used.add(key);
    rows.push({ name: testName(key), wpm: b.wpm, acc: num(b.acc, 0, 100), kind: "self", key });
  };
  const verifiedRow = (board, name) => {
    const v = verified[board];
    if (!v || num(v.wpm, 0, 400) == null) return;
    rows.push({ name, wpm: v.wpm, acc: num(v.acc, 0, 100), kind: "verified", key: board,
      proof: v.proof ? { board, period: typeof v.period === "string" ? v.period : "all" } : null });
  };
  for (const { board, key } of BOARDS) {
    verifiedRow(board, testName(key));
    selfRow(key);
  }
  verifiedRow("daily", "Daily board (50 words)");
  for (const key of Object.keys(bests).sort()) if (!used.has(key)) selfRow(key);

  const table = $("u-bests"), body = table.querySelector("tbody");
  body.textContent = "";
  for (const r of rows) {
    const tr = document.createElement("tr");
    tr.dataset.kind = r.kind;
    tr.dataset.key = r.key;
    const name = document.createElement("td");
    name.textContent = r.name;
    const inline = tag(r.kind);
    inline.classList.add("u-bests__src-inline");
    name.append(inline);
    const wpm = document.createElement("td"); wpm.textContent = speedValue(r.wpm, UNIT); wpm.dataset.col = "wpm";
    const acc = document.createElement("td"); acc.textContent = r.acc == null ? "" : fmtAcc(r.acc); acc.dataset.col = "acc";
    const src = document.createElement("td"); src.append(tag(r.kind));
    if (r.proof && handle) src.append(" ", watchButton(r.proof, handle));
    tr.append(name, wpm, acc, src);
    body.append(tr);
  }
  table.hidden = !rows.length;
  $("u-bests-empty").hidden = !!rows.length;
}

/* A verified row is a run the server replayed, and its keystrokes are
   kept as the proof. Watch plays them on /r/, built exactly as the
   leaderboards page builds it (lb/boards.js watchUrl); the code loads
   only when somebody presses it. */
function watchButton(proof, handle) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn btn--small u-bests__watch";
  b.textContent = "Watch";
  b.setAttribute("aria-label", "Watch the replay of this run");
  b.addEventListener("click", async () => {
    b.disabled = true;
    b.textContent = "Opening…";
    try {
      const [{ getProof }, { watchUrl }] = await Promise.all([import("../net/lb-api.js"), import("../lb/boards.js")]);
      const data = await getProof(proof.board, handle, proof.period);
      location.assign(await watchUrl(data, location.origin));
    } catch {
      b.disabled = false;
      b.textContent = "Watch";
      let note = b.nextElementSibling;
      if (!note || !note.classList.contains("u-bests__watch-note")) {
        note = document.createElement("span");
        note.className = "u-bests__watch-note";
        note.setAttribute("role", "status");
        b.after(note);
      }
      note.textContent = " The replay could not be opened. Try again in a moment.";
    }
  });
  return b;
}

/* The stats page's own calendar (stats/viz-contribution.js), drawn from
   sessions per day because that is all a profile publishes. Shades are
   by session count: one, two or three, four to six, seven or more. */
function paintActivity(activity) {
  const daily = {};
  let days = 0, sessions = 0;
  for (const [day, n] of Object.entries(activity)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || num(n, 1, 10000) == null) continue;
    daily[day] = { sessions: n };
    days++; sessions += n;
  }
  const level = (d) => {
    const n = d ? d.sessions : 0;
    return n <= 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : n <= 6 ? 3 : 4;
  };
  const tip = (iso, d) => `<strong>${iso}</strong><br>${d ? `${d.sessions} ${d.sessions === 1 ? "test" : "tests"}` : "No activity"}`;
  renderContribution($("u-activity"), daily, { view: "year", anchorIso: localDayIso(new Date()), levelOf: level, tipOf: tip });
  $("u-activity-sum").textContent = days
    ? `${fmt(sessions)} ${sessions === 1 ? "test" : "tests"} on ${fmt(days)} day${days === 1 ? "" : "s"} in the last year. Recorded in the owner’s browser.`
    : "No tests published for the last year.";
}

async function boot() {
  const handle = handleFromPath();
  if (!handle) {
    $("u-missing-text").textContent = "This address has no handle in it. A public profile lives at /u/ followed by the person’s handle.";
    show("u-missing");
    return;
  }
  let data = embedded();
  if (!data && apiConfigured()) {
    try {
      data = await getPublicProfile(handle);
    } catch (e) {
      if (e && e.status === 404) data = { notFound: true };
      else { show("u-error"); return; }
    }
  }
  if (!data || data.notFound || typeof data.handle !== "string" || !HANDLE_RE.test(data.handle)) {
    show("u-missing");
    return;
  }
  paint(data);
  paintShare(data.handle);
  show("u-card");
}

/* Share, for the owner only: the handle signed in on this browser is
   this page's. The page is public, so the button gives nothing away,
   but a stranger has no use for "Share your profile". */
function paintShare(handle) {
  const s = readSession();
  const mine = !!(s && s.user && s.user.handle === handle);
  const row = $("u-share");
  if (mine) setProfileShare($("u-share-btn"), handle, location.origin + "/u/" + encodeURIComponent(handle));
  row.hidden = !mine;
}

boot();
