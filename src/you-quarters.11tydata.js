/* Your room's address while the room is put away (site.quarters.shown
   false; put away on December 20, 2026). The page still answers, with a
   line that it is away and a link to You. It is out of the sitemap (and so
   out of the Markdown copies and the IndexNow list) and carries noindex,
   and the site search and the menus do not list it (src/_data/navigation.js
   leaves it out). The head's description is the page's own line in
   src/_data/pageMeta.json while the room is shown; the line moved here so
   it can change with the switch. */
export default {
  eleventyComputed: {
    noindex: (data) => !data.site.quarters.shown,
    description: (data) => (data.site.quarters.shown
      ? "A place of your own that grows in five steps as you practice, furnished with things you buy with GuerillaCoin."
      : "Your room is away for a while as I rework it. Everything you own stays yours."),
    metaDescription: (data) => (data.site.quarters.shown
      ? "Build a place of your own in five steps as you practice, and furnish it with things you buy with GuerillaCoin."
      : "Your room is away for a while as I rework it. Everything you own stays yours."),
  },
};
