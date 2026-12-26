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
- `poem: true` says that the words are a poem's own. The page then says "By" and not "After". A poem's words stay as they were written, in a story offered to children too (the owner, December 23, 2026), so the word filter reads only the title's line for lists, `say`, and `look`, which are ours.
- A story with a `lesson`, an id of `src/_data/lessons.js`, uses no key that the course has not taught by the end of that lesson, and it stands on the lessons page after it. `npm run story-keys` holds it to both.
- A line may be a sentence mended. Its page then has `before: ["..."]`, the sentence as it stood, and `fault: ["..."]`, the words of it that are at fault, one of each for its line. It stands over the line and is said to a screen reader with its marks by name (`src/assets/js/story/mend.js`), and it is never typed.
- A line may hold curly quotes; a person types the straight ones. A poem may hold its long dash, typed with the hyphen.
- A sound's parts are the two voices of `src/assets/js/games/sounds.js`. `step` raises it by half steps.

The picture after any number of words is `stateAt(story, words)` (`src/assets/js/story/shape.js`), and nothing else decides it. So Backspace, a story taken up again, and a printed page all ask the same function.

## `scene`

`{ css, svg, boxes }`: one drawing that holds every part, the style sheet that shows and moves them, and the places it can show (`wide`, `narrow`, `cover`, and any more a story needs).

- Every rule and every color is under the drawing's own root, in both themes, so that several can stand on one page. `data-by="day"` on the root keeps it by day, for print.
- An id begins with `~`, which `draw()` makes unique for each drawing.
- Only `transform` and `opacity` change. Nothing runs by itself.
- `g[class]` fades every group, so a rule that moves one group names the element as well, `g.sail` and not `.sail`. Without the `g` it jumps, and no still shows that.
- The player puts `is-live` on the root for a change to be played, such as a pebble's fall, and `is-still` when it must show at once: a word taken back, or motion reduced. The picture must be whole without the movement.
- The land goes on well past every box, since a frame of another shape shows more of it.

A drawing's cover is also a small picture, one in each theme, for the pages that show many (`lib/drawings.js`). After a change to a drawing, or with a new one, run `npm run drawings` and commit what it makes.

`npm run picture-story` holds all of this.

## The stories

- `crow.mjs`: The Crow and the Pitcher, after Aesop, in our own words. Eight pebbles, each its own, so that a child can count them.
- `salad.mjs`: A Sad Salad, written for the site in the keys of the home row. The same three people and the cat from the first line to the last.
- `apart.mjs`: gives each line of a poem a page of its own, so that a phone with its keyboard up has room for the picture.
- `owl.mjs`: The Owl and the Pussy-Cat, Edward Lear's poem as his book of 1871 prints it. We call her the Cat. Night is laid over the sky, the sea, and the land, and never over the four who act.
- `ozymandias.mjs`: "Ozymandias", Shelley's sonnet as `src/data/poetry.json` has it. The ruin is stone and stays; what is long gone is drawn in gold, and goes again.
- `ship.mjs`: I Saw a Ship A-Sailing, the first picture book (`plans/families.md`, F4). Four verses, four parts. The list `MICE` holds four-and-twenty, so a child who counts them finds the number the rhyme gives. The owner approved the drawings on December 23, 2026.
