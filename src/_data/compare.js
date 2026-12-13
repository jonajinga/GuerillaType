/* The comparison with other typing sites (the owner, December 13, 2026:
   a small table on the About page and the whole comparison on a page of
   its own; plans/compare.md records the rule and how it is kept true).

   Two halves:

   - This site's column, here: every count worked out from the data, and
     every line true in the build it is in (a place only the build with
     accounts has says so through ACCOUNTS).
   - Every other site's column, in src/_data/compareSites/<slug>.json:
     only what was seen on that site itself, each cell with the address
     it was seen at and the day it was checked. A cell nobody could
     check says "Not checked"; it is never guessed.

   The rows and their groups are here, once, so the table, a site's own
   page and the About page's small table cannot drift apart. */
import site from "./site.js";
import lessons from "./lessons.js";
import books from "./books.js";
import games from "./games.js";
import layouts from "./layouts.js";
import languagesShown from "./languagesShown.js";
import wordlists from "./wordlists.js";
import themes from "./themes.js";
import soundThemes from "./soundThemes.js";
import quotes from "./quotes.js";

const ACCOUNTS = site.accounts.enabled;
const n = (x) => Number(x).toLocaleString("en-US");
const len = async (d) => { const v = typeof d === "function" ? await d() : d; return Array.isArray(v) ? v.length : 0; };

export const GROUPS = [
  { id: "cost", label: "Cost and accounts", rows: [
    ["free", "Everything free"], ["paid_plan", "Paid plan"], ["ads", "Ads"],
    ["account_needed", "Account needed"], ["signin_methods", "Ways to sign in"] ] },
  { id: "learning", label: "Learning", rows: [
    ["lessons", "Lessons from the first key"], ["adaptive", "Practice on your weak keys"] ] },
  { id: "tests", label: "Tests", rows: [
    ["timed_tests", "Timed tests"], ["word_tests", "Word-count tests"], ["quotes", "Quotes"], ["punct_numbers", "Punctuation and numbers"] ] },
  { id: "texts", label: "Things to type", rows: [
    ["books", "Whole books"], ["own_text", "Your own texts"], ["code", "Code"] ] },
  { id: "play", label: "Play and compete", rows: [
    ["games", "Games"], ["live_races", "Live races"], ["duels", "Duels by link"], ["leaderboards", "Leaderboards"] ] },
  { id: "stats", label: "Stats", rows: [
    ["stats_history", "History and charts"], ["key_stats", "Stats for each key"], ["export", "Export your data"] ] },
  { id: "keyboards", label: "Keyboards and languages", rows: [
    ["layouts", "Keyboard layouts"], ["languages", "Languages and word lists"] ] },
  { id: "look", label: "Look and sound", rows: [ ["themes", "Themes"], ["sounds", "Sounds"] ] },
  { id: "runs", label: "Where it runs", rows: [ ["offline", "Offline, or installed as an app"], ["mobile", "On a phone"] ] },
  { id: "open", label: "Openness and privacy", rows: [
    ["open_source", "Open source"], ["privacy_notes", "What it collects"] ] },
  { id: "schools", label: "Schools", rows: [ ["classes", "Classes and teachers"] ] },
];

/* The sites, in the order the tables list them: the four the owner named
   first, then the rest by name. Each is a file in compareSites/. */
export const ORDER = ["monkeytype", "typegg", "typersguild", "typelit", "10fastfingers", "keybr", "ratatype", "typeracer", "typingclub", "typingcom"];

/* The About page's small table: four plain rows a reader can check. */
export const SHORT = [["lessons", "Lessons"], ["books", "Books"], ["own_text", "Your texts"], ["ads", "No ads"]];

export default async function () {
  const c = {
    lessons: await len(lessons), books: await len(books), games: await len(games), layouts: await len(layouts),
    languages: await len(languagesShown), wordlists: await len(wordlists), themes: await len(themes),
    sounds: await len(soundThemes), quotes: await len(quotes),
  };
  const ours = {
    free: { value: "Yes", note: "Every feature is open to every visitor." },
    paid_plan: { value: "No", note: "" },
    ads: { value: "No", note: "" },
    account_needed: ACCOUNTS
      ? { value: "No", note: "Tests and progress work without one. An account adds sync between devices and the leaderboards." }
      : { value: "No", note: "Progress is kept in your browser." },
    signin_methods: ACCOUNTS
      ? { value: "Google, GitHub, an emailed link, or a passkey", note: "No password." }
      : { value: "None", note: "This build has no accounts." },
    lessons: { value: `Yes, ${n(c.lessons)}`, note: "From single keys on the home row to prose, poetry, and speeches." },
    adaptive: { value: "Yes", note: "Adaptive practice and the coach both read the keys you miss." },
    timed_tests: { value: "Yes", note: "15, 30, 60, and 120 seconds, or a length you set." },
    word_tests: { value: "Yes", note: "10, 25, 50, and 100 words, or a count you set." },
    quotes: { value: `Yes, ${n(c.quotes)}`, note: "" },
    punct_numbers: { value: "Yes", note: "" },
    books: { value: `Yes, ${n(c.books)}`, note: "Public-domain books, typed a page at a time." },
    own_text: { value: "Yes", note: "Paste a text, or add a Word, EPUB, PDF, Markdown, or plain-text file." },
    code: { value: "Yes", note: "Word lists of code, in the Code group." },
    games: { value: `Yes, ${c.games}`, note: "" },
    live_races: ACCOUNTS ? { value: "Yes", note: "A duel can be live." } : { value: "No", note: "" },
    duels: ACCOUNTS ? { value: "Yes", note: "With an account." } : { value: "No", note: "" },
    leaderboards: ACCOUNTS ? { value: "Yes", note: "With an account; runs are replayed by the server." } : { value: "No", note: "" },
    stats_history: { value: "Yes", note: "" },
    key_stats: { value: "Yes", note: "Keys, fingers, pairs, and a keyboard map." },
    export: { value: "Yes", note: "Every profile exports as one JSON file." },
    layouts: { value: `Yes, ${c.layouts}`, note: "" },
    languages: { value: `${c.languages} languages`, note: `${n(c.wordlists)} word lists.` },
    themes: { value: `Yes, ${c.themes}`, note: "And a theme of your own." },
    sounds: { value: `Yes, ${c.sounds} sets`, note: "" },
    offline: { value: "Yes", note: "It can be installed, and what you have opened works offline." },
    mobile: { value: "Yes", note: "The site works on a phone; there is no app in a store." },
    open_source: { value: "Yes", note: "The source is public, and the site's own words are in the public domain." },
    privacy_notes: { value: "Pages opened and how runs went", note: "Never what you typed, and with no cookies. A switch in Settings turns the count off." },
    classes: ACCOUNTS ? { value: "Yes", note: "Classes and families, with a progress link." } : { value: "No", note: "" },
  };
  /* A mark for each of this site's cells, as the other sites' cells have:
     "No" answers no, "None" too; everything else is yes. */
  for (const k of Object.keys(ours)) ours[k].mark = /^(No|None)\b/.test(ours[k].value) ? "no" : "yes";
  return { groups: GROUPS, short: SHORT, order: ORDER, ours, accounts: ACCOUNTS };
}
