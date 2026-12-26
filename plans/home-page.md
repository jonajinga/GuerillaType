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

## 11. The second pass (December 25, 2026)

The owner, December 25, 2026: "Start the second pass now". It began that day, ahead of the hour first set.

The page is `notes/boards/home-page/w.html`, on the private page beside the three sketches. It can be typed from top to bottom at 390 and 1,440 px in both themes. It is still a sketch: a small page of its own, with the site's own scenery and pictures copied into it, and no part of the built site.

### 11.1 What the page is

- **The first screen.** The village, the text under it, and six pictured doors. The first letter of the text is drawn as a raised key until the first key is pressed. On a phone a small hand and "Tap to type" stand under the text until the first tap. Each word lights more windows, the day turns to night, and one rocket goes up at the end. Then the speed and accuracy, one filled button, "Type another line", and a tag on the door that suits the result.
- **The doors open rooms in place.** Learn the keys: a keyboard that raises the key wanted. Get faster: a speed that climbs as you type. Read a book: a real cover and its true first sentence. Play a game: the village at night, with a rocket for each word. Race a friend: a road and a rival. For a child: a picture story whose picture answers each word. Each room has one link to the real place and "Back to the village".
- **Under the doors,** two quiet links, For parents and For teachers, with accounts on.
- **Below.** A shelf of twelve real covers, each of which opens its own book in the room; the directory of every place with its true count; the close; and the camp at the foot.
- **Its words.** The first screen has 22 words at 1,440 px and 24 on a phone, with For parents and For teachers among them, and the whole page 95, against sketch B's 95 and A's 119. The returning person's page has 11.
- **Its states,** each a control in the page's strip: the returning person's page, a child's place, accounts off, motion off, a line for a newcomer, and "For a class" in place of "Get faster". With scripts off the text shows as text, the village is a still picture, and every door is a link.

### 11.2 The four proofs

| What the village had to prove | Measured on the sketch | Kept |
|---|---|---|
| The key budget on the slowed phone with the rocket in the air: 26 ms at the median, 50 at the worst | 12 ms at the median and 31 at the worst, over 40 keys at 80 wpm | yes |
| The words to type stand out, so that a newcomer types first | Both fresh readers said they would type or tap the text, and both named the first letter as a key to press. One still asked what it meant | yes, by two readers |
| The text painted first, with nothing shifting | The text is painted before the village's scripts are asked for. Layout shift 0.0004 at 1,440 px and 0 at 390 | yes |
| The pause button clear of the people | It sits in the sky at the upper right. With the crowd taken out, no pixel under it changes | yes |

How the key budget is kept: the village is painted in a worker, off the thread that answers keys, and the rocket is one small drawing of 36 sparks at most. In a browser with no worker the page falls back to 20 frames a second and measured 24 ms at the median and 50 to 55 at the worst, one run in three over 50. The built page must hold the budget there too, or show the still village in such a browser.

What the first screen weighs in the sketch: about 28 KB of scripts and styles compressed, and about 150 KB of pictures (137 on a phone), before it is whole. The painting then adds 39 KB compressed. Covers, rooms, and the camp wait until they are near or asked for. Against today's 475 KB before load and 1,178 KB by 8 seconds, there is room; the built page will carry the site's header and styles besides, and release W1 measures it.

### 11.3 What fresh readers made of it

Two more readers who had seen nothing, one asked to read as a parent of a child of seven and one as a fast typist on a phone. They are small models reading pictures.

