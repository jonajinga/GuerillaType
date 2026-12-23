# Picture stories and courses

Written December 23, 2026, at the owner's request for typed stories whose pictures answer the typist, and for short courses in subjects such as biology, chemistry, and money: "The sky is the limit and I want these to be world class and best in class."

Nothing here is built. The boards are in `notes/boards/stories/`, and its README says how to write them and take their pictures. The family picture book of [the families plan](families.md) (on the branch `task/class-lesson`) is the same thing as a picture story here, and this plan gives both one engine.

## In one sentence

A person types, and a drawing answers each word: in a story the drawing tells the tale, and in a course it builds the diagram, and then a typed check asks what was learned.

## What the research allows us to say

Eight agents read for this plan. The session's network refused most publishers, so the findings below come from search summaries of the named papers and were not read at the source. Each should be checked before any sentence about learning goes on the site.

| Finding | What it means here |
|---|---|
| No study was found that tests whether copying a text by typing teaches its content. | The site never says that typing a course teaches it. The check does the teaching, and the typing is practice with something worth reading. |
| Answering from memory beats reading again, for children and adults; a typed short answer with the right answer shown afterward did best. | Every check is typed, never chosen from a list, and shows the right answer at once. |
| Practice spread over days beats practice in one sitting. | A unit's check comes back the next day and about a week later. |
| Mixing topics helps in mathematics and hurts with words. | A unit stays on one topic. Only the final check mixes. |
| A child still hunting for keys has little attention left over. | Courses are offered from the point where every letter is known, and say so. The stories for beginners are very short. |
| In picture books on a screen, movement that tells the story helped children understand it; side games and things to press hurt. | The picture changes only to tell what the words just said. Nothing in it can be pressed, and there are no games inside a story. |
| Interesting facts beside the point lower what is learned. | A course sentence holds one idea that the check will ask for. |
| Texts held to the letters taught so far are a fair support, not a proven gain. | The stories bound to keys are offered as a pleasure after a lesson, and promise nothing more. |
| Teaching about money raised knowledge a little and changed habits less. | The money course says what it teaches and makes no promise about anyone's purse. |

Unproven, and so not claimed anywhere: that a story keeps a person typing longer, the best age to begin, and that accuracy before speed is the better order.

## Part 1. The story engine

### What it is

One small set of modules plays every picture story on the site: the family's picture book, a story for one person, a story with forks, and the diagram of a course unit. The typing itself is the site's own engine, unchanged. The story engine listens to it and moves the picture.

A story is one file of data. It holds the words, the picture, and a list of **beats**. A beat says: when this word is finished, show these parts of the picture, and here is one plain sentence that says what just happened.

```
{ "id": "crow-and-pitcher",
  "title": "The Crow and the Pitcher",
  "source": { "kind": "own words", "after": "Aesop" },
  "ages": [7, 99], "grain": "word", "keys": "all letters, capitals, . ,",
  "picture": "<svg ...> one drawing, each part in a named group </svg>",
  "pages": [
    { "lines": ["She dropped a pebble in. Then another."],
      "beats": [
        { "at": [0, 4], "set": { "pebbles": 1 }, "says": "A pebble falls into the pitcher. The water rises a little." },
        { "at": [0, 6], "set": { "pebbles": 2 }, "says": "A second pebble. The water rises again." } ] } ],
  "ends": [{ "says": "The crow drinks." }] }
```

### The five ways a story answers the typist

1. **Each word adds its part.** The grain is set by the story: a key for the very young, a word for most stories, a line, or a verse for the family's rhyme. A wrong key changes nothing in the picture. The story waits, without a mark against anyone.
2. **Backspace takes it back.** If a person deletes a word, the picture steps back with it. The picture always shows what has been typed and nothing else.
3. **A fork is two words.** At a fork the line offers two words, and the one typed chooses the path. The two words never begin with the same letter. Paths meet again within a page or two, so a story with three forks needs five or six drawings and not eight. The ending remembers what was chosen.
4. **Words that fit your keys.** A story may leave a few words open, such as what the fox carried. The engine fills them from the site's lists with words that hold the person's weakest keys (`engine/weak-keys.js`), and the picture has a part for each word it may choose. This comes last, since each such word needs its drawing.
5. **The end is a thing to keep.** The last page shows the whole picture, names whoever typed it, and prints as a small book. Speed never changes the story, and there is no countdown.

