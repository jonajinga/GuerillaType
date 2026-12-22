/* The topic "Rules and modifiers" of the guide (plans/guide-wiki.md, section 2). One file a topic: its writer
   edits only this file and the articles it names. An article is
   { slug, title, part?, accounts?, summary?, asks?, covers?, also?, open? }; the
   fields are read and checked by src/_data/guideWiki.js (see its top). */
export default {
  id: "rules-and-modifiers",
  title: "Rules and modifiers",
  line: "How strict a test is, and the twists you can add to it.",
  groups: [
    { title: "Rules", articles: [
      {
        slug: "test-behavior", title: "Test rules",
        summary: "Where the rules of a test are, what starts on, and which rules apply in a test, in practice, in a challenge and in an endless run.",
        asks: ["which rules are turned on at first", "rules before I change anything", "test rules", "how strict is a test", "where are the typing rules", "rules in practice", "what is on by default", "test behavior"],
        also: ["rule-levels", "assists", "difficulty-and-minimums", "mistakes", "runs-that-set-no-best"],
        open: [{ label: "Open Settings, Typing test", href: "/settings/typing-test/" }, { label: "Open the typing test", href: "/" }],
      },
      {
        slug: "rule-levels", title: "Rule levels",
        summary: "The five levels a test is typed at, how the rules make the level, and how to choose one on the test or in Settings.",
        asks: ["rule level", "standard assisted strict expert master", "what is assisted", "what is strict mode", "change the rules of a test", "level in settings", "why do I have separate bests"],
        covers: ["rule:*", "setting:pref-ruleLevel"],
        also: ["assists", "difficulty-and-minimums", "personal-bests", "runs-that-set-no-best", "test-behavior"],
        open: [{ label: "Open Settings, Typing test", href: "/settings/typing-test/" }, { label: "Open the typing test", href: "/" }],
      },
      {
        slug: "assists", title: "Assists",
        summary: "The four assists that make a test more forgiving, what each does, and when one does nothing.",
        asks: ["ignore capital letters", "let a missed letter pass", "forgive errors", "ignore capitalization", "skip punctuation", "accents optional", "lazy mode", "make typing easier"],
        covers: ["setting:pref-forgiveErrors", "setting:pref-ignoreCapitalization", "setting:pref-skipPunctuation", "setting:pref-lazyMode"],
        also: ["rule-levels", "mistakes", "difficulty-and-minimums", "test-behavior"],
        open: [{ label: "Open Settings, Typing test", href: "/settings/typing-test/" }],
      },
      {
        slug: "difficulty-and-minimums", title: "Difficulty and minimums",
        summary: "What fails a test: Expert and Master, Opposite-hand Shift, and the minimum speed, accuracy and burst, and where they apply.",
        asks: ["expert difficulty", "master difficulty", "minimum speed", "minimum accuracy", "minimum burst", "opposite hand shift", "why did my test fail", "fail a test on purpose", "a speed that ends the test when I slow down"],
        covers: ["setting:pref-difficulty", "setting:pref-oppositeShift", "setting:pref-minWpm", "setting:pref-minAcc", "setting:pref-minBurst", "setting:pref-minBurstMode", "setting:pref-failRulesAlso"],
        also: ["rule-levels", "mistakes", "runs-that-set-no-best", "test-behavior"],
        open: [{ label: "Open Settings, Typing test", href: "/settings/typing-test/" }],
      },
      {
        slug: "mistakes", title: "Mistakes",
        summary: "What counts as a mistake, what a wrong key does, how it shows, and the settings that let you fix it.",
        asks: ["stop on error", "delete on error", "backspace", "what counts as a mistake", "show a wrong key", "hide mistakes", "end on the last letter", "cursor stops at wrong key", "one extra letter", "I missed a letter and everything is wrong", "missed a space", "strict matching", "space skips words"],
        covers: ["setting:pref-stopOnErrorMode", "setting:pref-stopOnError", "setting:set-freedom", "setting:pref-deleteOnError", "setting:pref-indicateTypos", "setting:pref-blindMode", "setting:pref-confidenceMode", "setting:pref-strictMatching", "setting:pref-strictSpace", "setting:pref-ignoreLeadSpace", "setting:pref-lockCorrectWords", "setting:pref-quickEnd", "setting:pref-hideExtraLetters"],
        also: ["assists", "difficulty-and-minimums", "accuracy-before-speed", "test-behavior"],
        open: [{ label: "Open Settings, Typing test", href: "/settings/typing-test/" }],
      },
      {
        slug: "runs-that-set-no-best", title: "Runs that set no best",
        summary: "What a run needs to set a personal best, what each reason on the results card means, and which runs are not saved at all.",
        asks: ["why no personal best", "run did not set a best", "no best", "what counts as a personal best", "ended early", "paused test", "repeat sets no best", "too short to count"],
        also: ["personal-bests", "rule-levels", "test-modifiers", "difficulty-and-minimums", "test-behavior"],
        open: [{ label: "Open the typing test", href: "/" }, { label: "Open personal bests in stats", href: "/stats/#mode-bests" }],
      },
    ] },
    { title: "Modifiers", articles: [
      {
        slug: "test-modifiers", title: "Modifiers",
        summary: "What a modifier is, how to turn one on, which tests take them, and what a run with one on does.",
        asks: ["two modifiers at the same time", "combine modifiers", "modifiers", "test modifiers", "turn on a modifier", "turn off a modifier", "modifiers on", "no restart", "twists on a test", "modifier clash"],
        covers: ["modifier:noRestart"],
        also: ["word-modifiers", "view-modifiers", "motion-modifiers", "listening-modifiers", "layout-modifiers", "runs-that-set-no-best"],
        open: [{ label: "Open Settings, Modifiers", href: "/settings/typing-test/#modifiers" }, { label: "Open the typing test", href: "/" }],
      },
      {
        slug: "word-modifiers", title: "Word modifiers",
        summary: "The modifiers that change the words of a test, with the letter held back, mixed languages, generated words, poems and Wikipedia.",
        asks: ["backward words", "random capitals", "more punctuation", "morse code test", "binary typing", "mixed languages", "type poems in a test", "letter held back"],
        covers: ["modifier:backward", "modifier:randomCaps", "modifier:capitals", "modifier:morePunct", "modifier:moreNumbers", "modifier:madeUp", "modifier:growing", "modifier:shrinking", "modifier:noLetter", "modifier:mixed", "modifier:allCaps", "modifier:altCase", "modifier:plain", "modifier:doubled", "modifier:rot13", "modifier:morse", "modifier:commonFirst", "modifier:weakKeys", "modifier:randomLetters", "modifier:symbols", "modifier:randomChars", "modifier:binary", "modifier:hex", "modifier:ipv4", "modifier:ipv6", "modifier:arrows", "modifier:poems", "modifier:wiki", "setting:pref-modLetter", "setting:pref-modList1", "setting:pref-modList2", "setting:pref-modList3", "setting:pref-modList4"],
        also: ["test-modifiers", "view-modifiers", "layout-modifiers", "runs-that-set-no-best"],
        open: [{ label: "Open Settings, Modifiers", href: "/settings/typing-test/#modifiers" }],
      },
      {
        slug: "view-modifiers", title: "View modifiers",
        summary: "The modifiers that change how the text looks or how much of it you see, such as Mirrored, Memory and Read ahead.",
        asks: ["mirrored text", "upside down text", "hide the next words", "one word at a time", "memory test", "read ahead", "blurred words", "scan lines"],
        covers: ["modifier:fade", "modifier:hideAhead", "modifier:oneWord", "modifier:mirror", "modifier:upsideDown", "modifier:readAhead", "modifier:memory", "modifier:scanLines", "modifier:reversed", "modifier:shuffled", "modifier:missing", "modifier:everyOther", "modifier:blurAhead", "setting:pref-modAhead", "setting:pref-modReadAhead"],
        also: ["test-modifiers", "word-modifiers", "listening-modifiers", "layout-modifiers"],
        open: [{ label: "Open Settings, Modifiers", href: "/settings/typing-test/#modifiers" }],
      },
      {
        slug: "motion-modifiers", title: "Motion modifiers",
        summary: "The modifiers that move the text or the page, the warning that goes with them, and how reduced motion stops them.",
        asks: ["swaying text", "shaking text", "spinning text", "moving background", "breathing text", "wavy letters", "motion sickness modifier", "stop the moving text"],
        covers: ["modifier:sway", "modifier:spin", "modifier:shake", "modifier:spinLetters", "modifier:drift", "modifier:breathe", "modifier:wave"],
        also: ["test-modifiers", "view-modifiers", "accessibility"],
        open: [{ label: "Open Settings, Modifiers", href: "/settings/typing-test/#modifiers" }],
      },
      {
        slug: "listening-modifiers", title: "Listening modifiers",
        summary: "The two modifiers that say each word aloud, whose voice they use, and what they do not go with.",
        asks: ["read each word out loud", "hear each word", "listen only", "say the words aloud", "type what I hear", "speak the words", "no voice"],
        covers: ["modifier:speak", "modifier:listenOnly"],
        also: ["test-modifiers", "view-modifiers", "dictation"],
        open: [{ label: "Open Settings, Modifiers", href: "/settings/typing-test/#modifiers" }],
      },
      {
        slug: "layout-modifiers", title: "Layout modifiers",
        summary: "The modifiers that change the keys: layout cycling, mirrored keys, no spaces and underscores for spaces.",
        asks: ["layout cycling", "mirrored keys", "no spaces", "underscores for spaces", "switch layout while typing", "practice dvorak and qwerty together"],
        covers: ["modifier:layouts", "modifier:mirrorKeys", "modifier:noSpace", "modifier:underscores", "setting:pref-modLayout1", "setting:pref-modLayout2", "setting:pref-modLayout3", "setting:pref-modLayout4", "setting:pref-modLayoutEvery"],
        also: ["test-modifiers", "view-modifiers", "word-modifiers"],
        open: [{ label: "Open Settings, Modifiers", href: "/settings/typing-test/#modifiers" }],
      },
    ] },
  ],
};
