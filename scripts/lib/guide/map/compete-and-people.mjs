/* The topic "Compete and people" of the guide (plans/guide-wiki.md, section 2). One file a topic: its writer
   edits only this file and the articles it names. An article is
   { slug, title, part?, accounts?, summary?, asks?, covers?, also?, open? }; the
   fields are read and checked by src/_data/guideWiki.js (see its top). */
export default {
  id: "compete-and-people",
  title: "Compete and people",
  line: "Boards, duels, friends, and camps.",
  accounts: true,
  groups: [
    { title: "Accounts", articles: [
      { slug: "accounts", title: "Accounts, leaderboards and public profiles", part: "accounts-leaderboards-and-public-profiles.md", accounts: true },
    ] },
  ],
};
