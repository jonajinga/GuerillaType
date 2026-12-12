# Copy plan

Every word on GuerillaType should read as if you wrote it yourself, to one reader, with care: plain, warm, exact, and short. Much of the site already does. The practice posts and the support page are close to the voice you want. But the copy as a whole speaks with several voices, calls one thing by four names, explains its machinery where it should explain its use, and in a few places says things that are no longer true. This plan sets down the voice, fixes a glossary, and revises every word in an order that puts the most-read words and the false ones first.

## Where things stand

The survey of 15 October 2026 found about 50,000 words of copy:

- 12,500 in the main pages;
- 11,400 in 23 blog posts;
- 8,000 in templates;
- 9,000 in about 1,500 strings inside scripts (48 toasts, 17 confirmation dialogs, about 80 screen-reader labels);
- 7,000 in data files (lesson and stage names, drills, challenges, word lists, achievements, menu entries);
- 82 page descriptions for search engines and link previews;
- the account service's sign-in email and its 69 error messages.

Seventeen files say different things depending on whether accounts are switched on, so their copy must be revised twice and checked in both builds.

**The voice is already good in places.**

> "Type slowly. Type without errors. Speed will come." (`posts/accuracy-before-speed.md`)
>
> "The plateau is not a sign that you have peaked. It is a sign that the way you are practicing has stopped pushing you." (`posts/plateaus.md`)
>
> "No receipts for tax. This is a gift to a person, not a charity." (`support.njk`)
>
> "It works once and expires in 15 minutes. If you did not ask for it, you can ignore this message and nothing will happen." (the sign-in email)

**And weak in others.**

- **Hype:** "World-class stats" on the home page.
- **Machinery:**
  - "I use a per-character + per-bigram rolling model, EMA-blended with Laplace smoothing for low-sample keys" (FAQ);
  - "Light + dark + system preference, with a no-flash inline script in `<head>`" (features).
- **Settings jargon:** "Behavioral toggles that change how the engine reacts to errors and spacing", "Off = instant jumps for lower latency".
- **Cute:** "That page wandered off" (404); "Numbers only. Surprisingly painful." (challenges).
- **Errors that leave the reader stuck:** "Could not load — check console", "EPUB container missing OPF path", "Invalid file".

**One thing, many names.**

- A finished attempt is a run, a session, a test, a round or an attempt. One toolbar alone says "Restart this session", "Restart the test" and "End this session".
- "Profile" means three different things.
- Speed is "wpm", "WPM" and "speed".
- The stats page is "Stats", "Insights", "Stats dashboard" and "Your typing".
- The cursor is "caret" 55 times and "cursor" 83.
- The speaker is "I" 58 times, but also "we", "the maintainers" and "the site's owner".
- Spelling is mixed: "favourite" 53 times and "favorite" 42; "behaviour" 29 and "behavior" 15.

**Things that are not true.**

- **Menus and labels:**
  - "Lesson 5: top row" opens a lesson about t and n.
  - The "Daily challenge" link leads to a page with no daily challenge.
  - The achievement total is given as 249; the true number is 207.
  - The Bigram Drill claims to adapt to your weak pairs; it picks at random.
  - The games page says each game is built on your practice data; six are not.
- **Help text:**
  - The guide still gives a 200 KB limit for your own texts; the real limit is about 12 million characters.
  - The offline post claims every page is stored on the first visit.
  - Two FAQ answers send readers to a GitHub repository that is now private.
- **Privacy and link previews:**
  - Several pages promise "no tracking" while Umami counts visits.
  - Every link preview says "localStorage only · No accounts".

**Rules already in force.**

- Typed texts keep the dashes and quotation marks their authors used; the plain key types them (see Typography, below).
- No prices on the site.
- Contributions are invited: the guide's About this site and the contact page say that anyone may help improve the site, and link to the repository and its CONTRIBUTING.md (the owner's decision of 8 November 2026).
- Every feature is there for everyone, with nothing held back.
- Menus show labels only.
- About 120 exact sentences are pinned by gates (`check-share-copy`, `check-support-copy`, `check-content-style`, `check-menu-subtext`) and must change with them.

About 324 lines of page copy and 140 lines of script strings still contain an em dash.

## The voice

You are writing to one person who has come to get better at typing. You know the site well, and you want them to do well. You tell them what they need, in the fewest plain words that are exact, and then you stop.

The rules below come from Strunk and White's *The Elements of Style*: the rules of usage and composition, and E. B. White's "An Approach to Style". After each come the rules this site adds.

