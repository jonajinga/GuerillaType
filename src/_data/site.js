import { dataOrigin, dataVersion, HEAD_PICTURES_ON, HEAD_COATS_ON } from "../../lib/data-origin.js";
import { GAME_SOUNDS } from "../assets/js/games/sounds-on.js";
import { FLAG_WPM, WORKS_LONG_CAP, WORKS_SHORT_CAP, SESSIONS_CAP, MISSED_WORDS_CAP } from "../assets/js/engine/limits.js";
import { ROOMS_ON } from "../../scripts/lib/rooms-switch.mjs";
import { ROOM_SHOWN } from "../assets/js/util/quarters-switch.js";
const API = (process.env.GT_API_ORIGIN || "").trim().replace(/\/$/, "");
if (process.env.GT_ACCOUNTS === "1" && !API) {
  console.warn("[site] GT_ACCOUNTS=1 needs GT_API_ORIGIN: with no account service, sign-in cannot work.");
}
const site = {
  title: "GuerillaType",
  shortTitle: "GuerillaType",
  /* The tagline (the owner's decision of 14 November 2026). The
     description is the tagline and one plain sentence, so a search
     result still says what the site is. */
  tagline: "Power to the typists.",
  description: "Power to the typists. Lessons, tests, books, and games, free for everyone, with no account needed.",
  url: process.env.SITE_URL || "https://guerillatype.com",
  author: "GuerillaType contributors",
  language: "en",
  locale: "en_US",
  themeColor: "#F6F5F1",
  // Share card. PNG, not SVG: every major platform (X, Facebook,
  // LinkedIn, Slack, iMessage) refuses an SVG og:image and shows no
  // preview at all. The design is defaultCard() in lib/og/card.js; the
  // build rewrites the committed PNG whenever that design changes.
  ogImage: "/assets/img/og-default.png",
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: "GuerillaType. Power to the typists.",
  /* The games' sounds, held until the owner has heard them. */
  gameSounds: GAME_SOUNDS,
  /* Boss raid and Tug of War with friends (the service's PLAY_ON). */
  playRooms: ROOMS_ON,
  // Analytics, off unless the build is given GT_UMAMI_ID (the website id
  // from your own Umami account). A plain build of this repository
  // reports to no one: no script, no id, and the pages that describe the
  // counting leave those words out. Privacy-friendly, no cookie banner.
  umami: {
    enabled: !!(process.env.GT_UMAMI_ID || "").trim(),
    src: "https://cloud.umami.is/script.js",
    websiteId: (process.env.GT_UMAMI_ID || "").trim(),
  },
  /* People online (functions/api/online.js, lib/online/count.js): the
     home page shows "12 people online" above the footer's links, from Umami's count
     of visitors on the site now, and hides the line below `min`. The owner chose any size
     (November 24, 2026, F10), so `min` is 1: a real count of one or more shows. */
  online: { min: 1 },
  cloudflare: { enabled: false, token: "" },
  /* How many runs the stats page's speed trend draws. Its heading, the
     site map and the guide name this number, and the chart reads it
     from the page (data-runs on #trend-svg), so the four stay in step. */
  trendRuns: 100,
  /* The speed over which a run is flagged (engine/limits.js). */
  flagWpm: FLAG_WPM,
  /* How many works' typing totals a profile keeps (engine/limits.js):
     the guide names both. */
  worksLongCap: WORKS_LONG_CAP,
  worksShortCap: WORKS_SHORT_CAP,
  /* The runs a profile keeps in full, and the missed words it keeps
     (engine/limits.js): the guide names both (release 242). */
  sessionsCap: SESSIONS_CAP,
  missedWordsCap: MISSED_WORDS_CAP,
  /* The owner's handle on the site (22 November 2026): a generated
     handle, never a name, which the owner asked to show. The Dead Drop
     says "Send a note to <handle>." with it, and "Send a note to me."
     when it is empty. It is empty unless the build is given
     GT_OWNER_HANDLE, so a copy of this repository claims to be no one. */
  ownerHandle: (process.env.GT_OWNER_HANDLE || "").trim(),
  /* Optional accounts (sign-in and cross-device sync).

     OFF unless the build is given GT_ACCOUNTS=1. That keeps this site
     deployable on its own: the account API is a separate Worker
     (workers/api), and a build that advertised sign-in before that
     Worker was live would be offering something that does not work.
     With the flag off the built site has no account markup and loads no
     account code. Since release 46 it still names `api` for messages,
     which need no account: the contact form sends to it, You, then
     Messages and the desk read from it, and the reviews page and the
     thanks wall ask it what is published (src/assets/js/messages/).
     Nothing else asks it anything. Set GT_ACCOUNTS=1 in the Pages build
     environment once the Worker answers at `api`.

     GT_API_ORIGIN names the origin: the live service, or a local
     `wrangler dev`. It is empty unless given, which means this copy has
     no account service: no page sends or asks anything, and the
     contact page says it has no form. GT_ACCOUNTS=1 without an origin
     is a mistake (sign-in has nowhere to go), so the build says so. */
  /* The Assembly, the board of ideas and problems (the owner, 22
     November 2026): the one line under its heading, and its short form
     beside its row in You. Voting needs an account, so without accounts
     the line says "see" for "vote on". */
  assemblyLine: process.env.GT_ACCOUNTS === "1"
    ? "Suggest an idea, report a problem, and vote on what I build next."
    : "Suggest an idea, report a problem, and see what I build next.",
  assemblyShort: process.env.GT_ACCOUNTS === "1" ? "Suggest and vote" : "Suggest and report",
  /* Ask the guide and Talk with the founder (plans/live-help.md), the
     header's question-mark button and its panel, in the build with
     accounts only. Put away on December 15, 2026, at the owner's word:
     "I need you to hide the chat with the founder and ask the guide
     feature as soon as possible." With `shown` false, no page has the
     button, its panel, its Settings row, its guide articles or a word
     that sends anyone to them; all of it stays in the code, and setting
     `shown` back to true brings it all back. `on` is what the pages
     read: shown, and in the build with accounts. Gates read the same
     from <meta name="gt-help"> (layouts/base.njk), or through
     scripts/lib/help-switch.mjs. */
  help: {
    shown: false,
  },
  /* Ask the coach (release 433), the field on the Coach page that sends a
     question and a summary of your stats to the model provider, in the
     build with accounts only. Put away on December 15, 2026, at the
     owner's word: "I need you to turn off any part of the coach feature
     that uses my Claude API, and make sure they don't see that at all
     when I have it off." With `ask` false, no page has the field, its
     Settings row, its sheet of what is sent, or a word about asking the
     coach; the coach that runs on the device (its findings, the week's
     plan, Coaching on the results card) is untouched. The account
     service has its own switch (COACH_ON in workers/api/wrangler.jsonc).
     `askOn` is what the pages read: asked for, and in the build with
     accounts. Gates read <meta name="gt-coach-ask"> (layouts/base.njk). */
  coach: {
    ask: false,
  },
  /* Your room and the things for it (plans/quarters.md), in both builds.
     Put away on December 20, 2026, at the owner's word: "hiding the
     quarters and the quarters items from the shop while i fine tune it
     and keeping just the profile cosmetics and the keyboard
     customization." Pets go with it. With `shown` false, no page leads
     to Your room (its address says it is away for now), the Shop, Your
     items and Trades show no room things or pets, a public profile shows
     its trophies as a plain row in place of the room, and no guide
     article, line or mission sends anyone there. Nothing is deleted:
     what people own stays owned, sync and the account service keep it,
     and setting ROOM_SHOWN true (assets/js/util/quarters-switch.js, which
     the account service reads too) brings it all back. `on` is what
     the pages read. Gates read <meta name="gt-quarters"> (layouts/
     base.njk), or scripts/lib/help-switch.mjs; the browser reads the
     same meta through assets/js/util/quarters-switch.js.
     GT_QUARTERS=1 builds with it shown, to prove the switch. */
  quarters: {
    shown: ROOM_SHOWN || process.env.GT_QUARTERS === "1",
  },
  accounts: {
    enabled: process.env.GT_ACCOUNTS === "1",
    api: API,
  },
  /* The reading data's one base (lib/data-origin.js): the books'
     outlines and parts, the encyclopedia, the dictionary and the covers
     come from `origin` and their old paths, "" (this site) in every
     build but Cloudflare Pages', where it is the data host. `v` is the
     data files' version, added to their addresses as ?v=, read once the
     build has written them. Pages carry both in <meta name="gt-data">. */
  data: {
    origin: dataOrigin(),
    get v() { return dataVersion(); },
    /* Whether the heads' pictures for link previews are on the data host
       (lib/og/head-picture.js; scripts/head-pictures.mjs draws them and
       r2-sync sends them): a constant in lib/data-origin.js, and only in a
       build that names a data host. Otherwise a public profile's preview
       shows the site's card. */
    heads: HEAD_PICTURES_ON && !!dataOrigin(),
    /* And whether the heads in each coat are there as well. */
    coats: HEAD_PICTURES_ON && HEAD_COATS_ON && !!dataOrigin(),
  },
};

/* What the pages read: Ask the guide is in this build when it is shown
   and the build has accounts. */
site.help.on = site.help.shown && site.accounts.enabled;
site.coach.askOn = site.coach.ask && site.accounts.enabled;
/* Your room is in both builds, so `on` is `shown` alone. */
site.quarters.on = site.quarters.shown;

export default site;
