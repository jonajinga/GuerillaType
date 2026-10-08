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
    id: "welcome",
    date: "2026-10-08",
    title: "Welcome to the inbox",
    body: [
      "This is where news about GuerillaType goes: a new feature worth knowing about, a change to how something works, or anything the site needs to tell everyone who uses it. It is a notice board, not a mailbox. Nobody can send you anything here, and nothing you do is sent anywhere from it.",
      ACCOUNTS
        ? "The number on the menu counts the announcements you have not opened this page to see. Opening it marks them read in this browser, and in your other browsers too if this profile is in your account."
        : "The number on the menu counts the announcements you have not opened this page to see. Opening it marks them read, in this browser.",
      "Three smaller things arrived with it. You can tag a finished run with words like warm-up, tired or new keyboard from its results card, and filter your history by them on the stats page. You can save your settings as presets, in Settings. And you can add a quote to your favourites and rate it, then type only your favourites from the quotes page.",
    ],
  },
];

const toIso = (d) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T00:00:00.000Z` : new Date(d).toISOString());

export default ANNOUNCEMENTS
  .map((a) => ({ ...a, at: toIso(a.date) }))
  .sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