### What it never does

- Nothing in the picture can be pressed, and no game sits inside a story.
- Nothing moves unless a word caused it. No part loops while the person thinks.
- No story needs sound, a voice, a microphone, or a camera.
- No text is cut off, and no word is hidden to be guessed at.

### The parts

| Module | What it does | Shared with |
|---|---|---|
| `story/player.js` | Starts the typing engine on each line, finds the word just finished from the engine's cursor (as `a11y/test-reader.js` does today), and fires beats forward and back. | Every story, the family book, a course unit |
| `story/scene.js` | Applies a beat to the drawing by setting attributes on its root. The drawing's own style sheet does the rest, with opacity and position only. Under reduced motion the change is immediate. | The same |
| `story/tell.js` | Says each beat's sentence in the page's one polite live region, after the line and never in the middle of a word, so that it does not talk over the words being read. A key and a button, Describe the picture, say the whole picture as it stands. | The same |
| `story/turns.js` | Who types: one person, or by turns, changed at any verse. | The family book; a class at a projector |
| `story/forks.js` | Forks, paths that meet, and what the ending remembers. | Stories |
| `story/print.js` and one print style | The finished book on two sheets, folded into eight pages. The browser puts in the names, which are never sent. | The family book; a course's finished diagram |
| `story/check.js` | Typed answers, the right answer shown, and what comes back later. | Courses |

The engine has no word-finished event today, so `player.js` derives one, one frame after each key, where the practice page already calls the reader. It adds no work to the keydown itself. The gate `typing-perf` holds a story page to the budget of today: the 99th keydown in a hundred within 4 ms.

### Everyone can use it

| Need | How the engine meets it |
|---|---|
| **Reduced motion** | Every beat is a change of state with a short fade. With motion reduced it is a plain change, and the story is whole. A still picture is the design and the movement is the extra. |
| **A screen reader** | The words are read as on any test. Each beat has a sentence, written with the story and checked by a gate, so that the picture is told and not merely named. Words only is a view with no picture, where the sentences stand under the line. |
| **A phone** | The picture is a band across the top and the line sits under it, above the keyboard. With the site's own keyboard open the picture takes about a third of the height. Turned sideways, the picture and the line sit side by side. |
| **No sound** | Sounds start low with a switch on the start page, as in the games. Each sound belongs to a beat, and the beat's sentence carries the same news. Read to me uses the browser's own voice where it has one and says so where it has none. |
| **A slow connection** | A story is one file of 10 to 25 KB compressed, picture and all. No video, no picture files, and no recorded voice. |
| **Any keyboard layout and language** | The words are plain text, so a story is typed on any layout. A story bound to keys names the layout it was written for. A story in another language is another file of data. |
| **One hand, or one finger** | Nothing is timed, so every story can be typed at any pace with any hand. |

### For the families plan

The picture book of F4 is a story with `grain: "verse"` and `turns` switched on. Its four-part ship is already the kind of drawing this engine wants: one picture whose parts appear in order. Build `player`, `scene`, `tell`, `turns`, and `print` once, in the first release below, and F4 needs only its page for a child's place. The names of who typed each verse stay in the browser in both.

### Where it keeps its place

In the profile, where lessons' progress is kept today, and nowhere else:

- `storiesDone`: for each story, the day it was finished, the endings seen, and the best run's speed and accuracy.
- `courseUnits`: for each unit, the day it was typed, the last check's count right, and the day it is due again.
- `courseTerms`: for each term missed in a check, a box from one to five and the day it is due.

