# More modes in the typing test

A plan for the owner, 24 November 2026. Built as releases 182 to 185, live on November 28, 2026. Two answers given after the plan changed it: /modes/ keeps its calm limits, so its seven groups fold closed (A2), and Compete gained an Endless boards row (A4); see notes/decisions-2026-11-24.md. The boards are kept out of the repository, in the owner's gallery; `draw.cjs` redraws them from a build.

The owner's words: "The More modes page is terrible. It needs an Apple design overhaul. I also didn't mean for each of those modes to be in a separate container; rather I wanted them to be presented as close as possible to the container that is found on the home page, keeping in mind mode-specific requirements. For example, the user for counting up or down or doing pi should simply see all of those numbers in front of them. For mental math of course they'd need the expression/equation above the typing container. I didn't think each of these needed their own specific page." And, of the Practice menu: "also we can definitely expand this menu here."

## The boards

Each is drawn from a built page of the site, with its main part replaced by a mock in the site's own tokens, at 1440 and 390 px, light and dark. `art/more-modes/draw.cjs` redraws them.

- `more-modes-board-a.png`: More modes as one grouped list.
- `more-modes-board-b.png`: the Practice menu, brought forward (the header's panel and /menu/practice/).
- `more-modes-board-c.png`: where a mode's choices live (the test bar, Options, the phone's sheet, the panel of every mode).
- `more-modes-board-d.png`: pi, e, the golden ratio and the square root of 2, shown and from memory.
- `more-modes-board-e.png`: counting and sprints.
- `more-modes-board-f.png`: mental math, Capitals, Element symbols and Spelling bee.
- `more-modes-board-g.png`: Word chain, and proverbs, riddles, Morse code and fill in the blank.
- `more-modes-board-h.png`: Stop on error and Sudden death as test rules.
- `more-modes-board-i.png` and `-j.png`: the results card, with each mode's headline.
- `more-modes-board-k.png`: the addresses, new and old.

## What moves

- **The quiz pages fold into the practice page.** /modes/capitals/, /modes/elements/, /modes/spelling-bee/ and /modes/word-chain/ (`src/modes-quiz.njk`, `pages/quiz-page.js`) stop being pages of their own. Their choices (direction, length, word level) move into the test bar; the answer box becomes the typing area.
- **The endless runs fold into the practice page.** /endless/ and /endless/?seq=<id> (`src/endless.njk`, `pages/endless-run.js`) stop being a page. The one moving line under a fixed cursor becomes the typing area's lines, scrolling as a long test does.
- **The forms leave /modes/.** Mental math's switches and Morse code's three menus move into the test bar, Options and the phone's sheet. `pages/modes-math.js` goes; the last choices are still kept in the profile's preferences, as today.
- **/modes/ becomes one grouped list** of every mode, each row opening its mode in the typing test (board A).
- **The Practice menu brings the modes forward** (board B).
- **Back to more modes goes** from the practice page: the bar's first button names the mode and opens every mode (board C).

## What stays

- The boards for endless runs (each run and its sudden death, this week and all time, and Pi Day) and Word chain's board. Their ids, tickets and checks (`sequences/seq-check.js`, the Worker's `src/lb/sequences.ts` and `src/lb/games.ts`) stay as they are; only the page that posts the run changes.
- Every personal best, under the keys it has (`seqBestKey`, `quizBestKey`, `puzzleBests`), so nobody loses one.
- The guide's sections and their ids (the anchors gate holds them); their words change where they say a mode has a page of its own.
- History and Stats name each mode as now. The Pi Day line on the home page stays, and links to the new address.
- The data, the counts the pages state (computed from the data), and the word filter's reach (it never touches the riddles, proverbs or quotes).

## What the engine needs

