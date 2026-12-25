/* The topic "Start here" of the guide (plans/guide-wiki.md, section 2). One file a topic: its writer
   edits only this file and the articles it names. An article is
   { slug, title, part?, accounts?, summary?, asks?, covers?, also?, open? }; the
   fields are read and checked by src/_data/guideWiki.js (see its top). */
export default {
  id: "start-here",
  title: "Start here",
  line: "The first ten minutes, and what the site is.",
  groups: [
    { title: "First steps", articles: [
      {
        slug: "quick-start", title: "Quick start",
        summary: "The fastest ways to begin for a beginner, a casual visitor and an experienced typist, and where your progress is kept.",
        asks: ["how do I get started", "where do I begin", "first time here", "do I need an account", "where is my progress saved", "what should I do first"],
        covers: ["page:/"],
        also: ["where-to-start", "take-the-tour", "practice-modes", "lessons"],
        open: [{ label: "Open the typing test", href: "/" }, { label: "Open the lessons", href: "/lessons/" }],
      },
      {
        slug: "take-the-tour", title: "Take the tour",
        summary: "What the tour is, how to start it, what each step shows, and how to leave it and pick it up again.",
        asks: ["take the tour", "site tour", "walkthrough", "show me around", "leave the tour", "restart the tour", "tour button gone"],
        covers: ["page:/guide/"],
        also: ["quick-start", "where-to-start", "search"],
        open: [{ label: "Take the tour", href: "/?tour" }, { label: "Open the guide", href: "/guide/" }],
      },
      {
        slug: "where-to-start", title: "Where to start",
        summary: "Where to begin if you are new to touch typing, and where if you can already touch type.",
        asks: ["never learned to type properly", "where should I begin", "new to touch typing", "learn touch typing", "home row", "which finger on which key", "how to start typing lessons", "beginner"],
        also: ["posture-and-the-keyboard", "accuracy-before-speed", "lessons", "quick-start"],
        open: [{ label: "Open the lessons", href: "/lessons/" }, { label: "Take a one-minute test", href: "/practice/?mode=time&duration=60" }],
      },
      {
        slug: "posture-and-the-keyboard", title: "Posture and the keyboard",
        summary: "How to sit, where to put the screen, and how to hold your hands, with a word on breaks.",
        asks: ["how to sit when typing", "hand position", "wrist pain", "take a break", "posture", "keyboard height"],
        also: ["where-to-start", "accuracy-before-speed", "accessibility"],
      },
      {
        slug: "accuracy-before-speed", title: "Accuracy before speed",
        summary: "Why to slow down until the mistakes stop, how much accuracy is enough, and the setting that holds the cursor at a wrong key.",
        asks: ["accuracy or speed first", "why am I making mistakes", "how accurate should I be", "slow down to speed up", "stop on error"],
        also: ["where-to-start", "test-behavior", "posture-and-the-keyboard"],
        open: [{ label: "Open Settings, Typing test", href: "/settings/typing-test/" }, { label: "Open stats", href: "/stats/" }],
      },
    ] },
    { title: "About the site", articles: [
      {
        slug: "who-it-is-for", title: "Who it is for", part: "who-it-is-for.md",
        summary: "Who the site is for, and where each kind of typist can begin.",
        asks: ["who is this site for", "is it for beginners", "is it only for beginners", "is it for programmers", "what is GuerillaType", "about this site", "can I practice typing code"],
        covers: ["page:/about/"],
        also: ["why-it-exists", "quick-start", "where-to-start"],
        open: [{ label: "Open the typing test", href: "/" }, { label: "Open What is GuerillaType?", href: "/about/" }],
      },
      {
        slug: "why-it-exists", title: "Why GuerillaType was made",
        summary: "What the site is built around, and what stays on your device.",
        asks: ["why was this made", "what makes this site different", "does it track me", "what is collected", "count my visits", "why GuerillaType was made"],
        also: ["who-it-is-for", "free", "privacy"],
      },
      {
        slug: "free", title: "Free",
        summary: "That every feature is free for every visitor, how the site's own words are licensed, and where to send feedback.",
        asks: ["is it free", "are there ads", "is there a paid version", "can I copy the site's text", "public domain", "license"],
        also: ["why-it-exists", "who-it-is-for", "contact-and-suggestions", "privacy"],
        open: [{ label: "Open the license page", href: "/license/" }, { label: "Open the contact page", href: "/contact/" }],
      },
      {
        slug: "accessibility", title: "Accessibility",
        summary: "What the site does for keyboard-only use, screen readers, speech, less motion, contrast and easier reading, and the settings that help.",
        asks: ["screen reader", "keyboard only", "reduce motion", "high contrast", "dyslexia font", "read aloud", "skip link", "turn off shortcuts"],
        covers: [
          "setting:pref-readAloud", "setting:pref-speech", "setting:pref-speechVoice", "setting:pref-speechRate",
          "setting:pref-speechVolume", "setting:pref-singleKeyShortcutsOff", "setting:pref-commandList",
          "setting:pref-recentSearches", "setting:pref-motion",
        ],
        also: ["keyboard-shortcuts", "settings", "search", "posture-and-the-keyboard"],
        open: [{ label: "Open Settings, Accessibility", href: "/settings/accessibility/" }],
      },
      {
        slug: "words-the-site-uses", title: "Words the site uses",
        summary: "What the site means by test, run, practice, personal best, wpm, accuracy, level, measured speed, rank, mission and GuerillaCoin.",
        asks: ["what does wpm mean", "what is raw speed", "what is consistency", "difference between test and practice", "what is a run", "what is measured speed", "glossary"],
        also: ["xp-and-levels", "stats", "practice-modes", "guerillacoin", "missions"],
        open: [{ label: "Open stats", href: "/stats/" }],
      },
    ] },
  ],
};
