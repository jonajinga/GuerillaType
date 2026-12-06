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
     trophies       the trophies the shelf holds: the achievements earned,
                    up to what the step's shelf has room for
     books          the books the step's library holds
   `accounts`: a ranked task is shown as itself (engine/missions.js
   missionsNow), as on the Missions page. */

import { STEPS, stepOf, typedOn } from "./quarters.js";
import { missionsNow } from "./missions.js";
import { localDayIso } from "../util/format.js";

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
  return {
    step, month: { year, month: mon, first, length }, daysThisMonth, practicedToday: daysThisMonth.includes(today),
    mission, trophies: Math.min(st.trophies, ach), books: st.books,
  };
}