1. **Omit needless words.** "In order to" is "to". "Is able to" is "can". Every sentence should earn its place; a label should be as short as it can be and still be clear.
2. **Use the active voice.** "Your list will be cleared" becomes "This clears your list." Say who does what.
3. **Put statements in positive form.** "Not unlike" is "like". Say what is, rather than what is not, wherever the meaning allows.
4. **Use definite, specific, concrete language.** Numbers beat adjectives: "up to 12 million characters", not "large texts". Say what happens on the screen, not what the code does.
5. **Keep related words together**, and **put the important words at the end** of the sentence, where they land.
6. **Express parallel ideas in parallel form.** Every button in a row, every item in a list, every achievement description: the same shape.
7. **Do not overstate.** No "world-class", "blazing", "seamless", "supercharge", "magic", "ultimate". If something is good, show the reader why.
8. **Do not explain too much.** One explanation of each idea, in the one place a reader will look for it.
9. **Avoid qualifiers.** "Rather", "very", "quite", "pretty", "just": cut them.
10. **Do not affect a breezy manner.** Warmth comes from care and clarity, not jokes. A joke that will age goes.
11. **Prefer the standard to the offbeat**, and plain words to technical ones. Where a technical word is the only exact one, explain it once, in plain words.

The site's own rules:

12. **Speak as yourself.** "I" for you, "you" for the reader, everywhere a person is speaking: pages, posts, help, the sign-in email, the support page. Never "we", "the maintainers" or "the site's owner". In the interface (buttons, labels, toasts, errors) write plain statements without a speaker: "Saved." "This file could not be read."
13. **Sentence case for everything.** Titles, headings, buttons, menu items. No Title Case, and capitals only for names and abbreviations. A name keeps its own capitals: a game ("Catch the Word", "Word Shooter"), a theme ("Rose Pine Moon"), a book.
14. **No em dashes or en dashes in the site's own words.** Use a comma, a colon, parentheses, or two sentences. Literature is different: books, stories, poems, quotes, parables and idioms keep their real dashes (see Typography).
15. **No exclamation marks**, with rare exceptions a reader would expect, such as a first personal best.
16. **Contractions where speech would use them** ("it's", "don't", "you'll"), and not the awkward ones ("it'd", "should've").
17. **Numbers as numerals** for anything counted or measured ("5 lessons", "60 seconds", "97%"). In running prose, one to nine may be spelled out. Numbers of four digits or more take commas ("3,600"; years do not). A range is "5 to 15", never "5-15". No sentence starts with a numeral; reword it or spell the number out.
18. **Describe what the reader sees and does, not the machinery.** No file names, storage keys, code, service workers, "client-side" or "edge". Behind-the-scenes explanation stays off the site, as you decided on 8 October.
19. **Every sentence must be true**, in both builds, today. Where a number will change, compute it from the data or leave it out.
20. **Errors say what happened and what to do next**, in that order, without blaming the reader. "This file could not be read. It may be damaged; try saving it again, or paste the text instead."
21. **Buttons say what they do**, starting with a verb: "Save theme", "Delete profile", not "OK" or "Yes".
22. **Confirmations name the thing and the consequence**: "Delete the profile 'Evenings'? Its runs and settings will be gone from this browser."
23. **Empty states say what will appear here, and how**: "No runs yet. Your finished tests will be listed here."

A test for any sentence: read it aloud, as if to the person across the table. If you would not say it that way, rewrite it.

### The owner's exception: teasing remarks

On 9 November 2026 the owner decided that the results card may carry a teasing remark, for those who turn on Settings > After a run > Teasing remarks (off by default). Those lines, and only those (src/assets/js/engine/teasing.js), may joke and may break rules 1 to 23 above, the "I" voice and the plain manner among them. They keep the rest: American spelling, no dashes, no exclamation marks, no swearing, nothing crude or cruel, and they tease the run (its speed, its accuracy, how it went), never the person: nothing about anyone's body, identity, intelligence or any group. Every line is written for this site. `npm run voice` leaves that one file out on purpose; `npm run settings-parity` holds its lines to what can be checked.

## Typography

The voice above is Strunk and White's. How the words are set comes from the [Standard Ebooks Manual of Style](https://standardebooks.org/manual) (version 1.9.1), and where both are silent, from the Chicago Manual of Style, as the manual itself does. My thanks to Standard Ebooks for the manual, which its makers dedicate to the public domain; the review that led here is `notes/style-review.md`.

Two kinds of text are on the site, and they are set differently:

