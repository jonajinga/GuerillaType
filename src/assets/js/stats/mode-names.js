/* What each mode is called on the stats page. Its lists (History, Recent
   runs, a day of the calendar, the trend's tooltips, Personal bests)
   showed the code's ids, "custom" for one of your texts among them; one
   map, so they all say the same. */
export const MODE_NAMES = {
  time: "Time", words: "Words", quote: "Quote", zen: "Zen", adaptive: "Adaptive", letters: "Letters",
  lesson: "Lesson", drill: "Drill", challenge: "Challenge", book: "Book", custom: "Your text",
  idiom: "Idiom", poem: "Poem", parable: "Parable", tape: "Tape", "tape-zen": "Tape zen",
  wikipedia: "Wikipedia", speech: "Speech", song: "Song", encyclopedia: "Encyclopedia",
  selftalk: "Self-talk", fact: "Fact",
  rhyme: "Rhyme", twister: "Tongue twister",
  /* The modes on /modes/ (release 114 on). */
  proverb: "Proverb", riddle: "Riddle", numbers: "Numbers and dates", morse: "Morse code", blank: "Fill in the blank", math: "Mental math", numpad: "Number pad",
  /* Release 262. */
  correspondence: "Letter", myth: "Myth",
  recipe: "Recipe",
  /* A picture story, and a unit of a subject (story/save-run.js). */
  story: "Picture story", subject: "Subject",
};

/* A mode this map does not know yet is shown with a capital letter
   rather than not at all. */
export const modeName = (m) => MODE_NAMES[m] || (m ? String(m)[0].toUpperCase() + String(m).slice(1) : "Test");
