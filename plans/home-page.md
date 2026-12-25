# The home page

The owner, December 24, 2026: "design a world class/best in class homepage that we will eventually, not now, use to be the main page instead of the quiet typing test page right now. We offer far too much to just present that page anymore. We need a home page that catches users upon first use and which showcases our 1st in class typing website. The sky is the limit!"

This is a plan and a set of boards. Nothing on the site was changed to write it, no page was built in `src/`, and nothing is linked. It is written in two passes. This is the first: the reading, the measures, and three directions that can be typed at. The second pass builds the chosen direction whole, on a private page, with a plan of small releases.

The boards are a private page; the coordinating session holds its address. The code that draws them is in `notes/boards/home-page/` and is no part of the built site.

## 1. The front page today

`/` is the typing test and nothing else (`src/index.njk`; `plans/app.md`, decisions 13 and 14). It is the same test as `/practice/`: one partial, one script.

What is good, and must not be lost:

- **You can type at once.** The words are drawn by a script in the page before any module loads, and a key pressed before the engine arrives is kept and typed. In the measures below, a key pressed a tenth of a second after the first paint was accepted every time, on the phone and the computer.
- **Nothing moves.** The layout shift is 0.
- **It is quiet.** At 390 px the page may hold 8 words of interface and 10 controls (`scripts/lib/calm/ceilings/home.json`).

What it does not do:

- **It shows one thing of all the site holds.** A person who has never been here sees a line of words. Nothing says there are lessons from the first key, 1,988 books, 13 games, picture stories, subjects, races, camps, and keyboards.
- **It serves one kind of visitor.** A child, a parent, a beginner, a reader, a teacher, and a person who came to play each have to find the menu and read it.
- **The one way further is a button that reads "New here?"** It opens a short list. It is the only sign of anything more, and it asks to be read before it gives anything.
- **The page has no foot.** On `/` the footer is not drawn and the page does not scroll, so the camp at the foot of every other page is missing from the first one.
- **It is heavy for what it shows.** See the next section.

## 2. The measures, and the budget

Taken December 24, 2026, on the build with accounts, from a local server, five runs each, the median given. The phone is 390 by 844 px with the processor slowed four times and a slow connection (1.6 Mbps down, 150 ms). The live host compresses what it sends; the figures marked "compressed" were taken through a server that does the same.

| Measure, on `/` | Phone | Computer |
|---|---|---|
| First paint, compressed | 1,100 ms | 52 ms |
| Largest paint (a word of the text), compressed | 1,264 ms | 92 ms |
| Layout shift, first 8 seconds | 0 | 0.00003 |
| A key pressed 100 ms after the first paint is typed | 5 of 5 | 5 of 5 |
| A key to the second frame after it, median and worst | 25.5 and 47.8 ms | 24.6 and 33 ms |
| Sent before the page has loaded, compressed | 475 KB in 92 requests | 638 KB in 134 |
| Sent by 8 seconds after, compressed | 1,178 KB in 330 requests | 1,119 KB in 330 |
| The page's own HTML, raw and compressed | 340 KB and 82 KB | the same |
| Stylesheets, raw and compressed | 533 KB and 94 KB | the same |

The key's figure includes the wait for a frame, which is about 17 ms by itself.

Scripts are the weight: 632 of the 926 KB a phone has received by 8 seconds, most of it the test's whole engine and every mode it can run, fetched after the first paint so that a first test starts fast.

**The budget for the new page.** Each line is the present page's figure or better, on the same phone.

1. The first paint and the largest paint are no later than today's: 1,100 and 1,264 ms. The largest paint is the text to type, in the HTML.
2. The layout shift stays under 0.01.
3. A key pressed 100 ms after the first paint is typed, every time, with every script but the page's own first one held back.
4. A key reaches the second frame in 26 ms at the median and 50 at the worst, while anything on the page is moving.
5. The page sends no more before it has loaded than today's 475 KB, and a first-time visitor's page sends less than today's 1,178 KB by 8 seconds, because it does not need the whole engine until a test of the site's own is begun.
6. Pictures below the first screen are not fetched until they are near, and none is the largest paint.
7. The welcome asks for no more scripts than a page without the test does today. Another session counted them on a phone's first visit: 326 on `/`, of which 206 are the test's own, and 123 on `/about/`. On a slow phone the number of files costs more than their size.
8. Nothing flashes more than twice in a second, and no sound is made before a person acts.

