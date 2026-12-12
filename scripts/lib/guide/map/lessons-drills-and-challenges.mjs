/* The topic "Lessons, drills, and challenges" of the guide (plans/guide-wiki.md, section 2). One file a topic: its writer
   edits only this file and the articles it names. An article is
   { slug, title, part?, accounts?, summary?, asks?, covers?, also?, open? }; the
   fields are read and checked by src/_data/guideWiki.js (see its top). */
export default {
  id: "lessons-drills-and-challenges",
  title: "Lessons, drills, and challenges",
  line: "The course, and the short work around it.",
  groups: [
    { title: "Learn", articles: [
      { slug: "lessons", title: "Lessons" },
      { slug: "drills", title: "Drills" },
      { slug: "challenges", title: "Challenges" },
    ] },
  ],
};
