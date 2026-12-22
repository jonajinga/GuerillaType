/* The mission log in Stats (release 223; plans/missions.md, M1, item 4):
   the missions done, the longest run of daily missions and the campaigns
   finished, then each month's missions, newest first. A record, not a
   pressure. Counted as the coins are (engine/depot.js, missionLog: the
   missions counted from the profile and those banked), so it follows a
   profile through sync as its coins do. */
import { missionLog } from "../engine/depot.js";
import { htmlEscape } from "../util/dom.js";

const n = (v) => Number(v).toLocaleString("en-US");
const plural = (v, one, many) => `${n(v)} ${v === 1 ? one : many}`;
const monthName = (key) => { const [y, m] = key.split("-").map(Number); return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" }); };
/* "12 missions: 9 daily, 2 weekly and 1 monthly", and its campaigns. */
function monthLine(r) {
  const parts = [["daily", "daily"], ["weekly", "weekly"], ["monthly", "monthly"], ["annual", "the year's"]].filter(([k]) => r[k]).map(([k, w]) => `${n(r[k])} ${w}`);
  const list = parts.length > 2 ? `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}` : parts.join(" and ");
  return [r.total ? list : "", r.campaign ? plural(r.campaign, "campaign", "campaigns") : ""].filter(Boolean).join("; ");
}

export function paintMissionLog(profile, now = new Date()) {
  const box = document.getElementById("mission-log-tiles");
  if (!box) return;
  const log = missionLog(profile, now);
  const set = (k, v) => { const el = box.querySelector(`[data-mlog="${k}"]`); if (el && el.textContent !== v) el.textContent = v; };
  set("total", n(log.total));
  set("longest", log.longest ? plural(log.longest, "day", "days") : "None");
  set("campaigns", n(log.campaigns));
  const months = document.getElementById("mission-log-months");
  const wrap = document.getElementById("mission-log-months-box");
  if (!months || !wrap) return;
  const rows = log.months.slice(0, 12);
  months.innerHTML = rows.map((r) => `<li><div class="glist__row"><span class="glist__label">${htmlEscape(monthName(r.month))}<span class="glist__sub">${htmlEscape(monthLine(r))}</span></span><span class="glist__value">${htmlEscape(plural(r.total, "mission", "missions"))}</span></div></li>`).join("");
  wrap.hidden = !rows.length;
}