1. **A prompt above the area.** Today a riddle, Morse code and mental math draw a prompt in `pages/puzzle-run.js`. It becomes one part of the shell (`partials/practice/shell/`) with a few forms: a problem in large type (mental math), a question with its label and the last answer under it (Capitals, Element symbols), a Say it again button (Spelling bee), a letter with the chain so far (Word chain), a verse (riddles) and the code (Morse code). Each new prompt is read to a screen reader once, politely.
2. **An answer area.** The text is the answer and stays hidden, as a riddle's is. Answers already given stay in the area as typed words. Mental math's slot has one width, so the length of the answer gives nothing away; a riddle keeps its blank as long as the answer, as today. A quiz answer is judged when Space is pressed, against every spelling the quiz accepts (`puzzles/quizzes.js`, `accepts`), not letter by letter, so a wrong letter is not shown while you type.
3. **Endless text, loaded as you type.** A digit run loads its next 10,000 places as the cursor nears the end of what is loaded (`sequences.js`, `more`); a counting run builds its numbers as it goes. Only the lines near the cursor are in the page, so 100,000 digits never weigh on it. The digits are drawn in groups of ten; the gaps are drawn, not typed.
4. **No length.** An endless run has no time and no word count: it ends on Esc or End, after a minute with no key, at the first wrong key under Sudden death, or, for a sprint, at its finish.
5. **Stop on error and Sudden death as test rules.** The engine stops on a wrong letter already (`stopOnError: "letter"`), and the Master level already fails on the first wrong key (`engine/test-rules.js`). For an endless run the Test rules sheet offers these two, named Stop on error and Sudden death, as its boards are named; for a test with a length the five levels stay.
6. **The test bar knows the mode.** Its first button names the mode and opens the panel of every mode; after it come the mode's own choices and its length. Each choice rewrites the address in place.
7. **The results card's headline per mode** (digits, problems a minute, answers right, words in the chain, seconds), with what the mode adds under the numbers (the missed questions, the chain), and without Practice my mistakes where it means nothing (digits, quiz answers).

## The Practice menu

Today Practice has two groups and seven links. The drawing has six groups, the most the rule of release 119 allows, none over six links, 23 links in all:

| Group | Links |
|---|---|
| Type a test | Start typing, Today's quote, Your texts, Dialogue; Every mode under them (today's More modes) |
| Other ways to type | Endurance, Dictation |
| Endless runs | Pi, Count up, Primes, Roman numerals, The alphabet, The periodic table |
| Numbers | Mental math, Numbers and dates |
| Quizzes | Capitals, Element symbols, Spelling bee, Word chain |
| Words and sayings | Proverbs, Riddles, Fill in the blank, Morse code |

Each group keeps a short line in `src/_data/navigation.js`: "Endurance and dictation"; "Pi, counting, and the alphabet"; "Sums in your head, and numbers in words"; "Capitals, elements, spelling, and chains"; "Proverbs, riddles, and Morse code". Each mode link carries keywords for the site search, as the others do.

What the gates need, in the same commit:

