/* The topic "Rules and modifiers" of the guide (plans/guide-wiki.md, section 2). One file a topic: its writer
   edits only this file and the articles it names. An article is
   { slug, title, part?, accounts?, summary?, asks?, covers?, also?, open? }; the
   fields are read and checked by src/_data/guideWiki.js (see its top). */
export default {
  id: "rules-and-modifiers",
  title: "Rules and modifiers",
  line: "How strict a test is, and the twists you can add to it.",
  groups: [
    { title: "Rules and modifiers", articles: [
      { slug: "test-behavior", title: "Test behavior" },
      { slug: "test-modifiers", title: "Test modifiers" },
    ] },
  ],
};
