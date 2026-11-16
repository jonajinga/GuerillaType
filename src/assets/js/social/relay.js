/* Relays (release 68; plans/social.md, section 6, 68, and
   plans/boards.md, "Release 68, brackets and relays"): inside a group,
   each member types one part of a text the site picked, in an order
   drawn at random when the maker starts it (68.3 A), and the times add
   up.

   The rules, shared unchanged by the account service
   (workers/api/src/social/relay.ts), which replays each part against
   the same slice of the text, and the site (pages/relay-page.js,
   pages/duel-run.js and pages/inbox-page.js), which shows it. Pure: no
   DOM.

   The parts go in order, one at a time. The member whose turn it is has
   TURN_HOURS to type their part; one who leaves, or lets the time run
   out, is out of the relay, and the next member in the order takes the
   part (68.5 A), and with it any other part that was theirs. With
   nobody left to take it, the relay ends unfinished. */

export const RELAY_BOARD = "words-100";
export const TURN_HOURS = 24;
export const MIN_MEMBERS = 2;

/* The text's parts, one for each of `n` members, as even as whole
   words allow: 100 words in 3 parts are 33, 33 and 34 words. */
export function partsOf(text, n) {
  const words = String(text).split(" ");
  const k = Math.max(1, Math.min(Number(n) || 1, words.length));
  return Array.from({ length: k }, (_, i) =>
    words.slice(Math.floor((i * words.length) / k), Math.floor(((i + 1) * words.length) / k)).join(" "));
}

/* The relay's time: the sum of the replayed times of the parts typed. */
export const totalMs = (parts) => (parts || []).reduce((s, p) => s + (p && Number.isFinite(Number(p.ms)) && p.ms != null ? Number(p.ms) : 0), 0);

/* The next member to take a part from the one at `pos`: the first after
   them in the order who is still in, coming round to the start; null
   when nobody is. members: [{ pos, in }]. */
export function nextAfter(members, pos) {
  const order = [...(members || [])].sort((a, b) => a.pos - b.pos);
  const after = order.filter((m) => m.pos > pos).concat(order.filter((m) => m.pos <= pos));
  const m = after.find((x) => x.in);
  return m || null;
}

/* ---- the words ---- */

/* "41.2 s", or "2 min 5.3 s". */
export function timeText(ms) {
  const t = Math.max(0, Math.round(Number(ms) || 0) / 1000);
  if (t < 60) return `${t.toFixed(1)} s`;
  const m = Math.floor(t / 60);
  return `${m} min ${(t - m * 60).toFixed(1)} s`;
}

/* A part's row: [label, value]. p: { idx, holder, ms, typed, turn },
   holder as social/bracket.js nameOf names a player. "Part 2, you",
   "Your turn"; "Part 1, SteadyHeron208", "41.2 s"; "Waiting". */
export function partRow(p, name) {
  const who = name === "You" ? "you" : name || "nobody";
  const label = `Part ${p.idx + 1}, ${who}`;
  if (p.typed) return [label, timeText(p.ms)];
  if (p.turn) return [label, name === "You" ? "Your turn" : "Typing now"];
  return [label, "Waiting"];
}

const time = (d) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

/* "Open until 3:40 PM tomorrow" for the part open now. */
export function turnLine(iso, now = new Date()) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  if (d.toDateString() === now.toDateString()) return `Open until ${time(d)}`;
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (d.toDateString() === next.toDateString()) return `Open until ${time(d)} tomorrow`;
  return `Open until ${d.toLocaleDateString("en-US", { month: "long", day: "numeric" })} at ${time(d)}`;
}

export default { RELAY_BOARD, TURN_HOURS, MIN_MEMBERS, partsOf, totalMs, nextAfter, timeText, partRow, turnLine };