Each direction's sketch is measured against lines 1 to 4 in section 6.

## 3. What the best first pages do

A researcher looked at sixteen first pages of four kinds: tools whose front page is the tool, museums and archives, games, and places to learn. **This container could open only one of them.** The network here blocked the rest; no site refused. What follows for the other fifteen rests on articles about them, and on no page seen. It is a list of leads, and the second pass should look at the pages themselves from a machine that can reach them. The names are in a message to the coordinating session, since the repository names no business.

Ideas worth taking:

1. **The first key is the start button.** No start control, and nothing to read first. The page has this today.
2. **One press from a door to the real thing.** A door lands in a lesson, a page of a book, or a game that is already running, never on a page that describes one.
3. **Ask for nothing until there is a result.** No account, no choice of level, and no question before the first run is done.
4. **One thing for today.** A daily item gives a reason to come back. The site has it already, in Today.
5. **Show the shape of a collection, not its list.** A shelf drawn to scale, or a directory with true numbers, says more than twenty cards.
6. **Let a detail of a real thing be the door:** a book's cover, one key, one frame of a story.
7. **Resume by name.** For a person coming back, name the thing and the place they stopped, with one press, and never jump there unasked.
8. **One to four clear ways to start,** with the rest of the breadth below them.

Faults worth avoiding, the first two seen on the one page that opened:

1. A library whose front page shows no book.
2. A run of sections, each a heading, a paragraph, and a picture. It explains where it could let you try.
3. A carousel that moves by itself. People take it for an advertisement, and children do not see that it can be pressed.
4. A page that takes hold of scrolling, or a screen to pass before the page.
5. Motion whose only work is to be noticed.
6. Everything live at once.

What the written guidance says:

- **Motion.** Motion that starts by itself, lasts more than five seconds, and sits beside other content needs a way to pause, stop, or hide it (WCAG 2.2.2). Nothing flashes more than three times in a second (2.3.1). Sound that starts by itself needs its own control (1.4.2).
- **Speed.** A largest paint within 2.5 seconds for three visits in four. It may be a block of text, so the text to type belongs in the HTML and is never hidden until a script runs.
- **Search.** A search engine takes a page's title from its `<title>`, its main heading, and the words of links to it. A site's name comes from `WebSite` data on the home page alone. The links under a result are chosen by the search engine from clear headings and short link text. The researcher found no account of a site that replaced a front page like ours with a fuller one.

## 4. What the page must do

1. Catch a person who has never been here, within seconds, by doing: a real thing to type before any scrolling, which answers the first key at once.
2. Show the breadth without a list of cards, a wall of features, or a brochure. Every showcase is the real thing, live, or drawn to the standard of the site's best art.
3. Let a child or a parent, a beginner, a person chasing speed, a reader, a teacher, and a person who came to play each find their way at once.
4. Give a returning person what they came for, which is to type.
5. Work with accounts on and off, with scripts late or off, with motion off, by keyboard and screen reader, and on a small, slow phone.

What holds whatever the design: the first key is answered at once; nothing flashes; no sound before a person acts; free, with no claim, count, award, or quotation that is not true or not computed from data; no other site named or alluded to; no person or business named; every sentence true in both builds; the site's own icons and art; nothing copied.

## 5. The returning person

A person who comes back came to type. A page that shows itself off to them each day is a fault.

Four ways were weighed:

| Way | For | Against |
|---|---|---|
| **The test as it is, for everyone who has typed here** | Nothing changes for the people who use the site most. No setting to find | A returning person never sees what is new unless the test tells them |
| **Today as the front page** | A reason to come back each day | A person who wants a quick test is one press further from it. Today's largest paint is later than the test's |
| **A page that turns into their own** (their next lesson, their book, their streak) | Personal | It is a second page to build and keep true, it must wait for stored figures before it can draw, and that wait is a layout shift or a late paint |
| **A choice of front page in Settings** | The person decides | People seldom change a setting, so the default decides for nearly everyone |

