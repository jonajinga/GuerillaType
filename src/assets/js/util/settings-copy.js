/* The words of every setting, in one place (plans/quiet.md, decision 3
   and S9; phase 2 of the quiet redesign).

   A setting's name and its explanation were written by hand wherever
   the setting showed: the Settings page, Test rules, Quick settings,
   the header's Sound and Theme panels. They are written here once, and
   each of those reads them:

     the Settings page      src/_includes/partials/settings/*.njk, through
                            src/_data/settingsCopy.js
     Test rules             partials/practice/shell/test-rules.njk, the same way
     Quick settings         pages/quick-settings.js, and its items in
                            partials/practice/shell/more-menu.njk
     the header's panels    header-panels.js
     the command line       reads the built Settings page (scripts/lib/
                            command-index.mjs), so it follows
     the voice gate         scripts/check-voice.mjs reads every string here

   `npm run settings-copy` (scripts/check-settings-copy.mjs) holds the
   Settings parts to it: a label or a hint written by hand there, for a
   control listed here, fails.

   Plain data and a few small readers, no imports, so the build, the
   gates and the browser all read the same file. It is large (it keeps
   what each setting used to say under its name, for Search), so a page
   script asks for it only when it is about to show these words.

   The shape. One block for each category of the Settings page, in page
   order; a person changing one category edits one block.

     category   id        the section's id on the page
                title     its heading
                sub       the line that stood under the heading (HTML).
                          Not printed since phase 4; kept for Search
                newGroup  the group of Settings it belongs to, of the
                          ten (decision S1; GROUPS in src/settings.njk
                          has the same)
                groups    its groups, in page order
     group      id        the group's id on the page
                title     its heading, or null where it has none
                sub       the line that stood under the heading (HTML),
                          or null. Not printed since phase 4; Search
                          reads it
                footnote  the one short note under the group's rows
                          (decision 3), or null; footnoteAccounts is the
                          note in a build with accounts, where it differs
                guide     the guide's heading its information button
                          opens; without one, the heading most of its
                          controls name
                controls  its settings, keyed by the control's id
     control    label     its name on the Settings page
                hint      what the page said under the name (HTML), or
                          null. Since phase 4 the page shows a name and
                          a value only, and the guide explains each
                          setting once (partials/guide/settings.md);
                          the hint is kept so that Search still finds a
                          setting by its words
                guide     the id of the nearest heading in the guide
                          (/guide/#id): the one whose text names the
                          setting, else its category's; null where
                          none fits
                oldNames  names it had before, which Search still finds
                choices   for a list, its choices: { value, label }, and
                          `group` where the list has headings
                choicesFrom  where the rest of its choices come from,
                          when the list is made from data

   Start here has no groups of its own: its `items` are the group and
   the controls its rows lead to. The Modifiers groups take their
   headings, and each modifier's name and hint, from the modifiers' own
   list (`titleFrom`; engine/modifiers.js is the one source for those),
   so only the choices a modifier takes are named here.

   A few fields say what the template adds to a name: `unit: "speed"`
   (the person's speed unit, in parentheses) and `spoken` (words only a
   screen reader says). `accountsOnly` marks what only a build with
   accounts has; `hintAccounts` and `subAccounts` are the sentence in
   that build, where it differs. A word in braces, {fonts}, is a number
   the template counts from its own data.

   Where another place names a setting in other words today, the words
   are kept beside the name, for phase 4 to settle: `shortLabel` (Quick
   settings, and the header's panels unless `headerLabel` says
   otherwise), `startLabel` (Start here), and `short` on a choice. */

/* ═══════════════════════════ Account ═══════════════════════════ */
const ACCOUNT = {
  id: "account",
  title: "Account",
  sub: "Optional. Everything on this site keeps working signed out, and nothing here is locked behind an account.",
  accountsOnly: true,
  newGroup: "account",
  groups: [
    {
      id: "account-card",
      title: null,
      sub: null,
      footnote: null,
      controls: {
        "account-public-toggle": {
          label: "Show a public profile",
          hint: null,
          guide: "accounts-leaderboards-and-public-profiles",
          oldNames: [],
          accountsOnly: true,
        },
      },
    },
  ],
};

/* ═══════════════════════════ Profile and data ═══════════════════════════ */
const PROFILE_AND_DATA = {
  id: "profile-and-data",
  title: "Profile and data",
  sub: "Your profiles on this device, presets, backups, and starting over.",
  newGroup: "profile-and-data",
  groups: [
    {
      id: "profiles",
      title: "Profiles",
      sub: "Each profile keeps its own data on this device.",
      footnote: null,
      guide: "profile-and-data",
      controls: {},
    },
    {
      id: "presets",
      title: "Presets",
      sub: "Save your test settings as they are now, and put them all back with one press: the word list, punctuation and numbers, the rules and assists, the live numbers, the timer, and the Caps Lock warning, the pace cursor, the typing font, size, line width, and cursor, how the text looks, and what the on-screen keyboard lights and its size. Your theme, sounds and keyboard layout stay as they are. Up to eight, in slots A to H.",
      footnote: null,
      guide: "tags-presets-and-favorites",
      controls: {},
    },
    {
      id: "backup",
      title: "Backup and transfer",
      sub: 'Move your stats and profiles between devices. Everything stays on your device until you export it, or share a result. <a href="/privacy/#sharing-a-result-or-a-page">What a share link carries</a>.',
      subAccounts: 'Move your stats and profiles between devices. Everything stays on your device until you export it, or share a result, or add a profile to your account. <a href="/privacy/#sharing-a-result-or-a-page">What a share link carries</a>.',
      footnote: "Everything stays on your device until you export it, or share a result.",
      footnoteAccounts: "Everything stays on your device until you export it, or share a result, or add a profile to your account.",
      guide: "profile-and-data",
      controls: {},
    },
    {
      id: "start-over",
      title: "Start over",
      sub: "These cannot be undone.",
      footnote: "These cannot be undone.",
      guide: "profile-and-data",
      controls: {},
    },
  ],
};

/* ═══════════════════════════ Start here ═══════════════════════════ */
const START_HERE = {
  id: "start-here",
  title: "Start here",
  sub: "The settings to set first.",
  newGroup: null,
  items: ["theme", "set-layout", "set-language", "pref-typingFont", "set-live-wpm", "pref-soundTheme"],
  groups: [],
};

