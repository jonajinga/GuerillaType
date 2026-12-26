/* Play together (/games/together/): Boss raid and Tug of War (plans/
   games.md, section 7). ?game=tug opens the second.

   The page holds what the game shell holds for a game played alone, as
   far as a shared round allows: there is no pause, since the others play
   on, and a round is never restarted. Each game is one entry (together/
   raid.js, tug.js): its choices, its row of numbers, start(), which gives
   a room and a round, and what its end card says.

   A room is anything with seed, order, start, n, now(), begin(fn), send(m)
   and leave(). Beside seats the game plays it is in this browser
   (together/local-room.js), and nothing is sent. With other people it is
   the account service's (together/net-room.js), reached by ?room=CODE;
   the start screen is then the room's lobby. */
import { speaksNot, notText } from "../social/speaks.js";
import raid from "../together/raid.js";
import fire from "../together/fire.js";
import tug from "../together/tug.js";
import { localRoom } from "../together/local-room.js";
import { netRoom } from "../together/net-room.js";
import { GAMES as ROOMS, NO_MORE, SAYS } from "../together/messages.js";
import { gamePlayer, GAME_VOLUME } from "../games/sounds.js";
import { gameMusic, MUSIC_VOLUME } from "../games/score/music.js";
import { PACE, clampPace, paceOf, paceWeight } from "../games/pace.js";
import { attachInput } from "../engine/input-capture.js";
import { plainKey, baseLetter } from "../engine/plain-keys.js";
import { mountVirtualKeyboard, unmountVirtualKeyboard, highlightNextKey } from "../engine/virtual-keyboard.js";
import { siteKeyboard, keysForRound, usePhones, touchLook } from "../keyboards/touch-choice.js";
import { loadWords, wordsGot, roundLetters } from "../games/words.js";
import { setSoundPrefs, soundPrefsOf, playKey, playMistake } from "../engine/sounds.js";
import { activeClock } from "../engine/active-time.js";
import { FLAG_WPM } from "../engine/limits.js";
import { reportService, reportTime } from "../service-report.js";
import { getActive, updateActive } from "../profiles.js";
import { reducedMotion } from "../util/motion.js";
import { todayIso } from "../util/format.js";
import { setRunning } from "../util/run-state.js";
import { saySomething } from "../together/say.js";
import { menuButton } from "../util/menu-button.js";
import { markNode, marksFor } from "../util/racer-mark.js";
import { icon } from "../util/icons.js";
import { ruleText, speedUnit } from "../util/speed-unit.js";
import { wornBy, bodyBy } from "../social/worn.js";
import { myBodyValue } from "../social/my-picture.js";
import { endCard } from "../together/end-card.js";

const $ = (id) => document.getElementById(id);
const root = $("tg");
/* A seat's mark is the races' (util/racer-mark.js): yours the filled
   circle, and each other seat its own while it is there. */
let marks = new Map();
const mark = (n) => { marks = marksFor(Array.from({ length: ROOMS[game.id].seats(size) }, (_, i) => i), myN(), marks); return markNode(marks.get(n), "tg-mark").outerHTML; };
const GAMES = [raid, tug, fire];
let game = GAMES.find((g) => g.id === new URLSearchParams(location.search).get("game")) || raid;
/* ---- the room of other people, when there is one ---- */
/* `joining` is the code of a link just opened; `asked` is true once the page
   knows its visitor is signed out and has asked them. Between the two it
   offers nothing to press, or a quick hand would join as a guest. */
let net = null, joining = "", asked = false;
const info = () => (net ? net.info : null);
const seatOf = (n) => (info() ? info().seats.find((s) => s.n === n) : null);
const me = () => (info() ? seatOf(info().you.n) : null);
const myN = () => (info() ? info().you.n : 0);
const making = () => !!info() && info().maker === myN();
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/* A codename may break between its parts, never inside its number. */
const parts = (name) => esc(name).replace(/([a-z])(?=[A-Z0-9])/g, "$1<wbr>");
/* A seat's name: You, a codename, or its number. */
const who = (n) => (n === myN() ? "You" : (seatOf(n) || {}).handle || `Seat\u00a0${n + 1}`);
const rate = () => net ? 1 : Math.max(1, Math.min(20, Number(window.__ttGameRate) || 1));
const reduced = reducedMotion();
root.toggleAttribute("data-reduced", reduced);

