/* The groups of Settings, each a page of its own since release 128
   (plans/menus.md, answer 3: "Settings is a short list of its groups.
   Each group opens its own page. Search at the top finds any setting
   and opens its page at it.").

   /settings/ lists them, one row each, in one list with a line between
   every two rows: the group's icon, its name and, where the group has
   one, its current value at the right (`value`: the control it shows,
   or "theme", "profile" or "account"; pages/settings-changed.js fills
   it in). Nothing is written under a group's name (the owner, November
   22, 2026). `description` is the group's page's description for
   search results and link previews only: plain words, true in the
   build it is in, ending with a stop; the list never shows it.
   /settings/<id>/ is the group's page, made of its `parts`: the files
   of src/_includes/partials/settings/, in order, each a category of the
   page as it was (src/settings.njk includes them).

   `pages` is what src/settings.njk paginates over: the list first,
   then each group of this build. Account is only in a build with
   accounts. */
import { withPlaceIcons } from "../../lib/icon-family.js";
import site from "./site.js";

const ACCOUNTS = site.accounts.enabled;

const ALL = [
  { id: "account", icon: "circle-user", value: "account", accountsOnly: true, parts: ["account"], description: "Sign in, friends, and your public page." },
  { id: "profile-and-data", icon: "user-check", value: "profile", parts: ["profile-and-data", "privacy"], description: "Profiles, backups, and privacy." },
  { id: "typing-test", icon: "timer", value: "set-language", parts: ["typing-test", "modifiers"], description: "Rules, mistakes, and modifiers." },
  { id: "while-you-type", icon: "gauge", value: "pref-typingFont", parts: ["while-you-type", "text-and-cursor"], description: "Live numbers, text, and cursor." },
  { id: "after-a-run", icon: "flag", parts: ["after-a-run"], description: "Results card and daily goal." },
  { id: "look", icon: "palette", value: "theme", parts: ["look"], description: "Theme and background picture." },
  { id: "reading", icon: "book-open", parts: ["reading"], description: "The reader, highlights, and notes." },
  { id: "sound", icon: "volume-2", value: "pref-soundTheme", parts: ["sound"], description: "Key sounds and background sound." },
  { id: "keyboard", icon: "keyboard", value: "set-layout", parts: ["keyboard"], description: "Layout and on-screen keyboard." },
  { id: "accessibility", icon: "a-large-small", parts: ["accessibility"], description: "Screen readers and shortcuts." },
];

const groups = ALL.filter((g) => ACCOUNTS || !g.accountsOnly).map((g) => ({ ...g, href: `/settings/${g.id}/` }));

/* Each link takes the icon of its own address (lib/icon-family.js). */
export default withPlaceIcons({
  groups,
  /* Every group of either build, for the gates and the old addresses. */
  all: ALL.map((g) => g.id),
  pages: [{ id: "", hub: true, href: "/settings/" }, ...groups],
});