/* ═══════════════════════════ Typing test ═══════════════════════════ */
const TYPING_TEST = {
  id: "typing-test",
  title: "Typing test",
  sub: "What you type, and how strict a test is. Each profile keeps its own choices. The rules here are also in Test rules, beside a test: press the rule word after the word list, or choose Test rules in More.",
  newGroup: "typing-test",
  groups: [
    {
      id: "words",
      title: null,
      sub: null,
      footnote: null,
      controls: {
        "set-language": {
          label: "Word list",
          hint: 'The pool the engine pulls from in <strong>time</strong>, <strong>words</strong>, <strong>zen</strong>, <strong>adaptive</strong> and <strong>letters</strong> modes. English lists run 1k → 50k by frequency. Code lists draw from real syntax. Punctuation and Numbers are focused drills. <a href="/wordlists/">Browse the full lists →</a>',
          guide: "typing-test",
          oldNames: [],
          choicesFrom: "src/_data/wordlists.js",
        },
        "pref-britishSpelling": {
          label: "British spelling",
          hint: "An English list's words in British spelling, in timed, word, zen and adaptive tests: <code>colour</code>, <code>organise</code>, <code>centre</code>, <code>travelled</code>. A word whose spelling depends on its meaning, like <code>practice</code> or <code>check</code>, stays as it is. A test in British spelling keeps personal bests of its own. Lessons, drills, challenges and texts keep their own spelling.",
          guide: "typing-test",
          oldNames: [],
        },
      },
    },
    {
      id: "letters",
      title: "Training",
      sub: "<strong>Training</strong>, on the lessons page, and <strong>Letters</strong>, in the mode bar, start you on six letters and unlock the next when every unlocked letter is fast and accurate enough. The letter you are least sure of is in every word. Each profile keeps its progress for each language and layout.",
      footnote: null,
      controls: {
        "pref-lettersWpm": {
          label: "Target speed for each letter",
          unit: "speed",
          hint: "How fast every unlocked letter must be before the next one unlocks. A letter's speed is the average time you take to press it.",
          guide: "typing-test",
          oldNames: [],
        },
        "pref-lettersAcc": {
          label: "Target accuracy for each letter",
          hint: "How often every unlocked letter must be right before the next one unlocks.",
          guide: "typing-test",
          oldNames: [],
          choices: [
            { value: "90", label: "90%" },
            { value: "95", label: "95%" },
            { value: "97", label: "97%" },
            { value: "98", label: "98%" },
            { value: "100", label: "100%" },
          ],
        },
        "pref-lettersSeconds": {
          label: "Lesson length",
          hint: "How long one lesson of Training lasts: as many words as your unlocked letters take that long at your own speed.",
          guide: "typing-test",
          oldNames: [],
          choices: [
            { value: "30", label: "About 30 seconds" },
            { value: "45", label: "About 45 seconds" },
            { value: "60", label: "About a minute" },
            { value: "90", label: "About a minute and a half" },
            { value: "120", label: "About two minutes" },
          ],
        },
      },
    },
    {
      id: "test-behaviour",
      title: "Mistakes",
      sub: "What counts as a wrong key, what it does, and how it shows.",
      footnote: null,
      controls: {
        "pref-stopOnErrorMode": {
          label: "Stop on error",
          hint: 'Letter is the same setting as "Stop cursor on error" below. In Word, the space that would leave a word with a mistake in it does nothing until the word is right. Neither lets "Forgive errors" or "Space skips words" leave a mistake behind you.',
          guide: "test-behavior",
          oldNames: [],
          choices: [
            { value: "off", label: "Off: type past mistakes" },
            { value: "word", label: "Word: fix the word before you can leave it" },
            { value: "letter", label: "Letter: the cursor waits for the right key" },
          ],
        },
        "pref-deleteOnError": {
          label: "Delete on error",
          hint: `A wrong key still counts as a mistake, and then you type it again. Letter takes back the wrong letter; Letter and the one before takes back the letter before it as well. The hard choices go further on a word's first letter: they also take back the space before it, so the cursor is at the end of the word before. Confidence mode keeps the word before. With Stop on error set to Letter, the cursor still waits where it is. "Forgive errors" and "Space skips words" do nothing while it is on. It does not change a test's rule level.`,
          guide: "test-behavior",
          oldNames: [],
          choices: [
            { value: "off", label: "Off: a wrong key stays" },
            { value: "letter", label: "Letter: the wrong letter erases itself" },
            { value: "letterBefore", label: "Letter and the one before: the wrong letter and the one before it erase themselves" },
            { value: "letterHard", label: "Letter, hard: and a wrong first letter jumps back to the word before" },
            { value: "word", label: "Word: the word typed so far erases itself" },
            { value: "wordHard", label: "Word, hard: and a wrong first letter jumps back to the word before" },
          ],
        },
        "pref-oppositeShift": {
          label: "Opposite-hand Shift",
          hint: 'A capital counts only when you hold the Shift on the other hand from its letter: the right Shift for A, the left Shift for J. A capital typed with Caps Lock counts as wrong. Judged on a physical keyboard, by the hand your keyboard layout gives each letter. A test with it is strict, with personal bests of its own, unless it is assisted, expert or master. Off while "Ignore capitalization" is on.',
          guide: "test-behavior",
          oldNames: [],
        },
        "pref-indicateTypos": {
          label: "Indicate typos",
          hint: "What a wrong key looks like on the surface.",
          guide: "test-behavior",
          oldNames: [],
          choices: [
            { value: "replace", label: "Replace: show what you typed in place of the letter" },
            { value: "below", label: "Below: keep the letter, show what you typed under it" },
            { value: "both", label: "Both: show what you typed in place of the letter, and the letter under it" },
            { value: "off", label: "Off: color only" },
          ],
        },
        "pref-blindMode": {
          label: "Blind mode",
          hint: "No right-or-wrong coloring while you type. Mistakes are still counted and shown on the results card.",
          guide: "test-behavior",
          oldNames: [],
        },
        "pref-stopOnError": {
          label: "Stop cursor on error",
          hint: "Cursor refuses to advance until you hit the right key.",
          guide: "typing-test",
          oldNames: [],
        },
        "set-freedom": {
          label: "Allow forward typing past errors",
          hint: "On, a wrong key turns red and the cursor moves on. Off is Stop on error set to Letter: the cursor waits for the right key.",
          guide: "typing-test",
          oldNames: [],
        },
        "pref-confidenceMode": {
          label: "Confidence mode",
          hint: "Commit to what you typed.",
          guide: "test-behavior",
          oldNames: [],
          choices: [
            { value: "off", label: "Off" },
            { value: "on", label: "On: backspace stops at the start of the word" },
            { value: "max", label: "Max: no backspace at all" },
          ],
        },
        "pref-strictSpace": {
          label: "Strict space",
          hint: 'A space inside a word is always a mistake on that letter. Overrides "Space skips words", and "Forgive errors" will not forgive a space.',
          guide: "test-behavior",
          oldNames: [],
        },
        "pref-ignoreLeadSpace": {
          label: "Ignore a space before a word",
          hint: "A space typed before a word's first letter does nothing, as in other typing tests whose strict space is off. Off, it is a mistake, as it has always been here. Strict space on overrides it.",
          guide: "test-behavior",
          oldNames: [],
        },
        "pref-lockCorrectWords": {
          label: "Lock words typed right",
          hint: "Backspace stops at the start of a word when the word before it was typed right, so you can only go back into a word with a mistake in it. Off, Backspace goes back into any word, as it always has.",
          guide: "test-behavior",
          oldNames: [],
        },
        "pref-quickEnd": {
          label: "Quick end",
          hint: "A word test, a quote or any other text ends as soon as you type its last letter, right or wrong. Off, when the last word has a mistake in it the cursor waits at the end: press Space to finish as it is, or Backspace to put it right. On by default.",
          guide: "test-behavior",
          oldNames: [],
        },
        "pref-hideExtraLetters": {
          label: "Hide extra letters",
          hint: "A letter typed where a space belongs is not drawn under the space. The space still turns red, and the mistake still counts.",
          guide: "test-behavior",
          oldNames: [],
        },
      },
    },
    {
      id: "difficulty",
      title: "Difficulty",
      sub: "What fails a test, and any practice you add below. Nothing does unless you choose it. Expert and master each keep personal bests of their own.",
      footnote: null,
      controls: {
        "pref-difficulty": {
          label: "Difficulty",
          hint: "For tests, and for the practice you add below. A failed run shows its results and is then dropped: no run is saved, no best is set, nothing is cleared.",
          guide: "test-behavior",
          oldNames: [],
          choices: [
            { value: "normal", label: "Normal" },
            { value: "expert", label: "Expert: fail on a word left with an error" },
            { value: "master", label: "Master: fail on the first wrong key" },
          ],
        },
        "pref-minWpm": {
          label: "Minimum speed",
          unit: "speed",
          hint: "Fail a test, or practice you add below, if your speed drops under this. Checked at the end of each word from the third word on. 0 or empty is off.",
          guide: "test-behavior",
          oldNames: [],
        },
        "pref-minAcc": {
          label: "Minimum accuracy (%)",
          hint: "Fail a test, or practice you add below, if your accuracy drops under this. Same timing as minimum speed.",
          guide: "typing-test",
          oldNames: [],
        },
        "pref-minBurst": {
          label: "Minimum burst",
          unit: "speed",
          hint: "Fail a test, or practice you add below, if any single word is typed slower than this.",
          guide: "test-behavior",
          oldNames: [],
        },
        "pref-minBurstMode": {
          label: "Minimum burst for long words",
          hint: "With Flex, a word longer than five letters may be 10 percent slower than the minimum burst for each letter over five, down to half of it.",
          guide: "test-behavior",
          oldNames: [],
          choices: [
            { value: "fixed", label: "Fixed: the same for every word" },
            { value: "flex", label: "Flex: lower for long words" },
          ],
        },
        "pref-failRulesAlso": {
          label: "Difficulty and minimums in practice",
          hint: 'They always apply to tests. Check any practice they should apply to as well. Lessons keep their own pass mark, {passAcc}% accuracy at <span data-speed-wpm="{passWpm}">{passWpm} wpm</span>, either way.',
          guide: "test-behavior",
          oldNames: [],
        },
      },
    },
    {
      id: "assists",
      title: "Assists",
      sub: "Help that makes a test more forgiving. Any of these makes a test assisted, and an assisted test keeps personal bests of its own.",
      footnote: null,
      controls: {
        "pref-forgiveErrors": {
          label: "Forgive errors",
          hint: "Miss a letter and type the next one, and the test counts the miss and carries on. Off while Stop on error is set to Letter.",
          guide: "test-behavior",
          oldNames: [],
        },
        "pref-spaceSkipsWords": {
          label: "Space skips words",
          hint: "Pressing space mid-word jumps the cursor to the start of the next word. Off while Stop on error is set to Letter.",
          guide: "test-behavior",
          oldNames: [],
        },
        "pref-ignoreCapitalization": {
          label: "Ignore capitalization",
          hint: "Treat <code>A</code> and <code>a</code> as equivalent. Useful when shift fatigue distorts your real speed.",
          guide: "test-behavior",
          oldNames: [],
        },
        "pref-skipPunctuation": {
          label: "Skip punctuation",
          hint: `Auto-skip <code>.</code> <code>,</code> <code>;</code> <code>:</code> <code>?</code> <code>!</code> <code>'</code> <code>"</code> in source text.`,
          guide: "typing-test",
          oldNames: [],
        },
        "pref-lazyMode": {
          label: "Lazy mode",
          hint: "Accents are optional: typing <code>e</code> counts for <code>é</code>. The text keeps its accents.",
          guide: "test-behavior",
          oldNames: [],
        },
      },
    },
    {
      id: "restart",
      title: "Restart",
      sub: "The keys that start a test or a paragraph again, and what a restart brings back.",
      footnote: null,
      controls: {
        "pref-quickRestart": {
          label: "Quick restart",
          hint: "One key to restart a test. Tab then Enter keeps working whichever you pick.",
          guide: "test-behavior",
          oldNames: [],
          choices: [
            { value: "off", label: "Off: Tab then Enter" },
            { value: "tab", label: "Tab" },
            { value: "esc", label: "Esc (Esc no longer ends and saves the run)" },
            { value: "enter", label: "Enter" },
          ],
        },
        "pref-paragraphRestart": {
          label: "Restart paragraph",
          hint: "In a book, a poem or one of your texts, Tab takes the cursor back to the start of the paragraph and keeps what you typed before it. Tab then Enter restarts the whole text. Shift+Enter skips a sentence, and Ctrl+Enter (Cmd+Enter on a Mac) skips a paragraph, whichever you pick.",
          guide: "test-behavior",
          oldNames: [],
          choices: [
            { value: "tab", label: "Tab" },
            { value: "off", label: "Off: Tab works as Quick restart says" },
          ],
        },
        "pref-repeatQuotes": {
          label: "Repeat quotes",
          hint: "Restart in the middle of a quote and the same quote comes back. Off, a restart picks another quote. A finished quote always moves on.",
          guide: "test-behavior",
          oldNames: [],
        },
      },
    },
  ],
};

