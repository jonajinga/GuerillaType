/* /weekly-hour/ exists only in builds with accounts, like the
   leaderboards and Most improved (src/most-improved.11tydata.js): the
   hour's text and its board come from the account service, and a build
   without accounts talks to none. */
import site from "./_data/site.js";

const on = !!site.accounts.enabled;

export default {
  permalink: on ? "/weekly-hour/" : false,
  eleventyExcludeFromCollections: !on,
};
