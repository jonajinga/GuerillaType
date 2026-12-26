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

   For a visitor who is not signed in, nothing on this page acts for
   whoever is looking at it: it does not load the sync engine, the
   publisher or the account's pages, and "Sign in to add friends" is a
   plain link (plans/quiet.md, P3). main.js loads account.js on every
   page of a build with accounts, and for an anonymous visitor that
   module returns before making a request (see the top of it). Somebody
   signed in, on a page that is not their own, gets Add friend (release
   83, social/add-friend.js), which asks once where the two stand, and
   Block behind the three dots.

   The page in order (December 22, 2026): the head and its figures,
   Standing, Honors, Wearing, Keyboard, Activity, Reading, Favorites, each
   thing once and nothing that is empty. The whole table of bests with
   everything else behind the figures, the calendar, every achievement
   and the books are each in a dialog that a row opens (util/opens.js).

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
import { setProfileShare } from "../share/profile-share.js";
import { fillDisc } from "../social/person.js";
import { setCodename } from "../social/rank-tag.js";
import { noteFlags } from "../social/name-flags.js";
import { noteWorn, ownWorn, showWornOn } from "../social/worn.js";
import { standBody } from "../social/body-stand.js";
import { flagCode } from "../og/flags.js";
import { rankByNo } from "../engine/rank.js";
import { verifiedMark } from "../lb/verified.js";
import { mountAddFriend, signedInHandle } from "../social/add-friend.js";
import { wireOpens } from "../util/opens.js";
import { icon } from "../util/icons.js";
import { runFacts } from "../engine/rating.js";
import { countHtml } from "../util/count.js";
import { quartersShown } from "../util/quarters-switch.js";
import { ordinal } from "../social/place-list.js";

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
const BADGE_NAMES = { "early-adopter": "Early adopter", "contributor": "Contributor" };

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
  /* A profile that came inside the page never passed through net/api.js,
     which notes the flag and the gear of every other answer. */
  try { noteFlags(data); noteWorn(data); } catch { /* the page stands without them */ }
  const s = data.summary || {};
  /* The rank before the codename, when the account service knows it
     (rankNo; plans/guerrilla-theme.md). */
  const rank = rankByNo(data.rankNo);
  document.title = `${rank ? `${rank.name} ` : ""}${data.handle} | GuerillaType`;
  setCodename($("u-handle"), data.handle, data.rankNo);
  /* The picture comes with a public profile (release 38, A10); a
     Worker from before release 38 sends none, and the letter shows. */
  /* The rank and its insignia are in the heading, so the picture has no
     patch (release 252: one insignia per person). */
  fillDisc($("u-disc"), data.handle, data.pic, data.rankNo, undefined, { patch: false });
  /* Their whole body stands where the picture stood, where the picture is their character (plans/gorilla-body.md). */
  standBody(document.querySelector("[data-u-body]"), data.handle, data.pic);

  const since = longDate(data.since), updated = longDate(data.updatedAt);
  $("u-since").textContent = since ? `Since ${since}` : "";
  $("u-since").hidden = false;
  $("u-updated").textContent = updated;
  $("u-updated-row").hidden = !updated;

  const badges = (Array.isArray(data.badges) ? data.badges : []).filter((b) => b && BADGE_NAMES[b.id]);
  const ul = $("u-badges");
  ul.textContent = "";
  for (const b of badges) {
    const li = document.createElement("span");
    li.setAttribute("role", "listitem");
    li.className = "u-badge-word";
    li.textContent = BADGE_NAMES[b.id];
    li.dataset.badge = b.id;
    ul.append(li);
  }
  ul.hidden = !badges.length;

  /* The level is on one keyboard layout (engine/skill.js), so the layout is
     said with it; the measured speed is under Standing. A profile with no
     level yet has no line. The server has already checked the layout
     against the site's list; it is checked again here. */
  const card = $("u-card");
  const set = (k, v) => { const el = card.querySelector(`[data-u="${k}"]`); if (el) el.textContent = v; };
  const sk = s.skill && typeof s.skill === "object" ? s.skill : null;
  const level = sk ? num(sk.level, 1, 1000) : null;
  const label = level != null && typeof sk.layout === "string" ? trackLabel(trackId(sk.layout, sk.input, sk.script)) : "";
  set("level", label ? fmt(level) : "");
  set("into", label ? `on ${label}` : "");
  card.querySelector('[data-u="level-line"]').hidden = !label;

  /* Which parts the owner chose (release 23). A summary from before has
     no `show`: it showed best runs and activity, and still does. */
  const sh = s.show && typeof s.show === "object" ? s.show : { records: true, activity: true };
  for (const sec of document.querySelectorAll("[data-u-part]")) sec.hidden = sh[sec.dataset.uPart] !== true;

  /* The three figures: the season's rating, the best speed and the streak.
     The service sends no figure whose switch is off, and one of zero says
     nothing, so neither is drawn. */
  const rating = data.rating && typeof data.rating === "object" ? num(data.rating.points, 1, 1e7) : null;
  const streak = num(s.streakDays, 1, 36500);
  const best = sh.records ? paintBests(s.bests || {}, data.verified || {}, data.handle) : null;
  set("rating", rating == null ? "" : Math.round(rating).toLocaleString("en-US"));
  set("best", best ? speedValue(best.wpm, UNIT) : "");
  card.querySelector('[data-u="best-verified"]').hidden = !(best && best.kind === "verified");
  set("streak", streak == null ? "" : fmt(streak));
  set("streak-unit", streak === 1 ? "day" : "days");
  $("u-fig-rating").hidden = rating == null;
  $("u-fig-best").hidden = !best;
  $("u-fig-streak").hidden = streak == null;
  $("u-figures").hidden = rating == null && !best && streak == null;

  paintStanding(data, s, sh, label);
  const worn = Array.isArray(data.worn) ? data.worn : [], wearing = $("u-wearing");
  wearing.hidden = true;
  /* Each part draws itself and hides itself when it has nothing; a part
     that cannot be drawn stays away and never takes the page with it. */
  const parts = [
    paintHonors(data.honors, data.honorsTotal).catch(() => { $("u-honors-part").hidden = true; }),
    worn.length || data.flagCc ? import("../social/wearing.js").then((m) => m.paintWearing(wearing, { worn, flagCc: data.flagCc })).catch(() => { wearing.hidden = true; }) : null,
    paintBuild(s, sh, data).catch(() => { $("u-build").hidden = true; }),
    sh.favorites ? paintFavorites(s.fav || {}).catch(() => {}) : null,
    sh.achievements && s.rib ? paintRibbons(s.rib).catch(() => {}) : null,
    sh.achievements ? paintAchievements(Array.isArray(s.ach) ? s.ach : [], Array.isArray(s.pinned) ? s.pinned : []).catch(() => {}) : null,
    sh.library ? paintLibrary(Array.isArray(s.library) ? s.library : [], s.fav && s.fav.book).catch(() => { $("u-shelf").hidden = true; }) : null,
    sh.ranks ? paintRanks(data.ranks).catch(() => { $("u-ranks").closest("section").hidden = true; }) : null,
    sh.ranks ? paintPlacesOver(data.placesOver).catch(() => { $("u-ranks-time").closest("section").hidden = true; }) : null,
  ];
  if (sh.activity) paintActivity(s.activity || {});
  if (sh.curve) paintCurve(s.curve);
  /* The tiles and the best runs are drawn already, so Standing does not
     wait for the parts that load. */
  $("u-standing-h").closest("section").hidden = $("u-perf").hidden && !best;
  /* Your room is put away while site.quarters.shown is false (December 20,
     2026): the room is not drawn and its script never loads. */
  if (quartersShown()) parts.push(paintQuarters(s, data, sh).catch(() => { $("u-trophies").hidden = true; $("u-quarters-h").closest("section").hidden = true; }));
  if (Array.isArray(data.wishlist) && data.wishlist.length) parts.push(import("../social/public-wishlist.js").then((m) => m.paintWishlist(data)).catch(() => { $("u-wishlist").hidden = true; }));
  Promise.all(parts).then(() => settle(data, since, Object.values(sh).every((v) => v !== false)));
}

