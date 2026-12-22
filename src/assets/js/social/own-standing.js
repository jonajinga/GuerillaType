/* What the account service last said of your own rank (PUT /me/rank;
   social/kept-rank-sync.js keeps the answer for this tab): the rank your
   ranked runs have earned, and, while others do not see your rank yet,
   the day they will. Signed out, or before the first answer, nothing. */
import { readSessionCache } from "../util/session-cache.js";

export const SENT_KEY = "tt:kept-rank-sent.v1";

/* { provenNo, showsAt }: showsAt is a time in ms, null while the service
   has yet to count enough typing, and undefined when nothing waits. */
export function ownStanding() {
  try {
    const s = readSessionCache(), k = JSON.parse(sessionStorage.getItem(SENT_KEY) || "null");
    if (!s || !s.user || !k || k.u !== s.user.id) return { provenNo: 0, showsAt: undefined };
    return { provenNo: Number(k.provenNo) || 0, showsAt: k.showsAt === null || Number.isFinite(k.showsAt) ? k.showsAt : undefined };
  } catch { return { provenNo: 0, showsAt: undefined }; }
}

/* "Your rank shows to others from December 30. A ranked run at its speed
   shows it sooner.", or "". */
export function waitLine({ provenNo, showsAt }, rankNo, now = Date.now()) {
  if (showsAt === undefined || provenNo >= rankNo || (showsAt !== null && showsAt <= now)) return "";
  if (showsAt === null) return "Your rank shows to others after five minutes of typing signed in.";
  const day = new Date(showsAt).toLocaleDateString("en-US", { month: "long", day: "numeric" });
  return `Your rank shows to others from ${day}. Ranked runs prove it sooner.`;
}
