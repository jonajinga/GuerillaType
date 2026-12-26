# Racing: from good to the best it can be

Written December 25, 2026, from a survey of main at release 975, at the owner's request of the same day: make racing the best it can be, and make a race very easy to make and to join. Nothing here is built, and nothing is built until the owner says so. The boards are a private page; the coordinating session holds its address.

This plan covers live rooms, where people type at the same moment, from the first press to the rematch. Everything measured over many runs or many days (boards, the rating, seasons, organized competitions) belongs to a second plan written beside this one. The two share one design, making and joining, which is section 3 here.

It extends four plans and repeats none of them: `duels-and-live-races.md` (the room, the fair start, the replay), `races-more.md` (the Race page, Race now, recordings, open races, the daily race), `race-results.md` (time, marks, the track, the results page, visitors' races) and `race-and-replay-polish.md`. Release labels here (RC1 to RC9) are working names.

**State of this file:** complete as a plan, and approved in the owner's place by the coordinating session on December 25, 2026, with one refusal and some conditions; section 9 records each. The boards draw each screen and can be pressed.

**The order, as decided:** RC2, then RC1, then RC4 before RC3, since the open track is what fills an empty room; then RC3, RC5, RC6, RC7, RC8, RC9.

**Built (December 25, 2026):**

- RC0, live as release 978: a signed-in Race now reached its first key in 15.1 s, and now does in 5.0 s (7.2 s on a phone slowed four times).
- RC2, first part, on branch `task/room-starts-itself`: nobody presses Ready. A race of two starts when the second racer sits; a group ten seconds after the latest person sat, with Start and Hold for its maker. It carries Race now's seating in a person's open race, which was held back until a room could start by itself. From a guest opening a link to the first key: 5.6 s and no press.

## 1. What is there, measured

Walked on December 25, 2026, at 390 px, on a local build with accounts and the repository's local test service, with made-up accounts. The live pages open from the planning container; the live account service does not, so no race was run on the live site itself.

| Road | Today | Target | What stands in the way |
|---|---|---|---|
| Any page to a race that has begun, with no account | 3 presses, then a tap; 3.9 s after the last | 2 presses from the bar, 1 from a results card or a key; under 5 s | Race is two presses deep (Compete, Race). The race opens on another page, so a phone needs one more tap to raise its keyboard. |
| The same, signed in | 3 presses; 15.2 s (5.0 s since release 978) | 2 presses from the bar, 1 from a results card or a key; under 5 s | A person with an account waits four times as long as a visitor: 10 seconds for others, then 5 of countdown, even when every other seat is a recording. |
| Make a race and have its link ready | 3 presses; an account is needed | 1 press; no account | Make a race, then Anyone with the link, then Copy link. The lobby has 49 words and 7 controls. A visitor cannot make a race. |
| From the link to a seat, with no account | 2 presses; 0.6 s to the seat | 1 press | Join the race, then Ready; then the wait for the maker's Ready, then 5 seconds. |
| From the finish to the next race | 1 press each; 3.9 s alone, 5.8 s for two | 1 press, or none in a series | Good already. The result shows 25 ms after the last key. |
| Race now where no run is kept | A dead end | Always a race | "There is no recording to race just now." A new language or a new kind of text would meet this. |

Faults seen on the way:

1. A visitor's race against recordings alone is headed "Live" in the race and at the finish. It is not live.
2. On a phone the race is the text, one thin line with marks, and two thirds of a blank page. It is true and quick, and it gives no sense of speed or of the other people.
3. A live race is a words test of 10 to 100 words and nothing else. The Library's books and quotes, and the site's other languages, cannot be raced.
4. The maker of a room chooses nothing but who is asked: not the text, not its length from the Race page (25 words is fixed there), not the seats.

## 2. The standard a racer expects, area by area

Stated as what GuerillaType should do. "Now" is the site at release 976 with RC0.

| Area | The standard | Now | The release that closes it |
|---|---|---|---|
| Arriving to the first key | One press from a results card or a key, two from the bar; under 5 s | 3 presses; 5.0 s signed in, 3.9 s not | RC1 |
| Making a race | One press, the link ready, no account | 3 presses and an account | RC2 |
| Joining | One press from a link, a code, or a screen nearby | 2 presses, then both press Ready; no code to scan | RC2 |
| An opponent at any hour | A person when one is typing; an honest recording when none is | Recordings, marked; a person's open race first; one race a day | RC4, RC7 |
| The race itself | A place, with a sense of speed and of the others; sound; a fair start | A thin track and the text; no sound; the start is fair already | RC3 |
| The finish | Place, time, and what happened, at once | Better than the standard: time to the thousandth, the chart, where it was won | Kept |
| The next race | One press, or none in a series | One press | RC6 |
| Texts | Many kinds, lengths, and languages | Common words, 10 to 100 | RC5 |
| The maker's powers | Text, seats, who may come, start, remove, pass on | Who is asked, and two switches | RC2, RC5, RC6 |
| Several races, brackets, teams | A series in one room; teams; a bracket in a sitting | Race again; camp relays apart | RC6, RC8 |
| Languages | Every language the site types in | One word list | RC5 |
| Watching | Follow any racer; replays for good | Built | RC9, small |
| History and stats | Every race kept; a record against each person | Kept; Between races; no record for races | RC9 |
| Fair play | Every result proven | Every run is replayed by the service; an even rhythm is refused | Kept; see section 7 |
| Phones | The whole race with the keyboard up | Built for it | Kept |
| A screen reader; no color | Places said; racers told by more than color | Built | Kept through RC3 |

## 3. Making and joining: one design for races and competitions

Settled with the competing plan on December 25, 2026.

1. **One thing.** A race and a competition are the same thing: texts, a window of time, and who may enter. A race is a window of one sitting. Both have one address and one code, first written in `open_duels`, and the page behind the address learns from the service which it is.
2. **One press makes it.** Make a race, or Make a competition, makes it at once with the choices used last time, and puts the maker in it. Nothing is asked first. What can be changed (the text, the seats, who may come) is changed afterward, in the room, and each change is told to those already there. A competition may be changed until its first run stands, and its window may be made longer, never shorter.
3. **The link is ready before it is asked for.** On a phone the system's share sheet opens with the link. On a computer the link is copied and the page says so. The room also shows the code and a square code to scan, for a screen nearby.
4. **One page behind every link.** It has three parts, all there without a press: what the thing is, who is in it, and one black button, Join. For a race, Join takes a seat. For a competition, Join enters the person and starts the first text; for someone already in, the button reads Next text, and Again when every text is typed. The racing plan draws the page's frame, and the competing plan its middle.
5. **No account, to join or to make.** A visitor gets a generated codename, marked Guest. A visitor may make 10 a day from one network, then the contact form's check.
6. **A race starts by itself.** A race of two starts 5 seconds after the second person sits. A larger race starts 10 seconds after the second, and the maker may press Start now or Hold. There is no Ready button.
7. **One field for every code.** Have a code? takes a race's code, a competition's, a class's, a camp's, or any of their links, and the code alone says what it opens, as `groups.md` already asks.
8. **One set of words.** Make, Join, Start, Leave, Again: the same five in both plans, with the same icons, and the same row of Share, Copy link, and Code.
9. **A link opened inside another app's own browser works**, on a phone, with no account and no window opened; the seat's token is kept in the tab.
10. **A child's place** makes and joins only its family's and its class's. Nothing typed by one person is ever shown to another.

## 4. Beyond the standard

1. **The road.** Typing Race already has five painted places, cars, and each person's own gorilla at the wheel. A live race takes that stage: your car on the road, the land moving at your speed, and every racer on the track above it, each a different character in a different car. On a phone with the keyboard up it is a band of 198 px above three lines of text. With motion off the land stands still and the cars step. The present track (strip or lanes) stays as a setting.
2. **Sound.** The game's engine and music, rising with the race and in the last ten words; on, low, with a switch in the room.
3. **Texts nobody else has.** A page of a public-domain book from the Library, at any length; quotes; every language the site types in. The maker chooses, after the room is made.
4. **A recording that can be answered.** A recording carries its date wherever it shows. Its owner hears once a day that it was raced, as now, with one button: Race back.
5. **The race on the hour.** One race every hour in place of one a day, so that a thin crowd meets at known times.
6. **A room on a big screen.** A class, a family, or a camp opens the room at full width: the code to scan, large, and the seats filling.
7. **Keyboards and the body.** What a person wears rides in their car already. The finish's keyboard, tinted by speed, is drawn as the keyboard the person owns.

## 5. The empty room: the open track

Two people on a young site seldom press Race now in the same few seconds. They need not.

Each racer's clock already starts with their own first key, and each rival is already drawn where they were that far into their own run (`duels-and-live-races.md`, B5). So a person who began the same text 14 seconds before you is, on your screen, a racer who moves exactly as they did 14 seconds into their run. It is their real typing, a few seconds old. They are still typing, and may finish while you race.

**The rule.** Race now puts a person on the text that someone near their speed began in the last 20 seconds, if there is one; otherwise on a fresh text, which then stays open to the next person for its first 20 seconds. Nobody waits. The time in which two people can meet grows from a few seconds to the length of a race.

**What each sees.** The later person sees the earlier one on the track, with the row "Here now, began earlier". The earlier person does not see the later one on the track, since the later one has not yet typed that far; their finish reads "1st of 2 so far. 1 more is typing.", and the row fills in when the other ends. Nobody's result waits for anybody's.

**Three kinds of seat, each named.** Here now: a person typing this text at this moment. Here now, began earlier: the same, and they started before you. Recording, with its date: a run from another day. The word Live stands only on a race with a person in it who is typing now. A recording is never shown as a person who is here.

**Asking.** A person who is online, allows asks, and is near the racer's speed is told once, in one line, that a race is on, with Join. At most one such line in ten minutes for any person, and none while they type.

**What an honest account must add.** With very few people online, most races will still be against recordings. The open track raises the chance of meeting; it does not make people. The race on the hour (RC7) does more on the quietest days.

## 6. The releases

Each stands whole and can go live alone. Sizes: S is a day, M two to three, L about a week. Every release runs `voice`, `changelog`, `words`, and `public-clean`; the gates named are the ones it needs besides. The service's limits are those of `live/limits.ts`; a press must stay far under 50 queries and 10 ms.

| Release | What a player gains | Size | The service | Tests | What may break |
|---|---|---|---|---|---|
| RC0 (built) | Race now starts at once, and seats a person in an open race first | S | No migration. About 9 queries a press, and at most 3 calls to rooms | Worker `live.test.ts` (123), `live` | A maker who left a lobby open in a tab holds a seat; RC2's start by itself mends it |
| RC1 | **The shortest way to a race.** Race beside Play at the head of Compete, where Play is the one black button; first on the Race page; on the results card, with its key; one letter key that works where no test stands; Live said only where a person is typing; where no run is kept, a race alone on a fresh text, said plainly. Two presses from the bar, one from a card or a key | S to M | None | `calm` (Compete, the results card), `menu-coverage`, `one-button`, `keyboard-nav`, `live`, `screen-reader` | The key must never fire while a person types; the results card's count of controls |
| RC2 | **Make and join in one press** (section 3). Built first: no Ready, the room starts by itself (see above). Then: Make a race makes it at once with the link ready; the page behind the link; a visitor may make | M to L | No migration. The room: start when the second sits, and one new message, hold. A visitor's rooms counted by network in `help_counts`. 3 queries to make | Worker tests for the start rule, hold, a visitor's limit; `live` with two and three browsers; `open-duels`; `privacy`; a page from before the release with the new room, and the reverse | An old page waits for Ready that the new room never asks; the room must still take `ready` and `start` from old pages. Rooms made by scripts: the limit and the check |
| RC3 | **The road**, with each person's own character, and sound | L | None: the room already sends what each person wears | `typing-perf` with seven racers at four times slowdown; `race-road`'s flash and frame checks on the race page; `race-first-frame`; `screen-reader`; both themes | A key's paint time on a slow phone: the road loads only when the race starts, and falls back to the strip on a device that falls behind |
| RC4 | **The open track** (section 5) | L | One table, `race_open_texts (board, seed, wpm, code, began_at)`, one row a Race now, swept hourly. 2 queries more a press. The room relays a late person's positions as it does a seated one's; a room holds 8 as now | Worker tests: who is offered which text, the 20 seconds, a block, the switch; `live` with two browsers ten seconds apart; the finish that fills in | The finish list changing after it is shown: rows are added, never reordered above the reader's own row without a word |
| RC5 | **Texts worth racing**: words, quotes, a page of a book; length; language | M | No migration: a board and a seed name a text. Book pages are cut at build time into numbered passages the service can name | `live` on each kind; `word-filter` (it never touches a book); `languages`; Worker replay tests on a passage | A passage the replay cannot rebuild the same in the browser and the service: both read one built file |
| RC6 | **Rooms that stay**: first to three or five, the next race by itself, remove, pass on, lock | M | The room keeps a score. One column, `live_races.series` | Worker tests; `live` through a whole series | A removed racer coming back by the link: the room keeps who was removed until it closes |
| RC7 | **The race on the hour** | S | The cron that makes one makes 24. About 30 writes a day | Worker tests with the clock held | Reminders: one a day at most, as now |
| RC8 | **Teams, a bracket in one sitting, the big screen** | L | Sides in the room; one table for a bracket's rounds | Worker tests; `live` with four browsers; `classes`, `families`, `camps` | A bracket when someone leaves: the other goes through |
| RC9 | **Watching, the record against each person, fair play** | M | Reads of tables that exist | `live`, `race-record` | None of note |

**The order's reason.** RC1 and RC2 shorten the way to a race for everyone, and need no migration. RC3 makes the race worth coming back to. RC4 is the one that needs the most care and gains the most on a quiet day. The rest widen what a race can be.

**Rooms and requests.** A race of four costs about 50 requests to rooms (`duels-and-live-races.md`, B15). The open track adds none: a late person is one more seat. At 500 races a day the site would use a quarter of the free plan's daily requests to rooms.

### Where the releases stand (December 26, 2026)

Built, each on a branch of its own from the release train, and joined by the coordinating session:

| Part | What it did | Measured |
|---|---|---|
| RC0, release 978 | Race now starts at once; a person is seated in an open race first | 15.1 s to 5.0 s from the press to the first key |
| RC2, release 983 | No Ready. A duel starts when both are in view; a group starts 10 seconds after the latest arrival; the maker may hold it; a racer who looks away is called back | The lobby lost a control and a wait |
| RC2, releases 989 and 990 | Make a race in one press, the link copied in the press; Ask friends and Words in the room | 3 presses to 1 |
| Release 994 | A finished run never reads an impossible speed; the room passes on no time shorter than it saw | Top speed shown is held under 400 wpm in the gate |
| RC2, the page behind the link | `/d/<code>` lists who is in a race above Join the race; migration 0129, `play_codes`, and `GET /codes/<code>`, the frame both plans build into | One lookup says what a code is |
| RC2, a visitor makes | Make a race with no account: a row with a scrambled mark of the visit, ten a day from a network, then the check | 1.3 s from the press to the room |
| RC4, the open track | A Race now's text stays open 20 seconds to the next person near that speed; the earlier racer is on the later one's track by their own clock, named as here and begun earlier; no finish waits | Works in two browsers; migration 0131 |
| RC3, the road, release 1046 | A live race is on Typing Race's painted stage: your car, the land going by at your own speed, every other racer on the same road in their own character, and a small car for each on a line of progress. On from the start, with a switch in Settings; the strip takes its place for a device that saves data, falls behind, or cannot load it | First key 21 to 25 ms with two cars or eight at four times slowdown, as the strip; a frame 16.7 ms; the text holds one place from the moment it shows |
| RC3, three mends at the countdown, joined | The numeral stands on the road, in its open half, clear of the line of progress, in cream with a dark edge; on a phone the names stand under the text until Go; the first three cars stand apart at the line | Held at 320, 390, 820, and 1440, with two racers and with eight |
| RC3, the sounds, built and waiting to be joined | Typing Race's own sounds on that road, unchanged: a note for each right key, the engine by your own speed, a few bars at your line. Under the games' switch, with a quiet switch beside Leave; nothing sounds before the first key | The typing page carries none of the code |

RC2 is whole with the last row. What changed from the table above as it was built: the page behind the link took a migration (0129), which the table said RC2 would not need; a visitor's race has no open duel behind it, so the room's facts say so and the page offers Race now in place of the recorded duel; and the visitor's count is ten free and sixty in all, with the check between.

RC4 was built otherwise than section 5 and the table say. The later person does not join the earlier one's room: each keeps a room of their own, and the later page watches the earlier race over a second socket, as anyone may watch a race. No rule of a room changed and no message an older page reads; a room gained only that a watcher who comes to a race under way is sent the round's positions so far. Joins by a code are counted apart from making: 40 a day from one network, then the check, none past 200.

RC3 was built as the table says, with these differences. One other racer is drawn in full from Go to the end, the first of the others, a person before a recording, and where every other is a recording, the one nearest your own average; the rest are still pictures in their true places, and nobody is swapped during a race. The cars' paints are chosen so that every pair stands apart to a person who does not tell red from green. On a phone the racers are named over the road until Go and not after; on a wide screen, beneath it. At the end the road gives way to the results.

Not yet built of section 5: a visitor's Race now on the open track.

**Asking**, as decided by the coordinating session in the owner's place (December 26, 2026), written on `task/asking` and waiting for its gates:

- One press from a person's page, the friends list (a friend who is online), and the end of a race. The one asked sees one line at the top of the page they are on, never during a run: the inbox's sentence, Join, and Not now. A polite status for a screen reader, and nothing takes the focus. Nothing of it in a child's place.
- The words are the ones the site has: "<name> asks you to race now.", Join, Not now, Race, Race now. One sentence is new, "<name> cannot race now.", and it serves both for Not now and for a person who does not come within the ask's 90 seconds, so the asker never learns which.
- A switch of its own, Tell me when someone asks me to race, on from the start, in Settings under Account.
- The count that carries it is asked for sparingly, since each asking is a call to the service: once a minute, only in a tab in view where a key or a pointer has moved in the last five minutes; at once when a tab comes back into view; nothing on a page that holds a socket for a room or a race. The privacy page says so in one sentence.
- One line at a time; one from a person in ten minutes, whatever was answered; Not now kept an hour. These are kept in the browser of the one asked. The service still takes a second ask, which reaches the inbox quietly, since Race again between two friends uses the same ask.
- An ask in the inbox older than ten minutes offers Race, to ask back, in the place of Join.

RC1's remainder is built: R is Race now, under the rule P keeps, and Live is said only of a race with a person in it. **The results card has no Race button: the key works on the card, and that is all** (the coordinating session in the owner's place, December 26, 2026). The card after ten words holds 32 words at 390 px and 33 at 1440, which are its ceilings exactly; it is full by design, a phone has Race one tab away on its bar, and a button that came on some cards and not others would be worse than none.

