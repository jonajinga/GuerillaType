# Good company

The owner asked, on December 26, 2026, whether the site should build opponents of its own or add baseline records, so that people can use the features that need others while the site is young. And, of the outline the coordinating session gave in answer: "I want this world class/best in class, the sky is the limit."

This plan answers yes to both, in one form: the site keeps a person company, says plainly that it is the site, and gives way to people as they come. It covers every page that needs others to be worth a visit. Nothing here is built, and nothing is built until the owner says so.

The boards are a private page, with four pacers on it that can be raced on the site's own road, the cast typing, and the climb drawn: https://claude.ai/artifact/6srU8kAo3nN8tjSJpY19mr. Their sources are in `notes/boards/good-company/`. The trial of the typist is in `notes/trials/good-company/`.

Surveyed on `task/train-24` at e66e929c, December 26, 2026. It builds on `plans/racing.md` and `plans/competing.md`, which are on branches of their own, and on `games-together.md`, `crew-game.md`, `gorilla-body.md`, `groups.md`, `families.md`, `fewer-words.md`, and `quiet.md`. Release labels (GC1 to GC10) are working names.

## 1. The answer in short

1. **The site already does this, in four places, under four names, with no face.** An empty seat in a game played together reads "Seat 2, Played by the game", with no picture. All Hands has a crew of three, Moss, Thistle, and Pebble. A person nobody can be paired with gets a "Sparring rival" made from their own runs. Typing Race has rivals at fixed speeds. This plan makes them one cast, with one sign and two words, and one typist behind them all.
2. **A recording comes before a pacer, and a person before a recording.** The site's own company takes only the seats that nobody and no true run can fill. The rule is counted from what is there at that moment, so it needs nobody to turn it off (section 8).
3. **A pacer is a mark to pass, never a place.** It gives no place, no rating, no league position, no trophy, and no win. A run beside one counts as practice counts: for the person's stats, their best, and their goal for the day (section 9).
4. **It costs the service next to nothing.** A pacer is made in the browser from the text and a seed. No message is sent and no query is made for it. A race with pacers alone needs no room at all, which is one less than today (section 6).
5. **It is worth having in a full house.** The cast types as people type, each in one manner, and each manner teaches something: an even pace, a start that is not a sprint, care before speed. A person may choose them when the site is crowded (sections 4 and 5).

## 2. Four kinds of company, and the words for them

Whatever moves on a page beside a person is one of these four, and says which, everywhere it is seen: lobby, race, finish, replay, video, history, and to a screen reader.

| Kind | What it is | The words | The sign | Holds a place |
|---|---|---|---|---|
| A person here now | Somebody typing at this moment | Here now; Here now, began earlier | `radio`, as now | Yes |
| A recording | A person's true run, played back | Recording, with its date | `history`, as now | As today, among recordings and people |
| Your own earlier run | A run of yours that the browser or the service keeps | You, with its date | `clock` | No |
| The site | A pacer in a race; crew in a game | Pacer; Crew | One new icon | Never |

- **Two words, one sign.** Pacer and Crew are each one word, and translate as one. The sign is a new icon in the family, a metronome, drawn by the icons' own pen; the boards use a stand-in. It is the icon of the Pacers page's address, and it marks the kind wherever one shows, as a recording's sign does. In the code a pacer's lane carries a flag of its own, never a recording's. To a screen reader a pacer is "Moss, a pacer, run by the site."
- **A name that cannot be a codename.** A person's codename is two words and a number, made by the site. A member of the cast has one short word for a name, from the camp's ground: Moss, not a codename. The sign and the word stand beside it always, and the name never stands alone.
- **Where the sign is missing today.** A recording carries no mark on the road's names, nor in the rows of a race's video, whose footer reads "Live race" (`live/race-frames.js`, `pages/live-run.js`). GC1 gives every kind its sign in each of those places, so that a pacer is never the first thing to be shown there unmarked.
- **Counts of people count people.** "4 typists", "14 here", "N people online", and the place "3rd of 12" count persons. A pacer, a crew member, and a pace mark are in none of them.

## 3. The walk of the site

Walked three times: as the only person on the site at three in the morning, new, signed out, and slow; as a regular; and as a teacher with two pupils. "Today" is from the code at the commit above. The fills are: a person, a recording, a pacer, a mark, the crew, the person's own earlier run, a shared goal, or an honest line and a better thing to do.

### 3.1 Racing

| Page | One person today | What they should see | What fills it |
|---|---|---|---|
| Race now, signed out | Up to three recordings near the browser's average, or near 35, 50, and 65 for a first visit. Where none is kept: "There is no recording to race just now." A dead end | Always a race, at once | Recordings first; pacers in the seats left. No dead end |
| Race now, signed in | A room of four; recordings within 15 percent of the person's speed, then 30. With none, a fresh text and nobody: a race alone | The same room, never empty | Recordings, then the person's own earlier run, then pacers |
| Race now, slow or very fast | Recordings come from 30 days of posted runs. Few are under 30 wpm or far above 100, so the two ends of the range race alone | Company at every speed from 10 to 150 | Pacers, which exist at every speed; the window of recordings widens (7.8) |
| The open track | A second person within 20 seconds shares the text. Alone, nothing | Unchanged | People. It needs no fill |
| A room a person made | "Rather not wait? Race now or Type it now as a recorded duel." | Unchanged | A made room holds people only (section 8) |
| The daily race, and the race on the hour to come | Recordings of the day's text, or nobody | The same, never nobody | Recordings; pacers only when one person is in it |
| Open races, races to watch, Online now | Hidden when empty | Unchanged | Nothing. An empty list is rightly absent |
| Race of two | Two people at one keyboard | A second lane for one person | A pacer may take the second lane, by choice |
| Typing Race, the game | Rivals at fixed speeds, and "The record", a recording | The rivals type as the cast does | The typist behind the present rivals (GC2); the game's session decides |

### 3.2 Duels and competitions

| Page | One person today | What they should see | What fills it |
|---|---|---|---|
| Open duels | "No open duels right now. Make one and it is the first." | Unchanged. It is honest, and it is an offer | Nothing |
| Today's duel | "No one else has typed today's text yet", and a black button for the day's ranked run | The same button, with a pacer beside the text as the run is typed | The day's mark (7.5); the duel itself waits for a person |
| A duel with a friend | Needs a friend | Unchanged | People only. A duel's record is between two people |
| A competition a person makes | The maker's row, "Not typed" | Pace marks among the rows | Marks (7.3) |
| The site's events: the Daily, the Weekly, the hour, the year's text | "Nobody typed it." Names show from ten typists | The person's own row, marks, and last week's own run | Marks; the person's earlier run |
| The weekly hour | A count, then names from ten | Unchanged | It already steps down by itself |

