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
    text: "It starts with your first key. Tab, then Enter, starts it again, and Esc ends it.",
    phoneText: "Tap the words and type. The buttons at the top start it again, pause it, and end it.",
    guide: "/guide/practice-modes/",
  },
  {
    id: "mode-bar",
    path: "/",
    targets: ["#tt-mode-bar", "#tt-mode-summary"],
    title: "The mode bar",
    text: "Choose the kind of test, its length, and its options. Your last choice is kept.",
    guide: "/guide/practice-modes/",
  },
  {
    id: "results",
    path: "/practice/?mode=words&words=10",
    targets: ["#tt-text"],
    types: true,
    title: "Your results",
    text: "Type these ten words to see your results, or press Next.",
    phoneText: "Tap the words and type all ten to see your results, or press Next.",
    then: ["#tt-results .results__head", "#tt-results"],
    thenText: "Your speed, accuracy, and time. The buttons under them say what to do next.",
    guide: "/guide/test-behavior/",
  },
  {
    id: "lessons",
    path: "/lessons/",
    targets: ["#next-lesson", ".lesson-row"],
    title: "Lessons",
    text: "New to typing? Start here, a few keys at a time. Every lesson is open.",
    guide: "/guide/lessons/",
  },
  {
    id: "library",
    path: "/library/",
    /* The first shelf's title: the shelf itself is the column's width, with
       no room beside or under it for the card at 1440 by 900. */
    targets: ["#library-rec-title", "#library-list"],
    title: "The library",
    text: "Books, stories, poems, quotes, and songs to type. You can add a text of your own.",
    guide: "/guide/library/",
  },
  {
    id: "stats",
    path: "/stats/",
    targets: [".stats-tiles", ".stats-first"],
    title: "Stats",
    text: "Your speed, accuracy, and streak, and the keys to work on next.",
    guide: "/guide/stats/",
  },
  {
    id: "account",
    path: "/you/account/",
    targets: [".signin-lead", "#account-signed-out", "#you-title"],
    title: "An account, if you want one",
    text: "It locks nothing. Signed in, you have your runs on every device and on the leaderboards.",
    guide: "/guide/accounts/",
    accounts: true,
  },
  {
    id: "guide",
    path: "/guide/",
    targets: ["#guide-search-input"],
    title: "The guide",
    text: "Everything is told in full here. To find any page, text, or setting, press / or Ctrl K.",
    phoneText: "Everything is told in full here. To find any page, text, or setting, tap Search.",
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