/* ---- the start ---- */
const prefs = (getActive() || {}).preferences || {};
setSoundPrefs(soundPrefsOf(prefs));
const kept = () => (((getActive() || {}).gameStats || {}).byMode || {})[game.key] || {};
let size = game.sizes[0].v;
let pace = paceOf(getActive(), game.key);
function paintStart() {
  document.querySelectorAll("[data-tg-game]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.tgGame === game.id)));
  $("tg-game-text").textContent = game.title;
  /* Where a game is still to be chosen the page goes by its own name; in
     a room, by the game's. */
  $("tg-title").textContent = net || joining ? game.title : "Play together";
  $("tg-rule").textContent = game.rule;
  $("tg-about").querySelector(".info-sheet__lede").textContent = ABOUT[game.id].line;
  $("tg-info").setAttribute("aria-label", `How to play ${game.title}`);
  $("tg-info").href = ABOUT[game.id].href;
  $("tg-about").querySelector(".info-sheet__title").textContent = `How to play ${game.title}`;
  $("tg-about").querySelectorAll("a").forEach((x) => { x.href = ABOUT[game.id].href; });
  $("tg-arena").setAttribute("aria-label", game.title);
  $("tg-sizes").innerHTML = game.sizes.map((x) => `<button type="button" class="tabs__btn gx-mode" data-tg-seats="${x.v}" aria-pressed="${x.v === size}"><span class="gx-mode__label">${x.label}</span></button>`).join("");
  $("tg-pace-box").hidden = !game.pace;
  const text = ruleText(pace, speedUnit());
  $("tg-pace-in").value = String(pace);
  $("tg-pace-in").setAttribute("aria-valuetext", text);
  $("tg-pace").textContent = text;
  document.querySelectorAll("[data-tg-pace-step]").forEach((b) => b.toggleAttribute("data-end", Number(b.dataset.tgPaceStep) < 0 ? pace <= PACE.min : pace >= PACE.max));
  const { seats, side } = ROOMS[game.id], sided = side(seats(size) - 1, size) > 0, i = info();
  const free = i && i.state !== "play" && sided;
  $("tg-seats").classList.toggle("is-sided", sided);
  const sat = $("tg-seats").contains(document.activeElement);
  $("tg-seats").innerHTML = Array.from({ length: seats(size) }, (_, n) => {
    const s = seatOf(n), taken = i ? !!s : n === 0;
    const about = !taken ? "Played by the game" : !i ? "Ready" : !s.here ? "Reconnecting" : s.away ? "Away" : i.maker === n ? "Starts the round" : s.ready ? "Ready" : "Not ready";
    return `<li class="tg-seat" data-seat="${n}" style="grid-column:${side(n, size) + 1}">${mark(n)}<span class="tg-seat__name">${esc(who(n))}${s && s.guest ? ' <span class="tg-guest">Guest</span>' : ""}</span><span class="tg-seat__note">${about}</span>${free && !taken ? `<button type="button" class="btn btn--sm" data-tg-sit="${n}" aria-label="Sit in seat ${n + 1}">Sit here</button>` : ""}<span class="tg-seat__said"></span></li>`;
  }).join("");
  said.forEach((k, n) => showSaid(n, k));
  paintRoom();
  /* The button pressed is gone with the seat it offered. */
  if (sat) $("tg-go").focus({ preventScroll: true });
}
/* What each person last said, for as long as it shows. */
const said = new Map();
function showSaid(n, k) {
  const e = $("tg-seats").querySelector(`[data-seat="${n}"] .tg-seat__said`);
  if (e) e.textContent = k == null ? "" : SAYS[k];
}
/* The buttons, by where the page stands: alone, asked in, or in a room. */
function paintRoom() {
  const i = info(), mine = me(), room = !!i, play = room && i.state === "play";
  const busy = (!!net && !i) || (!!joining && !asked);
  document.querySelector(".tg-games").hidden = room || asked;
  $("tg-sizes").hidden = room || asked;
  $("tg-seats").hidden = asked || busy;
  $("tg-pace-box").hidden = !game.pace || asked || busy;
  $("tg-pace-in").disabled = play;
  $("tg-invite").hidden = !room || i.seats.length >= ROOMS[game.id].seats(size);
  $("tg-ask-friend").parentElement.hidden = !signed;
  $("tg-make").hidden = room || asked || busy || !signed;
  $("tg-signin").hidden = signed || room || busy;
  $("tg-out").hidden = !room;
  $("tg-say").hidden = $("tg-end-say").hidden = !room || i.seats.length < 2;
  const label = asked ? "Join as a guest" : !room ? "Start" : play ? "Join the round" : making() ? "Start" : mine.ready ? "Ready" : "I am ready";
  $("tg-go-text").textContent = label;
  $("tg-go").hidden = busy;
  $("tg-go").toggleAttribute("aria-pressed", false);
  if (room && !play && !making()) $("tg-go").setAttribute("aria-pressed", String(!!mine.ready));
  /* With someone else in the room, the next round is one for all of them. */
  const again = room && i.seats.length > 1 ? "Again, together" : "Play again";
  $("tg-again-text").textContent = !room ? again : play ? "Join the round" : making() ? again : mine.ready ? "Ready" : again;
  if (room && !play && !making()) $("tg-again").setAttribute("aria-pressed", String(!!mine.ready)); else $("tg-again").removeAttribute("aria-pressed");
  $("tg-change").textContent = room ? "Back to the room" : "Change";
  if (room) {
    const waits = i.seats.filter((s) => s.n !== i.maker && s.here && !s.ready).map((s) => who(s.n)), maker = seatOf(i.maker);
    const line = play ? "A round is under way. The game plays your seat until you join." : making() ? (waits.length ? `Not ready yet: ${waits.join(", ")}. The game plays a seat that is not ready.` : "") : `${maker ? maker.handle : "The maker"} starts the round.`;
    note(line);
  }
}
let noteWas = "";
function note(text) {
  if (text === noteWas) return;
  noteWas = text;
  $("tg-note").textContent = text; $("tg-end-note").textContent = net ? text : "";
}
const ABOUT = JSON.parse($("tg-abouts").textContent);
/* The list opens on the game that is chosen, which carries the check. */
menuButton($("tg-game"), $("tg-games"), { onOpen() { setTimeout(() => { const on = $("tg-games").querySelector('[aria-checked="true"]'); if (on) on.focus({ preventScroll: true }); }, 0); } });
document.querySelectorAll("[data-tg-game]").forEach((b) => b.addEventListener("click", () => {
  game = GAMES.find((g) => g.id === b.dataset.tgGame);
  size = game.sizes[0].v; pace = paceOf(getActive(), game.key);
  const u = new URL(location.href);
  if (game === raid) u.searchParams.delete("game"); else u.searchParams.set("game", game.id);
  history.replaceState(history.state, "", u);
  paintStart();
}));
$("tg-sizes").addEventListener("click", (e) => { const b = e.target.closest("[data-tg-seats]"); if (!b) return; size = Number(b.dataset.tgSeats); paintStart(); $("tg-sizes").querySelector(`[data-tg-seats="${size}"]`).focus(); });
/* Kept as every game's pace is (preferences.gamePace, by the key). */
function setPace(n) {
  pace = clampPace(n);
  updateActive((p) => { p.preferences = { ...(p.preferences || {}), gamePace: { ...((p.preferences || {}).gamePace || {}), [game.key]: pace } }; return p; });
  if (info()) { paceSent = true; net.send({ t: "pace", p: pace }); }
  paintStart();
}
$("tg-pace-in").addEventListener("input", () => setPace($("tg-pace-in").value));
document.querySelectorAll("[data-tg-pace-step]").forEach((b) => b.addEventListener("click", () => setPace(pace + Number(b.dataset.tgPaceStep) * PACE.step)));

/* ---- a room with other people ---- */
let signed = false, account = null, playApi = null;
const GUEST = "gt-play-guest:";
const keep = { getItem: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, setItem: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* kept in memory */ } }, removeItem: (k) => { try { sessionStorage.removeItem(k); } catch { /* nothing kept */ } } };
const WHY = {
  not_open: "This room is not open.", full: "Every seat in this room is taken.", lobby_timeout: "The room closed, since nobody else came.", closed: "The room has closed.",
  taken_over: "You opened this room in another window.", too_many_bad: "The room closed this connection. Open the link again.", spent: NO_MORE, broke: "The room could not go on. Open a new one.",
};
/* On the start screen and on the end card, whichever shows. */
const tellBoth = (text) => { noteWas = ""; note(text); $("tg-end-note").textContent = text; };
const errorText = (e) => (e && e.offline ? "The service could not be reached. Check your connection and try again." : (e && e.message) || "That did not work. Try again.");
const setAddress = (code) => {
  const u = new URL(location.href);
  u.searchParams.delete("camp");
  if (code) { u.searchParams.set("room", code); u.searchParams.delete("game"); } else { u.searchParams.delete("room"); if (game !== raid) u.searchParams.set("game", game.id); }
  history.replaceState(history.state, "", u);
};
async function api_() { return playApi || (playApi = await import("../net/play-api.js")); }
function connect(code, guest) {
  joining = ""; asked = false;
  net = netRoom({ code, url: playApi.roomSocketUrl(code, guest), pace, storage: keep });
  $("tg-link").textContent = roomLink().replace(/^https?:\/\//, "");
  $("tg-share").textContent = typeof navigator.share === "function" ? "Share" : "Copy link";
  setAddress(code);
  note("Opening the room.");
  let were = null;
  net.on("room", (i) => {
    /* Who came and who went, for someone who cannot see the list. */
    const are = new Map(i.seats.map((s) => [s.handle, s]));
    if (were) {
      for (const [h, s] of are) if (s.n !== i.you.n) { const w = were.get(h); if (!w) say(`${h} has joined.`); else if (w.here !== s.here) say(s.here ? `${h} is back.` : `${h} lost the connection.`); else if (i.state !== "play" && s.ready && !w.ready) say(`${h} is ready.`); }
      for (const h of were.keys()) if (!are.has(h)) say(`${h} has left.`);
    }
    were = are;
    game = GAMES.find((g) => g.id === i.game); size = i.size;
    const mine = me();
    if (mine.pace !== pace && !paceSent) { pace = mine.pace; }
    if (state !== "play" && state !== "loading") paintStart();
    else paintParty(final);
    if (i.state === "play" && mine.ready && begun !== i.round && (state === "start" || state === "end")) begin();
    sendProof();
  });
  /* Who typed each seat, when the room has played the keys again. */
  net.on("marks", (m) => { typedBy = m; paintCard(); });
  net.on("say", ({ n, k }) => { said.set(n, k); showSaid(n, k); say(`${who(n)}: ${SAYS[k]}`); setTimeout(() => { if (said.get(n) === k) { said.delete(n); showSaid(n, null); } }, 6000); });
  net.on("err", ({ code: c }) => { if (c === "no_seat") note("That seat is taken."); if (c === "spent") tellBoth(NO_MORE); });
  net.on("status", (s) => {
    $("tg-net").hidden = s !== "reconnecting";
    if (s !== "lost" && s !== "closed") return;
    const why = s === "lost" ? "The connection was lost. Open the link again to come back." : WHY[net.why] || "";
    if (state === "play") finish({ quit: true });
    net = null; paceSent = false;
    setAddress("");
    paintStart();
    tellBoth(why);
    /* Lost, or refused by a service that has done all it may today? */
    if (s === "lost") playApi.getRoom(code).catch((e) => { if (!net && e && e.code === "spent") tellBoth(e.message); });
  });
  paintStart();
}
/* A camp the page was opened for, from its row on Camps: { id, name }. */
let camp = null;
let paceSent = false, begun = -1;
/* The round's proof (plans/games-together.md, T1), for a game that keeps
   its seat's keys (`log()` on what its start gives). The keys wait until
   the room says the round is over, go once, and the room's marks come
   back to everyone; a round the room cannot prove says nothing. */
let proof = null, typedBy = { r: -1, m: [] }, shown = null;
async function sendProof() {
  const i = info();
  if (!proof || !i || i.state !== "finished" || i.round !== proof.round) return;
  const { round: r, keys } = proof;
  proof = null;
  try { await (await api_()).proveRound(net.code, net.seat, r, keys); } catch { /* the card says nothing of the seat */ }
}
function paintCard() {
  if (!shown) return;
  const unit = speedUnit(), { card, round: r, paces, middle } = shown;
  $("tg-end-card").innerHTML = endCard(card, {
    mark, pace: (n) => (game.pace ? ruleText(paces.has(n) ? paces.get(n) : middle, unit) : ""),
    typed: (n) => (typedBy.r === r && r >= 0 ? typedBy.m[n] || 0 : 0),
  });
}
const roomLink = () => `${location.origin}/games/together/?room=${net.code}`;
async function makeRoom() {
  if (net) return;
  $("tg-make").disabled = true;
  try { const { code } = await (await api_()).makeRoom(game.id, size, camp && camp.id); connect(code); } catch (e) { note(errorText(e)); }
  $("tg-make").disabled = false;
}
/* From a camp's page: into the room the camp has open, or ready to open
   one that its members will see. */
async function fromCamp(id) {
  if (speaksNot()) return void note(`${notText()} Change profile to play with your camp.`);
  try {
    const { name, room: there } = await (await api_()).getCampRoom(id);
    if (there) { game = GAMES.find((g) => g.id === there.game); size = there.size; pace = paceOf(getActive(), game.key); return connect(there.code); }
    camp = { id, name };
    $("tg-make-text").textContent = "Invite the camp";
    paintStart();
    note(`Everyone in ${name} will see the room you open.`);
  } catch (e) { note(errorText(e)); }
}
/* From a link: someone signed in is seated at once; someone signed out
   is asked first, since joining makes them a codename. */
async function comeIn(code) {
  /* The room would seat the account: only a profile that speaks for it comes in. */
  if (signed && speaksNot()) { joining = ""; setAddress(""); paintStart(); note(`${notText()} Change profile to join this room.`); return; }
  joining = code;
  const a = await api_();
  let facts = null;
  try { facts = await a.getRoom(code); } catch (e) { joining = ""; setAddress(""); paintStart(); note(e && e.status === 404 ? WHY.not_open : errorText(e)); return; }
  game = GAMES.find((g) => g.id === facts.game); size = facts.size; pace = paceOf(getActive(), game.key);
  const kept = keep.getItem(GUEST + code);
  if (signed) connect(code); else if (kept) connect(code, kept); else { asked = true; paintStart(); note("You are asked to play. Join under a codename made for this visit, or sign in."); }
}
async function joinGuest() {
  const code = joining;
  try { const g = await (await api_()).joinAsGuest(code); keep.setItem(GUEST + code, g.token); connect(code, g.token); } catch (e) { note(errorText(e)); }
}
/* Start, Ready, Join: one button, by who presses it and when. */
function go() {
  if (asked) return void joinGuest();
  if (joining) return;
  if (!net) return void begin();
  const i = info();
  if (!i) return;
  if (i.state !== "play" && making()) net.send({ t: "start" }); else net.send({ t: "ready", on: i.state === "play" || !me().ready });
}
$("tg-make").addEventListener("click", makeRoom);
$("tg-out").addEventListener("click", () => { if (net) net.leave(); });
$("tg-seats").addEventListener("click", (e) => { const b = e.target.closest("[data-tg-sit]"); if (b && net) net.send({ t: "move", n: Number(b.dataset.tgSit) }); });
$("tg-share").addEventListener("click", async () => {
  const url = roomLink();
  if (typeof navigator.share === "function") { try { await navigator.share({ title: "GuerillaType", text: `Play ${game.title} with me on GuerillaType.`, url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(url); note("Link copied."); } catch { note("The link could not be copied."); }
});
document.addEventListener("visibilitychange", () => { music.hold(document.hidden); if (info()) net.send({ t: "away", on: document.hidden }); });
for (const id of ["tg-say", "tg-end-say"]) $(id).append(saySomething({ id: `${id}-btn`, onSay: (k) => { if (net) { net.send({ t: "say", k }); said.set(myN(), k); showSaid(myN(), k); setTimeout(() => { said.delete(myN()); showSaid(myN(), null); }, 6000); } } }));
menuButton($("tg-ask-friend"), $("tg-friends"), { async onOpen() {
  const box = $("tg-friends");
  box.innerHTML = '<p class="tg-friends__line">Looking.</p>';
  try {
    const { following } = await (await import("../net/social-api.js")).getFriends(), here = new Set(info().seats.map((s) => s.handle));
    const list = following.filter((f) => f.mutual && !here.has(f.handle));
    box.innerHTML = list.length ? list.map((f) => `<button type="button" class="more-menu__item" data-ask="${esc(f.handle)}"><span class="more-menu__label">${esc(f.handle)}</span></button>`).join("") : '<p class="tg-friends__line">No friends to ask yet. Send the link instead.</p>';
  } catch (e) { box.innerHTML = `<p class="tg-friends__line">${esc(errorText(e))}</p>`; }
} });
$("tg-friends").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-ask]");
  if (!b || !net) return;
  try { await (await api_()).askFriendToPlay(net.code, b.dataset.ask); note(`${b.dataset.ask} has been asked.`); } catch (x) { note(errorText(x)); }
});
(async () => {
  const code = new URLSearchParams(location.search).get("room");
  if (code) { joining = code; paintStart(); }
  try { account = await import("../account.js"); const s = await account.bootAccount(); signed = !!(account.getAccount() || (s && s.state === "signed-in")); } catch { signed = false; }
  const from = signed ? new URLSearchParams(location.search).get("camp") : null;
  if (code) await comeIn(code); else if (from) await fromCamp(from); else paintRoom();
})();
paintStart();

/* ---- sound ---- */
/* The sounds of every game in the list, so a new game's play without a line here. */
const player = gamePlayer(Object.assign({}, ...GAMES.map((g) => g.sounds)), prefs), music = gameMusic(prefs);
/* One switch for the sounds and the music, as on a game's start screen. What it
   turned off it turns on again, and no more. */
let turnedOff = null;
const soundOn = () => player.on || music.on;
function paintSound() {
  if (!$("tg-sound")) return;
  $("tg-sound").setAttribute("aria-pressed", String(soundOn()));
  $("tg-sound-icon").innerHTML = icon(soundOn() ? "volume-2" : "volume-x");
}
if ($("tg-sound")) $("tg-sound").addEventListener("click", () => {
  const on = !soundOn(), [s, m] = (on && turnedOff) || [true, true];
  if (!on) turnedOff = [player.on, music.on];
  updateActive((p) => {
    const was = p.preferences || {};
    /* On with the volume at nothing would still be silence. */
    p.preferences = { ...was, ...(s ? { gameSounds: on } : {}), ...(m ? { gameMusic: on } : {}), ...(on ? { soundMuted: false } : {}), ...(on && s && was.gameSoundVolume === 0 ? { gameSoundVolume: GAME_VOLUME } : {}), ...(on && m && was.gameMusicVolume === 0 ? { gameMusicVolume: MUSIC_VOLUME } : {}) };
    return p;
  });
  const now = (getActive() || {}).preferences || {};
  player.set(now); music.set(now);
  paintSound();
});
paintSound();

/* ---- the live region: every line is said, in turn ---- */
let lines = [], timer = 0;
function say(text) {
  lines.push(text);
  if (timer) return;
  $("tg-live").textContent = "";
  timer = setTimeout(() => { $("tg-live").textContent = lines.join(" "); lines = []; timer = setTimeout(() => { timer = 0; if (lines.length) say(lines.shift()); }, 180); }, 30);
}

/* ---- the round ---- */
let moodAt = 0, sung = false;
let state = "start", round = null, room = null, live = null, raf = 0, lastTs = 0, clock = null, right = 0, wrong = 0, slips = 0, ms = 0, W = 0, H = 0, vkbd = false, final = null;
const costs = [];
const stage = $("gx-stage");
const hudWas = {};
function hud(id, value, max) {
  const key = `${value}/${max}`;
  if (hudWas[id] === key) return;
  hudWas[id] = key;
  const v = $("tg-stats").querySelector(`[data-hud="${id}"] dd`);
  if (!v) return;
  if (max == null) v.textContent = String(value);
  else v.innerHTML = Array.from({ length: max }, (_, i) => `<span class="gx-heart${i < value ? " is-full" : ""}">${icon("heart")}</span>`).join("") + `<span class="visually-hidden">${value} of ${max}</span>`;
}
const api = {
  stage, line: $("gx-line"), reduced, hud, say, rand: null, lost() {},
  get weight() { return paceWeight(pace); },
  get pace() { return pace; }, get width() { return W; }, get height() { return H; }, get gameMs() { return ms; },
  sound: (name, opts) => player.play(name, opts),
  soundBus: () => player.bus(),
  score: music,
  nextKey(ch) { if (vkbd) highlightNextKey(ch == null ? null : /^[a-z]$/.test(baseLetter(ch)) ? baseLetter(ch) : ch); },
  streak() {},
  end(out) { finish(out); },
};

/* The party, in a game that has its seats on a strip: a mark, a name, and
   hearts or a word. */
let partyWas = "";
function paintParty(st) {
  const list = game.party(st, size, who);
  $("tg-party").hidden = !list;
  const key = JSON.stringify(list);
  if (!list || key === partyWas) return;
  partyWas = key;
  $("tg-party").innerHTML = list.map((x) => `<li class="tg-who${x.out ? " is-down" : ""}">${mark(x.n)}<span class="tg-who__name">${parts(x.name)}</span><span class="tg-who__state">${x.text || Array.from({ length: x.hearts }, () => `<span class="gx-heart is-full">${icon("heart")}</span>`).join("") + `<span class="visually-hidden">${x.hearts} hearts</span>`}</span></li>`).join("");
}
function hear(st) {
  final = st;
  live.hear(st);
  paintParty(st);
}

function layout() {
  if ($("tg-arena").hidden) return;
  const vv = window.visualViewport, vh = vv ? vv.height : innerHeight, top0 = vv ? vv.offsetTop : 0;
  const vk = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--vkbd-h")) || 0;
  const cover = innerWidth < 640 || vh - vk < 600, header = document.querySelector(".site-header");
  const top = !cover && header ? Math.max(top0, header.getBoundingClientRect().bottom) : top0;
  const h = Math.max(120, Math.round(top0 + vh - vk - top)), a = $("tg-arena");
  a.style.top = `${Math.round(top)}px`; a.style.height = `${h}px`;
  a.toggleAttribute("data-cover", cover); a.toggleAttribute("data-compact", h < 440); a.toggleAttribute("data-tiny", h < 250);
  const r = stage.getBoundingClientRect();
  if (Math.round(r.width) !== W || Math.round(r.height) !== H) { W = Math.round(r.width); H = Math.round(r.height); if (round) round.resize(W, H); }
}
for (const [t, e] of [[window, "resize"], [window.visualViewport, "resize"], [window.visualViewport, "scroll"]]) if (t) t.addEventListener(e, layout);
document.addEventListener("touchmove", (e) => { if (!$("tg-arena").hidden && !(e.target.closest && e.target.closest(".vkbd"))) e.preventDefault(); }, { passive: false });

/* The words' letters choose the keys, in the tap that begins. */
if (siteKeyboard("game")) for (const g of GAMES) if (g.wordsFrom) loadWords(g.wordsFrom);

async function begin() {
  if (state === "loading" || state === "play") return;
  state = "loading"; root.dataset.state = "play";
  player.ready();
  $("tg-start").hidden = true; $("tg-end").hidden = true; $("tg-arena").hidden = false; $("tg-ask").hidden = true;
  document.documentElement.classList.add("gx-lock");
  try { $("tg-input").focus({ preventScroll: true }); } catch { /* no focus */ }
  const words = wordsGot(game.wordsFrom), lang = words ? words.lang : "en", own = typeof game.needed === "function" ? game.needed("", lang) : game.needed;
  const tapped = siteKeyboard("game") && keysForRound(((getActive() || {}).settings || {}).layout || "qwerty", lang === "en" ? own : roundLetters(words, own), lang);
  if (tapped) {
    /* A round together has no pause, so the layout is a name here. */
    mountVirtualKeyboard({ input: $("tg-input"), layout: tapped.id, needed: tapped.needed, second: tapped.second, lights: "next", look: touchLook(), still: () => true, onHeight: layout, onClose: () => { vkbd = false; usePhones(); layout(); } });
    vkbd = true;
  }
  Object.keys(hudWas).forEach((k) => delete hudWas[k]);
  partyWas = "";
  $("tg-stats").innerHTML = game.hud.map(([id, l]) => `<div class="gx-stat" data-hud="${id}"><dt class="gx-stat__label">${l}</dt><dd class="gx-stat__value"></dd></div>`).join("");
  paintParty(null);
  layout();
  moodAt = 0; sung = false;
  right = wrong = slips = ms = 0; clock = activeClock(); final = null; costs.length = 0;
  if (net) begun = info().round;
  room = net ? net.round() : localRoom({ game: game.id, size, pace, won: Number(kept().wins) > 0 });
  live = await game.start({ api, size, room, who, say, seatArt: (n) => ({ pic: (seatOf(n) || {}).pic || null, mark: marks.get(n) || 0, game: !seatOf(n), worn: seatOf(n) ? wornBy(seatOf(n).handle) : [], body: !seatOf(n) ? "" : n === myN() ? myBodyValue(getActive()) : bodyBy(seatOf(n).handle) }) });
  round = live.round;
  /* Measured anew: a game's picture runs to the edges of the screen, and its
     stage has only now taken that width. */
  W = 0; layout();
  music.ready(round.mood ? round.mood().theme : null);
  setRunning(true);
  state = "play";
  say(game.sayStart);
  round.start();
  room.begin(hear);
  lastTs = performance.now();
  raf = requestAnimationFrame(loop);
}
function loop(ts) {
  if (state !== "play") return;
  /* A tab that was hidden catches up in small steps: the others played on. */
  let dt = Math.max(0, ts - lastTs) * rate();
  lastTs = ts;
  const t0 = performance.now();
  for (let n = 0; dt > 0 && n < 400; n++) { const d = Math.min(50, dt); dt -= d; if (!live.ended) ms += d; /* the end being shown is not play */ /* drawn once, at the last piece */ round.frame(d, ms, dt <= 0); if (state !== "play") return; }
  /* How the round stands, for its music (games/score/music.js). A round that is
     decided has its end at once, while the picture still shows it. */
  if (round.mood && music.on && ts - moodAt > 100) {
    moodAt = ts; const mood = round.mood();
    if (mood.over === undefined) music.follow(mood); else if (!sung) sung = music.end(mood.over);
  }
  const left = room.start - room.now(), n = Math.ceil(left / 1000);
  $("tg-count").hidden = !(n > 0 && n <= 3);
  if (!$("tg-count").hidden && $("tg-count").textContent !== String(n)) { $("tg-count").textContent = String(n); player.play("countdown"); }
  if (costs.length > 900) costs.shift();
  costs.push(performance.now() - t0);
  raf = requestAnimationFrame(loop);
}

/* ---- keys ---- */
function onChar(raw) {
  if (state !== "play") return;
  for (const c of raw === "—" ? ["-", "-"] : [raw]) {
    if (live.ended) return;
    clock.key(ms); player.key();
    if (room.now() >= room.start) music.key();      // a key of the countdown begins nothing
    const got = round.key(plainKey(c));
    if (got === "bad") { wrong++; slips++; player.play("wrong") || playMistake(); round.paintLine("", true); }
    else if (got === "ok" || got === "done") { right++; slips = 0; playKey(c); round.paintLine("", false); round.afterKey(); if (got === "done") music.word(); }
    if (state !== "play") return;
  }
}
attachInput($("tg-input"), $("tg-arena"), {
  onChar,
  /* Straight after a wrong key it takes out that key, and no right letter
     (games/shell.js, A SLIP). */
  onBackspace: (word) => {
    if (state !== "play") return;
    const slip = slips > 0;
    slips = word ? 0 : Math.max(0, slips - 1);
    if (slip) round.paintLine("", false);
    if (!slip || word) round.backspace(word);
  },
  onEnter: () => { if (state === "play") { slips = 0; round.paintLine("", false); round.enter(); } },
  onEscape: () => ask(true),
  quickRestart: () => "off",
});
function ask(on) {
  if (state !== "play") return;
  $("tg-ask").hidden = !on;
  if (on) $("tg-stay").focus(); else $("tg-input").focus({ preventScroll: true });
}
$("tg-leave").addEventListener("click", () => ask(true));
$("tg-stay").addEventListener("click", () => ask(false));
$("tg-ask").addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); ask(false); } });
$("tg-quit").addEventListener("click", () => finish({ quit: true }));

