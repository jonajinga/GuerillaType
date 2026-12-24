# A score that follows the round

The owner, December 24, 2026: "evaluate how during runs of specific games we can use sound, like speeding up the music, to add intensity", and then "yes, make the trial page of three games".

Nothing here is in the site. The trial is a private page, and its source is `plans/games-score/`. It waits for the owner to play it.

## What was agreed

A recording that is sped up sounds strained, and the site's stations keep to the clock. So the music is made in the browser, in layers that come and go with the round:

1. A calm ground, from the first key.
2. A soft pulse when danger is near.
3. A quicker beat and a brighter line at the last.
4. A moment of silence, then the win or the loss.

The beat never changes speed. "Quicker" is more notes on the same beat, so no tempo can lurch, and a typist is never pushed by a beat that moves.

## The shape

| File | What it is |
| --- | --- |
| `notes.js` | The themes, and the notes and sounds of each layer. It touches no page, runs in a worker, and is measured in Node. |
| `score.js` | The player. A game gives it numbers, and it decides what sounds, and on which beat. |
| `measure.mjs` | Peaks, loudness, and the seam of every loop. |
| `page/` | The trial page, a scripted typist, and the checks `key.mjs` (a key to its paint) and `mix.mjs` (what is heard, at 40, 80, and 120 wpm). |

A game says how the round stands, and no more:

```js
api.score.follow({ danger: 0.7, progress: 0.4, last: false });
```

- `danger`, 0 to 1, lets the pulse in at 0.45 and out at 0.28, and says how loud it is.
- `progress`, 0 to 1, adds a drum at each third, in a theme that has drums.
- `last`, yes or no, brings the quicker beat and the bright line.

The shell would do the rest: `ready()` at the press that starts a round, `key()` at each key, `word()` when a word is done, `hold()` for a pause, and `end(won)`.

**Off the key's path.** Every layer is rendered in a worker while the start screen stands. All layers of a theme are of one length, and run together from one start, so a layer comes in by its loudness alone. A key makes no part of the score.

**In key.** The score says which of its four chords sounds, and the notes a key makes are taken from it. The key's own note is never held back for the beat. A finished word has a soft answer on the next half beat, and that is the part which falls in time.

**It gives way.** It is silent under Mute all sounds and the Game sounds switch, which own the way out. `quiet()` is asked eight times a second whether a background sound of the person's own is playing. In the site it would have a switch of its own, on at first.

**Never the only sign.** Each number is read from what the picture already shows: the creatures' places and the logs, the wind-up and the hearts, the two cars.

## The three games

| Game | Danger | Progress | Last |
| --- | --- | --- | --- |
| Keep the Fire | How near the nearest creature is, and two logs or fewer | None | One log, or the Elder of the last wave: a heartbeat joins |
| Boss Battle | The wind-up | The boss's health: a drum at each third | One heart, or the end of the fifth boss |
| Typing Race | The other car within a few letters | None | The last quarter, for whichever car is ahead |

Each lair keeps the chords it has now, with a gait of its own.

## The other games

| Game | What the score would do |
| --- | --- |
| Boss raid | As Boss Battle. The room holds the boss's health, so every seat hears the same drums. |
| Tug of War | Danger is how near the water our front player stands. Last is the final pull. It has a drum now, and the score's would replace it. |
| Skyline Guard | Danger is the lowest thing still falling. Last is the last city, or the end of the timed round. |
| Star Shooter | Danger is the nearest asteroid. Last is the last life. |
| Catch the Word | Danger is the lowest word. Last is the last life, or the last seconds. |
| Punctuation Storm | Danger is the lowest fragment. Last is the last shield, or the last seconds before the storm blows out. |
| Fireworks | None during a show, whose bursts are its music. A ground alone could be tried under the pauses. |
| Typing Golf, Ciphers, Star by Star, One at a time in any game, and the picture stories | None. They have no clock, and quiet is part of them. |

## Before it could go into the site

1. The owner plays the trial and says whether the music helps or hurts their typing. No script can tell that.
2. Hear it on a real phone. A phone's speaker has little under 200 Hz, and the pulse was written for that, but it was not heard on one.
3. `score.js` and `notes.js` move to `src/assets/js/games/`, with one line in each game. The game-sounds gate would read the layers as well.
4. A switch, Game music, in Settings and on the start screen, with its words in both builds and a line in the guide.
5. A child's place would have it too. Nothing in it is among what a child's place leaves out (`src/_data/childAway.js`).

## Open

- **Should the last layer stay for a whole last life?** In Boss Battle one heart may last three minutes. The trial keeps it. If it tires, let it fall back to the pulse after thirty seconds.
- **One switch or two?** Recommended: two. Someone may want the hits without the music.
- **Which first?** Recommended: Typing Race, which is short and has one clear last stretch.
