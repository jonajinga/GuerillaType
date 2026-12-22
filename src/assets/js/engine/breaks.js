/* Break reminders (release 40; plans/boards.md, P4 to P7; plans/
   endurance.md, section 5).

   On for everyone, every 25 minutes of typing, since release 247 (the
   owner, November 30, 2026; until then off until turned on): Settings,
   While you type, Breaks (preference breakReminder: "off", "10" or "25", the
   minutes of typing between reminders). The typing time of each
   finished run adds up on this device. When it reaches the rhythm, the
   results card of the run that crossed it carries one row that says so,
   with a way to the stretch screen (pages/break-screen.js). A reminder
   never interrupts a run: it waits for the run's end (P6), and it never
   locks anything.

   A break starts the count again: one taken from the stretch screen, or
   five minutes or more with no run. A reminder that is passed over
   comes back after another full rhythm of typing, not after every run.

   The count is kept in this browser only (localStorage), since it
   measures this sitting at this keyboard; the setting itself travels
   with the other preferences. */

const KEY = "tt:breaks";

/* The rhythms Settings offers, in minutes of typing. */
export const BREAK_RHYTHMS = { "10": 10, "25": 25 };

/* Time away from typing that counts as a break by itself. */
export const AWAY_MS = 5 * 60 * 1000;

/* The rhythm chosen, in minutes, or 0 when reminders are off. */
export function breakRhythm(prefs) {
  const v = prefs && prefs.breakReminder != null ? String(prefs.breakReminder) : "25";
  return BREAK_RHYTHMS[v] || 0;
}

/* Pure, for the gates: the count after a run of `ms` milliseconds that
   ended at `now`, with reminders every `minutes` minutes of typing.
   `prev` is the stored count ({ typed, next, at }, all milliseconds) or
   null. Returns the new count and whether a reminder falls due. */
export function addRun(prev, ms, now, minutes) {
  const s = prev && Number.isFinite(prev.typed) && Number.isFinite(prev.next) && Number.isFinite(prev.at)
    ? { typed: prev.typed, next: prev.next, at: prev.at }
    : { typed: 0, next: 0, at: 0 };
  const runMs = Math.max(0, Number(ms) || 0);
  const every = Math.max(1, minutes) * 60000;
  /* Away long enough before this run began: that was a break. */
  if (s.at > 0 && now - runMs - s.at >= AWAY_MS) { s.typed = 0; s.next = 0; }
  s.typed += runMs;
  s.at = now;
  /* A rhythm changed in Settings applies from the next reminder on. */
  if (!(s.next > 0) || s.next - s.typed > every) s.next = every;
  let due = false;
  if (s.typed >= s.next) { due = true; s.next = s.typed + every; }
  return { state: s, due };
}

function load() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    return v && typeof v === "object" ? v : null;
  } catch { return null; }
}

function save(v) {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {}
}

/* Called once for each finished run. Returns { minutes, rhythm } when a
   reminder falls due (minutes: the typing time counted, whole minutes),
   or null. With reminders off it does nothing and keeps nothing. */
export function countRun(prefs, ms, now = Date.now()) {
  const rhythm = breakRhythm(prefs);
  if (!rhythm) return null;
  const { state, due } = addRun(load(), ms, now, rhythm);
  save(state);
  return due ? { minutes: Math.floor(state.typed / 60000), rhythm } : null;
}

/* The person took the break the reminder offered: the count starts
   again. */
export function tookBreak(now = Date.now()) {
  save({ typed: 0, next: 0, at: now });
}
