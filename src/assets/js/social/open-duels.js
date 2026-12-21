/* Open duels (release 97): the rules the account service and the site
   share (workers/api/src/social/open-duels.ts). An open duel lasts
   OPEN_DAYS days (the owner's answer Q12); until December 16, 2026 one maker could have MAX_OPEN
   at a time. Its code is an invite's (social/invites.js), XXXX-XXXX,
   and its link is /d/<code>. */
export const OPEN_DAYS = 7;
export const MAX_OPEN = 3;
export const duelUrl = (code, origin = typeof location !== "undefined" ? location.origin : "https://guerillatype.com") => `${String(origin).replace(/\/$/, "")}/d/${code}`;

/* A standing duel (release 477, D10; plans/duels-and-live-races.md): one for
   each person and test length, on their personal best, that never closes.
   `speed` is the speed already written in the viewer's unit ("112 wpm"). */
export const standingTitle = (d, speed) => `Beat ${speed} on ${Number(d && d.words) || 25} words`;
/* "Beaten 2/14": the takers who were faster, of those who took it; with no
   taker, it says so and shows no fraction. */
export const beatenText = (d) => {
  const takers = Math.max(0, Math.floor(Number(d && d.takers)) || 0);
  if (!takers) return "No one has taken it yet.";
  const beaten = Math.min(takers, Math.max(0, Math.floor(Number(d && d.beaten)) || 0));
  return `Beaten ${beaten}/${takers}`;
};
