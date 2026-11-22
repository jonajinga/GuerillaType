/* The groups of Settings, each a page of its own since release 125
   (plans/menus.md, answer 3: "Settings is a short list of its groups.
   Each group opens its own page. Search at the top finds any setting
   and opens its page at it.").

   /settings/ lists them, a row each with the group's name and its
   `line`, what it holds (plain words, no count, no stop at the end, true
   in the build it is in, short enough for one line on a phone, so the
   list fits one phone screen, plans/quiet.md, standard 11).
   /settings/<id>/ is the group's page, made of
   its `parts`: the files of src/_includes/partials/settings/, in order,
   each a category of the page as it was (src/settings.njk includes
   them).

   `blocks` keeps the three blocks the list is drawn in. `pages` is what
   src/settings.njk paginates over: the list first, then each group of
   this build. Account is only in a build with accounts. */
import site from "./site.js";

const ACCOUNTS = site.accounts.enabled;

const BLOCKS = [
  [
    { id: "account", icon: "circle-user", accountsOnly: true, parts: ["account"], line: "Sign in, friends and your public page" },
    { id: "profile-and-data", icon: "user-check", parts: ["profile-and-data", "privacy"], line: "Profiles, backups and privacy" },
  ],
  [
    { id: "typing-test", icon: "timer", parts: ["typing-test", "modifiers"], line: "Rules, mistakes and modifiers" },
    { id: "while-you-type", icon: "gauge", parts: ["while-you-type", "text-and-cursor"], line: "Live numbers, text and cursor" },
    { id: "after-a-run", icon: "flag", parts: ["after-a-run"], line: "Results card and daily goal" },
  ],
  [
    { id: "look", icon: "palette", parts: ["look"], line: "Theme and background picture" },
    { id: "reading", icon: "book-open", parts: ["reading"], line: "The reader, highlights and notes" },
    { id: "sound", icon: "volume-2", parts: ["sound"], line: "Key sounds and background sound" },
    { id: "keyboard", icon: "keyboard", parts: ["keyboard"], line: "Layout and on-screen keyboard" },
    { id: "accessibility", icon: "a-large-small", parts: ["accessibility"], line: "Screen readers and shortcuts" },
  ],
];

const blocks = BLOCKS.map((b) => b.filter((g) => ACCOUNTS || !g.accountsOnly)).filter((b) => b.length);
const groups = blocks.flat().map((g) => ({ ...g, href: `/settings/${g.id}/` }));

export default {
  blocks: blocks.map((b) => b.map((g) => groups.find((x) => x.id === g.id))),
  groups,
  /* Every group of either build, for the gates and the old addresses. */
  all: BLOCKS.flat().map((g) => g.id),
  pages: [{ id: "", hub: true, href: "/settings/" }, ...groups],
};
