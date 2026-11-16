/* This week's time typed, in seconds, from the profile's daily record
   (engine/session-recorder.js), Monday to today on this device's own
   calendar. Groups (release 39, pages/groups-page.js) send it, and so
   does a pupil's summary for a class (release 75,
   stats/class-summary.js). Pure: no DOM. */

import { localDayIso } from "../util/format.js";

export function weekSecs(profile, now = new Date()) {
  const daily = (profile && profile.daily) || {};
  const back = (now.getDay() + 6) % 7;
  const monday = localDayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - back));
  const today = localDayIso(now);
  let ms = 0;
  for (const [day, d] of Object.entries(daily)) {
    if (day >= monday && day <= today && d && Number.isFinite(d.timeMs)) ms += Math.max(0, d.timeMs);
  }
  return Math.round(ms / 1000);
}
