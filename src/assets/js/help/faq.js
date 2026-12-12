/* Common questions, shown in the Guide tab under Read the guide. The
   owner, December 12, 2026: "I'd like more questions to fill that white
   space and I'd like these questions to be answered here instead of
   taking users to the user guide." So each has its answer here, written
   from the article it names and built into the page: a press shows it in
   the sheet at once, with the article's link under it, with no request
   to the account service and no model, signed in or not.

   The site keeps no record of what people ask (the privacy page), so the
   list is written by hand: the questions the guide's own test questions
   and first articles turn on, each short enough for one line on a phone.
   Each answer was written from its article and checked against it by
   hand; when the article changes, so must the answer. check-guide holds
   that each address lands on a real heading and that each title is its
   article's. */
export const FAQ = Object.freeze([
  { q: "Is it free?", url: "/guide/free/", title: "Free",
    a: "Yes. Every feature is there for every visitor, and there is no advertising. An account is optional and locks nothing." },
  { q: "Where do I start?", url: "/guide/where-to-start/", title: "Where to start",
    a: "If you are new to touch typing, start with the lessons, in order, and take a one-minute test when they feel easy. If you can already touch type, take a test and let stats show you what to practice." },
  { q: "Do I need an account?", url: "/guide/accounts/", title: "Accounts",
    a: "No. You do not need an account to use anything on the site. Without one, your runs, settings and progress are kept in this browser, on this device. Signing in is optional and locks nothing." },
  { q: "Where is my progress kept?", url: "/guide/quick-start/#where-your-progress-is-kept", title: "Quick start", heading: "Where your progress is kept",
    a: "In this browser, on this device, unless you sign in. Clearing the browser's site data clears it too, so make a copy first with Backup and transfer, in Settings under Profile and data." },
  { q: "What does wpm mean?", url: "/guide/words-the-site-uses/", title: "Words the site uses",
    a: "Words per minute, your speed. A word is five characters, and only the characters that stand right at the end count." },
  { q: "How do I restart a test?", url: "/guide/restart-keys/", title: "Restart keys",
    a: "Press Tab, then Enter within 2 seconds. The Restart button at the right of the test bar does the same, and Quick restart in Settings, under Typing test, can make one key restart on its own." },
  { q: "Why did my run set no best?", url: "/guide/runs-that-set-no-best/", title: "Runs that set no best",
    a: "A personal best comes only from a test that is finished, long enough, and typed with no modifier. A run that sets none is still saved, and the results card says why." },
  { q: "How do I turn off sounds?", url: "/guide/settings/#sound-settings", title: "Settings", heading: "Sound",
    a: "Sound starts off. To stop the key sounds, set Sound theme to Off in Settings, under Sound. A background sound never starts by itself." },
  { q: "How do I change the theme?", url: "/guide/settings/#look-settings", title: "Settings", heading: "Look",
    a: "Settings, in your menu, holds Theme: Light, Dark or System. All settings, at its foot, has every theme under Look." },
  { q: "Does it work offline?", url: "/guide/offline-and-installing/", title: "Offline and installing",
    a: "Every page you open while you are connected is kept in your browser, so you can open it again without a connection. Pages you have never opened need a connection, and so do sharing a result and sending a form." },
]);
