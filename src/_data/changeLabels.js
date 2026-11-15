/* The labels of What's new (release 42, plans/board.md), one fixed list,
   and the three kinds of change. The board (release 47) shares the
   labels: an idea or a problem there carries the same ones, so a post
   set to Live and its changelog entry are filed alike.

   Each entry in src/changelog/ names its labels by id, in front matter
   (labels: [lessons, settings]); the page filters by them and shows each
   by its name. A label that no entry of the build uses is not offered as
   a filter. Each line of an entry starts with a kind's name and a colon
   ("- New: ..."). scripts/check-changelog.mjs holds every entry to both
   lists.

   Add a label only when a kind of change has no home here, and never
   rename an id: the address of a filtered page carries it
   (/changelog/?label=stats). */
export default {
  labels: [
    { id: "typing-test", name: "Typing test" },
    { id: "lessons", name: "Lessons and training" },
    { id: "library", name: "Library" },
    { id: "your-texts", name: "Your texts" },
    { id: "languages", name: "Languages and layouts" },
    { id: "stats", name: "Stats" },
    { id: "games", name: "Games" },
    { id: "compete", name: "Compete" },
    { id: "friends", name: "Friends" },
    { id: "profiles", name: "You and your profile" },
    { id: "settings", name: "Settings" },
    { id: "look-and-sound", name: "Look and sound" },
    { id: "accessibility", name: "Accessibility" },
    { id: "sharing", name: "Sharing" },
    { id: "help", name: "Help and contact" },
  ],
  kinds: [
    { id: "new", name: "New" },
    { id: "better", name: "Better" },
    { id: "fixed", name: "Fixed" },
  ],
};