/* Once every part has drawn: the headings with nothing under them go, and
   a page with nothing on it says so, with the day its owner joined, in
   place of a row of zeros. */
function settle(data, since, all) {
  const any = (sel) => [...document.querySelectorAll(sel)].some((x) => !x.hidden);
  $("u-honors-all").hidden = !any("#u-honors-part, .u-honors__ach");
  const more = any("#u-all-standing .dialog__body > section");
  $("u-standing-more").hidden = !more;
  $("u-standing-h").closest("section").hidden = !more && $("u-perf").hidden;
  const empty = $("u-figures").hidden && !any(".u-body > section");
  const p = $("u-empty");
  p.hidden = !empty;
  if (!empty) return;
  p.textContent = `${all ? "Nothing here yet." : "Nothing is shown here."}${since ? ` ${data.handle} joined on ${since}.` : ""}`;
  /* The day is said once. */
  $("u-since").hidden = true;
}

/* Their keyboard (release K7, "The showcase"; plans/keyboards.md): the active
   build the summary carries while Show my keyboard is on, as a still frame
   under its name, with what it is made of. The board is one of its parts; a
   summary stored before that names it apart, and it is put back here. The drawing, and the code that moves it, load
   only when this part comes on screen or Play is pressed (keyboards/
   showcase.js). Play types the owner's fastest verified run on it, from the
   keystrokes the account service keeps as its proof; with no such run, or
   with the best runs turned off, there is no Play. Hear it plays a few keys
   when pressed, and Play is silent unless Sound with Play is on. Nothing
   here plays by itself. */
async function paintBuild(s, sh, data) {
  const sec = $("u-build");
  sec.hidden = true;
  const [{ isBuildName, defaultBuild }, { pieceOf, boardIn, partOf }] = await Promise.all([import("../keyboards/build.js"), import("../keyboards/parts.js")]);
  const apart = sh.keyboard && typeof s.keyboard === "string" ? s.keyboard : "";
  let raw = sh.keyboard && s.build && typeof s.build === "object" && !Array.isArray(s.build) ? s.build : null;
  if (!raw && apart) raw = { name: defaultBuild().name, settings: {}, parts: [] };
  if (!raw || !isBuildName(raw.name)) return;
  if (apart && !partOf(apart) && boardIn(raw) === undefined) raw = { ...raw, parts: [apart, ...(Array.isArray(raw.parts) ? raw.parts : [])] };
  /* a partner's board is known once the account service has told the page */
  if ((raw.parts || []).some((id) => !pieceOf(id))) await (await import("../keyboards/draw.js")).knowPartnerKeyboards();
  $("u-build-name").textContent = raw.name;

  let run = null;
  if (sh.records && data.handle && data.verified && typeof data.verified === "object") {
    for (const [board, v] of Object.entries(data.verified)) {
      const wpm = v && num(v.wpm, 0, 400);
      if (v && v.proof && wpm != null && (!run || wpm > run.wpm)) run = { board, period: typeof v.period === "string" ? v.period : "all", wpm };
    }
  }
  $("u-build-play-row").hidden = !run;
  $("u-build-sound-row").hidden = !run;
  if (run) $("u-build-play-value").textContent = `${speedValue(run.wpm, UNIT)} ${UNIT}`;
  sec.hidden = false;

  let mod = null, pub = null, drawing = null, player = null;
  const status = (t) => { $("u-build-status").textContent = t; };
  const load = async () => (mod ||= await import("../keyboards/showcase.js"));
  const visitor = async () => {
    try {
      const prefs = ((await import("../profiles.js")).getActive() || {}).preferences || {};
      return { volume: typeof prefs.soundVolume === "number" ? prefs.soundVolume : 0.5, still: prefs.keyboardStill === true };
    } catch { return { volume: 0.5, still: false }; }
  };
  /* The drawing, once. A page that cannot draw it hides the part. */
  const draw = () => (drawing ||= (async () => {
    const m = await load();
    pub = m.checked(raw);
    if (!pub) { sec.hidden = true; throw new Error("build"); }
    const fav = s.fav && typeof s.fav.layout === "string" ? s.fav.layout : "qwerty";
    const label = await m.drawBuild(pub, { layout: fav, keepStill: (await visitor()).still, pic: typeof data.pic === "string" ? data.pic : "" });
    const what = m.madeOf(pub);
    $("u-build-what").textContent = what;
    $("u-build-what").hidden = !what;
    $("u-build-fig").setAttribute("aria-label", `${data.handle ? `${data.handle}'s keyboard` : "Keyboard"}, ${label}`);
  })());
  if (typeof IntersectionObserver === "function") {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); draw().catch(() => {}); } }, { rootMargin: "200px" });
    io.observe(sec);
  } else draw().catch(() => {});

  $("u-build-hear").addEventListener("click", async () => {
    try { await draw(); status(""); await mod.sample(pub, (await visitor()).volume); } catch { status("The sound could not be played here."); }
  });

  /* Try it: the workbench opens with this keyboard on it (keyboards/try-on.js). */
  $("u-build-try").addEventListener("click", async () => {
    try { await draw(); if (!(await import("../keyboards/try-on.js")).lend(pub, data.handle)) throw new Error("room"); location.assign("/keyboard/"); } catch { status("This browser could not take it to the workbench."); }
  });

  const btn = $("u-build-play"), name = $("u-build-play-name"), icon$ = $("u-build-play-icon");
  const mark = (on) => {
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    name.textContent = on ? "Stop" : "Play their best run";
    const tpl = $("u-build-icons").content.querySelector(`[data-icon="${on ? "square" : "play"}"]`);
    if (tpl) icon$.innerHTML = tpl.innerHTML;
  };
  btn.addEventListener("click", async () => {
    if (player && player.playing()) { player.stop(); return; }
    if (!run) return;
    btn.disabled = true;
    status("Opening the replay…");
    try {
      const [{ getProof }] = await Promise.all([import("../net/lb-api.js"), draw()]);
      const proof = await getProof(run.board, data.handle, run.period);
      const entries = mod.entriesOfProof(proof && proof.log);
      if (!entries.length) throw new Error("log");
      const v = await visitor();
      const sound = $("u-build-sound").checked ? { s: await mod.readySound(v.volume), heard: mod.heardOf(pub) } : null;
      const typed = $("u-build-typed");
      typed.textContent = "";
      typed.hidden = false;
      mod.setMoving(true, v.still);
      mark(true);
      status("Playing.");
      player = mod.play(entries, {
        sound,
        onText: (t) => { typed.textContent = t; },
        onEnd: (done) => { mod.setMoving(false, v.still); mark(false); status(done ? "Done." : "Stopped."); },
      });
    } catch {
      status("The replay could not be opened. Try again in a moment.");
    } finally {
      btn.disabled = false;
    }
  });
}

