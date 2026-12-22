/* /leaderboards/flags/ exists only in builds with accounts, like the
   leaderboards (src/leaderboards.11tydata.js): the Flags board is a read
   of the account service, and a build without accounts has none. */
import site from "./_data/site.js";

const on = !!site.accounts.enabled;

export default {
  permalink: on ? "/leaderboards/flags/" : false,
  eleventyExcludeFromCollections: !on,
};
