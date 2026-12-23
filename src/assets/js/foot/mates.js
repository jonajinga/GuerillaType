/* The friends who may sit at the fire (foot/mine.js; plans/footer.md, C7).

   Nothing is asked of the account service for the camp. When a page of the
   site reads your friends (net/social-api.js, getFriends), up to two
   pictures are kept for this tab: of people who follow you back and whose
   public page is on. The service would send any friend's picture; the camp
   asks for the friend's own yes to being seen. No codename is kept, and the list goes with the tab or with the
   account. */
import { readSessionCache } from "../util/session-cache.js";

const KEY = "gt:foot-mates", MATES = 2;
const me = () => { const s = readSessionCache(); return (s && s.user && s.user.handle) || ""; };

export function keepMates(answer) {
  try {
    const pics = ((answer && answer.following) || []).filter((f) => f && f.mutual && f.public && typeof f.pic === "string" && f.pic.startsWith("m:")).map((f) => f.pic).slice(0, MATES);
    if (pics.length && me()) sessionStorage.setItem(KEY, JSON.stringify({ me: me(), pics })); else sessionStorage.removeItem(KEY);
  } catch { /* no storage: nobody sits down */ }
  return answer;
}
export function matesKept() {
  try { const k = JSON.parse(sessionStorage.getItem(KEY) || "null"); return k && k.me && k.me === me() && Array.isArray(k.pics) ? k.pics.slice(0, MATES) : []; } catch { return []; }
}