- **Both said at once what it was:** "A free typing practice site, with a snowy village that lights up as you type", and "A typing tutor with a snowy village scene." Sketch B's reader had not known what the site was for.
- **Both would type first.** Neither went to a door.
- **Both said the night surprised and pleased them.**
- **Both said the first screen does not say what the site is for in one line.** With the first pass, that is three readers of five. The owner's choice is no line; the board with one, "Type this. Everything here is free.", is on the page to be judged seen (question 9).
- **The parent could not tell what "For a child" does, or whether a child could meet a stranger.** The page now has For parents under the doors, which opens the guide's page on a child's place.
- **The fast typist looked for a proper timed test and did not find one.** The "Get faster" room now links to the typing test.
- **Both found the doors small and their labels faint on a computer,** and the book's page hard to read half grey. Both are mended.
- **No reader found a teacher's way on the first screen** until For teachers was added. No reader has seen it since.

### 11.4 Keyboard and screen reader

Checked by script in one browser, with no screen reader run and no blind person asked.

- **By keyboard alone the first task can be done:** type, and it types.
- **For a blind person it could be done, but not dependably,** as first built: the words were given, but a wrong key and the result were silent, and finishing a line dropped the focus. These are mended on the sketch: the result and a wrong key are spoken, the focus is never lost, the text shows its focus, and a room says its name.
- **With motion off nothing moves,** at rest, in the middle of a line, and in every room.
- **Contrast passes** for the text, typed and untyped, the doors' labels, and the counts, in both themes. The doors while faded did not; they now return when the focus is on them.

The built page uses the site's own engine for what it tells a screen reader, which the sketch does not have, and release W6 is where that is proved.

### 11.5 The first pages, looked at

The owner allowed eight hosts. Each site's `robots.txt` was read first and each first page opened once at a phone's size and once at a computer's. Two opened whole, two opened without their pictures, one opened blank because its scripts come from a host this container may not reach, two answered with a check for automated visitors and were left, and one answered its `robots.txt` with the same check and was not opened. The names are with the coordinating session.

What they changed in the page:

1. **A drawn hint at the text that leaves at the first key.** The raised first letter.
2. **Nothing above the scene.** The yearly campaign's banner, on the welcome, goes below the typing text and never covers it (question 11).
3. **Every space held before it fills.** One page shifted by 0.35 as it loaded.
4. **Whole without pictures or scripts.** One page was blank without its scripts.
5. **A quiet way in for parents and teachers,** as links under the first screen's main thing.

None of the pages that opened has a picture that wakes as you type, or rooms that open in place. Those are this page's own, and nobody else's page tests them.

### 11.6 How it is built: small whole releases

Each release is whole and can stand. All are at `/welcome/`, which is linked from nowhere, left out of the site map, and marked not to be indexed, until the owner replaces the front page. Each takes the next free number; W1 to W8 are working names.

| Release | What it adds | Gates |
|---|---|---|
| **W1. The first screen, still** | `/welcome/` with the header, the still village, the text with its key, the result, and the doors as links. Whole with scripts off. A stylesheet of its own | a new gate, `welcome` (the budget in section 2, the first key with scripts held, the words), `calm` with new ceilings, `words`, `voice`, `one-button`, `no-cut`, `css-split`, `first-second`, `cls`, `public-clean` |
| **W2. The village wakes** | The scenery in a worker, the lights, the hour, the rocket, the pause button, and motion off | `welcome` (keys while the rocket flies, on the slowed phone), `motion`, and the flash counter in `scripts/lib/flash.mjs` |
| **W3. Three rooms** | Learn the keys, Get faster, Read a book. The doors become buttons where scripts run | `welcome` (each room typed to its end, no key lost), `no-cut`, `targets` |
| **W4. Three more rooms** | Play a game, Race a friend or Type a story, For a child | the same, and `picture-story` for the story's art |
| **W5. The lower page** | The shelf, the directory with every count from the data, For parents and For teachers, and the camp at the foot | `welcome` (every count against its data), `footer`, `icons` |
| **W6. The run counts** | The first run is handed to the site's engine and kept as any run is; the engine is fetched behind the first screen. The door marked next | `welcome` (the same speed and accuracy as the engine for the same keys), `typing-perf`, `screen-reader`, `keyboard-paths` |
| **W7. The returning person** | The script in the head, the Front page setting (Test, Today, Welcome), and the resume line on the quiet test. `/` is still the test for everyone | `early-paint`, `practice-shift`, `upgrade`, `handover`, `anchors`, `settings-page` |
| **W8. Every person** | A child's place, accounts off, the link-preview card, and the structured data | both builds, `support` for the banner's place, and `rooms` and `child-start` for a child's place |
| **The change** | `/` shows the welcome to a browser that has no finished run, and the quiet test to one that has. One change, and one change puts it back | the whole release run, since it reaches the front page |

