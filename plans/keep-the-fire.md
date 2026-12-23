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
- The shared watch has not been tried by two people.
- The new creatures have no bands in the balance gate yet. The owl's veer and the fox's spring were judged by eye.
- What the rooms hold was read in the code and its tests, not tried.

## 12. The boards

A private page, with its source in `notes/boards/keep-the-fire/`: `stage.js` (the wood drawn anew, both ways), `sound.js` (the 35 sounds, in the game's own form), `play.js` (the playable loop), `stills.js` (the screens at 390 and 1440 px in both themes), `index.html` and `boards.css`. `mascot.js` is the mascot as `lib/og/picture.js` draws it, written out by a script. Nothing on the site loads any of it.
