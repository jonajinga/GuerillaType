/* What the room shows of your practice (plans/wave-quarters.md, WQ2).
   One pure function from the profile and a moment to plain data, with no
   DOM and no storage, so the room today and the room that comes after it
   both read the same numbers. scripts/check-quarters.mjs tests it in node.

   roomState(profile, now, { accounts }) returns
     step           the step built, 1 to 5 (the tent from the first run)
     month          { year, month, first, length }: the month `now` is in;
                    month 0 to 11; first is the weekday of its day 1, with
                    Monday 0 to Sunday 6, as the Stats calendar and the
                    missions week begin; length is how many days it has
     daysThisMonth  the day numbers of this month, in order, on which the
                    person practiced: a test or a game on that local day,
                    read as the desk lamp reads it (engine/quarters.js
                    typedOn). A day not practiced is simply not listed;
                    nothing records a miss. Days after today are never
                    listed
     practicedToday whether today is one of them
     mission        today's mission as { id, tasks: [{ text, met }],
                    tasksDone, tasksTotal, complete, line }, from
                    engine/missions.js (missionsNow, progressOf), or null
                    when it cannot be worked out. `line` is the sentence
                    the room's description carries: "Today's mission: 2 of
                    3 done." or "Today's mission: done."
     bests          the person's best speed for each kind of test they
                    have run, as the public profile counts it
                    (engine/test-rules.js kindBests): [{ key, mode,
                    length, wpm, name, line }], the standard lengths
                    first. key is "time:60" or "words:25"; name is "60-second
                    test" or "25-word test"; line is the sentence the
                    shelf carries, "Your best is 72 wpm in the 60-second
                    test.", in the person's own speed unit. A quote's best
                    and an assisted run's are left out, as on the public
                    profile. Empty when no test has set a best
     reading        the book the person is in the middle of in the reader,
                    from profile.reading (engine/reading.js): the latest
                    saved place in a book not read to its end, as { id,
                    ch, para, at, href, line }, or null. href is the
                    reader's own address for the book, which opens it at
                    the saved place; line is "A ribbon marks your place in
                    the book you are reading."
     trophies       the trophies the shelf holds: the achievements earned,
                    up to what the step's shelf has room for
     books          the books the step's library holds
   `accounts`: a ranked task is shown as itself (engine/missions.js
   missionsNow), as on the Missions page. */

import { STEPS, stepOf, typedOn } from "./quarters.js";
import { missionsNow } from "./missions.js";
import { localDayIso } from "../util/format.js";
import { kindBests } from "./test-rules.js";
import { isOutsideLibrarySlug } from "./book-structure.js";
import { ruleText } from "../util/speed-unit.js";

/* "60-second test", "25-word test". */
export const bestName = (mode, length) => (mode === "time" ? `${length}-second test` : `${length}-word test`);

/* The book in progress in the reader: the latest place saved in a book
   not read to its end. A book that has a read mark is finished, and a
   place in a story, a poem or a page of the web is not a book on the
   library shelf. */
function readingNow(p) {
  const map = p.reading && typeof p.reading === "object" && !Array.isArray(p.reading) ? p.reading : {};
  let best = null;
  for (const [k, r] of Object.entries(map)) {
    if (!k.startsWith("book:") || !r || typeof r !== "object" || (typeof r.done === "string" && r.done)) continue;
    const id = k.slice(5);
    if (!/^[a-z0-9-]{1,80}$/.test(id) || isOutsideLibrarySlug(id) || typeof r.at !== "string" || !r.at) continue;
    if (!Number.isInteger(r.para) || r.para < 0) continue;
    if (!best || r.at > best.at) best = { id, ch: Number.isInteger(r.ch) && r.ch >= 0 ? r.ch : 0, para: r.para, at: r.at };
  }
  return best && { ...best, href: `/read/?book=${best.id}&zen=1`, line: "A ribbon marks your place in the book you are reading." };
}

export function roomState(profile, now = new Date(), { accounts = false } = {}) {
  const p = profile && typeof profile === "object" ? profile : {};
  const step = Math.max(1, stepOf(p));
  const st = STEPS[step - 1];
  const year = now.getFullYear(), mon = now.getMonth(), today = now.getDate();
  const length = new Date(year, mon + 1, 0).getDate();
  const first = (new Date(year, mon, 1).getDay() + 6) % 7;
  const daysThisMonth = [];
  for (let d = 1; d <= Math.min(length, today); d++) if (typedOn(p, localDayIso(new Date(year, mon, d)))) daysThisMonth.push(d);
  let mission = null;
  try {
    const m = missionsNow(p, now, { accounts }).daily;
    const tasks = m.tasks.map((t) => ({ text: t.text, met: !!t.met }));
    const tasksDone = tasks.filter((t) => t.met).length;
    const complete = !!m.done;
    mission = {
      id: m.id, tasks, tasksDone, tasksTotal: tasks.length, complete,
      line: complete ? "Today's mission: done." : `Today's mission: ${tasksDone} of ${tasks.length} done.`,
    };
  } catch { mission = null; }
  const ach = Array.isArray(p.achievements) ? p.achievements.filter((x) => typeof x === "string").length : 0;
  const unit = p.preferences && p.preferences.speedUnit;
  const bests = kindBests(p.testBests).map((b) => {
    const name = bestName(b.mode, b.length);
    return { key: b.key, mode: b.mode, length: b.length, wpm: b.wpm, name, line: `Your best is ${ruleText(b.wpm, unit)} in the ${name}.` };
  });
  return {
    step, month: { year, month: mon, first, length }, daysThisMonth, practicedToday: daysThisMonth.includes(today),
    mission, bests, reading: readingNow(p), trophies: Math.min(st.trophies, ach), books: st.books,
  };
}