/* ═══════════════════════════ Modifiers ═══════════════════════════ */
const MODIFIERS = {
  id: "modifiers",
  title: "Modifiers",
  sub: "Change a test's words, its view, its keys, or how the words reach you. A run with any modifier on is labeled with it and sets no personal best. The same switches are beside a test, under Modifiers in the mode bar and in More.",
  newGroup: "typing-test",
  groups: [
    {
      id: "modifiers-words",
      title: null,
      titleFrom: "src/_data/modifiers.js",
      sub: null,
      footnote: null,
      controls: {
        "pref-modLetter": {
          label: "A letter held back: the letter",
          hint: "With or without an accent: holding back e holds back é too.",
          guide: "test-modifiers",
          oldNames: [],
          choicesFrom: "src/_data/modifiers.js",
        },
        "pref-modList1": {
          label: "Mixed languages: word list 1",
          hint: "Two lists or more. Each word comes from one of them, in turn.",
          guide: "test-modifiers",
          oldNames: [],
          choicesFrom: "the word list picker, filled in by pages/settings-mods.js",
        },
        "pref-modList2": {
          label: "Mixed languages: word list 2",
          hint: null,
          guide: "test-modifiers",
          oldNames: [],
          choicesFrom: "the word list picker, filled in by pages/settings-mods.js",
        },
        "pref-modList3": {
          label: "Mixed languages: word list 3",
          hint: null,
          guide: "test-modifiers",
          oldNames: [],
          choicesFrom: "the word list picker, filled in by pages/settings-mods.js",
        },
        "pref-modList4": {
          label: "Mixed languages: word list 4",
          hint: null,
          guide: "test-modifiers",
          oldNames: [],
          choicesFrom: "the word list picker, filled in by pages/settings-mods.js",
        },
      },
    },
    {
      id: "modifiers-view",
      title: null,
      titleFrom: "src/_data/modifiers.js",
      sub: null,
      footnote: null,
      controls: {
        "pref-modAhead": {
          label: "Next words hidden: words shown after the one you are on",
          hint: null,
          guide: "test-modifiers",
          oldNames: [],
          choicesFrom: "src/_data/modifiers.js",
        },
        "pref-modReadAhead": {
          label: "Read ahead: words hidden",
          hint: null,
          guide: "test-modifiers",
          oldNames: [],
          choicesFrom: "src/_data/modifiers.js",
        },
      },
    },
    {
      id: "modifiers-motion",
      title: null,
      titleFrom: "src/_data/modifiers.js",
      sub: null,
      footnote: null,
      controls: {},
    },
    {
      id: "modifiers-listen",
      title: null,
      titleFrom: "src/_data/modifiers.js",
      sub: null,
      footnote: null,
      controls: {},
    },
    {
      id: "modifiers-layout",
      title: null,
      titleFrom: "src/_data/modifiers.js",
      sub: null,
      footnote: null,
      controls: {
        "pref-modLayout1": {
          label: "Layout cycling: layout 1",
          hint: "Two layouts or more, in the order they come.",
          guide: "test-modifiers",
          oldNames: [],
          choicesFrom: "the layout registry, filled in by pages/settings-mods.js",
        },
        "pref-modLayout2": {
          label: "Layout cycling: layout 2",
          hint: null,
          guide: "test-modifiers",
          oldNames: [],
          choicesFrom: "the layout registry, filled in by pages/settings-mods.js",
        },
        "pref-modLayout3": {
          label: "Layout cycling: layout 3",
          hint: null,
          guide: "test-modifiers",
          oldNames: [],
          choicesFrom: "the layout registry, filled in by pages/settings-mods.js",
        },
        "pref-modLayout4": {
          label: "Layout cycling: layout 4",
          hint: null,
          guide: "test-modifiers",
          oldNames: [],
          choicesFrom: "the layout registry, filled in by pages/settings-mods.js",
        },
        "pref-modLayoutEvery": {
          label: "Layout cycling: when the layout changes",
          hint: null,
          guide: "test-modifiers",
          oldNames: [],
          choicesFrom: "src/_data/modifiers.js",
        },
      },
    },
    {
      id: "modifiers-run",
      title: null,
      titleFrom: "src/_data/modifiers.js",
      sub: null,
      footnote: null,
      controls: {},
    },
  ],
};

/* ═══════════════════════════ While you type ═══════════════════════════ */
const WHILE_YOU_TYPE = {
  id: "while-you-type",
  title: "While you type",
  sub: "What the screen shows during a test, besides the text.",
  newGroup: "while-you-type",
  groups: [
    {
      id: "live-numbers",
      title: "Live numbers",
      shortLabel: "Live readouts",
      sub: null,
      footnote: null,
      controls: {
        "pref-speedUnit": {
          label: "Speed unit",
          hint: "The unit for every speed the site shows you, from the readout above the text to your stats and history. A word is five characters. What you share, its text, picture and video, stays in wpm. Runs are kept the same way whatever you choose, so a new unit changes nothing recorded.",
          guide: "while-you-type",
          oldNames: [],
          choices: [
            { value: "wpm", label: "wpm: words per minute" },
            { value: "cpm", label: "cpm: characters per minute" },
            { value: "wps", label: "wps: words per second" },
            { value: "cps", label: "cps: characters per second" },
            { value: "wph", label: "wph: words per hour" },
          ],
        },
        "set-live-wpm": {
          label: "Show live speed during test",
          shortLabel: "Speed",
          startLabel: "Live speed",
          hint: "The speed readout above the text while you type. Off by default, so the time or the words left is all that shows.",
          guide: "while-you-type",
          oldNames: [],
        },
        "pref-showLiveAccuracy": {
          label: "Show live accuracy",
          shortLabel: "Accuracy",
          hint: "The accuracy readout next to it. Off by default.",
          guide: "while-you-type",
          oldNames: [],
        },
        "pref-showLiveBurst": {
          label: "Show live burst",
          hint: "Your speed over the last two seconds, next to the run average. Off by default.",
          guide: "while-you-type",
          oldNames: [],
        },
        "pref-liveBurst": {
          label: "Live burst measures",
          hint: "What the live burst is: your speed over the last two seconds, or the speed of the last word you finished, which is what Minimum burst judges.",
          guide: "while-you-type",
          oldNames: [],
          choices: [
            { value: "seconds", label: "The last two seconds" },
            { value: "word", label: "The last word" },
          ],
        },
        "pref-showAverage": {
          label: "Recent average",
          hint: "The average of your latest runs in the mode you are typing, up to ten, shown beside the timer. Nothing shows until that mode has a run.",
          guide: "while-you-type",
          oldNames: [],
          choices: [
            { value: "off", label: "Off" },
            { value: "speed", label: "Speed" },
            { value: "acc", label: "Accuracy" },
            { value: "both", label: "Speed and accuracy", short: "Both" },
          ],
        },
        "pref-timerStyle": {
          label: "Timer and progress",
          hint: "How the clock (or progress through the text) is shown while you type.",
          guide: "while-you-type",
          oldNames: [],
          choices: [
            { value: "both", label: "Bar and text: the thin bar and the seconds or percent readout" },
            { value: "bar", label: "Bar only" },
            { value: "text", label: "Text only" },
            { value: "off", label: "Off: no clock on the surface" },
          ],
        },
        "pref-timerFlash": {
          label: "Flash the timer",
          hint: "During a run the timer and its bar stay hidden, and show for a moment and a half at each mark: every 15 seconds of a timed test, every 10 words of a word test, and every quarter of any other text. Off by default.",
          guide: "while-you-type",
          oldNames: [],
        },
        "pref-liveStyle": {
          label: "Readout style",
          shortLabel: "Style",
          hint: 'How the time, speed, and accuracy above the text look. In Bar, the time bar fills as the test goes, the speed bar fills toward your best speed in the mode you are typing (<span data-speed-wpm="100">100 wpm</span> before its first run), and the accuracy bar shows the percent.',
          guide: "while-you-type",
          oldNames: [],
          choices: [
            { value: "text", label: "Text: the numbers with their labels", short: "Text" },
            { value: "bar", label: "Bar: each number over a short bar that fills", short: "Bar" },
            { value: "corner", label: "Corner: small numbers at the right end of the line", short: "Corner" },
          ],
        },
        "pref-liveColor": {
          label: "Timer and live numbers color",
          shortLabel: "Color",
          hint: "The color of the time, speed and accuracy above the text, of their bars, and of the timer bar. In the Corner style the small numbers use the text color in place of the accent, which can be hard to read that small.",
          guide: "while-you-type",
          oldNames: [],
          choices: [
            { value: "accent", label: "Accent: the theme's own color", short: "Accent" },
            { value: "text", label: "Text: the color of the text", short: "Text" },
            { value: "faint", label: "Faint: the theme's faint text color", short: "Faint" },
          ],
        },
        "pref-liveFade": {
          label: "Timer and live numbers strength",
          shortLabel: "Strength",
          hint: "How strongly the numbers and the timer bar show, so they catch the eye less. At 50% and 25% they are hard to read on some themes. A high contrast mode always shows them at full strength.",
          guide: "while-you-type",
          oldNames: [],
          choices: [
            { value: "100", label: "100%, full strength" },
            { value: "75", label: "75%" },
            { value: "50", label: "50%" },
            { value: "25", label: "25%, faintest" },
          ],
        },
        "pref-reportFrequency": {
          label: "Update speed and accuracy every",
          hint: "How often the speed and accuracy above the text refresh. The time keeps counting either way. Tape is one line, so there Line waits for the end, as Page does.",
          guide: "while-you-type",
          oldNames: [],
          choices: [
            { value: "word", label: "Word: refresh after every word" },
            { value: "line", label: "Line: refresh once per line break" },
            { value: "page", label: "Page: refresh only at the end of a run" },
          ],
        },
        "pref-fpsLimit": {
          label: "Frame rate",
          hint: "How often the live numbers, the timer bar and the pace cursor are drawn during a run. A lower rate can help an old or busy computer keep up. Your keys and the clock are read the same either way. Kept on this device.",
          guide: "while-you-type",
          oldNames: [],
          choices: [
            { value: "0", label: "As fast as the screen draws" },
            { value: "60", label: "At most 60 a second" },
            { value: "30", label: "At most 30 a second" },
            { value: "15", label: "At most 15 a second" },
          ],
        },
      },
    },
    {
      id: "pace-cursor",
      title: "Pace cursor",
      sub: "A second cursor that moves at a speed you choose, to type against.",
      footnote: null,
      controls: {
        "pref-paceCaret": {
          label: "Pace cursor",
          hint: 'A second, fainter cursor that moves at the target speed from the moment you start. Race it. It is never recorded. With no run to measure yet, it moves at <span data-speed-wpm="40">40 wpm</span>.',
          guide: "while-you-type",
          oldNames: [],
          choices: [
            { value: "off", label: "Off" },
            { value: "average", label: "My average: the mean of my last 20 runs in this mode", short: "My average" },
            { value: "best", label: "My personal best in this mode", short: "My personal best" },
            { value: "last", label: "My last run in this mode", short: "My last run" },
            { value: "today", label: "My average today: the mean of today's runs in this mode", short: "My average today" },
            { value: "tag", label: "My best among runs with a tag I choose", short: "My best with a tag" },
            { value: "custom", label: "A speed I choose", short: "A set speed" },
          ],
        },
        "pref-paceCaretWpm": {
          label: "Pace cursor speed",
          shortLabel: "Speed",
          unit: "speed",
          hint: null,
          guide: "while-you-type",
          oldNames: [],
        },
        "pref-paceCaretTag": {
          label: "Pace cursor tag",
          hint: "The pace cursor moves at your best speed among the runs in this mode that carry this tag. Put tags on a run from its results card.",
          guide: "while-you-type",
          oldNames: [],
          choicesFrom: "the result tags (engine/social.js, TAGS), filled in by settings-boot.js",
        },
        "pref-paceCaretStyle": {
          label: "Pace cursor style",
          hint: "How the pace cursor looks. It keeps a faint color of its own, so it is never taken for your cursor.",
          guide: "while-you-type",
          oldNames: [],
          choices: [
            { value: "line", label: "Line: thin vertical bar" },
            { value: "thick", label: "Thick: a bold bar" },
            { value: "block", label: "Block: a faint rectangle over its character" },
            { value: "outline", label: "Outline: a hollow rectangle around its character" },
            { value: "underline", label: "Underline: thin bar under its character" },
            { value: "dot", label: "Dot: a small dot under its character" },
          ],
        },
        "pref-paceRepeat": {
          label: "Race your last try on Repeat",
          hint: "When you press Repeat, a pace cursor moves at the speed of the try you just finished, in place of the one chosen above, for that run only. Off by default.",
          guide: "while-you-type",
          oldNames: [],
        },
      },
    },
    {
      id: "around-the-text",
      title: "Around the text",
      sub: null,
      footnote: null,
      controls: {
        "pref-hideUI": {
          label: "Hide UI",
          hint: "Hide the whole bar above the text: the mode, Restart, and More. <kbd>Esc</kbd> still ends a test, and <kbd>Tab</kbd> then <kbd>Enter</kbd> restarts it.",
          guide: "while-you-type",
          oldNames: [],
        },
        "pref-autoScroll": {
          label: "Auto-scroll",
          hint: "On long passages (books, your texts, poems) the page eases down a line at a time so the cursor stays in the middle band of the screen. Off: the page stays put and you scroll by hand.",
          guide: "while-you-type",
          oldNames: [],
        },
        "pref-capsLockWarning": {
          label: "Caps Lock warning",
          hint: "A line above the text, in place of the numbers there, while Caps Lock is on, before a test or during one. On by default.",
          guide: "while-you-type",
          oldNames: [],
        },
        "pref-focusWarning": {
          label: "Out-of-focus warning",
          hint: "If the text loses the keyboard during a run (a click somewhere else, another window), a line above the text says so until you click or press a key. Off by default.",
          guide: "while-you-type",
          oldNames: [],
        },
        "pref-showKeyTips": {
          label: "Key tips",
          hint: "The line under the text that names the keys to restart and to end a test. On by default. The keys work either way.",
          guide: "while-you-type",
          oldNames: [],
        },
        "pref-hideToolbar": {
          label: "Hide the mode bar",
          hint: 'Hides only the mode, length, and word list above the text. Restart and More stay. Implied when "Hide UI" is on.',
          guide: "while-you-type",
          oldNames: [],
        },
        "pref-showTicker": {
          label: "Show ticker",
          hint: "A strip under the text marks each of your last 40 keys, green for right and red for wrong, beside your speed so far.",
          guide: "while-you-type",
          oldNames: [],
        },
      },
    },
  ],
};

