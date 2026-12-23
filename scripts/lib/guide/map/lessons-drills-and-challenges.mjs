/* The topic "Lessons, drills, and challenges" of the guide (plans/guide-wiki.md, section 2). One file a topic: its writer
   edits only this file and the articles it names. An article is
   { slug, title, part?, accounts?, summary?, asks?, covers?, also?, open? }; the
   fields are read and checked by src/_data/guideWiki.js (see its top). */
export default {
  id: "lessons-drills-and-challenges",
  title: "Lessons, drills, and challenges",
  line: "The course, and the short work around it.",
  groups: [
    { title: "Lessons", articles: [
      {
        slug: "lessons", title: "Lessons",
        summary: "What the course is, where to find it, what the lessons page shows, and how Course and Training differ.",
        asks: ["lessons", "touch typing course", "where do I start learning", "next lesson", "the course", "learn to type", "are lessons locked"],
        covers: ["page:/lessons/", "page:/practice/?lesson=81", "page:/menu/learn/"],
        also: ["course-stages", "passing-a-lesson", "training", "the-hand-guide", "your-own-lessons", "where-to-start"],
        open: [{ label: "Open the lessons", href: "/lessons/" }, { label: "Start the first lesson", href: "/practice/?lesson=81" }],
      },
      {
        slug: "course-stages", title: "Course stages",
        summary: "The stages of the course in order, how many lessons each has, what each teaches, and the speed each asks.",
        asks: ["course stages", "what does each stage teach", "how many lessons are there", "stage 1", "home row stage", "stages of the course", "what is the last stage"],
        also: ["lessons", "passing-a-lesson", "the-hand-guide", "accuracy-before-speed"],
        open: [{ label: "Open the lessons", href: "/lessons/" }],
      },
      {
        slug: "passing-a-lesson", title: "Passing a lesson",
        summary: "The accuracy and speed a lesson asks, what the results card says, reviews, missed lessons, and auto-advance.",
        asks: ["pass a lesson", "how do I pass a lesson", "lesson not passed", "what speed to pass", "95 percent accuracy", "review lesson", "next lesson button", "lesson failed"],
        covers: ["setting:pref-autoAdvance-lesson"],
        also: ["lessons", "course-stages", "accuracy-before-speed", "difficulty-and-minimums", "runs-that-set-no-best", "the-results-card"],
        open: [{ label: "Open the lessons", href: "/lessons/" }, { label: "Open Settings, After a run", href: "/settings/after-a-run/" }],
      },
      {
        slug: "training", title: "Training",
        summary: "The Training view of the lessons page, its keyboard map and Start training, and how it differs from the course.",
        asks: ["training", "course or training", "start training", "focus letter", "letters unlocked", "learn on my own layout", "coach"],
        covers: ["page:/lessons/?view=training", "page:/coach/"],
        also: ["lessons", "drills-made-from-your-typing", "passing-a-lesson", "practice-my-mistakes"],
        open: [{ label: "Open Training", href: "/lessons/?view=training" }, { label: "Open the Coach", href: "/coach/" }],
      },
      {
        slug: "the-hand-guide", title: "The hand guide",
        summary: "The two hands that light the finger for the next key, where they show, and how to turn them on or off.",
        asks: ["hand guide", "which finger types this key", "show my hands", "turn off the hands", "fingers lit on the screen", "animated hands", "finger guide"],
        covers: ["setting:pref-handGuide"],
        also: ["lessons", "course-stages", "posture-and-the-keyboard", "where-to-start", "settings"],
        open: [{ label: "Open Settings, Keyboard", href: "/settings/keyboard/" }, { label: "Start the first lesson", href: "/practice/?lesson=81" }],
      },
      {
        slug: "your-own-lessons", title: "Your own lessons",
        summary: "How to make a lesson of a text of your own, where it shows on the lessons page, and the rule it is passed by.",
        asks: ["my own lesson", "save a text as a lesson", "custom lessons", "remove from lessons", "make a lesson from my text", "pin a text", "turn a pasted text into a lesson I come back to"],
        also: ["your-texts", "lessons", "passing-a-lesson"],
        open: [{ label: "Open Your texts", href: "/texts/" }, { label: "Open the lessons", href: "/lessons/" }],
      },
    ] },
    { title: "First keys", articles: [
      {
        slug: "first-keys", title: "First keys",
        summary: "One key at a time for a child who is new to a keyboard: the letters of a name, the two keys with bumps, the voice, and what is kept.",
        asks: ["first keys", "teach a young child to type", "a child who cannot read", "letters of my name", "keys with bumps", "typing for a five year old"],
        covers: ["page:/first-keys/"],
        also: ["lessons", "picture-stories", "accessibility"],
        open: [{ label: "Open First keys", href: "/first-keys/" }],
      },
    ] },
    { title: "Picture stories", articles: [
      {
        slug: "picture-stories", title: "Picture stories",
        summary: "Stories to type whose pictures answer each word: how one goes, captions, words only, sounds, and what is kept.",
        asks: ["picture stories", "type a story", "stories for children", "the crow and the pitcher", "describe the picture", "turn off story sounds", "words only", "a story without a picture"],
        covers: ["page:/picture-stories/"],
        also: ["lessons", "short-stories", "parables", "accessibility", "drills"],
        open: [{ label: "Open Picture stories", href: "/picture-stories/" }],
      },
    ] },
    { title: "Subjects", articles: [
      {
        slug: "subjects", title: "Subjects",
        summary: "A subject learned by typing it: the sentences and their picture, the words, the check, when it comes back, and how the facts are checked.",
        asks: ["subjects", "learn biology", "type a course", "the check", "when does the check come back", "stop checks from coming back", "is the biology right", "where do the facts come from"],
        covers: ["page:/courses/"],
        also: ["picture-stories", "lessons", "facts", "word-lists"],
        open: [{ label: "Open Subjects", href: "/courses/" }],
      },
    ] },
    { title: "Drills", articles: [
      {
        slug: "drills", title: "Drills",
        summary: "The drills page, what the drills hold, when a drill is done, and how drills fit your keyboard layout.",
        asks: ["drills", "home row drill", "practice one key", "finger drills", "numpad drills", "code drills", "when is a drill done", "words everyone misses", "drills missing on my phone"],
        covers: ["page:/drills/", "page:/practice/?drill=home-row", "page:/practice/?drill=top-row", "page:/practice/?drill=bottom-row", "setting:pref-autoAdvance-drill"],
        also: ["drills-made-from-your-typing", "drills-by-language", "rhymes-and-tongue-twisters", "lessons", "challenges", "word-lists"],
        open: [{ label: "Open the drills", href: "/drills/" }, { label: "Open Settings, After a run", href: "/settings/after-a-run/" }],
      },
      {
        slug: "drills-made-from-your-typing", title: "Drills made from your typing",
        summary: "Your weakest keys, your weakest pairs, and your missed words: three drills built from your own runs.",
        asks: ["my weakest keys", "drill my weak keys", "weakest pairs", "my missed words", "practice what I get wrong", "personal drill"],
        also: ["drills", "practice-my-mistakes", "training", "word-lists", "challenge-ladders"],
        open: [{ label: "Open the drills", href: "/drills/" }],
      },
      {
        slug: "drills-by-language", title: "Drills by language",
        summary: "The page of drills for each language: its commonest letter pairs, groups of letters, and words by rank.",
        asks: ["drills in french", "letter pairs in another language", "common words by rank", "drills for spanish", "practice a language", "which languages have drills"],
        also: ["drills", "word-lists", "drills-made-from-your-typing"],
        open: [{ label: "Open the drills", href: "/drills/" }],
      },
    ] },
    { title: "Challenges", articles: [
      {
        slug: "challenges", title: "Challenges",
        summary: "What a challenge is, how many there are, what the challenges page holds, and where to start.",
        asks: ["challenges", "what is a challenge", "goals for speed and accuracy", "how many challenges are there", "clear a challenge", "which challenge first"],
        covers: ["page:/challenges/", "setting:pref-autoAdvance-challenge"],
        also: ["challenge-ladders", "todays-and-this-weeks-challenge", "the-month-and-the-year", "drills", "lessons"],
        open: [{ label: "Open the challenges", href: "/challenges/" }, { label: "Open Settings, After a run", href: "/settings/after-a-run/" }],
      },
      {
        slug: "challenge-ladders", title: "Challenge ladders",
        summary: "How a ladder and its tiers work, the families of challenge, how a challenge is judged, and five to start with.",
        asks: ["challenge ladder", "what is a tier", "bronze silver gold", "no fixing challenge", "second wind", "stop on error challenge", "mountain climb", "endurance challenge"],
        covers: ["page:/practice/?mode=time&duration=60&challenge=sp-60-60", "page:/practice/?mode=words&words=50&challenge=ds-50-40", "page:/practice/?mode=words&words=100&challenge=ac-100-97-20", "page:/practice/?mode=time&duration=300&challenge=nd-5-30", "page:/practice/?mode=words&words=100&challenge=nf-100-95-30"],
        also: ["challenges", "todays-and-this-weeks-challenge", "accuracy-before-speed", "difficulty-and-minimums"],
        open: [{ label: "Open the challenges", href: "/challenges/" }],
      },
      {
        slug: "todays-and-this-weeks-challenge", title: "Today's and this week's challenge",
        summary: "The one challenge for the day and the one for the week, how they are picked, and how a day or a week is cleared.",
        asks: ["daily challenge", "weekly challenge", "today's challenge", "days in a row", "how is the daily picked", "daily streak of challenges"],
        also: ["challenges", "challenge-ladders", "the-month-and-the-year"],
        open: [{ label: "Open the challenges", href: "/challenges/" }],
      },
      {
        slug: "the-month-and-the-year", title: "The month and the year",
        summary: "The goal for the month, the three ladders for the year, what counts toward them, and the text of the year.",
        asks: ["monthly goal", "yearly goal", "text of the year", "words typed this year", "earlier years", "days practiced this year", "month goal met"],
        also: ["challenges", "todays-and-this-weeks-challenge", "stats", "xp-and-levels"],
        open: [{ label: "Open the challenges", href: "/challenges/" }, { label: "Open Stats", href: "/stats/" }],
      },
    ] },
  ],
};
