/* The endless runs' words for numbers (plans/boards.md, "Endless runs"),
   shared by the run page, its board and the leaderboards hub. Pure. */

const num = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
export const nounOf = (s, n) => (n === 1 ? s.noun[0] : s.noun[1]);

/* "12.4 seconds", "3:07", "1:02:09". */
export function timeText(ms) {
  const s = Math.max(0, Number(ms) || 0) / 1000;
  if (s < 60) return `${s.toFixed(1)} seconds`;
  const m = Math.floor(s / 60), r = Math.floor(s % 60);
  return m < 60 ? `${m}:${String(r).padStart(2, "0")}` : `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

/* How far: "314 digits". */
export const reachText = (s, items) => `${num(items)} ${nounOf(s, Number(items) || 0)}`;

/* A best or a board's row: a sprint that must finish by its time; any
   other by how far, with its time when `withTime`. */
export function bestText(s, b, withTime = false) {
  if (!b) return "";
  if (s.sprint && !s.partial) return timeText(b.ms);
  return withTime ? `${reachText(s, b.items)}, ${timeText(b.ms)}` : reachText(s, b.items);
}

export default { timeText, reachText, bestText, nounOf };