### 3.3 Boards, the rating, and leagues

| Page | One person today | What they should see | What fills it |
|---|---|---|---|
| A board | "Nobody is on this board yet." Or a few rows | The same, with marks to pass | Pace marks under 30 people (7.3) |
| The list of boards | "Open", "Take 1st place" | Unchanged. It is honest, and it is an offer | Nothing |
| Game, endless, Service, and Flags boards | "Nobody is on this board yet. Be the first." | Unchanged; marks only where a board is in wpm | Marks on boards of speed alone |
| The rating | A figure and a place among few | The figure, the season's line, the week's gain | The person's own past: the line of their rating |
| Leagues, the rating's week | Boards of about 30; under ten people in all, one board | Under ten rated people in a week: the person's week alone, with no table | Folded (3.6) |
| Most improved | "Nobody is on this board yet." | Folded until ten are on it | Folded |
| Rival | The owner stands in, or a "Sparring rival": a speed worked out from the person's runs, not a run | The sparring rival named for what it is: a pacer, Moss, at that speed | A pacer |

### 3.4 Camps, friends, and trade

| Page | One person today | What they should see | What fills it |
|---|---|---|---|
| A camp and its fire | "There is room by the fire" | Unchanged | An honest line. A camp is people |
| Bracket, relay, camp race, camp boss | "A bracket needs two people. Invite a friend first." | Unchanged, with the game beside it that one person can play | A better thing to do: the same game with crew, which is on no board |
| The camp league | "Not placed this week: a camp needs at least 5 members." | Folded until three camps are placed | Folded |
| Teams | "Too few typed yet" | Folded until a team can form | Folded |
| Games together: Boss raid, Tug of War, Keep the Fire | The game plays the empty seats, as "Seat 2", with no picture | The same seats with a face, a name, and one word | The crew (7.4) |
| All Hands | A crew of three, named | Unchanged; its crew is the cast | The crew |
| Friends, the feed, books together | "You have no friends yet." Every account begins as the owner's friend | Unchanged | Honest lines. Nothing stands in for a friend |
| Discover | "Nobody to suggest yet." | The row absent when it has nothing | Folded |
| Trades | "Nobody else is listing today" | The line, and the way to the shop | A better thing to do |
| The gift exchange, gifts, a wishlist | "It takes 3 friends, and you have none here yet." | Unchanged | Honest lines |
| This season's book | A book everyone types toward together | Unchanged. It is the shared goal the site already has | A shared goal |
| The feedback board, reviews, the thanks wall, live chat | What people wrote, or nothing | Unchanged | Nothing. The site never writes as a person |

### 3.5 A class and a family

| Page | A teacher with two pupils today | What they should see | What fills it |
|---|---|---|---|
| A class's lesson on the big screen | Everyone types a line, and practice builds a bridge. No race exists in the code | A race of the class, with lanes that look like a race | Pacers in the seats of a class's race, once the racing plan's rooms for a class are built and the owner has answered question 8 |
| A pupil alone | Lessons and work. Pupils do not see each other | Company that is nobody | A pacer, in a child's place, if the owner says so (section 10) |
| A family | A goal of minutes for the week, shared. No race | A family race in the evening with two people and two pacers | Pacers in a family's race, on the same condition |

### 3.6 Pages better folded away, and until when

A page folded is not built out. Its address stays, its row leaves the menu, and it comes back by itself at the number given, counted by the service each day.

| Page or part | Folded until | Why that number |
|---|---|---|
| The league's table | 10 people with a rated run in the week | The code already makes one board under ten |
| Most improved | 10 people on it | A board of gains among three people names each one's bad week |
| The camp league | 3 camps placed | A league of one camp is not a league |
| Teams | 3 typists on a side | The code's own floor |
| Discover | 1 suggestion | An empty list of people is a poor first screen |
| Percents on a board | 30 people | The competing plan's rule |
| Pace marks | Shown until 30 people; gone after | The same number, the other way |

### 3.7 The tenth, the hundredth, and the thousandth person

The thresholds are per board, per speed, and per race, so no one day changes everything. In round terms:

- **With about ten people active in a month.** Recordings fill most seats between 35 and 70 wpm. Pacers still fill the slow and fast ends, new languages, and new kinds of text. Marks stand on almost every board. The league shows a person's own week.
- **With about a hundred.** Recordings fill nearly every seat in the common language, within 30 days. The busiest boards pass 30 people and lose their marks. The league's table shows. The race on the hour has people in it most hours. Pacers are met mainly by choice, in a child's place, and in less common languages.
- **With about a thousand.** People race people. The cast is a thing people choose: a pace partner, a climb, and the crew for a game at an odd hour.

## 4. The cast

Six of the camp. Moss, Thistle, and Pebble are the crew of All Hands today (`games/crew-words.js`); Bramble, Acorn, and Lichen were drawn up for it (`notes/boards/crew-game/`). This plan takes those six as the site's one cast, and asks the crew game's session to keep them so.

Each is drawn by the body system as it stands (`lib/og/body-figure.js`), with a kind, a build, a coat from the measured pairs, and a bandana from the free eight, so each reads in both themes. Each types in one manner.

| Name | Drawn as | Manner | What a person learns beside it |
|---|---|---|---|
| Moss | Gorilla, oak build, moss coat, green bandana | Even from the first key to the last. Holds the speed it is given, exactly | What an even pace feels like |
| Lichen | Gorilla, cedar build, slate coat, teal bandana | Runs a little ahead of the person, about four in a hundred | To be drawn on by a lead that can be closed |
| Pebble | Chimpanzee, sapling build, ash coat, blue bandana | Slow to start, seldom wrong, quicker toward the end | That few mistakes win over a fast start |
| Thistle | Gorilla with a tuft, reed build, plum coat, purple bandana | Fast away, more mistakes, slower at the end | What a sprint costs |
| Bramble | Gorilla, boulder build, umber coat, orange bandana | Starts late, pauses at hard words, finishes in one long stretch | That a race is not lost in its first ten words |
| Acorn | Orangutan, sapling build, gold bandana | New to the keys: looks for each letter, 10 to 30 wpm | Company for a child or a beginner, at their speed |

