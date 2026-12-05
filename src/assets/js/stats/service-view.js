/* Service in Stats (release 276; engine/service.js): your service points
   this week, last week and all time, your last run's breakdown in plain
   words, and the next milestone with a bar. From the profile alone
   (profile.service, added up across devices by sync), so it is the same
   with accounts on or off, signed in or not. */
import { totalsOf, nextMilestone, breakdownText, pointsText, typedText as timeText, MILESTONE_COINS } from "../engine/service.js";

const n = (v) => Math.round(Number(v) || 0).toLocaleString("en-US");

/* The line over the bar: "1,800 service points to the next milestone
   (+20 coins)", or that the week's coins are all paid. */
export function nextText(points) {
  const m = nextMilestone(points);
  if (m.capped) return "This week's milestones are all paid. The next ones start Monday.";
  return `${pointsText(m.left)} to the next milestone (+${n(MILESTONE_COINS)} coins).`;
}

export function paintService(profile, nowMs = Date.now()) {
  const box = document.getElementById("service-tiles");
  if (!box) return;
  const t = totalsOf(profile, nowMs);
  const set = (k, v) => { const el = box.querySelector(`[data-svc="${k}"]`); if (el && el.textContent !== v) el.textContent = v; };
  set("week", pointsText(t.week.pts));
  set("weekSub", t.week.ms ? `${timeText(t.week.ms)} typed` : "");
  set("last", pointsText(t.last.pts));
  set("all", pointsText(t.all.pts));
  set("allSub", t.all.ms ? `${timeText(t.all.ms)} typed` : "");
  const last = profile && profile.serviceLast;
  set("run", last ? (last.why ? "None" : `+${n(last.points)}`) : "None yet");
  set("runSub", last ? breakdownText(last) : "");
  const next = document.getElementById("service-next");
  if (next) {
    const m = nextMilestone(t.week.pts);
    const text = next.querySelector("[data-svc-next]");
    const v = nextText(t.week.pts);
    if (text && text.textContent !== v) text.textContent = v;
    next.style.setProperty("--goal-share", String(m.pct / 100));
    next.toggleAttribute("data-met", m.capped);
  }
}
