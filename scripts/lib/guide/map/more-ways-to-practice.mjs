/* The topic "More ways to practice" of the guide (plans/guide-wiki.md, section 2). One file a topic: its writer
   edits only this file and the articles it names. An article is
   { slug, title, part?, accounts?, summary?, asks?, covers?, also?, open? }; the
   fields are read and checked by src/_data/guideWiki.js (see its top). */
export default {
  id: "more-ways-to-practice",
  title: "More ways to practice",
  line: "Every mode beyond the plain test.",
  groups: [
    { title: "Modes", articles: [
      { slug: "dictation", title: "Dictation" },
      { slug: "dispatcher", title: "Dispatcher" },
      { slug: "more-modes", title: "More modes" },
      { slug: "endless-runs", title: "Endless runs" },
      { slug: "endurance", title: "Endurance" },
    ] },
  ],
};
