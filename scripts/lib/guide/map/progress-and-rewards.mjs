/* The topic "Progress and rewards" of the guide (plans/guide-wiki.md, section 2). One file a topic: its writer
   edits only this file and the articles it names. An article is
   { slug, title, part?, accounts?, summary?, asks?, covers?, also?, open? }; the
   fields are read and checked by src/_data/guideWiki.js (see its top). */
export default {
  id: "progress-and-rewards",
  title: "Progress and rewards",
  line: "What practice earns, and where it shows.",
  groups: [
    { title: "Levels", articles: [
      { slug: "xp-and-levels", title: "XP and levels",
        summary: "How a run earns XP, what a level and a rank are, and what does not count.",
        asks: ["how do I level up", "what is XP", "what rank am I", "ranks and levels", "why did I not get XP"] },
      { slug: "service", title: "Service" },
    ] },
    { title: "Missions and coins", articles: [
      { slug: "missions", title: "Missions",
        summary: "The daily, weekly, monthly and yearly missions, campaigns, and how they are counted.",
        asks: ["daily mission", "weekly campaign", "swap a mission", "what counts toward a mission", "mission reward"] },
      { slug: "guerillacoin", title: "GuerillaCoin", part: "supply-depot.md",
        summary: "What coins are, how they are earned, and where they go.",
        asks: ["how do I get coins", "buy coins", "supply drop", "what can I spend coins on", "sell back gear", "supply depot"],
        also: ["missions", "xp-and-levels"],
        open: [{ label: "Open the Supply Depot", href: "/you/depot/" }, { label: "Open your missions", href: "/you/missions/" }] },
    ] },
  ],
};