What's new: `/welcome/` is linked from nowhere, so W1 to W6 change nothing a visitor would notice and take a line in `CHANGELOG.md` alone. W7's setting and the change itself each take a public entry.

What the sketch does not prove, and the release that must:

- that the built page, with the site's header and styles, holds the budget (W1);
- that a browser with no worker holds the key budget, or is given the still village (W2);
- that the small typing surface gives the engine's own figures (W6). If it does not, the welcome uses the engine as the test does, and the page weighs what the test weighs;
- that a person, on a real phone, and a person using a screen reader, can do what the readers and the script did (before the change).

### 11.7 From a walk through a newcomer's first ten minutes

The coordinating session had a reviewer walk the live site as a newcomer on December 25, 2026, and sent what bears on this page. They are findings, not the owner's word.

1. **A driven browser is not shown the campaign's banner, the announcement, or the fireworks for a best.** So no measure and no reader in this plan saw the page with a band standing. The `welcome` gate measures the first screen with the banner shown as well as without, from W1.
2. **A person who types on past the end presses Space and scrolls the result away.** On the welcome, for one second after a line ends no key does anything: Space neither scrolls the page nor presses the button, and the result stays where it is. The sketch keeps the focus off the button for the same reason.
3. **A teacher's only way in today is the search.** For teachers, under the doors, stands all the more.
4. **A beginner's first result leaves the filled button on another test, where the lessons would serve them better.** On the welcome, the result of a first line with accuracy under 92% makes "Learn the keys" the filled button, and "Type another line" the quiet one. Every other result keeps "Type another line" filled. It is still one filled button. This is built in W6, where the result is the engine's own.

The welcome nowhere says to create an account. If a release adds that, its address is `/you/account/?new=1` (release 953).

### 11.8 The place through the year

The sketch's place is the snow village of Fireworks, which keeps winter whatever the date (`places/village.js`, `always`). A page that greets every newcomer with snow in July would be odd, and the camp at the foot already follows the date.

**Recommended: the place follows the season by the date, as the camp's weather does, and is never called the weather outside.** The scenery has other places that take a season: the square, the hill, the harbor, the fair, and the lanterns. One is chosen for each of spring, summer, and fall, and the snow village stays for winter. Nobody in this plan has looked at those places as a first screen, so none is promised here.

- **W1 and W2 ship the snow village alone,** since it is the one proved.
- **Each other place is its own small release after W2,** and each must pass the same four proofs, with one more: enough windows or lamps that a line of a dozen words has something to light at every word, since that is what the typing does. The engine cannot light windows one at a time; the sketch lays a lit painting over a dark one, and each place needs its own.
- **Until a season's place has passed, the snow village stands in that season too.** The change to the front page does not wait for all four.
- **The sentence to type is written for each place** and stays true of what happens there.
- The date is the visitor's own, and the seasons are those of the calendar's north. The camp does the same.

### 11.9 Still for the owner

11. **On the welcome, may the yearly campaign's banner sit below the typing text?** Everywhere else it is at the top. On this page a band above the scene would push the text down and stand between a newcomer and the first key. It would be the same for everyone and show on the same days. *Recommended: yes, on the welcome alone.*
12. **A line for a newcomer, seen.** Three readers of five said the first screen does not say what the site is for, though each could say what it was. The board is on the page. *Recommended: still none; the title, the doors, and the village's own sentence say it.*
13. **Does the place on the first screen change with the season?** The snow village is the one proved. *Recommended: yes, a place for each season by the date, each added as a release of its own once it passes the proofs, with the snow village standing in until then.*

