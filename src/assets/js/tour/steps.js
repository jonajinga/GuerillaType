/* The tour's steps (release 120): one short card each, pointing at a
   real control on a real page, in the order a newcomer meets them.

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
     title, text: the card's heading and its one or two sentences;
     guide:   the guide's section that tells the rest;
     accounts: shown only in a build with accounts.

   Every sentence is true in both builds: a step about accounts is left
   out of a build without them, and no step counts what the data does
   not. scripts/check-tour.mjs walks every step at a phone's width and
   a computer's, in both builds, and fails if a target is missing. */

export const BOOK = "/library/alice-in-wonderland/";

export const STEPS = Object.freeze([
  {
    id: "test",
    path: "/",
    targets: ["#tt-text"],
    title: "The typing test",
    text: "This is the test. It starts with your first key.",
    guide: "practice-modes",
  },
  {
    id: "mode-bar",
    path: "/",
    targets: ["#tt-mode-bar", "#tt-mode-summary"],
    title: "The mode bar",
    text: "Choose the kind of test and its length here.",
    guide: "practice-modes",
  },
  {
    id: "results",
    path: "/practice/?mode=words&words=10",
    targets: ["#tt-text"],
    title: "Your results",
    text: "Type these ten words to see your results, or press Next to go on.",
    then: ["#tt-results .results__head", "#tt-results"],
    thenText: "Your speed, your accuracy and your time, with what to do next under them.",
    guide: "test-behavior",
  },
  {
    id: "lessons",
    path: "/lessons/",
    targets: ["#next-lesson", ".lesson-row"],
    title: "Lessons",
    text: "The course starts on the home row and adds a few keys at a time. Nothing is locked.",
    guide: "lessons",
  },
  {
    id: "library",
    path: "/library/",
    /* The first shelf's title: the shelf itself is the column's width, with
       no room beside or under it for the card at 1440 by 900. */
    targets: ["#library-rec-title", "#library-list"],
    title: "The library",
    text: "Public-domain books to type, a page at a time, on shelves you scroll sideways.",
    guide: "library",
  },
  {
    id: "book",
    path: BOOK,
    /* The book's page since the Apple way (release 136) is one tall
       header; the step points at its two buttons, which fit beside the
       card at every size. */
    targets: [".book-header__go", ".book-header"],
    title: "A book",
    text: "A book's page shows how far you have typed. Continue types on from your place.",
    guide: "library",
  },
  {
    id: "texts",
    path: "/custom/",
    targets: [".uploader"],
    title: "Your texts",
    text: "Paste a text or choose a file, and type it here.",
    guide: "your-texts",
  },
  {
    id: "games",
    path: "/games/",
    targets: [".game-item"],
    title: "Games",
    text: "Each game is a list of its modes. Press a mode to play it.",
    guide: "typing-games",
  },
  {
    id: "stats",
    path: "/stats/",
    targets: [".stats-tiles", ".stats-first"],
    title: "Stats",
    text: "Stats fills in as you type: your speed, your accuracy, your streak and the keys to work on.",
    guide: "stats",
  },
  {
    id: "settings",
    path: "/settings/",
    targets: [".settings-groups"],
    /* Since release 130 the groups are one list, too tall to sit above
       the card on a phone: its first row is the target there. */
    phoneTargets: [".settings-groups .glist__rows li:first-child", ".settings-groups"],
    title: "Settings",
    text: "Each row is a group of settings. Find a setting, at the top, finds any by name.",
    guide: "settings",
  },
  {
    id: "search",
    path: "/settings/",
    targets: ["#section-button-you"],
    title: "Your menu",
    text: "Your picture opens your menu: search, Settings, Sound and what is yours.",
    guide: "search",
  },
  {
    id: "account",
    path: "/you/account/",
    targets: [".signin-lead", "#account-signed-out", "#you-title"],
    title: "An account, if you want one",
    text: "Signing in is optional and locks nothing. It keeps your runs on every device.",
    guide: "accounts-leaderboards-and-public-profiles",
    accounts: true,
  },
  {
    id: "leaderboards",
    path: "/leaderboards/",
    targets: ["#lb-boardhead", "#lb-board"],
    title: "Leaderboards",
    text: "Boards for each test and language, by day, week, month and year.",
    guide: "accounts-leaderboards-and-public-profiles",
    accounts: true,
  },
  {
    id: "guide",
    path: "/guide/",
    targets: ["#guide-search-input"],
    title: "The Field Manual",
    text: "Everything on the site is told in full here. Press an information button on any page to open its part. That is the tour.",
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