Built since, each on a branch of its own, waiting to be joined (December 26, 2026): Asking (`task/asking-2`), with a gate of its own, `npm run asking`; the live gate as two that run beside each other, `live` and `live-2` (`task/live-gate-split`), 473 and 88 checks where the one held 560; the countdown's numeral waiting for the road's frame in a race with no lobby (`task/road-count-waits`); and the service's half of a race alone, which gives no place and earns no race coins (`task/race-alone`), to be joined with the pacers' change.

Open, for the coordinating session: whether a race alone should stop being rated (today its run is rated as any run, with no bonus for a place); and whether a person behind an earlier one on the open track, who is in a room of their own, counts as having raced alone.

Next, in order: the road's side of the site's pacers (its own character at the wheel, its sign and name in the key), when their change reaches the track; a test of the room's rule for a race alone; then RC5 to RC9.

## 7. What a cheat or an attacker would try

| What | Why it fails, or what stops it |
|---|---|
| A script that types | The service plays every run again from its keystrokes; an even rhythm is refused, and the planning walk's own script was refused this way. A script with a human's rhythm at a human's speed gains nothing a person could not |
| False positions during a race | They move a car and decide nothing; the result is the replay's |
| Knowing the text early | A room's text is drawn when the countdown is called. On the open track a text is known for up to 20 seconds to whoever is offered it; each person's clock starts with their own first key, so reading ahead gains the reading time of a short text. The rating's plan decides whether such a race is rated |
| Making rooms by the thousand | A visitor: 10 a day from a network, then the check. An account: the service's own limiter. A room nobody reaches closes in 30 seconds |
| Guessing a room's code | Eight characters; a guess that finds a room finds a race of fixed words and set phrases, and the maker may remove and lock |
| Joining to spoil a race | Remove a racer; lock; blocks hold in every room; an idle racer is moved to watching after 20 seconds |
| A text of one's own shown to others | No room takes a person's own text. It would be free text between people |
| Asks as a nuisance | One line in ten minutes at most, none while typing, a switch, and a block |

