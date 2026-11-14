/* /ranked/ exists only in builds with accounts: a ranked run is typed
   against a text the account service picks, and a build without
   accounts talks to no service (src/leaderboards.11tydata.js says the
   same for the boards). /practice/?ranked=<board> still answers in such
   a build, and says ranked runs are not available there. */
import site from "./_data/site.js";

const on = !!site.accounts.enabled;

export default {
  permalink: on ? "/ranked/" : false,
  eleventyExcludeFromCollections: !on,
};
