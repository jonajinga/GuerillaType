/* One topic of the guide (src/guide-topic.md). */
export default {
  eleventyComputed: {
    title: (d) => d.topic.title,
    description: (d) => d.topic.line,
    metaTitle: (d) => `Guide topic: ${d.topic.title}`.length <= 45 ? `Guide topic: ${d.topic.title}` : d.topic.title,
    metaDescription: (d) => `${d.topic.title}, a topic in the guide to GuerillaType: ${d.topic.line.charAt(0).toLowerCase()}${d.topic.line.slice(1)}`,
    crumbs: () => [{ label: "Guide", href: "/guide/" }],
  },
};
