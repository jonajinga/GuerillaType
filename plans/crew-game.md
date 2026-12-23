# The crew game

December 23, 2026. The owner asked for a typing game about a crew that keeps a failing machine going by calling orders to one another, in the site's own gorilla theme, to play alone and together, and asked that it be the best of its kind.

This plan is the answer. Nothing in it is built in the site. The trial that can be played, the boards and the sounds are a private page the owner holds; the trial's code is in `notes/boards/crew-game/`, out of the build, written so that the build can start from it. "The crew game" is a working title. The name is decision 1.

## 1. The idea, and what is ours

The idea taken: every person holds a panel of oddly named controls, the orders a person is handed are mostly for controls on someone else's panel, and the crew must get each order to its holder against a clock while the craft comes apart. Only that is taken. The name, the setting, every control, every word, the drawings, the sounds and the rules below were made here.

## 2. The central problem: typing is the calling

Such a game is carried by voices in one room. Here people sit at keyboards, often apart, the site passes no free text between people, and there is no voice. Four answers were drawn up. Two were built into the rules and can be switched between in the trial; all four were played by scripted typists (section 11), and one reviewer was asked only to say what is dull.

**A. The open line (chosen).** The person who holds an order types it, and the letters reach the crew's line as they are typed. A wrong key is lost to the wind: that letter shows to everyone else as a gap. A call finished with no letter lost rings the control, which is then marked on its holder's panel with the setting wanted. A call that lost a letter rings nothing, and the crew must read it. The holder works the control by typing its name and the setting, and may do so at any moment, so a holder who reads a call as it comes can be done before the caller is.

Why it is the one:

- Care in typing is what the crew hears. A fast, careless caller sends "Open the j·m va·ve wide" and costs the crew a moment; a clean caller's control rings. This is the site's own subject, made into the fun of the game, and it is where the laughing comes from: the garbled call is ours for the misheard shout.
- No free text passes between people. What crosses the wire is an order's number, how many letters are typed, and which were lost. A person cannot write a word to another, so the site's rule holds without a filter.
- It leaves reading to do. The line shows calls for every panel, with nothing to say whose control a call is for, so a person reads while typing, which is the split of attention that makes the idea work.
- It works in one room. An order is done the moment its control stands at the setting wanted, called or not. People in a room will shout, and the holder who hears can work the control with nothing typed by the caller. Typing the call still pays, since a clean call rings and a shout can be missed, so a loud room is a quicker game and not a different one.

**B. The direct line (built, for comparison).** A call shows nowhere until it is finished and then marks the holder's control. It is the easiest to build and the dullest: nobody reads, a mistake costs only the caller's time, the caller and the holder each type alone, and shouting in a room does nothing because the control cannot serve the order before the call is in. The trial offers it beside A so the difference can be felt.

**C. Halves.** Each order is a line cut in two; the caller types the first half and only then may the holder type the second. Dropped on the numbers and for the reason the games plan dropped a live Word chain: while one types, the other waits.

**D. Symptoms.** The order names no control ("The tea is going cold"), and the crew must know which control answers it. It is not a way of calling and cannot stand alone, since a new person cannot play it. It is kept as spice for the last two legs, where a few orders are symptoms and each control's tile says what it cures.

## 3. The setting

Three were drawn. Each is a craft a crew keeps going on a mail run between camps, with nothing warlike in it.

1. **The Patchwork (recommended).** An airship sewn from tents and hammocks, with a basket for a gondola, a stovepipe and a mail sack. The danger is one thing a person reads at a glance, even in a strip 96 px tall above a phone's keyboard: how far the ship is above the treetops. It rises with each order worked and sinks when one runs out, patches flap loose as it fails, and a camp on a peak slides in as the leg ends. A wrong key "lost to the wind" needs no explaining on an airship.
2. **The Driftwood.** A river raft with a tent and a washing line; the water comes over the deck as the crew falls behind. Handsome, but the danger is a thin line of water, which reads less well small.
3. **Old Rattler.** A rattling supply truck on a mountain road, which sheds parts. The funniest still picture and the weakest stage: nothing in it moves up or down with how the crew is doing.

## 4. The rules