- **Any speed.** Each of the six can be set from 10 to 150 wpm, but Acorn, who stops at 30. A speed is always shown beside the name.
- **Two jobs stand out.** Moss holds a target exactly. Lichen runs just ahead. Wherever the site fills two seats, these are the two.
- **Your own best is company too.** It is not of the cast. It is the person's own run, with its date, and it sits in a lane as any recording does (7.6).
- **The cast never speaks.** A pacer sends none of the set phrases of a race, and a crew member none of a game's. They have no profile, no page, no picture frame, no rank, and no flag.
- **A note to the crew game's session.** Two tempers differ between its drawing and this table: Bramble there is sleepy and Acorn quick. The manner above is for racing; the game keeps its own tempers.

## 5. Company that teaches

What was read, and what it changed. Section 18 lists the sources and says how much of each was seen. Most were seen only as an abstract or a summary, since their hosts could not be reached from the planning container; a figure taken from one is given as reported there, and should be checked against the paper before the site quotes it.

1. **A partner known to be software still helps, and helps less than a person.** In one study of exercise held with a partner, a partner known to be software lengthened the effort, by less than half of what a human partner did. So the cast is worth having, and it must never be put before a person or a recording.
2. **A moderately better partner beats a far better one.** Persistence against a partner rose and then fell as the partner's lead grew. Racing studies agree in part: riders went faster beside a figure of their own best set about two in a hundred faster, and a lead of five in a hundred did not help. Those studies hid the truth from the riders, and one later study found no lasting gain. Here the lead is said openly, so less should be expected of it. Lichen leads by four in a hundred of the person's own recent speed, never by more than eight.
3. **An even pace suits a short effort.** In trials of a few minutes an even pace did best. Moss types evenly, and no pacer but Thistle sprints from the start. Every hand's first six keys are a little slow, as a person's are.
4. **The right difficulty depends on the learner.** Practice at the edge of a skill teaches more than practice inside it, and costs something in the moment. So the climb (7.2) moves up when a mark is passed and down after two clear losses.
5. **Close contests are liked better than easy wins.** So a field is drawn within about eight in a hundred of the person's speed.
6. **Accuracy.** No controlled test of accuracy before speed in typing was found, and the study of an optimal error rate is about another kind of learning. It is the site's own teaching, not a finding, that a mark counts as passed only at 95 keys right in a hundred.
7. **People who believe an opponent is human enjoy the game more.** Naming a pacer will cost some of that. The plan accepts the cost. A site that let a pacer pass as a person would be found out, and would deserve to be. Several laws now ask that a person be told when they deal with a machine in certain settings; a plain label meets all of them without the question of whether they apply.
8. **A new place needs the people it does not yet have.** A site whose worth depends on others either spreads or empties. Play that does not need two people in the same minute, such as a recording, a text open for a day, or a shared goal, is how a small place stays warm, and the racing and competing plans already lean on it. This plan fills only what those cannot.

## 6. The hand

The typist is one small module with no imports. It turns a text, a speed, a manner, a layout, and a seed into a pace: where the hand stands, moment by moment.

### 6.1 The model

- **The gap between two keys** starts from the speed and is shaped by where the two keys lie, by the layout's own map of hands and fingers (`engine/layouts.js`): the other hand is quickest, another finger of the same hand next, the same finger slowest, with more for a jump between rows, a little for the small fingers, a quarter more for the number row, and nearly half more for a shifted key.
- **How practiced the hand is** follows the speed. A new hand shows little of that order. It spends its time looking for the key, longer for a rare letter than a common one, by the language's own order of letters.
- **Words.** A word's first key waits longer than those inside it, more for a long word. A common word is typed in one quicker movement. Now and then a hand stops before a word.
- **Wander.** The pace drifts a little through a run, so that a quick stretch is followed by a quick stretch more often than not. Each gap is then drawn from a skewed spread, tight for a practiced hand and long on its slow side for a new one.
- **The start and the shape.** The first six keys are slow. Each manner has a shape from first key to last: flat for Moss, falling for Pebble, rising for Thistle.
- **Mistakes and their mending.** A key is struck wrong more often after a quick gap and on the same finger. The wrong key is a neighbor of the right one. It is seen at once, or one to three keys later; then the hand stops, backspaces at an even beat, types the letters again, and is slower for three keys. Every mistake is mended, so a pacer's text ends right.
- **The promised time.** The whole run is scaled so that the text takes exactly the time its speed promises, with a small swing for each manner but Moss's, which has none. So the speed on the label is the speed typed, and the time a pacer finishes is a formula of the text's length, the speed, and the seed. Nothing has to run the typist to know it.
- **The same everywhere.** It draws from whole-number mixing of its own, uses plain arithmetic, and takes its spread from a written table, so that no engine's rounding can change a run. One text, one seed, one model number: one run, in any browser.
- **What it gives out.** Not the keys. The module gives out a pace: where the hand stands five times a second, as letters right and letters in the field. That is what a lane, a car, or a cursor needs, and it is what a room passes on about a person. The keys and their times stay inside the module.

### 6.2 By layout and by language

- **Layout.** The model reads hand, finger, row, and shift from the layout the person types on, for all the layouts the site knows. A letter the layout makes with a second key costs as a shifted key does. A letter it cannot make at all takes a long gap and is never struck wrong.
- **Language.** Two short tables for each language, made at build time from the site's own word lists: the letters from commonest to rarest, and the two hundred commonest words. A language without them yet types as a careful hand does, with no quick words.
- **A phone.** A pacer does not pretend to hold a phone. It types at its speed, and the speed is what the person meets.
- **Scripts written through a composing window** are left out until the site's own typing of them is settled.

### 6.3 The trial

`notes/trials/good-company/trial.mjs` types invented texts, made from a short list of plain words, at eleven speeds from 10 to 150 and in all six manners, and measures the shape of what comes out. It reads no person's run. It checks the shape against what the published studies describe; where a study gives a figure that was seen only in summary, the trial checks the direction and not the figure. The trial's copy of the module opens the keys to be measured; the site's would not.

