/* Your standing, first on Compete's page (src/menu.njk; plans/competing.md,
   release 3): this season's rating and its place, the season's line, what
   today added, and your place in the week's league.

   Signed in only, and never in a child's place, which has no boards. It
   reads two answers the account service already gives, GET /rating/me
   (with `line`, the rating at the end of each day typed) and GET
   /leagues, and nothing is asked for a visitor who is not signed in. The
   page keeps the card's room from before its first paint, by a note this
   file leaves of whether the person had a rating and a line at the last
   visit, so nothing under it moves. With no rating yet there is no card
   and Play is first; a first visit with a rating leaves the note and
   shows the card from the next. When the service cannot be reached the
   card gives its room back. */
import { ordinal } from "../lb/boards.js";
import { leagueName } from "../lb/leagues.js";

const card = document.querySelector("[data-compete-stand]");
const root = document.documentElement;
const whole = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
const todayUtc = () => new Date().toISOString().slice(0, 10);

/* The line in its box, 300 by 40, the newest day at the right and the
   highest at the top: the path's points, the ground under it, and the
   height of the level the season began at, as { path, ground, base,
   end }, `end` being how far down the box the last point stands, 0 to 1.
   With fewer than three days of runs there is no line: two points say
   only that it rose. */
export function lineShape(line, w = 300, h = 40, pad = 4) {
  const vals = (line || []).map((p) => Number(p[1]) || 0);
  if (vals.length < 3) return null;
  const lo = Math.min(...vals), hi = Math.max(...vals), span = hi - lo || 1;
  const y = (v) => h - pad - ((v - lo) / span) * (h - 2 * pad);
  const pts = vals.map((v, i) => `${((i / (vals.length - 1)) * w).toFixed(1)},${y(v).toFixed(1)}`);
  return { path: pts.join(" "), ground: `0,${h} ${pts.join(" ")} ${w},${h}`, base: y(vals[0]).toFixed(1), end: y(vals[vals.length - 1]) / h };
}

/* What today added: the last day's rating less the day before's, when
   the last day is today; 0 otherwise. */
export function todayGain(line, day = todayUtc()) {
  const l = line || [];
  if (!l.length || l[l.length - 1][0] !== day) return 0;
  return Math.max(0, (Number(l[l.length - 1][1]) || 0) - (l.length > 1 ? Number(l[l.length - 2][1]) || 0 : 0));
}

const NOTE = "gt:stand";
const myId = () => { try { const v = JSON.parse(localStorage.getItem("tt:session.v1") || "null"); return (v && v.user && v.user.id) || ""; } catch { return ""; } };
const keep = (kind) => { try { if (kind) localStorage.setItem(NOTE, JSON.stringify({ id: myId(), kind })); else localStorage.removeItem(NOTE); } catch { /* no storage */ } };

/* `room` is what the page kept before its first paint: "line", "plain",
   or nothing. The card is drawn to fit that room, so nothing moves. */
function paint(rating, leagues, room) {
  card.querySelector("[data-stand-points]").textContent = whole(rating.points);
  card.querySelector("[data-stand-place]").textContent = rating.placeText || "";
  const chart = card.querySelector("[data-stand-line]"), shape = room === "line" ? lineShape(rating.line) : null;
  if (shape) {
    chart.querySelector("polyline").setAttribute("points", shape.path);
    chart.querySelector("polygon").setAttribute("points", shape.ground);
    const base = chart.querySelector("line");
    base.setAttribute("y1", shape.base); base.setAttribute("y2", shape.base);
    chart.querySelector(".cp-stand__dot").style.top = `${(shape.end * 100).toFixed(1)}%`;
  }
  chart.hidden = !shape;
  const today = card.querySelector("[data-stand-today]"), gain = todayGain(rating.line);
  today.querySelector("b").textContent = `+${whole(gain)}`;
  today.hidden = !gain;
  /* The week's league: its mark, its name, your place on its board, and
     where that place moves you at the week's end, in the leagues page's
     own words. */
  const league = card.querySelector("[data-stand-league]");
  const mine = leagues && leagues.on && leagues.board && Array.isArray(leagues.board.entries) ? leagues.board.entries.find((e) => e && e.me) : null;
  const title = mine ? leagueName(leagues.level) : "";
  league.querySelector(".cp-stand__name").textContent = title;
  league.querySelector("b").textContent = mine ? ordinal(mine.rank) : "";
  for (const m of league.querySelectorAll("[data-stand-move]")) m.hidden = !(mine && mine.move === m.dataset.standMove);
  league.hidden = !(mine && title);
  card.hidden = false;
}

async function boot() {
  if (!card || !root.hasAttribute("data-signed-in") || root.hasAttribute("data-child")) return;
  const page = card.closest("[data-section-page]"), room = (page && page.getAttribute("data-stand")) || "";
  const gone = () => { if (page) page.removeAttribute("data-stand"); };
  try {
    const api = await import("../net/lb-api.js");
    const [rating, leagues] = await Promise.all([api.getMyRating(), api.getLeagues().catch(() => null)]);
    const has = rating && Number(rating.points) > 0;
    /* What the next visit keeps room for. */
    keep(has ? (lineShape(rating.line) ? "line" : "plain") : "");
    /* No rating yet: no card, and Play is first. A first visit with a
       rating keeps no room, so the card waits for the next one. */
    if (has && room) paint(rating, leagues, room);
    else gone();
  } catch {
    /* Not reachable, or the session has ended: the card gives its room back. */
    gone();
  }
}
boot();