- `scripts/check-menu-coverage.mjs`: `GROUPS.practice` becomes the six titles in that order; `ROWS` gets the new groups' rows, and Other ways to type's row becomes Endurance, Dictation and Every mode (the under link stays in that group's data, as More modes is today); `PANEL_MAX` grows by exactly the new rows, 16, in both builds, with a comment naming this release, as every change before it has. G (six groups, six links, a line each) holds as it is.
- `scripts/check-signin-button.mjs`: its lists read the Play, Compete, Learn and You panels, not Practice's, so none change. Add one row to its `sectionOf` checks: `/practice/?mode=pi` and `/practice/?mode=capitals` are Practice's.
- `scripts/check-calm.mjs`: the Practice panel and /menu/practice/ grow, so their ceilings must rise once, by the owner's word (a ceiling only goes down otherwise).
- `scripts/check-menu-subtext.mjs` and `scripts/check-search.mjs`: each new link's label is its text alone, and search finds each mode by name.

## Releases, in order

1. **Endless runs in the typing test.** The engine's endless text, no length, the two rules in Test rules, the mode button and its panel, the mode's choices in the bar and the sheet, the digits card. /endless/ forwards to the new addresses. Boards and bests unchanged.
2. **Quizzes and Word chain in the typing test.** The prompt above the area, the answer area judged on Space, the card's answers right and missed questions, the chain. /modes/<quiz>/ forwards.
3. **Mental math, Morse code and numbers in the bar, and More modes as one list.** The forms leave /modes/; proverbs, riddles, Morse code and fill in the blank lose Back to more modes; /modes/ becomes the grouped list.
4. **The Practice menu brought forward.** Its links point at addresses that exist from release 3.

Each release adds its What's new entry and its CHANGELOG line in the same commit, true in both builds (a board line only inside `{% if site.accounts.enabled -%}`).

## What each gate must check

- `check-sequences` (browser half, now on /practice/?mode=<id>): the digits drawn in groups of ten with no space typed; from memory shows nothing ahead of the cursor; a wrong key holds the run under Stop on error and ends it under Sudden death; the text scrolls a line at a time with the cursor's line second; more digits load before the cursor reaches the end; a run posts to the same board ids; every old /endless/ address lands on its new one with its run and rule.
- `check-quizzes`: the prompt above the area, the answer hidden, each accepted spelling right on Space, the last answer under the prompt, the missed questions on the card, the chain's letter and chain so far, Word chain's board; every old /modes/<quiz>/ address lands on its new one with its choice.
- `check-mental-math`: no form on /modes/; the operations and seconds in the bar, size and below zero in Options, all of them in the phone's sheet; the slot one width; the problem large; the address rewritten by each choice.
- `check-morse`, `check-riddles`, `check-proverbs`: the bar's mode button in place of Back to more modes; Morse code's choices in the bar.
- `check-mode-bar`: the mode button names the mode, its panel lists every mode, one press each; the phone's pill opens the sheet with the mode's choices.
- `check-rules-scope`: an endless run's Test rules offer Stop on error and Sudden death and nothing else; a test with a length keeps the five levels.
- `check-results-card`: each mode's headline, three numbers, Next test and Share equal, on a phone and a computer.
- `check-apple` and `check-calm`: /modes/ with its large title, 44 px rows and no form; new page entries for /practice/?mode=pi and ?mode=capitals; /endless/ and /modes/<quiz>/ leave pages.mjs; the menu ceilings above.
- `check-menu-coverage`, `check-signin-button`, `check-menu-subtext`, `check-search`: as in The Practice menu.
- `check-anchors`, `voice`, `public-clean`, `changelog`, `screen-reader`: the guide's ids kept, the new words in the site's voice, a prompt announced once.

## Decisions for the owner

1. **One page.** Every mode runs on the practice page, in the home page's typing area, at /practice/?mode=<id>. The quiz pages and the endless run pages go.
2. **More modes as one grouped list.** Seven groups: Words and sayings, Numbers, Quizzes, Endless runs (Pi first), Counting, Sprints, Games of words. Each row is a Lucide icon, the name, one line, and a count from the data or your best. On a computer the groups sit in two columns.
3. **Variants are choices, not rows.** From memory and backward are choices in the bar; the list has one row for pi, not two.
4. **A row opens the mode at once,** with your last choices. No form and no sheet on the list page; the choices have one home, beside the test.
5. **The bar for a mode.** On a computer the bar's first button names the mode and opens a panel of every mode; then the mode's choices and its length; the rest in Options. On a phone the pill opens the test's sheet, which starts with Mode and holds the same choices.
6. **Mental math's choices.** The operations and the seconds in the bar; the size of the numbers, below zero and a length in problems in Options.
7. **Digits in groups of ten.** The gaps are drawn, not typed. The live numbers are the digits typed and the time.
8. **From memory** shows only what you typed and the cursor. The phone's pill says "Pi · Memory" where "From memory" would not fit.
9. **Live numbers for each mode:** digits and time; numbers and time; "15 of 26" and time for a sprint; right and time left for mental math; right and missed for a quiz; words and time for Word chain.
10. **The prompt above the area:** the problem large; a quiz's question with the last answer under it; Say it again; the letter with the chain so far (its last four words on a phone).
11. **Answers in the area.** Given answers stay as typed words. Mental math's slot has one width, so it gives nothing away; a riddle keeps its blank as long as the answer.
12. **Rules.** An endless run's Test rules are Stop on error (the default) and Sudden death, in the same sheet as every test's rules; Options shows which is on, and Ghost of your best sits under them. Sudden death keeps its name, as its boards are named.
13. **The results card** is the same card with each mode's headline: digits; problems a minute; answers right, with the missed questions; words in the chain, with the chain; a sprint's seconds; wpm for proverbs, riddles, Morse code, fill in the blank and numbers. With accounts, one more line names your place on the board.
14. **Addresses.** The mode, then only the choices that differ from its start: `memory=1`, `back=1`, `rule=death`, `ops=`, `size=`, `ask=`, `words=`. The periodic table is `mode=periodic`, so `mode=elements` stays the Element symbols quiz.
15. **Old addresses forward.** /endless/ and /modes/<quiz>/ stay as small pages that send you to the new address with your choice (a rule in `_redirects` cannot read the part after "?"), with a plain link where scripts are off. They leave the sitemap.
16. **The Practice menu** has six groups and 23 links: Type a test, Other ways to type, Endless runs, Numbers, Quizzes, Words and sayings. More modes under Type a test is renamed Every mode.
17. **Each menu link opens its mode** straight in the typing test, as the list's rows do.
18. **The menu's calm ceilings rise once** for the Practice panel and /menu/practice/, by your word.
19. **Proverbs, riddles, Morse code and fill in the blank** keep today's layout, tidied: the bar names the mode, and Back to more modes goes.
20. **Icons** (Lucide): pi, sigma (e), ratio, square-radical, list-ordered, diamond (primes), chevrons-up, shell (Fibonacci), milestone (Roman numerals), binary, hexagon, case-lower, mic (phonetic), keyboard, type (pangram), atom, globe, scroll-text, circle-help, text-cursor-input, radio, hash, calculator, landmark, flask-conical, ear, link. Each is added to `src/assets/img/icons/` from Lucide.
21. **The order of releases:** endless runs, then quizzes and Word chain, then mental math, Morse code and the list, then the menu.
