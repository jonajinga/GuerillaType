# Games: the verdicts, the new games and playing together

December 22, 2026. The owner asked for every typing game to be evaluated and made far better, for new games, multiplayer ones among them, and for design boards before anything is built: "i want world class/best in class, design boards etc. we can add sound and sound effects to games and of course animations/graphics, etc. if rules need to be loosened to do this just ask me".

This plan is the answer. Nothing in it is built in the site. The boards, with the screenshots, the playable sketches and the sounds, are a private page the owner holds; this file is the record that the building sessions work from once the owner has approved the boards. It stays out of the build.

## 1. How the eight games were judged

Each game and every mode was played in Chromium on a local build with accounts on, at 390 by 844 (a phone, touch, then cut to 500 px tall to stand for the phone's keyboard) and at 1440 by 900, by a scripted typist that types real key events. The typist was the same for every game: 20, 40, 70 and 110 wpm, a pause before each new target (800, 600, 450 and 350 ms), one wrong key in 30, and twice the time for a key that needs Shift or is a symbol. Rounds ran in real game time, capped at six minutes. Frame times were taken alone, at normal speed and with the processor slowed four times. Each game's start, play, pause and end were photographed at both sizes in both themes, and the photographs were looked at.

What this cannot tell: whether a person enjoys a round. A scripted typist measures length, fairness and whether speed and care are rewarded. It does not laugh. Section 12 lists what still needs hands.

The new games were not argued on paper. Four were built as rough playable pages outside the repository, with a built-in typist to measure them, and one reviewer was asked only to attack the whole slate. Section 3 says what the attack changed.

## 2. What all eight share

Found in every game, so listed once. Each is in release G1 or G2 (section 10).

1. **No start screen says the rule.** Each shows a title, the modes and Start. The goal and How to play are behind the information button. A new visitor presses Start not knowing what a key will do.
2. **A key pressed as a round ends starts the next round.** The end card puts focus on Play again, so the Space or Enter of a typist still typing presses it, and the end card is never seen. Reproduced in Typing Race; the code is the shared shell's.
3. **The speed on the end card is not the round's speed.** It is the speed while keys were going down. Catch the Word at 70 wpm showed 67 where right keys over the round's time give 33; Star Shooter showed 67 for about 35. The number is true to its meaning, but the card does not say which it is.
4. **A lost first round is headed "New personal best".**
5. **On a phone the floating tab bar covers the end card's buttons.** Change mode and All games sit under it until the page is scrolled; with two achievements, Play again does too. In Golf and Ciphers, Play again is below the fold (at 1,173 and 1,302 px of 844).
6. **Several modes do not reward speed.** Their targets arrive on the clock, not when the last one is cleared, so a fast typist waits. Catch the Word's Sprint scored 1,445 to 1,480 at 40, 70 and 110 wpm, 27 words each, with 13, 28 and 37 idle seconds in the minute. Star Shooter's and Skyline Guard's Sprints do not separate 70 from 110 wpm either.
7. **No game has a sound of its own.** They play the site's key, mistake and finish sounds, which start off.
8. **One difficulty for everyone.** A mode is too hard at 20 wpm and cannot be lost at 110. Catch the Word's Classic ends in 37 seconds at 20 wpm and was unhurt at six minutes at 110.

What held: every game loaded without a page error, paused properly, and kept a steady frame (a median of 16.7 ms everywhere; at four times slower only Typing Race's 95th percentile rose, to 33 ms, and Ciphers had single frames of 67 to 83 ms). No control was under 44 px and no text was cut off, with one exception in Typing Race (section 4).

## 3. The slate

Better five great games than fifteen fair ones. The attack on the first slate was right on four points, and the slate changed:

- A live game of Word chain for four was dropped: three people in four would sit idle at any moment.
- Golf for four at once was dropped: clean typists tie at par and then wait for the slowest. Golf gets a daily course and a card a camp shares, played whenever each person likes.
- Tug of War's first rule, pulling by effort against a declared speed, could be gamed by declaring a low speed and was replaced twice (section 7).
- Seats the game fills are called what they are. A recording is only called a recording where a recorded round can truly be played back.

| Game | Decision |
|---|---|
| Catch the Word | Keep. Fix Sprint. Gains Guard, which is Skyline Guard as a mode. |
| Typing Race | Keep. Fix the phone's text and the end card. Gains The record. |
| Boss Battle | Rebuild. Each boss gets a rule of its own, and the player a choice. |
| Punctuation Storm | Keep. A new first minute. Gains Numbers. |
| Star Shooter | Keep Classic and Sprint. Survival gives way to Keep the Fire. |
| Typing Golf | Keep as it is. Gains a daily course and a camp's card. |
| Skyline Guard | Merge into Catch the Word. Its page retires. |
| Ciphers | Keep. Small fixes. |
| Fireworks | New. |
| Keep the Fire | New: the survivors idea. |
| Boss raid | New, together: two to four against the bosses. |
| Tug of War | New, together: two camps of one to four. |
| Ciphers for two | New, together, after a test on paper. |

That is nine games to play alone, where there are eight, and three to play together. Section 11 asks the owner whether nine is one too many.

## 4. The eight, one by one

Lengths are seconds at 20, 40, 70 and 110 wpm at 1440 px unless said.

### Catch the Word: keep

- **Evidence.** Classic lasts 37, 64 to 77, 80 to 114, and past six minutes with three lives. Defuse at 70 and 110 was also unhurt at six minutes. Sprint does not reward speed (section 2, item 6).
- **Teaches.** Reacting to a word not expected.
- **Improve, in order.** (1) Sprint sends the next word the moment one is caught, with a floor on the gap, so the minute is full and the score follows speed. (2) Pace (section 5) in Classic and Defuse, so the round is hard at every speed. (3) Guard, below. (4) The rule line: "Type a falling word before it lands. The first letter picks it."

**Guard** is Skyline Guard's whole game as a fourth mode: towers along the ground, words that fall toward them in waves, a tower lost when a word lands, and one returned every third wave. What it adds to Catch the Word is damage that can be seen and chosen between, since a word aimed at a fallen tower can be let go, and the rhythm of waves with a rest between. The picture changes in the move: no launcher, and a caught word is simply caught as in the other modes, so the mode looks like Catch the Word and like nothing else.

Changed when it was built, December 22, 2026: **six towers, not the five first planned here.** Skyline Guard has six cities, and in the round with no end each one is a life, so five would make every round shorter and every old best out of reach. The bests, boards and achievements all come across, and a best is only worth keeping if the round that set it can still be played. So the six places, the waves, the falls, the gaps between words, the ten seconds a tower takes to rise and the points are what they were, and `check-guard` holds them to those figures. Both of its modes are kept, in Guard's Length: its Sprint is 2 minutes, and its Classic is Endless.

### Typing Race: keep

- **Evidence.** Rounds last 20 to 57 seconds and speed separates cleanly. The 40 wpm ghost beats a 40 wpm typist who makes one mistake in 30 (38 wpm in effect, 94% done). On a phone 17 characters show ahead of the cursor, three words and part of a fourth; at 1440 px, 46. The end card shows two speeds in every run ("38.00 wpm" over "Speed 37.94 wpm"). The typed line cuts letters in half at both edges.
- **Teaches.** Holding a speed for a whole passage.
- **Improve.** (1) One speed on the end card, the round's. (2) On a phone the text is three lines, the current one in the middle and the next readable under it. (3) The end card draws the race: the player's place against the ghost's over time, and how far ahead or behind at the end. (4) The record, a ghost that plays back the best run on the text key for key, the owner's "race the record". It uses the races' recordings, so it is built with the session planning races and not before it. (5) The rule line: "Type the text to the finish before the ghost does."

**The record, as built, December 22, 2026.** This is the coordinating session's reading of the plan the owner approved. Typing Race makes its text from random words, so no two races share one and no run on it could be the best. The record therefore takes a ranked text, a short or medium quote, and its ghost is the fastest counted run posted on that quote, whatever its age, played from its kept log. The switches are those of a Race now recording, a person who blocked the racer or is blocked by them is passed over for the next fastest, and a run that waits for review, was refused, or belonged to a closed account is never there to choose. The ghost is named by its codename and speed and nothing more. It is open to a person who is not signed in, as Race now is. The race is practice: it posts nothing, it pays as every round of Typing Race does, and it is no part of an achievement that asks for every mode, since the build without accounts has no such mode. When no text has a record the page says so and chooses Your best.

### Boss Battle: rebuild

- **Evidence.** Normal was won with three hearts at 31 wpm in three rounds of three with no wrong key, and at 40 wpm with the usual mistakes. At 20 wpm Hard takes the first heart at 2.7 seconds and ends at 7.8. Scores at 70 and 110 wpm are within 3 percent (5,260 and 5,420), and Normal and Hard score nearly alike. Every boss plays the same, and the player never decides anything. After ten right keys Hard at 20 wpm showed "Accuracy 100%, Speed 0.00 wpm".
- **Teaches.** Accuracy with a clock running; after the rebuild, also an even rhythm, the Shift key, and judging how long a word will take.
- **The rebuild** (prototyped; the numbers are the prototype's, 600 simulated rounds a row):
  - Three hearts and five bosses. A finished word hits for its letters times a combo that grows a tenth with each clean word, to twice.
  - Each boss has one rule, said in a line as it arrives. The Typo: a wrong key heals it and it grows. The Slow Key: it strikes if the pause between two keys outlasts its patience, shown as a ring that drains; the patience waits 0.6 seconds while a new word is read. The Stuck Shift: its words are capitalized, and on a computer one in six is all capitals. The Backspace: a jaw closes every 2.5 seconds and eats the last two letters typed, so a word is finished in one go; it never bites a word with fewer than four letters typed. The Deadline: two sentences under one long bar.
  - **Guard or press on.** Each boss strikes on its own clock. In the last 1.7 seconds it winds up and a short guard word appears beside the player's word; their first letters differ, so the first key chooses. The guard word blocks the strike and staggers the boss for two seconds at half again the damage. Finishing the word in hand before the strike lands is a counter: the strike is cancelled and the word hits three times as hard. Failing to finish takes the hit. The letters left carry a line that shrinks with the bar.
  - Balance at pace 50: 31 wpm wins 1 percent and falls most often at the third boss; 50 wpm wins 59 percent and loses a heart in 90 percent of rounds; 70 wpm wins 95 percent and loses a heart in 60 percent. A round is about two and a quarter minutes. The Deadline is 34 seconds and the hardest fight by a little.
  - These figures lean on one guess: that a person freezes for half a second or more on about one wind-up in seven. Without it 50 wpm wins 97 percent. Hands must settle it.
  - After a first win the bosses come in a shuffled order, with The Deadline always last, so the tenth round is not the first.
  - Score: 10 a point of damage, 500 a heart left, and a bonus for time, times the pace's weight (section 5).
- **Variants** the owner noted are these rules; more bosses can be added one data entry at a time (a boss that asks for digits, one that asks for the left hand's keys only). Not in the first release.

### Punctuation Storm: keep

- **Evidence.** The hardest opening on the site. A new fragment comes every 2 seconds from the first second, each about 11 characters of which 4 are symbols. That asks for 5.4 keys a second at the start, 6.8 at 30 seconds and 14.6 at 90. A 40 wpm typist clears about 2.4 a second when a symbol costs two keys, and was out in 15.6 to 19.2 seconds in every mode, the first shield gone by 14. At 70 wpm the round lasts 24 to 39 seconds; at 110, 53 to 57. The games review of November meant the storm to build over 90 seconds; the interval does, but the first second is already past most typists.
- **Teaches.** The punctuation keys, and with Numbers the digit row.
- **Improve.** (1) A new first minute: one short fragment at a time for the first 20 seconds, then longer and closer together; at pace 40 it asks for 0.8 keys a second at the start, 1.9 at 30 seconds, 3.0 at 60 and 4.0 at 90. (2) Pace. (3) For the first 20 seconds each fragment's hardest key is shown large beside it, with the hand that reaches it. (4) Numbers, a fourth mode: sums, times, prices written as figures, fractions and dates. (5) The rule line: "Type each falling piece exactly, marks and spaces too."

### Star Shooter: keep Classic and Sprint

- **Evidence.** Classic lasts 37, 45 to 66, 71 and 91. Survival at 20 wpm lasts 26 to 40. Sprint does not separate 70 from 110 wpm (2,110 and 1,795; 1,730 and 2,360; 2,085 and 2,380 over three seeds). Word plates overlap in up to a tenth of samples at 390 px. Its plates cover most of each asteroid, and at 1440 px three or four targets in a wide dark field look sparse. It is the handsomest of the eight in motion, but this is a judgment and the stills do not prove it.
- **Teaches.** Finding a word anywhere on the screen.
- **Improve.** (1) Sprint as in Catch the Word: the next asteroid when one is destroyed. (2) Plates beside the asteroid, not over it, and never over each other. (3) Pace. (4) Survival retires when Keep the Fire is live, since both are a long defense from every side with help chosen along the way, and Keep the Fire does it better. Its best stays in profiles; its address leads to Keep the Fire.
- **Open.** Whether Star Shooter and Keep the Fire should both stay is decision 2 in section 11.

### Typing Golf: keep as it is

- **Evidence.** The soundest design of the eight: the score ignores speed and follows care. At one wrong key in 100, 30 and 10 the short course scores 24 to 25, 17 to 18, and 1 of 27, and the long course 20, 4 to 6, and 0. Nine short holes take 191, 105, 65 and 47 seconds. "Even" is a little wider than its box on the scorecard at 390 px.
- **Teaches.** Typing cleanly.
- **Improve.** (1) The daily course: nine proverbs chosen by the date, the same for everyone, the first round of the day counting, as Ciphers' Daily does. (2) A camp's card: with accounts on, the end card of the daily course shows the totals of the player's camp for the day, each person having played when they liked. No clock, no room, no waiting. (3) The scorecard box fits "Even". (4) The rule line: "Every key is a stroke. Par is a clean typing."

### Skyline Guard: merge

**Undone, December 23, 2026,** by the owner: "bring back guard as a standalone game, i like it better like that." Skyline Guard is a game of its own at `/practice/guard/`, and Guard is no longer a mode of Catch the Word. What follows is the plan as it was carried out the day before.

- **Evidence.** The decision each key is the decision of Catch the Word and Star Shooter: which word next, the first letter picks, the same scoring. Classic lasts 85, 183, 221 and 299 seconds, and at 70 wpm on a phone was still going at six minutes. Sprint shows at most one word at a time and does not separate 70 from 110 wpm. What is its own is the stakes (section 4, Guard).
- **The move.** Its page answers with a permanent redirect to Catch the Word's Guard. Bests under `skyline-*` stay in profiles and show under Guard. Its six achievements stay earned and are earned in Guard from then on. Its boards carry over under their own ids. The games gate's count of cards changes in the same commit.

### Ciphers: keep

- **Evidence.** It cannot be lost, which suits it. Classic barely follows speed (3,057 to 3,248 across the four speeds) and Sprint does (1,250 to 7,130). In Classic at 40 wpm the score is 61 percent right keys, 28 percent decoding and 12 percent speed. A player who presses Enter for every hidden letter scores 2,255, one who guesses every time 2,564, one who knows 3,171, so thinking pays but not by much. Sprint says 60 seconds and lasts 64 to 84, because the clock stops between dispatches. Cipher letters are 12.9 px at 390 px.
- **Teaches.** Typing on while thinking.
- **Improve.** (1) Sprint's clock runs through, or the line says "60 seconds of typing". (2) Cipher letters at 14 px or more on a phone. (3) A letter decoded without a hint scores 40, not 25, so thinking pays more than asking. (4) The rule line: "Type the hidden sentence. A letter you find shows everywhere it stands."

## 5. What every game gains

**A rule line.** One sentence of at most 14 words under the title of every start screen, from `src/_data/games.js`. It needs the owner's word, since the quiet standard put How to play in the guide (section 9, rule 4).

**Pace.** One number, from 15 to 130 in steps of 5, that sets how hard a game is for the person playing: how long a bar lasts, how fast words come. It is set near the person's own speed, starts from their recent test speed where the profile has one and at 40 where it has none, and is theirs to change. A win at a pace offers the next ("Dawn at pace 50. Next night: pace 55."), and the highest pace won is kept beside the best score. It replaces Normal and Hard in Boss Battle and the three speeds of the sketches. It answers the fault that one difficulty fits nobody (section 2, item 8), it gives every game a long ladder that is a true measure of typing, and it keeps the site's rule that a round never changes with how well it is going: the pace is chosen before Start and holds to the end. A score is weighted by pace, so a harder pace pays.

**An end card that says one true thing.** The round's speed, named as that. The heading "New personal best" only when there was a best to beat or the round was won. One line of what to try next, computed from the round ("You lost two lives to words of eight letters or more."). A strip that draws the round. Play again on the first screen of a phone, clear of the tab bar. Keys are ignored for 600 ms after the card appears, and Play again answers a key pressed after it, never one held from the round.

**One at a time.** An honest way to play the timed games for people who cannot play against a clock, screen reader users among them: one target, which waits; nothing is lost; the round keeps its waves, bosses and choices; and it keeps a best of its own, named One at a time. The live region speaks each new word. Built for Boss Battle and Keep the Fire first. Tug of War cannot be played by ear, and its page will say so and name the raid, which can in this way.

**Sound** (section 8).

## 6. Two new games

### Fireworks

The owner's idea: typing a word launches a rocket that bursts; chains and timing make larger shows.

- **Why it is not another falling-word game.** Nothing falls and nothing is aimed. The text is a line at the foot of the stage, and the sky is what the typing makes. It cannot be lost.
- **Rules.** A show is three acts of plain sentences and a finale, about 90 seconds. Each clean word launches a rocket on its last letter; the space after it is free. A longer word climbs higher and bursts wider. A word with a wrong key in it is a dud, a pale puff. Clean words in a row build a chain of six fuses that enriches each burst. A rocket that bursts while the last burst still hangs joins it, and the joined bursts are a volley: they stay in the sky and windows light in the town below. A fuse line burns down to show the time left to join. A sentence's period fires a salute. The finale is ten seconds in which every right key launches a rocket.
- **The decision: hold or set it off.** A volley's points are held, not scored. Enter, or the Set off button on a phone, sets the volley off as one great burst and banks its points times a multiplier that grows with every rocket in it. If the fuse runs out or a dud comes first, half the held points are lost. So waiting pays more and risks more. On the fastest setting this is a real choice (setting off at 2 scores 27,000, at 16 scores 43,000, never choosing scores 28,000); on the slower ones waiting until the fuse is low does about as well as any plan, and the loss must be made steeper there before it ships.
- **Something to earn.** Twelve shells, each a burst of its own shape, in three rows: four for feats in one show, four harder ones scaled to the pace, four across shows (three clean shows; a show in each place; a show at three paces; beating one's own best three times running). An earned shell joins the bursts of later shows. No streaks and no days: nothing is lost by staying away.
- **Places.** Town square, Harbor, Hill fair, each a skyline and a set of sentences. More can be added as data.
- **Endless** (built December 23, 2026; the owner asked for "an endless mode for fireworks", and approved it with "bests of time and score should be made available"). The places in turn, a minute of typing each, 8 seconds of rest between, and the pace up by 4 percent of the first at every change. A crowd of 60, at most 100, drifts home at one a second; a clean word is worth its keys at the pace over 0.72, and a dud costs two keys' worth. Nobody left is the end, and a stopped show counts. Two bests, the longest show and the highest score. It earns no shells, since waiting would earn them, and has no board. Measured with a simulated typist, one mistake in 30 keys: about 10 minutes at one's own pace, 19 to 22 at four fifths of it, much the same from 20 wpm to 130. The rules (games/fireworks-rules.js) know nothing of the screen, so a show for several players can use them.
- **The new stage** (built December 24, 2026; the owner asked for "world class" shells and "world class/best in class backgrounds/houses", and passed the pictures). 77 shells and ground pieces, chosen by the word typed; three places drawn anew and lit by what bursts over them; a finale made from the typed words after the ten typed seconds. Bests, scores, and the twelve earned shells are as they were. 
- **Ten places** (built the same day; the owner passed them: "build the six more places"). The place is chosen apart from the mode, in one list, and each has sentences of its own. Bests are by length, a show's being the highest of the three it took the place of.
- **Six more places** (drawn the same day, from the list the owner asked for: "the moon, mars, other planets"). Desert arches, under the reef, northern lights, lighthouse in a storm, over Jupiter, and Saturn's rings. What is said of each kind is true of it; none is a real spot with a name. The storm has no lightning, since nothing here may flash.
- **Five more places** (drawn and passed December 25, 2026). Volcano island, rice terraces, jungle temple, Neptune, and a star cloud, which makes 21. The temple is made up, like every building. A comet waits until the owner has passed its tail, drawn again.
- **The row of icons** (same day). Fireworks' four modes are icons, and the chosen one's name and bests stand on one line under them. Every other game keeps words, since its modes have no pictures.
- **Watch it again.** The end card can play the show's sky back in about 20 seconds without the text.
- **Teaches.** Carrying speed across the gap between words, which a plain test never isolates, and clean words, since a dud breaks the chain.
- **Balance** (the sketch's typist, six runs of five shows): a show is 87 to 91 seconds at every speed, because acts run by the clock and faster typists get more text. Scores: 6,600 at 25 wpm on the slow setting, 16,600 at 50 on the middle, 38,600 at 90 on the fast. Shells in a first show: about 4 of 12; by the fifth show 5 to 7, or 7 to 8 for a player who holds longer to chase one.
- **Scoring.** 10 a letter, times one and a quarter for each chain level, held and banked as above, times the pace's weight.
- **Sounds.** Launch, three sizes of burst, crackle, dud, salute, the finale's roll, a rising note for each join and one low note for a lapse.
- **Motion.** One canvas, pooled particles capped near 1,200, trails drawn cheaply. With reduced motion there are no particles: each word lights one still burst that fades.
- **Phone.** The sky takes the room above the text; the text is 20 px or more; the shell owns the height, as it does for every game.
- **Data.** Sentences written fresh, checked by the word filter and the voice gate. Shells earned and the highest pace go in `gameStats.byMode` beside the best.
- **Doubts.** Whether round ten differs enough from round one. The shells and the places are the answer on paper; only play will tell. With many bursts up, shapes blur on a phone.

### Keep the Fire

The owner's idea of a survivors game: the player in the middle, creatures closing in from every side, rounds of 5 to 10 minutes, waves, upgrades chosen between waves. Every name, picture and rule here is the site's own.

- **Rules.** A campfire burns in the middle of a dark wood, ringed by its light. Creatures come out of the dark from every side, each with a word; typing the word throws a spark that scatters it. A creature that reaches the fire takes a log. Five logs. No logs, and the fire is out.
- **Creatures.** The moth (2 to 4 letters, quick). The beetle (5 to 7, steady). The boar (8 to 10, slow, takes two logs). Gnats: a loose bunch of single letters; a letter typed pops every gnat that carries it, which is what makes a crowd feel like a crowd. The Elder ends the last wave: one great slow shape with a phrase of three words, worth a great deal and costing three logs.
- **The light.** Outside the ring a creature is dim. Inside it slows and shows plainly.
- **Waves and choices.** A short night is five waves, about four minutes; a long night is eight, about six and a half. Between waves the fire burns up and three cards are offered, each named by one word; typing the word takes it. Wider (a larger ring, and words seen sooner), kindle (two logs), ember (every sixth word throws a second spark), steady (creatures in the light slow further), focus (the creature being typed stops), sweep (a long word clears the gnats), split (a clean long word also scatters the nearest moth), bank (a wave with no log lost gives one back), flare (one more flare), and once a night dare (the next wave is quicker and worth double).
- **Flare.** The word "flare" is always in the corner with its charges. Typing it scatters everything in the light.
- **Pace.** As in section 5. Measured over 200 nights a cell: at 0.85 of the pace's speed a typist sees dawn in 14 to 30 percent of nights, at the pace's speed in 51 to 59 percent, at 1.15 of it in 75 to 89 percent, on a phone much the same.
- **Teaches.** Choosing the most urgent word, for minutes at a time; single letters under pressure; and stamina.
- **Scoring.** 10 a letter times a combo (one and a half from 5 in a row, 2 from 10, 3 from 20), 500 for an Elder, times the pace's weight. Kept: the score, the highest pace at which dawn was reached, creatures scattered.
- **One at a time** is built for it (section 5).
- **Sounds.** Spark, scatter, gnat, log lost, new wave, upgrade, flare, the Elder's arrival, dawn, fire out, and a very quiet crackle of fire.
- **Motion.** One canvas. The fire sways, the ring flickers, and the ground pales toward dawn over the last wave. With reduced motion nothing flickers or sways and creatures still glide.
- **Phone.** At most three word creatures and one bunch of gnats; plates sit on the outer side of their creature and never over the fire.
- **Data.** Words from the person's list through the word filter, as the other games draw them.
- **Doubts.** The sketch has a rule its numbers lean on: a wave with no log lost makes the next 5 percent quicker, and each log lost eases it 7 percent. That is difficulty changing with how the round goes, which the site has not done. Decision 4 in section 11. The upgrade table was measured before that rule and must be measured again. On a phone the crowd is thinner (a peak of 9 targets against 20).

## 7. Playing together

Three games on one new room, for two to eight people. The session planning races is not planned again here, and these rooms are made to fit it.

### What the room is

The race room (`workers/api/src/live/room.ts`) relays positions and decides a race afterward from each racer's key log. It keeps no game state and runs no clock. A game needs a referee: who is down, how much health the boss has, where the rope is. So games get a room of their own, `GameRoom`, a second Durable Object class that shares with `RaceRoom` everything that is not a race: seats and seat tokens, the hello and the takeover by a second socket, reconnection, away, mute, blocks, the set phrases, the strikes for a noisy socket, the guest's token, and the alarm that clears a room. Those parts move into a shared base in the first release, with the race room's own tests proving it unchanged. Bending the race room itself to hold games would put the races at risk for no gain.

**What the service decides, in every game:** who sits where, the seed, the start time, the state every player must agree on (the boss's health, the rope, who is down, the letters found), and the result. **What the browser decides:** what the player typed, drawn at once. The browser tells the room what happened in small messages; the room bounds each by what a person can type (the limit the races use) and by the clock, and refuses the rest. When the round ends each browser sends its key log over HTTP, as a race does, and the room's result stands only for seats whose log replays to what they claimed. A seat whose log does not replay keeps its place in the picture and earns nothing.

**Clocks without a tick.** Everything that happens on a clock (a boss's strike, a heave's beat) is worked out from the seed and the start time, which every browser has. The room sends no ticks; it only checks that a guard or a landed word arrived before its moment, with two seconds of grace.

**A dropped connection.** As in a race: the browser tries again for 30 seconds with its seat token. Meanwhile the game plays the seat, at the level the person had been playing, and the seat is drawn as a dashed figure marked "Reconnecting". Nobody loses a round to another person's connection.

**When one leaves.** The game plays the seat to the end of the round, marked "Played by the game". If the maker leaves, the room passes to the next seat, as a group race does.

**Nobody waits alone.** A room starts when the people in it are ready, and the game fills every empty seat. A recording fills a seat only where a recorded round can truly be played back (Tug of War, where a round is a list of heaves). In the raid a partner must answer what happens, so the seat is "Played by the game" and says so. Every game is therefore good with one person, which matters on a site where two people at once is still uncommon.

**Who can play.** Friends by link, a guest among them: a guest wears a visit codename and the word Guest, never a rank, and can join ten rooms a day, as the races have it. A camp, from its page. Strangers, by Play now, which needs an account, waits up to 20 seconds for others and then starts with the game in the empty seats.

**Seats** carry the marks the races plan: a shape and a color by seat number, the player always the theme's ink. In Tug of War the camp's color takes the place of the seat's, and the shape stays.

**Words between people.** The site's set phrases only, with a few added for games at the end of the list (the order is fixed): "Guard", "Well hit", "I am down", "In step", "Try the third word", "I have this one". No text field anywhere.

**Boards.** None across the site for these games: a camp's week counts them, and each person keeps bests of their own. With nothing ranked, there is little to gain by cheating.

**Cost.** On the plan the service runs on, a day allows 100,000 requests to Durable Objects, with incoming socket messages counted twenty to one, 13,000 gigabyte-seconds of their running time, and 100,000 rows written. The races use almost none of it today (1 to 73 requests a day when last measured). Estimates for one full round, taking the worst case that the room stays awake for the whole of it:

*Measured, December 22, 2026.* The table below was a guess. A raid of four takes about 76 requests and 47 rows, and a match of eight 50 and 51. An idle room sleeps and costs no running time. The day's limits, and the test that does the sum, are in `workers/api/src/play/limits.ts`.

| Game | Messages in | Requests | Running time | Rows written |
|---|---|---|---|---|
| Boss raid, 4 people, 170 s | about 450 | about 30 | about 22 GB-s | about 20 |
| Tug of War, 8 people, 130 s | about 390 | about 28 | about 17 GB-s | about 25 |
| Ciphers for two, 5 minutes | about 120 | about 8 | up to 38 GB-s, less when it sleeps between keys | about 10 |

Running time is the limit that binds: about 590 raids or 760 matches of Tug of War in a day, shared with the races. State is kept in memory and written only when a boss falls or a pull ends, so an eviction loses at most one fight. The raid needs the per-socket limit of 4 messages a second to stay; none of the three needs it raised.

### Boss raid: two to four against the bosses

The rebuilt Boss Battle, together. Build first: it is the one with real cooperation, and it is good alone.

- **Rules.** The five bosses of section 4, with health multiplied by the seats. Each player types their own words at their own pace and has three hearts. When the boss winds up, every player gets a guard word; the strike hits whoever neither guarded nor countered. A player with no hearts is down, and anyone can bring them back with one heart by typing "rally". The raid is lost when all are down at once.
- **Different speeds.** Each player sets their own pace, which sizes their words, their guard time and the weight of their hits, so that the same effort does the same damage. A false pace cheats nobody but the party's own record, and the end card names each pace.
- **The service decides** the boss's health, who is down, the order of bosses, and the result. **The browser** sends a hit, a guard, a counter, a rally.
- **Balance** (the sketch, four at pace 50): the party wins 59 percent, and 96 percent of rounds cost someone a heart; a round is about 165 seconds.
- **The end card** shows what differed: counters, guards, rallies given, hearts left.
- **A partner the game plays** guards and rallies as a person would and is marked so.
- **Doubt.** A slow player in a quick party is not yet fair: at 20 wpm on pace 50 a player fell early in the sketch. Each seat's own pace is the fix, and it has to be measured with mixed parties before release.

### Tug of War: two camps of one to four

The owner's second tier, "camp tug-of-war". Two rules failed before this one, and the record is kept because the failures are the reason for the design.

- **Tried and dropped.** Pulling by effort against a declared speed: a player who declared 25 wpm and typed 50 won every match, and five words a minute of error in the figure swung a match from 22 percent to 93. Then heaves on a beat with words sized to a declared speed: the same player still won 99 percent.
- **The rule.** A pull is up to 16 heaves on a steady beat, one every 2.4 seconds, with a drum and a bar that fills. At each heave every player is offered two words of their own, a short one and a long one whose first letters differ. The short word landed before the beat pulls 1; the long one pulls 2; a word not finished pulls nothing. Each player has a grip that sets the length of their words. Landing the long word raises it, landing nothing lowers it, and it starts the same for everyone. Nothing is declared, so nothing can be falsely declared, and missing on purpose costs the pulls it misses. A fast typist climbs to long hard words and a slow one settles on short ones. When every member of a camp lands and half took the long word, the camp is in step and pulls one more. From the tenth heave the two win lines close in, so every pull ends on a line. Best of three pulls.
- **Different speeds.** Measured against a mixed camp: a 25, a 50 and a 90 wpm player won 53, 61 and 74 percent alone; 45, 45 and 62 percent two a side; 51, 45 and 57 percent four a side. On one camp the 25 wpm player pulled 0.90 a heave and the 90 wpm player 0.99. Grip settles in one to four heaves, and the first three heaves of a match move the grip and pull nothing.
- **Still weak.** The choice between short and long. Over many heaves they average the same, so the choice is nerve more than judgment. It may be enough, with the beat and the camp; it may not. Hands must say, and Tug of War is built after the raid for that reason.
- **The service decides** the seed, the beat, the rope and the pulls. **The browser** sends one message a heave: which word, and whether it landed.
- **A recording** can fill a seat honestly: a recorded round is its list of heaves, about 200 bytes, kept from rounds whose logs replayed.
- **Not playable by ear,** and the page will say so.

### Ciphers for two

The owner's "co-op puzzles". One dispatch, two people: each holds half the key, and a letter one finds shows for both, marked with the finder's seat. The room keeps the letters found and relays each. It is the most original of the three and the least proven: the quicker solver may do it all, and on a phone the sentence, two halves of a key and the partner's state may not fit. It is tested on paper by two people before any code, and dropped without regret if one of them sits idle.

### Also asked for, and where they stand

- **Race the record** is Typing Race's new ghost (section 4).
- **Word chain and Word ladder for two** are dropped as live games; a turn each leaves everyone but one idle.
- **Keep the Fire for two to four,** each guarding a side, is not planned: it is solo play beside someone, with the hardest networking of any idea here.
- **Living jungle, saga** and the rest of the far list are not games in this sense and are left where the owner ranked them.

## 8. Sound

The owner's item: a shot, a hit, a word destroyed, a life lost, a new wave, a personal best; made fresh, quiet and short, with a volume and a Game sounds switch.

- **Made how.** Every sound is synthesized in the browser with the Web Audio API, as the site's key sounds are. No recorded file, so nothing to license and nothing to download. The sketch of the whole set is 27 KB of script.
- **The set.** 51 sounds: 15 shared by every game (shot, hit, destroy, a deeper destroy for a long word, wrong, life lost, wave, power, countdown, go, pause, resume, win, lose, best) and a few for each game. Each is under 400 ms except the endings and four long ones (the finale, the Elder, dawn, a boss's wind-up). A wrong key is a soft low tick, never a buzzer.
- **Loudness.** The standard is that a person can hear a hundred in a minute without wishing them off. A limiter on the output, at most 12 voices at once, and a small random shift in pitch so a run of the same sound does not rattle. A hit rises in pitch with the combo.
- **Controls.** Settings, Sound gains a Game sounds switch and a volume of its own. The switch is also on every start screen and in the pause menu. Game sounds obey the site's mute.
- **Whether they start on** is rule 1 in section 9.
- **Music.** Two generated loops were made to hear, a slow one and a lighter one. The recommendation is no music at launch, and only the fire's quiet crackle in Keep the Fire: music is the sound people most often turn off, and it would be the first thing on the site that plays without a key being pressed.
- **Not yet heard.** The set was measured for length and peak and played without error, but no person has listened to it. Five are marked weak by their maker (the wind-up may be too quiet to hear; the Elder and the wrong key are low and may vanish on a phone's speaker; the launch and the slip).

## 9. Rules the owner offered to loosen

None is broken by this plan. Each stands in the way of something better; the owner decides.

1. **Game sounds start on.** Today sound starts off (the site's sound setting; TODO.md said "off by default" for game sounds), while the standing rule says every feature starts on. Cost of leaving it: most players will never hear the games, and the sound is half of what makes a hit feel like one. Cost of changing it: a sound in a quiet room. Proposed wording: "Game sounds start on, at a low volume, in games only. They begin with the first key after Start, the switch is on every start screen, and the site's mute silences them." Allows: the whole of section 8 to be heard without a visit to Settings.
2. **Color in a game's stage.** The art standard is flat ink and paper that follow the theme. Cost of holding it: fireworks drawn in ink on white paper, and a fire with no warmth; both were drawn both ways and the night versions are plainly better. Proposed wording: "A game's stage may keep a ground of its own, a night sky or a dark wood, in both themes, with up to five stage colors kept in that game's stylesheet, each 3 to 1 or better on its ground. The shell around the stage, the HUD, the typed line and the cards, stays ink and paper and follows the theme." Allows: Fireworks' sky and Keep the Fire's wood.
3. **The mascot in a game.** The mascot appears only on empty pages and new bests, still, and never while typing. Cost of holding it: the fire has no keeper and the rope's figures are nobody. Proposed wording: "The mascot may appear in a game's stage as a character who acts, with the approved faces, never over the text being typed, and not at all with reduced motion." Allows: the keeper at the fire, who leans toward the creature being typed (sketched small). Recommended for Keep the Fire alone at first.
4. **One rule line on a start screen.** The quiet standard keeps How to play in the guide and gives each game page a ceiling of words that only goes down. Cost of holding it: section 2, item 1. Proposed wording: "A game's start screen carries one rule line of at most 14 words under its title; the page's ceiling rises by that count, once." Allows: every visitor to know what a key does before pressing Start.
5. **A pace control on the start screen.** It adds one control to the first screen, where each game page has a ceiling. In Boss Battle it replaces the two mode tabs, so the count does not rise there; elsewhere it rises by one. Proposed wording: "A game that has a pace shows it as one stepper on the start screen; the page's ceiling of first-screen controls rises by one for it." Allows: section 5's Pace.

Not asked: games still feed no XP; nothing is sold; nothing asks a person to come back, since the daily course and the shells carry no streak; no free text between people.

## 10. Gates

- `games` grows: the rule line is on every start screen and matches the data; a key held at a round's end does not start the next; the end card's speed is right keys over the round's time; "New personal best" only where true; Play again is on the first screen at 390 px and clear of the tab bar; the pace is kept and a win offers the next.
- A gate for each new game, as each game has one now: every mode played to its end at two sizes, reduced motion, the live region, frame cost under 4 ms at the 95th percentile.
- `game-sounds`, new: every sound renders offline under 0.9 at its peak and above 0.05, within its stated length; the switch and the mute silence all; nothing plays before a key.
- `balance`, new and node-only: each game's rules run with a scripted typist at 0.85, 1 and 1.15 of a pace, and the win rate at each stays inside a band written beside the rules, so a change to a constant that breaks a game fails before a person meets it. This is the measuring of this plan, kept.
- Worker tests for `GameRoom`: seats, a drop and return, a leaver, a message past the bounds refused, a log that does not replay earning nothing; and the race room's tests unchanged after the shared base is drawn out.
- `voice`, `calm`, `changelog` and `public-clean` for every release's words, as always.

## 11. Decisions open

1. **Approve the slate** of section 3. **Recommended:** yes.
2. **Star Shooter and Keep the Fire both, or one.** The attack said to retire Star Shooter whole once Keep the Fire is proven, since both are words from every side. **Recommended:** keep Star Shooter's two short modes for now, retire Survival, and decide after a month of both, on which is played. The owner asked for Star Shooter by name a month ago.
3. **Typing Race beside the live races.** The attack said the ghost game is one race too many. **Recommended:** keep it: it is the race a visitor without an account can run, and the only place a chosen speed can be felt.
4. **Whether a night may lean** (Keep the Fire, section 6). **Recommended:** no. Hold the site's rule that a round does not change with how it goes, and let Pace in steps of 5 do the work; measure again without the lean.
5. **The five rules** of section 9. **Recommended:** 1, 2 and 4 as worded; 3 for Keep the Fire alone; 5 as worded.
6. **Music.** **Recommended:** none at launch.
7. **The order** of section 13. **Recommended:** as listed, the faults first.
8. **Names.** Keep the Fire, Fireworks, Tug of War, Boss raid, Guard, The record, One at a time, Pace. **Recommended:** as listed. "Night Watch" was the working name of Keep the Fire and is already an achievement's name.
9. **Play now for strangers** in the game rooms at the start, or friends and camps only. **Recommended:** friends and camps first, since the game fills empty seats either way; strangers when the rooms have been used for a month.

## 12. Not verified

- No person has played the four sketches or heard the sounds. Every figure for them comes from a built-in typist, and the fun is a judgment from rules, numbers and stills.
- No real phone, no real phone keyboard, no screen reader.
- The eight games' frame times were taken on a loaded machine.
- Boss Battle's balance rests on a guess about hesitation (section 4).
- Keep the Fire's upgrade table predates its last change.
- The costs in section 7 are estimates from the plan's stated allowances and message counts, not measurements.
- Ciphers for two has not been tried by two people.

## 13. Releases, in order

S is a day or less of building, M two or three, L a week. Each is one release with its What's new entry, and each passes the gates it touches in both builds.

| # | Release | Size | Needs |
|---|---|---|---|
| G1 | The shared faults: the key at a round's end, one true speed, the heading, the tab bar, Play again in view; Typing Race's two speeds and cut letters; Ciphers' clock; Boss Battle's 0 wpm | S | nothing |
| G2 | A rule line on every start screen | S | rule 4 |
| G3 | Game sounds: the shared 15, the switch, the volume | M | rule 1 |
| G4 | Pace, in the shell; the end card's line and strip | M | rule 5 |
| G5 | Boss Battle rebuilt, with One at a time | L | G3, G4, hands on the sketch |
| G6 | Punctuation Storm: the new first minute, Numbers | M | G4 |
| G7 | Catch the Word: Sprint, Guard; Skyline Guard's page retires | M | G4 |
| G8 | Typing Race: the phone's text, the end card's chart | S | G1 |
| G9 | Typing Golf: the daily course; the camp's card | M | nothing |
| G10 | Fireworks | L | G3, rule 2 |
| G11 | Keep the Fire; Star Shooter's Survival retires | L | G3, G4, rule 2, decision 4 |
| G12 | Star Shooter: Sprint, the plates | S | G4 |
| G13 | The shared room base and `GameRoom`; Boss raid | L | G5 |
| G14 | Tug of War | M | G13, hands on the sketch |
| G15 | Typing Race: The record | M | the races' plan |
| G16 | Ciphers for two | M | G13, the test on paper |

G1 and G2 can go the day the boards are approved. Nothing after G4 should start before a person has played the sketch it builds from.
