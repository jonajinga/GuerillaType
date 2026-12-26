/* Which of the account service's writing routes are the profile's: they
   say something of the person typing, so only a profile that speaks for
   the account sends them (social/speaks.js). Everything else that writes
   is the account's own business (signing in, settings, friends, messages,
   the keeping of profiles), whichever profile is open.

   "count": what a run earned or posts. While the choice is not settled it
            is kept in this browser and sent once it is.
   "act":   something begun by hand, or worked out again later. It waits a
            moment for the choice, and is refused without one.

   scripts/check-speaks.mjs reads every writing route of the service and
   fails when one is in neither list here nor its own list of the
   account's, so a new route has to say which it is. */

export const PROFILE_ROUTES = [
  ["POST", /^\/service\/run$/, "count"],
  ["POST", /^\/feed$/, "count"],
  ["PUT", /^\/(partner|rival)\/day$/, "count"],
  ["POST", /^\/lb\/(games\/|sequences\/)?submit$/, "count"],
  ["POST", /^\/lb\/(games\/|sequences\/)?ticket$/, "act"],
  ["PUT", /^\/me\/(picture|flag|worn|body|rank)$/, "act"],
  ["PUT", /^\/groups\/(time|reading\/progress)$/, "act"],
  ["PUT", /^\/together\/progress$/, "act"],
  ["POST", /^\/duels(\/standing|\/daily\/run|\/open\/[^/]+\/(run|rematch|accept|pass)|\/open|\/[^/]+\/(run|accept|rematch))?$/, "act"],
  ["POST", /^\/live\/(now(\/[^/]+\/wait)?|past\/[^/]+|again\/[^/]+|race|race\/[^/]+\/(run|ask))$/, "act"],
  ["POST", /^\/(group-races|bracket-matches|relays)\/[^/]+\/run$/, "act"],
  ["POST", /^\/groups\/[^/]+\/(race|bracket|relay|boss)$/, "act"],
  ["POST", /^\/play\/room(\/[^/]+\/ask)?$/, "act"],
  ["POST", /^\/inbox\/race$/, "act"],
  ["POST", /^\/trade(\/|$)/, "act"],
  ["POST", /^\/gifts(\/[^/]+\/(open|guess|thanks|name))?$/, "act"],
  ["POST", /^\/exchanges(\/[^/]+\/(join|draw|give))?$/, "act"],
  ["PUT", /^\/wishlist$/, "act"],
  ["POST", /^\/wishlist\/tell$/, "act"],
];

/* "count", "act", or null for the account's own. */
export function profileRoute(method, path) {
  const m = String(method || "GET").toUpperCase();
  if (m === "GET" || m === "HEAD") return null;
  const p = String(path).split("?")[0];
  const hit = PROFILE_ROUTES.find(([mm, re]) => mm === m && re.test(p));
  return hit ? hit[2] : null;
}
