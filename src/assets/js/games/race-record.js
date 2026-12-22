/* The record, a ghost of Typing Race (games/race.js; plans/games.md, G15):
   the text and the run, asked of the account service
   (workers/api/src/live/record.ts), and the run made a ghost.

   takeRecord() -> { text, rec: { wpm, name, places, at(ms) } }, or { why }:
     "none"    no text has a run this person may race
     "limit"   a network without an account has raced as often as it may
     "unread"  the service, or the run, could not be read

   The run's log is played once through the typing engine with nothing on
   screen (live/replay-plan.js), as a live race's recording is, and leaves
   where the cursor stood after each key. `at` reads that, so the ghost is
   the person's own rhythm, their mistakes and the going back included.

   The keys of the last texts are kept for this tab, so the next is another
   while there is one. */
import { getRecord } from "../net/live-api.js";
import { timelineOf, positionAt } from "../live/replay-plan.js";

const RACED = "tt:record-raced";
const WAIT_MS = 8000;
const raced = () => { try { const l = JSON.parse(sessionStorage.getItem(RACED) || "[]"); return Array.isArray(l) ? l : []; } catch { return []; } };

export async function takeRecord() {
  let got;
  try {
    got = await Promise.race([getRecord(raced()), new Promise((_, no) => setTimeout(() => no(new Error("late")), WAIT_MS))]);
  } catch (e) { return { why: e && e.status === 429 ? "limit" : "unread" }; }
  if (!got || !got.rec || !got.text) return { why: "none" };
  /* Only quotes and the ranked words come, and both take plain letters; a
     quote's accents were typed that way on its board too. */
  const tl = await timelineOf({ log: got.rec.log, text: got.text, board: "quote-short" }).catch(() => null);
  if (!tl) return { why: "unread" };
  try { sessionStorage.setItem(RACED, JSON.stringify([...raced().filter((k) => k !== got.key), got.key].slice(-12))); } catch {}
  return {
    text: got.text,
    rec: {
      wpm: got.rec.wpm,
      name: got.rec.mine ? "yours" : got.rec.handle || "a racer",
      places: tl.times.map((t, i) => [t, tl.cursors[i]]),
      at: (ms) => positionAt(tl, ms).chars,
    },
  };
}