- **The site's own words**: pages, help, labels, buttons, messages. The voice rules above, and the rules in "The site's own words" below.
- **Literature**: books, short stories, poems, quotes, parables, idioms, and the lesson texts taken from them. The manual governs how it is shown. Typing has its own rule: one key for one character, always the plain key.

### Literature: what is shown, and what is typed

- **Shown as the author wrote it, set as the manual sets it.** Real em dashes (—) and en dashes (–), closed up, never "--". Curly quotation marks and apostrophes (“ ” ‘ ’). Accented letters as written (café, Zoë). Verse keeps its lines and their capitals, in poems, lessons and quotes alike. Spelling is the author's, British or archaic; nothing is Americanized or modernized by hand (the Standard Ebooks editions modernize on their own).
- **Typed with the plain key.** A hyphen (-) types an em dash or an en dash; ' types ’ and ‘; " types “ and ”; a plain letter types its accented form in library texts (books, stories, poems, quotes, parables, idioms), and the accented key is right too. One key for one character, so speed and accuracy count the same as before.
- **Two hyphens for a dash.** Many people type "--" for a dash, and the site's old texts asked for it. The second hyphen right after a dash is set aside: it is neither right nor wrong, and does not count as a keystroke. A third is an ordinary wrong key.
- **The ellipsis is typed "..."**, three periods, and stored that way, because one glyph cannot stand for three keys. Pages that are only read (a book's page, a poem's, a quote's) set it as "…".
- **The printer's habits go**: a chapter's first word set in capitals ("MARLEY was dead") is put into ordinary case; spaced ellipses (". . .") become "...".
- **Titles of works** follow the manual (8.2.11): italics for things that stand alone (books, plays, periodicals, long poems such as the *Iliad*, films); quotation marks for things that are part of something larger (short stories, short poems, essays, speeches, chapters, songs). This holds in bylines, captions and prose, and not in page headings, menus or lists of names, where the title is the label.
- **The source line** of a poem, quote or parable names the collection or periodical, and the translator where there is one. Rights belong on /license/, never in a source line.

### The site's own words

- **Quotation marks and apostrophes are curly**, made at build time so nobody types them by hand. Inside `<kbd>`, code, and anything the reader is told to type, they stay straight.
- **Interface names are not quoted.** A button or setting is named in bold ("press **Restart**") and a key in key style (<kbd>Tab</kbd>), so no period has to choose a side of a quotation mark. Where a quotation is unavoidable, periods and commas go inside it (American style, manual 8.7.2).
- **The serial comma, always**: "settings, runs, stats, and progress".
- **"and", never "+" or "&"**, in prose, labels, headings and names of lessons. "+" is kept for key combinations (<kbd>Ctrl</kbd> + <kbd>C</kbd>) and formulas.
- **Dates** in the American form: "November 7, 2026". Notes and the changelog, which visitors never see, may differ.
- **Numbers**: rule 17.
- **Headings** take no period at the end.
- **The ellipsis** is "…" in the site's own words ("Loading your data…").
- **Abbreviations**: "for example" rather than "e.g." in prose; "vs." with its period; "©" rather than "(c)".
- **Lists**: one list, one form. Full sentences take periods; fragments take none.

## The glossary

One word for one thing, everywhere. Each entry is a recommendation for you to confirm.

| Use | For | Never |
|---|---|---|
| **test** | a timed or word-count test | session, round, attempt |
| **run** | any finished attempt, in history and stats ("your last 50 runs") | session, attempt |
| **lesson, drill, challenge** | those three things, as on the menu | exercise, task |
| **round** | one go at a game | test, run |
| **profile** | one set of progress and settings in this browser; there may be several | account |
| **account** | your sign-in, which keeps the profiles you choose the same on every device | profile |
| **public page** | the page at /u/ that shows a profile's numbers | public profile |
| **speed**, and the person's unit after a number, wpm by default (cpm, wps, cps or wph when chosen in Settings) | typing speed ("Speed: 54 wpm", "272 cpm") | WPM, words-per-minute score |
| **accuracy** | the share of keys typed correctly | precision, acc |
| **personal best** | your best result for a test | PR, high score, lifetime best, mode best |
| **cursor** | the marker showing where you are in the text | caret |
| **practice page** | the page you type on | typing surface, practice surface, typing area |
| **your texts** | texts you import or paste | custom text, imported texts, own texts |
| **part** | one paragraph of a text of yours, typed as one run ("Part 12/481") | segment |
| **library** | the books | corpus |
| **collection** | a list you make of quotes, poems, idioms and parables (Your collections; release 44), or one of the site's own groups of texts in Library, such as the plays | (no other meaning) |
| **stats** | the stats page, everywhere | insights, dashboard |
| **keyboard layout** | QWERTY, Dvorak and the rest | layout (alone, on first mention) |
| **delete** | gone for good (a profile, a text, an account, a removed text deleted for good from Removed texts) | wipe, remove |
| **clear** | empty a list and keep it (missed words, a filter) | reset, wipe |
| **reset** | put back to how it started (settings, a book) | clear |
| **remove** | take out of a list without destroying it (from favorites; a text on Your texts, which Removed texts keeps for 30 days) | delete |
| **folder** | a place on Your texts that holds texts, one level deep; a text is in one folder or none. Deleting a folder deletes only the folder: its texts stay on the list, in no folder | tag, category, label, group |
| **copy** | a second text made from one on Your texts (More, Duplicate), titled "Copy of" and the title, with no place and no numbers | duplicate (in prose; Duplicate is the button's label), clone |
| **edit** | change the words of a saved text in the add page's box; its place goes with the words | modify, revise |
| **passage** | one minute of a text's own words, from the first paragraph not yet typed, as a timed test (Ways to type); it moves no place | excerpt, sample, snippet |
| **hard words** | the words missed most in one text, as a short drill (Ways to type); a word leaves the list after three clean typings | weak words, problem words, trouble words |
| **how much at a time** | the setting that makes one run of a text a page, a chapter or a part; nothing else changes | pace, chunk size, run length (in prose; `pace` is the field's name in code) |
| **only words that match** | the word test's filter: a pattern, such as `ing` or `^un`, that words must match to be used | regular expression, regex, word filter (the word filter is the site's own, for lists) |
| **put back** | return a removed text to Your texts, from Removed texts or with Undo on the message after Remove | restore, recover |
| **kept the same on every device** | what an account does with a profile | (in prose; "sync" only as a short label in Settings) |

## Before and after

Real sentences from the site, rewritten to the rules above. They show the voice; the final words are yours.

| Where | Now | Rewritten |
|---|---|---|
| Home page | "World-class stats" / "All on-device. Export to JSON anytime." | "Your progress, kept on this device" / "Every run you type is saved in this browser, and you can download a copy whenever you like." |
| FAQ | "I use a per-character + per-bigram rolling model, EMA-blended with Laplace smoothing for low-sample keys." | "The site notices which letters, and which pairs of letters, slow you down or trip you up, and gives you more of them. Recent typing counts for more than old, so your practice keeps up as you improve." |
| FAQ | "I block paste events and reject `inputType === "insertFromPaste"` — both belt and suspenders." | "You cannot paste into a test. A pasted test would not be typing." |
| Settings | "Behavioral toggles that change how the engine reacts to errors and spacing. All persist per profile." | "How a test treats your mistakes and spaces. Each profile keeps its own choices." |
| Settings | "Off = instant jumps for lower latency." | "Turn this off and the cursor jumps from letter to letter instead of gliding." |
| Settings | "Update WPS / accuracy every" | "Update speed and accuracy every" |
| Settings dialog | "Reset adaptive model? Clears the per-key, bigram, trigram, finger, and character data." Then: "Model reset." | "Forget which keys give you trouble? Practice will stop favoring your weak keys until you have typed for a while. Your runs and personal bests stay." Button: "Forget them". Then: "Done. Practice will learn your weak keys again as you type." |
| Stats | "Your missed-words history will be cleared. The next session you flub a word, it'll start tracking from scratch." | "Clear your missed words? The list starts again with the next word you miss." |
| Practice page | "Could not load — check console." | "This part of the page did not load. Reload the page to try again." |
| Your texts | "EPUB container missing OPF path." | "This EPUB file could not be read; it may be damaged. Save it again from the app that made it, or paste the text instead." |
| Features | "Seventeen mini-games built on your practice data — sustained engagement when deliberate practice feels like a chore." | "When drills start to feel like chores, the games give your fingers the same work in another form." |
| 404 | "That page wandered off" | "There is no page at this address. The link may be old or mistyped. Try the search, or start again from the home page." |
| Achievements | "Type a epic-length quote." | "Type a quote of 500 characters or more." |
| Contact | "no account or backend on my side" | "Your message comes straight to me, and sending it does not need an account." |
| Privacy | "under keys prefixed `tt:`. Open dev tools → Application → Local Storage to see it." | "It is all kept in this browser's own storage, which only this site can read. If you are curious, your browser's developer tools will show it to you, under names that begin with tt:." |

## The work

Each phase changes the gates that pin its sentences in the same commit, and is checked in both builds.

### Phase 0. The style sheet and the glossary

1. **Settle the decisions below**, and put the voice rules and the glossary into the style guide (see the [design plan](design-system.md)), where every later piece of writing will be checked against them.
2. **Add a gate, `check-voice`**, that reads every page, template, data file and script string, and fails on:
   - an em or en dash in copy;
   - "we" or "our" spoken by the site;
   - a word from the hype list;
   - a word from the "never" column of the glossary;
   - Title Case in a heading or button;
   - a spelling from the dialect not chosen;
   - an exclamation mark outside the allowed places.

   It starts as a report, and becomes a gate area by area as each phase below is finished.

### Phase 1. Make it true

Small, factual, and visible. Fix every untrue statement listed above, and the others in the survey:

- the wrong menu lessons and challenge descriptions;
- the 249 total;
- the 200 KB limit and the offline claims;
- "eight forms" (there are nine);
- the private GitHub links;
- the link-preview text;
- the tracking wording (see the decisions);
- the shared-link description on `/r/` that says the text "never reached a server", a claim the share gate forbids and its pattern misses;
- the plural "maintainers" in the terms.

**Done on 15 October** (branch `task/copy-phase1`), with these notes:

- The menu now names lessons 5 and 10 by what they teach. The "midway" and "final" links are left for the [lessons plan](lessons.md), which rebuilds the menu's lesson links in teaching order.
- The tracking wording uses the recommendation under the decisions below, in the guide; elsewhere "no tracking" is simply removed. It awaits your confirmation.
- Checking the offline post found that offline use did not work five minutes after a visit, because scripts were never kept. The service worker now keeps them, and `check-offline` proves it with the server shut down.
- The stats page showed 249 achievement tiles, 42 of them a second name for an achievement already shown. It now shows each once. Merging the second names belongs to the [achievements plan](achievements.md).

### Phase 2. The words people read most

1. **The site description, the default link preview, the web manifest, and all 82 page descriptions.**
2. **The home page and the menu labels.**
3. **The practice page**: the toolbar, its tooltips, the mode bar, and the results card.
4. **Every toast, confirmation and error message** (about 150), each rewritten to the error and confirmation rules.
5. **The 404 and offline pages.**
6. **Empty states**, including the two that today show nothing at all (the menu search with no results, and an empty inbox).

**Done on 16 October** (branch `task/copy-phase2`). `check-voice` (`npm run voice`) now fails on the areas above and reports the rest of the site: about 210 matches in 77 pages and templates, for phase 3 to clear. The lone dash used for an empty cell in the stats tables is left for the stats work. The achievements' names and descriptions, which still say "session", belong to phase 4.

### Phase 3. The reference pages

1. **Decide which page owns each explanation.**
   - The FAQ answers questions briefly and links onward.
   - The guide teaches how to use the site.
   - The features page either becomes a short tour or is folded into the home and about pages.

   Today the three repeat one another.
2. **Cut the machinery** rather than rewording it.
3. **Revise in this order**: Settings (2,000 words of labels and help), FAQ, guide, features, privacy, about, terms, license, support.

   Privacy and terms must stay exact; plain does not mean vague.

### Phase 4. The catalogs

Challenges, drills, word-list summaries, games, lesson stages and titles (with the [lessons plan](lessons.md)), and achievements (with the [achievements plan](achievements.md)). Theme names stay as their authors named them.

### Phase 5. The blog

The 23 posts, starting with those that describe features and have gone stale (modes, offline, contributing, your texts). The practice posts need the least work.

### Phase 6. The account service

The sign-in email, the sign-in page, and the 69 error messages, together with the site's own wording for them in `account-panel.js` and `lb/boards.js`. This must be finished before accounts are switched on.

## How we will know it is done

- `check-voice` passes everywhere as a gate.
- Every pinned sentence is current.
- Every statement on the site is true in both builds.
- Read aloud, each page sounds like one person talking to one reader.

## Decisions for you

Decided on 16 October, all as recommended:

1. **Spelling:** American (decided 15 October). `check-voice` flags the British forms.
2. **"I" in the interface:** "I" in pages, posts, help and email; plain statements without a speaker in buttons, toasts and errors.
3. **The glossary** above, every row: "test" and "run" rather than "session", "cursor" rather than "caret", and the rest.
4. **Dashes:** no em or en dashes in any copy.
5. **Analytics:** "I count visits with Umami, which uses no cookies, collects no personal data, and does not follow you from site to site." The same words wherever analytics are mentioned.
6. **Counts in prose:** computed from the data at build time, or left out.

Still open:

7. **The features page.** Recommendation: fold its best parts into the home and about pages, and retire it. This belongs to phase 3.
