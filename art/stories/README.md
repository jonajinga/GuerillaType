# Picture stories

Each story is one module here: its words, its beats, and its drawing. `index.mjs` lists them in the order of their shelf. The build writes each to `/data/picture-stories/<id>.json`, and nothing else here is served. The owner sees every story's drawings before it ships (`plans/stories-and-courses.md`).

A module gives two things.

## `story`

```js
{ id, title, after, ages, about,          // about: one line for lists; from: { work, year } in place of after, for a rhyme from a book
  grain: "word" | "line" | "verse",       // how often it answers; the beats say when
  start: { set, look },                   // before the first key
  pages: [ { lines: ["..."],              // a page is a few lines, or a verse
             beats: [ { at: [line, word], set: { pebbles: 2 }, say, look, sound, step } ] } ],
  cover: { ... },                         // the state its cover shows
  lesson: 94,                             // optional: typed with the keys of the course up to this lesson
  sounds: { plop: { ms, parts: [["tone", { ... }], ["noise", { ... }]] } } }   // optional
```

- A **beat** waits for the word at `at`, counted from nought in its page, to be typed right. Its `set` then goes on the drawing's root as data attributes.
- `say` tells what just happened, in a sentence. Each line needs at least one, or each verse where the grain is the verse. `look` tells the whole picture as it then stands. The first state and the last need one.
- `after` names whose story it is, and is empty for one written for the site.
- A story with a `lesson`, an id of `src/_data/lessons.js`, uses no key that the course has not taught by the end of that lesson, and it stands on the lessons page after it. `npm run story-keys` holds it to both.
- A line may hold curly quotes; a person types the straight ones.
- A sound's parts are the two voices of `src/assets/js/games/sounds.js`. `step` raises it by half steps.

The picture after any number of words is `stateAt(story, words)` (`src/assets/js/story/shape.js`), and nothing else decides it. So Backspace, a story taken up again, and a printed page all ask the same function.

## `scene`

`{ css, svg, boxes }`: one drawing that holds every part, the style sheet that shows and moves them, and the places it can show (`wide`, `narrow`, `cover`, and any more a story needs).

- Every rule and every color is under the drawing's own root, in both themes, so that several can stand on one page. `data-by="day"` on the root keeps it by day, for print.
- An id begins with `~`, which `draw()` makes unique for each drawing.
- Only `transform` and `opacity` change. Nothing runs by itself.
- The player puts `is-live` on the root for a change to be played, such as a pebble's fall, and `is-still` when it must show at once: a word taken back, or motion reduced. The picture must be whole without the movement.
- The land goes on well past every box, since a frame of another shape shows more of it.

`npm run picture-story` holds all of this.

## The stories

- `crow.mjs`: The Crow and the Pitcher, after Aesop, in our own words. Eight pebbles, each its own, so that a child can count them.
- `ship.mjs`: I Saw a Ship A-Sailing, the first picture book (`plans/families.md`, F4). Four verses, four parts. The list `MICE` holds four-and-twenty, so a child who counts them finds the number the rhyme gives. The owner approved the drawings on December 23, 2026.