| Check | Result |
|---|---|
| The time promised is the time taken, to the millisecond | Held |
| The speed on the label is the speed typed, within 3.5 in a hundred | Held |
| Gaps lean to the slow side, the middle below the mean, at every speed | Held |
| For a practiced hand: the other hand quickest, another finger next, the same finger slowest | Held: 119, 145, and 190 ms at 80 wpm |
| A new hand shows less of that order | Held |
| A word's first key waits longer than the keys inside it | Held: 1.3 to 1.8 times |
| A practiced hand is evener than a new one | Held: the spread is 0.4 of the mean at 100 wpm, 0.8 at 10 |
| The pace wanders | Held, after a change: the first model failed this check |
| Between 90 and 99.7 keys in a hundred are right | Held: 94 at 10 wpm, 97 at 150 |
| The same text and seed give the same run, and another seed another | Held |
| Every run ends with the whole text right, in order of time | Held, over 200 runs |
| What is given out is a place five times a second, in order, ending right, with fewer moments than keys | Held, over 100 runs |
| A hundred words | About a quarter of a millisecond to make |

The second reader found two faults in the trial's model, both mended before these figures: the risk of a mistake on the same finger was being applied to every key, and Bramble's late start was not in it.

### 6.4 What it costs

- **No message and no query for a pacer.** Each racer's clock starts with their own first key already, and every rival is drawn where they were that far into their own run (`pages/live-run.js`). A pacer is drawn the same way, from a pace the page makes: a list of places and times, which is the shape the page already keeps for a recording's lane.
- **One small change to the service, in GC1.** Today a signed-in Race now that finds no recording still makes a room for one person, rates the run, and stores the person as 1st. With pacers, Race now answers such a press with the text alone and makes no room; the race is run by the page, as a visitor's is today. That is fewer queries, not more. A race with one recording or more keeps its room, as now.
- **Only where one person races.** A pacer sits only in a race with one person in it. Where two people are in a room, each page may have been given different recordings, so the empty seats are not the same for both; and with two people there, the race has company. The one exception is a class's or a family's race, where the room itself names its pacers and their speeds to everyone (GC7), which is a change to the room.
- **Bytes.** The module is about 12 KB as written and about 4 KB sent. It is loaded only when a seat is to be filled, never with the typing page.
- **Frames.** One lookup in a short sorted list for each pacer each frame. On the boards' page, the site's own road runs with four pacers on it.

### 6.5 Why it can never post

What protects the boards is that a pacer's run has no way to be sent. In order of weight:

1. **A pacer has no ticket, no seat, and no account.** A run is sent by a person's page, for that person's seat, with that person's ticket. A pacer has none of the three, and no row in any table; a board's row needs a person's id.
2. **The module gives out no keys.** A run is sent as a log of keys and the time of each. The module gives out a place five times a second and nothing finer, so there is nothing in its hands to make a log from. The second reader showed that an earlier form, which gave out each key, could be made into a log in about five lines; that form is gone.
3. **The page that draws a pacer hands it nothing to send.** The race's page both sends the person's run and draws the lanes, so no rule of imports can keep the two apart. The rule is narrower and can be held: the module that encodes a log is never given a pace, and a gate checks that the only thing ever encoded is what the keyboard's recorder gave (section 14).
4. **A person who rewrites the module** to give out keys has written a tool of their own. What meets that is the fair play session's, and this plan says nothing of it, as the repository says nothing of how runs are judged.

## 7. The features

### 7.1 Pacers in a race

- Race now fills its seats in the order of section 8. The race is drawn on the road the site already paints for a live race (`live/road-track.js`), each pacer in its own body and its own car, as the boards show; the strip takes its place where the road gives way today.
- The manner is seen on the road. Thistle is away first and is caught. Bramble sits at the line for a moment and comes through late. Moss never varies. Lichen is a little ahead, within reach.
- A pacer's name carries the sign and the word Pacer, and its speed, wherever the racers are named: over the road before Go, beneath it on a wide screen, in the list, at the finish, and in the race's video.
- The head of such a race reads Race, never Live. The line "Nobody else is racing now." stands under it when it is true.
- **The finish.** With no person and no recording in the race, no place is printed at all, and the list is in order of time. With a recording in it, a pacer's row sits where its time falls, with no number. This is a change to how the finish is placed (`engine/places.js`, which places a recording by its speed and every row with a number) and to the rows the page builds.
- One sentence says what was passed: "You passed Moss at 44. Next, 45." What a pacer counts for is said once, in the guide, and not after every race.
- **Watching it again.** A replay today plays logs, and a pacer has none. The person's own run is kept as a practice run is, with the pacers' names, speeds, and the seed beside it; Watch makes the same pacers again from those. Until that is built, a race with pacers alone offers no Watch.
- The dead end is gone: where no recording is kept, the race is the person and the pacers, on a fresh text.

### 7.2 The Pacers page, and the climb

- **Pacers**, a row under Race. Each of the six has a stage of its own: a large drawing in a stance of its own, its name, one line, and a line of its typing that runs while the page is watched. A person's speed, and one black button, Race. A person picks who to race, or leaves it to the site.
- It is built in both builds. With accounts off there is no Race now and no room, and this page is the race the site has.
- **The climb** is the reason to come back tomorrow. Marks stand at every five from 10 to 150, drawn as a path with a stone for each. A person stands on one, and Moss waits on the next. To pass it is to finish ahead of Moss at that speed with 95 keys right in a hundred. Two finishes more than 15 in a hundred behind move the person one stone back. Lichen runs four in a hundred above the mark.
- The path is the person's alone: "Only you see this." It is on no board and no page that others see, and it earns no coins. It is kept in the browser, and with an account as one number.
- **One who holds your target exactly.** With the pace cursor a person can already race a speed of their own choosing in the text. The Pacers page gives the same speed a body and a car: Moss, at the number chosen.

### 7.3 Pace marks on a board

- On a board measured in speed that holds fewer than 30 people, plain lines stand at 20, 40, 60, 80, and 100 wpm, each where its speed falls among the rows.
- A mark is a line, not a row: the sign and the speed, nothing else. It has no place, no name, no date, and no action. To a screen reader: "Pace mark, 60 wpm. It holds no place."
- Under the person's own row, one line: "16 wpm to the mark at 60."
- Places are counted without them. At 30 people the marks are gone.
- They are drawn by the page from the board's own answer. The service sends nothing more.

### 7.4 The crew