**Recommended: the first and the fourth together.**

- **`/` shows the welcome to a browser that has never finished a run here, and the quiet test to one that has.** A script in the head reads what the browser already keeps (`tt:profiles`) and marks the page before the first paint, as the theme is set today. The quiet test is the same partial as now. Nobody's bookmark changes, and an installed app still starts at `/` and finds the test, because it is the same browser.
- **One line is added to the quiet test for a returning person, and only where it is true:** their next lesson or the book they left, by name, as one quiet link beside the test bar ("Resume by name", above). It jumps nowhere by itself.
- **One setting, Front page, with three choices: Test, Today, Welcome.** It starts on Test for a person with a run and on Welcome for one without. The mark in the header opens the chosen page.
- **`/practice/` stays the quiet test for everyone, always,** and the welcome has an address of its own (question 3), so either can be reached and linked whatever the browser holds.
- **Signed in on a new device:** the browser has no runs yet, so the welcome would show once. The account's first answer marks the browser, and the next visit is the test. A flash from one page to the other is never drawn: the page that was painted stays until the person leaves it.
- **A child's place** opens on `/child/` already, and `/` in a child's place shows the welcome without what `src/_data/childAway.js` leaves out. The second pass draws it.
- **With scripts off,** `/` is the welcome: the text shows as text, and the doors are links.

What this costs: `/` carries the markup of both pages. Today the page's HTML is 340 KB raw, and the welcome adds a few KB of markup to it. The second pass measures it, and section 8 sets out what to do if it is too much.

## 6. Three directions

Each is a first screen that can be typed at, on the boards, at 390 and 1,440 px in both themes, with the rest of its page drawn beneath. The words are counted as `npm run words` counts them: each different string once, leaving out what is typed and literature.

### A. The test, and six ways on

The page stays a test. Under the text stand six small pictures, one for each kind of person: Learn the keys, Get faster, Read a book, Play a game, Race a friend, For a child. They fade while a test is going. The result marks one of them as next: the lessons for a low accuracy, a race for a fast run, the stats between. Below the first screen the site's holdings follow as bands of real pictures: a keyboard that lights under your keys, a shelf of real covers of which any can be loaded into the text at the top, stills of the games, the picture stories and subjects, the places for groups, and the keyboards.

- **Catches by:** the text, as today. The pictures say there is more.
- **Rules bent:** none. The home page's calm ceiling rises once (question 6).
- **Risk:** it is the least new. Six small pictures under a test may read as a menu.

### B. The place

The front page is a painted place, drawn by the scenery of Fireworks, with the text under it. Each word typed lights a window or a lantern, the hour moves on toward night as the line is typed, and when the line is done one rocket goes up. Six doors stand under the text. Below, a path runs down the page from stop to stop.

- **Catches by:** the art, and by the place answering the keys.
- **Rules bent:** a scene in full light on a page that is neither a game nor the footer; motion that goes on by itself outside a game and the footer, which needs a pause button; and a second camp-like scene on a page whose foot is the camp.
- **Risk:** it may read as a game before it reads as a place to type. It is the heaviest: the scenery's scripts are fetched after the first paint and must never touch a key.

### C. A minute round the site

The front page is one stage and one line. The visitor's own typing carries them through six rooms in about a minute: a test, a lesson, a page of a book, a game, a race, and a picture story. Each short line they finish changes the stage, and the next line is under their fingers at once. Nothing moves on unless they type, and "Stay in this room" keeps the present one. At the end the six rooms stand as doors. Below is a directory: every place by name with its true count, as a museum's board gives its floors.

- **Catches by:** doing. A person has typed six of the site's things before they scroll.
- **Rules bent:** none in kind. The stage is a game's stage in two rooms and a picture story's in one, on a page that is neither, and the calm ceiling rises.
- **Risk:** a person who wants a 30-second test meets a short line. It is the most to build, since six rooms must each be true to the real thing.

### The figures

Measured on the sketches, which are small pages of their own and not the site. They show what each idea costs, not what the built page will weigh.

