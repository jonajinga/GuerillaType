# Classes

Written December 22, 2026. The owner's decisions of December 23, 2026, and what they hold back, are in [groups.md](groups.md) and stand over this plan. What classes share with camps and families is in [groups.md](groups.md). The owner's answers S.1 to S.7 are in [boards.md](boards.md); where this plan would change one, it says so.

## What it is for

A teacher who has never taught typing presses Next five times and has taught a lesson, sees in one minute who needs help, and ends the term with something on paper.

## Who it serves

The teacher or substitute with one lesson a week and no time to learn a tool. The pupil of seven to eighteen, who wants to know what is next. The pupil for whom typing is hard: one hand, low vision, a new language. The school, which must know what is kept before it says yes.

## As it is today

| Journey, on a local build | Today |
|---|---|
| A new teacher, to a code | About 8 presses and sign-in, 1.5 to 3 minutes |
| A pupil, from the home page into the class | 5 presses and 8 typed characters, 60 to 90 seconds |
| From joining to typing the work | 1 press, 5 seconds |
| The weak keys of thirty pupils | 60 presses, 4 to 5 minutes |

**What works.** Making a class is clear and says what the teacher will see. "Start it" is plain. Strangers are refused.

**What is missing.** Nothing teaches the class together. The page shows no address, link, or large code. Nobody can note which pupil is which, or see who is stuck or here. There is no history, file, certificate, or second teacher. On another computer a pupil starts again under a new name. The results never say that work was sent.

## Faults in what is live

**Being mended now, in other work.** A shared computer has no way to change from one pupil to another; "Not you?" is being added. Closing, leaving, and taking a pupil out will each ask first.

**To mend first, in C1:**

1. A class of 40 joining in one minute is refused at about the 60th request. In a test, 18 of 40 joined.
2. Two pupils who join in the same instant can draw one name, and one sees an error.
3. "Done by 2/5" does not say which two.
4. The class page never refreshes.
5. If a pupil leaves within four seconds of finishing, the run waits until that pupil opens Practice again.
6. "Another name" renames the class at once, with no way back.
7. Two headings touch the box above them.
8. Signing in from Classes appears not to lead back. This was read in the code and not tried.
9. Smaller: "0 lessons, None this week"; a speed that wraps on a phone; a mistyped 0 or 1 not named as the mistake; a sample code that looks filled in.

## The lesson

This is the heart of the plan. Start the lesson opens five plain steps on the projector, with one button, Next.

| Step | On the projector | The teacher |
|---|---|---|
| 1. Join | The address, the code, and a head for each pupil here | Hands out the cards |
| 2. The new key | The keyboard, with the key and its finger lit | Says "Left middle finger", and all press D |
| 3. Type together | One short line, typed by all at once | Reads it aloud |
| 4. Practice | The bridge the class builds | Walks the room |
| 5. Stop | "Hands off the keys", and what was learned | Collects the cards |

The keys come from the course (`engine/course.js`) and the class's own layout. The first lesson of a piece meets each of its keys in turn: D, then K. A teacher can skip a step or go back.

## The first five minutes

| Minute | The teacher | The pupil |
|---|---|---|
| Before | Signs in, makes the class, prints the cards | |
| 0 | Presses Start the lesson | Opens the address, types the code, presses a head and name, then three pictures |
| 3 | Next | Finds D with the left middle finger |
| 5 | Next, and then walks the room | Types a line with the class, then practices |

**The card** holds a head, a name, three pictures, a QR code, and a home word. The teacher tears off a strip and writes on it whose card it is, so no name lies beside a secret. The sheet says "Initials are enough." With no printer, Copy by hand shows the names, pictures, and home words once, while the class is made.

**The door.**

- **Pictures** work only while the teacher's door is open. Start the lesson opens it, for two hours at most. Twelve pictures, three in order and none repeated, make 1,320 answers. Wrong tries wait 10, 30, and then 60 seconds at that place alone. After five, its pictures close and the teacher sees it; Let in opens it with one press. The chance for one place is one in 264. Someone who tried all thirty would get into one about one time in nine, and the teacher would see every name marked.
- **The home word** is three short words from a list of 1,000, which is a billion answers. It works at any time, with the same waits. At one try a minute, half of them would take about 950 years. It also serves a pupil who cannot see the pictures.
- **The QR code** holds 128 random bits and works at any time.
- **Nothing locks the class.** Limits are kept by place, since a school shares one address. Only codes that match no class count by address: 60 a minute, and 300 where that address has also opened many places in the hour.

