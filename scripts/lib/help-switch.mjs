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
import frontPage from "../../src/_data/frontPage.js";
import { ROOMS_ON } from "./rooms-switch.mjs";

export const HELP_SHOWN = !!(site.help && site.help.shown);
export const helpOn = (accounts = process.env.GT_ACCOUNTS === "1") => HELP_SHOWN && !!accounts;
/* The minifier may write content before name, so a meta is read in either order. */
const metaOn = (name) => (html) => new RegExp(`<meta\\b(?=[^>]*\\bname=["']?${name}["'\\s>])(?=[^>]*\\bcontent=["']?on["'\\s>])[^>]*>`, "i").test(String(html || ""));
export const helpInBuilt = metaOn("gt-help");

/* Ask the coach's switch (site.coach.ask; put away on December 15, 2026),
   read the same two ways: <meta name="gt-coach-ask" content="on">. */
export const COACH_ASK = !!(site.coach && site.coach.ask);
export const coachAskOn = (accounts = process.env.GT_ACCOUNTS === "1") => COACH_ASK && !!accounts;
export const coachAskInBuilt = metaOn("gt-coach-ask");

/* Your room's switch (site.quarters.shown; put away on December 20,
   2026), in both builds: <meta name="gt-quarters" content="on">.
   GT_QUARTERS=1 builds with it shown. */
export const QUARTERS_SHOWN = !!(site.quarters && site.quarters.shown);
export const quartersOn = () => QUARTERS_SHOWN;
export const quartersInBuilt = metaOn("gt-quarters");

/* The Front page setting's switch (src/_data/frontPage.js), in both
   builds: <meta name="gt-front" content="on">. GT_FRONT=1 builds with it on. */
export const FRONT_ON = !!frontPage.on;
export const frontInBuilt = metaOn("gt-front");

/* A guide article, a group or a control of Settings marked `help` is in
   this build only when the guide is; one marked `coachAsk` only when
   Ask the coach is; one marked `quarters` only when Your room is;
   one marked `front` only when the Front page setting is;
   one marked `rooms` only when friends can play together (rooms-switch.mjs). */
export const helpShows = (x, accounts) => !x || ((!x.help || helpOn(accounts)) && (!x.coachAsk || coachAskOn(accounts)) && (!x.quarters || QUARTERS_SHOWN) && (!x.front || FRONT_ON) && (!x.rooms || ROOMS_ON));
