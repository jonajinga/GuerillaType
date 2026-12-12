/* The topic "Typing tests" of the guide (plans/guide-wiki.md, section 2). One file a topic: its writer
   edits only this file and the articles it names. An article is
   { slug, title, part?, accounts?, summary?, asks?, covers?, also?, open? }; the
   fields are read and checked by src/_data/guideWiki.js (see its top). */
export default {
  id: "typing-tests",
  title: "Typing tests",
  line: "The test on the first page, and what follows a run.",
  groups: [
    { title: "The test", articles: [
      { slug: "practice-modes", title: "Practice modes" },
      { slug: "sharing-a-run", title: "Sharing a run" },
      { slug: "tags-pins-and-favorites", title: "Tags, pins and favorites", part: "tags-presets-and-favorites.md" },
    ] },
  ],
};
