/* The achievement families (plans/achievement-families.md, the
   owner's decisions of December 9, 2026), kept apart from
   engine/achievement-families.js so that a reader with no need of the
   catalog (the account service, engine/ribbons.js) loads nothing else.
   achievement-families.js re-exports all of it. */

/* The twelve families (Duels and races, release 545, has achievements only with accounts), in the order the page shows them, with the
   icon of each (src/assets/img/icons/). A group the list does not
   name is a fault the gate catches. */
export const FAMILIES = [
  { id: "speed", name: "Speed", icon: "gauge", groups: ["Speed", "Levels", "Bests"] },
  { id: "accuracy", name: "Accuracy", icon: "aim", groups: ["Accuracy", "Consistency"] },
  { id: "endurance", name: "Endurance", icon: "endurance", groups: ["Endurance"] },
  { id: "streaks", name: "Streaks and habits", icon: "flame", groups: ["Streaks", "Rituals", "Time of day", "Recovery"] },
  { id: "volume", name: "Volume", icon: "totals", groups: ["First steps", "Volume", "Time invested", "Time"] },
  { id: "lessons", name: "Lessons and drills", icon: "lessons", groups: ["Lessons", "Course stages", "Drills", "Practice"] },
  { id: "challenges", name: "Challenges", icon: "challenges", groups: ["Challenges"] },
  { id: "library", name: "Library", icon: "library", groups: ["Library", "Mastery", "Collections and pins"] },
  /* Duels and races (release 545; plans/races-more.md, change 10): the
     live races and duels of the build with accounts. Without accounts the
     family has no achievements, and the pages leave it out. */
  { id: "duels", name: "Duels and races", icon: "duels", groups: ["Duels and races"] },
  { id: "games", name: "Games", icon: "games", groups: ["Games", "Catch the Word", "Typing Race", "Boss Battle", "Punctuation Storm", "Star Shooter", "Typing Golf", "Skyline Guard", "Ciphers", "Fireworks", "Keep the Fire", "Star by Star", "World by World", "Off the Earth", "All Hands", "Coming to Light", "Ranked", "Word Stack", "Word Snake"] },
  { id: "exploration", name: "Exploration", icon: "discover", groups: ["Modes", "Variety", "Kinds of typing", "More modes", "Languages and layouts", "Rules and modifiers"] },
  { id: "special", name: "Special", icon: "sparkle", groups: ["Special"] },
];
const FAMILY_OF_GROUP = new Map(FAMILIES.flatMap((f) => f.groups.map((g) => [g, f.id])));
export const familyOfGroup = (group) => FAMILY_OF_GROUP.get(group) || null;
export const familyOfAchievement = (a) => familyOfGroup(a && a.group);

