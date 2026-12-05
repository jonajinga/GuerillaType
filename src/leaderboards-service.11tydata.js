/* /leaderboards/service/ exists only in builds with accounts, like the
   leaderboards (src/leaderboards.11tydata.js): the board is kept by the
   account service, and a build without accounts talks to none. Without
   accounts, Service lives in Stats (stats/service-view.js). */
import site from "./_data/site.js";

const on = !!site.accounts.enabled;

export default {
  permalink: on ? "/leaderboards/service/" : false,
  eleventyExcludeFromCollections: !on,
};