/* ═══════════════════════════ Look ═══════════════════════════ */
const LOOK = {
  id: "look",
  title: "Look",
  sub: "The colors of the whole site, and a picture behind it.",
  newGroup: "look",
  groups: [
    {
      id: "theme",
      title: "Theme",
      sub: null,
      footnote: null,
      controls: {
        "pref-themeFollowSystem": {
          label: "Follow my system",
          hint: "When your device switches between light and dark, the site switches to your light theme or your dark theme with it.",
          guide: "look",
          oldNames: [],
        },
        "pref-randomTheme": {
          label: "Random theme after each run",
          hint: "Each time a run is saved, the site changes to a theme picked at random from this set. With Follow my system on, it picks only themes of the kind your system shows.",
          guide: "look",
          oldNames: [],
          choices: [
            { value: "off", label: "Off" },
            { value: "any", label: "Any theme" },
            { value: "light", label: "A light theme" },
            { value: "dark", label: "A dark theme" },
            { value: "favorites", label: "One of my favorites" },
          ],
        },
      },
    },
    {
      id: "background-settings",
      title: "Background",
      shortLabel: "Background picture",
      sub: null,
      footnote: null,
      controls: {
        "pref-background": {
          label: "Picture behind the page",
          shortLabel: "Picture",
          hint: "A painting, a print, a textile or a decorated paper from the public domain, behind every page: {pictures} to choose from. Then {space} pictures of space from NASA and the Webb and Hubble space telescopes, and after them the {covers} covers and pictures of the books, short stories and parables. No picture is downloaded until you pick one, and then only that one, from this site, unless you give the address of a picture on another site, below. Or Your picture, first in the grid: a picture of your own, below.",
          guide: "look",
          oldNames: [],
          choices: [
            { value: "", label: "None" },
            { value: "own", label: "Your picture" },
            { value: "url", label: "A picture from an address" },
          ],
          choicesFrom: "after these, src/_data/backgrounds.js and src/_data/spaceBackgrounds.js",
        },
        "pref-randomBackground": {
          label: "Random picture after each run",
          hint: "Each time a run is saved, the picture behind the page changes to one picked at random from this set, even when None or your own picture is chosen. Your own picture is never picked: choose it in the grid. Any picture means the paintings, prints and papers; the Space pictures join in only with A space picture, and the covers join in only with A cover or Any picture or cover. Your dimming and blur stay as they are, and only the new picture is downloaded, with the list of covers the first time a cover is picked.",
          guide: "look",
          oldNames: [],
          choicesFrom: "src/_data/backgrounds.js",
        },
        "pref-backgroundDim": {
          label: "Dimming",
          hint: "How much of the page color covers the picture. At Strong, Medium and Light, faint text and the cursor turn a little brighter, or darker on a light theme, where they need to, so every word stays easy to read. None shows the picture at full strength, with a thin edge of the page color around the words; text can be harder to read over a busy part of the picture.",
          guide: "look",
          oldNames: [],
          choicesFrom: "src/_data/backgrounds.js",
        },
        "pref-backgroundBlur": {
          label: "Blur",
          hint: "Softens the picture, so it pulls the eye away from the text less.",
          guide: "look",
          oldNames: [],
          choicesFrom: "src/_data/backgrounds.js",
        },
        "pref-backgroundBrightness": {
          label: "Brightness",
          hint: "Makes the picture darker or brighter.",
          guide: "look",
          oldNames: [],
          choicesFrom: "src/_data/backgrounds.js",
        },
        "pref-backgroundSaturation": {
          label: "Saturation",
          hint: "How strong the picture's colors are, from gray to much richer.",
          guide: "look",
          oldNames: [],
          choicesFrom: "src/_data/backgrounds.js",
        },
        "pref-backgroundOpacity": {
          label: "Opacity",
          hint: "Lets the page color show through the picture, under the dimming. Text keeps its contrast whatever you choose here, except under None.",
          guide: "look",
          oldNames: [],
          choicesFrom: "src/_data/backgrounds.js",
        },
        "pref-backgroundFit": {
          label: "Fit",
          hint: "How the picture fits the window.",
          guide: "look",
          oldNames: [],
          choices: [
            { value: "cover", label: "Cover: fill the window, cutting off what does not fit" },
            { value: "contain", label: "Contain: the whole picture, with the page color around it" },
            { value: "stretch", label: "Stretch: fill the window, out of proportion" },
          ],
        },
        "pref-backgroundUrl": {
          label: "A picture from an address",
          hint: "The address of a picture on another site, starting https://. Your browser loads the picture from that site on every page, so that site sees your IP address and when you visit. This site never sees the picture.",
          guide: "look",
          oldNames: [],
        },
      },
    },
    {
      id: "background-address",
      title: null,
      sub: null,
      footnote: "Your browser loads the picture from that site on every page, so that site sees your IP address and when you visit.",
      controls: {},
    },
    {
      id: "own-theme",
      title: "Your own theme",
      sub: "Build a palette of your own. The page changes as you pick the colors; save it when you like what you see.",
      footnote: null,
      controls: {},
    },
  ],
};

/* ═══════════════════════════ Reading ═══════════════════════════ */
const READING = {
  id: "reading",
  title: "Reading",
  sub: "The reader, where a text from the library is read rather than typed, and your highlights and notes.",
  newGroup: "reading",
  groups: [
    {
      id: "reader-settings",
      title: "The reader",
      sub: null,
      footnote: null,
      controls: {
        "pref-readerSize": {
          label: "Text size in the reader",
          hint: "The size of the text you read in the reader. Kept on this device, since a size suits a screen.",
          guide: "reading",
          oldNames: [],
          choices: [
            { value: "1", label: "Smallest" },
            { value: "2", label: "Small" },
            { value: "3", label: "Medium" },
            { value: "4", label: "Large" },
            { value: "5", label: "Largest" },
          ],
        },
        "pref-readingFont": {
          label: "Font for books and long texts",
          hint: 'The font of the reader, and of a book, a quote or a poem as you type it. The typing font is chosen under <a href="#pref-typingFont">Typing font</a>.',
          guide: "reading",
          oldNames: [],
          choices: [
            { value: "site", label: "The site's: EB Garamond in the reader, Inter on the practice page" },
            { value: "typing", label: "Your typing font, in both" },
          ],
        },
        "pref-readerWidth": {
          label: "Text width in the reader",
          hint: 'How wide a line of the reader may run, at any text size. Kept on this device, since a width suits a screen. Line height, paragraph spacing, justify and indent are under <a href="#text-layout">Text layout</a>.',
          guide: "reading",
          oldNames: [],
          choices: [
            { value: "narrow", label: "Narrow" },
            { value: "medium", label: "Medium" },
            { value: "wide", label: "Wide" },
            { value: "wider", label: "Wider" },
          ],
        },
        "pref-readerZen": {
          label: "Open the reader in Zen",
          hint: "Only the text, full screen where the browser allows it. The reader's Zen button and the Z key switch it too, and the reader remembers the last choice on this device.",
          guide: "reading",
          oldNames: [],
        },
        "pref-swipePages": {
          label: "Swipe to turn pages",
          hint: "On a touch screen, swipe left for the next page, paragraph or text, and right for the one before, wherever you read. The Next and Previous buttons work either way.",
          guide: "reading",
          oldNames: [],
        },
      },
    },
    {
      id: "highlight-settings",
      title: "Highlights and notes",
      sub: null,
      footnote: "The four styles, in order: solid line, double line, dotted line, wavy line.",
      controls: {
        "pref-highlightsWhileTyping": {
          label: "Highlights while typing",
          hint: "On the practice page, highlights show before a run and after it. During a run they are hidden, so they never mix with the colors of typed and untyped text, unless you choose a thin underline.",
          guide: "reading",
          oldNames: [],
          choices: [
            { value: "hidden", label: "Hidden during a run" },
            { value: "underline", label: "Shown as an underline" },
          ],
        },
      },
    },
  ],
};

