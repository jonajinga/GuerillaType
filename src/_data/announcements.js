/* The inbox: announcements from the site's owner, newest first.

   This is the only thing in the inbox, and it is written here, by hand,
   in the repository. Nobody else can put anything in it: there are no
   messages between people on this site, by design (the owner decided
   the site carries no free text from people), so the inbox is a notice
   board, not a mailbox.

   How it reaches a visitor without a request: the build writes every
   announcement's time into the menu on every page (partials/nav/
   hamburger-panel.njk, data-inbox-dates), and main.js compares those
   times with profile.inboxReadAt, which is in the browser. The unread
   count costs no download and no call to anything. Opening /inbox/
   moves the read mark to now (personal.js markInboxRead), and the mark
   syncs with the profile (sync/merge.js: the latest time wins), so an
   announcement read on the laptop is read on the phone too.

   Each entry: { id, date, title, body }.
     id     a short slug, unique, never reused; it is the anchor on /inbox/
     date   "YYYY-MM-DD" (read as midnight UTC that day) or a full ISO
            time, when two announcements share a day
     title  one line
     body   an array of paragraphs, plain text (escaped when printed)
   Add new ones at the top. Editing an old one does not make it unread
   again; only its date decides that. */

/* The same switch src/_data/site.js reads: a sentence about accounts
   belongs only in a build that has them. */
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";

const ANNOUNCEMENTS = [
  {
    id: "xp-measures-skill",
    date: "2026-11-07T18:00:00.000Z",
    title: "XP and levels now measure how well you type",
    body: [
      "XP and levels used to count how much you had typed: every run added points and nothing took them away, so they said nothing about whether you were getting better. Now they measure skill. Your level is your effective speed: how fast you would type everyday text in your language, worked out from the last few thousand keys you pressed, with each mistake counted as the time it takes to fix it. Each level is 5 wpm wide, so level 13 is 60 to 65 wpm.",
      "XP adds up that speed, the speed of each of your keys and of each word in your language's 1k list, and how steady your runs are. Both go up when you get faster or more accurate, and both go down when you slow down. One bad run moves them only a little, and time away changes nothing until you type again. The results card says how much a run moved your XP, and why, when the reason is clear.",
      "Each keyboard layout has its own level, and so does typing on a touch screen, so learning a new layout costs nothing on the old one. Runs with assists or modifiers, and very short runs, do not count toward a level, and only runs of 30 seconds or more set its speed. Your level shows after a few such runs.",
      "I removed the old XP and levels for every profile. They were a count of practice, and they could not be turned into a measure of skill, so the old totals are gone. Your runs, personal bests, achievements, streak and everything else are still here. Stats has a new Level and XP section that shows what changed in the last month, and how much of the word list and which keys you have mastered at the speed of your next level. There are new achievements for reaching levels.",
    ],
  },
  {
    id: "a-test-of-its-own",
    date: "2026-11-01T12:00:00.000Z",
    title: "A test of its own, and personal bests that start fresh",
    body: [
      "GuerillaType now has a test of its own. A test is a timed, word or quote test chosen in the mode bar above the text. Everything else is practice: zen, adaptive, lessons, drills, challenges, books, your texts, poems, idioms, parables, Practice my mistakes, and Type this test on a shared run's page. Practice is saved and counts toward your stats, XP and streak as before, but it never sets a personal best.",
      "A test sets a personal best only when you type it to its end and it is at least 15 seconds or 10 words long. A quote may be any length. A test you end early is still saved, but it sets no best, and neither does a test you pause, a timed test with no key in its last 5 seconds, or Repeat, which types the same words again. When a test sets no best, its results card says why.",
      "Each setup now keeps its own best: the length of the test, its word list, punctuation and numbers, its rules and your keyboard layout. The rules are one word, shown after the word list: standard; assisted, when an assist such as forgive errors is on; expert; or master. Press that word to change them. Each quote also keeps a best of its own, which a Repeat may set, since typing the same quote again is how you beat your time on it. The address carries the word list and the extras too, so a link opens the same test.",
      "I removed every personal best kept before today, for every profile, and bests start fresh. The old ones were kept by mode and length alone, so a 60-second test on any word list, with any assist, shared one best. And runs that were not tests could set them: a 60-second test ended after six seconds was called a new 60-second best. They could not be sorted into the new bests, because their word lists, extras and rules were never kept. Your runs, achievements, lesson and challenge bests, XP and streak are all still here.",
    ],
  },
  {
    id: "new-look-and-a-visitors-drill",
    date: "2026-11-01",
    title: "A new look, four menus, and a drill from a visitor",
    body: [
      "There is a new drill, Top right, suggested by a visitor through the contact page. It works the symbols at the top right of the keyboard, nearly all of them under the right ring finger and pinky, where few home keys are near enough to help you feel the distance. It is on the drills page, and that page has a link for sending a drill of your own.",
      "Much else has changed since the inbox opened. The site has a new look, ink on paper with flat gray panels, and four menus: Practice, Learn, Library and You. On a phone held upright they sit in a bar along the bottom of the screen, within reach of a thumb, and the Menu there holds search and this inbox.",
      "The home page is now the typing test itself. A quiet line above the text chooses the test, and the page no longer jumps while it loads or when you start to type. The header stays where it is while you type, and on a phone the test's controls sit in it.",
      "After a test, the results card fits on one screen. Under Details, the keys that slowed you down show their average time in milliseconds and how often you missed them. Share copies a link to the run, or opens a phone's share menu, and whoever opens the link can type the same test with your run as a second cursor beside theirs.",
      ACCOUNTS
        ? "The library is quieter: one row for each book, quote, poem, idiom or fable, and a plainer page for each. Tape, the single line that slides past a still cursor, now works for every test but a ranked run, and the on-screen keyboard is a switch in Settings."
        : "The library is quieter: one row for each book, quote, poem, idiom or fable, and a plainer page for each. Tape, the single line that slides past a still cursor, now works for every test, and the on-screen keyboard is a switch in Settings.",
    ],
  },
  {
    id: "welcome",
    date: "2026-10-08",
    title: "Welcome to the inbox",
    body: [
      "This is where news about GuerillaType goes: a new feature worth knowing about, a change to how something works, or anything the site needs to tell everyone who uses it. It is a notice board, not a mailbox. Nobody can send you anything here, and nothing you do is sent anywhere from it.",
      ACCOUNTS
        ? "The number on the menu counts the announcements you have not opened this page to see. Opening it marks them read in this browser, and in your other browsers too if this profile is in your account."
        : "The number on the menu counts the announcements you have not opened this page to see. Opening it marks them read, in this browser.",
      "Three smaller things arrived with it. You can tag a finished run with words like warm-up, tired or new keyboard from its results card, and filter your history by them on the stats page. You can save your settings as presets, in Settings. And you can add a quote to your favorites and rate it, then type only your favorites from the quotes page.",
    ],
  },
];

const toIso = (d) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T00:00:00.000Z` : new Date(d).toISOString());

export default ANNOUNCEMENTS
  .map((a) => ({ ...a, at: toIso(a.date) }))
  .sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