- In Boss raid, Tug of War, and Keep the Fire, a seat nobody takes is played by the game already, by each game's own rules (`raid-rules.js`, `tug-rules.js`, `fire-room-rules.js`). That stays. The seat gains a member of the cast, a picture, and the word Crew, in place of "Seat 2" and "Played by the game".
- The end card's "Played by the game" becomes Crew, with the sign. "A round played here is on no board." stays as it is.
- Where a game shows typing by a seat, as All Hands does key by key, the typist of section 6 may take the place of the game's own, when that game's session chooses.
- A friend who comes before the start takes the seat, and the crew member leaves it. During a round nobody is swapped, save that a person who drops is played by the game as now.
- Fireworks, Skyline Guard, and golf, when they are played together, take the same seats and the same word.
- In a game of two sides, the crew may fill either side. A side of crew alone is said to be so.

### 7.5 The standing challenge

The first form of this section made the day's mark a duel. The second reader showed that it could not be: a duel is a row in the service between two people, with a record, and one a day. So the mark is not a duel and writes nothing.

- **The day's mark.** Today's duel, with nobody to duel, already offers one black button: the day's ranked run. That stays. The run is typed with Lichen beside the text, as a pace cursor with a name, at four in a hundred above the person's own speed. It is the pace cursor the site already has, given a body.
- The run is the person's own ranked run of the day's text, as it would be with no pacer there. The pacer changes nothing that is posted. It is no duel, no win, and no record.
- The duel is left whole: when a person's run that may be dueled stands, it is the person's duel for the day, as now. A person's own run, and a run whose owner turned it off or is blocked, are never offered, as now.
- A visitor has the Daily without the duel, as now, and may type it beside the same pacer.
- **The week.** The competing plan makes the Weekly a competition with a page of its own (its release 7). This plan adds only the marks of 7.3 to its standings. One person in it sees their own row, the marks, and how many of its texts they have typed.

### 7.6 Your own earlier run

- Where the service or the browser keeps a run of the person's own near their present speed, it may take a seat: "You, December 20", with the clock sign. It is a true run, played back from its own keys.
- It is the truest company there is, and the research on racing one's own best agrees. It comes after a recording and before a pacer.
- **The sparring rival is not this.** It is a speed worked out from the person's runs, a little above or below by the week, not a run. By this plan's own kinds it is a pacer, and it takes the pacer's sign: Moss, at that speed.

### 7.7 A week's goal for everyone, if the owner wishes

- One true count: the words everyone typed this week, against last week's. The fire at the foot of the page could stand a little higher as it is met.
- It needs no made-up people at any size, and one person can move it.
- It touches the footer and the page of totals, and it shows how busy the site is. It is the owner's to decide (section 20).

### 7.8 The window of recordings

- Today a recording is drawn from runs posted in the last 30 days (`live/now.ts`, `live/guest-race.ts`). On a young site that is thin at both ends of the range.
- **The change.** Look in the last 30 days first. Where fewer than three recordings near the person's speed are found, look in the last year. The date on each recording, which the racing plan adds, says how old it is.
- The switches stay as they are: Post my runs to the boards, Let visitors race my recordings, Let others duel my daily run, and blocks.
- **The sentence that changes**, in the guide's page on Race now: "Any run posted to a leaderboard in the last 30 days" becomes "Any run posted to a leaderboard in the last year". The privacy page gives no number of days for a recording, and need not change for this.
- **The sentence that comes in**, on the privacy page under Race now: "Where no recording is near your speed, the site fills the seat itself, marked Pacer. A pacer is made in your browser, and nothing about it is sent. Your own run beside it is kept as a practice run is." The page's ceiling is not raised: a sentence is shortened for it.
- **Sentences in the guide that turn false and change in the same commit:** in Race now, "Each other seat is a recording", "the race is kept and counted", and "counts as any live race does".

## 8. The rule of stepping aside

One rule, counted each time from what is there. Nobody switches it off, and nothing has to be watched.

1. **Seats are filled in this order:** a person here now; a person here now who began earlier; a recording near the person's speed, from 30 days and then a year; the person's own earlier run; a pacer.
2. **A pacer takes a seat only if it is still empty after everything above it,** and never more than three of them. A race keeps the seats it has today: four in Race now, eight in the daily race.
3. **A pacer sits only where one person races.** With two people in a room there is no pacer.
4. **A room a person made holds people only.** The one exception is a class's or a family's race, where a recording of a stranger may not sit, and the room names its pacers to everyone.
5. **A mark stands on a board of fewer than 30 people,** by the board's own count of people, and on no other.
6. **The day's mark runs beside the day's text whenever the person wants it.** It takes nothing from the duel, so it has nothing to give back.
7. **The crew gives a seat to any person who asks for it before the start.**
8. **By choice, always.** The Pacers page, and Crew in a game a person starts alone, are there at any size of site, since a person asked for them.

## 9. What a run beside one counts for

| | With a person in the race | Recordings alone, or nobody, today | Pacers alone, or crew |
|---|---|---|---|
| The person's stats, their best, XP, the day's goal, missions that count typing | Yes | Yes | Yes |
| The mission "Finish a ranked run, a duel, or a race" | Yes | Yes | No |
| A board | No race writes one | No | No |
| The rating | Yes | Yes | No |
| The league | Through the rating | Through the rating | No |
| Coins for a race | Yes | Yes | No: what a practice test earns |
| Achievements for live races | Yes | Yes | No |
| A place | Yes | Among recordings, and "won" is marked, in the browser; the service stores the person as 1st | None, anywhere |
| A win, or a record against somebody | Yes, in a duel | No | No |
| History | Live races | Live races | Its own line, apart |

- **How that is made true.** A race is marked in the browser as live for every race today (`pages/practice-boot.js`), and that mark feeds the coins, the achievements, and the heading in Stats. A race with pacers alone gets a mark of its own there and in the recorder, and is never sent to the service as a race. GC1 lists the files.
- The run is the person's own typing, and it is saved as a practice run is, with the pacers' names and speeds and the seed, so that it can be watched again.
- A game with crew counts as it does today: for time, for the day's games, and for the game's own best; on no board.
- **A finding for the racing and competing sessions.** A signed-in race against recordings alone, or against nobody at all, is today a rated race and a live race, the room stores its one person as 1st, and the browser marks it won (`live/routes.ts`, `live/room.ts`, `engine/places.js`). The rating is fair: the run is the person's own, on a rated text, replayed by the service. The stored place, the win, and the name Live race are not, by the racing plan's own decision 6. Section 20 asks.

