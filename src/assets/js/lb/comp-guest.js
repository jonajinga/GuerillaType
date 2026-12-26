/* A guest in a competition (plans/competing.md, release 6): what this
   browser keeps for someone with no account, by the competition's code.
   The token says to the service that this is the same guest; the
   codename is the one made for the visit; `best` is the guest's best
   points on each text, so the page knows the next text. Nothing here is
   an account, and Delete everything takes it with the rest of the
   browser's storage. A competition is kept for 30 days past its end, so
   a note older than 40 days is dropped. */

const KEY = "gt:comp-guest";
const KEPT_MS = 40 * 86400000;

function all() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "{}");
    return o && typeof o === "object" && !Array.isArray(o) ? o : {};
  } catch { return {}; }
}

/* { token, handle, best } for this competition, or null. */
export function guestOf(code) {
  const g = all()[code];
  return g && typeof g.token === "string" && typeof g.handle === "string" ? { token: g.token, handle: g.handle, best: g.best && typeof g.best === "object" ? g.best : {} } : null;
}

export function keepGuest(code, patch) {
  try {
    const o = all(), now = Date.now();
    for (const k of Object.keys(o)) if (!(now - Number(o[k] && o[k].at) < KEPT_MS)) delete o[k];
    o[code] = { ...(o[code] || {}), ...patch, at: now };
    localStorage.setItem(KEY, JSON.stringify(o));
  } catch { /* no storage: the guest is new at each text */ }
}

/* Past the day's free count from one network the service asks for the
   contact form's check first (error "challenge"). `ask(check)` is asked
   once without it; when the service asks, the check is drawn in `box`
   (util/person-check.js) and `ask` is asked again with its answer. A
   check nobody answers in two minutes is a refusal, and the service's
   own words say what happened. */
export async function withCheck(ask, box, siteKey, say) {
  try { return await ask(""); } catch (e) {
    if (!e || e.code !== "challenge" || !box) throw e;
    if (say) say("There is one quick check first.");
    const check = (await import("../util/person-check.js")).personCheck(box, siteKey || "");
    let token = await check.token();
    for (let i = 0; i < 110 && !token && check.asking; i++) token = await check.token();
    return ask(token);
  }
}
