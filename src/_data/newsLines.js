/* Announcements (release 108): one short line at the top of every page,
   one at a time, and only real news: a new book, a new game or a new mode
   (owner, December 7, 2026; the seasonal and nudge lines are gone), from its start day to its end day, in the visitor's own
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
];

export default LIST;