**When it goes otherwise.** A wiped computer: the card opens the same place. A late pupil takes a spare card. A lost card: Let in for today, then New card, which ends the old one and keeps the progress. Two at one computer: "Not you?".

## What brings a person back

In the week, a due date. In the term, a certificate. In the year, Copy for next year, which keeps the work and leaves the pupils behind. A week away costs nothing.

## The pages

| Board | What it is |
|---|---|
| `classes-make` | Pupils, keyboard, language, the last day of school, one box |
| `classes-cards`, `classes-copy` | The cards as printed, and the view to copy by hand |
| `classes-join`, `classes-join-name`, `classes-join-pictures` | The code; which is you, by head and name; three pictures |
| `classes-projector-join` | Step 1. It shows no name until the teacher presses Show names |
| `classes-projector-teach` | **The heart.** Step 2: the key and its finger |
| `classes-projector-c` | Step 3, for a class that knows its letters: a poem typed together |
| `classes-projector-a` | **The pick** for step 4: a bridge of the keys taught so far |
| `classes-pupil`, `classes-pupil-after` | The next piece and how far along; then "Sent to your teacher" |
| `classes-needs-a` | **The pick.** Four names, each with a reason and one button |
| `classes-needs-b` | One pupil at a time; opened by pressing a name |
| `classes-needs-c` | A lesson plan in three steps; it decides more than the facts allow |
| `classes-live-a` | **The pick.** By state: those who need something first |
| `classes-live-b` | By seat; each room must be arranged first |
| `classes-work`, `classes-one` | The plan in order, and one pupil's quiet changes |
| `classes-end`, `classes-certificate` | What to print or save |

**One screen, mirrored.** Many rooms show the teacher's screen to all. So Start the lesson opens the projector's view first. Names and states show only after Show names, which asks once, or in a second window. Hide names goes back.

**Work.** A stage of the course is too large to set: Home row alone is 21 lessons. A piece becomes a run of lessons in the course's order, named for the keys it teaches: "D and K" is lessons 5 to 8, D key drill to Home row inner. It can also be a drill on chosen keys, or any work of today. Six weeks to every letter is lessons 1 to 23. A pass follows the course: 95% accuracy, and 12 wpm in Home row. The teacher can change the accuracy for a piece. Late work done is done.

**Quiet changes** for one pupil: larger text, one hand, more time, a lower accuracy, no speed to pass, or a piece of their own. Classmates never see them. They can hint at a disability, so the lawyer is asked about them by name.

**Four to see.** The order: stuck, which is five tries at one lesson without a pass; accuracy down five points on the four weeks before, with ten runs in each; not begun three days after the work was set, which offers Let in; and a run far faster or more even than usual, which says "Look at this together" and accuses nobody. At most five show. A pupil dealt with is hidden until the next lesson. Weak keys come only from keys already taught. All thirty sort by name, work, accuracy, minutes, or last seen. Minutes stop after five seconds without a key.

**The live view.** Asks for you (a button, with no words to write), stuck, waiting (no key for four minutes), done, and typing. Pause everyone loses no run. Pupils read, for as long as it lasts, "Your teacher can see how you are getting on."

**Races** come last, and only if teachers ask: I found no firm evidence that they teach. They would set the class against its own last week, teams against each pupil's own usual, or two classes whose teachers agree, by totals.

**The end of term.** A page for each pupil, the class on one sheet, a grade book file, and certificates are made in the browser. A certificate is for finishing the plan, never for a place in an order.

**Helpers.** A co-teacher joins with a code that works once, and can do all but end or delete the class. A substitute gets a link good for one day, which can start a lesson, pause it, and let pupils in, and sees the site's names only.

**Access.** WCAG 2.2 AA, by keyboard alone. The live view is lists under headings and speaks at most once in 20 seconds. State is a word and a shape. Step 2 is read aloud: "D. Left middle finger." With reduced motion a key of the bridge appears and does not move.

## Features in order of worth

For a class of 30 and a lesson of 45 minutes. Sizes are estimates.