/* ═══════════════════════════ Text and cursor ═══════════════════════════ */
const TEXT_AND_CURSOR = {
  id: "text-and-cursor",
  title: "Text and cursor",
  sub: "How the words you type and the cursor look, with a preview.",
  newGroup: "while-you-type",
  groups: [
    {
      id: "look-preview",
      title: "Preview",
      sub: null,
      footnote: null,
      controls: {},
    },
    {
      id: "typing-text",
      title: "Text",
      sub: null,
      footnote: null,
      controls: {
        "pref-typingFont": {
          label: "Typing font",
          shortLabel: "Font",
          hint: "The font of the text you type, and of its replays. {fonts} fonts, each free to use and share. The rest of the site stays in Inter and EB Garamond. <strong>System mono</strong> downloads nothing at all. Only the font you pick is downloaded.",
          guide: "text-and-cursor",
          oldNames: [],
          choices: [
            { value: "file", label: "Your font file, kept in this browser", short: "Your font file" },
          ],
          choicesFrom: "before this one, src/_data/typingFonts.js",
        },
        "pref-fontSize": {
          label: "Typing font size",
          shortLabel: "Size",
          hint: "Size of the text you type, in rem. Automatic is a size that scales with the window.",
          guide: "text-and-cursor",
          oldNames: [],
        },
        "pref-maxLineWidth": {
          label: "Line width",
          hint: "Widest a line of text may run, in characters. Narrower lines mean more wrapping and a shorter eye sweep. Automatic fills the page width.",
          guide: "text-and-cursor",
          oldNames: [],
        },
        "pref-typingFontLocal": {
          label: "Local font",
          hint: "The name of a font installed on this computer. Overrides the picker above while it is filled in. Stays on this device: it is not synced, because the font would not be there.",
          guide: "text-and-cursor",
          oldNames: [],
        },
        "pref-whitespaceMark": {
          label: "Whitespace mark",
          hint: "How spaces look on the practice page.",
          guide: "text-and-cursor",
          oldNames: [],
          choices: [
            { value: "none", label: "None: clean, no marker" },
            { value: "bar", label: "Bar: small underbar" },
            { value: "bullet", label: "Bullet: a centered dot" },
          ],
        },
      },
    },
    {
      id: "text-layout",
      title: "Text layout",
      sub: null,
      footnote: null,
      controls: {
        "pref-textJustify": {
          label: "Justify",
          hint: "Both edges of each line straight, with the room spread between the words, as in a printed book. The last line of a paragraph, and verse, keep their own shape.",
          guide: "text-and-cursor",
          oldNames: [],
        },
        "pref-textIndent": {
          label: "Paragraph indent",
          hint: "The first line of each paragraph of a long text starts in from the edge. Poems, quotes and the moral of a fable keep their own shape.",
          guide: "text-and-cursor",
          oldNames: [],
          choices: [
            { value: "0", label: "None" },
            { value: "1.5", label: "Small" },
            { value: "3", label: "Large" },
          ],
        },
        "pref-lineHeight": {
          label: "Line height",
          hint: "The room from one line to the next, as a multiple of the text's size. Automatic is the page's own: 1.55 for the text you type, 1.65 for a book.",
          guide: "text-and-cursor",
          oldNames: [],
        },
        "pref-paraGap": {
          label: "Paragraph spacing",
          hint: "The room after each paragraph of a long text, in em, the text's own size.",
          guide: "text-and-cursor",
          oldNames: [],
        },
        "pref-letterSpacing": {
          label: "Letter spacing",
          hint: "More or less room between letters, in em. Some readers find a little more room easier to read.",
          guide: "text-and-cursor",
          oldNames: [],
        },
      },
    },
    {
      id: "text-look",
      title: "How the text looks",
      sub: "How the words of a test are drawn. All off by default, and none of them moves the text. A system set to reduce motion gets no sliding, fading or glow.",
      footnote: null,
      controls: {
        "pref-smoothLines": {
          label: "Smooth line scrolling",
          hint: "When the cursor reaches a new line, the lines slide up instead of jumping. Tape and texts shown whole never slide, so it changes nothing there.",
          guide: "text-and-cursor",
          oldNames: [],
        },
        "pref-highlightWord": {
          label: "Highlight",
          hint: "The word you are typing, and the words after it that you choose, sit on a soft band, in the text color.",
          guide: "text-and-cursor",
          oldNames: [],
          choices: [
            { value: "off", label: "Off" },
            { value: "current", label: "The current word" },
            { value: "next", label: "The current word and the next", short: "And the next word" },
            { value: "next2", label: "The current word and the next two", short: "And the next two" },
            { value: "next3", label: "The current word and the next three", short: "And the next three" },
          ],
        },
        "pref-flipColors": {
          label: "Flip the colors",
          hint: "The text still to type is bright and the text you have typed is dim, the reverse of the usual.",
          guide: "text-and-cursor",
          oldNames: [],
        },
        "pref-colorfulWords": {
          label: "Colorful words",
          hint: "The bright text takes the theme's accent color, or the color nearest it that is still easy to read on the page.",
          guide: "text-and-cursor",
          oldNames: [],
        },
        "pref-typedEffect": {
          label: "Typed letters",
          hint: "A small effect on each letter as you type it.",
          guide: "text-and-cursor",
          oldNames: [],
          choices: [
            { value: "off", label: "No effect" },
            { value: "fade", label: "Fade: each letter eases into its typed color" },
            { value: "glow", label: "Glow: each right letter glows for a moment" },
          ],
        },
        "pref-wordEffect": {
          label: "Finished words",
          hint: "What a word does when you type the space after it. The text never moves: a word that goes keeps its place. A word with a mistake keeps its error color, and where the others vanish it stays faintly in view. Backspace brings a word back. A system set to reduce motion gets Fade in place of Burn, Explode, Float away, and Shrink.",
          guide: "text-and-cursor",
          oldNames: [],
          choices: [
            { value: "keep", label: "Keep: they stay as typed", short: "Keep" },
            { value: "fade", label: "Fade: each one dims", short: "Fade" },
            { value: "hide", label: "Hide: each one vanishes and keeps its place", short: "Hide" },
            { value: "dots", label: "Dots: each letter becomes a dot", short: "Dots" },
            { value: "burn", label: "Burn: each one glows like an ember and burns away", short: "Burn" },
            { value: "explode", label: "Explode: each one bursts into letters that fly apart", short: "Explode" },
            { value: "float", label: "Float away: each one drifts up and fades", short: "Float away" },
            { value: "shrink", label: "Shrink: each one shrinks to nothing", short: "Shrink" },
          ],
        },
        "pref-showAllLines": {
          label: "Show all lines in word tests",
          hint: "A word test shows every line at once, as a quote does, in place of three lines that slide. On tape it keeps its one line.",
          guide: "text-and-cursor",
          oldNames: [],
        },
      },
    },
    {
      id: "cursor",
      title: "Cursor",
      sub: null,
      footnote: null,
      controls: {
        "set-caret": {
          label: "Cursor style",
          hint: "How the cursor looks on the practice page. With None, the typed and untyped colors still show where you are, and Color the next character still marks it.",
          guide: "text-and-cursor",
          oldNames: [],
          choices: [
            { value: "line", label: "Line: thin vertical bar", group: "Bars" },
            { value: "thin", label: "Hairline: a one-pixel bar", group: "Bars" },
            { value: "thick", label: "Thick: a bold bar", group: "Bars" },
            { value: "ibeam", label: "I-beam: a bar with a short stroke across each end", group: "Bars" },
            { value: "double", label: "Double bar: two thin bars side by side", group: "Bars" },
            { value: "block", label: "Block: solid rectangle over the next character", group: "Around the character" },
            { value: "half", label: "Half block: fills the lower half of the next character", group: "Around the character" },
            { value: "outline", label: "Outline: a hollow rectangle around the next character", group: "Around the character" },
            { value: "box", label: "Box: a tinted cell with an underline", group: "Around the character" },
            { value: "bracket", label: "Brackets: a bracket on each side of the next character", group: "Around the character" },
            { value: "glow", label: "Soft glow: a soft pool of color behind the next character", group: "Around the character" },
            { value: "underline", label: "Underline: thin bar under the next character", group: "Under the character" },
            { value: "dot", label: "Dot: a small dot under the next character", group: "Under the character" },
            { value: "wedge", label: "Wedge: a small triangle under the next character", group: "Under the character" },
            { value: "spark", label: "Spark: a small four-pointed star under the next character", group: "Under the character" },
            { value: "none", label: "None: no cursor, only the colors of the text", group: "None" },
          ],
        },
        "pref-cursorColor": {
          label: "Cursor color",
          hint: "Every theme keeps its accent, text, and error colors easy to see. A color of your own is checked against the page.",
          guide: "text-and-cursor",
          oldNames: [],
          choices: [
            { value: "accent", label: "Accent: the theme's accent color" },
            { value: "text", label: "Text: the color of the text you have typed" },
            { value: "error", label: "Error: the color of a mistake" },
            { value: "custom", label: "My own color" },
          ],
        },
        "pref-cursorColorCustom": {
          label: "My cursor color",
          hint: "Where this color would be hard to see on the page, or over a background picture, the practice page draws the cursor in the nearest color that is easy to see.",
          guide: "text-and-cursor",
          oldNames: [],
        },
        "pref-cursorBlink": {
          label: "Cursor blink",
          hint: "The cursor holds still while you type and starts to blink again after a second without a key. A system set to reduce motion gets no blinking.",
          guide: "text-and-cursor",
          oldNames: [],
          choices: [
            { value: "normal", label: "Normal: on and off about once a second" },
            { value: "slow", label: "Slow" },
            { value: "fast", label: "Fast" },
            { value: "fade", label: "Fade: fades out and back in" },
            { value: "off", label: "Off: the cursor holds still" },
          ],
        },
        "set-smooth-caret": {
          label: "Smooth cursor motion",
          hint: "Animates the cursor between characters. Off means instant jumps, for lower latency.",
          guide: "text-and-cursor",
          oldNames: [],
        },
        "pref-caretSmoothSpeed": {
          label: "Cursor glide speed",
          hint: "Only matters while smooth motion is on.",
          guide: "text-and-cursor",
          oldNames: [],
          choices: [
            { value: "fast", label: "Fast: a quick slide" },
            { value: "medium", label: "Medium" },
            { value: "slow", label: "Slow: a lazy glide" },
          ],
        },
        "pref-cursorThickness": {
          label: "Cursor thickness",
          hint: "For the bars, the I-beam, the outline, the box, the brackets, and the underline. The block, half block, glow, dot, wedge, and spark keep their own size.",
          guide: "text-and-cursor",
          oldNames: [],
          choices: [
            { value: "shape", label: "As the style draws it" },
            { value: "1", label: "Hairline: 1 pixel" },
            { value: "2", label: "Thin: 2 pixels" },
            { value: "3", label: "Medium: 3 pixels" },
            { value: "4", label: "Bold: 4 pixels" },
            { value: "6", label: "Heavy: 6 pixels" },
          ],
        },
        "pref-cursorHeight": {
          label: "Cursor height",
          hint: "For the bars and the shapes around the character. The underline, dot, wedge, and spark stay under it.",
          guide: "text-and-cursor",
          oldNames: [],
          choices: [
            { value: "text", label: "Text: the height of the text" },
            { value: "line", label: "Full line: the whole height of the line" },
            { value: "letter", label: "Letter: the height of a capital letter" },
          ],
        },
        "pref-cursorLetter": {
          label: "Color the next character",
          hint: "The character the cursor is on takes the cursor's color, or the nearest color to it that is easy to read. Works with every style, None included.",
          guide: "text-and-cursor",
          oldNames: [],
        },
        "pref-cursorShowsErrors": {
          label: "Show a mistake in the cursor",
          hint: "While the word you are typing holds a mistake, the cursor takes the error color. It goes back when the mistake is fixed or the word is done.",
          guide: "text-and-cursor",
          oldNames: [],
        },
        "pref-cursorTrail": {
          label: "Cursor trail",
          hint: "Each move leaves a faint copy of the cursor behind, which fades away. A system set to reduce motion gets no trail.",
          guide: "text-and-cursor",
          oldNames: [],
        },
        "pref-tapeMargin": {
          label: "Cursor place on the tape",
          hint: "On the tape, where the cursor stays, in percent of the width from the left. The words start there and slide past it as you type.",
          guide: "text-and-cursor",
          oldNames: [],
        },
        "pref-tapeBy": {
          label: "How the tape moves",
          hint: "On the tape, whether the line slides with each letter you type, or once for each word, when you start it.",
          guide: "text-and-cursor",
          oldNames: [],
          choices: [
            { value: "letter", label: "Letter by letter: the cursor stays still" },
            { value: "word", label: "Word by word: the cursor walks along each word" },
          ],
        },
      },
    },
  ],
};

