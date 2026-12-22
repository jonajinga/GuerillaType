/* The tour's steps (release 120): one short card each, pointing at a
   real control on a real page, in the order a newcomer meets them. Seven steps, and one more with
   accounts: what a newcomer needs first. Games, books, your own texts,
   Settings and the boards were steps of their own until the tour was
   shortened; the menus name them and the guide tells them.

   Each step names
     path:    the page it shows on, as a link (the tour goes there);
     targets: where it points, the first of these selectors that is on
              the page and drawn (the mode bar is a single button on a
              phone, the whole bar on a computer);
     phoneTargets: in place of targets on a phone, where a list too
              tall to share the screen with the card is pointed at in
              part;
     then:    for the results, where it points once a run has ended,
              with the words it says then (thenText);
     types:   true where it points at the text to type: a letter typed
              while the card has focus goes to the test and counts;
     title, text: the card's heading and its one or two sentences;
     phoneText: in place of text on a phone, where the words to press
              and the way to start are a phone's own;
     guide:   the guide's article (or a place in one) that tells the rest,
              as an address; "" for none;
     accounts: shown only in a build with accounts.

   Every sentence is true in both builds: a step about accounts is left
   out of a build without them, and no step counts what the data does
   not. scripts/check-tour.mjs walks every step at a phone's width and
   a computer's, in both builds, and fails if a target is missing. */

export const STEPS = Object.freeze([
  {
    id: "test",
    path: "/",
    targets: ["#tt-text"],
    types: true,
    title: "The typing test",
    text: "This is the test, ready to type. It starts with your first key. Tab and then Enter starts it again, and Esc ends it.",
    phoneText: "This is the test. Tap the words to open your keyboard, and it starts with your first letter. Buttons at the top start it again, pause it and end it.",
    guide: "/guide/practice-modes/",
  },
  {
    id: "mode-bar",
    path: "/",
    targets: ["#tt-mode-bar", "#tt-mode-summary"],
    title: "The mode bar",
    text: "Choose the kind of test and its length here. Options holds punctuation, numbers, the word list, the rules and the modifiers. Your last choice is kept.",
    phoneText: "Tap the name of the test to choose its kind and its length, punctuation, numbers, the word list, the rules and the modifiers. Your last choice is kept.",
    guide: "/guide/practice-modes/",
  },
  {
    id: "results",
    path: "/practice/?mode=words&words=10",
    targets: ["#tt-text"],
    types: true,
    title: "Your results",
    text: "Type these ten words, and your results show when you finish. Or press Next to go on.",
    phoneText: "Tap the words and type all ten, and your results show when you finish. Or press Next to go on.",
    then: ["#tt-results .results__head", "#tt-results"],
    thenText: "Your speed, your accuracy and your time. Under them, Next test, Repeat and Practice my mistakes, and More holds Share and the details.",
    guide: "/guide/test-behavior/",
  },
  {
    id: "lessons",
    path: "/lessons/",
    targets: ["#next-lesson", ".lesson-row"],
    title: "Lessons",
    text: "New to typing? The course starts with a few keys of the home row and adds a few at a time. Nothing is locked: open any lesson whenever you like.",
    guide: "/guide/lessons/",
  },
  {
    id: "library",
    path: "/library/",
    /* The first shelf's title: the shelf itself is the column's width, with
       no room beside or under it for the card at 1440 by 900. */
    targets: ["#library-rec-title", "#library-list"],
    title: "The library",
    text: "Public-domain books to type, a page at a time. Stories, poems, quotes and songs are here too, and a text of your own can be added.",
    guide: "/guide/library/",
  },
  {
    id: "stats",
    path: "/stats/",
    targets: [".stats-tiles", ".stats-first"],
    title: "Stats",
    text: "Stats fills in as you type: your speed over time, your accuracy, your streak and the keys to work on next. The reports go further.",
    guide: "/guide/stats/",
  },
  {
    id: "account",
    path: "/you/account/",
    targets: [".signin-lead", "#account-signed-out", "#you-title"],
    title: "An account, if you want one",
    text: "Signing in is optional and locks nothing. It keeps your runs on every device you sign in on, and puts your runs on the leaderboards.",
    guide: "/guide/accounts/",
    accounts: true,
  },
  {
    id: "guide",
    path: "/guide/",
    targets: ["#guide-search-input"],
    title: "The guide",
    text: "Everything on the site is told in full here. To find any page, text or setting, press / or Ctrl K on any page. That is the tour.",
    phoneText: "Everything on the site is told in full here. To find any page, text or setting, tap Search at the top of any page. That is the tour.",
    guide: "",
  },
]);

/* The steps of this build. */
export const stepsFor = (accounts) => STEPS.filter((s) => accounts || !s.accounts);

/* Whether a link's page is the page at this address: the path alone,
   and for a step on the test, its mode as well. */
export function onPage(step, loc) {
  const want = new URL(step.path, "https://x.invalid");
  const here = new URL(String(loc.pathname || "/") + String(loc.search || ""), "https://x.invalid");
  if (want.pathname !== here.pathname) return false;
  const mode = want.searchParams.get("mode");
  return !mode || here.searchParams.get("mode") === mode;
}