| Feature | Why | Rows | Requests | GB-s | KB | Release |
|---|---|---|---|---|---|---|
| Mends, address, link | A whole class can join | None | None | 0 | 1 | C1 |
| Pieces, own piece, drills | All that follows sets work | 1 a change | 1 a change | 0 | 6 | C2 |
| The lesson on the projector | It teaches | 1 more | 45 more | 0 | 3 | C3 |
| Pupil's page, child mode | One thing to do | None | None | 0 | 1 | C4 |
| Cards and return | Ends lost progress | 132 once, 30 a lesson | 60 a lesson | 0 | 14 | C5 |
| Labels | "Mia" | 0 | 0 | 0 | 0 | C6 |
| Four to see | One minute, not five | None | 1 an opening | 0 | 4 | C7 |
| Live view | The teacher sees the room | 60, in place of others | 126, and 302 to the room | 3.4 | 18 | C8 |
| Paper, history, copy | The year | 132 a copy | 3 | 0 | 5 | C9 |
| Co-teacher, substitute | A day away | 3 | 2 | 0 | 3 | C10 |
| Races | If asked for | 4 | None | 0 | 6 | C11 |

- **Without a room,** the projector asks once a minute how much the class has typed, and the bridge grows in small jumps. With the pupils' own sends, a lesson takes about 435 requests.
- **With a room,** requests to the Worker are 60 to open places, 31 to open sockets, 30 at the end, and about 5 by the teacher. A hundred lessons take 12,600, or 6,600 where browsers still hold their places; 30,200 to rooms; 340 GB-seconds; and 6,000 rows.
- **Where a network stops sockets,** the same state goes by an ordinary request when it changes, at most once a minute: about 360 a lesson, 1,350 at worst, and as many to the room.
- **The room waits by alarms** and never by a timer, which would keep it awake: 337 GB-seconds a lesson, and 38 lessons would use up the day.
- **A hundred new classes** write 13,200 rows, in the first week of school.

## Left out, and why

- **Rosters and school sign-in:** they bring real names and contracts.
- **Pupils' screens, what they type, and messages:** "Asks for you" is enough.
- **A board of the fastest:** in one field experiment, public rankings lowered performance by about a quarter.
- **A guide to speed by age:** published targets differ too widely to print.
- **Coins for minutes, and any verdict on cheating.**

## Safety

- **A real name never reaches the service.** On paper it stands only on the teacher's strip. In a browser it is a label, and on a computer marked as shared, labels are forgotten at sign-out unless the teacher says otherwise.
- **Pictures, home words, and QR secrets are kept only as hashes keyed with the service's own secret,** since a plain hash of three pictures is undone at once. Changing that secret would end every card.
- **Being seen live is new.** Pupils are told, and it happens only in a lesson the teacher started. "What your teacher sees" names it first.
- A teacher's word that the school allows it is not a parent's consent. **A lawyer reads this before C5,** the first release that keeps more about a child.
- **A page for schools** says all this, how to have a class deleted, and to ask the school first.

| In a pupil's folder | Gone when |
|---|---|
| Best speed and accuracy in each lesson, with the day; presses, misses, and speed for each key | The class is deleted |
| Speed and accuracy of the last 30 runs, with no text | Newer runs push them out |
| Minutes a day | After 14 days |
| One line a week: minutes, speed, accuracy, lessons; pieces done, with the day | The class is deleted |
| Tries at the present lesson | It is passed, or the piece changes |
| Quiet changes, layout, language | The class is deleted |
| Keys of the browsers that hold the place | After 90 days unused, or a new card |
| Wrong tries at the door | The door closes, or a day passes |

Leaving deletes the whole folder at once. Live state is never written, and is gone when the lesson ends. **A class is deleted 60 days after the last day of the school year,** which Make a class asks for, since schools south of the equator differ. The teacher's page warns 30 and 7 days before.

## Rules it would break

