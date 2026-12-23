/* The summary a kept place owes after a run (classes, release 75;
   families, release 70), sent on social/send-soon.js's times: soon after
   the runs, at once when the work set has just been done, and when the
   page is closed or put away, so a pupil who leaves at once still reaches
   the teacher. main.js mounts it only when this browser keeps a place. */

import { getActive } from "../profiles.js";
import { sender, soon } from "./send-soon.js";
import { workDone } from "./classes.js";

const PLACES = { class: () => import("./class-place.js"), family: () => import("./family-place.js") };
/* A refusal is not sent again: the same words would get the same answer.
   These three are only "not yet". */
const LATER = [408, 425, 429];

/* `from` is where each kind's module comes from (a test passes its own). */
export function mountPlaceSends(names, from = PLACES) {
  const places = names.map((name) => {
    const it = { name, m: null, told: null };
    /* Fetched now: a page being closed can fetch nothing more, and the
       work already done must be known before the next run. */
    const load = () => from[name]().then(async (m) => { await m.load(); return (it.m = m); });
    /* The id of the work set, when this profile has done it. */
    it.done = () => {
      const w = it.m && (it.m.keptPlace() || {}).work;
      return w && workDone(w.work, w.at, getActive()) ? w.id : null;
    };
    sender({
      name, load,
      send: async (keepalive) => {
        const m = it.m || (await load());
        try { await m.sendSummary(keepalive); }
        catch (e) { if (!(e && e.status >= 400 && e.status < 500 && !LATER.includes(e.status))) throw e; }
      },
    });
    load().then(() => { it.told = it.done(); }).catch(() => {});
    return it;
  });
  window.addEventListener("gt:run-recorded", () => {
    for (const it of places) {
      const done = it.done();
      soon(it.name, { now: !!done && done !== it.told });
      it.told = done || it.told;
    }
  });
}
