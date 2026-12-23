/* The kept rank, between this browser and the account service
   (engine/rank.js; workers/api/src/social/ranks.ts).

   A rank is earned and kept. Without an account it lives in the open
   profile (`skill.kept`) and nowhere else. Signed in, the profile still
   holds it, and after each sync cycle (gt:synced) this browser sends its
   rank and counts (PUT /me/rank) and takes back the folded one: the
   higher rank, the larger counts. So a rank a ranked run earned on the
   server reaches every device, and a rank typed on this device reaches
   the codename other people see. Nothing is ever lowered: the fold only
   takes the larger of each number.

   account.js loads this module only while somebody is signed in. A send
   is made only when the rank or its counts changed since the last one,
   or every ten minutes at most, so a quiet page costs nothing. */

import { getActive, updateActive } from "../profiles.js";
import { cleanKept, mergeKept, keptHasData } from "../engine/rank.js";
import { readSessionCache } from "../util/session-cache.js";
import { SENT_KEY } from "./own-standing.js";
import { speaks, SPEAKS_EVENT } from "./speaks.js";

const EVERY = 10 * 60 * 1000;
let user = null;
let timer = 0;
let busy = false;
let last = { id: "", json: "", at: 0 };

/* The last send outlives the page, for this visit (sessionStorage): each
   page used to start with nothing sent and send an unchanged rank again,
   once a page. It names the account, so another account signed in later
   in the same tab sends its own. */
function readSent(uid) {
  try {
    const s = JSON.parse(sessionStorage.getItem(SENT_KEY) || "null");
    if (s && s.u === uid && typeof s.id === "string" && typeof s.json === "string" && Number.isFinite(s.at)) return { id: s.id, json: s.json, at: s.at, provenNo: s.provenNo, showsAt: s.showsAt };
  } catch { /* storage closed: send as before */ }
  return { id: "", json: "", at: 0 };
}
function writeSent() {
  try { if (user) sessionStorage.setItem(SENT_KEY, JSON.stringify({ u: user.id, ...last })); } catch { /* storage closed */ }
}

export async function exchangeNow() {
  if (!user || busy) return null;
  const s = readSessionCache();
  if (!s || !s.user || s.user.id !== user.id) return null;
  /* The account's rank is not the rank of a profile that does not speak
     for it, either way. */
  if (speaks() !== "yes") return null;
  busy = true;
  try {
    const p = getActive();
    if (!p || !p.id) return null;
    const mine = cleanKept(p.skill && p.skill.kept);
    const json = JSON.stringify(mine);
    if (last.id === p.id && last.json === json && Date.now() - last.at < EVERY) return null;
    const api = await import("../net/api.js");
    const res = await api.putMyRank(mine);
    /* The rank ranked runs earned and the day others see this one
       (social/own-standing.js) come back with the fold. */
    last = { id: p.id, json, at: Date.now(), provenNo: res && res.provenNo, showsAt: res ? res.showsAt : undefined };
    writeSent();
    if (!res || typeof res !== "object") return null;
    const merged = mergeKept(mine, { n: res.rankNo, held: res.held });
    if (JSON.stringify(merged) === json || !keptHasData(merged)) return merged;
    /* The service's rank is higher: keep it in the profile, which syncs
       it to the other devices as well. */
    updateActive((q) => {
      q.skill = q.skill && typeof q.skill === "object" ? q.skill : { tracks: {}, days: {}, peak: 0 };
      q.skill.kept = mergeKept(q.skill.kept, merged);
      return q;
    }, { id: p.id });
    last.json = JSON.stringify(merged);
    writeSent();
    return merged;
  } catch {
    return null; /* offline, or a service from before this: the next cycle tries again */
  } finally {
    busy = false;
  }
}

function soon() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { timer = 0; exchangeNow(); }, 2500);
}

export function startKeptRank(u) {
  const first = !user;
  user = u && u.id ? u : null;
  if (!user) return;
  last = readSent(user.id);
  if (first) { window.addEventListener("gt:synced", soon); window.addEventListener(SPEAKS_EVENT, soon); }
  soon();
}

export function stopKeptRank() {
  user = null;
  if (timer) { clearTimeout(timer); timer = 0; }
  window.removeEventListener("gt:synced", soon);
  window.removeEventListener(SPEAKS_EVENT, soon);
}
