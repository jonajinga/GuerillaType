/* The topic "Start here" of the guide (plans/guide-wiki.md, section 2). One file a topic: its writer
   edits only this file and the articles it names. An article is
   { slug, title, part?, accounts?, summary?, asks?, covers?, also?, open? }; the
   fields are read and checked by src/_data/guideWiki.js (see its top). */
export default {
  id: "start-here",
  title: "Start here",
  line: "The first ten minutes, and what the site is.",
  groups: [
    { title: "First steps", articles: [
      { slug: "quick-start", title: "Quick start" },
      { slug: "new-to-touch-typing", title: "New to touch typing" },
      { slug: "where-to-go-next", title: "Where to go next" },
    ] },
    { title: "About the site", articles: [
      { slug: "about", title: "About this site" },
    ] },
  ],
};
