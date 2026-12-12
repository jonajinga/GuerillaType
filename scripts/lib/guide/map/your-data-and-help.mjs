/* The topic "Your data and help" of the guide (plans/guide-wiki.md, section 2). One file a topic: its writer
   edits only this file and the articles it names. An article is
   { slug, title, part?, accounts?, summary?, asks?, covers?, also?, open? }; the
   fields are read and checked by src/_data/guideWiki.js (see its top). */
export default {
  id: "your-data-and-help",
  title: "Your data and help",
  line: "Profiles, privacy, devices, and where to ask.",
  groups: [
    { title: "Your data", articles: [
      { slug: "profiles", title: "Profiles" },
      { slug: "privacy", title: "Privacy" },
    ] },
    { title: "Devices", articles: [
      { slug: "mobile", title: "Mobile" },
      { slug: "offline-and-installing", title: "Offline and installing" },
      { slug: "fullscreen", title: "Fullscreen" },
    ] },
    { title: "Finding things", articles: [
      { slug: "search", title: "Search" },
      { slug: "keyboard-shortcuts", title: "Keyboard shortcuts" },
    ] },
    { title: "Help", articles: [
      { slug: "contact-and-suggestions", title: "Contact and suggestions" },
      { slug: "ask-the-guide", title: "Ask the guide", accounts: true },
      { slug: "troubleshooting", title: "Troubleshooting" },
      { slug: "faq", title: "Questions and answers" },
    ] },
  ],
};
