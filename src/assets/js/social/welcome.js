/* The welcome dispatch (22 November 2026), one source for its words:
   the account service puts it in a new account's Field Post
   (workers/api/src/social/welcome.ts) and fills it in from here, and the
   Field Post draws it (pages/inbox-page.js). Pure: no DOM.

   The owner's decisions of 22 November 2026:
     "Every new account should come with a nice 'Welcome to the
      Revolution' message and call each user Comrade."
     "Definitely include my handle in the dispatch and invite them to add
      me as a friend and send me a duel as well (ps message)."
     "Every part of the site is free." (the first paragraph's last line)
   and, earlier: "GuerillaType is a maximalist typing website and we hope
   to offer you the tyranny of choice!"

   Every line was checked against the code before it shipped:
   - a public page starts on, and its owner turns it off on Your public
     page, under You (23 November 2026: every feature starts on,
     including what shows a person to others; sync/publish.js publishes
     it, and profile/routes.ts keeps the choice to turn it off);
   - friends can be added with an invite link (social/invites.ts), and
     there is no search for people (social/routes.ts);
   - open duels and the leaderboards are under Compete (navigation.js),
     and the dispatch exists only in the build with accounts.
   - (22 November 2026, later) a new account starts as the owner's
     friend (workers/api/src/social/owner-friend.ts), and People, under
     You, Friends, has Following beside each friend, which ends it.
   The approved list also said "You choose which ones you get in
   Settings." That was not true: the switches for what reaches the Field
   Post are on the Field Post itself, under What can reach you, and
   Settings holds only the switches for notifications on a device. The
   owner's plain words of 22 November 2026 say where they are.

   Only the welcome dispatch calls anyone Comrade; every other line on
   the site still says "you". */

/* The owner's own few lines, one wording for the welcome and for the
   dispatch below (the owner, December 24, 2026: "yes join the version
   and drop ps"). True of both: every account is made the owner's friend
   by the service, a new one as it is made. */
export const ownerNote = (boss) => `I am ${boss || "the site's owner"}, and I built this place. I have added you as a friend, so you can send me a duel. You can remove me from your friends at any time, the same as anyone, under You → Friends → People.`;

export const WELCOME_KIND = "welcome";

/* What the dispatch says, for the account `handle`. `owner` is the
   owner's handle, or "" when there is none to name (OWNER_ACCOUNT unset,
   or the new account is the owner's own): then the owner's lines and
   the links are left out. */
export function welcomeDispatch(handle, owner = "") {
  const who = typeof handle === "string" && handle ? handle : "";
  const boss = typeof owner === "string" && owner && owner !== who ? owner : "";
  return {
    title: who ? `Welcome to the Revolution, Comrade ${who}` : "Welcome to the Revolution, Comrade",
    body: [
      "You have joined the ranks. Your account keeps your runs, your personal bests, and your settings in step on every device you use. Every part of the site is free.",
      "GuerillaType is a maximalist typing site, and we hope to offer you the tyranny of choice: tests, lessons, games, a library of books, duels and boards.",
    ],
    lead: "A few places to start:",
    list: [
      "Your public page is on, so others can see how you type. You can turn it off on Your public page, under You.",
      "Friends can be added with a link you send them. No one can find you by searching.",
      "Duels and boards are under Compete, when you want a fight.",
      "Notices like this one arrive here, in your inbox. Every kind starts on, and you can turn off any of them. Open your inbox and look under What can reach you.",
    ],
    close: "Type well, Comrade. The keyboard is the people's instrument.",
    sign: "GuerillaType",
    /* The owner's picture beside those lines (22 November 2026): the one
       the owner chose, as anyone's (release 205), which the account
       service fills in as the Field Post is read
       (workers/api/src/social/welcome.ts, welcomeFor), or none. */
    psPic: null,
    ps: boss ? ownerNote(boss) : null,
    /* Their way on: a duel sent to the owner (social/duels.ts),
       which needs the two to be friends and the owner's Duels switch
       on. A new account is the owner's friend from the start
       (workers/api/src/social/owner-friend.ts, the owner's decision of
       22 November 2026), so there is no Add friend here; once someone
       has removed the owner, the button says that a duel needs a
       friend. */
    links: boss ? [
      { action: "duel", handle: boss, label: "Send a duel" },
    ] : [],
  };
}

export const OWNER_FRIEND_KIND = "owner_friend";

/* The dispatch each account made before 22 November 2026 receives once,
   when it becomes the owner's friend (the owner, that day: "yes all
   accounts should be added as my friend."; workers/api/src/social/
   owner-friend.ts). In the owner's words, the welcome's own (ownerNote); the
   Field Post shows it only while the two are friends. `owner` is the
   owner's handle as it is now. The same shape as the welcome, so the
   Field Post draws both one way. */
export function ownerFriendDispatch(owner) {
  const boss = typeof owner === "string" && owner ? owner : "";
  return {
    title: boss ? `You are now friends with ${boss}` : "You are now friends with the site's owner",
    body: [
      ownerNote(boss),
    ],
    lead: "",
    list: [],
    close: "",
    sign: "",
    ps: null,
    psPic: null,
    links: boss ? [{ action: "duel", handle: boss, label: "Send a duel" }] : [],
  };
}

/* The whole dispatch as plain text, in order, for a search of the page
   or a check. */
export function welcomeText(w) {
  if (!w) return "";
  return [w.title, ...w.body, w.lead, ...w.list.map((l) => `- ${l}`), w.close, w.sign, ...(w.ps ? [w.ps] : [])].filter(Boolean).join("\n");
}
