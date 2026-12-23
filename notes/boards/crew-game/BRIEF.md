# The crew game: the trial's shared brief

Working title: the crew game. Nothing here is served or built into the site. Every file of the trial lives in this folder, and every agent reads this page first.

## The game in short

A gorilla crew keeps a patched airship in the air on a mail run between mountain camps. Each seat holds a panel of oddly named controls. Each seat is also handed orders, and most orders are for a control on another seat's panel. Typing is the calling: the seat that holds an order types it, and the letters go out on the line for the crew to read as they are typed. A wrong key and the wind takes the word, which the others see as three dots. The seat that holds the control works it by typing the control's name and the setting. The ship rises with each order worked and drops when an order runs out. It never sinks by itself: the order clocks are the pressure.

## Seats, panels, orders

- 1 to 8 seats. A seat is a person or is played by the game.
- A panel holds 4 controls in the first legs and up to 6 later. A control has a name of two lowercase words and 2 or 3 settings, each one lowercase word. It always stands at one of its settings.
- Order sentences begin with S, O, P, or T. Control names never begin with those letters, and the names on one panel all begin with different letters, as do the settings of one control. So the first key a seat types picks its target: its order, or one of its controls.
- An order names a control and the setting wanted. It is never for the setting the control already has. The order is done the moment that control stands at that setting, whether or not the call was finished.
- To call: type the order's sentence. Case does not matter. A right key moves on. A wrong key does not move on, and the word under the cursor is lost to everyone else: it shows as three centered dots, whatever its length, and stays lost. A wrong key between two words takes the next one. The caller still types every letter.
- To work a control: type its name, a space, then a setting. The control moves to that setting.
- A seat holds one order in hand to call. The next comes when the call is finished, not when it is worked. Up to 2 finished calls may be open (waiting), and while 2 are waiting no new order comes.
- When every other panel already has 2 open orders against it, the next order is for the caller's own panel.
- Alone, a game seat's order is for the person's panel 7 times in 10 (otherwise it is a decoy for another game seat), and the person's orders go to game seats 8 times in 10.
- Backspace lets go of the target in hand. The rules let go of it too when all hands is called, when the order it serves runs out, and when a leg ends.

## Two ways of calling (the trial offers both, to compare)

- `open` (the one the design recommends): letters reach the line as they are typed, lost words show as three dots, and anyone may work the control at any moment. A call finished with no lost word rings the control: it is marked on its holder's panel with the setting wanted. A call with a lost word rings nothing, and the crew must read it.
- `direct`: nothing shows until the call is finished, then the control is marked on its holder's panel. The control cannot serve the order before that. There are no lost words.

## The line

A seat's line shows at most 4 calls. Calls for that seat's own panel always get a place; the newest of the others fill the rest. Nothing on the line says whose control a call is for.

## Height, legs, events

- Height runs from 0 (the treetops) to 100. It rises a little with each order worked, and drops with each order that runs out or all hands a seat misses. At 0 the run ends.
- A run is 5 legs. A leg is made when the crew has worked the number of orders it needs. A new leg deals new panels. From the second leg, two near names (controls that share a second word) are dealt to two different panels, and from the third, two more to one panel.
- All hands: at moments fixed by the seed, a gust or a flock comes, everything else waits, and every seat types the same short word. If every seat lands it, the crew is in step and the ship rises; each seat that misses costs height.
- Fog (from leg 2): for a stretch, no call rings. The crew must read.
- A swap (from leg 3): a gust carries one control from one panel to another.
- Pace: each seat has its own (15 to 130, in steps of 5; one key takes 12000 / pace ms). It sizes that seat's clocks. A round never changes with how well it is going.

## Files (plain ES modules, as the site's games are split)

- `crew-rules.js`: the rules. Pure: no DOM, time in seconds, every draw from an injected `rand`.
- `crew-words.js`: the controls, the order sentences, the all-hands words, the game crew's names and lines, the legs' names.
- `crew-mates.js`: seats played by the game (typists with a speed, slips, and a delay).
- `crew-scene.js`: the stage, drawn on one canvas.
- `crew-sounds.js`: the sounds, as data in the site's form; `audio.js` plays them in the trial.
- `crew.js`, `trial.html`, `trial.css`: the page.
- `sim.mjs`: Node only. Plays the rules with scripted typists and prints the figures.

## Rules for every file

- The repository is public. Name no other game, no other site, no person, and no business, in code, comments, or strings. Say nothing about money.
- Write every line fresh. Copy nothing from outside this repository.
- No emoji. No em or en dashes in words a player reads. American spelling, the serial comma, sentence case. No exclamation marks. Never "we" or "our".
- Text is never cut off: no ellipsis, no clipping. A long label wraps.
- Nothing warlike or cruel. The room called Quarters and the pets are not brought in.
- Do not commit, push, or touch files outside this folder. Do not print the environment's variables.