/* ═══════════════════════════ Sound ═══════════════════════════ */
const SOUND = {
  id: "sound",
  title: "Sound",
  sub: "Sounds for each key, for a mistake, for the end of a timed test, and a background sound. Sound starts off.",
  newGroup: "sound",
  groups: [
    {
      id: "sounds",
      title: null,
      sub: null,
      footnote: null,
      controls: {
        "pref-soundMuted": {
          label: "Mute all sounds",
          headerLabel: "Sound",
          hint: "Silences every sound at once and keeps your choices.",
          guide: "sound",
          oldNames: [],
        },
        "pref-soundTheme": {
          label: "Sound theme",
          shortLabel: "Key sound",
          startLabel: "Key sound",
          hint: "A sound for each key you press. The sounds made in your browser download nothing. A recorded set downloads one small file from this site the first time it is chosen. Pick one, then press Play a sample or type in the box below to hear it.",
          guide: "sound",
          oldNames: [],
          choicesFrom: "src/_data/soundThemes.js",
        },
        "pref-errorSound": {
          label: "Error sound",
          hint: "What a wrong key sounds like. Needs a sound theme other than Off, unless the switch below is on. Backspace in the try-it box above plays it.",
          guide: "sound",
          oldNames: [],
          choicesFrom: "src/_data/errorSounds.js",
        },
        "pref-errorSoundAlone": {
          label: "Error sound with the key sounds off",
          hint: "Plays the error sound on a wrong key even when the sound theme is Off, so only mistakes make a sound. Off by default.",
          guide: "sound",
          oldNames: [],
        },
        "pref-soundVolume": {
          label: "Volume",
          headerLabel: "Key sound volume",
          hint: null,
          guide: "sound",
          oldNames: [],
        },
        "pref-timeWarning": {
          label: "Time warning",
          hint: "A soft double tick, once per run. Needs a sound theme other than Off.",
          guide: "sound",
          oldNames: [],
          choices: [
            { value: "0", label: "Off" },
            { value: "5", label: "5 seconds before a timed test ends" },
            { value: "10", label: "10 seconds before" },
            { value: "15", label: "15 seconds before" },
          ],
        },
        "pref-haptics": {
          label: "Buzz on a mistake",
          hint: "A short buzz when you press a wrong key, on a phone that can buzz. It works with the sound off.",
          guide: "sound",
          oldNames: [],
        },
      },
    },
    {
      id: "background-sound",
      title: "Background sound",
      sub: null,
      footnote: null,
      controls: {
        "pref-bgSound": {
          label: "Background sound",
          hint: "A steady sound under your typing and reading. It never starts by itself: press Play here, or the sound button beside the text. Once it plays, it goes on from page to page; Firefox and Safari wait for your first key, click or tap on each new page. The sounds made in your browser download nothing and work offline. A recording downloads from this site the first time you play it.",
          guide: "sound",
          oldNames: [],
          choices: [
            { value: "off", label: "Off" },
            { value: "music", label: "All music, shuffled" },
          ],
          choicesFrom: "between these, src/_data/bgSounds.js",
        },
        "pref-bgVolume": {
          label: "Background volume",
          hint: "Separate from the key sound volume. On an iPhone, the phone's volume buttons set the music's volume, and the silent switch mutes every background sound but the music.",
          guide: "sound",
          oldNames: [],
        },
        "pref-bgFirstKey": {
          label: "Start with my first key",
          hint: "The first key of a test starts the background sound, with no press of Play. Pausing it in a tab keeps it paused there.",
          guide: "sound",
          oldNames: [],
        },
      },
    },
  ],
};

/* ═══════════════════════════ Keyboard ═══════════════════════════ */
const KEYBOARD = {
  id: "keyboard",
  title: "Keyboard",
  sub: "Your keyboard layout, the keyboard on the screen, and the keyboard on this device.",
  newGroup: "keyboard",
  groups: [
    {
      id: "layout",
      title: "Layout",
      sub: null,
      footnote: null,
      controls: {
        "set-layout": {
          label: "Keyboard layout",
          hint: `Tells the heatmap, the live keyboard, and the finger stats which key carries which character. Unless emulation (below) is on, typing itself follows your operating system's layout, so set this to match it. Pick <strong>Numpad</strong> alongside the <a href="/drills/">numpad drills</a> to see the 10-key pad and its right-hand finger assignments instead of the main board.`,
          guide: "keyboard",
          oldNames: [],
          choicesFrom: "src/_data/layouts.js",
        },
        "pref-layoutEmulate": {
          label: "Emulate this layout",
          hint: "Type as if the keyboard above were installed: each physical key produces that layout's character, whatever your operating system is set to. Practice Dvorak on a QWERTY machine. Covers the unshifted and Shift layers only; AltGr characters, phone keyboards, input methods, and the games keep using your system layout.",
          guide: "keyboard",
          oldNames: [],
        },
      },
    },
    {
      id: "on-screen-keyboard",
      title: "On-screen keyboard",
      sub: null,
      footnote: null,
      controls: {
        "pref-showVirtualKeyboard": {
          label: "On-screen keyboard",
          shortLabel: "Show the keyboard",
          hint: "A keyboard under the text that marks the next key to press, unless you choose otherwise below. It starts off.",
          guide: "keyboard",
          oldNames: [],
        },
        "pref-keyboardMode": {
          label: "What the keyboard lights",
          shortLabel: "What it lights",
          hint: "Only matters while the on-screen keyboard is on.",
          guide: "keyboard",
          oldNames: [],
          choices: [
            { value: "next", label: "The next key to press, and the finger for it", short: "The next key to press" },
            { value: "react", label: "Each key for a moment as you press it", short: "Each key as you press it" },
            { value: "static", label: "Nothing: a plain keyboard", short: "Nothing" },
          ],
        },
        "pref-keyboardSize": {
          label: "Keyboard size",
          hint: "How wide the on-screen keyboard is drawn, from half its full width to all of it. Kept on this device, like the typing font size.",
          guide: "keyboard",
          oldNames: [],
        },
        "pref-keyboardShape": {
          label: "Keyboard shape",
          shortLabel: "Shape",
          hint: "How the keys are laid out in the drawing. Alice turns each half inward. Steno draws the keys a stenography program uses: two rows, the number row, and C V N M for the thumbs. It changes the picture only, not what a key types.",
          guide: "keyboard",
          oldNames: [],
          choices: [
            { value: "staggered", label: "Staggered rows, like most keyboards", short: "Staggered" },
            { value: "split", label: "Split in two halves", short: "Split" },
            { value: "matrix", label: "Straight columns (ortholinear)", short: "Columns" },
            { value: "split-matrix", label: "Split, in straight columns", short: "Split columns" },
            { value: "alice", label: "Alice: split, each half turned inward", short: "Alice" },
            { value: "steno", label: "Steno, in staggered rows", short: "Steno" },
            { value: "steno-matrix", label: "Steno, in straight columns", short: "Steno columns" },
          ],
        },
        "pref-keyboardLayout": {
          label: "Layout the keyboard draws",
          hint: "Draw another layout than the one you type on, to learn where its keys are. The keyboard then lights each key where that layout has it. Typing still follows the keyboard layout above.",
          guide: "keyboard",
          oldNames: [],
          choices: [
            { value: "", label: "The keyboard layout above" },
          ],
          choicesFrom: "after this one, src/_data/layouts.js",
        },
        "pref-keyboardLabels": {
          label: "Key labels",
          shortLabel: "Labels",
          hint: "Follow the Shift key shows each key's Shift character while you hold Shift. Blank keys help you learn the keys without reading them.",
          guide: "keyboard",
          oldNames: [],
          choices: [
            { value: "lower", label: "Lowercase" },
            { value: "upper", label: "Capitals" },
            { value: "shift", label: "Follow the Shift key", short: "Shift" },
            { value: "blank", label: "Blank keys", short: "Blank" },
          ],
        },
        "pref-keyboardKeys": {
          label: "Keys to draw",
          shortLabel: "Keys",
          hint: "Letters only is the smallest drawing and the easiest to read on a phone. The full keyboard adds Tab, Caps Lock, Shift, Enter, and Backspace.",
          guide: "keyboard",
          oldNames: [],
          choices: [
            { value: "letters", label: "Letters only", short: "Letters" },
            { value: "numbers", label: "Letters and the number row", short: "Number row" },
            { value: "full", label: "The full keyboard", short: "Full" },
          ],
        },
        "pref-keyboardFingerColors": {
          label: "Color-code keyboard by finger",
          hint: "Tints each key with its finger's color, adds a legend strip, and pulses the next key when the keyboard lights it. Requires the virtual keyboard to be on.",
          guide: "keyboard",
          oldNames: [],
        },
        "pref-handGuide": {
          label: "Hand guide",
          hint: "Two hands under the text show which finger types the next key, and that finger moves from where it rests toward the key. If your device asks for reduced motion, the finger is lit where it rests instead. It shows with or without the on-screen keyboard, and steps aside for the typing keyboard.",
          guide: "keyboard",
          oldNames: [],
          choices: [
            { value: "lessons", label: "In the lessons that teach the keys", short: "First lessons" },
            { value: "on", label: "In every test", short: "Always" },
            { value: "off", label: "Off" },
          ],
        },
      },
    },
    {
      id: "this-device",
      title: "This device",
      sub: null,
      subAccounts: "Both belong to this device: your account does not carry them to your other devices.",
      footnote: null,
      footnoteAccounts: "Both belong to this device: your account does not carry them to your other devices.",
      controls: {
        "pref-physicalKeyboard": {
          label: "This device has a physical keyboard",
          hint: "On a phone or tablet the site waits for a tap on the text before a run, to bring up the phone's keyboard. Turn this on if you type on a physical keyboard here, and each run takes your keys at once.",
          guide: "keyboard",
          oldNames: [],
        },
        "pref-mobileKeyboard": {
          label: "Typing keyboard",
          shortLabel: "Type on it by touch",
          hint: "Tap the keys of the site's own keyboard, in the layout chosen above, instead of your phone's or tablet's keyboard: practice Dvorak, Colemak or a language yours lacks. Hold a key for its accented letters. Close, above its keys, brings your own keyboard back. It starts off, on a computer too.",
          guide: "keyboard",
          oldNames: [],
        },
      },
    },
  ],
};

