/* /totals/ exists only in builds with accounts: its numbers come from the
   account service (workers/api, src/totals), and a build without
   accounts talks to no service (src/leaderboards.11tydata.js says the
   same for the boards). */
import site from "./_data/site.js";

const on = !!site.accounts.enabled;

export default {
  permalink: on ? "/totals/" : false,
  eleventyExcludeFromCollections: !on,
};
