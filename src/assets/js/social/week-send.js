/* A camp member's week, sent after they type, wherever they type. It
   used to go only when the Camps page was opened, so a week typed
   elsewhere read "None yet" and was lost when the week turned. When it
   goes is social/send-soon.js's rule. main.js loads this signed in; it
   does nothing for someone this browser does not know to be in a camp
   (social/in-group.js). */
import { readSession } from "../auth/session.js";
import { getActive } from "../profiles.js";
import { memberWeek } from "./camps.js";
import { inGroupFor } from "./in-group.js";
import { sender, soon } from "./send-soon.js";

export function bootWeekSend() {
  const s = readSession();
  if (!s || !inGroupFor(s.user.id)) return;
  let api = null;
  const load = async () => { api ||= await import("../net/groups-api.js"); };
  sender({
    name: "camp",
    load,
    async send(keepalive) {
      /* No wait when it is loaded: a page being closed has no time. */
      if (!api) await load();
      try {
        await api.putWeekTime(memberWeek(getActive()), keepalive);
      } catch (e) {
        /* A profile that does not speak for the account owes nothing. */
        if (!e || e.code !== "speaks_not") throw e;
      }
    },
  });
  addEventListener("gt:run-recorded", () => soon("camp"));
}