| | A. The test, and six ways on | B. The place | C. A minute round the site |
|---|---|---|---|
| Words on the first screen | 22 | 12 seen, 26 with the names a screen reader is given | 21 |
| Words on the whole page | 119 | 95 | 86 |
| A key to the next frame | 1 to 8 ms | under 14 ms | 7 to 16 ms |
| The text painted before anything else | yes | yes, then the scene 0.3 to 0.4 s later on the slowed phone | yes |
| Scripts beyond the typing surface | 7 KB | 135 KB, 52 KB compressed | 64 KB |
| Pictures | 442 KB in 29 files, all but six below the first screen | 377 KB, all below the first screen | 63 KB in 3 files |
| On the slowed phone while it moves | nothing moves | the scene holds 30 frames a second; the rocket falls to 20 for 3 seconds, and the worst key waits 70 to 100 ms | not measured in this pass |
| Budget, lines 1 to 4 | kept | line 4 is missed while the rocket flies | kept in what was measured |
| Rules bent | none | three | none in kind |
| To build, as a guess in releases | 4 | 8, and the owner's word on three rules | 8 |

The round in C is 218 characters: 87 seconds at 30 wpm, 52 at 50, and 33 at 80.

Every sketch was typed to its end by a script at 1,440 px and at 390 px with touch, in both themes, with no key lost, no sideways scroll at 360 px, and nothing moving with motion off. None was tried on a real phone, with a screen reader, or by a person's hands.

### What a person who took no part made of each

Three readers who had seen nothing of the work were each shown one sketch's first screen, at both widths, and asked what the site was after five seconds. Then they were shown the rest. They are small models reading pictures, not people at a keyboard, and one reader each is a hint and no more.

| | A | B | C |
|---|---|---|---|
| "What is this site?" | "A typing practice site." | "A free typing tutor with a winter-village scene." | "A place to practice typing, with lessons, books, games and races." |
| What they would do first | Type the text | Press Lessons. "Nothing says the text is an input." | Type the text, though the rail and "Stay in this room" also asked to be pressed |
| What they saw on offer | All six doors, by name | The six doors, by name | Lessons, books, stories, games, races, and a speed |
| What made them stop | "Nothing tells me why this is better." The name means nothing to a stranger | "I don't yet know what the site is for." The typing line read as a caption | "Room" was not understood. The rail's pictures look alike on a phone, where five have no word |
| Would they stay | For a minute, to type | For a moment, for the scene | For a few minutes |
| After the rest | Surprised by how much the page held | Surprised by the night, the rocket, and the counts | Took it for a guided course. Liked the pictures and the directory's counts |

Each reader, asked as a parent, a beginner, a fast typist, a reader, a teacher, and a person with a friend, found a way in A for all but the teacher. In B and C the teacher and the friend were both unsure. No sketch shows a teacher the way in the first screen; the second pass must.

## 7. The recommendation

**Build A's first screen, and put C's rooms and directory inside it. Keep B for the foot of the page.**

Why A's first screen:

- **It was understood soonest.** Its reader knew in five seconds that it was a place to type, typed first, and could name six things the site held. B's reader went to a door before the text and did not know what the site was for. C's reader met three things to press.
- **It keeps the whole test.** The page's one strength today is untouched: the same text, the same first key, the same result.
- **It bends no rule and is the lightest.** It adds six small pictures to the first screen and nothing that moves.

What A lacks, and where the others mend it:

- **A's doors are links, and its lower page is a run of sections,** each a heading, a line, and a picture. That is the second fault in section 3. C answers both.
- **From C, a door opens its room in place.** Press "Read a book" and a real first line with its cover is under your fingers on the same screen; press "Play a game" and the words send rockets over the roofs. The six doors become six things to do, and the real page is one more press away. Nothing moves on by itself, so C's word "room", its rail, and "Stay in this room" are not needed: a door is pressed, or it is not.
- **From C, the directory in place of A's bands:** every place by name with its true count. Its reader called it the clearest part. It shows the size of the site in the fewest words of the three (86 on the page against 119), and it is the plain links a search engine wants. One shelf of real covers stays above it, since a library should show a book.
- **From B, the art, at the foot and not at the top.** B is the handsomest of the three, and the night it reaches is worth the typing. At the top it costs the most, misses the budget while its rocket flies, bends three rules, and was the one sketch whose reader did not type first. The home page has no foot today, though every other page ends in the camp. Give `/` its camp, and let the game's door open B's village as its room. The owner sees the best art on the first page, and the first screen stays a place to type.