/* Your quarters (plans/quarters.md, Q2b; quarters board 1, decisions
   10, 19 and 26): the room at 320 px, its step and since when; then the
   first three trophies of its shelf, with Show my achievements on too,
   your pins first. Nothing here unless the part is on and the tent is up. */
async function paintQuarters(s, data, sh) {
  const sec = $("u-quarters-h").closest("section");
  const q = sh.quarters && s.quarters && typeof s.quarters === "object" ? s.quarters : null;
  $("u-trophies").hidden = true;
  sec.hidden = true;
  if (!q) return;
  const { publicRoom, publicOutside, publicParts } = await import("../quarters/public-room.js");
  /* Drawn at the column's width (the part itself is still hidden here). */
  const w = Math.round(sec.parentElement.getBoundingClientRect().width) || 320;
  /* the Art place's piece, the keyboard on the desk and the pet (public-room.js publicParts) */
  const { art, keyboard, pet } = await publicParts(s, sh);
  const roomOpts = { keyboard, pet, achievements: num(s.achievements, 0, 10000) ?? 0, pic: data.pic || "", handle: data.handle, w: Math.max(320, w), art, activity: sh.activity && s.activity && typeof s.activity === "object" ? s.activity : null, bests: sh.records && s.bests && typeof s.bests === "object" ? s.bests : null };
  /* The quarters on a profile is the flat picture, as on Your quarters (the owner, December 11, 2026). */
  const room = publicRoom(q, roomOpts);
  if (!room) return;
  $("u-quarters-art").innerHTML = room.svg;
  /* Outside first (release 234), with the door to press; Go inside and
     Go outside swap the two, the focus staying on the button. */
  const out = publicOutside(q, { pic: data.pic || "", handle: data.handle });
  const fig = $("u-quarters-art").closest("figure"), toggle = $("u-quarters-toggle");
  if (out) {
    const d = out.door;
    $("u-quarters-out").innerHTML = out.svg + (d ? `<span class="u-qdoor" style="--x:${d.x}%;--y:${d.y}%;--w:${d.w}%;--h:${d.h}%" data-u-quarters-door aria-hidden="true"></span>` : "");
    setQuartersView(fig, "outside");
    toggle.hidden = false;
    if (!fig.dataset.wired) {
      fig.dataset.wired = "1";
      toggle.addEventListener("click", () => setQuartersView(fig, fig.dataset.view === "outside" ? "inside" : "outside"));
      fig.addEventListener("click", (e) => { if (e.target.closest("[data-u-quarters-door]")) setQuartersView(fig, "inside"); });
    }
  } else {
    $("u-quarters-out").innerHTML = "";
    setQuartersView(fig, "inside");
    toggle.hidden = true;
  }
  const since = longDate(q.since);
  $("u-quarters-step").textContent = since ? `${room.name}, since ${since}` : room.name;
  sec.hidden = false;
  await paintTrophies(s, sh);
}

/* The room's trophy shelf: the first three achievements, your pins first,
   with Show my achievements on. */
async function paintTrophies(s, sh) {
  if (!sh.achievements || !Array.isArray(s.ach) || !s.ach.length) return;
  const { ACHIEVEMENTS } = await import("../engine/achievements.js");
  const by = new Map(ACHIEVEMENTS.map((a) => [a.id, a]));
  const pins = (Array.isArray(s.pinned) ? s.pinned : []).filter((id) => by.has(id));
  const first = [...new Set([...pins, ...s.ach.filter((id) => by.has(id))])].slice(0, 3);
  $("u-trophy-list").innerHTML = first.map((id) => `<li class="u-badge u-badge--pinned"><span class="u-badge__mark" aria-hidden="true">${icon("trophy")}</span><span class="u-badge__name">${esc(by.get(id).name)}</span></li>`).join("");
  $("u-trophies").hidden = !first.length;
}

/* The quarters' two views: one shown, the other hidden from sight and
   from a screen reader; a quiet crossfade between them (CSS), at once
   with less motion asked for. */
function setQuartersView(fig, v) {
  fig.dataset.view = v;
  const toggle = $("u-quarters-toggle");
  if (toggle) toggle.textContent = v === "outside" ? "Go inside" : "Go outside";
  $("u-quarters-out").setAttribute("aria-hidden", v === "outside" ? "false" : "true");
  $("u-quarters-art").setAttribute("aria-hidden", v === "inside" ? "false" : "true");
}

/* Standing (the board "Profile", plans/rating-and-competition.md, P2;
   rearranged on December 22, 2026): four tiles, each only when it holds
   something, and behind them All standing.

   The accuracy and the place are the season's, present only while the
   owner has Show my rating on and a rated run this season; the account
   service counts them (release 37, rebuilt in release 578). The measured
   speed is the browser's own record, with the level. The service points
   (release 323; engine/service.js) show with Show my service points on. */