## 12. The owner's word to build (December 25, 2026)

The coordinating session showed the owner the page and asked three things. The owner: "yes to all, build the home page and fix game typing". So:

1. **W1 to W8 are built** at `/welcome/`, which nothing links to, as in section 11.6. The front page stays as it is until the owner says otherwise. The change itself is not approved yet.
2. **Question 11: yes.** The yearly campaign's banner sits below the typing text, on the welcome alone.
3. **Question 12: the line goes in.** "Type this. Everything here is free." stands above the text. The coordinating session recommended it over this plan's "none", and said so to the owner. Three readers of five had asked for one.
4. **Question 13:** the snow village first. Each other season's place is shown to the owner before it is built.

The work is on `task/welcome`, from `task/train-17`. Each release's commit goes to the coordinating session with its measured figures, and a build of each that can be played goes on the owner's page. Where a rule must bend, this plan says which and why.

### Rules bent, as they are met

None in W1.

### W1 as built (December 25, 2026)

Commit 9cf1f366 on `task/welcome`, with `task/train-17` merged forward (cc3a808b). The gate `welcome` passes in both builds, 42 checks each. Its figures are from its own slowed phone on a server that does not compress, so they are read beside `/` in the same run, not beside section 2.

- First paint: 3,072 ms without accounts and 2,736 with; `/` 4,748 and 4,332.
- Words painted: 3,244 and 2,768 ms; `/` 5,404 and 4,544. They paint before the village every time.
- Before load: 1,101 KB; `/` 1,394 and 1,406.
- Scripts by 8 seconds: 122 and 128; `/` 287 and 288.
- A key to the second frame: 19.2 ms median and 43.0 worst without accounts (a first try gave 54.0 at the worst); 17.5 and 34.2 with.
- A key 100 ms after first paint, every script file held back: typed.
- Words on the first screen: 26 at 390 px, 23 at 1,440.
- The page adds 26 words to the interface. The whole count is 68,310 against a ceiling of 66,250: the branch it stands on is already 2,034 over, from six more places in Fireworks. The ceiling is not raised here.

Two departures: the village picture is lazy, so the words paint first; and the scripts are held beside `/about/` scrolled to its camp, since the camp loads on this short page.

### W2 as built (December 25, 2026)

Commit 415d736f on `task/welcome`. The gate `welcome` has parts L to R for it and passes 82 checks in each build.

- The village is painted in a worker over the still picture, asked for only once the words are painted and the page is idle. On the slowed phone it is ready about 3.3 seconds after load. A browser with no worker keeps the still picture.
- A key across a line's end with the rocket up, run alone: 8.9 ms at the median and 25.6 at the worst. Beside five other gates the same check passed on a second or third try, and in one run not at all, so the figure is sound and the machine's load is what it feels.
- No flashing measured; layout shift 0; no word added. The scene's nine files are 77 KB, 30.5 KB compressed. Scripts by 8 seconds: 130 without accounts and 136 with, five over `/about/` with its camp.
- A dark page begins at dusk and has a dusk still of its own (`scripts/make-welcome-stills.mjs`). Dark is read from the ground's lightness, so a theme a person built is right too.
- The page comes back a tenth of a second after a line's end, since both at once took the last key over 50 ms on the slowed phone.
- The rocket burns on over the next line if Next test is pressed early.

Not proven: a real phone, Safari, Firefox, and the worker's memory.

### W3 as built (December 25, 2026)

