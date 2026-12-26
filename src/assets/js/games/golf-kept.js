/* What this browser keeps of a golf match (games/golf-match.js), by the
   match's code:
     token, handle, note   a guest's, as the account service gave them
     seed, others          the holes, and the balls that lie on them
     round                 a round broken off: { log, ms }
     card                  a round played and not yet sent: { log, claimed }
   Nothing here is an account, and Delete everything takes it with the rest.
   A match is swept 30 days after its seven, so a note older than 40 is
   dropped. */
const KEY = "gt:golf-match";
const KEPT_MS = 40 * 86400000;

function all() {
  try { const o = JSON.parse(localStorage.getItem(KEY) || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch { return {}; }
}
export const keptOf = (code) => { const k = all()[code]; return k && typeof k === "object" ? k : {}; };
/* A value of undefined takes that part out. True when it was kept. */
export function keep(code, patch) {
  try {
    const o = all(), now = Date.now();
    for (const k of Object.keys(o)) if (!(now - Number(o[k] && o[k].at) < KEPT_MS)) delete o[k];
    o[code] = { ...(o[code] || {}), ...patch, at: now };
    localStorage.setItem(KEY, JSON.stringify(o));
    return true;
  } catch { return false; }
}
export function forget(code) { try { const o = all(); delete o[code]; localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* nothing is kept */ } }