function paintStanding(data, s, sh, label) {
  const r = data.rating && typeof data.rating === "object" ? data.rating : null;
  const pts = r ? num(r.points, 1, 1e7) : null;
  const tile = (id, value, line) => {
    const t = $(id);
    t.hidden = value == null;
    if (value == null) return;
    t.querySelector(".u-perf__value").textContent = value;
    const l = t.querySelector(".u-perf__line");
    l.hidden = !line;
    l.textContent = line || "";
  };
  const wpm = s.skill && typeof s.skill === "object" ? num(s.skill.wpm, 0.01, 400) : null;
  tile("u-perf-speed", wpm == null ? null : `${speedValue(wpm, UNIT)} ${UNIT}`, label ? `On ${label}` : "");
  const acc = pts == null ? null : num(r.acc, 0, 100), runs = pts == null ? null : num(r.runs, 0, 1e6);
  tile("u-perf-acc", acc == null ? null : fmtAcc(acc), runs == null ? "" : `Over the ${runs.toLocaleString("en-US")} ${runs === 1 ? "run" : "runs"} counted`);
  const text = pts != null && typeof r.placeText === "string" ? r.placeText.trim().slice(0, 40) : "";
  const place = pts == null ? null : num(r.place, 1, 1e7), of = pts == null ? null : num(r.of, 1, 1e7);
  tile("u-perf-place", text ? text.charAt(0).toUpperCase() + text.slice(1) : null, /%/.test(text) && place != null && of != null ? `${ordinal(place)} of ${of.toLocaleString("en-US")} this season` : "This season");
  const f = pts != null && r.flag && typeof r.flag === "object" ? r.flag : null;
  const fp = f ? num(f.place, 1, 1e7) : null, fo = f ? num(f.of, 1, 1e7) : null;
  $("u-perf-flag").hidden = !text || fp == null || fo == null;
  $("u-perf-flag").textContent = fp == null || fo == null ? "" : `${ordinal(fp)} of ${fo.toLocaleString("en-US")} flying this flag`;
  const v = sh.service && data.service && typeof data.service === "object" ? data.service : null;
  const week = v ? num(v.week, 0, 1e9) : null, all = v ? num(v.all, 0, 1e10) : null;
  tile("u-perf-service", week == null || !all ? null : week.toLocaleString("en-US"), all ? `${all.toLocaleString("en-US")} points in all` : "");
  $("u-perf").hidden = ![...document.querySelectorAll(".u-perf__tile")].some((t) => !t.hidden);

  /* What makes the rating: its best run, then one row for each kind, in
     the order given. */
  const kinds = pts != null && Array.isArray(r.kinds) ? r.kinds.filter((k) => k && typeof k.name === "string" && k.name && num(k.points, 0, 1e7) != null).slice(0, 12) : [];
  const dl = $("u-kinds");
  dl.textContent = "";
  for (const k of kinds) {
    const row = document.createElement("div");
    row.className = "glist__row";
    const dt = document.createElement("dt");
    dt.className = "glist__label";
    dt.append(k.name.slice(0, 60));
    const n = num(k.runs, 0, 1e6);
    if (n != null) {
      const sub = document.createElement("span");
      sub.className = "glist__sub";
      sub.textContent = `${n.toLocaleString("en-US")} ${n === 1 ? "run" : "runs"} counted`;
      /* A space before the line, so a screen reader says "Quotes, 25 runs
         counted" and not "Quotes25". */
      dt.append(" ", sub);
    }
    const dd = document.createElement("dd");
    dd.className = "glist__value";
    dd.textContent = Math.round(k.points).toLocaleString("en-US");
    row.append(dt, " ", dd);
    dl.append(row);
  }
  const run = pts != null && r.best && typeof r.best === "object" ? r.best : null, bp = run ? num(run.points, 0, 1e7) : null;
  $("u-best-run").hidden = true;
  if (bp != null && typeof run.board === "string") paintBestRun($("u-best-run"), run, bp, data.handle);
  $("u-kinds-part").hidden = pts == null;

  /* The rank ranked runs earned, beside the one by practice. */
  const rank = rankByNo(data.provenNo), practice = rankByNo(data.rankNo);
  $("u-rank-part").hidden = !rank;
  if (rank) $("u-rank-name").replaceChildren(`${rank.name} `, verifiedMark());
  $("u-standing-note").textContent = !rank ? "" : practice && practice.n !== rank.n ? `Rank by practice: ${practice.name}. Verified in ranked runs: ${rank.name}.` : "A rank is earned once and kept for good.";
}

/* "Best run: 82.1 points, long quote, December 14", over what makes the rating.
   With the run's proof the words after "Best run: " are a button that
   opens its replay as Watch does (openReplay). The board's name comes
   from lb/boards.js, loaded when the page has the run to name. */
function paintBestRun(line, best, points, handle) {
  line.hidden = true;
  import("../lb/boards.js").then(({ boardName }) => {
    const day = /^\d{4}-\d{2}-\d{2}$/.test(String(best.day)) ? new Date(`${best.day}T12:00:00Z`) : null;
    const sameYear = day && day.getUTCFullYear() === new Date().getFullYear();
    const when = day && !Number.isNaN(day.getTime()) ? day.toLocaleDateString("en-US", { month: "long", day: "numeric", ...(sameYear ? {} : { year: "numeric" }), timeZone: "UTC" }) : "";
    const words = `${(Math.round(points * 10) / 10).toLocaleString("en-US")} points, ${boardName(best.board)}${when ? `, ${when}` : ""}`;
    const p = best.proof && typeof best.proof === "object" && typeof best.proof.board === "string" && typeof best.proof.period === "string" ? best.proof : null;
    line.textContent = "Best run: ";
    if (p) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "u-perf__link";
      b.textContent = words;
      b.setAttribute("aria-label", `Watch the replay of the best run: ${words}`);
      b.addEventListener("click", async () => {
        b.disabled = true;
        try { await openReplay(p, handle); } catch {
          b.disabled = false;
          let note = line.querySelector(".u-perf__note");
          if (!note) {
            note = document.createElement("span");
            note.className = "u-perf__note";
            note.setAttribute("role", "status");
            line.append(note);
          }
          note.textContent = "The replay could not be opened. Try again in a moment.";
        }
      });
      line.append(b);
    } else line.append(words);
    line.hidden = false;
  }).catch(() => {});
}

/* Season honors (release 270): present only while the owner has Show
   my season honors on, which the account service reads itself. The
   newest HONORS_SHOWN, and the rest a press away, in place; the note says
   how many there are in all when the service sent fewer. */
const HONORS_SHOWN = 3;
async function paintHonors(list, total) {
  const sec = $("u-honors-part");
  sec.hidden = true;
  if (!Array.isArray(list) || !list.length) return;
  const { honorsList, honorRows } = await import("../lb/honors.js");
  const all = honorsList(list);
  if (!all.length) return;
  const ul = $("u-honors");
  ul.innerHTML = honorRows(all, icon("award"), esc);
  /* One more than HONORS_SHOWN shows as itself, in the row's place. */
  if (all.length > HONORS_SHOWN + 1) {
    const rest = [...ul.children].slice(HONORS_SHOWN);
    for (const li of rest) li.hidden = true;
    const li = document.createElement("li");
    li.innerHTML = `<button type="button" class="glist__row" data-honors-all><span class="glist__label">All ${all.length.toLocaleString("en-US")} season honors</span><span class="glist__chevron" aria-hidden="true">${icon("chevron-down")}</span></button>`;
    ul.append(li);
    li.firstChild.addEventListener("click", () => {
      for (const x of rest) x.hidden = false;
      li.remove();
      rest[0].tabIndex = -1;
      rest[0].focus();
    });
  }
  const n = Number.isInteger(total) ? total : 0;
  $("u-honors-note").textContent = n > all.length
    ? `The newest ${all.length} of ${n.toLocaleString("en-US")}, each a top three place on a ranked board when a season closed.`
    : "Top three on a ranked board when a season closed, recorded by the account service.";
  sec.hidden = false;
}

/* The speed-duration curve (release 36): each of the six lengths with a
   best, shortest first. The account service keeps only those lengths. */
