/* The navigation: four sections and the footer, in one place
   (plans/navigation.md, sections 4 and 6; the owner's decisions of 31
   October in plans/app.md, 9 to 12 and 40 to 44).

   Everything that lists the site's places reads this file, so they
   cannot drift apart: the header's section panels (from 768 px), the
   phone menu, the bottom bar's tabs, the footer, and the site search's
   section names and old description words (/data/nav-index.json, from
   src/nav-index-data.njk). The gates read it too (check-menu-coverage,
   check-menu-subtext, check-voice, check-bottom-bar), each run with the
   same GT_ACCOUNTS as the build it checks.

   For each section: its label, its id, the Lucide icon its tab uses,
   the address its tab opens, and its groups of links. Which section a
   page belongs to is assets/js/nav-current.js, shared with the browser.

   For each link:
     label     the link's text, and nothing else (check-menu-subtext);
     href      where it goes;
     keywords  the old description words, for the site search only;
     phoneTop  one of the two links that become the buttons at the top
               of the phone menu ("Start typing", "Today's quote"), and
               are left out of that menu's Practice list;
     note      plain text the browser writes beside the link, never in
               it: "you" (streak, level and best speed), "account" (who
               is signed in), "inbox" (the unread count);
     id        a hook for the browser: "next-lesson" has its address
               worked out from this browser's progress.
   Links only in builds with accounts are not in the list at all
   without them, so no page, menu or count can mention them. */

import site from "./site.js";
import lessons from "./lessons.js";
import { courseOrder } from "../assets/js/engine/course.js";
import { sectionOf } from "../assets/js/nav-current.js";

const ACCOUNTS = site.accounts.enabled;
const ORDER = courseOrder(lessons.map((l) => l.id));

const sections = [
  {
    id: "practice",
    label: "Practice",
    icon: "keyboard",
    href: "/",
    groups: [
      {
        id: "type",
        label: "Type",
        items: [
          { label: "Start typing", href: "/", phoneTop: true, keywords: "test typing test start begin timed words quote zen tape" },
          { label: "Today's quote", href: "/practice/?mode=quote&quote=daily", phoneTop: true, keywords: "daily quote one quote per day shared" },
          { label: "Adaptive practice", href: "/practice/?mode=adaptive", keywords: "weak keys letter pairs personalized adaptive" },
          { label: "Your texts", href: "/custom/", keywords: "paste upload file chapter your own text" },
        ],
      },
      {
        id: "games",
        label: "Games",
        items: [
          { label: "Catch the Word", href: "/practice/game/", keywords: "falling words game" },
          { label: "Typing Race", href: "/practice/race/", keywords: "race ghost game" },
          { label: "Boss Battle", href: "/practice/boss/", keywords: "boss battle hp game" },
          { label: "All games", href: "/games/", keywords: "every game mini-games play" },
        ],
      },
    ],
  },
  {
    id: "learn",
    label: "Learn",
    icon: "graduation-cap",
    href: "/lessons/",
    groups: [
      {
        id: "lessons",
        label: "Lessons",
        items: [
          /* The first lesson not yet passed, in teaching order. Until the
             browser has looked (and with nothing passed) that is the first
             lesson of the course; once every lesson is passed the link is
             hidden. Worked out from this browser's progress, storing
             nothing (decision 43). */
          { label: "Next lesson", href: `/practice/?lesson=${ORDER[0]}`, id: "next-lesson", keywords: "continue course next lesson" },
          { label: "All lessons", href: "/lessons/", keywords: "course curriculum home row lessons in order" },
        ],
      },
      {
        id: "drills",
        label: "Drills",
        items: [
          { label: "Home row", href: "/practice/?drill=home-row", keywords: "a s d f j k l home row drill" },
          { label: "Top row", href: "/practice/?drill=top-row", keywords: "q w e r t y u i o p top row drill" },
          { label: "Bottom row", href: "/practice/?drill=bottom-row", keywords: "z x c v b n m bottom row drill" },
          { label: "All drills", href: "/drills/", keywords: "finger row key cluster code numpad drills" },
        ],
      },
      {
        id: "challenges",
        label: "Challenges",
        items: [
          { label: "Sprint", href: "/practice/?mode=time&duration=60&challenge=sprint", keywords: "sprint challenge 60 seconds" },
          { label: "All challenges", href: "/challenges/", keywords: "goals speed accuracy stamina challenges" },
        ],
      },
    ],
  },
  {
    id: "library",
    label: "Library",
    icon: "library",
    href: "/library/",
    /* On a phone the Library tab opens a sheet of this section's links
       instead of going to /library/ (the owner's request of 1 November):
       the bar's other tabs reach a hub, and Library has six. */
    sheet: true,
    groups: [
      {
        id: "texts",
        label: null,
        items: [
          { label: "Books", href: "/library/", keywords: "public domain books project gutenberg classics novels" },
          { label: "Quotes", href: "/quotes/", keywords: "quotes collection browse" },
          { label: "Poetry", href: "/poetry/", keywords: "poems frost dickinson whitman shakespeare blake" },
          { label: "Idioms", href: "/idioms/", keywords: "idioms sayings meanings phrases" },
          { label: "Fables and parables", href: "/parables/", keywords: "aesop fables parables moral stories" },
          { label: "Word lists", href: "/wordlists/", keywords: "word lists languages code vocabulary english 1k 5k 10k" },
        ],
      },
    ],
  },
  {
    id: "you",
    label: "You",
    icon: "circle-user",
    href: "/stats/",
    groups: [
      {
        id: "you",
        label: null,
        items: [
          { label: "Stats", href: "/stats/", note: "you", keywords: "your stats heatmap trend streak speed accuracy" },
          { label: "Personal bests", href: "/stats/#mode-bests", keywords: "best scores records personal best" },
          { label: "Achievements", href: "/stats/#achievements-grid", keywords: "badges achievements" },
          ...(ACCOUNTS ? [
            { label: "Leaderboards", href: "/leaderboards/", keywords: "ranked runs leaderboard" },
            { label: "Daily ranked run", href: "/practice/?ranked=daily", keywords: "daily ranked same words for everyone" },
          ] : []),
          { label: "Settings", href: "/settings/", keywords: "settings profile theme layout preferences export" },
          ...(ACCOUNTS ? [
            { label: "Account", href: "/settings/#account-card", note: "account", keywords: "account sign in sync" },
          ] : []),
          { label: "Inbox", href: "/inbox/", note: "inbox", keywords: "inbox announcements news notices updates unread messages" },
        ],
      },
    ],
  },
];