| The rule or answer | What breaking it gains | The best version that keeps it | Yes or no |
|---|---|---|---|
| "Handles are generated, never typed." | The teacher reads "Mia". | Initials on the strip. | **Yes,** in that browser alone |
| "every feature stays there for everyone" | No strangers, boards, or duels for a child. | The full site, with a warning. | **Yes** |
| "One campaign a year... the same for everyone" | No pupil is asked to give. | None fit for a classroom. | **Yes** |
| "sounds start on, low" | Thirty quiet computers. | A switch each pupil must find. | **Yes,** in a class |
| "the mascot may act, at first only in Keep the Fire" | The gorilla crosses the bridge. | It stands at the last key. | **Yes** |
| S.4: five things, "no run" | "Stuck after five tries". | Accuracy and "not begun" alone. | **Yes:** a count and a state |
| S.5: "One piece of work at a time" | A term's plan. | Setting each week by hand. | **Yes;** a pupil sees one |
| S.6: 12 months after the last visit | A stated date. | The same, with the date shown. | **Yes,** the sooner |

## Releases

Every release runs `classes`, `voice`, `changelog`, `calm`, `no-cut`, `screen-reader`, and `public-clean`. Every migration is additive.

| | What a visitor notices | Files | Migration | Other gates | Done when |
|---|---|---|---|---|---|
| **C1** (with G1, G2) | Nobody is refused. Address, link, who is done, a page that refreshes. | The Worker's `social/classes.ts`, `common.ts`; `classes-page.js`, `class-join-page.js`, `main.js` | None | New, `class-rush`: 40 join in ten seconds from one address; from C5, 40 return by card | All 40 are in with different names, and a run arrives when the page is closed at once |
| **C2** | Pieces named for their keys, a plan, one pupil's own piece, a drill as work | `social/classes.js`, `engine/course.js`, `work-sheet.js`, `social/classes.ts`; new `classPlans.js` | One, number to be given: plans, a pupil's own piece | `course`, `lesson-keys`, `families` | Six weeks are set in three presses, and old work still opens |
| **C3**, built December 23, 2026, with the pieces of C2 | Start the lesson: five steps | New `class-lesson.js`; `hand-guide.js`, `social/classes.ts` | None | `motion`, `layouts`. New, `class-lesson`: every piece on every layout lights the right key and finger | A stranger to typing teaches D and K from the screen alone |
| **C4** (with G4) | The pupil's page; no offers to a child | New `classes-me.njk`; `class-work-card.js`, the results card | None | `child-mode`, `results-card` | The work starts one press from the door |
| **C5** (with G5) | Cards, the same place anywhere, quiet changes | `social/classes.ts`; new `social/places.ts`, `class-cards.js`, twelve pictures | One, number to be given: keyed hashes, tries, the folder, the last day of school | `return-card`, `group-cost`. New, `print`: whole cards on both paper sizes, and every QR code reads | A lesson begun on one computer goes on from a wiped one |
| **C6** (with G6) | Labels | New `labels.js`, the class page | None | A check that no label is sent | The network log holds no label |
| **C7** | Four to see | `class-summary.js`, `social/classes.js`; new `class-needs.js`; the privacy page | None; the old summary is still accepted | New, `class-needs`: made-up classes name the right pupils, in order | A new teacher names them in a minute |
| **C8** | Names by state; Pause everyone | New `live/class-room.ts`, `class-live.js` | A Durable Object; none in the database | `live`, `group-cost`. New, `class-live`: 30 pupils, 45 minutes, a dropped line, no sockets | The cost is within twice the table |
| **C9** | Certificates, pages, a file, a copy, the date of deletion | New `class-end.js`, `class-print.js`; `sweep.ts` | None | `print`, `no-email` | A name typed on a certificate never leaves the browser |
| **C10** | A co-teacher; a link for a day | `social/classes.ts` | One, number to be given: helpers | `classes` | The link is dead the next day, and shows no label |
| **C11,** if teachers ask | Races | `class-room.ts`, `handicap.js` | One, number to be given: two classes' agreement | `class-live` | The slowest third win as often as the fastest |

The page for schools goes out with C1. C1 to C3 keep nothing new about a child but a piece set for one, and are worth shipping whatever is decided about the rest.

## Open decisions

1. **Does the projector lesson come before cards?** Recommended: yes. It is worth most and needs neither.
2. **Which first screen?** Recommended: `needs-a`, with `needs-b` behind a name.
3. **May the teacher see tries and a live state?** Recommended: yes, as under Safety.
4. **What about the free limit?** Recommended: measure C8 first. About 330 live lessons in a day would reach it.
5. **Who tries it first?** Recommended: one real class, with C3.
