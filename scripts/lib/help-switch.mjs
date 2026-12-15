/* Ask the guide's switch (src/_data/site.js, help.shown; the owner,
   December 15, 2026, put it away). Ask the guide and Talk with the
   founder are in a build only when the switch is on and the build has
   accounts.

   For node code that knows its build from GT_ACCOUNTS (the guide's
   readers in scripts/lib/guide/, src/_data/), helpOn(). For a gate that
   reads a built site, helpInBuilt(html): the build writes
   <meta name="gt-help" content="on"> in every page's head when the guide
   is in it (layouts/base.njk). */
import site from "../../src/_data/site.js";

export const HELP_SHOWN = !!(site.help && site.help.shown);
export const helpOn = (accounts = process.env.GT_ACCOUNTS === "1") => HELP_SHOWN && !!accounts;
export const helpInBuilt = (html) => /<meta\s+name="?gt-help"?\s+content="?on"?/.test(String(html || ""));

/* Ask the coach's switch (site.coach.ask; put away on December 15, 2026),
   read the same two ways: <meta name="gt-coach-ask" content="on">. */
export const COACH_ASK = !!(site.coach && site.coach.ask);
export const coachAskOn = (accounts = process.env.GT_ACCOUNTS === "1") => COACH_ASK && !!accounts;
export const coachAskInBuilt = (html) => /<meta\s+name="?gt-coach-ask"?\s+content="?on"?/.test(String(html || ""));

/* A guide article, a group or a control of Settings marked `help` is in
   this build only when the guide is; one marked `coachAsk` only when
   Ask the coach is. */
export const helpShows = (x, accounts) => !x || ((!x.help || helpOn(accounts)) && (!x.coachAsk || coachAskOn(accounts)));
