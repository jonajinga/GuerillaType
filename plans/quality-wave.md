# The quality wave

The owner's decision of December 5, 2026: for about three weeks after batch 11, the site makes what exists excellent before it adds more. It comes ahead of Wave B (plans/next-2026-12-07.md). The site is already broad; what it lacks is a front door a newcomer understands, a typing page that is instant on every device, and proof that it works for real people.

## The owner's answers (December 5, 2026)

All five recommendations accepted:

1. The quality wave comes ahead of Wave B.
2. No new large features start during the wave. Two dated items go ahead alongside it (Your year in typing, around December 20, and the 2027 text of the year, by January 1), and the weekly quotes release continues.
3. The speed budget: ready to type within 1 second on a slowed phone profile, layout shift under 0.02, each keystroke handled within one frame at the 95th percentile, and no keystroke dropped.
4. The scorecard lives on the owner's desk and is never public.
5. The owner runs the five-person test. Its script is ready by the end of Phase 2, so the people test the new menus.

**The five-person test is standing** (owner, December 5, 2026: "I don't see why we wouldn't want that persistent so we can always ensure quality"). It runs after every wave and at least once a month, whichever comes first, with five people new to the site each round. The tasks are a fixed core of five (start a test, find today's mission, join a duel, find a book, change the keyboard layout) and two more each round on what was just built. Each round is written up in notes/people-tests/ (the date, the tasks, each hesitation, and its fix); a hesitation stays open until its fix ships, and the next round checks it again. Between rounds the twenty-task test guards the same ground on every release.

## Rules for the wave

- Every release ships alone, in both builds, with its checks passing and its deploy confirmed.
- Every visible change is drawn in the design standard's parts before it is built, and checked by `npm run apple` after.
- Calm ceilings only go down during the wave. A release that would need a raise is redesigned instead.
- Releases are numbered at ship time, in the order they ship.

## Phase 0. Clear the queue

Built and waiting, each its own push:

1. The results card's best line.
2. A name for every page (task/285-titles), with titles for the encyclopedia's 26 letter pages.
3. Credits and myths (task/credits-myths-modal): myths kept whole, credits as essentials and links, the info sheets' spacing, the Myths link-preview card.
4. The Quotes page's 1931 wording (task/quotes-1931-rebased).
5. A new device joins the account's Default profile (task/default-join).
6. Exact speeds everywhere (task/exact-everywhere).
7. The accessibility statement (task/a11y-statement).
8. What each mistake cost (task/mistake-cost).

## Phase 1. Foundations: fast, sound and steady

9. **Faults on main.** The typing page's startup script and two stylesheets (an empty selector) fail to minify; the sharing, stats sharing, replay sharing, proverbs and riddles checks expect whole-number speeds. All fixed, and a check fails the build when any file fails to minify.
10. **The keyboard at once and in view.** The on-screen keyboard draws on the first frame of a first visit with its space held; on computers and tablets it fits the window's height (phones as today); the You menu's header draws first from saved data, with the avatar art fetched early. Checks for a cold load on a slowed phone and for every key inside the window at common laptop sizes.
11. **The speed budget, enforced** by a check on the typing page: the four numbers above, with the typing speed check folded in.
12. **Steady checks.** The public-profile race (publishing at startup against taking in the server's copy, sync/publish.js) fixed; every check that failed once and passed on retry in the last month examined, and its cause fixed or written down.
13. **Small polish, one release.** Chip rows on one line, scrolling inside themselves on narrow screens; the flag nearer the avatar's left edge; the results card header; the two Samuel Butlers told apart by birth year.

13a. **The 911 dispatcher, fair on small things** (owner, December 5, 2026: "so people don't fail on little things"). A street type or direction counts in its full word or its abbreviation (Parkway or Pkwy); the house number must be exact; a one-letter slip in the street name still sends help, for half the address points. The caller's first name, which is only spoken, counts within a one-letter slip (Jaime for Jamie); the spelled last name must be exact. The urgent detail counts in What happened as well as under hazards. The result tiles go two by two on a phone and never break a word.
13b. **One mode bar everywhere, and reading for myths and recipes** (owner, December 5, 2026: "deviations like this shouldn't be present across the site"). A survey of every mode and text kind lists where the typing page's top area departs from the common pattern (Myths shows a Pin and a Mode button front and center); each departure is removed, and a check fails on any new one. Myths and recipes gain the same reading option the other texts have.
13c. **Pictures for the myths** (owner, December 5, 2026: "myths should have artwork if we can find some that go well with them"). Public-domain illustrations and paintings made and published before 1930, each showing that myth's own scene, credited on the license page. They show at the top of a myth's reading view and small in its row on the Myths list, never on the typing page during a run. Candidates go to the owner on a private board first; a myth with no good match goes without.
   The owner's answer (December 5, 2026): "I take all of your recommendations except for suppressing the near nude ones, i don't care about that at all, use them as they best apply on the website." Each story takes the candidate that best shows its scene, whatever its note of caution; prints and line drawings sit on a light mat in the dark theme; one picture serves every part of a story; a credits page lists each work, its artist, year and source, and the license page names it. Built after the mode bar release gives myths their reading view.

13d. **Papercuts, one release after the mode bar** (owner, December 5, 2026: "small/easy fixes that enhance usability"): a source line under every text (recipes, proverbs, riddles and dialogue lack one on a phone); a title line above a recipe as above the other texts; one rule for every library list (the title, Read and Type, and Random on every page; idioms' and parables' Read opens the reader); rows that line up the same with or without a picture; time estimates without decimals ("about 20 minutes at your recent speed"); and every scored line on a results card saying why in a few words.
13e. **The papercut sweep, standing** (owner, December 5, 2026). Every page at 390 and 1440 px, light and dark, checked for: words broken mid-word; one name for one action; a unit after every number; empty states that say what will appear and how to begin; errors that say what to do next; focus returned to the opener when a sheet closes; long names wrapping, never clipped; Back returning to where you came from; nothing shifting as the page loads; 44 px targets, inline links included; and every list that grows with the library under its size budget. The first sweep reports confirmed findings only, with a screenshot and the file at fault; the lead sorts them into small releases and shows the owner the list before building. What a machine can judge becomes a gate; the rest joins the monthly review beside the five-person test.

13f. **The first sweep's fixes** (owner, December 5, 2026: "I accept your recommendations, build them"), each a small release: (1) nothing cut off or split: search hints that fit on a phone, the mode summary wraps, cards and word-list cells break only between words, and a gate for it; (2) one name for one action: **Start typing** begins a fresh test, **Type** on a text's row, **Type** with what it types where there is a choice ("Type chapter 1"), **Continue** only once begun, **Read** opens the reader, **Reset** for resets and **Delete** only for what is gone for good; (3) a unit after every number: the bar's "seconds" and "words" shown on a computer, "wpm raw", "7 modifiers", and the game card's accuracy in words; (4) Back returns where you came from, and books, stories and speeches gain a Back link; (5) the reader holds the chapter's space so it never jumps; (6) 44 px targets for the A to Z letters, encyclopedia row titles, source links, the typing page's Back, "Type a test" and "Say it again"; (7) the "Keep your runs" card aligned, an empty Started list that says how to begin, the Inbox saying what Dispatches are, and no hyphenation in the guide (the reader keeps it for book text). (8) Page weight is measured as sent over the network, large lists are split into pages, and the plan is written first for the owner to see.

## Phase 2. Find your way: the menu redesign

The owner's decisions of December 5, 2026, in four releases and a test:

14. **Six doors:** Type, Learn, Play, Read, Together and You, each a panel of five quiet rows, plain names first, and "All of …" last, opening a full page with search and filters. The header stays as it is. From 111 links to 36; nothing is lost.
15. **You, with Today on top:** waiting duels, the daily mission, camp news and unread post as quiet rows; then Stats, Progress, Missions, one Inbox and Settings. The home page stays the test alone (release 145): when something waits, one quiet line under the text opens You, and it never shows during a run.
16. **Search that goes anywhere:** "/" or Ctrl K on a computer, a floating button on phones and tablets, hidden during a run; it finds places, actions and texts, and a screen reader hears a proper combobox.
17. **Together in one place:** camps, teams, classes and families behind one segmented switch, each saying what it is for before you join.
18. **The twenty-task test:** a check walks twenty newcomer tasks and fails if any takes more than two choices from the home page, or if search does not put it first. It then runs on every later release.

## Phase 3. The results card, deeper

The results card's design board is checked against the design standard first. The ten items the owner approved on December 3, 2026, in that order, each shown or hidden in the card's settings and starting shown:

19. Fastest stretch, corrections, distance to the personal best, race this run as a ghost.
20. Keys mixed up, speed by word length, the accuracy line on the chart, this run's keyboard map.
21. This run against the last ten, and one plain tip from the run's data.

## Phase 4. Proof

22. **Structured data for search,** as decided: the logo, Article, Quotation, Course, and a check that reads every page's structured data in both builds; then the search console's reports read and what they flag fixed.
23. **The scorecard,** on the owner's desk: first run started within 10 seconds of arrival; ready to type within 1 second on a phone; zero dropped keystrokes; 30-day improvement for people who practice regularly; the share of visitors back within 7 days; open findings from the accessibility statement. Measured from cookieless totals and the site's own run counts, with nothing personal collected.
24. **Five people, the first round** of the standing test: seven tasks from a one-page script and a template for notes/people-tests/; the owner runs it, and each hesitation becomes a fix.
25. **A hand test with assistive technology:** a screen reader user and a keyboard-only user try the same five tasks; findings go into the accessibility statement and are fixed.

## After the wave

The rest of Wave A's small items close the wave or follow it: the five 1911 articles restored with their note, Dialogue's typed marks and "Dialogue only", dispatcher calls in Stats, and the records refreshed. Wave B follows. The Quarters and Depot wave is planned in a session of its own meanwhile, and so is the achievements wave, with ranks and honors as its second half (plans/achievements.md, "The achievements wave"; plans/ranks-and-honors.md).

## When it is done

All 25 items are live; the speed budget and the twenty-task test pass on every release; the scorecard shows its first week; the five-person test has run and its fixes are made or planned.