/* ---- the end ---- */
const CARD_QUIET_MS = 600;
let endedAt = 0;
function finish({ won = false, quit = false }) {
  if (state !== "play") return;
  if (quit && live.ended) { quit = false; won = live.ended === "won"; }
  state = "ending";
  cancelAnimationFrame(raf);
  room.leave();
  const st = final, card = game.result(st, { won, quit, who, n: room.n }, round);
  /* The room goes on without someone who leaves the round. */
  if (quit && info() && info().state === "play") net.send({ t: "ready", on: false });
  round.destroy();
  if (vkbd) { unmountVirtualKeyboard(); vkbd = false; }
  setRunning(false);
  document.documentElement.classList.remove("gx-lock");
  $("tg-arena").hidden = true; $("tg-end").hidden = false;
  /* The music plays its own end, in the place of these. */
  if (quit) music.stop(); else if (!(sung || music.end(won))) { music.stop(); player.play(won ? "win" : "lose"); }
  const keys = right + wrong, acc = keys ? (right / keys) * 100 : 0, wpm = ms ? right / 5 / (ms / 60000) : 0;
  const save = ((getActive() || {}).preferences || {}).saveResults !== false && right >= 10;
  if (save) {
    reportService({ activeMs: clock.ms, acc, keys, suspect: wpm > FLAG_WPM, even: clock.even, run: true });
    reportTime(clock.ms, { suspect: wpm > FLAG_WPM, even: clock.even });
    updateActive((p) => {
      p.gameStats = p.gameStats || { rounds: 0, totalCaught: 0 };
      const by = (p.gameStats.byMode = p.gameStats.byMode || {}), m = by[game.key] || { highScore: 0, rounds: 0 };
      m.rounds = (m.rounds || 0) + 1; m.lastPlayedAt = new Date().toISOString();
      m.bestCount = Math.max(m.bestCount || 0, card.count);
      if (won) { m.wins = (m.wins || 0) + 1; if (game.pace) m.topPace = Math.max(m.topPace || 0, pace); }
      by[game.key] = m;
      p.gameStats.rounds = (p.gameStats.rounds || 0) + 1;
      /* It counts toward the daily goal as any game's round does (the
         same fields, games/shell.js). */
      const day = todayIso(), b = ((p.daily = p.daily || {})[day] = p.daily[day] || { sessions: 0, timeMs: 0, chars: 0 });
      b.games = (Number(b.games) || 0) + 1;
      b.gameMs = (Number(b.gameMs) || 0) + Math.max(0, Math.round(clock.ms));
      b.gameChars = (Number(b.gameChars) || 0) + right;
      return p;
    });
  }
  $("tg-end-title").textContent = card.title;
  $("tg-end-big").textContent = card.big;
  /* What differed, seat by seat, in the one frame every game shares. A
     seat with nobody in it typed at the middle of the party's paces, as
     the room has it (play/room.ts). The paces are kept as they were, so
     the card stands when it is painted again for the room's marks. */
  const sorted = info() ? info().seats.map((x) => x.pace).sort((a, b) => a - b) : [];
  shown = { card, round: net ? begun : -1, paces: new Map(info() ? info().seats.map((x) => [x.n, x.pace]) : []), middle: sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)] : pace };
  paintCard();
  if (net && !quit && live.log) { const keys = live.log(); if (keys) { proof = { round: begun, keys }; sendProof(); } }
  root.dataset.state = "end";
  state = "end"; endedAt = performance.now();
  /* The room may have said the round was over while the page still showed its end: the buttons are painted as the room stands now. */
  if (net) paintStart();
  $("tg-input").blur();
  $("tg-again").focus({ preventScroll: true });
  $("tg-end").scrollIntoView({ block: "start", behavior: "instant" });
  $("tg-live").textContent = "";
  round = null; live = null;
}
/* A key still being typed as the raid ends presses nothing. */
for (const type of ["keydown", "keyup"]) window.addEventListener(type, (e) => {
  if (state === "end" && performance.now() - endedAt < CARD_QUIET_MS && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopImmediatePropagation(); if (type === "keydown") endedAt = Math.max(endedAt, performance.now() - 200); }
}, true);
$("tg-go").addEventListener("click", go);
$("tg-again").addEventListener("click", go);
$("tg-change").addEventListener("click", () => { $("tg-end").hidden = true; $("tg-start").hidden = false; root.dataset.state = state = "start"; paintStart(); $("tg-go").focus({ preventScroll: true }); });

/* A read-only look at the round, for the gates. */
window.__ttRaid = {
  get state() { return state; },
  snapshot() { return { state, ms, right, wrong, game: game.id, size, room: final, ...(live ? live.snapshot() : {}) }; },
  frameCosts: () => costs.slice(),
  music: () => ({ on: music.on, ...(music.state || {}) }),
  sounds: () => ({ on: player.on, ...player.stats }),
};