## 8. What is left out, and why

- **A person's own text in a race.** It is free text between people.
- **Rooms found by being on the same network.** A phone company puts strangers behind one address, and a child's place must meet no strangers. The square code does the same work in the open.
- **A board for races, a rating for races, seasons.** The competing plan's.
- **Seating a late person on the earlier racers' tracks.** They have not typed that far, and to draw them would be to guess.
- **Starting the race inside the page that was left.** It would raise a phone's keyboard without a touch, and it means the typing engine on every page. The touch costs no time, since it is made during the countdown.
- **Voice, or typed chat.** Set phrases by number, as now.

## 9. The decisions

Answered on December 25, 2026, by the coordinating session in the owner's place, under the owner's word of that day to make all decisions.

1. **A Race button in the header of every page: no.** It would add a control to every screen of a site whose owner wants fewer, and the same was refused for Play. Instead Race stands beside Play at the head of Compete, with one black button there, Play; it is first on the Race page; it is on the results card with its key; and one letter key starts a race where no test stands. Counted honestly: two presses from the bar, one from a card or a key.
2. **The road, the person's own character, and sound in a race: yes**, as a setting that starts on, with the present track kept.
3. **A visitor making a race: yes.**
4. **Being joined on the open track: yes**, with a switch and a plain word on the privacy page.
5. **The race on the hour: yes**, with its reminder off for a person who has never raced.
6. **Nobody is ever shown as here now who is not.**

Conditions:

- **RC4.** The wait for other racers' marks never delays a key. The result is decided by each person's own time. A person blocked is never matched. The migration's number is asked of the coordinating session first.
- **RC3.** The race's first key and every key stay within the limits the `race-road` gate holds, and the session working on Typing Race is told before `road.js` is touched.
- **RC9.** Watching shows only what a person already shows to others.
- **Privacy page.** Its ceiling is not raised: if a sentence comes in, another is shortened.
- **A child's place.** Only its class's and its family's races.
