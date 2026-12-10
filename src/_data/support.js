/* Giving (plans/support.md; the owner's plan of November 29, 2026, and
   the rules of December 10, 2026, in CLAUDE.md).

   The one switch. Nothing about giving is built, linked, listed or shown
   anywhere on the site until both are true:

     1. `ADDRESS` holds the site's Ko-fi page (the owner will send it), and
     2. the build's date has reached `FIRST_CAMPAIGN`, Giving Tuesday 2027.

   With either missing, `on` is false and the build has no /support/ page,
   no thank you page, no banner, no appeal, no menu or footer row, no line
   on any page, no script or stylesheet for any of it, no sitemap or search
   entry, and nothing on the privacy page or the desk. check-support proves
   it by searching the whole built site.

   Once on, the always-on places (the page, the menu and footer rows, the
   lines on the home page, About, the Dead Drop, the Field Manual and The
   Wire) stay all year, and the campaign (the banner, the appeal, the
   Field Post's letter and the foot of The Wire) runs from Giving Tuesday
   to December 31 each year, by the visitor's own calendar, unless the
   owner opens or closes it from the desk. The date is read when the site
   is built, so the first campaign needs a build on or after November 30,
   2027 (any push that day).

   GT_SUPPORT_ADDRESS and GT_SUPPORT_TODAY override the two for a gate's
   build only (scripts/check-support.mjs). Nothing else sets them. */
/* Eleventy hands templates the default export only when it is the
   module's one export, so this file exports nothing else. */
import * as words from "../assets/support/words.js";
import { FIRST_CAMPAIGN } from "../assets/support/campaign.js";

const ADDRESS = "";

/* Only a Ko-fi page's own address is a gift link: anything else keeps the
   switch off rather than send people somewhere unexpected. */
const ADDRESS_RE = /^https:\/\/ko-fi\.com\/[A-Za-z0-9_]{2,64}\/?$/;

const address = process.env.GT_SUPPORT_ADDRESS ?? ADDRESS;
const today = process.env.GT_SUPPORT_TODAY || new Date().toISOString().slice(0, 10);
if (process.env.GT_SUPPORT_TODAY && !/^\d{4}-\d{2}-\d{2}$/.test(today)) throw new Error(`support: GT_SUPPORT_TODAY is "${today}"; write it as YYYY-MM-DD`);
if (address && !ADDRESS_RE.test(address)) throw new Error(`support: "${address}" is not a Ko-fi page's address (https://ko-fi.com/<name>)`);

const on = !!address && today >= FIRST_CAMPAIGN;

export default {
  on,
  /* Empty while off, so no page can print it by mistake. */
  address: on ? address.replace(/\/$/, "") : "",
  /* Ko-fi's page for a monthly gift is the same page; the person picks
     monthly there. */
  monthly: on ? address.replace(/\/$/, "") : "",
  firstCampaign: FIRST_CAMPAIGN,
  /* The build's date, for a gate: the browser decides the campaign by its
     own calendar. */
  today,
  words: on ? words : null,
};