/* One line at the foot of every page, and "More" in the phone menu
   (decision 41). Blog and Contribute are not here: the blog is being
   removed (decision 42) and the contribute forms are joining the
   contact page (decisions 28 and 29), each in a change of its own. */
const footer = [
  { label: "Guide", href: "/guide/", keywords: "guide help how to use everything you need to know" },
  { label: "FAQ", href: "/faq/", keywords: "faq questions common answered" },
  { label: "About", href: "/about/", keywords: "about why this exists site maker" },
  { label: "Support", href: "/support/", keywords: "support donate tip money ko-fi sponsors stripe supporters" },
  { label: "Contact", href: "/contact/", keywords: "contact email feedback bug feature hello report" },
  { label: "Privacy", href: "/privacy/", keywords: "privacy policy data privacy-first analytics no cookies" },
  { label: "Terms", href: "/terms/", keywords: "terms of use plain-english" },
  { label: "License", href: "/license/", keywords: "license proprietary copyright code public domain content third party credits" },
  { label: "Site map", href: "/sitemap/", keywords: "sitemap full index pages every page one list" },
];

const allItems = () => sections.flatMap((s) => s.groups.flatMap((g) => g.items.map((i) => ({ ...i, section: s }))));

/* The page an item page belongs to, for its one "back" link and its
   BreadcrumbList (plans/navigation.md, section 12). An item page is an
   address one level under a page the menus link, such as a book under
   /library/ or a word list under /wordlists/; its parent is named as the
   menu names it ("Books", "Word lists"). Every other page has none: the
   four menus, the bottom bar and the footer already say where it sits. */
const indexPages = new Map(allItems().filter((i) => /^\/[a-z-]+\/$/.test(i.href)).map((i) => [i.href, i.label]));
function parentOf(url) {
  const m = /^(\/[a-z-]+\/)[^/]+\/$/.exec(String(url || ""));
  if (!m || !indexPages.has(m[1])) return null;
  return { label: indexPages.get(m[1]), href: m[1] };
}

export default {
  sections,
  footer,
  /* Lesson ids in teaching order, for /data/course-order.json: the
     browser fetches it only when somebody has passed a lesson. */
  courseOrder: ORDER,
  /* The site search's entries for every place the navigation names,
     with the section it sits in ("More" for the footer). */
  searchIndex: [
    ...allItems().map((i) => ({ title: i.label, url: i.href, section: i.section.label, keywords: i.keywords || "" })),
    ...footer.map((i) => ({ title: i.label, url: i.href, section: "More", keywords: i.keywords || "" })),
  ],
  /* For the templates: the section a page belongs to, from its path. */
  sectionOf,
  /* For the templates: an item page's parent, or null. */
  parentOf,
};