A person with an account who syncs gets these on their other devices, as `lessonBests` is synced now, with one line each in `sync/merge.js`. In a child's place they stay on the child's own computer and are never sent. **Nothing in this plan keeps more about a child on the service than is kept today.** A free answer typed in a check is compared in the browser and is not stored at all. One idea would have needed more and is left out: a teacher seeing which pupils finished which unit.

## Part 2. The first stories

Chosen so that a child of five, a beginner of any age, a reader of ten, a teenager, and an adult each find one meant for them. Each is public domain or written for the site, and everything written for the site is CC0.

| | Story | For | Grain | What the picture does | Source |
|---|---|---|---|---|---|
| 1 | *I Saw a Ship A-Sailing* | Age 5 and up, and families by turns | Verse | The ship, then its silk sails and apples, then the white mice, then the duck. | A rhyme in the Library, public domain. Drawn for the families plan. |
| 2 | *A Sad Salad* | A beginner who has finished the home row | Word | A salad, a flag, and a flask meet a bad end and a good one. | Written for the site, with the home row's letters and nothing else. |
| 3 | *The Crow and the Pitcher* | Age 7 and up | Word | Each pebble typed falls in, and the water rises. | Aesop's fable, told in our own words. |
| 4 | *The Owl and the Pussy-Cat* | Age 8 and up; read aloud well | Line | The boat fills, the moon rises, the ring is found. | Edward Lear, 1871. |
| 5 | *The Keeper's Night* | Age 10 and up | Word, with three forks | A storm, a boat far out, and a lamp to keep lit. | Written for the site. |
| 6 | "Ozymandias" | Teenagers and adults | Line | With each line the sand rises on the broken statue. | Shelley, 1818. |

### A story that uses only the keys learned so far

*A Sad Salad* is typed with `a s d f g h j k l ;` and the space bar. It has no capital and no other mark, since Shift comes later in the course. The words are thin, as any such text must be, and the picture supplies the sense:

```
dad had a salad;
a lad had a flag;
a lass had a glass flask;
a dash; a slash; a flash;
a flag falls; a flask falls;
alas; a salad falls;
a sad lad; a sad lass; a sad dad;
dad adds a flag; a glad salad;
all had salad; all glad
```

It is offered on the lessons page after the lesson that teaches H, as a card between two lessons, and nothing waits on it. Two more of its kind follow: one when the top row's letters are known, and one when every letter is. A new gate, `story-keys`, holds each of these to the keys taught before its place, using the list that `scripts/check-lesson-keys.mjs` already reads. On a layout whose home row differs, the card is not shown, and the lessons page already says which layouts those are.

### The crow, beat by beat

```
A crow flew far in the summer heat.          the crow arrives
She found a pitcher with a little water.     the pitcher; she looks in
Her beak could not reach so low.             she tries, and cannot
She dropped a pebble in. Then another.       a pebble at "pebble", one at "another"
Pebble by pebble, the water rose.            three more, a word apart
At last she drank her fill.                  the water at the brim; she drinks
Little by little does the work.              the whole picture, at rest
```

### Stories by turns, and stories at a projector

`turns` gives every story the family's three ways: one person, by turns, or side by side. A class at a projector can type a story a line each, with the teacher's computer showing the picture. That is the projector lesson of the classes plan with a story in it, and it sends nothing new.

## Part 3. Courses

### The shape of a course

A course is five to seven units, in an order that builds, with an end. A unit takes ten to fifteen minutes and has four parts:

1. **Read and type.** Fourteen to twenty short sentences, one idea each. As each is typed, the diagram gains the part it spoke of. This is a picture story with `grain: "line"`.
2. **Terms.** Each new word with a meaning of a line, typed once.
3. **The check.** Eight to ten typed answers: the term for a meaning, the word that finishes a sentence, the name of a numbered part of the diagram, steps put in order, and a false sentence typed again as a true one. The right answer and a sentence of why follow each. A unit is done when it has been typed and checked, whatever the count; the count is the person's own to see.
4. **It comes back.** The next day and a week later, Practice offers a short check of the unit, with the terms missed before asked first. Five boxes kept in the profile decide what is due. A term answered right moves up a box and is asked less often.

