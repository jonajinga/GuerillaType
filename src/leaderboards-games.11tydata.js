/* /leaderboards/games/ exists only in builds with accounts, like the
   leaderboards (src/leaderboards.11tydata.js): the game boards are kept
   by the account service, and a build without accounts talks to none. */
import site from "./_data/site.js";

const on = !!site.accounts.enabled;

export default {
  permalink: on ? "/leaderboards/games/" : false,
  eleventyExcludeFromCollections: !on,
};
