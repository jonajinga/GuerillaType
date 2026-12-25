/* Your standing, first on Compete's page (src/menu.njk; plans/competing.md,
   release 3): this season's rating and its place, the season's line, what
   today added, and your place in the week's league.

   Signed in only, and never in a child's place, which has no boards. It
   reads two answers the account service already gives, GET /rating/me
   (with `line`, the rating at the end of each day typed) and GET
   /leagues, and nothing is asked for a visitor who is not signed in. The
   card's room is kept by the page's style, so nothing under it moves.
   Without a rating yet it says so in the words the ranked cards have,
   "None yet", and Play is the next thing on the page. When the service
   cannot be reached the card goes, and the page is the menu it was. */
import { ordinal } from "../lb/boards.js";
import { leagueName } from "../lb/leagues.js";

const card = document.querySelector("[data-compete-stand]");
const root = document.documentElement;
const whole = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
const todayUtc = () => new Date().toISOString().slice(0, 10);

/* The line's points in the drawing's box, 300 by 36, the newest at the
   right and the highest at the top; a season's first day starts it. */
export function linePoints(line, w = 300, h = 36, pad = 3) {
  const vals = (line || []).map((p) => Number(p[1]) || 0);
  if (vals.length < 2) return "";
  const lo = Math.min(...vals), hi = Math.max(...vals), span = hi - lo || 1;
  return vals.map((v, i) => `${((i / (vals.length - 1)) * w).toFixed(1)},${(h - pad - ((v - lo) / span) * (h - 2 * pad)).toFixed(1)}`).join(" ");
}

/* What today added: the last day's rating less the day before's, when
   the last day is today; 0 otherwise. */
export function todayGain(line, day = todayUtc()) {
  const l = line || [];
  if (!l.length || l[l.length - 1][0] !== day) return 0;
  return Math.max(0, (Number(l[l.length - 1][1]) || 0) - (l.length > 1 ? Number(l[l.length - 2][1]) || 0 : 0));
}

function paint(rating, leagues) {
  const points = card.querySelector("[data-stand-points]"), place = card.querySelector("[data-stand-place]");
  const has = rating && Number(rating.points) > 0;
  points.textContent = has ? whole(rating.points) : "None yet";
  points.classList.toggle("is-none", !has);
  place.textContent = has && rating.placeText ? rating.placeText : "";
  const svg = card.querySelector("[data-stand-line]"), pts = has ? linePoints(rating.line) : "";
  svg.querySelector("polyline").setAttribute("points", pts);
  /* By the attribute: an SVG element has no `hidden` property. */
  svg.toggleAttribute("hidden", !pts);
  const today = card.querySelector("[data-stand-today]"), gain = has ? todayGain(rating.line) : 0;
  today.querySelector("b").textContent = `+${whole(gain)}`;
  today.hidden = !gain;
  /* The week's league: its name and your place on its board, once placed. */
  const league = card.querySelector("[data-stand-league]");
  const mine = leagues && leagues.on && leagues.board && Array.isArray(leagues.board.entries) ? leagues.board.entries.find((e) => e && e.me) : null;
  const title = mine ? leagueName(leagues.level) : "";
  league.querySelector(".cp-stand__name").textContent = title;
  league.querySelector("b").textContent = mine ? ordinal(mine.rank) : "";
  league.hidden = !(mine && title);
  card.hidden = false;
}

async function boot() {
  if (!card || !root.hasAttribute("data-signed-in") || root.hasAttribute("data-child")) return;
  try {
    const api = await import("../net/lb-api.js");
    const [rating, leagues] = await Promise.all([api.getMyRating(), api.getLeagues().catch(() => null)]);
    paint(rating, leagues);
  } catch {
    /* Not reachable, or the session has ended: the card gives its room back. */
    card.style.display = "none";
  }
}
boot();
