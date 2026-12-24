/* The words of every setting, in one place (plans/quiet.md, decision 3
   and S9; phase 2 of the quiet redesign).

   A setting's name and its explanation were written by hand wherever
   the setting showed: the Settings page, Test rules, Quick settings,
   the header's Sound and Theme panels. They are written here once, and
   each of those reads them:

     the Settings page      src/_includes/partials/settings/*.njk, through
                            src/_data/settingsCopy.js
     Test rules             partials/practice/shell/test-rules.njk, the same way
     Quick settings         pages/quick-settings.js (its items were in
                            the test's More menu, which went in
                            release 80)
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
                          note in a build with accounts, where it differs.
                          Since release 222 (plans/quiet.md, "The quiet
                          pass", item 1) a note is not printed under the
                          rows: it is a line in the i box of the group's
                          page, led by the group's name (settingsCopy
                          about), unless `beside` keeps it on the page
                lead      the name its line in the page's i box takes,
                          where that is not its title (optional)
                beside    why the note stays under the rows: "warning"
                          (a consequence a person must see before
                          choosing, such as deleting for good), "one
                          level down" (on a sub-page, where the page's
                          i button does not show) or "tip" (the note is
                          an information button in the group's heading,
                          declutter, December 9, 2026)
                guide     the guide's heading whose opening the page's
                          i box shows for the group (the groups had an
                          i button each until release 222); without
                          one, the heading most of its controls name
                controls  its settings, keyed by the control's id
     control    label     its name on the Settings page
                hint      what the page said under the name (HTML), or
                          null. Since phase 4 the page shows a name and
                          a value only, and the guide explains each
                          setting once (partials/guide/settings.md);
                          the hint is kept so that Search still finds a
                          setting by its words
                guide     the id of the nearest heading in the guide
                          (its address, /guide/<article>/#id): the one whose text names the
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

/* The hours of the day, for quiet hours (release 78): each hour's minute
   after midnight, and its name. */
