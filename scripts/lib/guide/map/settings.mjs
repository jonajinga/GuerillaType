/* The topic "Settings" of the guide (plans/guide-wiki.md, section 2). One file a topic: its writer
   edits only this file and the articles it names. An article is
   { slug, title, part?, accounts?, summary?, asks?, covers?, also?, open? }; the
   fields are read and checked by src/_data/guideWiki.js (see its top). */
export default {
  id: "settings",
  title: "Settings",
  line: "Every setting, group by group.",
  groups: [
    { title: "Settings", articles: [
      { slug: "settings", title: "Settings" },
    ] },
  ],
};
