# Keep the Fire: how it grows

December 23, 2026. The owner, of the game that went live the day before: "the Keep the Fire game is fantasitc!" They asked for it to be evaluated, with a recommendation on how to expand it, and for "ideas from it on how to make it multiplayer as well. also ideas on how to better draw it animate it, sound effects, more enemies, more effects, etc. I'd like a leaderboard for that game too i think".

This plan is the answer. Nothing in it is built in the site. The boards, with a playable stage, the sounds, and stills of the screens, are a private page the owner holds; their source is `notes/boards/keep-the-fire/`. This file is the record the building sessions work from once the owner has chosen. It stays out of the build. It follows `plans/games.md`, which planned the game, and changes one thing that plan decided: section 7 there said the game would not be played together. Section 6 here says how it can be.

## 1. What makes it good

The owner loves the game as it is, so this comes first, and every idea below was tested against it. An idea that breaks one of these is left out.

1. **One question at a time: which word next.** The first letter picks the word, and no two things on the ground begin with the same key. Every key is a choice the player can see.
2. **The light is the clock.** A creature is dim among the trees and plain in the ring, and it slows there. How urgent a word is can be read from where it stands, with no bar and no number.
3. **Gnats.** A bunch of single letters, where one key clears every gnat that carries it. A second kind of typing in the same wood, and what makes a crowd feel like one.
4. **A night has a shape and an end.** Waves, a rest with three cards, the Elder, dawn. A short night is about four minutes and a long one six and a half, and a typist at the pace sees dawn a little more than half the time.
5. **It is fair, and known at the start.** The pace is chosen before Start. A night never changes with how it is going.
6. **Everything is typed.** The cards and the flare are words. The hands never leave the keys.
7. **It is quiet.** A dark ground, five colors, low sounds, words that are whole, sharp, and never over the fire or one another.
8. **One at a time.** A night with no clock, which a person can play by ear.

The questions asked of every idea: is there still one question at a time; can every word still be read whole; is it typed; is it known at the start; does it hold on a phone with three creatures; can it be played one at a time; and does it keep the wood quiet.

## 2. How it was played, and what was found

The game on main at `6665eff6`, in the accounts build.

- **By hand of a script, with real keys,** in Chromium at 1440 by 900 and 390 by 844, in both themes, with sound on: short and long nights at 20, 50 and 100 words a minute at a matching pace; a first visit at 20 and at 100 with the pace left where the site puts it; one wrong key in 6 with motion off; a phone with its keyboard up (390 by 460) with the processor slowed four times; a night played through to dawn; and the whole way from the first Tab to the pause menu by keyboard alone.
- **By the game's own scripted typist** (`games/fire-typist.js`), 7,680 nights on the rules in Node: short and long, wide and phone, at 20, 50, 100 and 140 words a minute, at a matching pace and at pace 40, with one wrong key in 30 and one in 8, 120 nights a cell.
- **By reading** `fire.js`, `fire-rules.js`, `fire-scene.js`, `fire-sounds.js`, the shell, the boards' checks and the gate.

What this cannot tell is whether a change is more fun. Section 11 lists what needs hands.

### What works

- **The balance holds at every pace.** At their own pace, with one wrong key in 30, a typist sees dawn in 44 to 65 of 100 nights, at 20, 50 and 100 words a minute alike, on a wide screen and a phone. This is what the gate holds, and it is true.
- **A night that fails, fails late.** At the pace, a short night that is lost ends in wave 4 or 5 in more than 9 cases in 10, and a long night mostly in waves 6 to 8. Nobody is put out early at a fitting pace.
- **Nothing broke.** No console error in any night. No word was cut, none stood over the fire, and none over another, in 752 looks at the stage. Every word was 20 px.
- **The keyboard alone is enough.** Tab reaches the nights, the pace and Start; Enter starts; Escape pauses with focus on Resume, and resumes.
- **The frame has room.** The round's own work was 0.6 to 1.6 ms a frame at the 95th percentile on this machine, and 7.9 ms on a phone slowed four times. The gate's ceiling is 4 ms.
- **The sounds are sparing.** About 2.8 a second at 50 words a minute and 5 at 100, none dropped by the limit of 12 voices.

### What is weak

1. **The first night fits only a typist near 40.** A person with fewer than three tests starts at pace 40. At 100 words a minute not one of 960 nights at pace 40 was lost, and the wood never held more than six things: three and a half minutes with nothing at stake. At 20, no night at pace 40 reached wave 4, and the fire was out in 70 to 130 seconds. The end card offers the next pace only after a win, and then 5 higher.
2. **The Elder is no threat.** In all 7,680 nights it reached the fire 22 times. Moths and gnats take most logs. It is a fine sight and a poor climax.
3. **A score is mostly speed.** A short night averages about 2,800 points at pace 20, 14,100 at 50 and 49,300 at 100: more letters at a higher pace, each worth more. The score grows with the square of the pace. It matters for a board (section 7).
4. **The ladder ends at 130.** At 140 words a minute dawn comes in 73 to 84 of 100 nights at the top pace, and there is nothing after it.
5. **Mistakes cost more than the pace allows for.** With one wrong key in 8, dawn falls to 3 to 8 of 100 nights at the pace, in every cell but one. This is right, and the game says nothing of it: the pace is offered by speed alone.
6. **The light lights nothing.** The ring is one soft disc. A creature in it changes only the color of its eyes and the strength of its edge. The trees, the ground and the gorilla look the same lit and unlit, and on a wide screen the ring is a small island in a large dark.
7. **A streak cannot be seen.** The score is multiplied by one and a half, two and three, and nothing on the screen says so.
8. **A scattered creature only fades,** in a fifth of a second. A right key shows on the word alone. A wrong key shows only as a red edge on the typed line, far from the eyes.
9. **The fire looks the same with one log as with five** but for its height, until it is out. The gorilla's worried face is the one sign.
10. **Dawn is slight:** the ground pales, and the round ends.
11. **Night ten is night one.** Four kinds of creature and ten cards.
12. **The end card says less than it could.** "Waves 1 of 5" for a fire that went out in wave 2 reads as a wave not reached. The speed shown is the round's, rests and waiting included: 25 for a person typing 50, which reads as a poor night when it was not.
13. **The Elder can stand half outside the stage** when it comes from straight above or below, until it has walked in. Its word is whole.
14. **No board.** Every other action game has one.

### One fault, live now

On a phone with its keyboard up, the cards between waves are cut. When two of the three cards have a description of two lines, the rest panel's content is about 22 px taller than the stage: "Type a word to take it" loses its top 10 px and the third card its bottom 10 px, and the top cannot be scrolled to. Measured at 390 by 460 and 360 by 400, in about one rest in three. The cause is a centered column that overflows (`.gx-fire__rest`, `game.css`); the gate's part 11 checks only the cards' names. It was reported apart from this plan on the day and mended at once, in release 795, with part 11 of the gate grown to hold it.

## 3. How the game grows

### The rule for growth: the two nights stay as they are

Short night and Long night keep their creatures, their cards and their figures, and `check-keep-the-fire` goes on holding them. A best is only worth keeping if the night that set it can still be played, which is what `plans/games.md` decided for Guard. So every best a person holds now stands, and the highest pace won stays true.

Everything new in the rules goes into two new nights, and the drawing and the sounds reach all of them.

### Two new nights

**Tonight.** One night a day, the same for everyone: the same creatures at the same moments with the same words, and the same cards offered. It is where the new creatures, the weather and the places are met, a few at a time, so the game is a little different each day without a new control. It can be played by anyone, signed in or not, as often as they like; with an account the first night of the day is the one a board counts (section 7). It carries no streak and asks nobody to come back: a day missed loses nothing.

**The watch.** A night with no dawn. Each wave is 5 quicker than the last, starting 20 under the pace chosen, and the measure is the pace of the last wave cleared: "You held the watch to pace 85." Logs and cards carry on from wave to wave. It is the same ladder for everyone, it has no top, and it is the one measure of this game that needs no weighting. A typist reaches their limit in six to nine waves, about six to eight minutes. Starting higher skips the easy waves and gathers fewer cards, which is a choice the player makes with their eyes open. The quickening is known at the start, so the rule that a night never leans is kept.

One at a time stays as it is.

### How difficulty rises

Within a night, as now: the wave's level sets how many letters come and how fast they walk. Across nights, by the pace, in steps of 5. Two changes:

- **The first night fits.** After any night, won or lost, the end card offers the pace the hands showed: the speed of the quickest ten words in a row, rounded down to a step. "Your hands were at 95. Try pace 85." A person at 100 is at home on the second night, not the tenth. A person who was put out early is offered a lower pace in the same way. The pace still never moves by itself.
- **A word on care.** When wrong keys cost more logs than speed did, the end card's line says so, and offers the same pace again.

### More creatures

A new creature earns its place only if it asks for a different kind of typing. A new picture with an old rule is left out. Three are drawn and playable on the boards.

| Creature | Look and movement | The typing it asks for | Sound | Why it passes |
|---|---|---|---|---|
| **Owl** | Seen from above, wings wide. Glides in on a curve, quicker than a moth. | A clean word of four or five letters. One wrong key in it and it veers away and comes round again. | Two soft notes on arriving; wind as it veers. | Care under a clock, which no creature asks for now. Still one word, read whole. |
| **Fox** | Seen from the side, trotting. At the half it springs to another side of the wood. | A word in two short halves. The second half is a new word, and has to be found again. | A short bark; a swish. | Finding a word quickly, twice. Each half begins with a free key. |
| **Firefly** | Small and bright. Drifts round the edge of the light for ten seconds and leaves. It never harms the fire. | A choice. Its word widens the ring for ten seconds, and costs the time a moth would take. | A clear fifth, the one bright sound. | The first thing in the wood that is wanted, and so the first choice that is not about danger. |
| **Bat** | Two, one close behind the other. | The same word twice running. The second is typed from memory, faster. | Two thin squeaks. | A repeat is a real skill. The pair share a first key by design; a key takes the nearer. |
| **Snail** | Very slow, there from the start of a wave. Takes one log. | One word of 11 to 14 letters, typed in pieces between other words: letting go of it keeps what was typed. | None. | A long word held in the head across other work. |
| **The Elder, in the new nights** | As now. | At each word of its phrase done, it gives ground, and a pack of three moths comes from behind it. | Its step, about one a second; the wood cracks at each word. | It becomes a fight: the phrase and the pack at once. |

Left for later, because each needs a list of words the site does not yet keep by key: a creature whose words sit on the home row, or on one hand, or on a person's slowest key. The last would make two people's nights differ, so it could never be in Tonight.