A course ends with a final check that mixes its units, the finished diagrams on one page to print, and a certificate made in the browser, as the classes plan makes one. Then it points on: to the word lists, the facts, and the encyclopedia articles on the same subject that the Library already holds.

Nothing is locked. A course says which keys it expects, and the placement of a unit is advice.

### The first shelf

| Course | Units | What is typed that trains the hands | Care |
|---|---|---|---|
| **Biology** | The cell; DNA and genes; How cells get energy; Heredity; Evolution; Ecosystems | Long words, and Latin plurals | Little. Words for the body pass the word filter by a list kept for courses. |
| **Chemistry** | Atoms; The periodic table; Bonds; Reactions; Acids and bases; States of matter | Capitals inside words, digits, and symbols, as in H2O and NaCl | Laboratory safety is described and no experiment is set. |
| **Money** | Pay; A budget; Interest; Borrowing; Risk and insurance; Saving and investing; Taxes in outline | Digits, the percent sign, decimals | Much. See below. |
| **Writing well** | The sentence; The comma; The apostrophe; Quotation marks; The paragraph; Omit needless words | Every mark of punctuation | None. Built on William Strunk's *The Elements of Style* of 1918, which is public domain. |
| **How computers work** | Bits; Logic; Memory; Programs; Networks; The web | Digits, brackets, and symbols | Little. |
| **Physics** | Motion; Forces; Energy; Waves; Electricity | Units and numbers | Little. |

After these, one at a time and each with its own reader: Earth and space, the human body, music, geography, how laws are made, and history. The site already has 227 science lists, 123 lists of medicine, 96 of history, and the 1911 encyclopedia to point to. It has no list about money, and that course needs one written.

### Subjects that need care

The rule for every course: **teach, never advise.** A course explains how a thing works in general. It never tells a reader what to do in their own case.

- **Money.** How interest is worked out; never where to put savings. What a share, a bond, and a fund are; never which to buy. No company, bank, or product is named. Rates in examples are round and called examples. Taxes are taught as an idea, since the rules differ in every country. Each unit carries the line: "This explains how money works. It is not advice about your own."
- **The body and health.** How the heart and lungs work; never what a symptom means, never a dose, never a diet. The line: "If you are worried about your health, talk to a doctor or an adult you trust."
- **Law.** How a law is made and what a court does; never what a person should do in a dispute.
- **History.** Dates, documents, and what is agreed. Where historians disagree, the course says that they do.

### How correctness is kept

1. **Sources first.** A sentence is written from a page that is open, not from memory. The favored sources are public bodies whose pages are free to use, and open textbooks, which are used to check a fact and never to borrow a sentence. Wording is our own, and CC0.
2. **Every sentence has its source.** In the data, each sentence to type and each check names one or more sources. Each source has a title, a publisher, an address, and the day it was read.
3. **A second reader.** Someone other than the writer reads every sentence against its sources, and signs the unit with the day. For the long facts a sample of twenty is read; for a course it is all of them, since a course is short and is trusted more.
4. **A gate.** `courses` fails the build if a sentence has no source, if a number in a sentence is not found on its source's page, if a run of eight words matches a source, if a character cannot be typed on a plain keyboard, or if a course marked for care was last read more than twelve months ago.
5. **The day is shown.** Each unit says: "Checked against 6 sources on December 23, 2026." A link beside it opens the contact form: "Something wrong here? Tell me."
6. **Claims are kept small.** "First", "only", "most", and "because" need their own support, as `notes/writing-long-facts.md` already asks.

Open: no person with training in the subject reads a course before it ships. See the decisions.

### A sample: Biology, unit 1, The cell

