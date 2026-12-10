/* Every word the site says about giving, in one place (plans/support.md;
   the owner's plan of November 29, 2026, built on December 10, 2026).

   Read by the build (src/_data/support.js, for /support/, /support/thanks/
   and the lines on About, the Dead Drop, the Field Manual, The Wire and
   the home page), by the browser (assets/support/support.js: the banner
   and the appeal), and by the account service (workers/api, the Field
   Post's one letter a campaign). Pure: no DOM, no dates, no address.

   The rules for these words (plans/support.md, "Words"):
   - development costs, and nothing else;
   - no amount raised, no goal, no count of givers, and no number about
     giving anywhere;
   - no false urgency, nothing for sale, nothing given in return;
   - pages speak as the owner ("I"), buttons and labels have no speaker;
   - plain words, no dashes, American spelling. */

/* The banner, two wordings a campaign (plans/support.md, "Two wordings").
   `full` on a person's first page view of the day, `short` on later
   views that day. Wording a is the owner's, to the letter. */
export const BANNER = {
  a: {
    full: "GuerillaType is free, with no ads and nothing for sale. Once a year I ask for help with the cost of building it. If you can, give on Ko-fi.",
    short: "Once a year I ask for help with the cost of building GuerillaType.",
  },
  b: {
    full: "GuerillaType has no ads and sells nothing, and every part of it is free. Once a year I ask the people who use it to help pay for building more. If you can, give on Ko-fi.",
    short: "Once a year I ask for help paying for what comes next on GuerillaType.",
  },
};
export const BANNER_LABEL = "A note from the maker";
export const BANNER_LINK = "Support";
export const BANNER_CLOSE = "Close";
export const BANNER_CLOSE_LABEL = "Close the note for today";

/* The lines that stay all year once giving is switched on. Each ends in
   a link to /support/, whose words are `link`. */
export const LINES = {
  home: { text: "GuerillaType is free, with no ads.", link: "Help it grow." },
  about: { text: "GuerillaType is free for everyone and has no ads. Once a year I ask for help with the cost of building it.", link: "How to help" },
  contact: { text: "Notes here are read by me. To help with the cost of building the site,", link: "see Support." },
  guide: { text: "Every feature is free for everyone, and nothing is for sale. If you want to help with the cost of building the site,", link: "see Support." },
  changelog: { text: "Every release here is free for everyone.", link: "Help pay for the next one." },
  /* At the foot of The Wire, during a campaign only. */
  campaign: { text: "Until December 31, I am asking for help with the cost of building GuerillaType.", link: "Read why." },
};

/* /support/ (plans/support.md, "The page"). */
export const PAGE = {
  title: "Support",
  description: "Why a free site with no ads asks once a year, and how to help with the cost of building it.",
  heading: "Support GuerillaType",
  /* The letter, in the owner's voice, signed as the maker. */
  letter: [
    "I build GuerillaType on my own time. It has no ads, it sells nothing, and every part of it is free for everyone. It will stay that way.",
    "Building it still costs money: the servers and services it runs on, and the hours that go into every lesson, book and game.",
    "So once a year, from Giving Tuesday to the end of December, I ask the people who use it for help. If GuerillaType has been useful to you, a small gift helps it keep growing.",
  ],
  signature: "The maker of GuerillaType",
  ask: "If you can, give the price of a coffee.",
  button: "Give a coffee on Ko-fi",
  monthly: "Or give a little each month",
  smallPrint: "Opens Ko-fi, an outside site, where you can give once or monthly. Every feature stays free for everyone.",
  /* The words a screen reader hears after the button's own, so nobody
     is taken off the site without being told. */
  outside: "(opens Ko-fi, an outside site)",
  other: {
    heading: "Other ways to help",
    items: [
      "Tell a friend or a class about the site.",
      "Send an idea or a problem to the Assembly.",
      "Send a text, a quote or a correction through the Dead Drop.",
    ],
  },
};

/* The questions, in the page's information box, "About giving". Each
   answer is plain text; the build sets them in a list of questions. */
export const QUESTIONS_TITLE = "About giving";
export const QUESTIONS = [
  { q: "Why does a free site ask for money?", a: "Building and running the site has real costs: the servers and services it runs on, and the time it takes. I would rather ask once a year than show ads or sell anything." },
  { q: "Is GuerillaType in trouble?", a: "No. I ask so it can keep growing: more lessons, more books and more games." },
  { q: "Where does a gift go?", a: "To the cost of building the site: its servers and services, and the time it takes to make new things for it." },
  { q: "Why no ads?", a: "Ads would watch you and get in the way of your typing. The site is better without them." },
  { q: "How much should I give?", a: "Whatever suits you. The price of a coffee is plenty." },
  { q: "Can I give every month, and stop?", a: "Yes. Ko-fi lets you give once or every month, and you can stop a monthly gift on Ko-fi at any time." },
  { q: "Is giving safe?", a: "Ko-fi and its payment services take the payment. This site never sees your card details." },
  { q: "Does anything change for people who give?", a: "No. Giving buys, unlocks and marks nothing. Every feature stays free for everyone, and nobody can tell who gave." },
  { q: "Why do I see a note at the top of the page?", a: "From Giving Tuesday to December 31 a short note asks for help. Close hides it for the rest of the day. After you give, the thank you page hides it on this device until next December." },
  /* With accounts only: without them, the site has no accounts to ask about. */
  { q: "Do I need an account?", a: "No. You can give without an account, and an account changes nothing about giving.", accounts: true },
  { q: "Is a gift tax deductible?", a: "No. GuerillaType is not a charity, so a gift is not tax deductible." },
  { q: "What does Ko-fi learn about me?", a: "Only what you give Ko-fi yourself when you give. This site sends nothing to Ko-fi, and Ko-fi sends nothing back to this site." },
];

/* /support/thanks/, where Ko-fi is asked to send a giver back. */
export const THANKS = {
  title: "Thank you",
  description: "Thank you for helping with the cost of building GuerillaType.",
  heading: "Thank you",
  body: [
    "Thank you for helping with the cost of building GuerillaType. It goes into the next lessons, books and games.",
    "The note at the top of the page will stay away on this device until next December.",
  ],
  /* With accounts, signed in. */
  synced: "Signed in, it stays away on every device you use.",
  back: "Back to typing",
};

/* The appeal: a full page, twice a campaign on a device (plans/support.md,
   "The appeal"). */
export const APPEAL = {
  label: "A letter from the maker",
  heading: "A letter from the maker",
  letter: [
    "GuerillaType is free, with no ads and nothing for sale, and it will stay that way.",
    "Once a year I ask the people who use it to help with the cost of building it. If it has been useful to you, a small gift helps it keep growing.",
  ],
  signature: "The maker of GuerillaType",
  give: "Give a coffee",
  monthly: "Give monthly",
  later: "Maybe later",
  outside: "(opens Ko-fi, an outside site)",
};

/* The Field Post's one letter a campaign, for someone signed in. */
export const DISPATCH = {
  title: "A letter from the maker",
  body: [
    "GuerillaType is free, with no ads and nothing for sale. Once a year, until December 31, I ask for help with the cost of building it.",
    "Nothing changes for anyone who gives, and nothing changes for anyone who does not.",
  ],
  label: "Read why",
};

/* The privacy page, once giving is switched on. */
export const PRIVACY = "The Support page links to Ko-fi, an outside site where you can give if you choose. The site sends nothing to Ko-fi, and Ko-fi sends nothing to the site: nobody here knows who gave.";
