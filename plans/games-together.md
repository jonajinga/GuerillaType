# Games together: one base, and three more games on it

December 23, 2026. The owner, after asking how Keep the Fire could be played together: "id like to run down how we can make fireworks and guard multiplayer as well".

This plan answers for all three, Keep the Fire, Fireworks and Guard, on one shared base, so that the lobby, joining, leaving, friends and strangers, the end card and the proof of a run are built once. Nothing in it is built. The boards are on the same private page as Keep the Fire's, and their source is `notes/boards/keep-the-fire/`. It stays out of the build.

It rests on `plans/games.md`, section 7, which built the room, and on `plans/keep-the-fire.md`, section 6, which holds Keep the Fire's three shapes in full. The plan for the crew game (`plans/crew-game.md`, by another session) uses the same base and refers to the releases named T1 to T4 here; it adds only its own game.

## The order (the owner, December 25, 2026)

Asked which live games can be played by several people, the owner was given an order and said: "yes, set that order and plan the golf match". The work begins after December 26, 2026, 3:00 UTC.

1. **The base:** T3, T1, and T4 (section 8). Everything after needs it.
2. **All Hands,** for two to four by link, friends, and camps (C3 of `plans/crew-game.md`). It is the one game that is better with others than alone.
3. **Keep the Fire:** one fire, side by side (F1).
4. **Fireworks:** one show (F2).
5. **Skyline Guard:** one city (F3).
6. **Typing Golf:** a match, planned next in `plans/golf-match.md`, with boards for the owner before anything is built.

After those, and planned with short sketches only: Star Shooter and Punctuation Storm for two to four against one sky; Catch the Word with two baskets under one orchard; and Ciphers for two, after its trial on paper. Star by Star, World by World, and Coming to Light stay as they are, each a story at one's own pace.

Friends, links, and camps first, and strangers later (T2, behind its switch). A child's place has none of it. Nothing played together is on a board.

## 1. What is there now

Boss raid and Tug of War are live, in one room.