- Learn the keys, Get faster, and Read a book open in the scene's box, so nothing under it moves, and the village rests behind a room. The doors are buttons once `assets/js/pages/welcome-rooms.js` is in (4.3 KB, 2.1 compressed), and links until then and with scripts off. Back, Escape, or the door again closes a room, and the focus returns to the door.
- The keyboard follows the person's own layout where it has every letter. The speed is the line's own so far. The book is the library's own: its cover, title, author, and first paragraph, cut into lines at build time (`lib/opening-lines.js`), and the gate reads them against the book's data.
- No word was added to the interface. No rule was bent.
- Key to the second frame on the slowed phone, median and worst, without and with accounts: keys 19.6 and 27.0, 24.5 and 27.7 ms; speed 12.5 and 29.1, 13.4 and 31.0; book 9.5 and 27.1, 11.7 and 28.4. The keyboard room is near the 26 ms limit, so its keys ease only where there is a mouse.
- Scripts by eight seconds: 131 and 137, one more than W2. Layout shift is 0 in every room. The gate `welcome` has 147 lines, parts A to Y.
- Mended with it, from the live first screen: Enter after a line is Next test wherever the focus is; "Tap to type" stands in the middle on a tablet; the cable car's line runs out of the picture. The village's own cable is being mended the same way on another branch; when it is joined, the welcome's copy goes and the four stills are drawn again.
- Not proven: a real phone, Safari, Firefox, a real screen reader.

### W4 as built (December 25, 2026)

- Play a game, Race a friend, and For a child open as the first three rooms do. Without accounts the fifth door is Type a story, since a race needs a rival's place. The game is the village at night, with a rocket for each word. The story and the child's room are the site's own picture stories, and the gate reads their lines against the stories' data.
- The race is Typing Race's own road, cars, and drivers (`games/course/road.js`), painted in a worker as the village is, so no key waits on it. The person's car goes by each right letter and the rival's at a steady 40 wpm. With motion off the cars step at each word. The room rests three seconds after the last key, so it has no pause button.
- The race and the story are fetched when their door is first pressed: the race 21 files, 213 KB (83 compressed); a story 4 files, 99 KB (17 compressed); the game nothing more. At rest the page loads what it did at W3.
- No word was added to the interface (14,170 strings with accounts). No rule was bent. Layout shift is 0 in every room.
- The keyboard room failed its key time in the first full run and passed only on a retry, which is not a pass. Two causes were found. A key every 150 ms is nine frames to the millisecond, so a run's keys all fell at one point of the frame and one unchanged room read from 10 to 26 ms; the gate now paces its timed keys 130 to 170 ms apart, seeded, with the limits (26 and 50 ms) and the tries unchanged. And marking the key typed cost that room a frame on the slowed phone, so a touch screen marks only the key wanted; a computer marks both, as before.
- After that, five runs in five passed on the first try in each build. Key to the second frame on the slowed phone, the range of the runs' medians and the worst key, without and with accounts: first line 9.8 to 11.7 and 32.0, 9.9 to 12.7 and 33.5 ms; keys 12.1 to 13.5 and 31.9, 11.1 to 12.2 and 30.6; speed 13.7 to 17.1 and 33.2, 15.2 to 16.7 and 31.0; book 10.6 to 12.9 and 27.5, 10.7 to 13.0 and 31.0; game 11.7 to 14.6 and 31.4, 10.4 to 14.3 and 31.2; story 11.7 to 13.7 and 33.4; race 10.2 to 11.8 and 31.6; child 10.4 to 14.2 and 33.9, 10.4 to 13.6 and 33.4.
- The welcome's own copy of the cable is gone, the village draws its own, and the four stills are drawn again. In the stills the sled's halfway place is now behind a pine, so little of it shows; the place is the village's, not the welcome's.
- The gate `welcome` has 223 lines without accounts and 243 with, parts A to AE.
- To come with the race's own branch: the rival drives on when it is in first, and the person's car still crosses the line (`rivalHome`, `arrive`); the four lines the welcome added to the road are carried there.
- Not proven: a real phone, Safari, Firefox, a real screen reader. The slowed phone slows the page's thread and probably not a worker.