import { GAME_SOUNDS } from "../games/sounds-on.js";
const HOURS = Array.from({ length: 24 }, (_, h) => ({
  value: String(h * 60),
  label: h === 0 ? "Midnight" : h === 12 ? "Noon" : `${h % 12} ${h < 12 ? "AM" : "PM"}`,
}));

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
      /* The account's controls are on its own pages under You since the
         quiet redesign (/you/account/, /you/friends/, /you/page/), so
         Settings holds none: this group is the three rows that lead
         there. The public page's switch, once "Show a public profile"
         here, is "Public page" on /you/page/. */
      controls: {},
    },
    /* Notifications on this device (release 78; plans/boards.md, P.1 A
       to P.6 A), one level down from the account's rows. Each device has
       its own switches, kept by the account service with the device
       (pages/push-settings.js), not in a profile, so none has a default
       here. The five groups' names are social/push-rules.js's, and
       check-push holds the two the same. */
    {
      id: "push-device",
      title: "Notifications",
      sub: null,
      footnote: null,
      guide: "your-notifications",
      controls: {
        "push-on": { label: "On this device", hint: null, guide: "your-notifications", oldNames: [], accountsOnly: true },
      },
    },
    {
      id: "push-kinds",
      title: "Tell me about",
      sub: null,
      footnote: "At most one every 15 minutes. More arriving sooner come together in the next.",
      guide: "your-notifications",
      controls: {
        "push-duels": { label: "Duels and races", hint: null, guide: "your-notifications", oldNames: [], accountsOnly: true },
        "push-replies": { label: "Replies to my messages", hint: null, guide: "your-notifications", oldNames: [], accountsOnly: true },
        "push-asks": { label: "Asks and friend requests", hint: null, guide: "your-notifications", oldNames: [], accountsOnly: true },
        "push-social": { label: "Reactions and runs", hint: null, guide: "your-notifications", oldNames: [], accountsOnly: true },
        "push-board": { label: "Board news", hint: null, guide: "your-notifications", oldNames: [], accountsOnly: true },
        /* Starred leaderboards reset (release 95). */
        "push-boards": { label: "Starred leaderboards", hint: null, guide: "your-notifications", oldNames: [], accountsOnly: true },
        /* The daily race's reminder (release 542). */
        "push-reminders": { label: "Race reminders", hint: null, guide: "your-notifications", oldNames: [], accountsOnly: true },
        /* The site owner's own (P.6 A), shown only to the owner's account. */
        "push-owner": { label: "New messages on the desk", hint: null, guide: "your-notifications", oldNames: [], accountsOnly: true },
      },
    },
    {
      id: "push-quiet-group",
      title: null,
      sub: null,
      footnote: "What arrives in quiet hours waits in your inbox, with no notification later.",
      beside: "warning",
      guide: "your-notifications",
      controls: {
        "push-quiet": { label: "Quiet hours", hint: null, guide: "your-notifications", oldNames: [], accountsOnly: true },
        "push-quiet-from": { label: "From", hint: null, guide: "your-notifications", oldNames: [], accountsOnly: true, choices: HOURS },
        "push-quiet-to": { label: "Until", hint: null, guide: "your-notifications", oldNames: [], accountsOnly: true, choices: HOURS },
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
      guide: "profile-and-data-settings",
      controls: {},
    },
    {
      id: "presets",
      title: "Presets",
      sub: "Save all your settings under a name, how the site looks and sounds and how a test goes, and put them back with one press. A preset is a copy of your settings as they were when you saved it: it does not change when you change your settings later. Save again under the same name to update it.",
      footnote: null,
      guide: "named-presets",
      controls: {},
    },
    {
      id: "backup",
      title: "Backup and transfer",
      sub: 'Move your stats and profiles between devices. Everything stays on your device until you export it, or share a result. <a href="/privacy/#sharing-a-result-or-a-page">What a share link carries</a>.',
      subAccounts: 'Move your stats and profiles between devices. Everything stays on your device until you export it, or share a result, or sign in. <a href="/privacy/#sharing-a-result-or-a-page">What a share link carries</a>.',
      /* No note (release 41a, part 2): where your data stays is on the
         privacy page and in the guide. */
      footnote: null,
      guide: "profile-and-data-settings",
      controls: {},
    },
    {
      id: "start-over",
      title: "Start over",
      sub: "These cannot be undone.",
      footnote: "These cannot be undone.",
      beside: "warning",
      guide: "profile-and-data-settings",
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
/* Phase 4 (plans/quiet.md, decisions 2 and 3, S1, S9): a row is a name
   and a value, so every hint here is null and its substance is in the
   guide, at the heading `guide` names (partials/guide/test-behavior.md).
   The rows few people change sit one level down, in a sub-page that
   opens from its group: `page` on a group names the sub-page it is on.
   Two older controls that did what Stop on error does are kept as
   aliases (`aliasOf`): their ids stay on the page, hidden, and read and
   write the same preference, so stored settings and links still work. */
const TYPING_TEST = {
  id: "typing-test",
  title: "Typing test",
  sub: "What you type, and how strict a test is.",
  newGroup: "typing-test",
  groups: [
    {
      id: "words",
      title: null,
      sub: null,
      footnote: null,
      guide: "typing-test-settings",
      controls: {
        "set-language": {
          label: "Word list",
          hint: null,
          guide: "typing-test-settings",
          oldNames: [],
          choicesFrom: "src/_data/wordlists.js",
        },
        "pref-britishSpelling": {
          label: "British spelling",
          hint: null,
          guide: "typing-test-settings",
          oldNames: [],
        },
      },
    },
    {
      /* The level a test is judged at (engine/test-rules.js, RULE_LEVELS):
         it follows the rules in the three groups under it, and choosing
         one sets them, as Test rules beside a test does. It is not a
         stored setting of its own (pages/settings-typing.js). */
      id: "test-level",
      title: "Rules",
      sub: null,
      footnote: "Each level keeps its own personal bests.",
      guide: "rule-levels",
      controls: {
        "pref-ruleLevel": {
          label: "Level",
          hint: null,
          guide: "rule-levels",
          oldNames: [],
          choices: [
            { value: "standard", label: "Standard" },
            { value: "assisted", label: "Assisted" },
            { value: "strict", label: "Strict" },
            { value: "expert", label: "Expert" },
            { value: "master", label: "Master" },
          ],
        },
      },
    },
    {
      id: "assists",
      title: "Assists",
      sub: null,
      footnote: "Any assist makes a test assisted.",
      guide: "test-assists",
      controls: {
        "pref-forgiveErrors": { label: "Forgive errors", hint: null, guide: "test-assists", oldNames: [] },
        "pref-ignoreCapitalization": { label: "Ignore capitalization", hint: null, guide: "test-assists", oldNames: [] },
        "pref-skipPunctuation": { label: "Skip punctuation", hint: null, guide: "test-assists", oldNames: [] },
        "pref-lazyMode": { label: "Accents optional", hint: null, guide: "test-assists", oldNames: ["Lazy mode"] },
      },
    },
    {
      id: "difficulty",
      title: "Difficulty",
      sub: null,
      footnote: "A test that fails is not saved.",
      beside: "tip",
      guide: "difficulty-and-minimums",
      controls: {
        "pref-difficulty": {
          label: "Difficulty",
          hint: null,
          guide: "difficulty-and-minimums",
          oldNames: [],
          choices: [
            { value: "normal", label: "Normal" },
            { value: "expert", label: "Expert" },
            { value: "master", label: "Master" },
          ],
        },
        "pref-oppositeShift": { label: "Opposite-hand Shift", hint: null, guide: "difficulty-and-minimums", oldNames: [] },
      },
    },
    {
      id: "test-behaviour",
      title: "Mistakes",
      sub: null,
      footnote: null,
      guide: "mistakes",
      controls: {
        "pref-stopOnErrorMode": {
          label: "Stop on error",
          hint: null,
          guide: "mistakes",
          oldNames: ["Stop cursor on error", "Allow forward typing past errors"],
          choices: [
            { value: "off", label: "Off" },
            { value: "word", label: "Each word" },
            { value: "letter", label: "Each letter" },
          ],
        },
        "pref-stopOnError": { label: "Stop cursor on error", aliasOf: "pref-stopOnErrorMode", hint: null, guide: "mistakes", oldNames: [] },
        "set-freedom": { label: "Allow forward typing past errors", aliasOf: "pref-stopOnErrorMode", hint: null, guide: "mistakes", oldNames: [] },
        "pref-deleteOnError": {
          label: "Delete on error",
          hint: null,
          guide: "mistakes",
          oldNames: [],
          choices: [
            { value: "off", label: "Off" },
            { value: "letter", label: "Letter" },
            { value: "letterBefore", label: "Letter and the one before" },
            { value: "letterHard", label: "Letter, hard" },
            { value: "word", label: "Word" },
            { value: "wordHard", label: "Word, hard" },
          ],
        },
        "pref-indicateTypos": {
          label: "Show a wrong key",
          hint: null,
          guide: "mistakes",
          oldNames: ["Indicate typos"],
          choices: [
            { value: "replace", label: "In place of the letter" },
            { value: "below", label: "Under the letter" },
            { value: "both", label: "Both" },
            { value: "off", label: "Color only" },
          ],
        },
      },
    },
    {
      id: "mistakes-advanced",
      page: "mistakes-more",
      title: null,
      sub: null,
      footnote: "Hidden mistakes are still counted, and the results card shows them.",
      beside: "one level down",
      guide: "mistakes",
      controls: {
        "pref-blindMode": { label: "Hide mistakes while typing", hint: null, guide: "mistakes", oldNames: ["Blind mode"] },
        "pref-confidenceMode": {
          label: "Backspace",
          hint: null,
          guide: "mistakes",
          oldNames: ["Confidence mode"],
          choices: [
            { value: "off", label: "Allowed" },
            { value: "on", label: "Inside the word" },
            { value: "max", label: "Off" },
          ],
        },
        "pref-strictMatching": { label: "Strict matching", hint: null, guide: "mistakes", oldNames: ["Space skips words"] },
        "pref-strictSpace": { label: "Space inside a word is a mistake", hint: null, guide: "mistakes", oldNames: ["Strict space"] },
        "pref-ignoreLeadSpace": { label: "Ignore a space before a word", hint: null, guide: "mistakes", oldNames: [] },
        "pref-lockCorrectWords": { label: "Lock words typed right", hint: null, guide: "mistakes", oldNames: [] },
        "pref-quickEnd": { label: "End on the last letter", hint: null, guide: "mistakes", oldNames: ["Quick end"] },
        "pref-hideExtraLetters": { label: "Hide extra letters", hint: null, guide: "mistakes", oldNames: [] },
      },
    },
    {
      id: "fail-minimums",
      page: "minimums",
      title: null,
      sub: null,
      footnote: "A test that falls under a minimum fails. Burst is your speed on a single word.",
      beside: "one level down",
      guide: "difficulty-and-minimums",
      controls: {
        "pref-minWpm": { label: "Minimum speed", unit: "speed", hint: null, guide: "difficulty-and-minimums", oldNames: [] },
        "pref-minAcc": { label: "Minimum accuracy (%)", hint: null, guide: "difficulty-and-minimums", oldNames: [] },
        "pref-minBurst": { label: "Minimum burst", unit: "speed", hint: null, guide: "difficulty-and-minimums", oldNames: [] },
        "pref-minBurstMode": {
          label: "Burst for long words",
          hint: null,
          guide: "difficulty-and-minimums",
          oldNames: ["Minimum burst for long words"],
          choices: [
            { value: "fixed", label: "Fixed" },
            { value: "flex", label: "Flex" },
          ],
        },
      },
    },
    {
      id: "fail-rules-practice",
      page: "minimums",
      title: null,
      sub: null,
      footnote: "Difficulty and the minimums always apply to tests.",
      beside: "one level down",
      guide: "difficulty-and-minimums",
      controls: {
        "pref-failRulesAlso": { label: "Also in practice", hint: null, guide: "difficulty-and-minimums", oldNames: ["Difficulty and minimums in practice"] },
      },
    },
    {
      id: "restart",
      page: "restart-page",
      title: null,
      sub: null,
      footnote: "Tab, then Enter restarts a test whichever key you choose.",
      beside: "one level down",
      guide: "restart-keys",
      controls: {
        "pref-quickRestart": {
          label: "Quick restart",
          hint: null,
          guide: "restart-keys",
          oldNames: [],
          choices: [
            { value: "off", label: "Tab, then Enter" },
            { value: "tab", label: "Tab" },
            { value: "esc", label: "Esc" },
            { value: "enter", label: "Enter" },
          ],
        },
        "pref-paragraphRestart": {
          label: "Restart paragraph",
          hint: null,
          guide: "restart-keys",
          oldNames: [],
          choices: [
            { value: "tab", label: "Tab" },
            { value: "off", label: "Off" },
          ],
        },
        "pref-repeatQuotes": { label: "Repeat quotes", hint: null, guide: "restart-keys", oldNames: [] },
      },
    },
    {
      id: "letters",
      page: "letters-page",
      title: null,
      sub: null,
      footnote: "The next letter unlocks when the newest unlocked letter is this fast and every unlocked letter this accurate.",
      beside: "one level down",
      guide: "typing-test-settings",
      controls: {
        "pref-lettersWpm": { label: "Target speed for each letter", unit: "speed", hint: null, guide: "typing-test-settings", oldNames: [] },
        "pref-lettersAcc": {
          label: "Target accuracy for each letter",
          hint: null,
          guide: "typing-test-settings",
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
          hint: null,
          guide: "typing-test-settings",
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
      /* Training's stages after the letters (release 32;
         engine/letters.js, STAGES): one switch each, labels only. */
      id: "letters-stages",
      /* Its line in the page's i box goes by the sub-page it sits on. */
      lead: "Letter training",
      page: "letters-page",
      title: "After the letters",
      sub: null,
      footnote: null,
      guide: "letters-mode",
      controls: {
        "pref-lettersCapitals": { label: "Capitals", hint: null, guide: "letters-mode", oldNames: [] },
        "pref-lettersPunctuation": { label: "Punctuation", hint: null, guide: "letters-mode", oldNames: [] },
        "pref-lettersNumbers": { label: "Numbers", hint: null, guide: "letters-mode", oldNames: [] },
        "pref-lettersSymbols": { label: "Symbols", hint: null, guide: "letters-mode", oldNames: [] },
      },
    },
  ],
};

/* ═══════════════════════════ Modifiers ═══════════════════════════ */
/* One level down from Typing test (S1, S6): the one picker, which the
   Modifiers dialog beside a test prints too (partials/mods-picker.njk).
   A modifier's name and its one line are in engine/modifiers.js; only
   the choices some of them take are named here. */
const MODIFIERS = {
  id: "modifiers",
  title: "Modifiers",
  sub: "Change a test's words, its view, its keys, or how the words reach you.",
  newGroup: "typing-test",
  groups: [
    {
      id: "modifiers-words",
      title: null,
      titleFrom: "src/assets/js/engine/modifiers.js",
      sub: null,
      footnote: null,
      guide: "test-modifiers",
      controls: {
        "pref-modLetter": { label: "Letter held back", hint: null, guide: "test-modifiers", oldNames: ["A letter held back: the letter"], choicesFrom: "src/_data/modifiers.js" },
      },
    },
    {
      id: "modifiers-view",
      title: null,
      titleFrom: "src/assets/js/engine/modifiers.js",
      sub: null,
      footnote: null,
      guide: "test-modifiers",
      controls: {
        "pref-modAhead": { label: "Words shown ahead", hint: null, guide: "test-modifiers", oldNames: ["Next words hidden: words shown after the one you are on"], choicesFrom: "src/_data/modifiers.js" },
        "pref-modReadAhead": { label: "Read ahead hides", hint: null, guide: "test-modifiers", oldNames: ["Read ahead: words hidden"], choicesFrom: "src/_data/modifiers.js" },
      },
    },
    { id: "modifiers-motion", title: null, titleFrom: "src/assets/js/engine/modifiers.js", sub: null, footnote: null, footnoteFrom: "src/assets/js/engine/modifiers.js", guide: "test-modifiers", controls: {} },
    { id: "modifiers-listen", title: null, titleFrom: "src/assets/js/engine/modifiers.js", sub: null, footnote: null, guide: "test-modifiers", controls: {} },
    {
      id: "modifiers-layout",
      title: null,
      titleFrom: "src/assets/js/engine/modifiers.js",
      sub: null,
      footnote: null,
      guide: "test-modifiers",
      controls: {
        "pref-modLayout1": { label: "Layout cycling, layout 1", hint: null, guide: "test-modifiers", oldNames: ["Layout cycling: layout 1"], choicesFrom: "the layout registry, filled in by util/mods-pref.js" },
        "pref-modLayout2": { label: "Layout cycling, layout 2", hint: null, guide: "test-modifiers", oldNames: ["Layout cycling: layout 2"], choicesFrom: "the layout registry, filled in by util/mods-pref.js" },
        "pref-modLayout3": { label: "Layout cycling, layout 3", hint: null, guide: "test-modifiers", oldNames: ["Layout cycling: layout 3"], choicesFrom: "the layout registry, filled in by util/mods-pref.js" },
        "pref-modLayout4": { label: "Layout cycling, layout 4", hint: null, guide: "test-modifiers", oldNames: ["Layout cycling: layout 4"], choicesFrom: "the layout registry, filled in by util/mods-pref.js" },
        "pref-modLayoutEvery": { label: "Layout changes", hint: null, guide: "test-modifiers", oldNames: ["Layout cycling: when the layout changes"], choicesFrom: "src/_data/modifiers.js" },
      },
    },
    { id: "modifiers-run", title: null, titleFrom: "src/assets/js/engine/modifiers.js", sub: null, footnote: null, guide: "test-modifiers", controls: {} },
  ],
};

/* ═══════════════════════════ While you type ═══════════════════════════ */
/* The test bar (S9): Hide UI and Hide the mode bar were two switches for
   one thing. They are one list now, Test bar, and the two old ids stay
   on the page as aliases that hold the same two preferences
   (pages/settings-typing.js). */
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
      guide: "while-you-type-settings",
      controls: {
        "set-live-wpm": { label: "Live speed", shortLabel: "Speed", startLabel: "Live speed", hint: null, guide: "while-you-type-settings", oldNames: ["Show live speed during test"] },
        "pref-showLiveAccuracy": { label: "Live accuracy", shortLabel: "Accuracy", hint: null, guide: "while-you-type-settings", oldNames: ["Show live accuracy"] },
        "pref-timerStyle": {
          label: "Timer and progress",
          hint: null,
          guide: "while-you-type-settings",
          oldNames: [],
          choices: [
            { value: "both", label: "Bar and text" },
            { value: "bar", label: "Bar only" },
            { value: "text", label: "Text only" },
            { value: "off", label: "Off" },
          ],
        },
        "pref-speedUnit": {
          label: "Speed unit",
          hint: null,
          guide: "while-you-type-settings",
          oldNames: [],
          choices: [
            { value: "wpm", label: "wpm: words per minute" },
            { value: "cpm", label: "cpm: characters per minute" },
            { value: "wps", label: "wps: words per second" },
            { value: "cps", label: "cps: characters per second" },
            { value: "wph", label: "wph: words per hour" },
          ],
        },
      },
    },
    {
      id: "live-numbers-advanced",
      page: "live-numbers-more",
      title: null,
      sub: null,
      footnote: "Until you choose a strength, the timer and numbers go to 75% while you type.",
      beside: "one level down",
      guide: "while-you-type-settings",
      controls: {
        "pref-showLiveBurst": { label: "Live burst", hint: null, guide: "while-you-type-settings", oldNames: ["Show live burst"] },
        "pref-liveBurst": {
          label: "Live burst measures",
          hint: null,
          guide: "while-you-type-settings",
          oldNames: [],
          choices: [
            { value: "seconds", label: "The last two seconds" },
            { value: "word", label: "The last word" },
          ],
        },
        "pref-showAverage": {
          label: "Recent average",
          hint: null,
          guide: "while-you-type-settings",
          oldNames: [],
          choices: [
            { value: "off", label: "Off" },
            { value: "speed", label: "Speed" },
            { value: "acc", label: "Accuracy" },
            { value: "both", label: "Speed and accuracy", short: "Both" },
          ],
        },
        "pref-timerFlash": { label: "Flash the timer", hint: null, guide: "while-you-type-settings", oldNames: [] },
        "pref-liveStyle": {
          label: "Readout style",
          shortLabel: "Style",
          hint: null,
          guide: "while-you-type-settings",
          oldNames: [],
          choices: [
            { value: "text", label: "Text" },
            { value: "bar", label: "Bar" },
            { value: "corner", label: "Corner" },
          ],
        },
        "pref-liveColor": {
          label: "Timer and live numbers color",
          shortLabel: "Color",
          hint: null,
          guide: "while-you-type-settings",
          oldNames: [],
          choices: [
            { value: "accent", label: "Accent" },
            { value: "text", label: "Text" },
            { value: "faint", label: "Faint" },
          ],
        },
        "pref-liveFade": {
          label: "Timer and live numbers strength",
          shortLabel: "Strength",
          hint: null,
          guide: "while-you-type-settings",
          oldNames: [],
          choices: [
            { value: "100", label: "100%" },
            { value: "75", label: "75%" },
            { value: "50", label: "50%" },
            { value: "25", label: "25%" },
          ],
        },
        "pref-reportFrequency": {
          label: "Update speed and accuracy every",
          hint: null,
          guide: "while-you-type-settings",
          oldNames: [],
          choices: [
            { value: "word", label: "Word" },
            { value: "line", label: "Line" },
            { value: "page", label: "Page" },
          ],
        },
        "pref-fpsLimit": {
          label: "Frame rate",
          hint: null,
          guide: "while-you-type-settings",
          oldNames: [],
          choices: [
            { value: "0", label: "As the screen draws" },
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
      sub: null,
      footnote: "A second cursor that moves at a speed you choose, to type against.",
      guide: "while-you-type-settings",
      controls: {
        "pref-paceCaret": {
          label: "Pace cursor",
          hint: null,
          guide: "while-you-type-settings",
          oldNames: [],
          choices: [
            { value: "off", label: "Off" },
            { value: "average", label: "My average", short: "My average" },
            { value: "best", label: "My personal best", short: "My personal best" },
            { value: "last", label: "My last run", short: "My last run" },
            { value: "today", label: "My average today", short: "My average today" },
            { value: "tag", label: "My best with a tag", short: "My best with a tag" },
            { value: "custom", label: "A speed I choose", short: "A set speed" },
            /* Release 51: the middle speed of everyone who typed the text,
               from the account service, so only in a build with it. */
            { value: "typical", label: "The typical typist", short: "The typical typist", accountsOnly: true },
          ],
        },
        "pref-paceCaretWpm": { label: "Pace cursor speed", shortLabel: "Speed", unit: "speed", hint: null, guide: "while-you-type-settings", oldNames: [] },
        "pref-paceCaretTag": { label: "Pace cursor tag", hint: null, guide: "while-you-type-settings", oldNames: [], choicesFrom: "the result tags (engine/social.js, TAGS), filled in by settings-boot.js" },
        "pref-paceCaretStyle": {
          label: "Pace cursor style",
          hint: null,
          guide: "while-you-type-settings",
          oldNames: [],
          choices: [
            { value: "line", label: "Line" },
            { value: "thick", label: "Thick" },
            { value: "block", label: "Block" },
            { value: "outline", label: "Outline" },
            { value: "underline", label: "Underline" },
            { value: "dot", label: "Dot" },
          ],
        },
        "pref-paceRepeat": { label: "Race your last try on Repeat", hint: null, guide: "while-you-type-settings", oldNames: [] },
        /* Release 59: faint cursors of runs from today's daily board on the
           daily text, the board's one home for them (59.3). On by default;
           only in a build with the account service, which has the board. */
        "pref-crowdGhosts": { label: "Ghosts on the daily text", hint: null, guide: "while-you-type-settings", oldNames: [], accountsOnly: true },
      },
    },
    {
      id: "around-the-text",
      title: "Around the text",
      sub: null,
      footnote: null,
      guide: "while-you-type-settings",
      controls: {
        "pref-testBar": {
          label: "Test bar",
          hint: null,
          guide: "while-you-type-settings",
          oldNames: ["Hide UI", "Hide the mode bar"],
          choices: [
            { value: "shown", label: "Shown" },
            { value: "modes", label: "Without the modes" },
            { value: "hidden", label: "Hidden" },
          ],
        },
        "pref-hideUI": { label: "Hide UI", aliasOf: "pref-testBar", hint: null, guide: "while-you-type-settings", oldNames: [] },
        "pref-hideToolbar": { label: "Hide the mode bar", aliasOf: "pref-testBar", hint: null, guide: "while-you-type-settings", oldNames: [] },
        "pref-capsLockWarning": { label: "Caps Lock warning", hint: null, guide: "while-you-type-settings", oldNames: [] },
        "pref-autoScroll": { label: "Auto-scroll", hint: null, guide: "while-you-type-settings", oldNames: [] },
      },
    },
    {
      id: "around-advanced",
      page: "around-more",
      title: null,
      sub: null,
      footnote: null,
      guide: "while-you-type-settings",
      controls: {
        "pref-focusWarning": { label: "Out-of-focus warning", hint: null, guide: "while-you-type-settings", oldNames: [] },
        "pref-focusBlur": { label: "Blur the text until it has focus", hint: null, guide: "while-you-type-settings", oldNames: [] },
        "pref-showKeyTips": { label: "Key tips", hint: null, guide: "while-you-type-settings", oldNames: [] },
        "pref-showTicker": { label: "Ticker of your last keys", hint: null, guide: "while-you-type-settings", oldNames: ["Show ticker"] },
        "pref-raceTrack": {
          label: "Race track", hint: null, guide: "while-you-type-settings", oldNames: [], accountsOnly: true,
          choices: [
            { value: "lanes", label: "Lanes" },
            { value: "strip", label: "Strip" },
            { value: "off", label: "Off" },
          ],
        },
      },
    },
    {
      /* Break reminders (release 40; engine/breaks.js). One group with
         labels only (plans/endurance.md, Quiet standard); the help is in
         the guide, under While you type. */
      id: "breaks",
      title: "Breaks",
      sub: null,
      footnote: null,
      guide: "while-you-type-settings",
      controls: {
        "pref-breakReminder": {
          label: "Break reminder",
          hint: null,
          guide: "while-you-type-settings",
          oldNames: [],
          choices: [
            { value: "off", label: "Off" },
            { value: "10", label: "Every 10 minutes of typing", short: "Every 10 minutes" },
            { value: "25", label: "Every 25 minutes of typing", short: "Every 25 minutes" },
          ],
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
          guide: "look-settings",
          oldNames: [],
        },
        "pref-randomTheme": {
          label: "Random theme after each run",
          hint: "Each time a run is saved, the site changes to a theme picked at random from this set. With Follow my system on, it picks only themes of the kind your system shows.",
          guide: "look-settings",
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
          hint: "A picture behind every page: {pictures} paintings, prints, photographs, and papers, sorted by kind, then {space} pictures of space from NASA and the Webb and Hubble space telescopes, and the {covers} covers and pictures of the books, short stories, and parables. Until you choose, a new one comes each day, on every page but those you type a test, a game, or a race on. Only the picture behind the page is downloaded, from this site, unless you give the address of a picture on another site. Or use a picture of your own.",
          guide: "look-settings",
          oldNames: [],
          choices: [
            { value: "", label: "None" },
            { value: "own", label: "Your picture" },
            { value: "url", label: "A picture from an address" },
          ],
          choicesFrom: "after these, src/_data/backgrounds.js and src/_data/spaceBackgrounds.js",
        },
        "pref-dailyPicture": {
          label: "A new picture each day",
          hint: "The picture behind the page changes each day, at the first page you open. It stands on every page but those you type a test, a game, or a race on, which stay plain until you choose a picture yourself. It is on until you choose a picture, None, or a random picture after each run. To have no picture, turn this off or press None. While it is on, the kind and the tone shown in the chooser are the ones it picks from. It never changes while a page is open.",
          guide: "look-settings",
          oldNames: [],
        },
        "pref-randomBackground": {
          label: "Random picture after each run",
          hint: "Each time a run is saved, the picture behind the page changes to one picked at random from this set, even when None or your own picture is chosen. Your own picture is never picked: choose it in the grid. Any picture means the paintings, prints and papers; the Space pictures join in only with A space picture, and the covers join in only with A cover or Any picture or cover. Your dimming and blur stay as they are, and only the new picture is downloaded, with the list of covers the first time a cover is picked.",
          guide: "look-settings",
          oldNames: [],
          choicesFrom: "src/_data/backgrounds.js",
        },
        "pref-backgroundDim": {
          label: "Dimming",
          hint: "How much of the page color covers the picture. At Strong, Medium and Light, faint text and the cursor turn a little brighter, or darker on a light theme, where they need to, so every word stays easy to read. None shows the picture at full strength, with a thin edge of the page color around the words; text can be harder to read over a busy part of the picture.",
          guide: "look-settings",
          oldNames: [],
          choicesFrom: "src/_data/backgrounds.js",
        },
        "pref-backgroundBlur": {
          label: "Blur",
          hint: "Softens the picture, so it pulls the eye away from the text less.",
          guide: "look-settings",
          oldNames: [],
          choicesFrom: "src/_data/backgrounds.js",
        },
        "pref-backgroundBrightness": {
          label: "Brightness",
          hint: "Makes the picture darker or brighter.",
          guide: "look-settings",
          oldNames: [],
          choicesFrom: "src/_data/backgrounds.js",
        },
        "pref-backgroundSaturation": {
          label: "Saturation",
          hint: "How strong the picture's colors are, from gray to much richer.",
          guide: "look-settings",
          oldNames: [],
          choicesFrom: "src/_data/backgrounds.js",
        },
        "pref-backgroundOpacity": {
          label: "Opacity",
          hint: "Lets the page color show through the picture, under the dimming. Text keeps its contrast whatever you choose here, except under None.",
          guide: "look-settings",
          oldNames: [],
          choicesFrom: "src/_data/backgrounds.js",
        },
        "pref-backgroundFit": {
          label: "Fit",
          hint: "How the picture fits the window.",
          guide: "look-settings",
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
          guide: "look-settings",
          oldNames: [],
        },
      },
    },
    /* The switch at the head of the chooser of a picture. */
    {
      id: "background-daily",
      title: null,
      sub: null,
      footnote: null,
      controls: {},
    },
    {
      id: "background-look",
      title: null,
      sub: null,
      footnote: null,
      controls: {},
    },
    {
      id: "background-address",
      title: null,
      sub: null,
      footnote: "That site sees your IP address on every page.",
      beside: "warning",
      controls: {},
    },
    /* Ask the guide (plans/live-help.md, L1): the button at the bottom
       right of every page, in a build with the account service, which
       answers its questions. On by default. */
    {
      id: "help-button",
      title: "Help",
      sub: null,
      footnote: null,
      accountsOnly: true,
      /* And only while the guide is shown (src/_data/site.js, help;
         put away on December 15, 2026): scripts/lib/help-switch.mjs. */
      help: true,
      controls: {
        "pref-helpButton": {
          label: "Ask the guide button",
          hint: "The question mark in the header of every page. It opens a box where you can ask how something on this site works, and get a short answer with links to the pages it came from. Off, the button is gone. On by default.",
          guide: "ask-the-guide",
          oldNames: [],
          accountsOnly: true,
          help: true,
        },
      },
    },
    {
      id: "own-theme",
      title: "Your own theme",
      sub: "Build a palette of your own. The page changes as you pick the colors; save it when you like what you see.",
      footnote: null,
      guide: "look-settings",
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
          guide: "reading-settings",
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
          label: "Font for books",
          hint: 'The font you type a book, a quote or a poem in: your typing font, as in a test, or EB Garamond, as in the reader. The reader keeps EB Garamond unless you choose your typing font there too. The typing font is chosen under <a href="#pref-typingFont">Typing font</a>.',
          guide: "reading-settings",
          oldNames: ["Font for books and long texts"],
          choices: [
            { value: "test", label: "As in a test" },
            { value: "site", label: "EB Garamond" },
            { value: "typing", label: "Typing font, all" },
          ],
        },
        "pref-readerWidth": {
          label: "Text width in the reader",
          hint: 'How wide a line of the reader may run, at any text size. Kept on this device, since a width suits a screen. Line height, paragraph spacing, justify and indent are under <a href="#text-layout">Text layout</a>.',
          guide: "reading-settings",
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
          hint: "Only the text, full screen where the browser allows it. Zen in the reader's More and the Z key switch it too, and the reader remembers the last choice on this device.",
          guide: "reading-settings",
          oldNames: [],
        },
        "pref-swipePages": {
          label: "Swipe to turn pages",
          hint: "On a touch screen, swipe left for the next page, paragraph or text, and right for the one before, wherever you read. The Next and Previous buttons work either way.",
          guide: "reading-settings",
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
          guide: "reading-settings",
          oldNames: [],
          choices: [
            { value: "hidden", label: "Hidden during a run", short: "Hidden" },
            { value: "underline", label: "Shown as an underline", short: "Underlined" },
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
      guide: "text-and-cursor-settings",
      controls: {},
    },
    {
      id: "typing-text",
      title: "Text",
      sub: null,
      footnote: null,
      guide: "text-and-cursor-settings",
      controls: {
        "pref-fontSize": { label: "Text size", shortLabel: "Size", hint: null, guide: "text-and-cursor-settings", oldNames: ["Typing font size"] },
        "pref-maxLineWidth": { label: "Line width", hint: null, guide: "text-and-cursor-settings", oldNames: [] },
      },
    },
    {
      id: "typing-font",
      page: "font-page",
      title: null,
      sub: null,
      footnote: "Only the font you pick is downloaded.",
      beside: "one level down",
      guide: "text-and-cursor-settings",
      controls: {
        "pref-typingFont": {
          label: "Typing font",
          shortLabel: "Font",
          hint: null,
          guide: "text-and-cursor-settings",
          oldNames: [],
          choices: [
            { value: "file", label: "Your font file", short: "Your font file" },
          ],
          choicesFrom: "before this one, src/_data/typingFonts.js",
        },
        "pref-typingFontLocal": { label: "Local font", hint: null, guide: "text-and-cursor-settings", oldNames: [] },
      },
    },
    {
      id: "text-layout",
      page: "text-layout-page",
      title: null,
      sub: null,
      footnote: "For the text you type and the text you read in the reader.",
      beside: "one level down",
      guide: "text-and-cursor-settings",
      controls: {
        "pref-textJustify": { label: "Justify", hint: null, guide: "text-and-cursor-settings", oldNames: [] },
        "pref-textIndent": {
          label: "Paragraph indent",
          hint: null,
          guide: "text-and-cursor-settings",
          oldNames: [],
          choices: [
            { value: "0", label: "None" },
            { value: "1.5", label: "Small" },
            { value: "3", label: "Large" },
          ],
        },
        "pref-lineHeight": { label: "Line height", hint: null, guide: "text-and-cursor-settings", oldNames: [] },
        "pref-paraGap": { label: "Paragraph spacing", hint: null, guide: "text-and-cursor-settings", oldNames: [] },
        "pref-letterSpacing": { label: "Letter spacing", hint: null, guide: "text-and-cursor-settings", oldNames: [] },
      },
    },
    {
      id: "text-look",
      page: "text-look-page",
      title: null,
      shortLabel: "How the text looks",
      sub: null,
      footnote: "None of these moves the text. With Motion off in Accessibility, or a system set to reduce motion, there is no sliding, fading or glow.",
      beside: "one level down",
      guide: "text-and-cursor-settings",
      controls: {
        "pref-smoothLines": { label: "Smooth line scrolling", hint: null, guide: "text-and-cursor-settings", oldNames: [] },
        "pref-highlightWord": {
          label: "Highlight",
          hint: null,
          guide: "text-and-cursor-settings",
          oldNames: [],
          choices: [
            { value: "off", label: "Off" },
            { value: "current", label: "The current word" },
            { value: "next", label: "And the next word", short: "And the next word" },
            { value: "next2", label: "And the next two", short: "And the next two" },
            { value: "next3", label: "And the next three", short: "And the next three" },
          ],
        },
        "pref-flipColors": { label: "Flip the colors", hint: null, guide: "text-and-cursor-settings", oldNames: [] },
        "pref-colorfulWords": { label: "Colorful words", hint: null, guide: "text-and-cursor-settings", oldNames: [] },
        "pref-typedEffect": {
          label: "Typed letters",
          hint: null,
          guide: "text-and-cursor-settings",
          oldNames: [],
          choices: [
            { value: "off", label: "No effect" },
            { value: "fade", label: "Fade" },
            { value: "glow", label: "Glow" },
          ],
        },
        "pref-wordEffect": {
          label: "Finished words",
          hint: null,
          guide: "text-and-cursor-settings",
          oldNames: [],
          choices: [
            { value: "keep", label: "Keep", short: "Keep" },
            { value: "fade", label: "Fade", short: "Fade" },
            { value: "hide", label: "Hide", short: "Hide" },
            { value: "dots", label: "Dots", short: "Dots" },
            { value: "burn", label: "Burn", short: "Burn" },
            { value: "explode", label: "Explode", short: "Explode" },
            { value: "float", label: "Float away", short: "Float away" },
            { value: "shrink", label: "Shrink", short: "Shrink" },
            { value: "balloon", label: "Balloon", short: "Balloon" },
            { value: "firecracker", label: "Firecracker", short: "Firecracker" },
            { value: "gravity", label: "Gravity", short: "Gravity" },
            { value: "ice", label: "Ice", short: "Ice" },
            { value: "sand", label: "Sand", short: "Sand" },
            { value: "stamp", label: "Ink stamp", short: "Ink stamp" },
          ],
        },
        "pref-wordEffectOn": {
          label: "Play on",
          hint: null,
          guide: "text-and-cursor-settings",
          oldNames: [],
          choices: [
            { value: "word", label: "Each word", short: "Each word" },
            { value: "letter", label: "Each letter", short: "Each letter" },
          ],
        },
        "pref-showAllLines": { label: "Show all lines in word tests", hint: null, guide: "text-and-cursor-settings", oldNames: [] },
        "pref-whitespaceMark": {
          label: "Whitespace mark",
          hint: null,
          guide: "text-and-cursor-settings",
          oldNames: [],
          choices: [
            { value: "none", label: "None" },
            { value: "bar", label: "Bar" },
            { value: "bullet", label: "Bullet" },
          ],
        },
      },
    },
    {
      id: "cursor",
      title: "Cursor",
      sub: null,
      footnote: null,
      guide: "text-and-cursor-settings",
      controls: {
        "set-caret": {
          label: "Cursor style",
          hint: null,
          guide: "text-and-cursor-settings",
          oldNames: [],
          choices: [
            { value: "line", label: "Line", group: "Bars" },
            { value: "thin", label: "Hairline", group: "Bars" },
            { value: "thick", label: "Thick", group: "Bars" },
            { value: "ibeam", label: "I-beam", group: "Bars" },
            { value: "double", label: "Double bar", group: "Bars" },
            { value: "block", label: "Block", group: "Around the character" },
            { value: "half", label: "Half block", group: "Around the character" },
            { value: "outline", label: "Outline", group: "Around the character" },
            { value: "box", label: "Box", group: "Around the character" },
            { value: "bracket", label: "Brackets", group: "Around the character" },
            { value: "glow", label: "Soft glow", group: "Around the character" },
            { value: "underline", label: "Underline", group: "Under the character" },
            { value: "dot", label: "Dot", group: "Under the character" },
            { value: "wedge", label: "Wedge", group: "Under the character" },
            { value: "spark", label: "Spark", group: "Under the character" },
            { value: "none", label: "None", group: "None" },
          ],
        },
        "set-smooth-caret": { label: "Smooth cursor motion", hint: "With Motion off in Accessibility, or a system set to reduce motion, the cursor jumps from letter to letter.", guide: "text-and-cursor-settings", oldNames: [] },
      },
    },
    {
      id: "cursor-advanced",
      page: "cursor-more",
      title: null,
      sub: null,
      footnote: "With Motion off in Accessibility, or a system set to reduce motion, there is no blinking and no trail.",
      beside: "one level down",
      guide: "text-and-cursor-settings",
      controls: {
        "pref-cursorColor": {
          label: "Cursor color",
          hint: null,
          guide: "text-and-cursor-settings",
          oldNames: [],
          choices: [
            { value: "accent", label: "Accent" },
            { value: "text", label: "Text" },
            { value: "error", label: "Error" },
            { value: "custom", label: "My own color" },
          ],
        },
        "pref-cursorColorCustom": { label: "My cursor color", hint: null, guide: "text-and-cursor-settings", oldNames: [] },
        "pref-cursorBlink": {
          label: "Cursor blink",
          hint: null,
          guide: "text-and-cursor-settings",
          oldNames: [],
          choices: [
            { value: "normal", label: "Normal" },
            { value: "slow", label: "Slow" },
            { value: "fast", label: "Fast" },
            { value: "fade", label: "Fade" },
            { value: "off", label: "Off" },
          ],
        },
        "pref-caretSmoothSpeed": {
          label: "Cursor glide speed",
          hint: null,
          guide: "text-and-cursor-settings",
          oldNames: [],
          choices: [
            { value: "fast", label: "Fast" },
            { value: "medium", label: "Medium" },
            { value: "slow", label: "Slow" },
          ],
        },
        "pref-cursorThickness": {
          label: "Cursor thickness",
          hint: null,
          guide: "text-and-cursor-settings",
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
          hint: null,
          guide: "text-and-cursor-settings",
          oldNames: [],
          choices: [
            { value: "text", label: "Text" },
            { value: "line", label: "Full line" },
            { value: "letter", label: "Letter" },
          ],
        },
        "pref-cursorLetter": { label: "Color the next character", hint: null, guide: "text-and-cursor-settings", oldNames: [] },
        "pref-cursorShowsErrors": { label: "Show a mistake in the cursor", hint: null, guide: "text-and-cursor-settings", oldNames: [] },
        "pref-cursorTrail": { label: "Cursor trail", hint: null, guide: "text-and-cursor-settings", oldNames: [] },
        "pref-tapeMargin": { label: "Cursor place on the tape", hint: null, guide: "text-and-cursor-settings", oldNames: [] },
        "pref-tapeBy": {
          label: "How the tape moves",
          hint: null,
          guide: "text-and-cursor-settings",
          oldNames: [],
          choices: [
            { value: "letter", label: "Letter by letter" },
            { value: "word", label: "Word by word" },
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
          guide: "sound-settings",
          oldNames: [],
        },
        "pref-soundTheme": {
          label: "Sound theme",
          shortLabel: "Key sound",
          startLabel: "Key sound",
          hint: "A sound for each key you press. Your keyboard sounds the way the keyboard you built in the workbench feels, and its case colors the tone. The sounds made in your browser download nothing. A recorded set downloads one small file from this site the first time it is chosen. Pick one, then press Play a sample or type in the box below to hear it.",
          guide: "sound-settings",
          oldNames: [],
          choicesFrom: "src/_data/soundThemes.js",
        },
        "pref-soundRelease": {
          label: "Sound as a key comes up",
          hint: "With the key sound Your keyboard, each key makes a quieter sound as it comes up. Turn this off to hear only the keys going down. Shown only when Your keyboard is the key sound.",
          guide: "sound-settings",
          oldNames: [],
        },
        "pref-errorSound": {
          label: "Error sound",
          hint: "What a wrong key sounds like. Needs a sound theme other than Off, unless the switch below is on. Backspace in the try-it box above plays it.",
          guide: "sound-settings",
          oldNames: [],
          choicesFrom: "src/_data/errorSounds.js",
        },
        "pref-errorSoundAlone": {
          label: "Error sound with the key sounds off",
          hint: "Plays the error sound on a wrong key even when the sound theme is Off, so only mistakes make a sound. Off by default.",
          guide: "sound-settings",
          oldNames: [],
        },
        "pref-soundVolume": {
          label: "Volume",
          headerLabel: "Key sound volume",
          hint: null,
          guide: "sound-settings",
          oldNames: [],
        },
        "pref-timeWarning": {
          label: "Time warning",
          hint: "A soft double tick, once per run. Needs a sound theme other than Off.",
          guide: "sound-settings",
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
          hint: "A short buzz when you press a wrong key, on a phone that can buzz. It works with the sound off. With the key sound Your keyboard, each key buzzes in a pattern for its feel.",
          guide: "sound-settings",
          oldNames: [],
        },
        /* Held until the owner has heard them (games/sounds-on.js). */
        ...(GAME_SOUNDS ? {
        "pref-gameSounds": {
          label: "Game sounds",
          hint: "The sounds of the games: a hit, a word destroyed, a life lost, a win. They begin with the first key you type in a round. Mute all sounds silences them too.",
          guide: "sound-settings",
          oldNames: [],
        },
        "pref-gameSoundVolume": {
          label: "Game volume",
          hint: null,
          guide: "sound-settings",
          oldNames: [],
        },
        } : {}),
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
          hint: "A steady sound under your typing and reading. It never starts by itself: press Play here, or in Sound in your picture's menu. Once it plays, it goes on from page to page; Firefox and Safari wait for your first key, click or tap on each new page. The sounds made in your browser download nothing and work offline. A recording downloads from this site the first time you play it.",
          guide: "sound-settings",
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
          guide: "sound-settings",
          oldNames: [],
        },
        "pref-bgFirstKey": {
          label: "Start with my first key",
          hint: "The first key of a test starts the background sound, with no press of Play. Pausing it in a tab keeps it paused there.",
          guide: "sound-settings",
          oldNames: [],
        },
        "pref-bgStopAfter": {
          label: "Stop after",
          hint: "The background sound fades and stops this long after you press Play. Change it while a sound plays, and the time starts again.",
          guide: "sound-settings",
          oldNames: [],
          choices: [
            { value: "0", label: "Off" },
            { value: "15", label: "15 minutes" },
            { value: "30", label: "30 minutes" },
            { value: "60", label: "1 hour" },
            { value: "120", label: "2 hours" },
          ],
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
          guide: "keyboard-settings",
          oldNames: [],
          choicesFrom: "src/_data/layouts.js",
        },
        "pref-layoutEmulate": {
          label: "Emulate this layout",
          hint: "Type as if the keyboard above were installed: each physical key produces that layout's character, whatever your operating system is set to. Practice Dvorak on a QWERTY machine. Covers the unshifted and Shift layers only; AltGr characters, phone keyboards, input methods, and the games keep using your system layout.",
          guide: "keyboard-settings",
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
          hint: "A keyboard under the text that marks the next key to press, unless you choose otherwise below. It starts off, except in the lessons that teach the keys, where Hand guide shows it.",
          guide: "keyboard-settings",
          oldNames: [],
        },
        "pref-keyboardMode": {
          label: "What it lights",
          shortLabel: "What it lights",
          hint: "Only matters while the on-screen keyboard is on.",
          guide: "keyboard-settings",
          oldNames: ["What the keyboard lights"],
          choices: [
            { value: "next", label: "The next key to press, and the finger for it", short: "The next key to press" },
            { value: "react", label: "Each key for a moment as you press it", short: "Each key as you press it" },
            { value: "static", label: "Nothing: a plain keyboard", short: "Nothing" },
          ],
        },
        "pref-keyboardSize": {
          label: "Keyboard size",
          hint: "How wide the on-screen keyboard is drawn, from half its full width to all of it. Kept on this device, like the typing font size.",
          guide: "keyboard-settings",
          oldNames: [],
        },
        "pref-keyboardShape": {
          label: "Keyboard shape",
          shortLabel: "Shape",
          hint: "How the keys are laid out in the drawing. Alice turns each half inward. Steno draws the keys a stenography program uses: two rows, the number row, and C V N M for the thumbs. It changes the picture only, not what a key types. A whole keyboard on your build keeps its own form.",
          guide: "keyboard-settings",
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
          label: "Layout to draw",
          hint: "Draw another layout than the one you type on, to learn where its keys are. The keyboard then lights each key where that layout has it. Typing still follows the keyboard layout above.",
          guide: "keyboard-settings",
          oldNames: ["Layout the keyboard draws"],
          choices: [
            { value: "", label: "The keyboard layout above", short: "As above" },
          ],
          choicesFrom: "after this one, src/_data/layouts.js",
        },
        "pref-keyboardLabels": {
          label: "Key labels",
          shortLabel: "Labels",
          hint: "Fading leaves a key blank once Stats shows you have learned it, and brings its label back when you start to miss it. Follow the Shift key shows each key's Shift character while you hold Shift.",
          guide: "keyboard-settings",
          oldNames: [],
          choices: [
            { value: "fading", label: "Fading" },
            { value: "lower", label: "Lowercase" },
            { value: "upper", label: "Capitals" },
            { value: "shift", label: "Follow the Shift key", short: "Shift" },
            { value: "blank", label: "Blank keys", short: "Blank" },
          ],
        },
        "pref-keyboardKeys": {
          label: "Keys to draw",
          shortLabel: "Keys",
          hint: "Letters only is the smallest drawing and the easiest to read on a phone. The full keyboard adds Tab, Caps Lock, Shift, Enter, and Backspace. Once you have built a keyboard, its number row is always drawn, and a whole keyboard keeps its own keys.",
          guide: "keyboard-settings",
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
          guide: "keyboard-settings",
          oldNames: [],
        },
        "pref-keyboardStill": {
          label: "Keep the keyboard still",
          shortLabel: "Keep it still",
          hint: "A mistake on the on-screen keyboard shows as a steady mark that does not shake, and the next key does not pulse. A device set to reduce motion gets this already. Only matters while the on-screen keyboard is on.",
          guide: "keyboard-settings",
          oldNames: [],
        },
        "pref-plainKeyboard": {
          label: "Use the plain keyboard",
          shortLabel: "Plain keyboard",
          hint: "The keyboard on your desk, if you have one, gives its keycap and case colors to the on-screen keyboard and to the key map in Stats. Turn this on to keep both plain.",
          guide: "keyboard-settings",
          oldNames: [],
        },
        "pref-keyboardEffects": {
          label: "Lights while you type",
          shortLabel: "Lights while typing",
          hint: "Effects plays the light you chose during a test, as the workbench does. Calm keeps your keyboard to its quiet lights: the next key, a glow where you press, a fading trail, finger zones, and Heat. Any other light rests on Steady until the test ends. No light moves when motion is reduced.",
          guide: "keyboard-settings",
          oldNames: [],
          choices: [
            { value: "calm", label: "Calm", short: "Calm" },
            { value: "effects", label: "Effects", short: "Effects" },
          ],
        },
        "pref-keyboardHidden": {
          label: "Hide the keyboard while I type",
          shortLabel: "Hide it while typing",
          hint: "The keyboard goes out of sight with your first key, and comes back at a mistake until you type two seconds without one.",
          guide: "keyboard-settings",
          oldNames: [],
        },
        "pref-handGuide": {
          label: "Hand guide",
          hint: "Two hands under the text show which finger types the next key, and that finger moves from where it rests toward the key. If your device asks for reduced motion, the finger is lit where it rests instead. In the lessons that teach the keys, the on-screen keyboard shows with it, and a card before each new key says which finger types it. It steps aside for the typing keyboard.",
          guide: "keyboard-settings",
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
          guide: "keyboard-settings",
          oldNames: [],
        },
        "pref-mobileKeyboard": {
          label: "Typing keyboard",
          shortLabel: "Type on it by touch",
          hint: "Tap the keys of the site's own keyboard, in the layout chosen above, instead of your phone's or tablet's keyboard: practice Dvorak, Colemak or a language yours lacks. Hold a key for its accented letters. Close, above its keys, brings your own keyboard back. It starts off, on a computer too.",
          guide: "keyboard-settings",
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
  { value: "cpm", label: "Characters per minute (cpm)", short: "cpm" },
  { value: "accuracy", label: "Accuracy" },
  { value: "raw", label: "Raw speed" },
  { value: "consistency", label: "Consistency" },
  { value: "errors", label: "Mistakes" },
  { value: "time", label: "Time" },
  { value: "xp", label: "Measured speed" },
];
const AFTER_A_RUN = {
  id: "after-a-run",
  title: "After a run",
  sub: "What happens when a run ends.",
  newGroup: "after-a-run",
  groups: [
    {
      id: "result-saving",
      title: null,
      sub: null,
      footnote: null,
      guide: "saving-results",
      controls: {
        "pref-saveResults": {
          label: "Save results",
          hint: "Off, a run you finish on the typing test, and a round of a game, is shown and then forgotten: it is not in your stats and counts toward nothing: no personal best, mission, coin, Service, streak or achievement. A line above the test says so while it is off. On by default.",
          hintAccounts: "Off, a run you finish on the typing test, and a round of a game, is shown and then forgotten: it is not in your stats and counts toward nothing: no personal best, board, mission, coin, Service, streak or achievement. A line above the test says so while it is off. Ranked runs, duels and races always count. On by default.",
          guide: "saving-results",
          oldNames: [],
        },
      },
    },
    {
      id: "after-a-run-card",
      title: null,
      sub: null,
      footnote: null,
      controls: {
        "pref-resultsJump": {
          label: "Move to the results",
          hint: "When a run ends, the page scrolls to the results card. Off, the page stays where it is, and while the card is out of view a line at the foot of the window leads to it. On by default.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
      },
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
          hint: "Minimal shows the speed, accuracy and the actions; Standard is the usual card; Everything shows every part; Custom is your own layout. Any change below makes the layout Custom. Choosing another layout keeps yours, and Custom brings it back.",
          guide: "after-a-run-settings",
          oldNames: [],
          choices: [
            { value: "minimal", label: "Minimal: speed, accuracy and the actions", short: "Minimal" },
            { value: "standard", label: "Standard: the usual card", short: "Standard" },
            { value: "everything", label: "Everything: every part", short: "Everything" },
            { value: "custom", label: "Custom: your own layout", short: "Custom" },
          ],
        },
        "pref-cardHead1": {
          label: "First number",
          spoken: " in the results card's top row",
          hint: null,
          guide: "after-a-run-settings",
          oldNames: [],
          choices: CARD_NUMBERS,
        },
        "pref-cardHead2": {
          label: "Second number",
          spoken: " in the results card's top row",
          hint: null,
          guide: "after-a-run-settings",
          oldNames: [],
          choices: CARD_NUMBERS,
        },
        "pref-cardHead3": {
          label: "Third number",
          spoken: " in the results card's top row",
          hint: null,
          guide: "after-a-run-settings",
          oldNames: [],
          choices: CARD_NUMBERS,
        },
        "pref-cardHead4": {
          label: "Fourth number",
          spoken: " in the results card's top row",
          hint: null,
          guide: "after-a-run-settings",
          oldNames: [],
          choices: CARD_NUMBERS,
        },
        "pref-cardShow-speed": {
          label: "Speed",
          spoken: " on the results card",
          hint: "Your speed, in the unit chosen under While you type.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardShow-accuracy": {
          label: "Accuracy",
          spoken: " on the results card",
          hint: "The share of keys you typed right the first time.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardShow-raw": {
          label: "Raw speed",
          spoken: " on the results card",
          hint: "Your speed counting every key, right or wrong.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardShow-consistency": {
          label: "Consistency",
          spoken: " on the results card",
          hint: "How steady your speed was from word to word.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardShow-time": {
          label: "Time",
          spoken: " on the results card",
          hint: "How long you typed.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardShow-pb": {
          label: "Personal best",
          spoken: " on the results card",
          hint: "The line under the speed: a new personal best and what it beat, or how far the run was from your usual.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardShow-earned": {
          label: "Earned",
          spoken: " on the results card",
          hint: "What the run earned, on one button: coins, service points, and achievements.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardShow-details": {
          label: "Details",
          spoken: " on the results card",
          hint: "What to train, how the run stands against your record, its speed, your words, the replay, what it earned, your missions, and a log of the run.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardShow-actions": {
          label: "Actions",
          spoken: " on the results card",
          hint: "Next test, Repeat and the rest. Hidden, Enter still starts the next test, and on a touch screen the first button stays.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardSection-coaching": {
          label: "What to train",
          spoken: " in Details",
          hint: "Sections of Details.",
          guide: "after-a-run-settings",
          oldNames: ["Coaching", "Coaching on the results card", "Keys"],
        },
        "pref-cardSection-compared": {
          label: "Against your record",
          spoken: " in Details",
          hint: "Sections of Details.",
          guide: "after-a-run-settings",
          oldNames: ["Compared with you"],
        },
        "pref-cardSection-chart": {
          label: "Speed",
          spoken: " in Details",
          hint: "Sections of Details.",
          guide: "after-a-run-settings",
          oldNames: ["Chart"],
        },
        "pref-cardSection-words": {
          label: "Words",
          spoken: " in Details",
          hint: "Sections of Details.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardSection-replay": {
          label: "Replay",
          spoken: " in Details",
          hint: "Sections of Details.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardSection-earned": {
          label: "Earned",
          spoken: " in Details",
          hint: "Sections of Details.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardSection-missions": {
          label: "Missions",
          spoken: " in Details",
          hint: "Sections of Details.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardSection-run": {
          label: "Run log",
          spoken: " in Details",
          hint: "Sections of Details.",
          guide: "after-a-run-settings",
          oldNames: ["This run"],
        },
        "pref-cardChartSpeed": {
          label: "Speed line on the chart",
          hint: "Your net speed so far, second by second.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardChartRaw": {
          label: "Raw line on the chart",
          hint: "The raw pace, every key counted.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardChartErrors": {
          label: "Mistakes on the chart",
          hint: "A cross on each second with a wrong key.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-cardChartSmooth": {
          label: "Chart smoothing",
          hint: "How much the raw line is evened out: Off draws each second as it was, Light averages over three seconds, and Strong over seven.",
          guide: "after-a-run-settings",
          oldNames: [],
          choices: [
            { value: "off", label: "Off: each second as it was", short: "Off" },
            { value: "light", label: "Light: averaged over three seconds", short: "Light" },
            { value: "strong", label: "Strong: averaged over seven seconds", short: "Strong" },
          ],
        },
        "pref-cardChartHeight": {
          label: "Chart height",
          hint: null,
          guide: "after-a-run-settings",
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
      sub: "Skip the results card and go straight into the next run, mode by mode. All off at first. Your stats are saved either way, and <kbd>Esc</kbd> or End test always shows the card. <strong>Auto-advance</strong> in the test&rsquo;s Options switches it for the mode you are in. On a phone or tablet the next run takes your next key if the phone&rsquo;s keyboard is still up; otherwise one tap on the text starts it. Zen and tape zen only end when you stop them, so they always show the card.",
      footnote: null,
      controls: {
        "pref-autoAdvance-time": {
          label: "Time tests",
          hint: "Fresh text, same duration and language.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-autoAdvance-words": {
          label: "Word tests",
          hint: "Fresh text, same word count and language.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-autoAdvance-quote": {
          label: "Quotes",
          hint: "Next quote in the collection, or a new random one of the same length.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-autoAdvance-adaptive": {
          label: "Adaptive",
          hint: "A fresh weak-key set each run.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-autoAdvance-letters": {
          label: "Letters",
          hint: "The next run, with a new letter in it when one unlocks.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-autoAdvance-custom": {
          label: "Your texts",
          hint: "Next page or part of the text, rolling into the next chapter. The results card still shows at the end.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-autoAdvance-book": {
          label: "Library books",
          hint: "Next page, rolling into the next chapter.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-autoAdvance-lesson": {
          label: "Lessons",
          hint: "Straight into the next lesson. The one-line strip says whether you passed; mastery is recorded only on a pass.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-autoAdvance-drill": {
          label: "Drills",
          hint: "Next drill in the list.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-autoAdvance-challenge": {
          label: "Challenges",
          hint: "Straight into the next challenge, cleared or missed. The strip says which, and by how much.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-autoAdvance-idiom": {
          label: "Idioms",
          hint: "Next idiom you have not completed.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-autoAdvance-poem": {
          label: "Poems",
          hint: "Next poem you have not completed.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-autoAdvance-parable": {
          label: "Parables",
          hint: "Next parable you have not completed.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
      },
    },
    /* One level down from Numbers and charts: the show for a new best. */
    {
      id: "best-show",
      title: null,
      sub: null,
      footnote: null,
      controls: {
        "pref-bestFireworks": {
          label: "Fireworks on a new best",
          hint: "A show behind the card when a run, a game or a mode sets a new personal best, larger for a larger one. It never runs while you type. When your device asks for less motion, one still shell stands behind the number instead. On by default.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-bestSound": {
          label: "Sound of the fireworks",
          hint: "The lift, the boom and the crackle of the fireworks on a new best, made in your browser at a low volume. Mute all sounds silences them too. On by default.",
          guide: "after-a-run-settings",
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
          label: "Show decimals",
          hint: "Every speed to two decimal places, such as 39.47 wpm, and the results card's accuracy and consistency to one. Off, speeds show as whole numbers, such as 39 wpm. On by default.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-graphsFromZero": {
          label: "Speed charts start at zero",
          hint: "The speed charts on the results card and on the stats page start their scale at 0 wpm. Off, each chart starts a little under its slowest speed, so small changes look larger. On by default.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-statsSummary": {
          label: "Compare months",
          hint: "In Stats, under Progress, how far your speed and accuracy moved from last month, and the key you miss most often. On by default.",
          guide: "after-a-run-settings",
          oldNames: ["Summary in words"],
        },
        "pref-teasing": {
          label: "Teasing remarks",
          hint: "A short joke about the run under the numbers, by how it went: fast, slow, careful, careless, a new best or a fail. It teases the run, never you. Off by default.",
          guide: "after-a-run-settings",
          oldNames: [],
        },
        "pref-replayColors": {
          label: "Replay speed colors",
          hint: "How the replay colors your speed: each letter, or each whole word. Letters by default.",
          guide: "after-a-run-settings",
          oldNames: [],
          choices: [
            { value: "letters", label: "Letters" },
            { value: "words", label: "Words" },
          ],
        },
        "pref-glarses": {
          label: "Results in the console",
          hint: "The card hides your speed, accuracy and chart, and writes them to your browser's console instead, for when you would rather not see them after each run. The run is saved as usual, and your stats show it. Off by default.",
          guide: "after-a-run-settings",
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
          guide: "daily-goal-in-stats",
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
          guide: "after-a-run-settings",
          oldNames: [],
          choicesFrom: "the amounts for the kind chosen, in pages/settings-goal.js",
        },
      },
    },
    {
      id: "result-tags",
      title: "Result tags",
      sub: "Words you can put on a run, before it from Tags in the test's Options or after it from its results card, and compare your runs by on the stats page. Choose up to 16 to offer, and write up to 16 of your own. Only you see your tags.",
      footnote: null,
      guide: "tags-pins-and-favorites",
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
          guide: "accessibility-settings",
          oldNames: [],
          choices: [
            { value: "words", label: "Each word as you reach it", short: "Each word" },
            { value: "words-errors", label: "Each word, and every mistake", short: "Words and mistakes" },
            { value: "results", label: "Nothing while you type", short: "Nothing" },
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
          guide: "accessibility-settings",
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
          guide: "accessibility-settings",
          oldNames: [],
          choices: [
            { value: "", label: "The browser's choice" },
          ],
          choicesFrom: "after this one, the voices of the browser, filled in by pages/settings-speech.js",
        },
        "pref-speechRate": {
          label: "Speaking rate",
          hint: "How fast the voice speaks, from half its usual rate to twice it.",
          guide: "accessibility-settings",
          oldNames: [],
        },
        "pref-speechVolume": {
          label: "Speaking volume",
          hint: "The voice's volume, apart from the typing sounds.",
          guide: "accessibility-settings",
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
          guide: "accessibility-settings",
          oldNames: [],
        },
        "pref-commandList": {
          label: "Command line list",
          hint: "How the command line in Search (Ctrl+K) lists settings. With Menus, the empty field lists the sections; choose one to see its settings, and a list to see its choices. Typing still finds any setting by name.",
          guide: "accessibility-settings",
          oldNames: [],
          choices: [
            { value: "flat", label: "One list: every setting and choice, found as you type", short: "One list" },
            { value: "menus", label: "Menus: the sections of Settings first, then their settings, then a setting's choices", short: "Menus" },
          ],
        },
        "pref-recentSearches": {
          label: "Recent searches",
          hint: "Search lists the last three results you opened, so you can open one again. They are kept in this browser only, never in your profile, and never sent anywhere. Turn this off and none are kept or shown, and the list is cleared. On by default.",
          guide: "accessibility-settings",
          oldNames: [],
        },
      },
    },
    {
      id: "motion",
      title: "Motion",
      sub: null,
      footnote: null,
      controls: {
        "pref-motion": {
          label: "Motion",
          hint: "Fades and slides when pages, menus and windows open, and the pictures that move. Off, everything changes at once. A device set to reduce motion gets this already.",
          guide: "accessibility-settings",
          oldNames: [],
        },
      },
    },
    {
      id: "easier-to-read",
      title: "Easier to read",
      sub: null,
      footnote: null,
      guide: "accessibility-settings",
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
      footnote: "No tracking cookie, no ads, and nothing sold or shared.",
      guide: "privacy-settings",
      controls: {
        "pref-countVisits": {
          label: "Count my visits",
          hint: "This site counts visits with Umami: the page, the kind of browser and screen, the country, which tests and settings are used, and each run's speed and accuracy, never what you type and never with a cookie. Off, this device does not load Umami at all, so none of its visits are counted. Kept on this device only.",
          hintAccounts: "This site counts visits with Umami: the page, the kind of browser and screen, the country, which tests and settings are used, and each run's speed and accuracy, never what you type and never with a cookie. Off, this device does not load Umami at all, so none of its visits are counted, and its runs are left out of the site totals. Kept on this device only.",
          hintNoUmami: "This site counts the runs typed here for its site totals: the kind of run, its speed and accuracy, never what you type and never with a cookie. Off, this device leaves its runs out of the site totals. Kept on this device only.",
          guide: "privacy-settings",
          oldNames: [],
        },
        /* Popular passages (release 74; engine/popular-passages.js). */
        "pref-countPassages": {
          label: "Count passages",
          hint: "On, this device counts a passage of a book on this site once when you highlight it or type it to the end, for the popular passages in a book's details. It sends the book and the passage's number, never a name, an account or any text. It sends nothing while Count my visits is off. On by default, and kept on this device only.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
        },
        /* Release 433 (plans/coach.md, section 5): the coach's field on
           the Coach page, in the build with accounts. */
        "pref-askCoach": {
          label: "Ask the coach",
          hint: "A field at the foot of the Coach page where you can ask about your own stats. Pressing Ask sends your question, the last few turns in that tab and a summary of your stats to the account service, which passes them to the model provider that writes the answer. The summary is shown first, and no word of your texts is in it. Off, the field is gone and nothing is sent. On by default.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
          /* And only while Ask the coach is asked for (src/_data/site.js, coach; put away on December 15, 2026). */
          coachAsk: true,
        },
      },
    },
    /* What shows you to other people (release 203; the owner's answers of
       28 November 2026): Show me in Discover and List my open duels, and
       since release 270 Show my season honors, each
       on from the start and kept by the account service, not on this
       device (social/discover.ts, social/open-duels.ts). With accounts
       only; pages/privacy-switches.js reads and saves them. */
    {
      id: "privacy-people",
      accountsOnly: true,
      title: "What shows you to other people",
      sub: null,
      footnote: "Each is on until you turn it off, and the account service keeps your choice.",
      guide: "privacy-settings",
      controls: {
        "privacy-discover": {
          label: "Show me in Discover",
          hint: "On, other signed-in people can find you in Discover, with your codename, picture and rank, and the reason you are suggested. Off, nobody is suggested yours there. You still see who is suggested to you.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
        },
        "privacy-open-listed": {
          label: "List my open duels",
          hint: "On, an open duel you made is listed on the open duels page for anyone to take, with your codename, picture and speed. Off, none of yours is listed, and each link still works.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
        },
        /* Release 403 (plans/duels-and-live-races.md, D2): kept by the
           account service (GET and PUT /duels/rematches). */
        "privacy-rematch-any": {
          label: "Rematches from people I dueled",
          hint: "On, someone who took your open duel, or whose open duel you took, can ask you for a rematch, friends or not. Off, only friends can ask.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
        },
        /* Release 417 (plans/duels-and-live-races.md, D6): kept by the
           account service (GET and PUT /duels/recording). */
        "privacy-duel-record": {
          label: "Keep my duel record",
          hint: "On, the site keeps your count against each person you duel, and the speeds of your last ten duels with them, for the two of you to see. Off, that is deleted at once and no more is kept.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
        },
        /* Release 418 (plans/duels-and-live-races.md, D7): kept by the
           account service (GET and PUT /duels/daily/sharing). */
        "privacy-daily-duel": {
          label: "Let others duel my daily run",
          hint: "On, one other person a day may type the daily text against your run of it, as Today's duel, and sees your codename, picture and speed, and your run's cursor as it moved. Off, yours is never chosen. A duel already made keeps its opponent.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
        },
        /* Release 477 (plans/duels-and-live-races.md, D10): kept by the
           account service (GET and PUT /duels/standing/switch). */
        "privacy-standing-duel": {
          label: "Standing duels",
          hint: "On, when you set a personal best on a words test of 10, 25, 50 or 100 words, the site makes a duel from that run, one for each length, and anyone with its link or on your public page can take it. A faster best replaces it. Off, none is made, and the ones you have are deleted with the runs taken against them.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
        },
        /* Release 482 (plans/duels-and-live-races.md, L5): kept by the
           account service (GET and PUT /live/watch). */
        "privacy-live-watch": {
          label: "Let others watch my races",
          hint: "On, anyone with the link to a live race you make can watch it, and you can turn that off for one race in its lobby with Open to watch. Off, every live race you make starts closed to watching.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
        },
        /* Release 483 (plans/duels-and-live-races.md, L5): kept by the
           account service (GET and PUT /live/replay-switch). */
        "privacy-live-replay": {
          label: "Let others replay my races",
          hint: "On, a live race you were in can be watched again at any time by anyone who could have watched it, with your cursor moving as you typed, mistakes included, and the two of you in a duel can watch it played back. Off, other people see only your result in a race's replay, where you always see your own, and a duel has no replay for either of you.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
        },
        /* Release 484 (plans/duels-and-live-races.md, A7): kept by the
           account service (GET and PUT /live/names-switch). */
        "privacy-live-names": {
          label: "Show my codename on others' result cards",
          hint: "On, your codename shows in the replay of a race you were in, and in the video someone makes of it. Off, your row in someone else's replay or video reads A racer, with no picture. You always see your own name.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
        },
        /* Release RR7 (plans/race-results.md, section 7): kept by the
           account service (GET and PUT /live/visitors-switch). */
        "privacy-visitors": {
          label: "Let visitors race my recordings",
          hint: "On, a run you posted to a leaderboard can be a recording in a race started by someone who is not signed in, with your codename and picture unless Show my codename on others' result cards is off. A visitor cannot be told from any other, so a block cannot hold against one. Off, your runs are kept out of visitors' races.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
        },
        /* Online now (release 539; plans/races-more.md, changes 2 and 4),
           kept by the account service (GET and PUT /live/online-switch and
           /live/challenge-switch). */
        "privacy-online": {
          label: "Show me as online",
          hint: "On, while you use the site signed in, you are listed under Online now on the Race page and on Duels, with your codename, picture, rank and recent speed, so others can ask you to race. Off, you are never listed.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
        },
        /* Open races (release 549; plans/races-more.md, change 5), kept by
           the account service (GET and PUT /live/open-switch). */
        "privacy-live-open": {
          label: "Make my races open",
          hint: "On, a live group race you make is listed under Open races on the Race page until it starts, with your codename, picture and recent speed, so anyone signed in can join. Open race, in each lobby, changes it for that race. Off, every race you make starts unlisted.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
        },
        "privacy-daily-race": {
          label: "Remind me of the daily race",
          hint: "On, if you have raced live in the last two weeks, a notice in your inbox says when the daily race starts, about an hour before. Off, no reminder comes.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
        },
        "privacy-challenge-any": {
          label: "Let anyone challenge me",
          hint: "On, anyone signed in can ask you to race. Off, only your friends can.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
        },
        /* Release 270 (plans/coins.md, C2): the same switch as on Your
           public page (pages/honors-switch.js), kept by the account
           service (GET /honors/me, PUT /honors/public). */
        "privacy-honors": {
          label: "Show my season honors",
          hint: "On, your public page shows each time you were in the top three of a ranked board when a season closed. Off, nobody else sees them; you still do, on You.",
          guide: "privacy-settings",
          oldNames: [],
          accountsOnly: true,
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
  /* A group on a sub-page takes the sub-page's title and has none of its
     own; Quick settings may still name it, by its shortLabel. */
  const title = row && ((short && row.shortLabel) || row.title);
  if (!title) throw new Error(`settings-copy: no title for "${id}"`);
  return title;
}

/* A sentence with its numbers in: {fonts} becomes vars.fonts. */
export function fill(text, vars) {
  return String(text).replace(/\{(\w+)\}/g, (all, name) => {
    if (!vars || vars[name] === undefined || vars[name] === null) throw new Error(`settings-copy: nothing given for {${name}}`);
    return String(vars[name]);
  });
}