The whole unit, with its sources, is in [the sample](../notes/boards/stories/unit-the-cell.md). It was written and then read a second time for this plan, and the sources its writer could not open are marked.

## Part 4. The boards

In `notes/boards/stories/`. The pick is named first in each group.

| Board | What it is |
|---|---|
| `way-in-a` | **The pick.** Learn gains two rows of covers: picture stories, and courses. |
| `way-in-b` | The same as plain rows, as the pages of today. |
| `stories` | The shelf of picture stories, each with its cover, who it suits, and the keys it needs. |
| `story-a-1`, `-2`, `-3` | **The pick.** *The Crow and the Pitcher* at three moments: the picture above, the line below. |
| `story-b` | An open book: the picture on the left page and the words on the right. |
| `story-c` | The line laid over the foot of the picture. |
| `story-words` | Words only, for a screen reader or a slow phone. |
| `story-end` | The end: the whole picture, Print the book, and the next story. |
| `story-keys` | *A Sad Salad*, with the home row lit under it. |
| `story-fork` | A fork in *The Keeper's Night*. |
| `courses` | The page of courses. |
| `course` | One course: its units, what is done, and what is due. |
| `unit-a` | **The pick.** A unit while typing: the diagram beside the sentence. |
| `unit-b` | The diagram above, and the steps as a list. |
| `check` | The check: a typed answer, and the right answer shown. |
| `check-label` | Naming a numbered part of the diagram. |
| `finish` | The end of a course. |

## Part 5. Rules in the way

Six places where a standing rule stops something better. None is changed here; each is the owner's to decide.

| | The rule | What is gained | If the answer is no |
|---|---|---|---|
| 1 | "a stage may keep its own ground and up to five colors" | Picture stories and diagrams in about a dozen flat colors, as the owner allowed the family's picture book on December 23, 2026. | Five colors: the stories lose their night skies, and the cell its parts told apart by color. |
| 2 | "the mascot may act, at first only in Keep the Fire" | The gorilla opens and closes a story, and points at the new part of a diagram. | No mascot in either. The boards are drawn this way, so nothing is lost but warmth. |
| 3 | The repository "does not talk about money" | A course about money, in files named for it, as the comparison has its own. | No Money course. The shelf opens with Biology, Chemistry, and Writing well. |
| 4 | The repository "names no person" | A course may name Darwin or Mendel where the history is the lesson, in the course's own files. | Courses teach the ideas without the names, which reads oddly in a few places. |
| 5 | "The word filter applies to word lists, lessons, drills and games" | Biology and the body use their true words, from a short list kept for courses and read by the second reader. | Those units are written around the words, and two or three cannot be written. |
| 6 | "Every feature and notification starts on" | Read to me starts off, as speech does today, since a voice that starts by itself in a classroom is unwelcome. | It starts on, low, with its switch on the start page. |

## Part 6. Releases, in order

Each is small enough to ship alone. The letters are places in the order and are not release numbers. None needs a migration, and none adds a request or a row to the service: a synced profile grows by a few hundred bytes.