- **Seats.** One to eight. A seat is a person or is played by the game, and says which.
- **Panels.** Four controls a seat in the first two legs, five in the next two, six in the last. A control has a name of two plain words (the jam valve, the nap lever, the fog lamp) and two or three settings, and always stands at one of them.
- **The first key picks.** Every order begins with S, O, P or T (Set, Open, Pull, Turn and their like). No control's name does, and the names on one panel begin with different letters. So one key chooses between calling the order and working a control, as the first letter picks a word in the site's other games. Backspace lets go.
- **Orders.** A seat holds one order at a time. Most are for another seat's panel; about one in five is for its own. An order never asks for the setting a control already has, and is done when the control stands at the setting wanted. Each has a clock sized to the paces of the two seats it needs.
- **Height.** From 0, the treetops, to 100. The ship sinks a little all the time, rises with each order worked, and drops when an order runs out. At the treetops the run ends. It ends gently: the ship settles into the trees and the crew climbs down.
- **Legs.** A run is five legs, each a stretch of sky with something new, and a leg is made when the crew has worked the orders it needs. Each leg deals new panels. Morning valley: calling and working. The cloud bank: fog. Goose weather: all hands, and a swap. The long storm: near names, symptoms. Night landing: all of it.
- **All hands.** At moments fixed by the seed, a gust or a flock arrives, everything else waits, and every seat types the same short word (hold fast, duck, lean left). If everyone lands it the crew is in step and the ship rises; each seat that misses costs height. This is the event that hits everyone at once.
- **Fog.** For a stretch no call rings, however clean. The crew reads.
- **A swap.** A gust carries a control from one panel to another, and its new holder finds it there.
- **Pace.** Each seat has its own, the site's Pace. It sizes that seat's clocks and the weight of its score. A round never changes with how it is going.
- **Score.** Ten a letter for calls finished and controls worked, times the pace's weight. A crew's run also keeps the legs made and the height at the end.

The constants and what they were tuned to are in `notes/boards/crew-game/crew-rules.js` and section 11.

## 5. Alone

Playing alone is a game of its own. The person flies with three crew the game plays, each with a temperament that shows in how it types: one is steady, one is quick and loses letters to the wind, one is slow to wake, one is careful. They call orders that the person must read off the line, rough calls and all, and they work the controls the person calls for, late or early as their nature has it. The crew also call to one another; those calls go by on the line as things to read past, and cost nothing.

Why a person comes back:

- **The mail run.** Five legs with a best for each pace, and the highest pace at which the mail came in.
- **Today's run.** One seed a day, the same for everyone, the first run of the day counting, as the daily course of Typing Golf and the daily dispatch do. No streak; nothing is lost by staying away.
- **The crew.** Six crew in all, three on a run. A person chooses who flies, and a harder crew pays more.
- **The logbook.** Every control a person has worked is entered in a logbook of all of them, with the day it was first worked. It is a list of odd names that fills in, counted from the data.
- **One at a time.** For a person who cannot play against a clock, screen reader users among them: one order at a time, which waits, nothing sinks, every call is spoken whole, and the run keeps its legs and a best of its own.

## 6. Together

Two to eight people on the games' room that is already live (`workers/api/src/play`, `src/assets/js/together`), which today seats a raid of four and Tug of War.

- **Joining.** By link, a guest among them, as the raid has it. From a friend's ask. From a camp's page. Strangers by Play now, which needs an account, waits up to 20 seconds and then starts with the game in the empty seats; the games' room has no such queue yet, and section 9 says who builds it.
- **What each sees.** The same stage; a line of at most four calls, where calls for a person's own panel always have a place and the newest others fill the rest; the person's own order; the person's own panel. Nobody sees another's panel, and nothing says whose control a call is for.
- **A slow typist is needed, and a fast one is not bored.** Only the holder can work a control, so every seat is needed whatever its speed. Each seat's clocks follow its own pace. A fast seat's next order comes sooner, so it calls and works more in a minute and its score shows it, while a slow seat is never asked for more keys a second than its pace. Section 11 gives the idle time of each seat in a mixed crew.
- **Events for everyone.** All hands, fog, and swaps (section 4).
- **For two.** A mode of its own, not the game for four with seats missing: a larger share of orders are for a person's own panel, so "mine or yours" is the question a call asks, and panels are one control larger.
- **Words between people.** The site's set phrases, with a few added at the end of the list for this game ("Say again", "Mine", "Not mine", "On it"). No text field anywhere.
- **When someone drops.** As in the raid: the browser tries again for 30 seconds with its seat token, the game plays the seat meanwhile, and the seat is drawn dashed and marked "Reconnecting". Nobody loses a leg to another person's connection.
- **When someone leaves.** The game plays the seat to the end, marked "Played by the game". If the maker leaves, the room passes to the next seat.
- **The end card.** The crew's run (legs made, height, score), then a row for each seat: its mark, codename, pace, calls and clean calls, controls worked, and one of two marks, "Typed by a person" or "Played by the game".
- **A child's place** has none of this: no room, no link, no friends, no strangers, no phrases, no board, no sharing. `games/together` is already on the list in `src/_data/childAway.js`. A child plays alone with the game's crew, and Today's run there shows no one else's.