## 10. A child's place, a class, and a family

- **What is closed stays closed.** A child's place has no boards, strangers, friends, chat, sharing, answers from a model, or giving. Race is among the pages it leaves out, and so are a live race and a room by their addresses (`_data/childAway.js`). Releases GC1 to GC6 put nothing there: every page they touch is closed in a child's place.
- **No class's or family's race exists in the code.** The racing plan says a child's place may make and join only its family's and its class's races, and that is a plan, not yet a page. GC7 is built only when those rooms are, and only on the owner's answer to question 8.
- **Then, the empty seats are pacers.** A recording there would be a stranger's run. A pacer is nobody: it is made on that computer and sends nothing, so the account service is still told nothing of the child.
- **This is where the cast helps most.** A class of two pupils cannot make a race that looks like one, and a child at home has nobody of their speed. Acorn types at 10 to 30 wpm, which few recordings on a young site do.
- **A child alone racing a pacer** would need a page opened in a child's place. That is a rule to bend, and it is asked in question 8, not assumed.
- **A teacher** sets the pacers' speeds for a class's race, or leaves them at each pupil's own. A pupil never sees another pupil's speed set against a pacer.
- **Words.** "Only your family and the pacers race here."

## 11. The rules it keeps

- **No made-up people.** Four kinds, each signed and named (section 2). A gate holds it (section 14).
- **No false records.** Section 9, and the construction of 6.5.
- **Counts of people count people.** Section 2.
- **Free, and accounts lock nothing.** Everything here works signed out; the climb is kept in the browser.
- **Everything starts on, with a switch.** One switch, in Settings under Racing: Fill empty seats with pacers. Off, an empty seat stays empty. Pace marks follow it. The privacy page says where it is.
- **Every sentence true in both builds.** With accounts off there is no Race page, no recording, and no room. The Pacers page is built in both, and its sentences speak of pacers alone. Pace marks need a board, so they are in the accounts build only.
- **One black button.** Every board keeps one: Again at a finish, Race on the Pacers page, Start in a room.
- **Text is never cut off.** A lane's name and its tag wrap onto a second line at 390, as the boards show.
- **Icons are our own.** One new icon, drawn by the family's pen to its standard: the icon of the Pacers page's address and of no other address.
- **Games.** The cast in a seat is a picture. Where a stage lets the player's own gorilla act, whether the cast may act there too is asked in section 20.
- **The repository names no person.** The cast's names are plain words of the ground, and `public-clean` passes them. The sources in section 18 are given by title and place of printing.
- **Never copy.** The typist is written fresh. Its model comes from published studies and from no other site's code.
- **The word filter.** A pacer types the race's own text. It says nothing.

## 12. Data and privacy

- A pacer keeps nothing and sends nothing. A race with pacers is saved as the person's own practice run is.
- The mark a person is on in the climb: one number, in the browser; with an account, one number among their settings, deleted with the account.
- No table is added by any release here.
- The window of recordings (7.8) reads rows the service already keeps, under the switches they already have.
- The privacy page gains the sentence of 7.8 and the place of the switch of section 11. The guide gains one page, Pacers and crew, and loses the dead end's line from Race now.

## 13. What it costs

- **Words.** New strings, counted as `npm run words` counts them: Pacer; Crew; Pacers; the screen reader's "run by the site"; "Nobody else is racing now."; "You passed {name} at {speed}."; "Next, {speed}."; the line of what a pacer gives; the pace mark's line for a screen reader; "{n} wpm to the mark at {speed}."; "The day's mark"; "Only you see this."; "Your climb"; the family's line; the switch and its line; six manners. About 95 words in about 20 strings. The six names are content, as the names of items are.
- **Words taken out.** "There is no recording to race just now" and its second sentence; "Played by the game"; "Seat {n}"; "Sparring rival" and its lines; the two lines of Today's duel with nobody in it; "Nobody can be paired with you yet. I look every hour."; and the lines of the pages folded in 3.6 while they are folded. The ceiling only goes down, so each release measures first and ships only when it takes out as much as it puts in. Where it cannot, a manner's line goes before a rule's line does.
- **Controls.** Race now: none added. A finish: none added. A board: none. The Pacers page: a speed, a choice of six, one button. Settings: one switch.
- **Calm.** Each page's ceiling holds: a pacer's lane is a lane that was already there, empty.
- **Bytes and frames.** Section 6.4.
- **The service.** GC1 takes a room and its queries away from a race of one person with no recording. GC6 adds one read to a Race now that found fewer than three recordings. GC7 adds the pacers' names to a class's or a family's room.

## 14. The checks that will hold it

A new gate, `npm run company`, with four parts, and tests beside the code.

