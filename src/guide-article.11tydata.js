/* The guide's article pages (src/guide-article.md): the page's own
   words and the trail above it, from the article src/_data/guideWiki.js
   names. */
export default {
  eleventyComputed: {
    title: (d) => d.article.title,
    description: (d) => d.article.description,
    metaTitle: (d) => d.article.metaTitle,
    metaDescription: (d) => d.article.description,
    /* An article with no section under its title has nothing for "On this
       page" to list, so it is one plain column (layouts/article.njk). */
    noToc: (d) => d.article.sections === 0,
    crumbs: (d) => [{ label: "Guide", href: "/guide/" }, { label: d.article.topic.title, href: d.article.topic.url }],
  },
};
