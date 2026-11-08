/* /leaderboards/ exists only in builds with accounts.

   The boards are kept by the account service (workers/api), and a
   build without accounts has no service to ask. A page there could only
   say "not available", and the copy gate (scripts/check-share-copy.mjs)
   rightly forbids a build without accounts from talking about an account
   service at all. So the page is not built: no file, no entry in the
   sitemap or the search index, no menu link (src/_data/navigation.js makes
   the same test). /practice/?ranked=<board> still answers in such a
   build, and says ranked runs are not available there.

   Read from site.js rather than from process.env directly, so the one
   switch (GT_ACCOUNTS=1) stays defined in one place. */
import site from "./_data/site.js";

const on = !!site.accounts.enabled;

export default {
  permalink: on ? "/leaderboards/" : false,
  eleventyExcludeFromCollections: !on,
};