Left out: a creature whose word is hidden until it is close (the word is the game); one that must be clicked; one with a bar of health (the Elder's phrase already does this in words); one that takes a card or a flare (a loss the player cannot see coming).

### Helpers, and choices between waves

The ten cards stay. Four are added in the new nights, each a different way to play and not a bigger number:

- **watch:** the gorilla turns its head toward the side the next creature will come from, a second before the eyes show.
- **coals:** the first log lost in each wave comes back at its end, if no other was lost.
- **tinder:** gnats count toward the streak, one for each key that pops any.
- **keen:** a clean word of four letters or fewer throws its spark at once, with no flight. It makes moths and owls quicker to clear.

A card is never a helper that types. Nothing plays for the player.

### Weather and events

One weather a night, said on the start screen and at the first wave, so it is known at the start. Each changes one thing:

- **Still:** as now.
- **Wind:** creatures from the windward half are a fifth quicker, those from the lee a fifth slower. The flame leans; leaves cross.
- **Fog:** the ring is a fifth smaller and creatures in it slow more, so the choices come later and last longer.
- **Full moon:** every creature is plain from the trees inward, and nothing slows in the ring: more to see, less time.

Places are a ground and a mix: **the clearing** (now), **the marsh** (more gnats and fireflies, snails), **the ridge** (wind more often, owls and bats). A place is data: a mix of creatures, the trees' shape, and one line of words.

One event, in the last wave of a new night: the crickets stop a few seconds before the Elder comes. Silence is the warning.

### Goals beyond lasting

- **Three marks a night,** shown on the end card and kept as the best of each night: no log lost in a wave; a streak of 20; the Elder turned before it reached the ring. They are counted, not collected: no stars, nothing to fill.
- **Field notes.** One quiet page: each creature met, with how many were scattered and which took most logs. A count shown there is computed from the person's own nights. It is the tip on the end card, kept.
- **The feats.** The site's achievements already hold "Still burning". A few more belong to the achievements plan: dawn at three paces, a night with every log kept, the watch held 20 over the pace it started at.

### Reasons to come back

Tonight is a new night each day; the watch is a ladder with no top; the pace climbs; the marks can be bettered; the board moves. None of them is a streak, a reward for a day, or a loss for staying away.

### Which few matter most

1. The first night fits (cheap, and it decides whether a quick typist stays).
2. A hit, a miss, a streak and a low fire that can be seen and heard (section 4 and 5).
3. Tonight, with its board.
4. The owl, the fox and the firefly.
5. The watch.
6. One fire, side by side.

### Left out, and why

- **Anything kept between nights that makes the next night easier:** a store of strength, a tree of upgrades. It would make a board unfair and turn a four-minute game into a chore.
- **Companions.** The room and the pets stay hidden, and are not brought in.
- **A story.** The wood needs none.
- **Music.** Still none (`plans/games.md`, decision 6).
- **Coins and XP from nights.** Games feed neither now.
- **Streaks and daily rewards.**
- **A night that leans** on how it is going.

## 4. The drawing, the animation and the effects

The boards show all of this moving. One stage, drawn both ways.

### The light

The largest single gain. The ring becomes three flat pools of light, in keeping with the flat drawing, and the light then does work:

- Whatever stands in it is lit on the side that faces the fire and throws a flat shadow away from it, longer the farther out it stands.
- The trees at the edge catch it on their near side, a little, and more when the ring is wider.
- The ground in the ring shows its tufts and stones; outside they are dark shapes.
- The dashed line stays, because it is the rule: inside it a creature slows.

### The dark

A pair of eyes shows among the trees about half a second before a creature steps out, and blinks now and then. The dark is then somewhere things are, and a glance at the edge tells where the next word will be. The creature's place and time are unchanged; only what is drawn in its first steps.

### The fire

It sits in a ring of stones, on logs with cut ends. It kicks at each word, grows a tongue with a streak, and sends up embers, more the higher it burns. A log lost drops it at once.

### The gorilla

It keeps its approved faces and its one drawing. It acts by how it moves: a nod with each key, a lean toward the word in hand, a hop when a word lands, a step nearer the fire when one log is left, the proud face at dawn and the tired one when the fire is out. With the card watch it turns its head. No new pose is drawn without the owner's word, and it is never over a word.

### The creatures and the ground

The creatures seen from above (moth, beetle, owl, firefly) head toward the fire. Those seen from the side (boar, fox) face it. Each has a small motion of its own: the moth's flutter and weave, the beetle's legs, the boar's trot, the owl's slow beat, the firefly's pulse, about twice in five seconds.

A scattered creature **turns and runs back to the trees** in half a second. Nothing in the wood is destroyed, which suits the site, and it reads better than a fade: the eye sees where it went. Gnats pop into sparks, as now.

### What each moment does

| Moment | Seen | Heard |
|---|---|---|
| A right key | A small spark arcs to the creature, which flinches a few pixels. The gorilla nods. | A note, a step higher with each letter of the word. |
| A word done | A larger spark, the fire kicks, the creature turns and runs. | The creature's own sound. |
| A wrong key | The word shakes once. The fire spits a little pale ash. | A soft low tick and a hiss. |
| A streak at 5, 10, 20 | Named on the stage for a second, shown beside the score, and the fire grows a tongue. | The fire takes a breath. |
| A log lost | The fire drops, sparks fly, what is near jumps back, as now. | A thud. |
| One log left | The inner pools go. What is left turns red and breathes about once in two seconds. The gorilla steps close. | The crickets stop; a low beat, once in two seconds. |
| The fire out | No flame, three coals, a thread of smoke. | A long hiss, then nothing. |
| Dawn | Light comes from the right, the far trees pale, five birds cross. | Four notes, and birds. |

Nothing flashes. The quickest change that repeats is the low fire's breath, about once in two seconds.

### Motion off

No sparks, no sway, no shake, no birds, and the creatures still glide. Every state is a still picture: the fire's sizes, the red low pool, the pale dawn. A wrong key shows on the typed line, as now. The gorilla is decision 2 in section 10.

### Both ways: five colors, or about a dozen

The rule gives a stage a ground of its own and five colors. Everything above is drawn within it: the five the game has now, with the ground's own tones.

A second version is on the boards, with about a dozen flat colors, as a camp's picture may have: a night-blue ground, a cool rim on what stands in the dark, green ferns, and a coat for each creature that the firelight shows (the fox is rust, the owl tawny).

**Recommended: five.** The light does most of the work, and dark shapes with a lit edge are what make the wood feel like night. The dozen is prettier in a still and busier in play. If the owner prefers it, the rule in `CLAUDE.md` and `docs/rules.md` gains a line for this stage, and the gate's count of stage colors changes in the same commit.

### What it costs in frames

The new drawing adds, each frame: three ellipses for the pools; one clipped copy of the ground; one shadow and one clipped stroke for each creature; a second layer of trees. The ground and the trees are painted once for each size and each width of the light. The budget is the gate's: under 4 ms at the 95th percentile, where the game now spends about 1.5. Spark and ember pools stay fixed in size. The gate's part 9 measures it, and a second measure is added with the processor slowed four times, held under 12 ms.

## 5. Sound

Every sound is made in the browser as it plays, with the two voices the games already have, tone and noise (`games/sounds.js`). Each is written on the boards in the form `fire-sounds.js` keeps them in, so an approved sound is copied across as it stands and the `game-sounds` gate holds its length and its loudness. They start on and low with the first key, and the start screen and the pause menu keep their switch.

**Typing.** key (a spark; each letter of a word a step higher, so a word is a short rising phrase, 120 ms); slip (the fire spits, 150 ms); streak (the fire takes a breath, 390 ms).

**Creatures.** moth (dry wings, 240 ms); beetle (a click and a scuttle, 280 ms); boar (a grunt, then hooves, 390 ms); gnat (as now, climbing with each one popped on a key); owlCome, owlVeer, owl; foxCome, foxLeap, fox; firefly (a fifth); elder (as now); elderStep (about one a second while it walks, louder as it nears); elderWord; elderGone (long).

**The fire.** logLost (as now); low (a slow beat while one log is left); flare (as now); kindle (a log set down, and it catches); card (three notes up, as now); restIn (the fire burns up); out (long); dawn (as now, with birds).

**The bed.** Not a loop, and not music. It is short grains, each a sound like any other, which the game sends at its own times, so the engine and the gate need no new kind: crackle (as now, more often the higher the fire); hum (a low rustle, one grain overlapping the next, under everything while the fire burns); cricket (out in the dark, from one side or the other, silent when the Elder walks and when one log is left); wind (on a windy night and at a low fire); bird (in the last wave).

**Together.** theirs (a partner's spark, softer, from their side); help (a partner takes a creature in your part of the ring); say (a set phrase arrives); watch (the watch passes on).

That is 35 sounds, 6 of them long. The most at once is 12, as now. The key's note is the one heard most: at 100 words a minute about eight a second, so it is the quietest of the set and the first to be judged by ear.

Decision 4 in section 10 is the bed: it would be the first sound on the site that goes on between keys.

## 6. Playing together

`plans/games.md` set this game aside as "solo play beside someone, with the hardest networking of any idea here". Both halves have an answer, and the second answer is also what the board needs.

### What every shape needs first: a night that can be played again

Today a night is drawn as it goes: when a creature comes depends on what has been scattered, and the rules step by the frame. Two browsers could not agree on it, and a service could not check it.

**The fixed night** (release K5) changes how a night is made, not what it is:

- The rules step in ticks of a thirtieth of a second of the round's own time, whatever the frame. The balance gate already plays them this way, so its figures do not move.
- Every draw comes from one seeded source, as the rules already allow.
- In the new nights, and in any night played together, what comes and when is laid out from the seed before the first key: each creature's kind, side, moment and word. What the player does decides only what is scattered. First keys are kept apart when the night is laid out, over the longest time two creatures could share the ground.
- `replayFire({ seed, night, pace, keys })` plays a night again from its keys and their times, in Node and in the service, and returns the score, the logs and the wave. It is the function the board, the room and the ghost all rest on.

Short night and Long night keep drawing as they go, so they stay exactly what they are. They gain only the tick.

### What the rooms already have

Boss raid and Tug of War run in `GameRoom` (`workers/api/src/play/`), a referee that works from a seed and a start time with no tick. It has seats and seat tokens, a link, a friend's ask, a camp's room, a dropped connection taken up again, the game playing any seat that is empty or gone, a maker's place that passes on, ten set phrases sent by number (`together/messages.js`), blocks, and limits of four messages a second with a burst of twelve. There is no way in for strangers, and no free text. A round may last three and a half minutes and 2,400 messages (`play/limits.ts`); a night is longer, so the fire needs its own limit there, with the day's sum checked by `play-cost.test.ts`.

A child's place has no playing together at all (`src/_data/childAway.js` leaves out `/games/together/`), and nothing here changes that.

### Shape A. One fire, side by side

Two to four people, one fire, one ring, one stack of logs.

- **What each person sees.** The same wood. It is shared out in sides, one for each person, marked on the ring with the seat's mark. A creature on your side is plain to you. One on another's side is dim until it enters the ring. A word someone has begun carries their mark and is theirs for the next two and a half seconds.
- **How words are shared out.** Each side is sent letters at its own person's pace, so everyone has a full job of their own size. Inside the ring, any word is anyone's: this is where a quick typist helps a slow one, and it costs them attention on their own side. That is the cooperation, and it is not solo play beside someone.
- **Cards and the flare.** The three cards are offered to all. Each person types one. A card for the fire (kindle, bank, wider, flare) helps everyone; a card for the hands (focus, ember, split, sweep, steady) is its taker's. The flare is shared: anyone may type it.
- **When someone leaves or is slow.** A seat that leaves is played by the game to the end of the night, at the level its person had been playing, and says so. A slow person's creatures reach the ring, where the others can take them; nobody is put out, since the logs are shared.
- **Unequal speeds.** Each seat sets its own pace, as in the raid, and the end card names each. A false pace cheats only the party's own night, and nothing here is ranked.
- **Joining.** Friends by link, a guest among them; a friend's ask; a camp's room. Strangers are decision 7.
- **The service.** A third game in `GameRoom`. The room lays out the night from the seed. The browser sends one message for a word done, one for a key that pops gnats, one for the flare and one for a card. The room keeps what was scattered and by whom, the logs and the wave, decides who was first to a word, and works out a log lost from the laid-out night, with no tick. About one message a second a person, inside the limit. Four set phrases are added at the end of the list: "I take the left.", "I take the right.", "Help in the ring.", "Use the flare."
- **Doubt.** Whether two people's sparks in one wood are too much to read on a phone. The boards show it at 390 px; hands must say.

### Shape B. Two camps, two fires

Two sides of one to four, each with its own fire. The same night comes to both.

- **What each person sees.** Their own wood, whole, and the other fire small beside it (above it on a phone) with its logs.
- **How words are shared out.** Each camp plays shape A among its own.
- **Fairness.** Each camp's night is sized to its own people's paces, so a camp at 30 can beat a camp at 90. The win goes to the camp with more logs at dawn, then the cleaner typing. Nothing is thrown at the other camp: an attack would make the stronger side stronger.
- **The weak point.** A side that declares a low pace and types fast wins, as Tug of War's first rule found. So this shape is for friends and camps, counts for nothing, and the end card names every pace.
- **Leaving, joining, the service.** As shape A. The room runs two fires from one seed, and relays each fire's logs to the other side.

### Shape C. A watch shared through the night

Two to four people, one fire, and the night taken in turns.

- **What each person sees.** The same wood. One person is on watch for each wave and types the creatures. The others tend: a plain line of words at the foot of their screen, and each line typed without a wrong key keeps the ring wide for the one on watch. A line with wrong keys lets it narrow.
- **How words are shared out.** The creatures go to the watch, sized to that person's pace. The lines go to everyone else. The watch passes on at each rest, in the order of the seats.
- **Unequal speeds.** This is the kindest shape. A slow, careful typist tends well, and the wave they watch is their own size. Nobody is idle, which is what ended the live Word chain.
- **Leaving.** The game takes a watch whose person has gone, and tends for them.
- **The service.** As shape A, and a message for each line finished.
- **Doubt.** Whether tending is a game or a chore. It is tried by two people on paper, with a stopwatch, before any code.

### Also: beside a friend's night

Not a room at all. Tonight can be played beside a kept night of a friend's, drawn as a small second fire whose logs fall when theirs fell. It needs only the fixed night and the keys the board already receives, kept for the day. Nobody waits, which matters on a site where two people at once is still uncommon. It comes with the board (release K6) if the owner wants it, as decision 9.

The base all of this stands on, with Fireworks and Guard beside it and what it costs the service, is `plans/games-together.md`.

### Recommended first: shape A

It is the one the owner pictured, and it is truly together. It fits the room that exists, and it is good with one person and three seats played by the game. Shape B is the same room twice and comes after. Shape C waits for hands.

## 7. A leaderboard

### How the other games' boards work

One board for each game and mode (`games/game-boards.js`), kept by the service. A round begins with a ticket that carries a seed and the day; the shell keeps every key with its time; the round is posted with what it claims; and the service checks the timing as it does a test's, then either plays the keys again on the game's own rules (Ciphers, Typing Golf, Word chain, Word ladder) or holds the score to what the keys could earn (the action games). Boards show this week and all time, and the daily ones today and all time, one round a day an account.

Keep the Fire has no board, and no note says why. The likely reason is that the second check cannot hold it: one key can pop ten gnats, and split, sweep, ember and the flare scatter creatures with no key at all, so a bound on the score by the keys would be loose enough to mean nothing.

### What is ranked, and why it is fair

Two boards. Each can be said in a sentence, and neither is thin.

**Tonight** (today, and all time). The day's night, ranked by score. Everyone meets the same night, so luck is the same for all. The score is the game's own, weighted by pace, and so mostly speed (section 2). The board says so, shows each row's pace, and **opens on the people near your pace**, within 10 either way, with one control to see everyone. It is a view and not a set of separate boards, so nobody stands on a board of three. Your place is told both ways: "3rd of 9 near your pace, 12th of 41 among everyone."

**The watch** (this week, and all time). Ranked by the pace of the last wave cleared, then by logs left, then by the earlier night. One ladder for everyone and nothing to declare, so there is nothing to gain by choosing a low pace. It is the fairest single number the game can give.

Short night and Long night keep a person's own bests and get no board (decision 5): their words come from each person's own list, in that person's language, and their creatures come as the night goes, so no two people ever meet the same night and the service cannot play one again to prove it; making them provable would change them, and then the bests would no longer stand.

A night near your pace could be gamed by playing well under one's speed. Two things stand against it: the score at a low pace is lower for the same hands (11,100 at pace 40 against 14,100 at 50, for a typist at 50), and the service reads the speed of the hands from the keys. A night typed 25 or more above its pace is listed among everyone and not near that pace.

### One board or several, daily or for all time, the same night or not

- Two boards, as above.
- Tonight is daily, with an all-time list of best daily scores. The watch is weekly with all time, as the action games are.
- Tonight is the same night for everyone, from the day. The watch is drawn from the ticket's seed, so no two are alike, and its measure does not need them to be.

### How a night is proven

By the checks the site already has, and the stronger of the two:

1. A ticket, single use, with the seed and the day (`POST /lb/games/ticket`).
2. The shell's key log.
3. The timing checks every board makes (`engine/verify.js`): no faster than a person, and timed like one.
4. **A replay.** The service plays the keys again with `replayFire` on `fire-rules.js`, from the seed or the day, and the board shows the service's score, as it does for Ciphers and Typing Golf. Words come from a pool the service holds, drawn by the seed.

A short night is about 7,500 ticks, and a long watch 20,000. The service has little time for each request, so the replay's time is measured in a Worker test before the board is promised, and the watch is capped at the length that fits. If it does not fit a plain request, the replay is done in a room of its own, which has far more time for one request (`plans/games-together.md`, T1).

Boss raid and Tug of War are not replayed, only bounded, so a night played together stays off every board.

### Practice and ranked

- **Ranked:** Tonight, the first night of the day, signed in; and the watch, signed in. The start screen does not ask; the end card says where the night stands.
- **Practice:** every other night. Tonight again the same day ("Play it again for practice"). Short and Long nights. One at a time. Anything signed out, where bests are the browser's own. A child's place, which has no boards. A night with the pause held past the ticket's three hours.
- The end card says which it was, in one line, in words true in both builds.

### Bests people hold now

- Bests of Short night, Long night and One at a time stay, and stay beatable, because those nights do not change (section 3).
- A best was never proven, so none is carried to a board. The boards begin empty on the day they open.
- If a new night's rules change after its board opens, the board is replaced, as Boss Battle's was: the old one is closed and still read, and a new id begins (`REPLACED_BOARDS`). Tonight is safer than most, since each day is its own. The watch's rules are held by the balance gate from its first day.

## 8. Releases, in order

Each is one release with its What's new entry, worth having alone, and passes the gates it touches in both builds. S is a day or less, M two or three, L a week. None touches `games.js`, `catch.js` or `catch-rules.js`.

| # | Release | Size | Gates | Ceilings | Database |
|---|---|---|---|---|---|
| K1 | The feel: a streak that shows, a wrong key that shows, creatures that turn and run, the fire that kicks, one log left, dawn; the end card's waves and its line | M | `keep-the-fire` (parts 7, 9, 10), `games-frames`, `voice`, `calm`, `changelog` | none: no words or controls on the start screen | none |
| K2 | The light: pools, lit sides, shadows, trees, eyes in the dark, the stones | M | `keep-the-fire` (parts 6, 9, 10 and the slowed frame), `look` | none | none |
| K3 | The sounds: each creature's own, the key's rising note, the bed | S | `game-sounds`, `keep-the-fire` | none | none |
| K4 | The first night fits: the pace the hands showed, offered on the end card | S | `games`, `keep-the-fire`, `voice` | none | none |
| K5 | The fixed night, and Tonight, played by anyone; the three tabs become one list of nights | L | `keep-the-fire` (the replay agrees with play; the two old nights' figures unmoved), `balance`, `games`, `calm`, `voice`, `changelog` | `tabs` falls from 5; `words` may rise by Tonight's line, about 12, to be measured | none |
| K6 | The board for Tonight; the end card's place; beside a friend's night, if chosen | M | `game-boards` Worker test, `play-cost`-style test of the replay's time, `keep-the-fire`, `calm`, `voice` | the board page is new and gets its own | none for the board (`game_entries` and `game_daily` hold any board); kept keys for a friend's night need one new table |
| K7 | The owl, the fox and the firefly, with weather and the marsh, in Tonight | M | `balance` (Tonight's band), `keep-the-fire`, `game-sounds`, `games-words` | none | none |
| K8 | The watch, and its board | M | `balance`, `keep-the-fire`, `game-boards`, `calm` | `words` by the watch's line if the list shows one line at a time, none | none |
| K9 | One fire, side by side, for friends and camps | L | `together`, `rooms`, `play` and `play-cost` Worker tests, `keep-the-fire`, `calm` (`together.json`) | `together.json`: `words` by about 14 and `first` by 1, for a third game | the room's own storage; the day's counts as now |
| K10 | The bat, the snail, the ridge, the Elder's pack, the four cards, the marks and field notes | M | `balance`, `keep-the-fire`, `calm`, `anchors` if the guide gains a heading | field notes is a new page with its own | none |
| K11 | Two camps; then the shared watch, if hands liked it | M each | as K9 | as K9 | as K9 |

K1 to K4 change no rule and can go one after another as soon as the boards are approved. K5 is the turning point: the board and playing together both rest on it. A ceiling only goes down without the owner's word, so each rise above is asked for with its count when that release is built.

Words on the site for all of this follow `plans/copy.md`: night, wave, pace, personal best, wpm. Every sentence is true with accounts on and off: a line about the board sits inside the accounts switch, and Tonight's own line does not mention it.

## 9. What the two nights keep, in short

For the building sessions: `KINDS`, `NIGHTS`, `CARDS`, `CROSS`, `WAVE_S`, the scoring and the Elder as they are in `fire-rules.js` today, for the modes `fire-short`, `fire-long` and `fire-calm`. The new nights are new modes with their own keys in `src/_data/games.js` (`fire-tonight`, `fire-watch`), their own tables in the rules, and their own bands in the balance gate.

## 10. Decisions open

1. **Colors.** Five, as the rule stands, or about a dozen for this stage. **Recommended:** five.
2. **The gorilla with motion off.** The rule says the mascot is not drawn with reduced motion. A still gorilla would move nothing and keep the fire company. **Recommended:** allow it, still, in this stage.
3. **The two nights stay as they are,** and growth goes into Tonight and the watch. **Recommended:** yes.
4. **A bed of sound:** the crackle more often, a low breath, crickets. **Recommended:** yes, as grains, and still no music.
5. **Which boards.** Tonight and the watch, or Short and Long nights as well. **Recommended:** the two.
6. **Which shape together first.** **Recommended:** one fire, side by side.
7. **Strangers in the fire's room.** **Recommended:** not at first, as the game rooms have it now; friends, guests by link, and camps.
8. **The three tabs become one list of nights.** **Recommended:** yes. It is the only way to add nights without adding controls.
9. **Beside a friend's night.** **Recommended:** yes, with the board, if the kept keys fit the service's day.
10. **A scattered creature runs away** and is not destroyed. **Recommended:** yes.
11. **Tonight changes at midnight, UTC,** as the other daily boards do. **Recommended:** yes.
12. **The names:** Tonight, The watch, field notes; owl, fox, firefly, bat, snail; watch, coals, tinder, keen; the marsh, the ridge. **Recommended:** as listed. The card "watch" and the night "The watch" share a word; if that jars, the card is "lookout".

## 11. Not verified

- No person has played the sketch on the boards or heard its sounds on a real speaker. Its rules are a loop for looking, not a balance.
- No real phone, no real phone keyboard, no screen reader.
- The figures for the two nights come from the game's own scripted typist. The browser nights confirmed the screens, the frames and the faults, not the win rates: the browser's typist was slowed by its own harness and lost more.
- The replay's time in the service is not measured. The board for the watch depends on it.
- **Measured, and decided (December 24, 2026).** Playing a night again from its keys needs the round moved to fixed steps in the rules, every draw taken from the ticket's seed, the words included, and the pace and the phone's narrower rules claimed with the round. In Node a Tonight is about 8,700 steps and 19 ms of processor time; a watch of 23 minutes is about 42,000 steps and 74 ms at the middle, 300 ms at the worst. The account service is on a plan that gives a request about 10 ms, so the coordinating session, deciding in the owner's place, ruled the replay out: the boards for Tonight and the watch are held to bounds, as the other action games are, and the fixed steps are left alone. If the service's plan changes, this is the work to take up; a replay that steps only from event to event would cost less and is not designed.
- The shared watch has not been tried by two people.
- The new creatures have no bands in the balance gate yet. The owl's veer and the fox's spring were judged by eye.
- What the rooms hold was read in the code and its tests, not tried.

## 12. The boards

A private page, with its source in `notes/boards/keep-the-fire/`: `stage.js` (the wood drawn anew, both ways), `sound.js` (the 35 sounds, in the game's own form), `play.js` (the playable loop), `stills.js` (the screens at 390 and 1440 px in both themes), `index.html` and `boards.css`. `mascot.js` is the mascot as `lib/og/picture.js` draws it, written out by a script. Nothing on the site loads any of it.

---

# Part two: with the rules put aside

December 23, 2026. The owner read part one and asked for more: "do not limit this based on any rules i have made, have the agent go back and reevaluate how this changes things. i also want additional enemies and different effects for when each enemy is struck and defeated, etc. etc."

So this part designs the best version there could be, and marks every rule of the owner's that it bends, in one table, so each can be decided knowingly (section 21). A second private page holds a playable sketch with twelve creatures, their effects and their sounds, and a gallery where each can be pressed. Its source is `notes/boards/keep-the-fire-free/`. Nothing is built in the site.

What stays, because it is not style: a key is answered at once on an ordinary phone; nothing flashes; the game can be played without sound, without color alone, and with motion off; nothing is bought; no typed words between strangers; a child's place stays closed to strangers; and every line and drawing is our own.

## 13. What changes from part one, choice by choice

| Part one said | Now | Why |
|---|---|---|
| Five colors; a dozen at most | Full color, on a dark ground | Twelve creatures cannot be told apart at a glance as dark shapes with a lit edge. Thirty certainly cannot. |
| Three new creatures, two more later | A bestiary of 30, five of them great ones | The owner asked for it, and the effects below make each worth meeting. |
| One set of effects for all | Eight moments, and each creature answers every one in its own way | Section 15. |
| The gorilla nods, leans and hops | The gorilla has six drawn poses and is lit by the fire | Section 16. |
| No music | Quiet music that follows the danger | Section 17. I think the game is better with it. |
| Short and Long night are the game; Tonight and the watch are added | The wood, a story of fifteen nights across five places, is the game a person meets first. Short and Long night stay, as Classic. | A first night that teaches one creature at a time is a better start than one that fits only a typist near 40. |
| Two boards | A board for each place, the watch, and two against two | More to climb. |
| Friends and camps first | Strangers from the first day; parties to eight | A room that waits for friends is often empty. |
| No goals but marks and field notes | Places, tools, helpers, secrets and a story | Section 18. |
| Motion off shows the least | Motion off shows the best still | Section 16. |

## 14. The bestiary

Thirty, in five places. Each has a look, a walk, a kind of word, a trick, and a way of being beaten, and each is first met alone, on a wave made for it, with one line that names its trick. The twelve marked with a star are drawn and playable on the page.

### The clearing (nights 1 to 3)

| Creature | First met | Look and walk | Its words | Its trick | Beaten by |
|---|---|---|---|---|---|
| Moth* | Night 1, wave 1 | Pale wings, eye spots. Flutters and weaves. | 3 or 4 letters | None. The first lesson. | Its word. |
| Gnats | Night 1, wave 2 | A loose bunch. | Single letters | A key clears every gnat that carries it. | The fewest keys. |
| Beetle* | Night 1, wave 2 | A teal shell. Steady. | 5 to 7 | Each key shows as a crack in its shell. | Its word. It teaches reading progress on the creature. |
| Boar* | Night 1, wave 3 | Brown, tusked. Slow, then a charge. | 8 to 10 | Once the light touches it, it charges at twice the speed. Takes two logs. | Starting its word while it is in the dark. |
| Firefly*, a friend | Night 1, wave 4 | A small light. Drifts round the ring. | 5 or 6 | Harms nothing; gone in ten seconds. | Its word widens the ring a while. A choice. |
| Owl* | Night 2 | Tawny, wings wide. Glides on a curve. | 4 or 5 | A wrong key and it veers away to come round. | A clean word. |
| Fox* | Night 2, wave 2 | Rust, white tail tip. Trots. | Two halves of 3 or 4 | Springs to another side at the half. | Finding it twice. |
| Hedgehog* | Night 2, wave 3 | Dark quills, pale tips. Trundles. | 5 or 6 | A wrong key and it curls for a moment; nothing can be typed at it. | No wrong keys, or patience. |
| **The Elder*** | Night 3, the last wave | A stag of moss and bark. | A phrase of three words | At each word it gives ground and a pack of moths comes from behind it. | The phrase, with the moths between. |

### The marsh (nights 4 to 6)

| Creature | First met | Look and walk | Its words | Its trick | Beaten by |
|---|---|---|---|---|---|
| Toad* | Night 4 | Green, a pale throat. Sits still. | 3 or 4 | Hops one long hop each time any other word is finished. | Taking it early. |
| Snail* | Night 4, wave 2 | A red spiral shell. Very slow. | 11 to 14 | Keeps what was typed when let go. | Typing it in pieces. |
| Dragonfly | Night 5 | Blue, four wings. Darts and hangs. | Three words of 2 letters | Each little word sends it darting to a new place. | Three quick finds. |
| Heron | Night 5, wave 3 | Grey, tall. Stands on one leg, then three fast strides. | 6 to 8 | Stands still while its word is being typed and strides when it is not. | Not letting go of it. |
| False light | Night 6 | Like a firefly, but blue and flickering. | 7 to 9 | It is not a friend: its word does nothing, and it leads a moth in behind it. | Telling it from a firefly, and leaving it. |
| **The Marsh Light** | Night 6, the last wave | One great pale flame over the water. | A line of five short words | Each word splits a wisp from it, which comes for the fire with a word of its own. | The line, and the five wisps. |

### The ridge (nights 7 to 9)

| Creature | First met | Look and walk | Its words | Its trick | Beaten by |
|---|---|---|---|---|---|
| Bats* | Night 7 | Violet, two together. | 3 to 5 | The same word twice. | Typing it again from memory. |
| Crow* | Night 7, wave 2 | Black with a blue sheen. The quickest. | 4 to 6 | At the fire it flies off slowly with a log, and has a new word. | On the way in, or on the way out to win the log back. |
| Wolves | Night 8 | Three, grey, the leader larger. | 4, 4 and 7 | Beat the leader first and the others howl and quicken. | The two, then the leader. |
| Goat | Night 8, wave 3 | White, horned. Leaps from rock to rock. | 5 to 7 | It can only be typed while it stands; a leap drops nothing but takes a second. | Bursts of typing between leaps. |
| Hawk | Night 9 | A shadow first, then the bird. | 3 letters | One second from shadow to strike. | A word typed the moment it shows. |
| **The Bear** | Night 9, the last wave | Great and dark, in three parts. | A word, a word, a phrase | First its paw (a long word). Then its roar, which blows the ring narrow until a short word is typed. Then the phrase. | Each part in turn, with the wood still coming. |

### The old orchard (nights 10 to 12)

| Creature | First met | Look and walk | Its words | Its trick | Beaten by |
|---|---|---|---|---|---|
| Mice | Night 10 | Six in a line, nose to tail. | 2 letters each | They come as a line, and a clean run of them is a chain. | Rhythm. |
| Wasp | Night 10, wave 2 | Striped, loud. | 4 or 5 | Quicker with each wrong key typed at anything. | Care everywhere. |
| Badger | Night 11 | Striped face. Digs. | 6 to 8 | Goes under at the ring's edge and comes up nearer. Its word stays on its mound. | Typing at the mound. |
| Magpie | Night 11, wave 3 | Black and white. Hops. | 5 or 6 | Takes a flare, not a log, and can be caught as the crow can. | On the way in or out. |
| **The Storm** | Night 12, the last wave | Wind, then rain. No animal at all. | Words that ride the gusts across the stage | The fire leans and shrinks; each word caught gives it shelter. Three gusts, each longer. | Catching words as they cross. |

### The high snow (nights 13 to 15)

| Creature | First met | Look and walk | Its words | Its trick | Beaten by |
|---|---|---|---|---|---|
| Hare | Night 13 | White, long ears. Zigzags. | 4 or 5 | Changes side at every third key. | Keeping the eyes on it. |
| Lynx | Night 14 | Pale, tufted ears. Stalks. | 7 to 9 | Moves only while something else is being typed. | Taking it first, or all at once. |
| Elk | Night 14, wave 3 | Tall, slow. Takes two logs. | Two words of 6 | Its second word shows only when the first is done. | Two words, back to back. |
| **The White Owl** | Night 15, the last wave | The owl of night 2, grown vast. Three passes. | Three phrases | Each pass asks for a phrase with no wrong key. A wrong key and the pass is lost, and it takes a log. | Three clean phrases. |

### Pairs that work together

- **Crow and fox.** While a crow circles, a fox is quicker. Take the crow first.
- **Toad and gnats.** A toad that reaches a bunch of gnats eats one, and its word gains a letter.
- **Wolves.** The leader last.
- **Owl and mice.** An owl left alone will take two mice for you before it turns to the fire. A temptation.
- **Wasp and anything.** It makes every other creature's wrong keys matter.
- **False light and moth.** One leads the other in.

### What I would not add, even now

A creature whose word is hidden; one that must be clicked; one whose word is typed backward or twice a letter, which would train the hands wrongly; and one that takes away a tool for good.

## 15. Effects: eight moments, and no two creatures alike

Every creature has the same eight moments, so a player learns the grammar once. Each creature answers every moment in its own way, in what is seen, how it moves, and what is heard.

| Moment | What every creature does | What makes it its own |
|---|---|---|
| Its first letter is typed | A gold ring closes on it, and a ring is drawn on the ground beneath it. | It notices in its own way: the moth's wings stop, the beetle raises its pincers, the boar paws dust, the owl's ears lift, the fox's ears prick, the hedgehog bristles, the toad's throat fills, the bats ring with sound, the crow lifts its wings, the snail's horns draw in, the firefly brightens, the Elder lowers its antlers. Its cry, short and rising. |
| Each right key | A spark arcs from the fire and lands. It flinches back a few pixels. | What flies off it: wing dust, chips of shell, tufts of fur, feathers, quills, drops, rings of sound, motes of light, leaves. Its own tick, a step higher with each letter. |
| A wrong key | The spark falls short and goes to ash. Its word shakes once. | It answers: the boar snorts two puffs, the hedgehog curls, the toad flicks its tongue, the fox flicks its tail, the owl veers, the crow sheds a feather, the snail blows a bubble, the Elder stamps. Its cry twice, mocking. |
| A near thing | A pale ring goes out from the fire, the camera comes in a little, dust rises where it stopped. "A near thing" is named. | A heart's beat under its cry. |
| Beaten | It leaves in its own way, and what it sheds bursts away from the fire. | The moth spirals off; the beetle flips on its back, rights itself and runs; the boar skids on its heels and bolts; the owl wheels and climbs; the fox turns head over tail; the hedgehog rolls away as a ball; the toad takes three long hops; the snail pulls into its shell, which spins away; the bats tumble; the crow lifts off shedding feathers; the firefly flies into the fire and feeds it; the Elder kneels, sheds its leaves, and sinks into the wood. Its cry, falling. |
| Beaten with no wrong key | What it sheds leaves as one even ring, with a ring of gold and five small stars. | Its cry, and a bright fifth above it. |
| Beaten in a chain | A line of embers runs from the last creature beaten to this one, and the count is named from three. | Its cry, and a run of notes one longer for each in the chain. |
| It reaches the fire | The fire drops and sparks fly. | The moth flies into the flame; the beetle rolls a log out; the boar sends two flying; the owl lifts one straight up; the fox snatches one and runs; the hedgehog scatters the embers; the toad sits on the coals, which steam; the snail damps them; the bats carry one off between them; the crow flies off slowly with one, and can be caught; the Elder treads three into the ground. Its cry over the thud. |

**The test for a new creature.** It is not accepted until, in the gallery, a person with eyes shut can name it from each moment, and with the sound off can name it from what flies and how it leaves. The eighteen not yet drawn each have their three signatures written before they are drawn (the dragonfly: scales of light, a dart straight up, a thin buzz; the wolves: grey fur, a turn and a lope with a look back, a howl; and so on, in the release that draws them).

**Typing must feel as if it lands.** Four things do it, and all are in the sketch: the spark leaves on the key and lands within a tenth of a second; the creature moves when it lands; something of the creature's own comes off it; and its own sound answers, higher with each letter, so a word is a rising phrase that the last letter resolves. With motion off the spark is not drawn and the rest happens at once.

## 16. The gorilla, the fire, the wood, the weather, the light and the camera

- **The gorilla.** Six poses, each drawn to the art standard and approved before it is used: sitting and tending; an arm out, throwing; standing with an arm across the fire when one log is left; both arms up at dawn; head down when the fire is out; asleep, in the rest between nights of the story. It is lit by the fire on the side that faces it, which is the one way its ink and paper change. It still never stands over a word.
- **The fire.** Four colors of flame, a glow that the streak widens, embers, and a ring of stones that are lit or dark. Each log is a log: it can be seen to leave.
- **The wood.** Each place has its own ground, trees and small things: mushrooms and fallen leaves in the clearing, reeds and standing water in the marsh, rock and thin pines on the ridge, old apple trees and a wall in the orchard, snow and bare birches at the top. Trees are moonlit on one side and firelit on the other.
- **The weather.** Wind, fog, rain, snow, a clear cold night with stars, each seen and heard, and each changing one thing in the rules (part one, section 3).
- **The light.** Smooth, warm, and it reaches: creatures, trees, stones and the gorilla are all lit by where they stand. The dark stays dark.
- **The camera.** It leans a little toward the word in hand, comes in by a twentieth when one log is left, comes in for a near thing, and jolts when a log is lost. Never more than a few pixels of travel, so a word is never chased.
- **Motion off: the best still.** No sparks, no camera, no sway. But every state is drawn: each pose of the gorilla, each size of fire, each creature's noticing and curling, and a soft fade of a third of a second where a creature leaves. It should be a handsome game that does not move, not a lesser one.
- **Without color alone.** Every creature differs in outline and in trick, and its word and its name are text. The gallery is checked in grey.

## 17. Sound, and music

- **Each creature has a voice:** one cry and the pitch it sits at. The moth is a flutter of dry noise; the beetle a wooden click; the boar a low rough grunt; the owl two pure notes; the fox a yip that bends up; the hedgehog a rattle; the toad a low croak that beats; the snail a slow wet slide; the bats a pair of very high chirps; the crow a harsh caw; the firefly a bell; the Elder a horn of two notes a fifth apart. Each of the eight moments uses the cry differently, so twelve creatures give 96 sounds from twelve small recipes. The sketch has all of them.
- **They still start low.** A hundred sounds a minute must not wear. This is kept because it is better.
- **Music.** Made in the browser from the same two voices; nothing is recorded. Four bars, slow. A low drone is always there. A plucked line joins when something is in the light. A quicker upper line and a soft drum join when the fire is low or a great one walks, and with one log left the bass drops a step. It stops with a pause. It has its own switch on the start screen and in the pause menu, apart from the sounds'. Each place would have its own four bars. I think the game is better with it, quiet: it tells the danger a moment before the eye finds it.

## 18. Things to grow into

- **A story across nights.** Fifteen nights in five places. The gorilla is crossing the wood, and keeps a fire each night. Each night ends with one short line, and each place with a picture. Losing a night costs nothing: it is played again. At the end the Elder comes to the last fire and sits down.
- **Places.** A map of five, opened in order. A place finished can be played again at any pace, and has its own board.
- **Tools.** Found in the wood, one for each place finished, and one is chosen before a night. Each changes how a night is played and none makes it easier, so a board stays fair: the bellows (two flares, a narrower ring); the long stick (a word of four letters or fewer lands at once); the lantern (a second small light, set down by typing its word); the whistle (calls a firefly once a wave, and a false light now and then); the kettle (a log lost comes back if the next wave is clean).
- **Helpers.** Wood creatures that come to sit by the fire, never pets: a firefly kept in a jar, which marks the side the next creature comes from; the owl of night 2, which after a place played without a wrong key at it takes one moth a wave.
- **Choices between waves.** The cards of part one, with four more, and at each place's great one a choice of two ways to meet it.
- **Secrets.** A creature met only on a night with no log lost (a white moth, whose word is the place's name). A sixth place, the hollow oak, opened by beating each great one cleanly. A line in the story that changes with the tool carried.
- **The bestiary.** A page that fills as creatures are met: each one's picture, its trick once learned, and how many have been scattered. The gallery on the boards is its first draft.

None of these is a streak, a reward for a day, or a thing lost by staying away.

## 19. Together, and against, without the limits

- **Strangers from the first day,** by Play now, with set phrases only. Never in a child's place.
- **A great fire for up to eight.** Two rings: an inner one, which is everyone's, and an outer one in eight sides. The great ones are sized to the party, and each part of one goes to a different person.
- **Two against two, ranked.** Two fires and the same night at both (part one, shape B). It can be ranked once a round's proof exists (`plans/games-together.md`, T1), with each person's pace set by the service from their own counted tests and nothing declared.
- **The long night.** Once a week, a night of three hours that anyone may join and leave: a fire for all, with a count of how many kept it.

## 20. What I would keep, even with no rule

1. **One question at a time.** The first letter picks a creature, and no two begin with the same key.
2. **Words as plain text,** whole and sharp, in the reader's font, never drawn on a creature and never hidden.
3. **A dark wood.** Color is for what the fire lights.
4. **A scattered creature runs away.** Nothing is killed.
5. **No streak of days.** A story gives a reason to return that does not punish staying away.
6. **Sounds that start low.**
7. **Nothing kept between nights makes the next one easier.**
8. **The two nights people hold bests in stay playable, as Classic,** with those bests shown.
9. **The pace is chosen before Start,** and a night never leans on how it is going.
10. **One at a time,** for every night of the story.

## 21. The owner's rules this design bends

| The rule | Where it is | What the design does | My answer |
|---|---|---|---|
| A stage keeps its own ground and up to five colors | `CLAUDE.md`, "In games, sounds start on" | Full color in this game's stage | Bend it, for this game |
| The mascot's ink and paper follow the theme; only the bandana keeps its color | `CLAUDE.md`, "Avatars and quarters items"; `art/STANDARD.md`, 3 | The gorilla is lit by the fire, inside the stage only | Bend it, in the stage only |
| The mascot acts with its approved faces and one drawing | `docs/rules.md`, December 22, 2026 | Six poses, each approved | Bend it |
| The mascot is not drawn with motion off | the same | A still gorilla | Bend it |
| No music | `plans/games.md`, decision 6 | Music that follows the danger, with its own switch | Bend it; on, quiet |
| A page's ceiling only goes down | `plans/quiet.md` | The start screen keeps its ceiling; the map, the bestiary and the tools are new pages with their own | Keep the start screen's; allow the new pages |
| No missions, streaks or rewards in games | `plans/games.md`, "Not asked" | A story, tools and a bestiary; still no streaks, coins or XP | Bend for those three |
| Boards for Tonight and the watch only | part one, decision 5 | A board for each place, and two against two | Bend it |
| No strangers in a game's room at first | `plans/games.md`, decision 9 | Play now from the first day | Bend it |
| Short and Long night are the game | part one, section 3 | They become Classic; the story is met first | Bend it; bests kept and shown |
| Motion off shows a still frame | `art/STANDARD.md`, 7 | The best still, with a soft fade | Bend it |
| Sounds start on, low | `CLAUDE.md` | Unchanged | Keep it |
| Text is never cut off | `CLAUDE.md` | Unchanged | Keep it |
| Icons and drawings are our own | `CLAUDE.md` | Unchanged | Keep it |

## 21a. The keeper is the player's own

The owner, the same day: "oh and for keep the fire ask the session to bring in the users profile pic/outfit/etc if possible". It is possible, and the second sketch does it: a row of five quite different keepers to choose from, and a second to sit across the fire, each drawn by the site's own picture and outfit code (`lib/og/picture.js`, `lib/og/outfit-core.js`) from the site's own item drawings. No second set of items is made.

**What a picture is now.** A head and shoulders in the mark's 512 units: one of six characters, one of ten faces, a bandana, and what is worn on it: a fabric for the bandana, at most four pieces of gear (on the head, on the face, at the neck, on the back, a flag), and the looks (a beard, a scar, a tattoo). Each face piece is moved to each head's own eye, mouth or cheek, and some carry a drawing for a head they would not otherwise fit. Only the gorilla has a whole figure, the mark that carries the keyboard; the other five characters are a head and shoulders and nothing below.

### How worn things sit on a figure that moves

| The movement | What is needed | Second drawings |
|---|---|---|
| A nod, a lean, a hop, a flinch, a shiver | The whole figure moves as one piece, with everything on it. Every item follows as it is. | None |
| A change of face (surprised at a loss, proud at dawn, tired when the fire is out) | The ten faces exist for all six characters, and the face pieces sit at anchors that do not move with the expression. The resting face is the one the person chose. | None |
| Turning to face the other way | The figure is mirrored. A country flag, a camp flag, and any item with letters or a number would then read backward, so each of those is turned back inside the mirrored figure, in code. Which items those are is a list a gate keeps. | None; one list |
| Something at the neck that swings (tags, a medal, a compass) | Each worn piece is already a group of its own in the drawing, so the neck's group turns a few degrees about its top on a hop. | None |
| A body for the five other characters | They have none. In the sketch they sit behind a log. | Five, or three if the two female gorillas share one and the two orangutans share one |
| A reach, to throw | An arm, drawn for each body. Nothing is worn on an arm, so no item is redrawn. | One for each body: four |
| A cheer, both arms up | As above. | Four |
| Shielding the fire, asleep, head down | The three other poses of section 16, if the owner wants them. | Four each: twelve |

So the least that makes every person's own keeper sit at the fire and cheer is **eleven new drawings**, all of bodies and arms, and none of items. All six poses for all bodies is twenty-three. Each is drawn to the art standard and approved, as section 16 says.

What does not come to the fire: a frame and a background, which belong to the round picture; a cursor; and an effect, except that an effect a person owns may play once at dawn. A nameplate a person owns is the plate their name stands on. The rank's patch shows on the shoulder. A keyboard a person owns lies on the ground beside them, drawn as their desk's is; the gorilla's own body stays the G board, as the rule has it.

### The other cases

- **A visitor with no account, or a person who has chosen nothing:** the plain gorilla. A picture and worn things kept in the browser are used as they are, since that is where a signed-out person's picture already lives.
- **An item sold or taken off:** the figure is made at the start of each night from what is worn then. A night under way keeps its figure to its end. In a room, each seat's picture and worn list are the account service's own, as on a person's public page: only what the account holds, and nothing while Show what I wear is off, when the seat shows the picture alone.
- **A new item later:** it needs nothing here. It is drawn by the same code from the same files. An id this build does not know is left off, as the outfit already does.
- **Colors by firelight:** the figure's ink and paper are the stage's own in both themes, as the mascot's are in the game now. Worn things keep their colors, and the fire's warmth is laid over the side that faces it, never more than about two fifths. Every item already carries a pale edge for standing on any ground; a gate measures each item's edge against the lit ground and the dark at 3 to 1, as the pictures' gate measures bandanas.
- **The orangutans and the other faces:** every head takes every face and every item now, so they come as they are. The orangutans' hair keeps its color.
- **A child's place:** the child's own picture, from the browser. No names of others are ever shown, and there is no room to show them in.

### Weight

The pictures are made before the night begins and never while a key waits. Each worn item is its own small file, and only those worn are loaded, as the header's picture does now. A dressed figure is 12 to 35 KB as a drawing for each face. The four faces a night needs are drawn once into one picture in memory before the countdown, and from then on a frame copies from it, which costs what the mascot costs today. Eight keepers at one fire are eight such pictures, made while the lobby waits. A figure that has not arrived by the countdown is the plain gorilla until it does, and it is swapped in at a rest, never mid-wave.

### One figure, made once

Yes. The figure is one module beside the picture's, `lib/og/figure.js`: a person's picture, worn things, a pose and a facing in; a drawing out. Keep the Fire uses it first. The same call serves a seat in the shared end card, a replay, the crowd's front row in Fireworks, a guard on Guard's wall, and the crew on the airship, so a person is the same figure everywhere and the bodies are drawn once. The crew game's session has been told.

### What this bends

| The rule | What the design does | My answer |
|---|---|---|
| Only the gorilla has the whole mark | The five other characters gain a body, for the figure only; the round picture is unchanged | Bend it |
| The gorilla always holds the G board; a keyboard owned sits on the desk | Unchanged: the body is the G board, and an owned keyboard lies beside the keeper | Keep it |
| Ink and paper follow the theme | In the stage they are the stage's own, as the mascot's are there now | As now |

## 21b. The first release, whole by itself

Thirty creatures is where the game is going. It is not what is built first. The first release of this design has to be a whole game if nothing after it were ever made, and this is what it holds:

- **One place, the clearing, and three nights in it,** as a short story with a line at the end of each.
- **Nine creatures:** the moth, gnats, the beetle, the boar and the firefly on the first night; the owl, the fox and the hedgehog on the second; and the Elder, as a great one in three parts, to end the third. Each is met alone first, on a wave made for it.
- **All eight moments for each of the nine,** with its own voice. Nothing ships with a borrowed effect.
- **The light, the camera and the fire** of the sketch, with motion off drawn as the best still.
- **The player's own keeper,** as the gorilla whole and the other characters seated, with the nod, the lean, the hop and the four faces. The reach and the cheer follow when their drawings are approved.
- **Music,** with its switch.
- **Classic:** Short night and Long night as they are, with their bests shown.
- **One at a time** for all three nights.

It leaves out, each for a later release that stands by itself: the other four places and their twenty-one creatures, tools, helpers, secrets, the bestiary page, boards, and everything played together. A person who meets only this release has a beginning, three nights that differ, a climax and an end.

### What a frame costs, measured

The second sketch, with six creatures sent in at once and two keepers at the fire, by the stage's own work each frame:

| Where | Median | 95th percentile |
|---|---|---|
| 1440 px, this machine | 1.2 ms | 1.9 ms |
| 1440 px, the processor slowed four times | 5.5 ms | 11.9 ms |
| 390 px, slowed four times | 6.0 ms | 12.7 ms |
| 390 px, slowed four times, without the moonlit edge | 4.8 ms | 8.8 ms |

The game as it is now spends 7.9 ms at the 95th percentile on the same slowed phone. So full color, the camera, two keepers and every creature's bits cost about 1 ms more there, and the moonlit edge on creatures in the dark, drawn live with a blur as the sketch does, costs about 4 more. Two things follow, and both are fixed now, before more is drawn:

- **The edge is drawn once.** Each creature's moonlit edge is painted into its own small picture when the night begins, and copied each frame. It is never blurred live.
- **What flies is capped.** At most 14 bits for a creature beaten and 36 for a great one, 4 for a key, and 240 in the air at once on a phone, 480 elsewhere. The sketch keeps to the first three and allows 700 in the air; the build takes the lower figures.

The ceiling for the build stays the gate's: under 4 ms at the 95th percentile on the gate's machine, and under 12 ms slowed four times.

## 22. How the releases change

K1 to K4 stand, drawn in full color if the owner says yes to it. Then:

| # | Release | Size |
|---|---|---|
| W1 | The first release of section 21b: the clearing, three nights, nine creatures with their eight moments, the light and the camera, the player's own keeper, music, and Classic | L, in two or three parts if the owner prefers |
| W2 | Music, with its switch | S |
| W3 | The gorilla's six poses | M, after the owner approves each |
| W4 | Tonight and its board, with the clearing's creatures | M |
| W5 | The marsh, with its five creatures and the Marsh Light; the first tool | L |
| W6 | The ridge and the Bear; then the orchard and the Storm; then the high snow and the White Owl, one place a release | L each |
| W7 | The bestiary page, the map, and the secrets | M |
| W8 | The great fire for eight, and two against two | L, after `plans/games-together.md`, T1 and T2 |

The fixed night (K5) is still the turning point: the story's boards and everything played together rest on it.

## 23. Not verified, part two

- No person has played the second sketch, and its sounds and music were not heard on a real speaker.
- Its drawings are a sketch's. None is yet to the art standard, and the gorilla's poses are not drawn at all.
- Eighteen of the thirty creatures are written and not drawn. Their tricks have no figures.
- Whether thirty creatures and eight moments each still leave the wood quiet enough to read is the first thing hands must say.
- The frame was measured on the sketch, not on a real phone, and with six creatures, not the most a late wave could hold.
- The keepers in the sketch are still: they nod and hop as one piece. No body, arm or pose is drawn, and the five characters without a body sit behind a log.
- Which items carry letters, and so must be turned back in a mirrored figure, was not listed.

---

# Part three: wider still

December 23, 2026. The owner, having seen part two: "for keep the fire i'd like many different scenes so we can eventually have world building/level building for this. choices for word lists to be used, many more enemies types as well. perhaps different firing effects for the fire itself. also why not have the gorilla's fire at the enemies? the agent can break all of the rules".

So every rule in section 21 is free to bend, bodies for the other characters included, and section 31 lists what is bent, for the record. What stays is what is not style: a key answered at once on an ordinary phone; no harmful flashing; a game that can be played without sound, without color alone, and with motion off; nothing for money; no typed words between strangers; a child's place closed to strangers; our own drawings and lines; and no other game or site named here.

The sketch on the second private page is reworked to match: the gorilla throws, with four fires, three scenes, four lists of words, and twenty-one creatures.

## 24. The gorilla throws

Until now a spark left the fire. Now the keeper throws it, and the throw says what the typing was.

| The typing | The throw | Seen | Heard |
|---|---|---|---|
| A right key | An ember from his hand | A small bright dot on a short arc. It is larger with each letter of the word: the first of seven is a speck, the sixth a coal. | The creature's own tick, a step higher each letter |
| The last letter | A brand: a burning stick, turning as it flies | It lands a tenth of a second after the key, and the creature holds still until it does | The creature's cry, falling |
| A clean word | A gold brand | A ring of gold round it in the air, and the even ring of section 15 where it lands | A bright fifth over the cry |
| A fast word, a third over the pace | A bolt | It does not arc: a straight line, and it lands sooner | A short crack over the cry |
| A chain | The brand, and embers that run on | A line of embers from the creature before to this one | A run of notes, longer with the chain |
| A wrong key | A dud | It falls short and goes to ash, and the creature answers | A soft low tick, and the creature's mocking cry |

**The key is felt on the press.** Four things happen on the key itself, before anything flies: the sound; the keeper's arm and a spit of sparks at his hand; the letter marked on the word; and the creature's flinch. The flight is a picture of what has already happened, never a wait for it. The rules settle on the key.

**At 100 words a minute** there are eight keys a second. An ember is in the air for nine hundredths of a second, so at most one is in flight for a word at a time, and a brand a little longer. Embers are small and never crossed by a trail longer than a third of the way. Only the brand is large, and there is one a word. That is what keeps it from clutter, and the sketch can be watched at pace 100 to judge it.

**How a throw grows with the word.** By the letter, not by the word's length alone: each ember is larger than the last, so a long word ends in a heavy throw and a short one stays light. A word of eight letters or more ends in a brand that sheds sparks as it flies.

**A second player's throw** comes from their own side of the fire, in their own color: the ember is the fire's color, and its trail is the color of the thrower's bandana, or of the keyboard they own if they have one. Two people's throws are told apart at a glance, and each person's word carries their color on its plate.

**Motion off.** Nothing flies. The creature is struck where it stands, at once, and the keeper is drawn with his arm out for a third of a second.

## 25. The fire's own weapons

A fire is chosen before the night, or found. Each has a fuel that colors it, one thing it does, and one thing it costs, so that none is always best. Four are in the sketch.

| The fire | Fuel and color | What it does | What it costs | Its sound |
|---|---|---|---|---|
| **Hearth*** | Oak. Orange. | Nothing added. | Nothing. It is the measure for the others, and the one the boards use. | The plain crackle |
| **Leaping flame*** | Copper. Green. | A clean word leaps on to the nearest creature and types two of its letters. | A wrong key narrows the ring for three seconds. | A zip, rising |
| **Cold flame*** | Driftwood. Blue. | Each key slows what it strikes for two seconds. | The ring is smaller. | A glassy tick, and a hiss |
| **Forge*** | Charcoal. White. | Each word done drives back everything in the ring. | What is still in the dark comes a quarter faster. | A hammer's ring |
| Bonfire | Pine. Tall and yellow. | A wider ring. | It burns a log every second wave. | A roar under everything |
| Beacon | Birch bark. Pale. | It lights the dark: every creature is plain from the trees inward. | Nothing slows in the ring. | A steady hum |
| Peat | Peat. Low and red. | A creature beaten leaves a patch of fire for four seconds, and nothing crosses it. | A throw takes twice as long to land. | A slow thump |
| Tinder | Dry grass. Quick and white. | A streak of ten gives back a flare. | Four logs, not five. | A rattle of small cracks |

Fuels are found in scenes: copper in the ruins, driftwood on the beach, peat in the swamp. A fuel found is kept. None is bought, and none makes a night easier, only different: each fire's balance is held by the gate so that a typist at the pace sees dawn about as often with any of them.

## 26. Scenes, built from data

Many, not five. Each has its own light, weather, ground, paths and creatures. Three are in the sketch.

| Scene | Light and weather | Ground and paths | What is its own |
|---|---|---|---|
| The clearing* | Warm and close. Motes in the air. | Open on every side. | Where everything is learned. |
| The river* | Mist. A cool light off the water. | A band of water on one side, which creatures wade and are slowed by. Fliers are not. | Frogs, snails, and the first choice of where to look. |
| The snow* | Pale and far-reaching. Snow falls. | Bare birches. Open on one side only, so the wood comes from a half circle. | White creatures on white ground, read by their shadows and eyes. |
| The mountain pass | Wind, in gusts. | Two narrow paths between rocks: everything comes down one or the other. | Wolves, and the goat that leaps between the paths. |
| The cave | Dark but for the fire. Drips. | A roof: nothing comes from above the middle, and bats hang there. | An echo: every creature's cry comes twice. |
| The ruins | Moonlight through arches. | Walls with three doorways. | Statues that are only stone, until one is not. |
| The beach | A wide sky. The tide. | The sea on one side comes in and goes out, and takes the low ground with it. | Crabs that walk the ring before they come in. |
| The swamp | Green dusk. Marsh gas that flares. | Paths of firm ground between pools. | False lights. |
| The treetops | Lantern light on a platform. | No ground: creatures come along four branches and from the air. | Everything is from above or along a line. |
| The old railway | A signal lamp, red then green. | One straight track through the stage. | The Engine, a great one whose words come as carriages. |
| The old orchard | Low moon. Falling apples. | Rows: creatures come down the rows. | Wasps, mice in a line. |
| The burnt wood | Embers on the ground. Ash falls. | Open, with patches still smoking that slow whatever crosses. | The fire is nearly out at the start. |
| The lake ice | Blue and bright. | Ice all round: creatures slide the last third and cannot be slowed there. | Timing. |
| The canyon bridge | Sunset behind. Wind. | A rope bridge on each side: two ways in, and each can be cut for a wave by a word. | A choice of which way to close. |

Others written and not drawn: the meadow, the waterfall, the quarry, the bamboo grove, the hot springs, the salt marsh, the lighthouse rock, the desert's edge, the pine barrens, and the hollow oak, which is the secret one.

### A scene is one definition

Everything about a scene is data, so that a level editor can come later and a scene made in it is the same thing as one made by us.

```json
{
  "id": "river",
  "name": ["the", "river"],
  "sky": { "night": ["#07131f", "#0b1d24"], "dawn": ["#5a5878", "#4a4f5a"] },
  "ground": { "dark": "#0a1c1e", "tufts": ["#5fa06a", "#8fae6a"], "stone": "#7f8f90" },
  "light": { "ring": 0.46, "tint": null, "moon": "#7fa3c8" },
  "props": [
    { "kind": "willow", "count": 40, "band": [1.02, 1.48] },
    { "kind": "water", "from": 0.25, "to": 1.35, "at": 0.78, "wide": 0.26, "wade": 0.55 },
    { "kind": "reeds", "count": 24, "band": [0.6, 0.95], "near": "water" }
  ],
  "paths": [{ "from": 0, "to": 6.283, "weight": 1 }],
  "weather": [{ "kind": "mist", "bands": 7 }],
  "creatures": ["moth", "toad", "frog", "snail", "pondsnail", "luna", "hornet", "firefly", "bat"],
  "waves": [
    { "level": 1, "teach": "frog", "mix": { "moth": 4, "frog": 3 } },
    { "level": 2.5, "mix": { "moth": 3, "frog": 2, "toad": 1, "snail": 1 } },
    { "level": 4, "great": "marsh-light" }
  ],
  "fuel": "driftwood",
  "music": { "root": "D", "mode": "dorian", "bars": "river" },
  "line": ["river-1", "river-2", "river-3"]
}
```

- `name` and `line` are not text: a name is a pair of words from the site's own list of scene words, and a line is the id of a sentence the site wrote. A scene carries no words of its maker's.
- `props` come from a palette the site draws (trees, rocks, water, walls, a track, a bridge), each with a rule it may bring (water slows, a wall closes a path).
- `paths` are the angles the wood may come from. `waves` name a level, a mix, a creature the wave is made to teach, and a great one.
- A scene is checked by the same balance gate as ours: a typist at the pace must see dawn between two and eight times in ten, or it cannot be shared.

### Building a world, sharing it, and playing another's

- **Building.** A person picks a ground and a light, sets props down from the palette, draws the paths the wood comes by, and fills three to eight waves from the creatures they have met. They play it to its end once before it can be shared, so nothing unwinnable goes out.
- **A world** is three to seven scenes in an order, with a name made of two words chosen from the site's list.
- **Sharing.** By a link, as a duel is shared. A world is data that names only the site's own drawings, words and lines, so there is nothing in it for a stranger to read that the site did not write. Nothing typed by its maker is ever shown: no title, no note, no sign.
- **Its words** are a list of the site's, chosen by the maker, or left to whoever plays. A person's own texts stay their own and never travel with a world.
- **Playing another's.** Practice, with a best kept for that world. No world of a person's is on a site board; a world may have its own list of who kept it longest, by codename.
- **Trouble.** A world can be reported, and a reported one is unlisted until looked at. Since it holds no text and no picture of its maker's, what can go wrong is a world that is unfair, and the balance gate has already refused the worst.
- **A child's place** can build, and play what the child built. It sees no other person's world.

## 27. The words

The player chooses the list.

- **Any list the site has,** or a mix of several: the common words, each language, code, numbers, the trouble words the site has learned for that person, their own texts.
- **What this does to difficulty.** A night is sized in keys, not in words: the pace is keys a second. So a creature asks for a short, a middling or a long word *of the list in use*, taken from that list's own lengths, and a list of long words gives fewer creatures, each heavier. A list with marks and capitals costs more for each key, so a list has a weight, measured the way the site already measures a pace, and the night is slowed by it. The sketch shows the simple half of this: four lists, and each creature takes the nearest length the list has.
- **First letters.** No two creatures on the ground begin with the same key. A list with few first letters, such as the home row's, simply holds fewer creatures at once, and the night is made of fewer, longer ones.
- **On a phone,** a list that needs keys the phone's keyboard hides is offered with a warning and never chosen by the game.
- **Boards.** One fixed list for each board, said on the board: the site's common English words for Tonight and the watch, and a board for a language when that language has the players for one. A mix, a person's own texts, their trouble words, and code are practice, with bests of their own.

## 28. Sixty creatures, in twelve families

A family shares a body and a kind of cry, and its members differ in coat, size, pitch, and above all trick. So sixty are twelve bodies to draw, each drawn once and dressed five ways. The twenty-one marked with a star are in the sketch.

| Family | Its body | Its five, each with its trick |
|---|---|---|
| Moths | Wings, from above | **Moth*** none. **Luna moth*** breaks into two. **Hawk moth** two letters, the fastest thing there is. **Ghost moth** drifts back out if left alone, keeping its word. **Death's-head** wears the last word you typed. |
| Beetles | A shell, from above | **Beetle*** cracks show the keys. **Scarab*** faster at each key. **Hornet*** faster at each wrong key anywhere. **Stag beetle** its first three letters must be clean or it starts again. **Glow beetle** a friend: it lights the side the next creature comes from. |
| The heavy | Four legs, from the side | **Boar*** charges in the light. **Badger** digs under, its word on its mound. **Elk** two words back to back. **Bison** drives whatever is ahead of it faster. **Bear cub** cries when struck, and the Bear comes a wave early. |
| Owls | Broad wings, from above | **Owl*** clean, or it veers. **Barn owl*** comes round twice. **Snowy owl** silent, and white on snow. **Hawk** a shadow, then one second. **Eagle owl** a clean word of seven; two logs. |
| Foxes | Lean, from the side | **Fox*** a word in two halves. **Wolf*** two, and the second howls. **Stoat*** darts back at the half. **Lynx** moves only while something else is typed. **Hare** changes side at every third key. |
| Hedgehogs | Round, quilled | **Hedgehog*** curls at a wrong key. **Porcupine*** curls long and keeps rolling. **Pangolin** curls at the half, whatever you do. **Tortoise** can be typed only while its head is out. **Crab** walks the ring before it comes in. |
| Toads | Squat | **Toad*** hops on your own words. **Tree frog*** leaps every two seconds. **Bullfrog** its croak quickens all the others. **Newt** slips two letters back if left half done. **Salamander** the fire's own trick does nothing to it. |
| Snails | A shell on a foot | **Snail*** long, and keeps what is typed. **Pond snail*** quick, for a snail. **Slug** leaves a trail that others run faster on. **Hermit crab** takes a new word at the half. **Limpet** never moves: it must be done before the wave ends. |
| Bats | Skin wings, from above | **Bats*** the same word twice. **Fruit bat** drops a seed that grows a word. **Blood bat** takes the streak, not a log. **Flying squirrel** glides over the ring to the far side. **Swarm** five small ones that share letters. |
| Crows | Black wings, from above | **Crow*** takes a log, and can be caught. **Magpie** takes a flare. **Raven** its call quickens the foxes. **Gull** dives twice. **Jay** wears another creature's look until its first key. |
| Lights | Small and bright | **Firefly***, a friend. **False light** leads a moth in. **Gnats** single letters. **Dragonfly** three darts of two letters. **Glow-worm**, a friend: it lights the dark for five seconds. |
| The great | Each its own | **The Elder*** a phrase and a pack. **The Bear** paw, roar, phrase. **The Marsh Light** splits into five. **The Storm** words on the wind. **The Engine** words as carriages. |

A creature's eight moments are its family's in kind and its own in color, pitch and exit, with one thing added for its trick: the wolf's howl, the luna moth's breaking, the stoat's dart. The gallery shows all twenty-one.

## 29. The first release, whole by itself, again

It replaces section 21b.

- **The throw,** as section 24 has it.
- **Three scenes:** the clearing, the river and the snow, three nights in each, nine nights, as a short story.
- **Twenty-one creatures,** the sketch's, each first met alone, with all eight moments.
- **Three fires:** the hearth, the leaping flame, found by the river, and the cold flame, found in the snow.
- **A choice of words** from the site's lists, with the weight that keeps a night fair.
- **The player's own keeper,** with a body for every character.
- **Music,** the light, the camera, and motion off as the best still.
- **Classic:** Short and Long night as they are, with their bests shown.
- **One at a time,** for all nine nights.

Left for later, each a release that stands by itself: boards; the other scenes, a few at a time; the other fires; the other thirty-nine creatures, a family at a time; tools, helpers and secrets; everything played together; and the editor.

## 30. The order of building, again

| # | Release | Size |
|---|---|---|
| X1 | The scene's definition, the wood drawn from it, and the clearing made from data; the throw; the nine creatures of the clearing with their moments and voices; Classic | L |
| X2 | The player's own keeper: the figure, and the eleven drawings of bodies and arms | L, after each drawing is approved |
| X3 | The river and the snow, with their twelve creatures; the leaping and cold flames; the story's nine nights | L |
| X4 | The words: a choice of list, with its weight | M |
| X5 | Music | S |
| X6 | The night that can be played again from its keys, and Tonight with its board | L |
| X7 | A family at a time, and a scene or two at a time, each a release | M each |
| X8 | The other five fires, and the fuels found | M |
| X9 | One fire for two to four, then for eight; two against two (`plans/games-together.md`) | L |
| X10 | The editor: build a scene, then a world, share it by link | L, after six scenes of ours are made from data, which proves the schema |

X1 to X5 are the first release of section 29 and can ship in that order, each worth having alone. The frame is measured, slowed four times, at each.

## 31. Every rule this design bends

For the record. All are free by the owner's word of December 23, 2026.

| The rule | What the design does |
|---|---|
| A stage has five colors | Full color |
| The mascot is ink and paper; only the bandana keeps its color | Lit by the fire, in the stage |
| The mascot has one drawing and its approved faces | Bodies, arms and poses, each approved |
| Only the gorilla has the whole mark | A body for every character |
| No mascot with motion off | A still keeper |
| No music | Music that follows the danger |
| A page's ceiling only goes down | New pages: the map, the bestiary, the editor |
| No missions, streaks or rewards in games | A story, fuels and tools found, a bestiary; still no streaks |
| Boards for two nights only | A board for each fixed list and scene |
| No strangers in a game's room at first | Play now from the first day |
| Short and Long night are the game | They are Classic |
| Motion off is a still frame | The best still, with a soft fade |
| A spark leaves the fire | The keeper throws |
| The game's words are the person's list, filtered | Any list or mix; the word filter still applies to every list but a person's own texts |
| Nothing made by a visitor is shown to others | A world a person built is shared, as data that holds no text of theirs |

Kept, because the game is better with them: one question at a time; words as plain text; a dark wood; creatures that run away; no streak of days; sounds that start low; nothing kept that makes a night easier; a pace chosen before Start.

## 31a. The picture, raised, and what it costs

The coordinating session played the reworked sketch and found the picture short of the site's best drawing. It was redrawn before the owner plays:

- **An arm.** The keeper has an arm with a brand in its hand. It rests in the fire, winds back on a word's first letter, flicks at each key, and throws through on the last. A throw leaves from the brand's tip.
- **An ember with a body.** A coal with a hot heart and a glow, shedding a tail of sparks, that lights the ground it passes over. The brand is a burning stick turning end over end.
- **A composed ground.** A trodden ring, a log to sit on for each keeper, a pack, a kettle on a stone, a fallen trunk, a few large rocks, and small things in clumps, few of them.
- **A wood with depth.** Far trees, small and pale; the ring of the wood with undergrowth at its feet; and a few great trees at the edges that frame the stage. Each scene has kinds of its own, a path the creatures come by, and moonlight through gaps.
- **The river** has banks, stones, reeds, and the fire's glow broken on the water. **The mist** drifts in soft layers and lets the light through.
- **No dashed ring.** The limit is the light's own edge. With motion off a thin line marks it as well.
- **A streak is said by the flames and the sound:** the fire leaps, a ring goes out, embers fountain. The count beside the score shows the multiple.

Measured again on the river, the dearest scene, by the stage's own work at the 95th percentile: 2.4 ms at speed; slowed four times, 16.3 ms at 1440 px and 13.1 ms at 390 px. That is over the 12 ms the build is held to. The mist, drawn as twelve soft gradients each frame, and the live moonlit edge are the cost. In the build both are painted once: each layer of mist into its own picture that is moved, not redrawn, and each creature's edge as section 21b says. The sketch keeps them live, since it is for looking.

## 31b. One scenery engine, and the angle of view

The Fireworks places are drawn by a scenery engine another session wrote (`src/assets/js/games/scenery/` on `task/fireworks-shells`: `engine.js`, `kit.js`, `light.js`, `places.js`). A place there is a list of planes from far to near. Each plane is painted once in bare color from a kit of parts, with its height, its depth and how far it drifts, and the light of the hour and the lamps is laid on afterward. Things that move are drawn each frame on their plane.

**The scene's definition can sit on that engine,** with the picture and the play kept apart:

- **The picture** becomes that engine's: `planes`, each a list of kit parts, in place of this plan's `props` set down by angle. The fire is one more lamp in its light. The kit gains what a wood needs: pines, oaks, willows, birches, undergrowth, rocks, water with banks, and the camp's own things.
- **The play** stays this plan's: `paths`, `waves`, `creatures`, `fuel`, `music`, `line`, and the words. The rules know only how far a creature is from the fire and which way it comes; a view turns that into a place on the screen.
- **One thing is added to the engine:** a ground the creatures walk on, with the pool of the fire's light lying on it, and a function from a creature's way and distance to a place and a size. The Fireworks places have no ground that anything crosses.

**The angle.** A still of the clearing from a low angle is on the second private page, beside the view from above.

| | From above, as the sketch plays | From a low angle, as the still shows |
|---|---|---|
| The picture | A map of a camp | A sky, a moon, a wood with a back to it, the camp in front |
| Reading distance | The surest: how far on the screen is how far from the fire | By size and height, less surely; the pool lies flat |
| Where creatures come from | Every side | The back and the sides only, or they cover the camp |
| The keeper | Small | Large, in front, where a person's own picture reads |
| Drawing | Five bodies from above, seven from the side | All twelve from the side: five to draw again |
| The engine | Would need a view of its own | The Fireworks engine as it is, with a ground added |

**Recommended: the low angle,** at about the still's tilt. It is the finer picture, it puts the player's own keeper where it can be seen, and it lets one hand and one engine draw Fireworks and this game. What it loses in reading distance is given back twice over: the pool's edge on the ground, and each creature's word brightening as it steps into the light. The sketch stays from above, since it is what the owner is playing; the first release would be built low. This is a decision for the owner, with the still to judge by.

## 31c. The standard for the art

The owner, December 23, 2026: "for the keep the fire be sure to use the great example of art style from our fireworks game session, that is the standard (or higher)".

This is a rule for every scene, creature, fire and effect in this plan. A picture that does not stand up beside the town square of the Fireworks game by night is not done.

What the standard asks, as I read that work:

- **One engine.** Keep the Fire draws on the Fireworks game's scenery engine (`src/assets/js/games/scenery/`), not on a second one. The two sessions agreed on what is shared: `light.js`, `kit.js`, `parts.js` and `engine.js` belong to both games, a wood's parts go beside them in `woods.js`, each place is one file in `scenery/places/`, and nothing in `scenery/` imports from either game.
- **Planes, painted twice.** A place is planes from far to near. Each is painted once in the light of the hour and once bare, by the same code taking the same chances, so that a light can fall on the bare paint.
- **Three tones and a detail.** Every part has its own paint, a lit side and a dark side, and then one or two small details: a knot in the bark, rings on a sawn end, a mug on the log.
- **The fire is the light.** The fire is the one lasting glow the engine is given. In the bare painting a part paints the side that faces the fire bright and the side turned from it nearly black, and paints the underside of a bough bright, because a campfire lights from below. A key, a thrown ember and a creature struck are short glows of their own.
- **Made figures.** A creature has a body in three tones lit from the fire's side, legs that step where the ground is and do not slide, a face, a shadow thrown away from the fire, and eyes that shine in the dark before the rest of it is seen.
- **The ground has depth.** A thing on the ground is placed by how far to the side and how far away it is, and is drawn smaller as it goes back. The Fireworks engine had nothing for things that walk toward the viewer, so this lives with the clearing and is offered back to that game.
- **Small life.** An owl that blinks, fireflies, washing on a line, a string of lamps: the kind of thing the town square has in its windows and its crowd.

Where it stands, December 23, 2026. The clearing is drawn this way on the second private page, at the low angle of section 31b, with six of the creatures as made figures (fox, wolf, boar, hedgehog, toad and moth) and the plain wood fire. It is set beside today's sketch and the town square there. Still to draw to the standard: the other fifteen creatures of the first release, the river and the snow, the other three fires, and the keeper's throwing arm. The keeper is the player's own flat picture, edged with firelight, which keeps it theirs (section 21a).

The cost is not settled. On a machine with no graphics chip a frame of the new clearing took about 80 thousandths of a second at 1148 by 646, and the sketch's own drawing was 3 of them; the rest is the engine laying light over six planes. The town square took about 26 with nothing lit. It has not been measured on a phone. Two ways to spare the work were sent to the Fireworks session: a plane may be marked as taking no light, which brought the frame to about 58 when the two farthest planes were so marked, and a steady light such as the fire may be laid over each plane once and kept, then shown stronger or fainter as it flickers. The first release does not ship until a frame fits an ordinary phone (section 31a).

The sketch's source is in `notes/boards/keep-the-fire-free/scene/`. It builds against the scenery folder of the Fireworks game's branch: `node notes/boards/keep-the-fire-free/scene/build.mjs <that folder>`.

## 31d. The view: from high up, at a slant

The owner turned the low angle of section 31b down on December 23, 2026. The view is now a high one, looking down at a slant. The ground lies open, so creatures come from every side and distance reads almost as it does from above, yet a tree, a stone, the fire and the keeper stand up with a top, a front and a shadow. What is nearer the bottom passes before what is behind.

What this changes:

- **A world and not a stage.** A place has ground with levels (a bank, steps, a pool, a bridge, roots), old stones, plants that glow, and paths that lead off its edges to the next place.
- **Light is the chief actor.** The fire, a throw, a creature struck and the glowing plants each color what stands near them. Flowers open where light reaches.
- **Less to light.** The ground is one surface, lit once. Each standing thing is painted once in the light at its foot, bright toward the fire and dark away from it, and kept. A frame of play lays only the flames, the creatures and the words over that. The aim is 12 thousandths of a second for a frame with the processor slowed four times.
- **What carries over from the low clearing:** the engine's rule for light and its colors, the kit's way of making a part, coats in three tones, walks whose feet do not slide, eyes in the dark, and where shared code lives. The Fireworks places are seen from the side, so parts for this view are drawn anew.

The owner, on seeing the still, December 23, 2026: "this is this the view i want for Keep the Fire". The view is settled.

Where it stands. The clearing can be played for one night of three waves in this view, at the top of the second private page (`notes/boards/keep-the-fire-free/scene/night.js`): the hearth, the keeper in a player's outfit, throwing, words whose typed part glows, sound, and six creatures (fox, wolf, boar, hedgehog, toad, moth), each drawn from the side, the front and behind. Trees come in four kinds with crowns that have form, and the bank has a top, a lip, a face and a shadow. The low clearing is kept at the foot of that page as not chosen. Sections 31b and 31c describe the low view where they speak of planes and of depth by size; the standard itself, in the owner's words, stands.

What a frame costs. The picture is painted once, in about a tenth of a second, and kept on a canvas of its own. A frame clears a second canvas and draws only the flames, the keeper, the creatures, embers and words, and again any kept thing a creature has walked behind. The leap of the flames and the sinking of the fire are sheets the browser lays over the kept picture. With the processor slowed four times a frame took a median of 2.7 thousandths of a second at 1440 pixels wide and 4.9 at 390, with 19 frames in 20 under 8.1, timed with six creatures and the keeper in tones. The aim was 12. It is not timed on a real phone.

The keeper comes from one place. `lib/og/figure.js` is a draft that no page uses yet: it gives a person's figure in what they wear from a side, from the front and from behind, sitting or throwing, turned left or right, whole or as a head and shoulders, with the head, the throwing hand and the feet as named points. Every item is drawn for the head as the Supply Depot draws it, so no item needs a second drawing. One table says where a worn thing lies by view: what is carried on the back goes over the body from behind, what hangs on the chest is hidden there, and a flag is not mirrored when the figure turns left. The crew game's session uses the head-and-shoulders crop and asked for nothing to change. In a game's stage, and never in `lib/og`, the keeper takes two steps of tone: ink goes a warm dark brown toward the fire, and paper dims away from it.

Owed in the figure: a body of its own for each of the other five characters (they borrow the gorilla's, in their fur's color, from the front and from behind, and have none from a side); a country's flag chosen as a picture is still mirrored; and a gate, before the site uses it, that draws every item of the Supply Depot in every view and finds nothing missing and nothing outside its box.

Nine creatures stand in three views: the five the present game has (moth, beetle, boar, gnats, the Elder) and four new ones (fox, wolf, hedgehog, toad). Still owed in the drawings: the other twelve creatures and three of the four fires; then the river and the snow.

## 31e. Words that act on the world

So far a word does one thing: it sends an ember at the creature that carries it. In a world with lanterns, stones, thorns and water, some words can belong to the place and change it. These are ideas, each with what it would cost. None is built.

| The word | What it does | What it costs |
| --- | --- | --- |
| **On a lantern.** | Typed, the lantern burns for twenty seconds. Creatures inside its ring walk at half speed, and their words are bright from farther off. | The least. One more plate, one more ring of light in the kept picture's second state. It is the one I would build first. |
| **On an old stone.** | The sign cut in the stone wakes and holds the nearest creature still for three seconds. Each stone wakes once a wave. | A rule for which creature is nearest, a count for each stone, and a sound and a drawing for a held creature. |
| **On a bank of thorns.** | Thorns rise across one path until the wave ends. Creatures on that path turn and take the next one, which is longer. | The most for the walking: each way in needs a second way round. The thorns are one more kept thing, drawn for each place. |
| **On the river, in the river place.** | The water freezes for a wave. Creatures at the ford stop on the bank, but the ice lets the quick ones cross anywhere. A trade, not a gift. | Two kept pictures of the place, and creatures that know both. It is a place's own trick, not a general one. |
| **On a closed flower.** | It opens and stays open: a small score, and the streak is kept through one wrong key. | Little. It gives a slow typist something to reach for between creatures. |

What every one of them costs:

- **Which thing a key belongs to.** A key goes to the word it begins, and a word once begun is finished before another starts. So a word of the place must never begin with the letter of a creature's word on the ground at that moment. The rules pick it so, as they already do between creatures.
- **Reading.** One word of the place shows at a time, and never in the first wave of a first night. More than that and the ground is a page of text.
- **Fairness.** Each is a help that costs keys. A person at 20 wpm must be able to win the night without any of them. The 7,680 scripted nights of section 2 are run again with each one on before it ships.
- **The proof of a round.** A word of the place is an event in the round like any other, at a known moment, so a round can still be played back and checked (section 7, and T1 in `plans/games-together.md`).
- **The board.** A board compares like with like, so a place with acting words has its own board, as each place does already.
- **Motion off, sound off, color.** Each effect has a still state that says the same thing: the lantern is drawn lit, the held creature has a ring round it, the thorns stand.

My recommendation: the lantern in the first release of this view, the flower and the stone in the second, the thorns and the river only when there are places that need them.

## 31f. How the places join

A place is one kept picture with ways out of it. The clearing has three: north up the steps, west past the old stones, east over the bridge. A world is places joined at those ways.

- **The road of fires.** Each place has one hearth. A night won leaves its fire lit. The lit fires are the map: a simple drawing of the road with a flame at each place kept, shown between nights.
- **The walk.** After a night the keeper takes a brand from the fire and walks out by one of the ways. The walk is short, about ten seconds: the keeper crosses the edge of one kept picture and comes in at the edge of the next, and a few easy words on the path are typed as steps, with nothing to lose. It is where a new creature is first seen, at a distance, before it is met.
- **A fork is a choice.** Where two ways lead on, the person picks one by typing its name on the signpost. The ways differ in what lives there and in the words: one way to the river and short quick words, one to the snow and long slow ones. So the world is also how a person chooses a word list.
- **In the data.** The scene of section 26 gains `exits`, each with the edge it leaves by and the place it leads to, and `hearth`, where the fire stands. A world is a list of scenes and nothing more, so a world someone builds (section 26) joins the same way.
- **What is kept.** Which fires are lit is saved on the device, as bests are, and with an account it follows the person to another device. Without an account nothing is lost and nothing is locked.
- **Tonight and the boards.** Tonight (section 3) is played at one place named for the day, so everyone meets the same night. A board belongs to a place.
- **What it costs.** One kept picture a place, about a tenth of a second to paint. The walk needs the keeper drawn from the front, from behind and from each side, which is the figure both games are to share.

The first world, in the order they would be drawn: the clearing, the river, the snow, then the old road under the firs, the marsh of lights, and the pass, where the road ends.

## 31g. A story of our own

Long before the keeper, someone kept a road of fires through the wood, from the clearing to the pass. A traveler could walk it by night from one light to the next and never be in the dark. Then the fires went out, one at a time, and the road was lost under the ferns. Nobody now remembers who kept them. The stones along the way still carry their signs.

The gorilla finds the first hearth cold in the clearing, with a stack of split wood beside it that has not rotted, as though someone had only just stepped away. It lights the fire. That night the wood comes to look.

The creatures are not wicked. They are cold, and they are curious, and a fire is the warmest thing they have known. They would crowd it and sit in it and carry it off a log at a time until it was out, and then they would be cold again. An ember thrown at a creature's feet does it no harm. It startles it, and it runs home warm. What the keeper holds off each night is not an enemy. It is the dark that follows a fire nobody tends.

So the keeper goes on up the road, a place at a time, and lights each hearth and holds it through its first night. A fire that lasts till dawn has learned to stay lit. Behind the keeper the road shows again, flame by flame, and the wood changes where the light reaches: flowers open, the old signs wake, and some of the creatures stop running and sit at the edge of the light to watch.

At the pass there is a last hearth, and the largest of the creatures, the Elder, who remembers the road when it burned. What it wants, and whether the first keeper is gone or only waiting, is for the last night to tell. Every line of this is ours, and it asks for no words on the screen during play: the story is told by what the places look like and by a sentence or two on the map between nights.

### 31h. The place after the river and the snow: the ridge (a sketch; nothing of it is built)

December 24, 2026. The clearing, the river and the snow are all low ground under trees. The next place should look like none of them at a glance, so it is high and bare: **the ridge**.

- **What is seen.** A shelf of pale rock above the tree line, from the same raised, slanting view. The fire is in a ring of stones on the shelf. Where the wood stood there is sky: the back of the picture is the far side of the valley, low and blue, with a bank of cloud below the shelf and stars over it. Three or four wind-bent pines and a cairn stand at the corners, outside the ring, where nothing tall can hide a creature. The ground is rock in plates with moss in the cracks, lichen that takes the fire's color, and a path of worn steps on each of the four ways.
- **What moves.** Cloud drifting below the edge, slowly, and grass that leans one way. With motion reduced both are still. No snowfall and no fireflies, so it is the quietest of the four for flashing; the cloud is large and pale, so it must drift and never pulse, and its count comes before anything else is drawn.
- **What it costs.** It is a fourth entry in `PLACES` and one ground function, as the river has: about the size of `riverGround`, with the rock's plates and the sky. The trees are the firs already drawn, bent. A fourth picture key, which adds no control, since the row is closed until asked for.
- **The risk.** Words must read over pale rock in firelight. The plates are white with dark letters, as everywhere, so the risk is the ring of light on a pale ground: it may wash out the edge that shows how far the light reaches. The snow has the same ground and reads, by a darker tone outside the ring; the ridge would do the same.
- **What it is for later.** In the story (section 31g) the pass is where the Elder is met. The ridge is that place, so it can be drawn once and serve both.


## 33. Release one, in the slanting view

This replaces sections 21b and 29 as the plan of the first release. It goes in behind the present game's address, `/practice/keep-the-fire/`, on the newest train.

### What a returning player keeps

Everything they had. Short night, Long night and One at a time stay, with the same waves, the same five kinds (moth, beetle, boar, gnats, the Elder), the same cards, the same scoring and the same keys. So a personal best of a Short or Long night means what it meant, and the saved bests (`fire-short`, `fire-long`) stand untouched. Only what the night looks and sounds like changes. The rules file, `fire-rules.js`, is not edited for these three.

That decides the creatures. The five present kinds are drawn for the new view first, since a returning player would miss any one of them. All five now stand in the sketch, each from the side, the front and behind. The fox, the wolf, the hedgehog and the toad are new kinds, and a new kind changes a night, so they enter only in the two new ways to play below, which have boards of their own.

### What is new in it

1. **The clearing in the slanting view**, painted once and kept, with the hearth, the bank, the pool, the old stones and the ways in. The present game's creatures come from every side, as they do now.
2. **The player's own gorilla** as the keeper, in what they wear, from `lib/og/figure.js`. With Show what I wear off, or in a child's place, it is the plain gorilla.
3. **The four fires** (section 25): the wood fire for everyone, and the other three chosen on the start screen. A fire changes the throw and its sound and nothing a best depends on. The three are owed as drawings.
4. **The choice of word list** (section 27), on the start screen, for Tonight and the watch only. Short and Long keep the list they have, or a best would not compare.
5. **Tonight** (section 3): one night a day, the same for everyone, from a seed in the date, with the new kinds in it.
6. **The watch** (section 3): no last wave; it runs until the fire is out.

### What stays out, each a release of its own

In the order that gives a player the most soonest:

1. **The river and the snow**: two more places for Tonight and the watch.
2. **Words that act on the world** (section 31e), the lantern first.
3. **The road of fires** (section 31f): the walk, the map and the story's sentences.
4. **Several players** (`plans/games-together.md`), which waits on the shared base there.

### What it needs from the account service

- **Short, Long, One at a time:** nothing. They save on the device as now.
- **Tonight and the watch, played alone:** nothing. A best saves on the device.
- **The boards for Tonight and the watch:** a table for a day's nights and one for the watch, in a migration numbered 0127 or later (the coordinating session gives the number), and the round's proof (section 7): the round is sent as its keys and their moments, and the service plays it again by `game-check.js` before it stands. A board shows a generated handle and never a typed name. A child's place has no board. With accounts off the boards are not drawn, and every sentence on the page stays true.
- **The keeper's outfit:** what is worn is already saved with the picture; nothing new.

### Files and sizes

| File | What it is | Size, about |
| --- | --- | --- |
| `games/fire-rules.js` | the present rules, not edited; Tonight and the watch add a table of their own beside it | 19 KB now |
| `games/fire.js` | the game's page logic; gains the two new ways to play and the start screen's choices | 15 KB now, about 19 |
| `games/fire-ground.js` | new: the kept picture of the clearing, from the sketch's `night.js` | about 30 KB |
| `games/fire-figures.js` | new: the creatures in three views, from the sketch's `creatures.js` | about 34 KB for nine kinds |
| `games/fire-stage.js` | new: a frame, in place of `fire-scene.js`, which goes | about 14 KB, where 16 goes |
| `games/scenery/light.js`, `kit.js`, `woods.js` | shared with the Fireworks game; whichever ships first brings them | 4, 12 and 12 KB |
| `lib/og/figure.js` | the shared figure | 9 KB |
| `games/fire-sounds.js` | gains the creatures' voices and the fires | 2 KB now, about 6 |

The game's own script roughly doubles, from about 55 KB to about 115 before it is packed. It loads only on the game's page, as now. The kept picture costs about a tenth of a second once, when the stage is sized.

### Sizes, a phone's keyboard, and a screen reader

- **Sizes.** The world is 1280 by 720 units and the fire is its middle. A wide screen sees all of it; a phone sees the middle 570 units at four to five, with the keeper, the hearth and every way in inside it, and a word never smaller than 14 pixels. Checked at 1440 and at 390; the gate adds 360 by 400.
- **A phone's keyboard.** The stage keeps the present game's field for typing and its rule: when the keyboard opens the stage takes the room that is left and the fire stays in view. Nothing is read from the keyboard's own suggestions.
- **A screen reader.** As now, each creature is said with its word when it comes, the wave and the logs are said when they change, and the picture has one plain label. The new kinds and the two new ways to play get the same.
- **Motion off.** The picture is still, creatures move in plain steps without the squeeze of a turn, and there are no sparks. The night plays.
- **Sound.** On and low with a switch on the start screen, as the rule says.

### Gates, and what the present checks pin

`check-keep-the-fire.mjs` has 45 checks. What they pin that this release touches:

- **"five stage colors, each 3 to 1 or better on the dark."** The new stage has many more colors. This sentence and `docs/rules.md` change in the same commit, to what the owner has since said: the stage keeps its own ground, and a word and what is typed of it stay 4.5 to 1 on their plate in every light.
- **"the round's own work is under 4 ms a frame at the 95th percentile."** Kept as it is. The sketch measures 4 to 8 with the processor slowed four times, so it is well inside at full speed; the gate also times the painting of the kept picture and holds it under a quarter of a second.
- **"no sparks and no gorilla, and the night still plays"** with motion off. The keeper now stands still with motion off and does not vanish; the check changes to "no sparks and nothing that turns".
- **"every word is whole and clear of the fire"** and **"the three cards' words and the line are in view."** Kept. The sketch's rule that no plate lies on another goes in beside them.
- **The rules checks** (waves, kinds, cards, pace, the Elder, the dare) are not touched, since the rules are not.
- `check-games.mjs` and `check-games-more.mjs` name the game's three ways to play; they gain the two new ones. `check-game-sounds.mjs` gains the new sounds. `check-motion.mjs`, `check-calm.mjs` and `check-word-filter.mjs` run as they are; the word lists pass the filter.
- **New gates:** `check-figure.mjs`, every Supply Depot item in every view of the figure, nothing missing and nothing outside its box; and in `check-keep-the-fire.mjs`, each kind in each of its three drawings at both themes of the page round the stage.

A What's new entry and a `CHANGELOG.md` entry go in the same commit. They say what a visitor sees: the clearing, their own gorilla at the fire, Tonight and the watch. A line about the boards sits inside the accounts test.

### The order of building

1. The ground, the stage and the five present kinds, with Short, Long and One at a time unchanged: the game as it is, in the new picture. This alone could ship.
2. The keeper from the shared figure, and its gate.
3. The four fires and the start screen's choices.
4. Tonight and the watch, saved on the device.
5. The boards, with the migration and the round's proof.

### Open, for the coordinating session

- The train's branch name and the migration's number.
- Whether step 1 ships by itself if the rest is slow. I would let it.
- Whether the three new fires wait for release two if their drawings are not at the standard in time. I would let them wait and ship the wood fire.

## 32. Not verified, part three

- No person has played the reworked sketch. Whether throws read at 100 words a minute without clutter is judged from the sketch by eye, at pace 100 with the game typing.
- The four fires' costs were chosen, not balanced. No fire has figures.
- A list's weight is described, not built: the sketch only takes the nearest length.
- Thirty-nine creatures are written and not drawn, and eleven scenes are written and not drawn.
- The schema was written from three scenes made by hand in the sketch. It is proven only when six of ours are made from it.
- The editor is a description. Nothing of it exists.
