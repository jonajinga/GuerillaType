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

/* A guide article, a group or a control of Settings marked `help` is in
   this build only when the guide is. */
export const helpShows = (x, accounts) => !x || !x.help || helpOn(accounts);
