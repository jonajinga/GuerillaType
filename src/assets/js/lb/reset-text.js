/* How long a board, a league or a window has left, in one format
   everywhere (release 243): "1 d 23 h", "5 h 12 min", "12 min". The
   days never drop the hours, so 47.9 hours is "1 d 23 h", never "1
   day". Rounded up to the minute, so it never says a minute too few.
   Empty once it is due.

   lb/boards.js (resetText), lb/picker-ui.js (leftShort) and
   lb/countdown.js (the hub's lines) all write it from here. The
   countdowns to the second (lb/countdown.js clockText, lb/hour.js) keep
   their own clocks. */
export function leftShort(ms) {
  if (!(ms > 0)) return "";
  const mins = Math.max(1, Math.ceil(ms / 60000));
  const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
  if (d) return `${d} d ${h} h`;
  if (h) return `${h} h ${m} min`;
  return `${m} min`;
}

/* "Resets in 1 d 23 h": a board's line. */
export const resetText = (ms) => (ms > 0 ? `Resets in ${leftShort(ms)}` : "");