/* ═══════════════════════════ After a run ═══════════════════════════ */
/* The numbers the results card's top row can hold: one list, for its
   four places. */
const CARD_NUMBERS = [
  { value: "", label: "None" },
  { value: "speed", label: "Speed" },
  { value: "cpm", label: "Characters per minute (cpm)" },
  { value: "accuracy", label: "Accuracy" },
  { value: "raw", label: "Raw speed" },
  { value: "consistency", label: "Consistency" },
  { value: "errors", label: "Errors" },
  { value: "time", label: "Time" },
  { value: "xp", label: "XP" },
];
const AFTER_A_RUN = {
  id: "after-a-run",
  title: "After a run",
  sub: "What happens when a run ends.",
  newGroup: "after-a-run",
  groups: [
    {
      id: "after-a-run-card",
      title: null,
      sub: null,
      footnote: null,
      controls: {},
    },
    {
      id: "results-card",
      title: "Results card",
      sub: "What the card after each run shows, and in what order. <strong>Edit</strong> on the card opens this too. The picture a shared run makes keeps its own layout.",
      footnote: null,
      controls: {
        "pref-resultsCard": {
          label: "Layout",
          spoken: " of the results card",
          hint: "Any change below makes the layout Custom. Choosing another layout keeps yours, and Custom brings it back.",
          guide: "after-a-run",
          oldNames: [],
          choices: [
            { value: "minimal", label: "Minimal: speed, accuracy and the actions" },
            { value: "standard", label: "Standard: the usual card" },
            { value: "everything", label: "Everything: every part" },
            { value: "custom", label: "Custom: your own layout" },
          ],
        },
        "pref-cardHead1": {
          label: "First number",
          spoken: " in the results card's top row",
          hint: null,
          guide: "after-a-run",
          oldNames: [],
          choices: CARD_NUMBERS,
        },
        "pref-cardHead2": {
          label: "Second number",
          spoken: " in the results card's top row",
          hint: null,
          guide: "after-a-run",
          oldNames: [],
          choices: CARD_NUMBERS,
        },
        "pref-cardHead3": {
          label: "Third number",
          spoken: " in the results card's top row",
          hint: null,
          guide: "after-a-run",
          oldNames: [],
          choices: CARD_NUMBERS,
        },
        "pref-cardHead4": {
          label: "Fourth number",
          spoken: " in the results card's top row",
          hint: null,
          guide: "after-a-run",
          oldNames: [],
          choices: CARD_NUMBERS,
        },
        "pref-cardShow-speed": {
          label: "Speed",
          spoken: " on the results card",
          hint: "Your speed, in the unit chosen under While you type.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-cardShow-accuracy": {
          label: "Accuracy",
          spoken: " on the results card",
          hint: "The share of keys you typed right the first time.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-cardShow-raw": {
          label: "Raw speed",
          spoken: " on the results card",
          hint: "Your speed counting every key, right or wrong.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-cardShow-consistency": {
          label: "Consistency",
          spoken: " on the results card",
          hint: "How steady your speed was from word to word.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-cardShow-time": {
          label: "Time",
          spoken: " on the results card",
          hint: "How long you typed.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-cardShow-chart": {
          label: "Chart",
          spoken: " on the results card",
          hint: "Your speed second by second. Its lines, smoothing and height are below.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-cardShow-xp": {
          label: "XP change",
          spoken: " on the results card",
          hint: "What the run did to your XP and level.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-cardShow-pb": {
          label: "Personal best",
          spoken: " on the results card",
          hint: "A line that says when the run set a new personal best.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-cardShow-missed": {
          label: "Missed words",
          spoken: " on the results card",
          hint: "Each word you hit a wrong key in.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-cardShow-details": {
          label: "Details",
          spoken: " on the results card",
          hint: "The characters, each word, the keys that slowed you down, tags, the replay and every other action.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-cardShow-actions": {
          label: "Actions",
          spoken: " on the results card",
          hint: "Next test, Repeat and the rest. Hidden, Enter still starts the next test.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-cardChartSpeed": {
          label: "Speed line on the chart",
          hint: "Your net speed so far, second by second.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-cardChartRaw": {
          label: "Raw line on the chart",
          hint: "The raw pace, every key counted.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-cardChartErrors": {
          label: "Mistakes on the chart",
          hint: "A cross on each second with a wrong key.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-cardChartSmooth": {
          label: "Chart smoothing",
          hint: "How much the raw line is evened out.",
          guide: "after-a-run",
          oldNames: [],
          choices: [
            { value: "off", label: "Off: each second as it was" },
            { value: "light", label: "Light: averaged over three seconds" },
            { value: "strong", label: "Strong: averaged over seven seconds" },
          ],
        },
        "pref-cardChartHeight": {
          label: "Chart height",
          hint: null,
          guide: "after-a-run",
          oldNames: [],
          choices: [
            { value: "short", label: "Short" },
            { value: "medium", label: "Medium" },
            { value: "tall", label: "Tall" },
          ],
        },
      },
    },
    {
      id: "auto-advance",
      title: "Auto-advance",
      sub: "Skip the results card and go straight into the next run, mode by mode. All off at first. Your stats are saved either way, and <kbd>Esc</kbd> or End test always shows the card. <strong>Auto-advance</strong> in the More menu above the text switches it for the mode you are in. On a phone or tablet the next run takes your next key if the phone&rsquo;s keyboard is still up; otherwise one tap on the text starts it. Zen and tape zen only end when you stop them, so they always show the card.",
      footnote: null,
      controls: {
        "pref-autoAdvance-time": {
          label: "Time tests",
          hint: "Fresh text, same duration and language.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-autoAdvance-words": {
          label: "Word tests",
          hint: "Fresh text, same word count and language.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-autoAdvance-quote": {
          label: "Quotes",
          hint: "Next quote in the collection, or a new random one of the same length.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-autoAdvance-adaptive": {
          label: "Adaptive",
          hint: "A fresh weak-key set each run.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-autoAdvance-letters": {
          label: "Letters",
          hint: "The next run, with a new letter in it when one unlocks.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-autoAdvance-custom": {
          label: "Your texts",
          hint: "Next segment of the text. The results card still shows on the last segment.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-autoAdvance-book": {
          label: "Library books",
          hint: "Next page, rolling into the next chapter.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-autoAdvance-lesson": {
          label: "Lessons",
          hint: "Straight into the next lesson. The one-line strip says whether you passed; mastery is recorded only on a pass.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-autoAdvance-drill": {
          label: "Drills",
          hint: "Next drill in the list.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-autoAdvance-challenge": {
          label: "Challenges",
          hint: "Straight into the next challenge, cleared or missed. The strip says which, and by how much.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-autoAdvance-idiom": {
          label: "Idioms",
          hint: "Next idiom you have not completed.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-autoAdvance-poem": {
          label: "Poems",
          hint: "Next poem you have not completed.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-autoAdvance-parable": {
          label: "Parables",
          hint: "Next parable you have not completed.",
          guide: "after-a-run",
          oldNames: [],
        },
      },
    },
    {
      id: "results-numbers",
      title: "Numbers and charts",
      sub: null,
      footnote: null,
      controls: {
        "pref-showDecimals": {
          label: "Show decimals on the results card",
          hint: "Speed, raw speed, accuracy and consistency with one decimal, as each run is saved: 71.5 wpm in place of 72. The stats page shows whole numbers, rounded from the same saved number. Off by default.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-graphsFromZero": {
          label: "Speed charts start at zero",
          hint: "The speed charts on the results card and on the stats page start their scale at 0 wpm. Off, each chart starts a little under its slowest speed, so small changes look larger. On by default.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-statsSummary": {
          label: "Summary in words",
          hint: "A few plain sentences at the top of the stats page: how your speed and accuracy this month compare with last month, and the key you miss most often. Off by default.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-teasing": {
          label: "Teasing remarks",
          hint: "A short joke about the run under the numbers, by how it went: fast, slow, careful, careless, a new best or a fail. It teases the run, never you. Off by default.",
          guide: "after-a-run",
          oldNames: [],
        },
        "pref-glarses": {
          label: "Results in the console",
          hint: "The card hides your speed, accuracy and chart, and writes them to your browser's console instead, for when you would rather not see them after each run. The run is saved as usual, and your stats show it. Off by default.",
          guide: "after-a-run",
          oldNames: [],
        },
      },
    },
    {
      id: "daily-goal",
      title: "Daily goal",
      sub: null,
      footnote: null,
      controls: {
        "pref-dailyGoal": {
          label: "Daily goal",
          hint: "A quiet line under the test, on the results card and on Stats shows how far you are today. Everything you type counts: tests, lessons, drills, challenges, books, your texts, and the rounds of the games. A word is five characters, as in wpm. Off by default.",
          guide: "daily-goal",
          oldNames: [],
          choices: [
            { value: "off", label: "Off" },
            { value: "minutes", label: "Minutes of typing" },
            { value: "words", label: "Words typed" },
            { value: "runs", label: "Runs finished" },
          ],
        },
        "goal-amount": {
          label: "Goal for each day",
          hint: "How much of it makes a day's goal. A new day starts at midnight, by this device's clock.",
          guide: "after-a-run",
          oldNames: [],
          choicesFrom: "the amounts for the kind chosen, in pages/settings-goal.js",
        },
      },
    },
    {
      id: "result-tags",
      title: "Result tags",
      sub: "Words you can put on a finished run from its results card, and filter your history by on the stats page. Choose up to 16 to offer.",
      footnote: null,
      guide: "tags-presets-and-favorites",
      controls: {},
    },
  ],
};

/* ═══════════════════════════ Accessibility ═══════════════════════════ */
const ACCESSIBILITY = {
  id: "accessibility",
  title: "Accessibility",
  sub: "For screen readers and speech input, and links to the settings that make the text easier to read.",
  newGroup: "accessibility",
  groups: [
    {
      id: "screen-reader",
      title: "Screen reader",
      sub: null,
      footnote: null,
      controls: {
        "pref-readAloud": {
          label: "Read the test aloud",
          hint: "What a screen reader says while you type. The start and the end of a test are always said; your speed is never read out during it.",
          guide: "accessibility",
          oldNames: [],
          choices: [
            { value: "words", label: "Each word as you reach it" },
            { value: "words-errors", label: "Each word, and every mistake" },
            { value: "results", label: "Nothing while you type" },
          ],
        },
      },
    },
    {
      id: "spoken-words",
      title: "Spoken words",
      sub: null,
      footnote: null,
      controls: {
        "pref-speech": {
          label: "Read aloud while you type",
          hint: "Your browser reads the text in a voice on this device, so nothing you type leaves it. With this on, a screen reader is told only when a test starts and ends, so you hear one voice at a time. Pause, the end of a test and leaving the page stop it.",
          guide: "accessibility",
          oldNames: [],
          choices: [
            { value: "off", label: "Off" },
            { value: "words", label: "Each word as you reach it" },
            { value: "lesson-keys", label: "Each key and its finger in lessons and drills, each word elsewhere" },
            { value: "keys", label: "Each key and its finger, in every test" },
            { value: "sentences", label: "Each sentence before you type it" },
          ],
        },
        "pref-speechVoice": {
          label: "Voice",
          hint: "The voices on this device for the language of your word list. Each language keeps its own choice.",
          guide: "accessibility",
          oldNames: [],
          choices: [
            { value: "", label: "The browser's choice" },
          ],
          choicesFrom: "after this one, the voices of the browser, filled in by pages/settings-speech.js",
        },
        "pref-speechRate": {
          label: "Speaking rate",
          hint: "How fast the voice speaks, from half its usual rate to twice it.",
          guide: "accessibility",
          oldNames: [],
        },
        "pref-speechVolume": {
          label: "Speaking volume",
          hint: "The voice's volume, apart from the typing sounds.",
          guide: "accessibility",
          oldNames: [],
        },
      },
    },
    {
      id: "shortcuts",
      title: "Shortcuts",
      sub: null,
      footnote: null,
      controls: {
        "pref-singleKeyShortcutsOff": {
          label: "Turn off the one-key shortcuts",
          hint: "When you are not typing, the ? key opens the list of keyboard shortcuts and the / key opens search. Turn this on if they get in your way, or if you use speech input. Ctrl+/ still opens the list, and Ctrl+K still opens search.",
          guide: "accessibility",
          oldNames: [],
        },
        "pref-commandList": {
          label: "Command line list",
          hint: "How the command line in Search (Ctrl+K) lists settings. With Menus, the empty field lists the sections; choose one to see its settings, and a list to see its choices. Typing still finds any setting by name.",
          guide: "accessibility",
          oldNames: [],
          choices: [
            { value: "flat", label: "One list: every setting and choice, found as you type" },
            { value: "menus", label: "Menus: the sections of Settings first, then their settings, then a setting's choices" },
          ],
        },
      },
    },
    {
      id: "easier-to-read",
      title: "Easier to read",
      sub: null,
      footnote: null,
      controls: {},
    },
  ],
};

/* ═══════════════════════════ Privacy ═══════════════════════════ */
const PRIVACY = {
  id: "privacy",
  title: "Privacy",
  sub: "What this site counts, and what it keeps.",
  newGroup: "profile-and-data",
  groups: [
    {
      id: "privacy-counting",
      title: null,
      sub: `What is kept: your profiles, runs, settings and texts, in this browser's storage on this device. What is not: no cookies of any kind, no ads, and nothing sold or shared. <a href="/privacy/">The privacy page</a> has the whole of it.`,
      subAccounts: `What is kept: your profiles, runs, settings and texts, in this browser's storage on this device, and in your account too if you sign in. What is not: no cookie for tracking, ever (signed in, one cookie holds your sign-in and nothing else), no ads, and nothing sold or shared. <a href="/privacy/">The privacy page</a> has the whole of it.`,
      footnote: "This site sets no cookie for tracking, shows no ads, and sells or shares nothing.",
      guide: "privacy",
      controls: {
        "pref-countVisits": {
          label: "Count my visits",
          hint: "This site counts visits with Umami: the page, the kind of browser and screen, the country, and which tests and settings are used, never what you type and never with a cookie. Off, this device does not load Umami at all, so none of its visits are counted. Kept on this device only.",
          hintAccounts: "This site counts visits with Umami: the page, the kind of browser and screen, the country, and which tests and settings are used, never what you type and never with a cookie. Off, this device does not load Umami at all, so none of its visits are counted, and its runs are left out of the site totals. Kept on this device only.",
          guide: "privacy",
          oldNames: [],
        },
      },
    },
  ],
};

/* ═══════════════════════════ Every category ═══════════════════════════ */

/* The categories in page order, then every group and every control by
   id, each knowing where it sits. */
export const categories = [ACCOUNT, PROFILE_AND_DATA, START_HERE, TYPING_TEST, MODIFIERS, WHILE_YOU_TYPE, LOOK, READING, TEXT_AND_CURSOR, SOUND, KEYBOARD, AFTER_A_RUN, ACCESSIBILITY, PRIVACY];
export const groups = {};
export const controls = {};
for (const category of categories) {
  for (const group of category.groups) {
    const { controls: own, ...rest } = group;
    groups[group.id] = { ...rest, category: category.id };
    for (const [id, control] of Object.entries(own)) controls[id] = { ...control, group: group.id, category: category.id };
  }
}

/* The seven renames of decision S9, for phase 4. Nothing reads them
   yet: when a name changes, the old one goes into that control's
   oldNames, so Search still finds it. Hide UI and Hide the mode bar
   become one setting. */
export const renames = [
  { ids: ["pref-confidenceMode"], from: ["Confidence mode"], to: "Backspace" },
  { ids: ["pref-lazyMode"], from: ["Lazy mode"], to: "Accents optional" },
  { ids: ["pref-strictSpace"], from: ["Strict space"], to: "Space inside a word is a mistake" },
  { ids: ["pref-hideUI", "pref-hideToolbar"], from: ["Hide UI", "Hide the mode bar"], to: "Test bar" },
  { ids: ["pref-blindMode"], from: ["Blind mode"], to: "Hide mistakes while typing" },
  { ids: ["pref-indicateTypos"], from: ["Indicate typos"], to: "Show a wrong key" },
  { ids: ["pref-quickEnd"], from: ["Quick end"], to: "End on the last letter" },
];

/* ---- readers ---- */

function entry(table, id, what) {
  const row = table[id];
  if (!row) throw new Error(`settings-copy: no ${what} "${id}"`);
  return row;
}

/* A control's name. `where` is the place that shows it: nothing for the
   Settings page, "quick" for Quick settings, "header" for the header's
   panels, "start" for Start here. */
export function labelOf(id, where) {
  const c = entry(controls, id, "control");
  if (where === "start") return c.startLabel || c.label;
  if (where === "header") return c.headerLabel || c.shortLabel || c.label;
  if (where === "quick") return c.shortLabel || c.label;
  return c.label;
}

/* The words of one choice of a list; `short` asks for the shorter
   words Quick settings uses, where it has them. */
export function choiceOf(id, value, short) {
  const c = entry(controls, id, "control");
  const choice = (c.choices || []).find((x) => x.value === String(value));
  if (!choice) throw new Error(`settings-copy: "${id}" has no choice "${value}"`);
  return (short && choice.short) || choice.label;
}

/* A group's or a category's heading; `short` asks for the words Quick
   settings uses, where they differ. */
export function titleOf(id, short) {
  const row = groups[id] || categories.find((c) => c.id === id);
  if (!row || !row.title) throw new Error(`settings-copy: no title for "${id}"`);
  return (short && row.shortLabel) || row.title;
}

/* A sentence with its numbers in: {fonts} becomes vars.fonts. */
export function fill(text, vars) {
  return String(text).replace(/\{(\w+)\}/g, (all, name) => {
    if (!vars || vars[name] === undefined || vars[name] === null) throw new Error(`settings-copy: nothing given for {${name}}`);
    return String(vars[name]);
  });
}
