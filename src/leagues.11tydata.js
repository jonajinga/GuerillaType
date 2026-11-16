/* /leagues/ exists only in builds with accounts, like the leaderboards,
   the rating and Most improved: the leagues are placed and moved by the
   account service from ranked runs, and a build without accounts talks
   to none. */
import site from "./_data/site.js";

const on = !!site.accounts.enabled;

export default {
  permalink: on ? "/leagues/" : false,
  eleventyExcludeFromCollections: !on,
};