### W5 as built (December 25, 2026)

- Under the first screen: a shelf of twelve books and every place by name, then the camp at the foot, which the layout already drew. It is HTML, CSS, and lazy pictures; nothing new loads before the first screen is answered, and the first screen is the same to the pixel at 390 by 844 and 1440 by 900, but for the two links under the doors with accounts.
- **The shelf** (`src/_data/welcomeBooks.js`): the library's six starters and six more as well known, no author twice. A cover is a link to its book; once the rooms' script is in, a press opens that book in the Read a book room with its own title, author, and first paragraph. The lines are in the page (about 5 KB), none over 52 letters, so a press waits for nothing and the typing box keeps its height. On a phone the shelf is one row, three whole covers and the edge of a fourth, the measure the owner chose for the library's own shelves; from 768 px it is two rows of six.
- **The directory** (`src/_data/welcomePlaces.js`): five groups, each name the menus' own, each count from `everything.js` and read by the gate against the data. Yours has no counts, as on You's own page. With accounts Classes stands first under Play. In a child's place the rows and figures not for a child go, by the site's own mechanism.
- **For parents, For teachers** stand under the doors with accounts, where a child's place and classes are. They open the guide's own articles.
- Words: 66,231 before and 66,235 after with accounts, ceiling 66,250. The two links are the only new strings. No rule was bent.
- The page's calm ceilings rose, since it is a longer page by design: words 48 to 97 and 81 to 130 without accounts, 50 to 109 and 90 to 149 with; screens 2.3 to 4.3 on a phone and 2 to 3.6 on a computer; controls in the first screen 13 to 15 with accounts, for the two links.
- HTML: 37 to 41 KB compressed without accounts, 35 to 39 with. Before load the page asks for about 1,165 KB against 1,126 at W4.
- The sled stands a third of the way down its slope in a still picture, clear of the pines, on the welcome alone (`e.sled`); Fireworks draws what it drew, pixel for pixel in 48 pictures.
- The gate `welcome` has parts AF to AL for the lower page, and part W holds a kept Dvorak: the coordinating session found the keyboard room reading the layout from the wrong place, and mended it.
- **For W6:** a letter typed while the page is scrolled down types the line out of view. On a long page the text must come back into view at the first key.
- Not proven: a real phone, Safari, Firefox, a real screen reader.

### W6 as built (December 26, 2026)

