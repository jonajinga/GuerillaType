/* Open duels (release 97): the rules the account service and the site
   share (workers/api/src/social/open-duels.ts). An open duel lasts
   OPEN_DAYS days (the owner's answer Q12); one maker can have MAX_OPEN
   at a time. Its code is an invite's (social/invites.js), XXXX-XXXX,
   and its link is /d/<code>. */
export const OPEN_DAYS = 7;
export const MAX_OPEN = 3;
export const duelUrl = (code, origin = "https://guerillatype.com") => `${String(origin).replace(/\/$/, "")}/d/${code}`;