### Proof that a crew's run was typed

The games' room has no proof of typing today; it bounds each message and trusts the rest, which is enough while nothing is ranked. This game adds the proof the games plan described and never built, and the raid and Tug of War can take it up unchanged:

1. During the run the room checks each message against what a person can type: a call cannot grow faster than the races' limit, and a control cannot be worked sooner after its order was dealt than its letters allow.
2. When the run ends each browser posts its key log over HTTP, as a race does. The log is replayed against the seed: the same orders, the same letters, the same lost letters. A seat whose log replays gets the mark "Typed by a person". A seat whose log does not replay keeps its place in the picture and earns nothing.
3. A crew's run counts for a board only if every seat that was not played by the game replayed.

### Whether a board belongs

**Recommended: none across the site at first, and one board later for Today's run alone.** A board of crews invites made-up crews and makes a slow friend a burden, which is the opposite of the game. Each person keeps bests, a camp's week counts the runs, and Today's run alone gets a board (one run a person a day, logs replayed). A board for crews waits until the proof has run for a month, and decision 6 asks the owner.

## 7. Words and access

- **The words.** Controls are camp and household things given a flight job, named with a straight face. Every word is one a ten-year-old can spell, passes the word filter (`check-words.mjs` in the trial's folder runs the site's filter over every string), and the names on a panel are easy to tell apart until the fourth leg, where near pairs are dealt on purpose.
- **By keyboard alone.** The whole game is typing; the start screen, pause and end card are reached by Tab and work with Enter and Escape.
- **With a screen reader.** A live game with a line of rough calls cannot be played by ear at speed, and the page says so and names One at a time, which can: each order and each call for the person's panel is spoken whole, and nothing runs out.
- **With motion off.** The ship stands at its height and moves in steps; nothing bobs, drifts or streaks, and the crew is drawn as seat marks.
- **Without color.** A seat is a shape as well as a color. A rung control has a bell, a ring of ink and an arrow at the setting. A lost letter is a dot with a line under it.
- **Without sound.** Every sound has a mark on the screen; the bell is also drawn.
- **Sound.** Seventeen sounds made in code in the site's form (`crew-sounds.js`), starting on and low with the switch on the start screen: paper, a speaking tube, a hand bell, wood, canvas and wind. A quiet engine putter was made and is off; decision 8.
- **The stage** keeps a ground of its own and five colors, as the rule allows. Nothing more is asked for the stage.

### Rules this game would need loosened

Each is drawn both ways on the boards, and the trial switches between them.

1. **The mascot acts in a second game.** The rule lets the mascot act "at first only in Keep the Fire". The crew is the heart of this game: a gorilla at each window that leans in as its seat types and looks up when an order runs out. Without the word, each window shows the seat's shape instead; the game plays the same and loses its faces. Proposed wording: "The mascot may act in the crew game's stage as it does in Keep the Fire: never over the text, and not at all with reduced motion." **Recommended:** allow it.
2. **Several gorillas at once, with bandanas in seat colors.** Up to eight heads, each with a bandana in a color the art standard already fixes. This is within the standard as written (the bandana keeps its color), and is named here only because no page has yet shown eight at once.
3. **The start screen's count.** The together screens add a lobby. Its ceilings are new, not raised.

Nothing else is asked: no free text, no music, no flashing, no sixth stage color.

## 8. What it takes from what is built

The shared base exists. `GameRoom` stands on `SeatRoom` and `RoomBase`, and gives seats and seat tokens, the hello and the takeover, reconnection, away, blocks, the set phrases, the strikes for a noisy socket, the guest's token, camp rooms, friend asks and the alarm that clears a room. The browser has `together/net-room.js`, `local-room.js`, `acts.js`, `messages.js` and `say.js`, and the page `/games/together/`.

