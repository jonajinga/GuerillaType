# A score that follows the round

The owner, December 24, 2026: "evaluate how during runs of specific games we can use sound, like speeding up the music, to add intensity", and then "yes, make the trial page of three games".

The owner played the trial and said, "The scores are fantastic" (December 24, 2026). The first three games are built on `task/games-score`. The trial page's source is in the history, at `f80c56d6`.

## What was agreed

A recording that is sped up sounds strained, and the site's stations keep to the clock. So the music is made in the browser, in layers that come and go with the round:

1. A calm ground, from the first key.
2. A soft pulse when danger is near.
3. A quicker beat and a brighter line at the last.
4. A moment of silence, then the win or the loss.

The beat never changes speed. "Quicker" is more notes on the same beat, so no tempo can lurch, and a typist is never pushed by a beat that moves.

## The shape

It is `src/assets/js/games/score/`:

| File | What it is |
| --- | --- |
| `music.js` | What the shell and a game speak to, and the setting. Its top says how a game uses it. |
| `player.js` | Lets the layers in and out, on the beat. Loaded when a round with music begins. |
| `notes.js` | Writes a theme's layers as loops. It touches no page and runs in `worker.js`. |
| `themes.js` | The themes. |

A game names its theme, and its round says how it stands:

```js
score: (mode) => (mode === "calm" ? null : FIRE),
mood: () => ({ danger: 0.7, progress: 0.4, last: false }),
```

- `danger`, 0 to 1, lets the pulse in at 0.45 and out at 0.28, and says how loud it is.
- `progress`, 0 to 1, adds a drum at each third, in a theme that has drums.
- `last`, yes or no, brings the quicker beat and the bright line.

The shell does the rest.

**A long last.** At one heart the last layer sinks to two fifths after 30 seconds, by degrees, and rises again when danger does.

**Off the key's path.** Every layer is rendered in a worker as the round begins. All layers of a theme are of one length and keep one count, so a layer comes in at its own place in the loop. Only the layers that are heard run. A key makes no part of the music.

**In key.** The score says which of its four chords sounds, and the notes a key makes are taken from it. The key's own note is never held back for the beat. A finished word has a soft answer on the next half beat, and that is the part which falls in time.

**It gives way.** It is silent under Mute all sounds, and while a background sound of the person's own plays. It has a switch and a volume of its own in Settings, on at first. The speaker on a start screen turns the sounds and the music off together.

**Never the only sign.** Each number is read from what the picture already shows: the creatures' places and the logs, the wind-up and the hearts, the two cars.

## The three games

| Game | Danger | Progress | Last |
| --- | --- | --- | --- |
| Keep the Fire | How near the nearest creature is, and two logs or fewer | None | One log, or the Elder of the last wave: a heartbeat joins |
| Boss Battle | The wind-up | The boss's health: a drum at each third | One heart, or the end of the fifth boss |
| Skyline Guard | The lowest word over a tower that stands | None | The last tower, or the last 20 seconds of a Sprint |
| Star Shooter | The nearest asteroid | None | The last life, or the last 15 seconds of a Sprint |
| Catch the Word | The lowest word, or how little of the bar is left | None | The last life, or the last 15 seconds of a round with a clock |
| Punctuation Storm | The fragment nearest the sea | None | The last lamp, or the last 15 seconds before the storm blows out |
| All Hands | How low the ship is, or the most used clock | The orders of the leg worked: a drum at each third | The end of the fifth leg, or a ship one missed order from the treetops |
| Fireworks | None. The pulse joins as the finale is named | How far the third act has come: a drum at each third | The finale and the last fireworks |
| Typing Race | The other car within a few letters | None | The last quarter, for whichever car is ahead |

Each lair keeps the chords it has now, with a gait of its own.

**The ground steps back.** A place with a steady sound of its own, a sea or an engine, keeps less of it while the music plays, and all of it where the music does not. `game-music` holds the ground to 5 dB over the music at its calmest.

**In five notes.** The keys of the word games wander over a scale of five notes. Their music's chords use only those five, so that any key agrees with any chord, and neither needs to be told of the other.

**Fireworks swells.** The bursts are the music of a show, so its first act has nothing else, and its first word costs a slow phone nothing. Soft chords rise in the second act, over five seconds; the drums join one by one in the third; the finale and the last fireworks have all of it, and the end comes with the last light. A rocket that joins rings one of the five notes while the music plays. Endless has no finale, and no music.

**A new best ends brightly**, though the round was lost. Skyline Guard's Classic can end no other way than with every tower down.

## The games played together

`pages/play-together-page.js` owns the music there, as the shell does elsewhere. A round names its theme in `mood()`, since the room draws the order of the bosses and the place. A key of the countdown begins nothing. There is no pause, so a hidden page is what silences it. `npm run together-music` plays them. It also tries a child's place, which keeps the games' music: sound is not on the list of what a child's place goes without.

| Game | Danger | Progress | Last |
| --- | --- | --- | --- |
| Boss raid | As Boss Battle | As Boss Battle: the room holds the boss's health, so every seat has the same drums | The person's own last heart, or the end of the fifth boss |
| Tug of War | How near the water the front of the person's own side stands | The lines closing in: a drum more from the seventh heave, and from the fourteenth | The pull that decides, at one each |

**A beat of its own.** A heave comes every 3.8 seconds. Tug of War's theme has eight beats to a heave, so each heave falls on the first beat of a chord, with the one great drum. The round says in `mood()` when its beat falls next, and the count is set by that as the music comes in from silence, never while it is heard. The music is silent between two pulls, whose beats need not agree. The drum the game had is heard where the music does not play.

## The other games

| Game | What the music would do |
| --- | --- |
| Typing Golf, Ciphers, Star by Star, One at a time in any game, and the picture stories | None. They have no clock, and quiet is part of them. |

## What is next

1. Hear it on a real phone. A phone's speaker has little under 200 Hz. The pulse was written for that, but nobody has heard it on one.
2. The other games in the table, one commit each, as their new art lands.