- **The service:** `RoomBase`, `SeatRoom` and `GameRoom` in `workers/api/src/play/`. The room is a referee: it works from a seed and a start time, runs no tick, and wakes for a message or an alarm. Its state is in its own storage.
- **The browser:** `together/net-room.js`, `local-room.js` (the same room with nobody else in it), `acts.js` (what a message does to a game's rules, one table for both), `messages.js`, `say.js`, and the one page, `/games/together/`.
- **A game is** an entry in `GAMES` (its sizes and sides), a rules module, and its message kinds.
- **It already has:** seats and seat tokens; a link, with guests; a friend's ask; a camp's room; each seat's own pace; ready marks; a maker who starts, and whose place passes on; 30 seconds to come back to a seat, which the game plays meanwhile and to the end if the person is gone; ten set phrases sent by number; blocks; four messages a second with a burst of twelve; and the day's limits (`play/limits.ts`: 250 rooms and 330 rounds for the site, 30 and 100 for a person).
- **It does not have:** a way in for strangers; a proof that a person typed a seat (a round's claims are bounded, never played again); a limit that knows a round may be longer than three and a half minutes.

A child's place has none of it: `src/_data/childAway.js` leaves out `/games/together/`. Nothing here changes that.

## 2. The base, built once

Four releases, each small. Every game in the room gains from each.

**T1. The round's proof.** When a round ends, each browser posts its seat's key log to the room, as a race posts its run. The room plays it again on the game's rules and compares the result with what it took from that seat's messages. A seat whose log replays to that is marked "Typed by a person". A seat the game played is marked "Played by the game". A seat whose log does not replay keeps its place in the picture, is marked as the game's, and earns nothing. The replay runs inside the room, which has far more time for one request than the service's plain requests do. A log is a few kilobytes, well past the 256 bytes a socket message may carry, which is why it goes by a request.

As built (December 26, 2026), and agreed with the crew game's session:

- The function is `replay(round, seat, log)`, not `replay(seed, seat, keys)`. In a game with a shared place, one seat's keys cannot be played again from the seed alone: what it was offered depends on what the others took. So the game's rules hand the room `round()` at the end, which holds the seed, each seat's pace, and whatever the others did that the replay needs, and the room keeps it without reading it. `together/acts.js` holds the three parts a game gives: `part(rules, seat)`, `replay(round, seat, log)`, and an optional `same(a, b)`.
- A log is `together/keylog.js`: `[t, ch]` for each key, `t` in whole ms on the room's clock, the same module in the browser and the room. At most 64 KB and 20,000 keys.
- The request is `POST /play/room/<code>/proof { seat, round, keys }`, by the seat's own token, once a seat a round. The room answers with the seat's mark and tells everyone with a `marks` message.
- An `act` may answer with a small object, which the room sends to every seat, the sender too, with its own time (`did`). A game whose seats must apply each other's keys in one order uses it.
- A room taken out of memory in mid-round has lost part of what it took. Its seats are never marked, and the card says nothing of them.
- **Boss raid and Tug of War have no proof** (the coordinating session, in the owner's place, December 26, 2026). Neither has a board or gives anything by its score, and both draw their words in the browser, so a proof for them would mean a key log in each page for nothing that rests on it. The proof is for games made on the base from now on; its first user is a small made-up game in the Worker's tests. If a board for either is ever wanted, that release brings the log.

**T2. Play now, for strangers.** One button in the lobby. It needs an account, waits up to 20 seconds for others near the same pace, and then starts with the game in the open seats. It is made as Race now is (`live/now.ts`), with one small table of rooms that are waiting. It is behind a switch and stays off until the owner says (decision 3).

**T3. A round's limits, by game.** `ROUND_MS` and `ROUND_MESSAGES` were one figure for every game. As built, a game states how many rounds one of its own counts as (`counts` in `GAMES`); that many are counted against the day when it starts, and they pay for that many times the length and the messages, and `play-cost.test.ts` does the sum for every game at every size, as it does now for two. The crew game's run is about six minutes and relays more, and its plan gives its measured figures.

**T4. One end card.** One frame for every game: each seat's mark and name, its pace, its part in the round, and who typed it. It holds up to eight seats, and wraps. Then the round's own line, and "Again, together". A round played together is on no board, and the card says so.

**The lobby stays one page.** `/games/together/` gains the three games in its list and nothing else. A game's own page carries one link to it.

**Set phrases.** A few for each game, added at the end of `SAYS`, whose order never changes once released. Whichever game ships first adds its phrases first.

## 3. One pattern for all three

The first shape of each game is the same idea, and that is what makes one base enough.

1. **A part of one's own, sized to one's own pace.** A side of the wood, a line of the sentence, two towers of the skyline. Each person has a full job, whatever their speed.
2. **A place where anyone may help.** Inside the ring; in the volley; below the line. Helping is a choice that costs attention on one's own part.
3. **What is at stake is shared.** One stack of logs, one volley, one city.
4. **A round laid out from the seed.** What comes, when, for whom and with which word is settled before the first key, so every browser and the room agree with no tick, and the proof can play it again.

Because of 4, the room needs only three kinds of message from any of the three games: a word done, a choice made (a card, a set-off), and a key that clears several things at once. One small module, `together/parts.js`, shares the round out by pace and marks a word someone has begun; each game's rules use it.

## 4. Keep the Fire

In full in `plans/keep-the-fire.md`, section 6. In short:

- **One fire, side by side.** The wood in sides, the ring for everyone, shared logs. **Recommended first.**
- **Two camps, two fires.** The same night at both, nothing thrown across.
- **A watch shared through the night.** One on watch, the others tending with clean lines. Tried by hand first.

### As built (F1, December 26, 2026)

One fire, side by side, is built: `games/fire-room-rules.js`, `together/fire.js`, and a seat for `games/fire.js`. What differs from the sketch above, and why:

- **The night is laid out wholly from the seed and each side's pace.** A creature's place is a function of its wave's start and the clock, so the room needs no tick and nothing is sent to move a creature. A wave's start is set when the wave before it ends.
- **Three messages:** a word begun (`mine`), a word done (`word`), and the flare. There is no message for gnats or cards, since the first release has neither.
- **Left out of the first release:** the cards between waves (since built, below), the gnats, and the Elder. Each is a shared thing with rules of its own. The guide says a night with friends has no gnats and no Elder.
- **No proof yet.** The room knows no words (they are drawn in the browser from the common English list), so it cannot play a seat's keys again without a word list in the service. The end card names the game's seats and says nothing of the people's.
- **Two set phrases, not four:** "Help in the ring." and "Use the flare." A side goes by the seat, so "I take the left." and "I take the right." would not be true to the game.
- **A seat the game plays** loses no log of its own and takes three in ten of a person's creatures far into the light, so that one person beside the game fares as two people do.
- **No one side can cost more than half the logs** (the coordinating session, in the owner's place, December 26, 2026: a slow person beside a quick one must have something to do, and the fire must never go out by their fault alone). Past half, a creature of that side that reaches the fire is burned away and takes nothing.
- **A person who stops typing counts as away** (the same session, the same day): 20 seconds with no word begun or done while a word of theirs is in the light. Nothing new starts from their side and nothing more is lost to it until they type again.
- **Balance** is held by `keep-the-fire`, part 16, with a scripted party whose keys come at uneven gaps: two people at their own paces see dawn in 73 to 90 nights of 100 at every pace; a person at 25 beside one at 100 in 77. A night turns sharply on speed, as the game alone does.
- **Four quick seats, measured** (the same decision's test): at 60, 80, 100 and 120 wpm one key in 227 goes to a word its typist did not mean, against a bar of one in 50, so the woods are not thinned and four seats stand. Two words in the light begin alike at 8 first keys in 100; a key takes the seat's own word first, then the one nearer the fire. Hands must still say how four feels on a phone.
- **The cards between waves** (F1b's first part, built): three in each rest, the same three to every seat. One card each; a card for the fire goes to the first who finishes its word and helps everyone; `ember` is its taker's. Five cards: kindle, flare, wider, steady and ember. Each is gentle: a party that takes every card it can is about a twentieth quicker for it, since a night turns sharply on speed. The rest is ten seconds and ends early once each person has a card. The room still keeps no clock: wider and steady change only the waves that begin after them.
- **Still to come in F1b:** the gnats and the Elder at the last wave, and with them sweep and split; focus; and the proof, with the common words in the service. Planned, not built.

## 5. Fireworks

Fireworks cannot be lost, and its skill is the gap between words and the choice to hold a volley or set it off. Together, both get better. The shapes suit the endless show that is drawn and waits for the owner's word, whose measure is a crowd.

### Shape A. One show

Two to four people, one sky.

- **What each person sees.** The same sky. Their own line large at the foot, and each partner's line small above it, with how far along it is. Every rocket has its launcher's color.
- **How words are shared out.** Each sentence is cut into lines, one for each person, sized to that person's pace so that all of them end at about the same moment. Everyone types at once. Nobody waits for a turn, which is what ended the live Word chain.
- **The volley is everyone's.** A rocket from anyone that bursts while the last burst still hangs joins the volley. With three people the bursts come often, so a volley can be held far longer than one person could hold it: a show none could make alone. When every person lands a clean word inside one burst's hanging time, the next burst is one of rings, a ring in each color.
- **The choice is shared too.** Anyone may set the volley off. A dud by anyone lapses it. Two set phrases carry the talk: "Hold." and "Set it off."
- **Unequal speeds.** A rocket is weighted by its launcher's pace, and a burst hangs for as long as its launcher's next word should take, so a slow typist's rocket holds the volley as well as a quick one's. Each seat sets its own pace.
- **When someone leaves or is slow.** The game types a seat that has gone, cleanly and at its pace, and says so. A slow person's line simply ends later; the volley waits on the fuse, not on them.
- **In the endless show.** One crowd, held by everyone: it drifts away as it does alone, and each clean word from anyone brings some back, measured against the sum of the paces.
- **The service.** The room keeps the volley (how many, what is held, whose), what is banked, and the crowd. A browser sends a word landed, clean or not, and a set-off. The room works out a lapse from the last burst's moment and its hang, with two seconds of grace, as it does a raid's guard. About one message a word.
- **Doubt.** Whether three colors in one sky blur on a phone. The plan for Fireworks already doubted one.

### Shape B. Two shows across the harbor

Two sides of one to four, a bank each, and one crowd on the water between.

- **What each person sees.** Both banks, their own larger on a phone, and the boats.
- **How words are shared out.** Each side plays shape A among its own.
- **The crowd is the score.** The boats drift toward the bank whose words are cleaner for its own pace. Nothing is aimed at the other show: the only way to win the crowd is to type well.
- **Unequal speeds.** Nothing is declared. The first part moves no boat and measures each hand, as Tug of War's first heaves do, and each bank is then measured against its own hands. This is the lesson of Tug of War, where a declared speed could be falsely declared.
- **Leaving.** The game types the seat. A bank is never left empty.
- **The service.** The room runs two shows from one seed and keeps the boats.
- **Doubt.** Whether drawing a crowd is a contest a person can feel. It is the endless show's question as well.

### Shape C. Call and answer

Two people. Each sentence is two halves, and a half typed cleanly sends up half a shell; the two halves landing within a second of one another make one burst. It is the purest form of typing in step, and it is small: it would be a place within shape A, not a mode of its own.

**Recommended first: shape A.** It is the show the owner pictured, and with one person and the game in the other seats it is still a good show.

## 6. Guard

Guard is six towers along the ground and words that fall toward them in waves. A tower is lost when a word lands, and rises again in time. Its own strength is damage that can be seen and chosen between. It comes back as a game of its own, by another session, and these shapes are made to fit that game as it is: the same six places, the same waves.

### Shape A. One city

Two to four people, one skyline.

- **What each person sees.** The whole city. Their own towers are marked under the ground line with their seat's mark. A word falling toward their own towers is plain; a word falling toward a neighbor's is dim.
- **How words are shared out.** With two people, three towers each; with three, two each; with four, eight towers and two each. Each person's words come at their own pace.
- **Where anyone may help.** A dashed line crosses the sky a little above the rooftops. Below it a word is anyone's, whoever's tower it falls toward. So a neighbor in trouble is helped at the last moment, when it matters, and at a cost.
- **A fallen tower.** It rises in ten seconds, as now, or at once when a neighbor types its word, which only a neighbor can. It is the raid's rally, and the reason to watch the whole city.
- **Unequal speeds.** Each seat sets its own pace, which sizes the words that fall on its towers.
- **When someone leaves or is slow.** The game holds a seat that has gone. A slow person's words reach the line, where the others can take them.
- **The service.** The room keeps which towers stand and who caught what. A browser sends a word caught and a tower raised. A word landed is worked out from the laid-out round.
- **Doubt.** On a phone Guard shows at most three words. With three people that is one word each in view, which may be thin; two people on a phone may be the limit.

### Shape B. Two cities

Two sides of one to four, a city each, and the same storm on both.

- **What each person sees.** Their own city, and the other small beside it or above it.
- **What crosses.** Five clean words in a row send one word across. It is care that sends it, not speed, and the word that arrives is sized to the pace of whoever must type it. So a careful slow typist is as dangerous as a quick one, and nobody is buried.
- **Unequal speeds.** As Fireworks' harbor: nothing declared, the first wave measures each hand.
- **Leaving.** The game holds the seat.
- **The win.** More towers standing at the end; then the cleaner typing.
- **Doubt.** Sending trouble is the one unkind thing in these plans. If hands find it sour, the same shape without it is the fire's two camps.

### Shape C. Shifts

Half the people guard a wave while the other half rebuild, with plain lines typed cleanly that raise fallen towers; then they change over. It is the fire's shared watch in a city, and waits on what hands say of that.

**Recommended first: shape A.**

## 7. What the base costs in the account service

The day's allowances, as the platform's own pages give them: 100,000 requests to the rooms, with incoming socket messages counted twenty to one; 13,000 gigabyte-seconds of the rooms' running time; 100,000 rows written. The rooms may use half of each (`play/limits.ts`), and the races and the rest keep the other half.

A round's requests are its messages over twenty, one for each person joining, its alarms, and with T1 one more for each person's proof. The figures are estimates from each game's rules, made as `play-cost.test.ts` counts, and are not measurements. "Usual" is every seat a person at pace 50; "most" is every seat at pace 130.

| Game, one round | People | Messages in, usual and most | Requests, usual and most | Rows in the room | Queries to the database | Running time at most |
|---|---|---|---|---|---|---|
| Keep the Fire, a short night, 250 s | 2 | 380, 980 | 35, 65 | 30 | 10 | 32 GB-s |
| | 4 | 760, 1,960 | 58, 118 | 45 | 20 | 32 GB-s |
| | 8 | 1,520, 3,920 | 106, 226 | 75 | 40 | 32 GB-s |
| Fireworks, a show, 95 s | 2 | 160, 400 | 18, 30 | 15 | 10 | 12 GB-s |
| | 4 | 320, 800 | 30, 54 | 25 | 20 | 12 GB-s |
| | 8 | 640, 1,600 | 54, 102 | 40 | 40 | 12 GB-s |
| Guard, two minutes | 2 | 150, 380 | 20, 31 | 20 | 10 | 15 GB-s |
| | 4 | 300, 760 | 31, 54 | 30 | 20 | 15 GB-s |
| | 8 | 600, 1,520 | 54, 100 | 50 | 40 | 15 GB-s |

What the figures say:

- **Running time is by the round, not by the people.** A room that is awake for the whole of a round uses about an eighth of a gigabyte for its length, whoever is in it. It sleeps when nobody is typing.
- **Keep the Fire is the dear one,** because a night is long. A night for four at the top pace is at the ceiling the cost test holds a round to (115 requests), and a night for eight is past the 2,400 messages a room may hear in one round. T3 is therefore needed before the fire: a night counts as two rounds, and its room may hear twice the messages.
- **Counted that way, the day still fits.** The day's 330 rounds are then at most 165 nights. If every one were a night for eight at the top pace, that is about 37,000 requests and 5,300 gigabyte-seconds, under the half the rooms may use (50,000 and 6,500). The same sum for Fireworks or Guard is far smaller.
- **The database is hardly touched.** A round's state is in the room's own storage. The database is asked about three things a person joining (their seat, their friends and blocks, the day's count) and two a round. T2 adds one small table and a row for each room that waits.
- **The proof (T1)** adds one request a person a round and a few milliseconds of the room's time. It writes nothing to the database.
- **The service's size.** The three games' rules, and the words and sentences they need, are about 70 KB of source, beside what Boss raid and Tug of War already bring. The service's size after each release is read from its own deploy report and written into that release's notes; no figure is promised here.

## 8. Releases, in order

Each is one release with its What's new entry, worth having alone. The first of each game needs that game's round to be one that can be played again from its keys: for Keep the Fire that is release K5 of its own plan.

| # | Release | Size | Needs | Gates | Ceilings | Database |
|---|---|---|---|---|---|---|
| T1 | The round's proof, for games made on the base from now on | M | nothing | `play` and `play-cost` Worker tests, `together`, `rooms` | none | none |
| T3 | A round's limits, by game | S | nothing | `play-cost` | none | none |
| T4 | The one end card | S | T1 | `together`, `calm` (`together.json`), `voice` | `together.json`: `words` by the mark's few words, to be measured | none |
| F1 | Keep the Fire: one fire, side by side | L | K5, T1, T3 | `together`, `rooms`, `keep-the-fire`, `balance`, `play-cost` | `together.json`: `words` by about 14, `first` by 1 | none |
| F2 | Fireworks: one show | L | T1, and Fireworks' rules laid out from the seed | `together`, the Fireworks gate, `balance`, `play-cost`, `game-sounds` | `together.json`: about 14 and 1 again | none |
| F3 | Guard: one city | M | T1, and Guard as a game of its own, live | `together`, the Guard gate, `balance`, `play-cost` | `together.json`: about 14 and 1 again | none |
| T2 | Play now, for strangers, behind its switch | M | T1 | `play` Worker tests, `together`, `calm` | `together.json`: `first` by 1 | one small table of waiting rooms |
| F4 | Two camps, two shows, two cities | M each | F1, F2, F3 | as each | none | none |
| F5 | The shared watch and Guard's shifts, if hands liked the watch | M | F1 | as F1 | none | none |

Once a game's list in the lobby passes three, it is a list that opens and not a row of tabs, so the lobby gains games without gaining controls. That change comes with F1.

Neither F2 nor F3 edits the files the sessions rebuilding Fireworks' endless show and Guard have in hand; each begins after those are live, and asks those sessions first.

## 9. Decisions open

1. **One base, as it stands, with T1 to T4 added,** and no second room. **Recommended:** yes.
2. **The first shape of each game:** one fire, one show, one city. **Recommended:** yes, in that order.
3. **Strangers.** **Recommended:** friends, guests by link and camps first. T2 is built behind its switch and turned on when the rooms have been used for a month, as `plans/games.md` decided.
4. **Nothing played together is on a board.** **Recommended:** yes. With nothing ranked there is little to gain by cheating, and the proof is for the mark on the end card.
5. **Guard's two cities send a word across.** **Recommended:** try it by hand; drop the sending if it sours the game.
6. **A fire night counts as two rounds** against the day. **Recommended:** yes.
7. **The set phrases.** For the fire: "I take the left.", "I take the right.", "Help in the ring.", "Use the flare." For Fireworks: "Hold.", "Set it off." For Guard: "Help below the line.", "Raise mine." **Recommended:** as listed.

## 10. Not verified

- Every cost in section 7 is an estimate. The cost test measures each game when it is built, and its figures replace these.
- No shape here has been played by two people, on paper or otherwise.
- Guard as a game of its own was not yet pushed when this was written. Its shapes were drawn from Guard as it is on main, inside Catch the Word.
- Fireworks' endless show is drawn and not approved. Shape A's crowd depends on it.
- The service's size was not measured.
