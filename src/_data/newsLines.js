/* Announcements (release 108): one short line at the top of every page,
   one at a time, from its start day to its end day, in the visitor's own
   time. Dismissed, it stays dismissed on that device.

   The schedule lives here, with the site, and not on the account service:
   a visitor's browser never asks the service anything while signed out
   (workers/api/src/auth/routes.ts), so a banner every visitor sees has to
   come with the page. To add, move or drop one, edit this list; the next
   deploy carries it.

   Each entry:
     id      never reused, so a dismissal never hides a later line;
     start   the first day it shows, YYYY-MM-DD;
     end     the last day it shows, YYYY-MM-DD;
     text    one or two short sentences in the site's voice, no counts
             (a count would go stale), true in the builds it shows in;
     href    optional, a page of this site the line links to;
     label   the link's words, when there is an href;
     accounts true when the line is about accounts: it shows only in the
             build with them.

   Two lines never overlap: check-announcements holds it. The build puts
   the lines that end on or after the day of the build, and start within
   the next 45 days, into every page (partials/announcement.njk). */

const LIST = [
  { id: "a-2026-11-30-sonnets", start: "2026-11-30", end: "2026-12-06", text: "All of Shakespeare's sonnets are in the library now, ready to type.", href: "/poetry/", label: "Poetry" },
  { id: "a-2026-12-07-tales", start: "2026-12-07", end: "2026-12-13", text: "More fairy tales by the Brothers Grimm and Hans Christian Andersen, for a winter evening.", href: "/stories/", label: "Stories" },
  { id: "a-2026-12-14-signin", start: "2026-12-14", end: "2026-12-20", text: "An account keeps your runs on every device. It is free, with no password.", href: "/you/account/", label: "Sign in", accounts: true },
  { id: "a-2026-12-21-winter", start: "2026-12-21", end: "2026-12-27", text: "The shortest days of the year. A good week for a long book.", href: "/library/", label: "Library" },
  { id: "a-2026-12-28-year", start: "2026-12-28", end: "2027-01-03", text: "Happy New Year. Your stats can show how far you came this year.", href: "/stats/", label: "Stats" },
  { id: "a-2027-01-04-lessons", start: "2027-01-04", end: "2027-01-10", text: "A new year, a new habit: the lessons teach touch typing from the home row up.", href: "/lessons/", label: "Lessons" },
  { id: "a-2027-01-11-weekly-hour", start: "2027-01-11", end: "2027-01-17", text: "Type for an hour this week and see where you land on the weekly hour.", href: "/weekly-hour/", label: "Weekly hour", accounts: true },
  { id: "a-2027-01-18-dictation", start: "2027-01-18", end: "2027-01-24", text: "Try dictation: hear a quote read aloud and type it without seeing it.", href: "/dictation/", label: "Dictation" },
  { id: "a-2027-01-25-themes", start: "2027-01-25", end: "2027-01-31", text: "Tired of the same look? Pick a theme in Settings, light or dark.", href: "/settings/#look", label: "Settings" },
  { id: "a-2027-02-01-board", start: "2027-02-01", end: "2027-02-07", text: "Have an idea for the site? Post it on the board, and vote on others.", href: "/board/", label: "The board" },
  { id: "a-2027-02-08-poems", start: "2027-02-08", end: "2027-02-14", text: "Love poems for the week of Valentine's Day, from Shakespeare to Browning.", href: "/poetry/", label: "Poetry" },
  { id: "a-2027-02-15-duels", start: "2027-02-15", end: "2027-02-21", text: "Challenge a friend to a duel: the same text, and the faster typist wins.", href: "/you/friends/", label: "Friends", accounts: true },
  { id: "a-2027-02-22-your-texts", start: "2027-02-22", end: "2027-02-28", text: "Practice on your own words: paste a text, or import a file, in Your texts.", href: "/custom/", label: "Your texts" },
  { id: "a-2027-03-01-languages", start: "2027-03-01", end: "2027-03-07", text: "Learning a language? Type its common words to learn them by hand.", href: "/wordlists/", label: "Word lists" },
  { id: "a-2027-03-08-speeches", start: "2027-03-08", end: "2027-03-14", text: "Type the great speeches, word for word, from Lincoln to Douglass.", href: "/speeches/", label: "Speeches" },
  { id: "a-2027-03-15-drills", start: "2027-03-15", end: "2027-03-21", text: "Short drills for the keys that slow you down.", href: "/drills/", label: "Drills" },
  { id: "a-2027-03-22-spring", start: "2027-03-22", end: "2027-03-28", text: "Spring is here. Try a new layout, or a new font for typing, in Settings.", href: "/settings/", label: "Settings" },
  { id: "a-2027-03-29-leagues", start: "2027-03-29", end: "2027-04-04", text: "Weekly leagues start every Monday: type, rise, and move up a league.", href: "/leagues/", label: "Leagues", accounts: true },
  { id: "a-2027-04-05-poetry-month", start: "2027-04-05", end: "2027-04-11", text: "April is poetry month. Type a poem a day.", href: "/poetry/", label: "Poetry" },
  { id: "a-2027-04-12-games", start: "2027-04-12", end: "2027-04-18", text: "Take a break with a typing game. Your bests are kept for each one.", href: "/games/", label: "Games" },
  { id: "a-2027-04-19-books", start: "2027-04-19", end: "2027-04-25", text: "Type a whole book, a page at a time. The site keeps your place.", href: "/library/", label: "Library" },
  { id: "a-2027-04-26-accessibility", start: "2027-04-26", end: "2027-05-02", text: "Larger text, spoken words, steadier motion: the accessibility settings are all in one place.", href: "/settings/#accessibility", label: "Settings" },
  { id: "a-2027-05-03-teachers", start: "2027-05-03", end: "2027-05-09", text: "Teachers: make a class, share its code, and follow your students' progress.", href: "/classes/", label: "Classes", accounts: true },
  { id: "a-2027-05-10-quotes", start: "2027-05-10", end: "2027-05-16", text: "Type a quote and learn who said it.", href: "/quotes/", label: "Quotes" },
  { id: "a-2027-05-17-stats", start: "2027-05-17", end: "2027-05-23", text: "Your stats show every run, your bests, and the keys that slow you down.", href: "/stats/", label: "Stats" },
  { id: "a-2027-05-24-idioms", start: "2027-05-24", end: "2027-05-30", text: "Type an idiom and read what it means.", href: "/idioms/", label: "Idioms" },
  { id: "a-2027-05-31-summer", start: "2027-05-31", end: "2027-06-06", text: "School is out soon. Ten minutes a day keeps your speed over the summer.", href: "/lessons/", label: "Lessons" },
  { id: "a-2027-06-07-families", start: "2027-06-07", end: "2027-06-13", text: "Type together at home: a family keeps everyone's progress in one place.", href: "/families/", label: "Families", accounts: true },
  { id: "a-2027-06-14-parables", start: "2027-06-14", end: "2027-06-20", text: "Aesop's fables, whole, each with its moral.", href: "/parables/", label: "Parables" },
  { id: "a-2027-06-21-solstice", start: "2027-06-21", end: "2027-06-27", text: "The longest days of the year. Try a long test: ten minutes, or a whole chapter.", href: "/practice/", label: "Practice" },
  { id: "a-2027-06-28-backgrounds", start: "2027-06-28", end: "2027-07-04", text: "Put a picture behind the text you type: choose a background in Settings.", href: "/settings/#look", label: "Settings" },
  { id: "a-2027-07-05-plays", start: "2027-07-05", end: "2027-07-11", text: "Type a play, a scene at a time.", href: "/plays/", label: "Plays" },
  { id: "a-2027-07-12-groups", start: "2027-07-12", end: "2027-07-18", text: "Make a group for your friends, and race each other on your own board.", href: "/groups/", label: "Groups", accounts: true },
  { id: "a-2027-07-19-roadmap", start: "2027-07-19", end: "2027-07-25", text: "See what is planned next, and what just shipped, in the Battle Plans.", href: "/roadmap/", label: "Battle Plans" },
  { id: "a-2027-07-26-songs", start: "2027-07-26", end: "2027-08-01", text: "Old songs and nursery rhymes to type, all in the public domain.", href: "/songs/", label: "Songs" },
  { id: "a-2027-08-02-whats-new", start: "2027-08-02", end: "2027-08-08", text: "Every change to the site is listed on The Wire.", href: "/changelog/", label: "The Wire" },
  { id: "a-2027-08-09-back-to-school", start: "2027-08-09", end: "2027-08-22", text: "Back to school: the lessons start at the home row and build from there.", href: "/lessons/", label: "Lessons" },
  { id: "a-2027-08-23-rival", start: "2027-08-23", end: "2027-08-29", text: "Your rival is a typist near your speed. Beat them this week.", href: "/rival/", label: "Your rival", accounts: true },
  { id: "a-2027-08-30-challenges", start: "2027-08-30", end: "2027-09-05", text: "Set yourself a challenge, and earn its badge.", href: "/challenges/", label: "Challenges" },
  { id: "a-2027-09-06-stories", start: "2027-09-06", end: "2027-09-12", text: "Short stories for a short break, from Chekhov to O. Henry.", href: "/stories/", label: "Stories" },
  { id: "a-2027-09-13-wikipedia", start: "2027-09-13", end: "2027-09-19", text: "Type a Wikipedia article and learn something as you go.", href: "/wikipedia/", label: "Wikipedia" },
  { id: "a-2027-09-20-autumn", start: "2027-09-20", end: "2027-09-26", text: "Autumn is here. A good season for a long book.", href: "/library/", label: "Library" },
  { id: "a-2027-09-27-most-improved", start: "2027-09-27", end: "2027-10-03", text: "Most improved shows who grew the most this month. It could be you.", href: "/most-improved/", label: "Most improved", accounts: true },
  { id: "a-2027-10-04-guide", start: "2027-10-04", end: "2027-10-10", text: "New here, or missing something? The guide explains every part of the site.", href: "/guide/", label: "Guide" },
  { id: "a-2027-10-18-tales", start: "2027-10-18", end: "2027-10-31", text: "Ghost stories for October, from Poe to Lovecraft.", href: "/stories/", label: "Stories" },
  { id: "a-2027-11-01-dictionary", start: "2027-11-01", end: "2027-11-07", text: "Dictionary mode: type a word and its meaning, and learn a new word each day.", href: "/practice/?mode=dictionary", label: "Dictionary" },
  { id: "a-2027-11-15-thanks", start: "2027-11-15", end: "2027-11-28", text: "Thank you for typing here. Ideas for the site are always welcome.", href: "/contact/", label: "Dead Drop" },
];

export default LIST;