const CURVE_MINUTES = [1, 5, 10, 20, 30, 60];
function paintCurve(curve) {
  const c = curve && typeof curve === "object" ? curve : {};
  const rows = CURVE_MINUTES.map((m) => [m, num(c[String(m)], 0.1, 400)]).filter(([, v]) => v != null);
  $("u-curve").innerHTML = rows.map(([m, v]) => `<div class="glist__row"><dt class="glist__label">${m === 60 ? "1 hour" : `${m} ${m === 1 ? "minute" : "minutes"}`}</dt><dd class="glist__value">${esc(speedValue(v, UNIT))} ${esc(UNIT)}</dd></div>`).join("");
  $("u-curve").closest("section").hidden = !rows.length;
}

/* Places on the boards (release 36), counted by the account service:
   the best five, so the profile stays short (P1 to P4). One from before
   release 36 sends none, and the part stays hidden. */
const MAX_PLACES_SHOWN = 5;
/* The ribbons worn (plans/ranks-and-honors.md; engine/ribbons.js), in
   rows of three under the rank, at wear size as on You (the board
   "Ribbons on You", December 9, 2026): the person's order, or rarest first by
   the account service's count, asked here when that is the order. */
async function paintRibbons(rib) {
  const [{ cleanPublicRibbons, ribbonOf, WEAR_MAX }, { rackHtml }] = await Promise.all([import("../engine/ribbons.js"), import("../honors/ribbon-art.js")]);
  const r = cleanPublicRibbons(rib);
  if (!r || !r.w.length) return;
  const medals = new Set(r.m || []);
  let list = r.w.map(([id, n]) => ({ ...ribbonOf(id), devices: n, medal: medals.has(id) }));
  if (r.o === "rarest") {
    const rare = await import("../net/api.js").then((m) => m.getRibbonRarity()).catch(() => null);
    import("../honors/rack-cache.js").then((m) => m.writeRarity(rare)).catch(() => {});
    const held = (rare && rare.held) || {};
    const n = (id) => (Number.isFinite(Number(held[id])) ? Number(held[id]) : Infinity);
    list = list.map((x, i) => ({ x, i })).sort((a, b) => n(a.x.id) - n(b.x.id) || a.i - b.i).map(({ x }) => x);
  }
  const box = $("u-ribbons");
  /* Dress (the board, section 3a): the miniatures of the medals among
     the ribbons worn, in their order, in place of the ribbons. */
  const worn = list.slice(0, WEAR_MAX);
  const minis = r.d ? worn.filter((x) => x.medal) : [];
  box.innerHTML = minis.length ? (await import("../honors/medal-art.js")).dressHtml(minis) : rackHtml(worn, { wear: true });
  box.hidden = false;
}

async function paintRanks(ranks) {
  const list = Array.isArray(ranks) ? ranks.filter((r) => r && typeof r.board === "string" && num(r.rank, 1, 1e9) != null) : [];
  const sec = $("u-ranks").closest("section");
  if (!list.length) { sec.hidden = true; return; }
  const { boardName, ordinal, isBoard, BOARD_ORDER } = await import("../lb/boards.js");
  const at = (b) => { const i = BOARD_ORDER.indexOf(b); return i < 0 ? 1e9 : i; };
  const rows = list.filter((r) => isBoard(r.board))
    .sort((a, b) => a.rank - b.rank || at(a.board) - at(b.board) || (a.board < b.board ? -1 : 1))
    .slice(0, MAX_PLACES_SHOWN);
  $("u-ranks").innerHTML = rows.map((r) => {
    const total = num(r.total, 1, 1e9);
    return `<div class="glist__row"><dt class="glist__label">${esc(boardName(r.board))}</dt><dd class="glist__value">${total ? countHtml(`${ordinal(r.rank)}/${total.toLocaleString("en-US")}`, `${ordinal(r.rank)} of ${total.toLocaleString("en-US")}`) : esc(ordinal(r.rank))}</dd></div>`;
  }).join("");
  sec.hidden = !rows.length;
}