| | What a visitor notices | Work | Files added | Data | Risks | Needs from the owner |
|---|---|---|---|---|---|---|
| P1 | The first picture story, *I Saw a Ship A-Sailing*, for anyone, alone or by turns, and printed. | Large: the engine | 5 modules, 2 pages, 1 print style, 2 data files, 1 gate | 14 KB of script, 20 KB of story, compressed | The reader and the picture talking at once. The gate `picture-story` listens for it. | A look at the drawings. Decision 1 and rule 1. |
| P2 | *The Crow and the Pitcher*: a picture that answers each word. Words only. Describe the picture. | Medium | 1 data file | 18 KB | A beat a frame late on a slow phone. Measured by `typing-perf`. | A look at the drawings. |
| P3 | *A Sad Salad* after the home row, on the lessons page, and two more stories bound to keys. | Medium | 3 data files, 1 gate (`story-keys`) | 45 KB | Thin words. Kept short, and tried on beginners. | A look at the drawings. |
| P4 | *The Keeper's Night*, with forks. | Medium | 1 module, 1 data file | 3 KB and 25 KB | More drawings than a straight story. Three forks, and no more. | A look at the drawings. |
| P5 | *The Owl and the Pussy-Cat* and "Ozymandias". Read to me. | Small | 2 data files | 35 KB | A browser with no voice. The page says so. | Rule 6. |
| C1 | Courses, with Biology's first unit, The cell, and its check. | Large: the check, the page of courses | 1 module, 2 pages, 2 data files, 1 gate (`courses`) | 6 KB and 30 KB | A wrong fact. See "How correctness is kept". | Decisions 4 and 5. Rules 4 and 5. |
| C2 | The rest of Biology, the final check, and the certificate. | Large: five units written and read | Grows 1 data file | 120 KB | The same. | A read of one unit. |
| C3 | Checks that come back: Review due, on Practice. | Small | None | 2 KB | One more card on Practice. It joins the reviews that lessons already offer. | None. |
| C4 | Chemistry. | Large | 1 data file | 120 KB | Formulas typed without small figures, as H2O. The course says so on its first page. | A read of one unit. |
| C5 | Writing well. | Medium | 1 data file | 90 KB | Little. | None. |
| C6 | Money. | Large | 1 data file, 1 word list | 120 KB | Advice by accident. Every sentence is read for it. | Decision 3 and rule 3. |
| P6 | Stories whose open words fit your weakest keys. | Large: a drawing for every word that may be chosen | 1 module | 3 KB | The cost in drawings. Tried on one story first. | None. |

**Files.** The whole of the above adds about 30 files to a deploy that sends about 11,800 of the 13,000 that `check-markdown` allows. No story and no unit has a page of its own: one page lists, one page plays, and the rest is data, as `plans/content-modes.md` prescribes.

**Gates for every release:** `voice`, `changelog`, `calm` for each page touched, `no-cut`, `screen-reader`, `typing-perf`, `menu-coverage`, `public-clean`, and `icons`. New: `picture-story`, `story-keys`, and `courses`.

**Done when.** P1: two people finish the book, print it, and keep it, and a person using a screen reader can say afterward what was in the picture. C1: a person who has never studied a cell can label five of its seven parts the next day.

## Part 7. Open decisions

1. **Is there one engine for the family's picture book and for stories?** Recommended: yes, built in P1, and F4 of the families plan stands on it. If no: two players, two print styles, and every later gain built twice.
2. **Where do they live?** Recommended: both under Learn, as "Picture stories" and "Courses", with the stories also on a shelf in the Library. `/stories/` is taken by the Library's short stories, so the addresses are `/picture-stories/` and `/courses/`. If no: they sit under Practice as two more modes, where they are harder to find and read as tests.
3. **Is there a course about money?** Recommended: yes, sixth, under "teach, never advise", with rule 3 loosened for its own files. If no: it is left out, and nothing else changes.
4. **Who checks a course before it ships?** Recommended: sources, a second reader, the day shown, and a plain invitation to correct it; and an issue that asks people who know a subject to read a course. If no, and a trained reader must come first: no course ships until one is found for it, and Biology waits.
5. **Which course is first?** Recommended: Biology, since its first unit is written and drawn, then Chemistry and Writing well. If no: any of the six, at the cost of writing its first unit.
6. **May the pictures use a dozen colors, and may the gorilla appear?** Recommended: yes to the colors, for stories and diagrams, as for the family's book; and the gorilla only on the first and last page. If no to the colors: five, and the boards are drawn again. If no to the gorilla: nothing changes on the boards.

## Not verified

- The findings on learning, which come from summaries.
- That a beat can follow a key within a frame on a slow phone. To be measured in P1.
- That the browser's voice and the live region do not talk over each other on each screen reader. To be tried by hand, as `notes/screen-reader-hand-tests.md` lists.
- That *A Sad Salad* pleases a beginner. To be tried on three.