What the crew game adds to it, and what it changes:

| Part | Today | For the crew game |
|---|---|---|
| `GAMES` in `together/messages.js` | raid of 2 to 4, tug of 1 to 4 a side | `crew: { sizes: [2, 3, 4, 5, 6, 7, 8] }` |
| Messages a browser sends | hit, safe, paused, rally, heave | `call { o, n, x }` (the order, letters typed, letters lost as numbers), `work { c, s }` (a control and a setting), `land { e }` (an all-hands word) |
| A rules module for the room | `to`, `wake`, `soon`, `save`, `give` for raid and tug | the same five for crew, run from `crew-rules.js` unchanged, since the rules are pure |
| Relayed while typing | nothing; damage is batched every 900 ms | a call's progress, at most one message each 700 ms a seat |
| Proof | none | the key log and its replay (section 6), written for all three games |
| Seats above four in one crew | not drawn | the lobby and the end card at eight |
| Strangers | none | Play now, built once for every game in the room |

Agreed with the session planning Keep the Fire, Fireworks and Skyline Guard together (`plans/games-together.md`): see section 9.

## 9. The shared base, as agreed

(To be completed from the other session's answer.)

## 10. What the service needs

(Figures follow the simulator; see section 11.)

## 11. What was measured

(To be completed.)

## 12. Gates, ceilings and the rest

- `crew`, new: every mode played to its end at two sizes in both builds; the first key picks; a lost letter shows as a gap to another seat and a clean call rings; reduced motion; the live region; frame work under 4 ms at the 95th percentile; no text cut at 390 px with the keyboard up.
- `balance` gains the crew's rules: the share of runs made at 0.85, 1 and 1.15 of a pace stays inside the band written beside the rules, for crews of one, two, four and eight.
- `game-sounds` gains the seventeen.
- `games` gains the start screen: the rule line of at most 14 words, the pace, the sound switch.
- `together` and the Worker's tests gain the crew's messages, a seat that drops and returns, a leaver, a message past its bounds refused, a log that does not replay earning nothing, and the cost of a run of eight in `play-cost.test.ts`.
- `word-filter`, `voice`, `public-clean`, `no-cut`, `calm`, `icons`, `changelog`, `guide-coverage`, `achievements` for each release's words and pages.
- **Ceilings** (`npm run calm`), set once from the built pages and only lowered after: the game's page near Keep the Fire's (about 65 words and 16 first-screen controls at 390 px), and the lobby as a new page of its own.
- **Icon.** One of the family, for the game's address: a row of three at 24 px for the owner to choose from (a patched balloon; a speaking tube; a hand bell), one closed path, no other address's.
- **Guide.** One article, named for the game: what a key does, the line, a clean call, all hands, playing together, One at a time.
- **Achievements,** a group of eight, each exact: a first leg made; the mail brought in; a run with every call clean; ten controls worked before their calls were finished; in step at every all hands of a run; the mail brought in with a crew of eight people; the logbook half full; the logbook full. None for sharing.
- **Missions.** The game joins `GAMES` in `engine/missions.js`; new pool entries only from a new date.

## 13. Releases

S is a day or less of building, M two or three, L a week. Each is one release with its What's new entry and passes its gates in both builds. Nothing starts before the owner has played the trial and chosen.

| # | Release | Size | Needs |
|---|---|---|---|
| C1 | The game alone: legs 1 to 5, the three crew, pace, sounds, the stage, the end card; its gate, balance, icon, guide article, four achievements | L | decisions 1 to 4 |
| C2 | One at a time; Today's run; the logbook; four more achievements | M | C1 |
| C3 | Together for two to four by link, friends and camps, on the room as it stands: the messages, the room's rules, the lobby, the phrases, drops and leavers | L | C1 |
| C4 | Proof: the key log and its replay, for the crew game, the raid and Tug of War; the two marks on every end card | M | C3 |
| C5 | Crews of five to eight; the for-two mode's own panels | M | C3, the cost measured |
| C6 | Play now for strangers, for every game in the room | M | C4, decision 5 |
| C7 | The board for Today's run | S | C4, decision 6 |

## 14. Decisions open

(To be completed, each with a recommended answer.)

## 15. Not verified

(To be completed.)
