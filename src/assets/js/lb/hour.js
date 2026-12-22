/* The weekly typing hour (release 63), in words: the countdown, the
   times in the reader's own time, and the lines of the board. Pure, so
   scripts/check-typing-hour.mjs reads in Node the same sentences that
   pages/weekly-hour-boot.js, lb/compete-values.js and pages/ranked-run.js
   paint. The rules are in engine/hour.js; every result comes from the
   account service. */

import { hourState, showsList, LIST_MIN } from "../engine/hour.js";

/* "5:00 PM", in the reader's own time zone (63.1 A). */
export const localTime = (ms, timeZone) =>
  new Date(ms).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", ...(timeZone ? { timeZone } : {}) });
/* "Sunday, November 22", in the reader's own time zone. */
export const localDay = (ms, timeZone) =>
  new Date(ms).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", ...(timeZone ? { timeZone } : {}) });

/* "2 d 4 h 12 min", "4 h 12 min", "12 min": the time left, rounded up
   to the minute. Empty once it is due. */
export function leftText(left) {
  if (!(left > 0)) return "";
  const mins = Math.ceil(left / 60000);
  const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
  return [d ? `${d} d` : "", d || h ? `${h} h` : "", `${m} min`].filter(Boolean).join(" ");
}

/* The value of Compete's Weekly hour row, from the clock alone, so it
   asks the account service for nothing: "Open now" during the hour,
   else "Opens in 2 d 4 h" (the minutes only in the last hour). */
export function rowText(nowMs) {
  const s = hourState(nowMs);
  if (s.state === "open") return "Open now";
  const next = s.state === "before" ? s.opensAt : s.opensAt + 7 * 86400000;
  const mins = Math.ceil((next - nowMs) / 60000);
  const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60);
  if (!d && !h) return `Opens in ${mins} min`;
  return `Opens in ${d ? `${d} d ` : ""}${h} h`;
}

/* The card's lines. `data` is GET /lb/hour's answer; `nowMs` the
   service's clock; `timeZone` only for the gate. */
export function cardView(data, nowMs, timeZone) {
  if (data.state === "open") {
    const closes = Date.parse(data.closesAt), last = Date.parse(data.lastStartAt);
    return {
      label: "Open now",
      big: `${leftText(closes - nowMs)} left`,
      line: nowMs < last
        ? `Closes at ${localTime(closes, timeZone)}, your time. Start your run by ${localTime(last, timeZone)}.`
        : `Closes at ${localTime(closes, timeZone)}, your time. The last ranked run has started.`,
      open: true,
    };
  }
  const opens = Date.parse(data.nextOpensAt);
  return {
    label: "Next hour",
    big: leftText(opens - nowMs),
    line: `Opens ${localDay(opens, timeZone)}, at ${localTime(opens, timeZone)}, your time.`,
    open: false,
  };
}

/* Your own line during the hour, signed in. */
export function startedText(me) {
  if (!me || !me.started) return "";
  return me.submitted
    ? "Your ranked run is in. The results appear when the hour closes. Typing it again is not ranked."
    : "You have started your ranked run of this hour. Typing it again is not ranked.";
}

/* The closed hour's lines (63.4 A): "Closed Sunday, November 15, at
   6:00 PM, your time.", and how many typed it, with why there is no
   list when there is none. */
export function closedLine(results, timeZone) {
  const c = Date.parse(results.closesAt);
  return `Closed ${localDay(c, timeZone)}, at ${localTime(c, timeZone)}, your time.`;
}
export function countLine(results) {
  if (results.total == null || !Number.isInteger(Number(results.total))) return "";
  const n = Number(results.total);
  if (n === 0) return "Nobody typed it.";
  const who = n === 1 ? "1 person typed it." : `${n.toLocaleString("en-US")} people typed it.`;
  return showsList(n) ? who : `${who} The list of codenames shows only when ${LIST_MIN} or more type it.`;
}

/* The one line when the board cannot be shown. A service from before
   release 63 answers 404: not ready, said plainly. */
export function failText(err) {
  if (err && err.status === 404) return "The weekly hour is not ready yet. Try again later.";
  if (err && err.offline) return "The weekly hour could not be reached. Check the connection and try again.";
  return "The weekly hour could not be loaded. Try again later.";
}

/* The addresses: a ranked run of the hour, and the same text unranked. */
export const RANKED_URL = "/practice/?ranked=hour";
export const UNRANKED_URL = "/practice/?mode=time&duration=60&hour=1";