/* How the best place moved (release 36, the later part): the account
   service's best place for each of the last weeks, or months once its
   record is older, newest first, each with its board. A service from
   before sends none, and the part stays hidden. */
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_PERIODS_SHOWN = 6;
async function paintPlacesOver(over) {
  const sec = $("u-ranks-time").closest("section");
  const by = over && (over.by === "week" || over.by === "month") ? over.by : null;
  const list = by && Array.isArray(over.rows)
    ? over.rows.filter((r) => r && DAY_RE.test(String(r.from)) && typeof r.board === "string" && num(r.rank, 1, 1e9) != null).slice(0, MAX_PERIODS_SHOWN)
    : [];
  if (!list.length) { sec.hidden = true; return; }
  const { boardName, isBoard, ordinal, longDate } = await import("../lb/boards.js");
  const rows = list.filter((r) => isBoard(r.board));
  if (!rows.length) { sec.hidden = true; return; }
  const when = (from) => by === "week" ? `Week of ${longDate(from)}`
    : new Date(`${from}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  /* The place, then its board, by the name the places list uses
     (owner, 15 November 2026). */
  $("u-ranks-time").innerHTML = rows.map((r) => {
    const total = num(r.total, 1, 1e9);
    return `<div class="glist__row"><dt class="glist__label">${esc(when(r.from))}</dt><dd class="glist__value">${total ? countHtml(`${ordinal(r.rank)}/${total.toLocaleString("en-US")}`, `${ordinal(r.rank)} of ${total.toLocaleString("en-US")}`) : esc(ordinal(r.rank))}, ${esc(boardName(r.board))}</dd></div>`;
  }).join("");
  sec.hidden = false;
}

const esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/* The library's own list: [slug, title, author, year, genre, chars,
   paragraphs, sheet, column, row], and its cover sheets. Fetched once. */
let libList = null;
function library() {
  if (!libList) libList = fetch("/data/library-list.json").then((r) => (r.ok ? r.json() : null)).then((j) => ({ books: new Map(((j && j.books) || []).map((b) => [b[0], b])), sheets: (j && j.sheets) || [] })).catch(() => ({ books: new Map(), sheets: [] }));
  return libList;
}
const coverHtml = (b, sheets) => {
  const s = b && b[7] >= 0 ? sheets[b[7]] : null;
  return s ? `<span class="lib-item__cover" aria-hidden="true" style="background-image:url(${esc(s[0])});background-size:${s[1] * 32}px ${s[2] * 48}px;background-position:${-b[8] * 32}px ${-b[9] * 48}px"></span>` : `<span class="lib-item__cover lib-item__cover--none" aria-hidden="true"></span>`;
};

/* The library: each book typed in, with its cover and how far, only
   books on the library's own list, in Books typed in; and on the page the
   one typed in most lately and not to its end. */
async function paintLibrary(list, favBook) {
  const { books, sheets } = await library();
  const rows = list.filter((x) => x && books.has(x.s));
  $("u-shelf").hidden = !rows.length;
  const now = rows.find((x) => !x.r && x.n < (Number(books.get(x.s)[6]) || Infinity)), a = $("u-shelf-now");
  a.hidden = !now;
  if (now) {
    a.href = `/library/${encodeURIComponent(now.s)}/`;
    a.querySelector(".glist__value").innerHTML = `<i>${esc(books.get(now.s)[1])}</i>`;
  }
  let finished = 0;
  $("u-lib").innerHTML = rows.map((x) => {
    const b = books.get(x.s);
    const paras = Number(b[6]) || 0;
    const done = paras && x.n >= paras;
    if (done) finished++;
    const how = done ? "Typed to its end" : paras ? `${Math.max(1, Math.floor((x.n / paras) * 100))}% typed` : `${x.n} paragraphs typed`;
    return `<li class="lib-item">${coverHtml(b, sheets)}<div class="lib-item__main"><a class="lib-item__title" href="/library/${encodeURIComponent(x.s)}/">${esc(b[1])}</a><p class="lib-item__line">${esc(b[2])} · ${how}${x.r ? " · read to its end" : ""}${x.s === favBook ? " · a favorite" : ""}</p></div></li>`;
  }).join("");
  document.querySelector('[data-u="lib-count"]').textContent = String(rows.length);
  $("u-lib-sum").textContent = rows.length ? `${rows.length} ${rows.length === 1 ? "book" : "books"} typed in, ${finished} to ${finished === 1 ? "its" : "their"} end.` : "No book typed in yet.";
}

/* Achievements: up to three pinned on the page, and every one, by
   group, in All achievements. */
async function paintAchievements(ids, pinned) {
  const { ACHIEVEMENTS } = await import("../engine/achievements.js");
  const { icon } = await import("../util/icons.js");
  const by = new Map(ACHIEVEMENTS.map((a) => [a.id, a]));
  const known = ids.filter((id) => by.has(id));
  /* Each achievement's own badge, from its family and its grade (honors/badge-art.js), in the mark's place and at the mark's size; the trophy stands in for one with no family. */
  const [{ badgeSvg }, { badgeOf }] = await Promise.all([import("../honors/badge-art.js"), import("../engine/achievement-families.js")]);
  const mark = (a, px) => { const b = badgeOf(a), svg = b ? badgeSvg(b.family, b.grade, { size: px }) : ""; return svg ? `<span class="u-badge__mark u-badge__mark--badge" aria-hidden="true">${svg}</span>` : `<span class="u-badge__mark" aria-hidden="true">${icon("trophy")}</span>`; };
  const badge = (a, big) => `<li class="u-badge${big ? " u-badge--pinned" : ""}">${mark(a, 36)}<span class="u-badge__name">${esc(a.name)}</span><span class="u-badge__desc">${esc(a.desc)}</span></li>`;
  const pins = pinned.filter((id) => by.has(id)).slice(0, 3);
  /* The pinned, in the row of three: a mark and a name. What each is
     for is in All achievements, with the rest. */
  $("u-pinned").innerHTML = pins.map((id) => `<li class="u-badge u-badge--pinned">${mark(by.get(id), 44)}<span class="u-badge__name">${esc(by.get(id).name)}</span></li>`).join("");
  $("u-pinned").hidden = !pins.length;
  document.querySelector(".u-honors__ach").hidden = !known.length;
  document.querySelector('[data-u="ach-count"]').textContent = known.length === 1 ? "1 achievement" : `All ${known.length.toLocaleString("en-US")} achievements`;
  const groups = new Map();
  for (const id of known) { const a = by.get(id); const g = a.group || "Other"; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(a); }
  $("u-ach").innerHTML = known.length
    ? [...groups.entries()].map(([g, list]) => `<h3 class="u-ach__group">${esc(g)}</h3><ul class="u-badges">${list.map((a) => badge(a, false)).join("")}</ul>`).join("")
    : `<p class="muted">No achievements yet.</p>`;
}

/* Favorites: names from the site's own lists; an id it does not know is
   left out. */
async function paintFavorites(f) {
  const rows = [];
  if (f.layout) {
    const { REGISTRY } = await import("../engine/layout-registry.js");
    const l = REGISTRY.find((x) => x.id === f.layout);
    if (l) rows.push(["Keyboard layout", l.name]);
  }
  if (f.lang) {
    let names = {};
    try { names = JSON.parse($("u-lang-names").textContent); } catch {}
    if (names[f.lang]) rows.push(["Language", names[f.lang]]);
  }
  if (f.book) {
    const { books } = await library();
    const b = books.get(f.book);
    if (b) rows.push(["Book", `<a class="glist__hit" href="/library/${encodeURIComponent(f.book)}/"><i>${esc(b[1])}</i>, by ${esc(b[2])}</a>`, true]);
  }
  if (Array.isArray(f.mods) && f.mods.length) {
    const { MODIFIERS } = await import("../engine/modifiers.js");
    const names = f.mods.map((id) => (MODIFIERS.find((m) => m.id === id) || {}).name).filter(Boolean);
    if (names.length) rows.push([names.length === 1 ? "Test modifier" : "Test modifiers", names.join(", ")]);
  }
  $("u-fav").innerHTML = rows.length ? rows.map(([k, v, html]) => `<div class="glist__row"><dt class="glist__label">${esc(k)}</dt><dd class="glist__value">${html ? v : esc(v)}</dd></div>`).join("") : "";
  $("u-fav").closest("section").hidden = !rows.length;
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
      facts: runFacts(v.difficulty, v.chars),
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
    if (r.facts) {
      const facts = document.createElement("span");
      facts.className = "u-bests__facts";
      facts.textContent = r.facts;
      name.append(facts);
    }
    const wpm = document.createElement("td"); wpm.textContent = speedValue(r.wpm, UNIT); wpm.dataset.col = "wpm";
    const acc = document.createElement("td"); acc.textContent = r.acc == null ? "" : fmtAcc(r.acc); acc.dataset.col = "acc";
    const src = document.createElement("td"); src.append(tag(r.kind));
    if (r.proof && handle) src.append(" ", watchButton(r.proof, handle));
    tr.append(name, wpm, acc, src);
    body.append(tr);
  }
  table.closest("section").hidden = !rows.length;

  /* The head's figure: the fastest verified run, with its check mark, or
     with none the fastest the browser recorded, with no mark. */
  const top = (kind) => rows.filter((x) => x.kind === kind && x.wpm > 0).reduce((m, x) => (m && m.wpm >= x.wpm ? m : x), null);
  return top("verified") || top("self");
}

/* A verified row is a run the server replayed, and its keystrokes are
   kept as the proof. Watch plays them on /r/, built exactly as the
   leaderboards page builds it (lb/boards.js watchUrl); the code loads
   only when somebody presses it. */
async function openReplay(proof, handle) {
  const [{ getProof }, { watchUrl }] = await Promise.all([import("../net/lb-api.js"), import("../lb/boards.js")]);
  const data = await getProof(proof.board, handle, proof.period);
  /* The run's page says whose it is, so it can offer Follow: the
     handle rides in the link (pages/share-boot.js reads `by`). */
  const url = await watchUrl(data, location.origin);
  /* And where the account service keeps it, after the "#", so the page
     can ask whether this is that run before it says so (release 612c;
     share/run-facts.js). */
  const at = url.indexOf("#");
  const by = "&by=" + encodeURIComponent(handle);
  const kept = `b=${encodeURIComponent(proof.board)}&bp=${encodeURIComponent(proof.period)}`;
  location.assign(at < 0 ? `${url}${by}#${kept}` : `${url.slice(0, at)}${by}${url.slice(at)}&${kept}`);
}
function watchButton(proof, handle) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn btn--small u-bests__watch";
  b.innerHTML = icon("play");
  const word = document.createElement("span");
  word.textContent = "Watch";
  b.append(word);
  b.setAttribute("aria-label", "Watch the replay of this run");
  b.addEventListener("click", async () => {
    b.disabled = true;
    word.textContent = "Opening…";
    try {
      await openReplay(proof, handle);
    } catch {
      b.disabled = false;
      word.textContent = "Watch";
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
  const sum = days
    ? `${fmt(days)} ${days === 1 ? "day" : "days"}, ${fmt(sessions)} ${sessions === 1 ? "run" : "runs"}`
    : "No runs in the last year";
  $("u-activity-h").closest("section").hidden = !days;
  $("u-activity-sum").textContent = sum;
  paintWeeks(daily, sum);
}

/* The year as 52 weekly bars (P2): one bar a week, oldest first, the
   last one the week that holds today; a bar's height is that week's
   runs against the busiest week's. Drawn as plain boxes at the size
   they are shown, so nothing is scaled, with four month names under
   them. It is one picture to a screen reader, and its name is the sum;
   the days themselves are in Day by day. */
const WEEKS = 52;
function paintWeeks(daily, sum) {
  const host = $("u-weeks");
  host.textContent = "";
  const today = new Date();
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const totals = [], firsts = [];
  for (let w = WEEKS - 1; w >= 0; w--) {
    let n = 0;
    for (let d = 6; d >= 0; d--) {
      const day = new Date(end.getFullYear(), end.getMonth(), end.getDate() - (w * 7 + d));
      if (d === 6) firsts.push(day);
      const rec = daily[localDayIso(day)];
      if (rec) n += rec.sessions;
    }
    totals.push(n);
  }
  const max = Math.max(1, ...totals);
  const bars = document.createElement("div");
  bars.className = "u-weeks__bars";
  for (const n of totals) {
    const b = document.createElement("span");
    b.className = "u-weeks__bar";
    if (n) b.style.height = `${Math.max(6, Math.round((n / max) * 100))}%`;
    else b.dataset.empty = "";
    bars.append(b);
  }
  const names = document.createElement("div");
  names.className = "u-weeks__months";
  names.setAttribute("aria-hidden", "true");
  for (const i of [0, 13, 26, 39]) {
    const m = document.createElement("span");
    m.textContent = firsts[i].toLocaleDateString(undefined, { month: "short" });
    names.append(m);
  }
  const now = document.createElement("span");
  now.textContent = "Now";
  names.append(now);
  host.append(bars, names);
  host.setAttribute("aria-label", `Runs in each of the last 52 weeks. ${sum}.`);
}

async function boot() {
  const handle = handleFromPath();
  if (!handle) {
    $("u-missing-text").textContent = "This address has no codename in it. A public profile lives at /u/ followed by the person’s codename.";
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
  paintPeople(data);
  show("u-card");
}

/* Your duels with this person (release 417, D6): one row, "3 to 1", only
   when you are signed in and have a record with them (GET /duels/record/
   :handle answers). It is made here and never sits in the page, so nobody
   else's copy of it holds anything about it. A press opens the last ten. */
async function paintDuelRecord(handle) {
  try {
    const sheet = await import("../social/duel-record-sheet.js");
    const r = await sheet.recordWith(handle);
    if (!r || document.getElementById("u-duels")) return;
    const anchor = $("u-figures");
    if (!anchor) return;
    const box = document.createElement("div");
    box.className = "glist u-figs";
    box.id = "u-duels";
    const row = document.createElement("button");
    row.type = "button";
    row.className = "glist__row";
    row.setAttribute("aria-haspopup", "dialog");
    row.innerHTML = '<span class="glist__label"></span><span class="glist__value"></span>';
    row.firstChild.textContent = `Your duels with ${handle}`;
    row.lastChild.textContent = sheet.scoreText(r.mine, r.theirs);
    row.addEventListener("click", () => sheet.openRecordSheet(r, { opener: row }));
    const rows = document.createElement("div");
    rows.className = "glist__rows";
    rows.append(row);
    box.append(rows);
    anchor.after(box);
  } catch { /* no record to show */ }
}

/* Duel, beside Friends (release 420, D8): for a friend only. One press
   makes a plain duel, 25 fresh words, as choosing this friend in the
   results card's Duel sheet does, and goes to its text. Handicap and
   Best of three stay on Friends. An answer that says no is written in the
   page's status line. */
function wireDuel(btn, handle, note) {
  btn.addEventListener("click", async () => {
    if (btn.dataset.busy) return;
    btn.dataset.busy = "1";
    const m = await import("../net/inbox-api.js");
    try {
      const d = await m.startDuel(handle);
      location.assign(`/practice/?duel=${encodeURIComponent(d.id)}`);
      return;
    } catch (e) {
      note.textContent = e && e.code === "open" ? `You already have a duel open with ${handle}.`
        : e && e.code === "off" ? `${handle} has duels turned off.`
        : m.inboxErrorText(e);
      note.hidden = false;
    }
    delete btn.dataset.busy;
  });
}

/* An open duel of theirs you may take (release 420, D8): one row, "Open
   duel", with the speed to beat and its length, and the whole row a link
   to it. The service answers with what the list on Duels already shows
   (GET /duels/open/by/:handle), so it is made here, after the page, and
   only for someone signed in. Release 477 (D10) adds their standing
   duels from the same answer, each a row, "Beat 112 wpm on 25 words", with
   how many beat it, "Beaten 2/14", and its link. */
async function paintOpenDuel(handle) {
  try {
    const [m, units, shared] = await Promise.all([import("../net/inbox-api.js"), import("../util/speed-unit.js"), import("../social/open-duels.js")]);
    const r = await m.listOpenDuelsBy(handle);
    const d = r && Array.isArray(r.duels) ? r.duels[0] : null;
    const standing = r && Array.isArray(r.standing) ? r.standing.filter((x) => x && typeof x.code === "string") : [];
    if ((!d || typeof d.code !== "string") && !standing.length) return;
    if (document.getElementById("u-open-duel")) return;
    const anchor = $("u-duels") || $("u-figures");
    if (!anchor) return;
    const box = document.createElement("div");
    box.className = "glist u-figs";
    box.id = "u-open-duel";
    const rows = document.createElement("div");
    rows.className = "glist__rows";
    const speed = (w) => units.speedText(Number(w) || 0, units.speedUnit());
    if (d && typeof d.code === "string") {
      const row = document.createElement("a");
      row.className = "glist__row";
      row.href = `/d/${encodeURIComponent(d.code)}`;
      row.innerHTML = '<span class="glist__label">Open duel</span><span class="glist__value"></span>';
      row.lastChild.textContent = `${speed(d.wpm)} \u00b7 ${d.quote ? "a quote" : `${Number(d.words) || 25} words`}`;
      rows.append(row);
    }
    for (const x of standing) {
      const row = document.createElement("a");
      row.className = "glist__row u-standing";
      row.href = `/d/${encodeURIComponent(x.code)}`;
      row.innerHTML = '<span class="glist__label"></span><span class="glist__value"></span>';
      row.firstChild.textContent = shared.standingTitle(x, speed(x.wpm));
      row.lastChild.textContent = shared.beatenText(x);
      rows.append(row);
    }
    box.append(rows);
    anchor.after(box);
  } catch { /* nothing to show */ }
}

/* Your own page: the bar over it. It says whose page it is and whether
   others see the picture you see: what you wear shows to them only while
   Show what I wear is on, and only what your account holds. */
function paintOwner(data) {
  const mine = ownWorn().filter((id) => !flagCode(id)), theirs = Array.isArray(data.worn) ? data.worn : [];
  $("u-owner-words").textContent = !mine.length || mine.every((id) => theirs.includes(id)) ? "This is your page, as others see it."
    : showWornOn() ? "This is your page. Others see only the gear your account holds."
    : "This is your page. Others see your picture without what you wear.";
  $("u-owner").hidden = false;
}

/* Share, Add friend, and Block.

   Share is for anybody: the page is public, and what is shared is its
   address. The owner's words are their own ("My typing profile");
   anybody else's name the handle.

   Add friend (release 83): signed out it is the link in the page, "Sign
   in to add friends" (P3), and nothing here runs. On your own page there
   is none, and a bar over it leads to the ways to change it. Signed in on somebody else's it is a button (social/
   add-friend.js) that says where the two of you stand, with Block and
   Report behind the three dots. */
function paintPeople(data) {
  const { handle, pic } = data;
  const url = location.origin + "/u/" + encodeURIComponent(handle);
  const share = $("u-share-btn");
  const me = signedInHandle();
  if (me === handle) {
    setProfileShare(share, handle, url);
    share.setAttribute("aria-label", "Share your profile");
  } else {
    share.dataset.shareUrl = url;
    share.dataset.shareTitle = `${handle} on GuerillaType`;
    share.dataset.shareText = `${handle} on GuerillaType.`;
  }
  if (me === handle) paintOwner(data);
  if (!me || me === handle) return;
  paintDuelRecord(handle);
  paintOpenDuel(handle);
  const note = $("u-follow-note");
  const duel = $("u-duel");
  wireDuel(duel, handle, note);
  const follow = $("u-follow");
  /* Duel shows while the button beside it says Friends. */
  const showDuel = () => {
    duel.hidden = follow.dataset.friendState !== "friends" || follow.hidden;
    /* A friend sees Give beside each thing on the wishlist. */
    document.dispatchEvent(new CustomEvent("gt:friend-here", { detail: { friends: !duel.hidden, handle } }));
  };
  new MutationObserver(showDuel).observe(follow, { attributes: true, attributeFilter: ["data-friend-state", "hidden"] });
  /* "hidden" is somebody either of you has blocked. One you blocked says
     so, on every visit; one who blocked you is told apart from nobody. */
  const standing = mountAddFriend(follow, handle, note);
  standing.then(async (state) => {
    if (state !== "hidden") return;
    try {
      const { getBlocks } = await import("../net/social-api.js");
      const r = await getBlocks();
      if (r && Array.isArray(r.blocked) && r.blocked.includes(handle)) paintBlocked(handle, note);
    } catch { /* the page stands without it */ }
  });
  /* Race (release 541): a live race on a fresh 25-word text, and an ask to
     this person; the service says when they take races from friends only. */
  const race = $("u-race");
  if (race) {
    Promise.all([import("../social/duel-sheet.js").then((m) => m.liveIsOn()), standing]).then(([on, state]) => {
      if (!on || state === "hidden") return;
      race.hidden = false;
      race.addEventListener("click", async () => {
        const { raceWith } = await import("../social/online-now.js");
        raceWith(handle, (t) => { note.textContent = t || ""; note.hidden = !t; }, race);
      });
    }).catch(() => {});
  }
  const more = $("u-more");
  more.querySelector("[data-person-handle]").textContent = handle;
  fillDisc(more.querySelector("[data-person-disc]"), handle, pic);
  $("u-more-btn").hidden = false;
  /* Report: the window races and duels have, with its three fixed reasons.
     A dialog never opens over another, so More closes first. */
  $("u-report-open").addEventListener("click", async () => {
    more.close();
    const { openReportRun } = await import("../social/report-run.js");
    openReportRun({ kind: "page", handle, opener: $("u-more-btn"), say: (t) => { note.textContent = t; note.hidden = !t; } });
  });
  $("u-block").addEventListener("click", async () => {
    /* A dialog never opens over another: this one closes first. */
    more.close();
    const { confirmModal } = await import("../util/modal.js");
    const ok = await confirmModal({
      title: `Block ${handle}?`,
      message: "Their leaderboard entries are hidden from you, any follow between you ends, both ways, and neither of you can follow the other while the block stands. They are not told.",
      confirmLabel: "Block",
      danger: true,
    });
    if (!ok) return;
    try {
      const api = await import("../net/social-api.js");
      await api.blockHandle(handle);
      $("u-follow").hidden = true;
      duel.hidden = true;
      if ($("u-race")) $("u-race").hidden = true;
      paintBlocked(handle, note);
      $("u-unblock").focus();
      return;
    } catch (e) {
      note.textContent = e && e.offline ? "The service could not be reached. Check your connection and try again." : "That could not be changed. Please try again.";
    }
    note.hidden = false;
  });
}

/* You blocked this person: the page says so, with the way back, and
   offers nothing you two could do together. */
function paintBlocked(handle, note) {
  for (const id of ["u-follow", "u-duel", "u-race", "u-block"]) $(id).hidden = true;
  $("u-blocked-words").textContent = `You blocked ${handle}. Their entries are hidden from you on the leaderboards, and neither of you can add the other.`;
  $("u-blocked").hidden = false;
  note.hidden = true;
  $("u-unblock").onclick = async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    try {
      await (await import("../net/social-api.js")).unblockHandle(handle);
      location.reload();
    } catch (err) {
      b.disabled = false;
      note.textContent = err && err.offline ? "The service could not be reached. Check your connection and try again." : "That could not be changed. Please try again.";
      note.hidden = false;
    }
  };
}

wireOpens();

boot();