- A line typed on the first screen is kept as a run. It is in History as a word test of its words, typed as practice, so it sets no personal best, and it is marked `line` in the record (`pk`). A room's line is a demonstration and is not kept. With Save results off nothing is kept or written down.
- **What a line counts toward.** History, time typed, the day, the streak, the daily goal, and Service: yes. Averages, the trend, usual speed, fastest run, a class's summary, and a game's starting pace: no. Level and rank: no, since no key timings are fed, as with a picture story. Leagues: never, since only ranked runs count there. Missions, achievements that count runs, and their coins: no, since it is a run too short to count (`isLine` in `engine/run-counts.js`). A newcomer's first real test is the whole of their first average, and the gate proves it. One achievement can still come from lines, every finger used, which is read from the keys.
- **The account service** reads neither the list of kinds nor the mark. The mark travels inside the profile's own copy, which sync stores and returns unread, so an older service keeps the run whole. The service is told the run's time, accuracy, keys, evenness, and date, with no kind.
- **The figures are the engine's.** The page's inline script judges and counts by the engine's own code, bundled into it at build time (`lib/welcome-engine.js`, about 10 KB, 3.8 compressed). Typing lines up again at each space, speed counts whole right words, and Backspace with Ctrl takes back a word. Before, a letter left out put the rest of the line wrong and the line never ended. A person's own typing rules are not applied here; the run is recorded as standard.
- **How it is kept.** The finished line is written to localStorage at its last key, and `pages/welcome-keep.js` types it again through `TypingEngine` and keeps what the engine says, through `story/save-run.js`. The line is taken out of storage before it is recorded and its id is its run's, so two tabs count it once. A line left by a page that was closed is kept at the next visit to the welcome, on its own day. The engine is preloaded when the page is idle after the first key (about 380 KB, 134 compressed) and runs only once the line is done; the run is kept about 0.6 seconds after the last key.
- **Key time** on the slowed phone, median and worst in milliseconds: the first line 14.6 and 31.2 without accounts, 13.4 and 36.1 with; a whole line and into the next, with the engine arriving, 13.8 and 33.2, and 12.6 and 33.6; the same with 1,000 runs already kept, 14.1 and 38.5, and 12.8 and 33.9. The budget is 26 and 50.
- After a first line under 92% accuracy, Learn the keys is the filled button and opens its room; Next test is filled after every other. The offer to install never follows a line of the welcome.
- A screen reader is told the start, each word as it is reached, and the end, in the test's own words, as much as Read the test aloud asks for. The rooms say what they said.
- A key typed with the words scrolled out of sight brings them back at once. With the focus on a link or a button down the page, or in the camp's line, the keys are left alone.
- The race room's car goes by the page's own count of right letters, and Get faster ends on the result's own speed.
- Shared files touched: `engine/session-recorder.js` (a run's own time and id, and whether the offer to install may follow), `story/save-run.js` (a test in all but its page), `service-report.js` (a run's own date), `a11y/test-reader.js` (the end's words, exported), `pwa.js`, and the files that average, each by the one test `isLine`.
- No word was added to the interface. No rule was bent.
- The gate `welcome` has parts BA to BF: twelve lines typed with the same keys at the same times here and in the typing test, the run kept once, the key time with the engine arriving, the beginner's button, the words said, and the scroll.
- Not proven: a real phone, Safari, Firefox, a real screen reader, or a signed-in sync of such a run, which was read from the code only.
- Seen and left: `story/save-run.js` reads a picture story's layout from the wrong place, so a story is always recorded as QWERTY. Told to the coordinating session.

### The lower page, drawn (December 25, 2026)

The coordinating session's judgment on W5 as built: the shelf is right, and the directory was four phone screens of plain text above a footer that lists many of the same places. What changed, and what above no longer holds:

- **Games** stands between the shelf and Everything: the first twelve games, which fill whole rows of four and of six, each the games page's own picture and loop (`partials/game-pic.njk`, `pages/games-loops.js`), with All games under them. On a phone it is the shelf's row, square. The page's own small script asks for the pictures and the player when the row is within 400 px of the view, and not before.
- **Everything** is only the places the page has not shown: no door's place, no Books, no Games. Each is its address's icon with its name and its count, in one grid. The five groups are gone: with so few places they left holes, and a group of one without accounts.
- **One measure of space**, 72 px, between the parts and before the camp. Without accounts the first is 104, or Library would show on the first screen at 1440 by 900.
- The gate `welcome` has the new part AM for the games.

### For W5 or W6, from the coordinating session (December 25, 2026)

New on the site since this plan: Race starts five seconds from the press, newcomers have pictures of their own, and people have whole bodies. The village's figures may be real people of the site's own kinds, and the race room may start as Race now does.

### The site's own on-screen keyboard (the owner, December 25, 2026)

The site's own on-screen keyboard is to come up first on phones in every mode; another branch builds it. The welcome's line will use it too, and must not load it before the first tap is answered. The way is agreed with that work after its first release. Until then the welcome keeps the phone's own keyboard.

### For W4, from the owner (December 25, 2026)

The owner tried the sketch's race room and said the cars just sat there: the sketch moved two markers on a line under a still painting. In the built room the two cars themselves drive, the person's by each right letter and the rival's at its steady pace, with the art and motion of the site's own Typing Race. With motion off they step at each word. The door's small picture on the first screen stays still.

