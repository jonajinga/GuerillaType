/* The topic "Games" of the guide (plans/guide-wiki.md, section 2). One file a topic: its writer
   edits only this file and the articles it names. An article is
   { slug, title, part?, accounts?, summary?, asks?, covers?, also?, open? }; the
   fields are read and checked by src/_data/guideWiki.js (see its top). */
export default {
  id: "games",
  title: "Games",
  line: "The typing games, and why they are here.",
  groups: [
    { title: "Games", articles: [
      { slug: "games", title: "Games",
        summary: "The typing games, how each is played, and how a round is counted.",
        asks: ["typing games", "do games count toward my level", "play a game", "game modes", "how do I play Catch the Word", "game personal best"] },
    ] },
  ],
};
