/* The topic "Library and reading" of the guide (plans/guide-wiki.md, section 2). One file a topic: its writer
   edits only this file and the articles it names. An article is
   { slug, title, part?, accounts?, summary?, asks?, covers?, also?, open? }; the
   fields are read and checked by src/_data/guideWiki.js (see its top). */
export default {
  id: "library-and-reading",
  title: "Library and reading",
  line: "Books and every other text to type or read.",
  groups: [
    { title: "Long texts", articles: [
      { slug: "library", title: "Library" },
      { slug: "plays", title: "Plays" },
      { slug: "short-stories", title: "Short stories" },
      { slug: "speeches", title: "Speeches" },
      { slug: "wikipedia", title: "Wikipedia" },
      { slug: "1911-encyclopedia", title: "The 1911 encyclopedia", part: "encyclopedia.md" },
    ] },
    { title: "Short texts", articles: [
      { slug: "quotes-idioms-parables-and-poems", title: "Quotes, idioms, parables, and poems" },
      { slug: "songs", title: "Songs" },
      { slug: "rhymes-and-tongue-twisters", title: "Rhymes and tongue twisters" },
      { slug: "self-talk", title: "Self-talk" },
      { slug: "facts", title: "Facts" },
    ] },
    { title: "Reading", articles: [
      { slug: "reading", title: "Reading" },
    ] },
    { title: "Your own", articles: [
      { slug: "your-texts", title: "Your texts" },
      { slug: "completion-tracking-and-reset", title: "Completion tracking and reset" },
    ] },
  ],
};