What it costs: about six releases behind an address of its own (the first screen and doors; the six rooms, two at a time; the shelf and directory; the camp at the foot; the setting and the head's script), then the one change that replaces the front page. It needs one decision on a rule: a game's stage and a picture story's picture drawn on a page that is neither, when their door is pressed (question 5).

If the owner would rather have B at the top, it can be built. It needs the rocket made lighter, a pause button, and the three rules in section 6 set aside for this page.

## 8. What it does for search

`/` is the address most worth having. Today its `<title>` is "GuerillaType | The maximalist typing site, free for everyone", its heading is "Typing test", read only by a screen reader, and the page links to the rest of the site through the menu alone.

Whichever direction is chosen:

- **The address does not change,** so nothing is redirected and nothing is lost.
- **One `<h1>`** that names the site and what it holds, and an `<h2>` for each place below, in words a person would search for.
- **The welcome is what a crawler sees,** since a crawler keeps no runs. That is the fuller page, with a plain link to each main place in the HTML, where today there are none outside the menu.
- **The text to type is in the HTML,** and is the largest paint.
- **The structured data stays** (`partials/head/jsonld.njk`): the site's name, the application, and the page. The second pass checks whether the lessons and the library merit their own, on their own pages.
- **The link-preview card** is drawn again for the new page.
- **After it goes live,** compare the search figures for `/` over four weeks with the four before, and keep the old page a single change away.

## 9. How it would be built, in outline

The second pass sets this out in full. In outline:

1. The welcome is built at an address of its own, linked from nowhere and left out of the site map, behind the same gates as any page.
2. It ships in small releases there: the first screen; then each part below it; then the setting and the head's script, which still choose the test for everyone.
3. The owner replaces the front page with one change, and can put the old one back with one change.

Gates the new page meets: `calm` (new ceilings for the page, set once), `words`, `one-button`, `practice-shift`, `cls`, `early-paint`, `first-second`, `css-split`, `typing-perf`, `upgrade`, `handover`, `voice`, `public-clean`, `no-cut`, `motion`, and a gate of its own that holds the budget in section 2.

## 10. Questions for the owner

Each has a recommended answer.

1. **Which direction?** A, B, C, or A with C's rooms and directory and B's art at the foot. *Recommended: the last*, for the reasons in section 7.
2. **What does a returning person see at `/`?** The welcome each time; the quiet test once a browser has finished a run; Today; or their own page. *Recommended: the quiet test once a browser has finished a run*, with one resume line and a Front page setting of Test, Today, and Welcome (section 5).
3. **What is the welcome's own address while it is built, and after?** `/welcome/`, `/start/`, or `/home/`. *Recommended: `/welcome/`.* It says what the page is, and it stays as the address that always shows the welcome.
4. **May the first run on the welcome use a small typing surface of its own, with the site's engine fetched behind it?** It is how the page can send less than today's. The run must still count: it is handed to the engine and kept as any run is. *Recommended: yes, if the second pass shows the result is the same to the figure; if it is not, the welcome uses the engine as the test does.*
5. **May a door's room draw a game's stage, or a picture story's picture, on the welcome?** They are in full color, and the rules keep that to games, picture stories, and the footer. Nothing is drawn until a door is pressed, and no sound is made there. *Recommended: yes.*
6. **May the home page's calm ceiling rise once?** It is 8 words and 10 controls at 390 px. A's first screen is 22 words. *Recommended: yes, to what the chosen first screen measures, for the welcome alone; the quiet test keeps its 8.*
7. **Does `/` get the camp at its foot?** Today the footer is not drawn there. *Recommended: yes on the welcome, and no on the quiet test*, which stays one screen.
8. **Which six doors?** Learn the keys, Get faster, Read a book, Play a game, Race a friend, For a child. A teacher has no door, and no reader found a teacher's way. *Recommended: these six, and Classes named first under "Play" in the directory with accounts on. The second pass tries "For a class" in place of "Get faster" before one more reader.*
9. **A line of words on the first screen that says what the site is?** A's reader said nothing told them why to stay, and the owner decided on October 17, 2026 that the home page has no line for a newcomer. *Recommended: still none.* The doors say it in pictures, and the page's title and heading say it to a search engine. The second pass shows one board with a line of at most six words, so the owner can judge it seen.
10. **May the second pass open the first pages in section 3 from a machine that can reach them?** This container could not. *Recommended: yes; allow the hosts for that session, or have a person look.*

## 10a. The owner's word on the rules (December 25, 2026)

The owner, to this session: "You can bend any rule needed to get the best home page possible".

What this settles:

- **Questions 5, 6, and 7 are answered yes.** A door's room may draw a game's stage or a story's picture, the welcome's calm ceiling may rise, and the welcome may have the camp at its foot.
- **B's three rules are set aside for the welcome:** a scene in full light on a page that is neither a game nor the footer, motion that goes on by itself there, and a second scene above the camp. So B at the top is no longer held back by a rule. It is held to the budget in section 2 and to what its cold reader found.
- **Any other design rule may bend for this page** where the page is better for it: one filled button, five colors over a stage, the mascot acting, few words. Each bend is named in the plan with its reason, and is for the welcome alone.

What I take it not to touch, since these guard people and not the design: the first key is answered at once; nothing flashes more than twice in a second, and motion that runs by itself can be paused and is still with motion off; no sound before a person acts; every sentence and count is true in both builds; free, with nothing of money beyond the one gift link; no other site, person, or business named; nothing copied; a child's place keeps its limits. If the owner means these as well, the owner should say which.

Still the owner's to choose: the direction (question 1), the returning person (2), the address (3), the small typing surface (4), the doors (8), a newcomer line (9), and the research (10). The coordinating session recommends B's first screen with A's pictured doors, C's rooms and counts, and the quiet test for a returning person.

## 10b. The owner's choice of direction (December 25, 2026)

The coordinating session asked the owner: "Should it be built on B's village with the best of the other two, as I recommend, on A, or on C?" The owner: "As you recommend".

So question 1 is settled, and it replaces the recommendation in section 7, which kept A's first screen:

- **B's painted village is the first screen.**
- **A's six pictured doors** stand under the text, in place of B's plain icons.
- **C's rooms open in place** when a door is pressed, and C's directory with its true counts is below.
- **A returning person sees the quiet test** at the same address, with a Front page choice in Settings. This settles question 2 as recommended.

What the village must prove in the second pass, each by measure:

1. The key budget holds on the slowed phone while the rocket is in the air.
2. The words to type stand out above the picture, so that a newcomer types before pressing a door. B's cold reader pressed a door first.
3. The text is painted first, and the scene arrives behind it with nothing shifting.
4. The pause button sits clear of the people in the scene.

It is still a plan and a page to try. The front page changes only when the owner says so.

## 10c. The owner's word on the open questions (December 25, 2026)

The owner, to this session: "Go with the recommended answers on the open questions". So every question in section 10 is answered:

- **3. The address:** `/welcome/`, while it is built and after.
- **4. The first run:** a small typing surface of its own, with the engine fetched behind it, if the second pass shows the result is the same to the figure and the run is kept. If not, the welcome uses the engine as the test does.
- **8. The doors:** the six shown, with Classes named first under "Play" in the directory with accounts on. The second pass tries "For a class" in place of "Get faster" before one more reader.
- **9. A line for a newcomer:** none. The second pass shows one board with a line of at most six words, for the owner to judge seen.
- **10. The research:** the second pass looks at the first pages from a machine that can reach them. This container still cannot, so its hosts need allowing for that session, or a person looks.

## 11. The second pass

After December 26, 2026, 3:00 UTC:

- the chosen direction whole, playable from top to bottom, on the private page;
- the returning person's page, a child's place, accounts off, motion off, scripts off;
- the measured weight against the budget, on the slowed phone;
- the first pages in section 3 looked at from a machine that can open them;
- three more people who took no part, and one with a screen reader;
- the releases, each with its gates.