1. **Every seat is signed.** In a served build, with made-up accounts, it opens each place a racer or a seat shows (lobby, lane, road, finish, replay, video's frames, history, the end card of a game) and fails if a pacer or a crew member is drawn without its sign and its word, or without its sentence for a screen reader.
2. **Only the keyboard's recording is ever sent.** It fails if the module that encodes a run is handed anything but what the recorder made from the person's keys, and if the pacers' module gives out anything finer than its five places a second.

3. **Counts count people.** It fails if a count of people or a place on any of those pages changes when pacers are added to the fixture.
4. **The rule of section 8.** Unit tests of the one function that fills seats: with 0, 1, 2, and 3 recordings; with a person arriving before and after the start; in a made room; in a class's race.

And beside the code:

- The trial's checks become the typist's unit tests, with one more: for a fixed text and seed, a sum of the pace is the same number in every browser the gates run.
- `screen-reader`, `no-cut`, `one-button`, `calm`, `words`, `voice`, `public-clean`, `privacy` for the new sentence, `anchors` for the folded pages, `typing-perf` and `race-road` with pacers in the seats, and `live` with one browser and no recording.
- Both builds. With accounts off, the race with pacers is the only race there is.

## 15. The releases, in order

Each is worth having alone. Sizes: S is a day, M two to three. Each names the session whose work it touches; that session, or the coordinating one, writes there, and this plan writes to none of them.

**The first, named: GC1, No dead end.** It is the smallest release that ends the dead end in Race now and on the open track. A person who presses Race now, signed in or not, at any speed, in any language the race has, gets a race at once: recordings where there are any, and pacers on the road in the seats left. On the open track nothing changes for two people who meet; a person who meets nobody is no longer alone on it.

| Release | What a person gains | Size | Touches | The service |
|---|---|---|---|---|
| **GC1. No dead end** | Race now always has a race. Moss and Lichen, and a third where three seats are empty, on the road, signed. The finish with no place, and what was passed. The run counts as practice | M | Racing: `pages/live-run.js`, `live/solo-race.js`, `live/track.js`, `live/road-track.js`, `live/race-frames.js`, `live/race-results.js`, `engine/places.js`, `engine/race-coins.js`, `pages/practice-boot.js`, `engine/session-recorder.js`, `stats/reports-view.js`. The icons, for one. The guide's Race now. The privacy page's sentence | `live/now.ts`: no room for a race with no recording and nobody. `live/guest-race.ts`: a text in place of the refusal. No migration |
| **GC2. The cast, and the climb** | The Pacers page with a stage for each of the six; the climb drawn as a path; Moss at a speed of one's choosing; Watch for a race with pacers. In both builds | M | Racing; the body, for six fixed characters; Stats, for one figure; `live/replay-plan.js`, `live/replay-view.js` | With an account, one number among the settings |
| **GC3. Crew** | A face, a name, and one word on every seat the game plays, in the three games together and on their end card. All Hands' "played by the game" becomes the same word | S | Games together: `pages/play-together-page.js`, `together/end-card.js`; the crew game: `games/crew-words.js` | None |
| **GC4. Pace marks** | Lines to pass on a board of fewer than 30 people, by the board's own count, never by the rows shown | S | Competing: `pages/leaderboards-boot.js` and the boards that share its rows | None |
| **GC5. The day's mark** | The day's ranked run and the Daily typed beside a pacer. Marks in the Weekly's standings. The sparring rival signed as a pacer | S | Competing; `pages/duel-run.js`, `pages/open-duel-page.js`, `engine/pace-caret.js`, `social/rival.js` | None |
| **GC6. Your own earlier run; the wider window** | "You, December 20" in a seat. Recordings from a year where 30 days are thin | S | Racing: `live/now.ts`, `live/guest-race.ts`; the guide's sentence | One read more when fewer than three are found |
| **GC7. A class and a family** | Pacers in the seats of a class's and a family's race | M | The racing plan's rooms for a class and a family, which are not built; groups, classes, families | The room names its pacers. Waits for question 8 |
| **GC8. Thin pages folded** | The pages of 3.6 leave the menus until their number is met, and come back by themselves | S | Competing, which closes some of them anyway; camps; friends | One count a day for each, in the hourly sweep |
| **GC9. Other languages and layouts** | The hand types each language and layout as it should | M | Languages; word lists, for two tables a language at build time | None |
| **GC10. The week's goal** | One true count for everyone, if the owner says yes | M | The footer; totals; this season's book, which is the same kind of thing | One read, cached |

**The order's reason.** GC1 mends a dead end and a silence at both ends of the range. GC2 makes the company worth choosing and gives the reason to return. GC3 and GC4 are small and touch other sessions lightly. GC5 and GC6 fill the two pages that are emptiest. GC7 waits for rooms that are not built and for an answer. GC8 follows the competing plan's own closing of pages.

**What may break.** GC1: a page from before the release meets a Race now's answer with no room in it; the answer must keep the shape an old page reads, and send an old page the room it expects until it is gone from use. GC1: the first key and every key stay inside the `race-road` limits with pacers on the road. GC1: a race with a recording and a pacer is still a room's race and still counts as today; only a race with pacers alone changes. GC3: the gates of each game pin the old words. GC6: an old recording of a person who has since blocked the racer; the block is read at the time of the race, as now.

## 16. What a cheat would try

| What | Why it fails |
|---|---|
| To post a pacer's run | Section 6.5: no ticket, no seat, no account, and nothing given out that a log could be made from |
| To race pacers for coins or rating | They give neither, and such a race is never sent to the service |
| To climb with a script | The climb is the person's alone and earns nothing |
| To pass as the site | A codename is made by the site and cannot be one word; the sign is drawn by the page from the kind of seat, never from a name |
| To fill a competition with pacers | A pacer is in no competition. A mark is a line |

## 17. Left out, and why

- **A pacer in a bracket, a relay, a duel, or a league.** Each is a record between people.
- **A pacer that learns the person's weak keys and plays to them.** The adaptive training does that work, openly.
- **A pacer that speaks, or has a page.** It would look like a person.
- **A pacer that slows down to let the person win, or speeds up to beat them.** Its speed is on its label before the start and is kept to the end.
- **Made-up rows on a board, or made-up numbers of people.** Never.
- **Hiding that a seat is a pacer's until the finish.** The research says it would please more. It would also be a lie.

## 18. Sources

How much was seen is marked. Read: the page itself. Abstract: its abstract. Summary: an account of it in a search result or another paper. The hosts of most papers could not be reached from the planning container, and no refusal was worked round.

**Typing**

- "Observations on Typing from 136 Million Keystrokes", CHI 2018, doi:10.1145/3173574.3174220. Summary. Online volunteers averaged about 52 wpm and about 239 ms between keys; faster typists made fewer mistakes and pressed the next key before lifting the last more often.
- "How We Type: Movement Strategies and Performance in Everyday Typing", CHI 2016. Abstract. Self-taught typists with fewer fingers can match trained ones; a steady map from finger to key goes with speed.
- "Perceptual, cognitive, and motoric aspects of transcription typing", Psychological Bulletin 99(3), 1986. Summary. Pairs on opposite hands are quicker; a word's first key waits; a pause follows a mistake; timing grows evener with skill.
- Work on the shape of gaps in keystroke logs, 2018 and 2021 (doi:10.1007/s11145-021-10203-z). Summary. The shape is skewed and not settled; a mix of fluent and hesitant gaps is argued.
- A usability study of pupils' typing for a national writing test, 2015. Summary. About 12 wpm in the fourth year of school and 30 in the eighth.
- "A deliberate practice account of typing proficiency in everyday typists", Journal of Experimental Psychology: Applied, 2007. Abstract.

**Pacing**

- "Describing and understanding pacing strategies during athletic competition", Sports Medicine 38(3), 2008. Abstract.
- "Effects of deception on exercise performance: implications for determinants of fatigue in humans", Medicine and Science in Sports and Exercise 44, 2012. Abstract. Riders beside a figure of their own best, set two in a hundred faster without their knowing, went faster.
- A study of riders racing a rival that was their own best, Medicine and Science in Sports and Exercise 44(3), 2012. Summary.
- A study of a figure two in a hundred faster and a later ride alone, Journal of Science and Medicine in Sport 19(9), 2016. Abstract. No lasting gain.

**Learning**

- "Challenge point: a framework for conceptualizing the effects of various practice conditions in motor learning", Journal of Motor Behavior 36(2), 2004. Abstract.
- "The Eighty Five Percent Rule for optimal learning", Nature Communications 10, 2019. Abstract. Not evidence for typing, and not used as such.

**Partners and opponents**

- "Cyber buddy is better than no buddy", Games for Health Journal 3(2), 2014, doi:10.1089/g4h.2013.0088. Abstract.
- A study of partners of differing strength in exercise games. Summary.
- "Enjoying the possibility of defeat", Motivation and Emotion 39, 2015, doi:10.1007/s11031-014-9425-2. Abstract.
- "Playing online games against computer- vs. human-controlled opponents", Computers in Human Behavior 24(5), 2008, doi:10.1016/j.chb.2007.11.002. Abstract.

**Honesty, and small places**

- The European Union's law on artificial intelligence, article 50, on telling a person that they deal with a machine. Summary of the Commission's own page.
- California's Business and Professions Code, section 17941. Summary.
- The United Kingdom's code of design for children's services, standard 13, on nudging. Summary.
- "Toward a critical mass theory of interactive media", Communication Research 14(5), 1987. Abstract.
- "Starting New Online Communities", in Building Successful Online Communities, 2012. Summary.

## 19. The second reader

A second reader read the first form of this plan against the code and the limits, on December 26, 2026, and changed no file. Its findings, and what was done.

| Finding | Answer |
|---|---|
| The typist's output could be made into a postable log in about five lines; a rule of imports could not hold, since the race's page both sends and draws; and the mark in the times proved nothing | Right on all three. The module now gives out a place five times a second and no key (6.1, 6.5). The gate checks what is encoded, not what is imported (section 14). The mark is gone |
| "No rating, no coins, no place" could not be true with no change to the service: a room cannot tell a race with pacers from a race alone, and the browser marks every race as live | Right. A race with pacers alone makes no room and is never sent as a race; it has its own mark in the browser. GC1 names the files and the change to the service (6.4, section 9, section 15) |
| The day's mark could not be a duel: a duel is a row between two people, one a day, and needs an account; a black button already stands there | Right. The mark is the pace cursor with a body, beside the day's ranked run, and writes nothing (7.5) |
| Two people in a room would not see the same pacers | Right. A pacer sits only where one person races; a class's or a family's room names its pacers itself (6.4, section 8) |
| The sparring rival is a speed worked out, not a run, and "You, with its date" would name a made thing as a true run | Right. It is a pacer and is signed as one (7.6, 3.3) |
| With accounts off there is no Race page for a race with pacers | Right. The Pacers page is built in both builds (7.2, section 11) |
| No class's or family's race exists in code, and Race, a live race, and a room are all closed in a child's place | Right. GC7 waits for those rooms and for question 8 (section 10) |
| Sentences in the guide turn false; the privacy sentence said nothing is kept, though the run is | Right. Listed and reworded (7.8) |
| The finish places every row with a number and a recording by speed; "won" is already marked against recordings; a replay plays logs only | Right. Named as changes, with their files (7.1, section 9, section 15) |
| A race has up to eight seats, not four; the signs' names in code are `history` and `radio`; a pacer needs a flag of its own; one mission was unplaced; All Hands has its own "played by the game"; a friends view counts its rows, not the board's people | Right. Each is mended where it stood (sections 2, 8, 9, 15) |
| The trial applied one risk to every key, modeled no late start, and printed more checks than the plan counted | Right. Mended, and the table is the trial's present output (6.3) |
| Not in the walk: this season's book, the feedback board, reviews, the thanks wall, chat, the wishlist | Added (3.4). The season's book is a shared goal already, and question 10 says so |
| The owner's words about the size of the site were quoted on a public page | Reworded at the head |

The reader confirmed against the code: the four places where the site plays a seat today, the dead end, the 30 days and the bands of speed, that each racer's clock is their own, that a pace fits the lane the page keeps for a recording, the board's own count of people, the guide's and the privacy page's sentences, and the trial's figures. It did not check that the road takes eight racers, or which boards are measured in speed.

## 20. Questions for the owner

Each with a reason and the answer recommended.

1. **Two words and one sign: Pacer in a race, Crew in a game.** One word each translates cleanly, and one sign ties them. Recommended: yes.
2. **One cast for the whole site: Moss, Thistle, Pebble, Bramble, Acorn, and Lichen.** Three of them are in All Hands now. Recommended: yes.
3. **A race with pacers alone counts as practice counts, and for nothing else** (section 9). Recommended: yes.
4. **A race against recordings alone, or against nobody.** Today it is rated, it is a live race for coins and achievements, the person is stored as 1st, and the browser marks it won. Recommended: keep the rating, since the run is true and replayed; store no place and mark no win where no person raced; count it as a race, not a live race, from the day of the change, and leave what was earned.
5. **The window of recordings: a year where 30 days give fewer than three.** A true run a year old is better company than a pacer, and its date says its age. Recommended: yes.
6. **Marks at 20, 40, 60, 80, and 100 on a board of fewer than 30 people.** Recommended: yes.
7. **One switch for all of it, starting on.** Recommended: yes.
8. **A rule to bend: pacers in a child's place.** Race is closed there today, and no class's or family's race is built. A pacer is no stranger and sends nothing, and it may be the best company a child can have. Two parts: pacers in the seats of a class's and a family's race when those rooms are built; and one page where a child alone races pacers and their own earlier runs, and nothing else. Recommended: yes to both, each as its own release, with the families' session.
9. **A rule to widen: the cast acting on a stage.** The player's own gorilla may act in the redrawn games and at the fire. On the road of a race, other racers already drive in their own characters, and a pacer would drive as they do. May a crew member act in Keep the Fire as the player's gorilla does, never over the text and never with motion off? Recommended: yes for the road and for Keep the Fire; each game's session decides the rest.
10. **The week's goal for everyone** (7.7). This season's book is already a goal the whole site shares, and the page of totals already shows such counts. Recommended: later, and only if the season's book proves too slow a goal to feel.
