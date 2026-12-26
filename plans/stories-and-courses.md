# Picture stories and courses

Written December 23, 2026, at the owner's request for typed stories whose pictures answer the typist, and for short courses in subjects such as biology, chemistry, and money.

**Decided.** The owner approved all six recommendations of Part 7 on December 23, 2026: "yes to both, start building The Crow and the Pitcher." P1 is being built on `task/story-crow`; "What P1 settled", near the end, says where the building differs from this plan. The boards are in `notes/boards/stories/`, and its README says how to write them and take their pictures. The family picture book of the families plan (`plans/families.md` on the branch `task/class-lesson`) is the same thing as a picture story here, and this plan gives both one engine.

A skeptic read the first draft against the code and found it wrong in several places. What changed is under "What the skeptic changed", near the end.

**A word about a word.** "Course" on the site already means the typing course. Since one word stands for one thing, a visitor would see these as **Subjects**: Biology is a subject, and it has units. This plan says "course" only as its working word.

## In one sentence

A person types, and a drawing answers each word: in a story the drawing tells the tale, and in a course it builds the diagram, and then a typed check asks what was learned.

## What the research allows us to say

Agents read for this plan. At first the session's network refused most publishers; later on December 23, 2026 the owner allowed the hosts, and thirteen of the eighteen papers were read at the source, twelve as abstracts and one in full. Each row says which. A sentence about learning goes on the site only from a row marked read.

| Finding | Read? | What it means here |
|---|---|---|
| No study was found that tests whether copying a text by typing teaches its content. Eleven searches of the medical index found none; that index covers this field unevenly. | Searched | The site never says that typing a subject teaches it. The check does the teaching, and the typing is practice with something worth reading. |
| Answering from memory beats reading again, in 222 classroom studies. | Read | Every unit has a check, and the page says plainly that the check is where the learning is. |
| Whether a typed answer beats one chosen from a list is less sure. One paper found little difference in three experiments of four; the paper that favors typed answers with the right answer shown could not be opened. | In part | Checks are typed because this is a typing site and a typed answer cannot be guessed from a list, not because the research settles it. The right answer is shown at once. |
| Practice spread over days beats practice in one sitting. For a test a week off, the best gap was about a fifth to two fifths of the week. | Read | A unit's check comes back after a day or two and again about a week later. |
| Mixing topics helps a little in mathematics and hurts with lists of words. For explanatory text no clear effect was found. | Read | A unit stays on one topic. Only the final check mixes. |
| In picture books on a screen, movement and sound that fit the story helped children understand it. Books that added games and things to press lost that gain. | Read in full | The picture changes only to tell what the words just said. Nothing in it can be pressed, and there are no games inside a story. |
| Producing a word, by typing among other ways, helps memory for it more than reading it silently. Making an answer helps more than reading one. | Read | A small support for typing the terms, and a larger one for the check. |
| Reading again and highlighting are weak ways to study. | Read | The same. |
| Interesting facts beside the point lower what is learned. | Not read | A sentence holds one idea that the check will ask for. Held as good practice, not as a finding. |
| A child still hunting for keys has little attention left over. | Not found | Subjects are offered from the point where every letter is known. Held as good sense; the paper first cited for it could not be found. |
| Texts held to the letters taught so far are a fair support, not a proven gain. | Not read | The story bound to keys is offered as a pleasure after a lesson, and promises nothing more. |
| Teaching about money raised knowledge a little and changed habits less. | Not read | The money subject says what it teaches and makes no promise about anyone's purse. |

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

1. **Each word adds its part.** The grain is set by the story: a key for the very young, a word for most stories, a line, or a verse for the family's rhyme. A beat fires only when its word has been typed right, so a wrong key changes nothing in the picture. The story waits, without a mark against anyone.
2. **Backspace takes it back, within a line.** Where the grain is a word, deleting a word steps the picture back. The engine does not go back past a finished line, so neither does the picture, and a story told by the line or the verse only goes forward.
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
| `story/player.js` | Starts the typing engine on each line, and fires a beat when the engine credits a word as typed right, and at the line's end from `onFinish`. | Every story, the family book, a course unit |
| `story/scene.js` | Applies a beat to the drawing in the frame after the key, never inside the keydown, by setting attributes on its root. The drawing's own style sheet does the rest, with opacity and position only. Under reduced motion the change is immediate. | The same |
| `story/tell.js` | Shows each beat's sentence as a caption under the picture, for anyone who wants it, and says it to a screen reader. The reader's live region today keeps only the last thing said (`a11y/test-reader.js`), so this release first gives it a true queue: the words of the line, then the picture's sentence, and nothing lost. A key and a button, Describe the picture, say the whole picture as it stands. | The same |
| `story/turns.js` | Who types: one person, or by turns, changed at any verse. | The family book; a class at a projector |
| `story/forks.js` | Forks, paths that meet, and what the ending remembers. | Stories |
| `story/print.js` and one print style | The finished book on two sheets, folded into eight pages. The browser puts in the names, which are never sent. | The family book; a course's finished diagram |
| `story/check.js` | Typed answers, the right answer shown, and what comes back later. | Courses |

Three things the code does not do today, each to be built in the first release and not assumed:

- **A word typed right.** The engine has no such event. The reader's own count of words runs inside the keydown, and where a wrong key may pass, it would count a mistyped word. The player takes its signal from the engine's own credit for a word and from `onFinish` for the last word of a line, and a story runs with wrong keys held.
- **Nothing in the keydown.** A beat falls on about one key in five, so the slowest keys in a hundred would include them. The scene changes in the next frame, and `typing-perf` gains a story among its cases, held to the budget of today: the 99th keydown in a hundred within 4 ms.
- **A queue for the reader,** as above.

### Everyone can use it

| Need | How the engine meets it |
|---|---|
| **Reduced motion** | Every beat is a change of state with a short fade. With motion reduced it is a plain change, and the story is whole. A still picture is the design and the movement is the extra. |
| **A screen reader** | The words are read as on any test. Each beat has a sentence, written with the story and checked by a gate, so that the picture is told and not merely named. Words only is a view with no picture, where the sentences stand under the line. In a check, a numbered part is asked for by what it looks like and does, since a number on a drawing means nothing to a person who cannot see it. |
| **A phone** | The picture is a band across the top and the line sits under it, above the keyboard. With the site's own keyboard open the picture takes about a third of the height. Turned sideways, the picture and the line sit side by side. A diagram on a phone carries no small labels: the part just drawn is named in words under it. A check's field turns the phone's own corrections and suggestions off. |
| **No sound** | Sounds start low with a switch on the start page, as in the games. Each sound belongs to a beat, and the beat's sentence carries the same news. Read to me uses the browser's own voice where it has one and says so where it has none. |
| **A slow connection** | A story is one file of 10 to 25 KB compressed, picture and all. No video, no picture files, and no recorded voice. |
| **Any keyboard layout and language** | The words are plain text, so a story is typed on any layout. A story bound to keys names the layout it was written for. A story in another language is another file of data. |
| **One hand, or one finger** | Nothing is timed, so every story can be typed at any pace with any hand. |
| **Color** | No part of a diagram is told apart by color alone. Each has its own shape and its number. |
| **Right to left** | The line follows the language's direction, as the typing engine does. A picture is not mirrored. No story or course in such a language is in the first releases. |

### For the families plan

The picture book of F4 is a story with `grain: "verse"` and `turns` switched on. Its four-part ship is already the kind of drawing this engine wants: one picture whose parts appear in order. `player`, `scene`, and `tell` are built in the first release below, and `turns` and `print` in the second, with the ship itself. After the second, F4 needs only its page for a child's place. The names of who typed each verse stay in the browser in both.

### What the family's book adds

The families session read this engine against its drawings on December 23, 2026, and named five things it must hold. All five are part of `turns` and `print`, in the second release.

1. **A book begun together has a home.** It is kept on the computer, outside any profile, with each verse and who typed it, so that anyone there can finish it. One person may type a whole book alone, and one person may finish a book begun by turns.
2. **That record never syncs.** If it did, names would leave the browser with a profile.
3. **Turns change within a verse too.** A child of five types one word, and an adult the rest.
4. **In a child's place no speed and no accuracy is kept,** so `storiesDone` leaves both out there. This holds for a book typed by turns. For a story typed alone it gave way on December 23, 2026: the owner chose a last page with two forms, the gentler one first in a child's place, and speed for whoever asks. The figures then stay on the child's own computer, as every run there does.
5. **Print needs the name for each verse,** and makes the title page from them: "Made by Mia", or "Made by Mia and Dad".

Since a book begun together is open to anyone at that computer, it has a plain Delete this book, and an unfinished one goes by itself 90 days after its last verse. Ninety days is a school term or a long gap between a grandparent's visits, and it is short enough that names typed on a shared computer are not kept for good. The page shows the day it will go, and the privacy page gains a line.

### Where it keeps its place

In the profile, where lessons' progress is kept today, and nowhere else:

- `storiesDone`: for each story, the day it was finished, the endings seen, and the best run's speed, accuracy, and time.
- `courseUnits`: for each unit, the day it was typed, the last check's count right, and the day it is due again.
- `courseTerms`: for each term missed in a check, a box from one to five and the day it is due. **This one never leaves the device,** for anyone: which words a person got wrong is not the service's to hold.

A person with an account who syncs gets the first two on their other devices, as lessons' progress is synced now. That is more than a line of code: `lessonBests` is handled in four places in `sync/merge.js`, and it keeps the faster of two records, where a unit's due day must keep the newer. In a child's place all three stay on the child's own computer and are never sent. **Nothing in this plan keeps more about a child on the service than is kept today,** and for a signed-in person of 13 or over it keeps the same kind of thing as a lesson passed: that a story or a unit was finished, and when. The privacy page gains a line that says so. A free answer typed in a check is compared in the browser and is not stored at all. One idea would have needed more and is left out: a teacher seeing which pupils finished which unit.

What stays in a browser can be lost: a cleared browser, a school computer wiped at night, or a browser that empties idle storage. The page says so in a line. When no record is found, the whole check is simply offered again, and nothing is called late.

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

It is offered on the lessons page after the lesson that teaches H, as a card between two lessons, and nothing waits on it. Only this one is built at first. The research calls such texts a fair support and no more, so two others, for the top row and for every letter, wait until three beginners have typed this one and said what they made of it. A new gate, `story-keys`, holds each of these to the keys taught before its place, using the list that `scripts/check-lesson-keys.mjs` already reads. On a layout whose home row differs, the card is not shown, and the lessons page already says which layouts those are.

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

A course is six to eight units, in an order that builds, with an end. A unit is about 120 words to type, which is six minutes at 20 wpm and three at 40, and the page gives the time at the person's own speed. Each unit names the age it was written for. It has four parts:

1. **Read and type.** Eight to ten short sentences, one idea each, none longer than 14 words. As each is typed, the diagram gains the part it spoke of. This is a picture story with `grain: "line"`.
2. **Terms.** Each new word with a meaning of a line, typed once.
3. **The check.** Six to eight typed answers, with the sentences and the diagram's labels hidden. No answer repeats a sentence just typed with a word left out. The questions ask for the idea another way: the part for a job, the job for a part, the name of a numbered part, steps put in order, and what is wrong with a false sentence. An answer is marked on its key word, so that "bacteria lack a nucleus" and "bacteria have no nucleus" are both right, and a slip of spelling is shown and not counted wrong. A first letter is given on request. The right answer and a sentence of why follow each. A unit is done when it has been typed and checked, whatever the count; the count is the person's own to see.
4. **It comes back.** A day or two later and again about a week later, Practice offers a short check of the unit, with the terms missed before asked first. This is where the learning is, so it ships with the first unit and not after. It has a switch in Settings, and starts on. Five boxes kept in the profile decide what is due. A term answered right moves up a box and is asked less often.

A course ends with a final check that mixes its units, the finished diagrams on one page to print, and a certificate made in the browser, as the classes plan makes one. Then it points on: to the word lists, the facts, and the encyclopedia articles on the same subject that the Library already holds.

Nothing is locked. A course says which keys it expects, and the placement of a unit is advice.

For a teacher: each unit has an address of its own that can be sent to a class (`/courses/?c=biology&u=1`, which is no new file), and a sheet to print with the sentences, the diagram, and the answers.

### The first shelf

| Course | Units | What is typed that trains the hands | Care |
|---|---|---|---|
| **Biology** | The cell; Making proteins; DNA and genes; How cells get energy; Heredity; Evolution; Ecosystems | Long words, and Latin plurals | Little. Words for the body pass the word filter by a list kept for courses. |
| **Chemistry** | Atoms; The periodic table; Bonds; Reactions; Acids and bases; States of matter | Capitals inside words, digits, and symbols, as in H2O and NaCl | Laboratory safety is described and no experiment is set. |
| **Money** | Pay; A budget; Interest; Borrowing; Risk and insurance; Saving and investing; Taxes in outline | Digits, the percent sign, decimals | Much. See below. |
| **Writing well** | The sentence; The comma; The apostrophe; Quotation marks; The paragraph; Omit needless words | Every mark of punctuation | None. Built on William Strunk's *The Elements of Style* of 1918, which is public domain. |
| **How computers work** | Bits; Logic; Memory; Programs; Networks; The web | Digits, brackets, and symbols | Little. |
| **Physics** | Motion; Forces; Energy; Waves; Electricity | Units and numbers | Little. |
| **Astronomy** | Day, night, and seasons; The Moon; Eclipses; The Sun and its planets; Orbits; Stars and galaxies | Units, numbers, and dates | Little. |

After these, one at a time and each with its own reader: Earth and space, the human body, music, geography, how laws are made, and history. The site already has 227 science lists, 123 lists of medicine, 96 of history, and the 1911 encyclopedia to point to. It has no list about money, and that course needs one written.

### Subjects that need care

The rule for every course: **teach, never advise.** A course explains how a thing works in general. It never tells a reader what to do in their own case.

- **Money.** How interest is worked out; never where to put savings. What a share, a bond, and a fund are; never which to buy. No company, bank, or product is named. Rates in examples are round and called examples. Taxes are taught as an idea, since the rules differ in every country. Each unit carries the line: "This explains how money works. It is not advice about your own."
- **The body and health.** How the heart and lungs work; never what a symptom means, never a dose, never a diet. The line: "If you are worried about your health, talk to a doctor or an adult you trust."
- **Law.** How a law is made and what a court does; never what a person should do in a dispute.
- **History.** Dates, documents, and what is agreed. Where historians disagree, the course says that they do.

### How correctness is kept

1. **Sources first.** A sentence is written from a page that is open, not from memory. The sources are public bodies whose pages are free to use. A textbook under a share-alike or non-commercial licence is not used, even to check a fact: the open textbook first named for the sample turned out to carry such a licence, and a notice against its use by language models. Wording is our own, and CC0. A sentence that comes out within a word or two of its source is written again.
2. **Every sentence has its source.** In the data, each sentence to type and each check names one or more sources. Each source has a title, a publisher, an address, and the day it was read.
3. **A second reader.** Someone other than the writer opens every source and reads every sentence against it, and signs the unit with the day. A sentence whose source could not be opened does not ship. For the long facts a sample of twenty is read; for a course it is all of them, since a course is short and is trusted more.
4. **A gate.** `courses` fails the build if a sentence has no source, if a source has no address or no day, if the second reader has not signed, if a character cannot be typed on a plain keyboard, if a sentence runs past 14 words, or if a course marked for care was last read more than twelve months ago. It cannot read the sources themselves: that would need the network at build time, and copies of other people's pages do not belong in this repository. Whether a number matches its source is the second reader's signature and not the gate's.
5. **The day is shown.** Each unit says: "Checked against 6 sources on December 23, 2026." A link beside it opens the contact form: "Something wrong here? Tell me."
6. **Claims are kept small.** "First", "only", "most", and "because" need their own support, as `notes/writing-long-facts.md` already asks.
7. **A site's terms come first.** Before the second page of any site new to us is opened, its foot, its terms, and its robots.txt are read.

**Sites closed to programs.** No session opens these, by a script or any other way:

- `medlineplus.gov/ency/`, the encyclopedia. A company writes it, and its foot says "You may not use automated tools to access or extract content" and forbids storing copies. Twenty of its pages were opened on December 26, 2026, before anyone had read the foot, and some fifty more by the second reader. Every copy was deleted, and nothing from them is used. The Library's own pages on the same host (its topics, tests, and genetics) carry no such notice.
- `www.gutenberg.org`, which is "for human users only". Its mirrors are offered to programs, and `gutenberg.pglaf.org` is one. Readers are linked to Gutenberg's own page.
- `www.usgs.gov` and the lessons of `www.jpl.nasa.gov`, which refuse programs.

The Library of Congress asks for no more than 10 requests in a minute.

Open: no person with training in the subject reads a course before it ships. See the decisions.

### A sample: Biology, unit 1, The cell

The whole unit is in [the sample](../notes/boards/stories/unit-the-cell.md): twenty sentences, eleven terms, ten checks, the mistakes it avoids, and a source for every line.

**How it was checked.** Its writer could open three sources of thirteen. A skeptic read it as a teacher would and found it too long, and too hard for a child of eleven, so it was split: The cell (membrane, cytoplasm, nucleus, mitochondria, and what a plant cell adds) for age 11 and up, and Making proteins for age 14 and up. Once the hosts were allowed, a second reader who had not written it opened twelve of the thirteen sources and fourteen further pages of the public bodies. All nine sentences of the shorter unit and its six checks are supported there. One sentence was written again because it sat within two words of a source's own, and one question because it gave the membrane a mind. The longer unit has six sentences still to mend. The sample's last sections give each reading in full.

What this shows is the method working as Part 3 describes it: the second reader caught what the writer could not see, and the licence of one source as well.

## Part 4. The boards

In `notes/boards/stories/`. The pick is named first in each group.

| Board | What it is |
|---|---|
| `way-in-a` | **The pick.** Learn gains two rows of covers: picture stories, and subjects. |
| `way-in-b` | The same as plain rows, as the pages of today. |
| `stories` | The shelf of picture stories, each with its cover, who it suits, and the keys it needs. |
| `story-a-1`, `-2`, `-3` | **The pick.** *The Crow and the Pitcher* at three moments: the picture above, the line below. |
| `story-b` | An open book: the picture on the left page and the words on the right. |
| `story-c` | The line laid over the foot of the picture. |
| `story-words` | Words only, for a screen reader or a slow phone. |
| `story-end` | The end: the whole picture, Print the book, and the next story. |
| `story-keys` | *A Sad Salad*, with the home row lit under it. |
| `story-fork` | A fork in *The Keeper's Night*. |
| `courses` | The page of subjects. |
| `course` | One course: its units, what is done, and what is due. |
| `unit-a` | **The pick.** A unit while typing: the diagram beside the sentence. |
| `unit-b` | The diagram above, and the steps as a list. |
| `check` | The check: a typed answer, and the right answer shown. |
| `check-label` | Naming a numbered part of the diagram. |
| `finish` | The end of a course. |

## Part 5. Rules in the way

Nine places where a standing rule stops something better, or where this plan would need the owner's word. None is changed here; each is the owner's to decide.

| | The rule | What is gained | If the answer is no |
|---|---|---|---|
| 1 | "a stage may keep its own ground and up to five colors", which is a rule for games | Picture stories and diagrams in about a dozen flat colors, as the owner allowed the family's picture book on December 23, 2026. | Five colors: the stories lose their night skies, and the cell's parts are harder to tell apart. |
| 2 | Sounds are allowed "in games", and a story is not a game | A story has a few low sounds, with a switch on its start page. | Stories are silent. They are designed to be whole without sound, so little is lost. |
| 3 | "the mascot may act, at first only in Keep the Fire" | The gorilla opens and closes a story. | No mascot. The boards are drawn this way, so nothing is lost but warmth. |
| 4 | The repository "does not talk about money" | A course about money, in files named for it, as the comparison has its own. The gate passes on this plan today; it is the rule's words that stand in the way. | No Money course. |
| 5 | The repository "names no person and no business" | A unit's list of sources names the publishers it was checked against, and a course may name Darwin or Mendel where the history is the lesson. A few parts of a cell carry a person's name and cannot be taught without it. | Sources are given by address alone, and the history is taught without the names. |
| 6 | "The word filter applies to word lists, lessons, drills and games" | Biology and the body use their true words, from a short list kept for courses and read by the second reader. | Those units are written around the words, and two or three cannot be written. |
| 7 | "Every feature and notification starts on" | Read to me starts off, as speech does today, since a voice that starts by itself in a classroom is unwelcome. | It starts on, low, with its switch on the start page. |
| 8 | "a ceiling only goes down" (`npm run calm`) | Learn gains two shelves, the lessons page a card after the home row, and Practice a row for a check that is due. Each raises its page's ceiling. | The shelves live on pages of their own, reached by two plain rows on Learn (the board `way-in-b`), and a due check shows only on the subject's own page. |
| 9 | "One word for one thing" | The shelf is called Subjects, since "course" is the typing course. | It is called Courses, and the typing course needs another name wherever the two meet. |

## Part 6. Releases, in order

Each is small enough to ship alone. The letters are places in the order and are not release numbers. None needs a migration, and none adds a request or a row to the service: a synced profile grows by a few hundred bytes.

| | What a visitor notices | Work | Files added | Data | Risks | Needs from the owner |
|---|---|---|---|---|---|---|
| P1 | The first picture story, *The Crow and the Pitcher*, for one typist: a picture that answers each word, with captions, Words only, and Describe the picture. | Large: the player, the scene, and the reader's queue | 3 modules, 2 pages, 2 data files, 1 gate | 9 KB of script, 18 KB of story, compressed | The reader and the picture talking at once; a beat inside a keydown. The gates `picture-story` and `typing-perf` watch for both. | A look at the drawings. Decisions 1 and 2, rules 1 and 8. |
| P2 | *I Saw a Ship A-Sailing*, alone or by turns, and printed as a book. The family's F4 can follow. | Medium | 2 modules, 1 print style, 1 data file | 5 KB and 20 KB | The folded sheet printing in the wrong order. The gate prints it. | A look at the drawings. |
| P3 | *A Sad Salad* after the home row, on the lessons page. | Small | 1 data file, 1 gate (`story-keys`) | 15 KB | Thin words. Tried on three beginners before any more are written. | A look at the drawings. |
| P4 | *The Owl and the Pussy-Cat* and "Ozymandias". Read to me. | Small | 2 data files | 35 KB | A browser with no voice. The page says so. | Rule 7. |
| C1 | Subjects, with Biology's first unit, The cell, its check, and the check that comes back. | Large: the check, the page of subjects, sync | 1 module, 2 pages, 2 data files, 1 gate (`courses`) | 8 KB and 20 KB | A wrong fact. See "How correctness is kept". | Decisions 3 and 4. Rules 5, 6, and 9. A read of the unit. |
| C2 | The rest of Biology, the final check, the certificate, and a teacher's sheet for each unit. | Large: six units written and read | Grows 1 data file | 120 KB | The same. | A read of one unit. |
| C3 | Chemistry. | Large | 1 data file | 120 KB | Formulas typed without small figures, as H2O. The course says so on its first page. | A read of one unit. |
| C4 | Writing well. | Medium | 1 data file | 90 KB | Little. | None. |
| C5 | Money. | Large | 1 data file, 1 word list | 120 KB | Advice by accident. Every sentence is read for it. | Decision 5 and rule 4. |
| P5 | *The Keeper's Night*, with forks. Built only if the first four stories are typed to the end by most who begin them. | Medium | 1 module, 1 data file | 3 KB and 25 KB | More drawings than a straight story. | A look at the drawings. |
| P6 | Stories whose open words fit your weakest keys. Built only after P5. | Large: a drawing for every word that may be chosen | 1 module | 3 KB | The cost in drawings. | None. |

**Files.** The whole of the above adds about 30 files to a deploy. The brief for this plan gave about 11,800 files sent of the 13,000 that `check-markdown` allows; no build was made in this session, so that count is not checked here. No story and no unit has a page of its own: one page lists, one page plays, and the rest is data, as `plans/content-modes.md` prescribes.

**Gates for every release:** `voice`, `changelog`, `calm` for each page touched, `no-cut`, `screen-reader`, `typing-perf`, `menu-coverage`, `public-clean`, and `icons`. New: `picture-story`, `story-keys`, and `courses`.

**Done when.** P1: a person using a screen reader can say afterward what was in the picture, and the keydown budget holds. C1: a person who has never studied a cell names four of its parts the next day, in the check that comes back.

## Part 7. Open decisions

1. **Is there one engine for the family's picture book and for stories?** Recommended: yes. The player is built in P1 with the crow, turns and printing in P2 with the ship, and F4 of the families plan stands on both. If no: two players, two print styles, and every later gain built twice.
2. **Where do they live, and what are they called?** Recommended: both under Learn, as "Picture stories" and "Subjects", at `/picture-stories/` and `/courses/`. `/stories/` is taken by the Library's short stories, and "course" by the typing course. If no: they sit under Practice as two more modes, where they are harder to find and read as tests.
3. **Which subject is first?** Recommended: Biology, since its first unit is drafted and drawn, then Chemistry and Writing well. If no: any of the six, at the cost of drafting its first unit.
4. **Who checks a unit before it ships?** Recommended: every source opened, a second reader who is not the writer, the day shown, a plain invitation to correct it, and an issue that asks people who know a subject to read one. The skeptic disagrees, and would have a reader with training in the subject before anything ships to children. If that is the answer: no subject ships until such a reader is found for it, and Writing well, which rests on one public-domain book, could go first.
5. **Is there a course about money?** Recommended: yes, fifth, under "teach, never advise", with rule 4 loosened for its own files. If no: it is left out, and nothing else changes.
6. **May the pictures use a dozen colors, may a story have sounds, and may the gorilla appear?** Recommended: yes to the colors, as for the family's book; yes to a few low sounds with a switch; and the gorilla only on the first and last page. If no to the colors: five, and the boards are drawn again. If no to the others: nothing on the boards changes.

## What the skeptic changed

One agent was set to attack the first draft, and read the code to do it. Its findings, and what was done:

| Finding | What changed |
|---|---|
| A word finished cannot be read from the cursor: it would run inside the keydown, count a mistyped word, and miss a line's last word. | The player takes the engine's own credit for a word, and the scene changes in the next frame. Part 1. |
| Backspace cannot step back past a finished line. | Claimed for words within a line only. |
| The reader's live region keeps only the last thing said. | A true queue is built first, and every beat is also a caption. |
| The sample unit had three sources opened of thirteen, and its writer was its second reader. | A second reader has since opened twelve, and the shorter unit stands on them. Nothing ships with a source unopened. |
| The unit was too hard for eleven, and took over thirty minutes at a beginner's speed. | Units are halved, state their time by speed, and name an age. |
| The check could be passed by remembering the sentence just typed. | The check hides the text, asks another way, and marks on the key word. The check that comes back moved into the first release of subjects. |
| Which words a person missed would have been synced. | It stays on the device. |
| Sync is four places in `merge.js`, not a line. | Said so, and counted in C1's work. |
| Sounds outside games, sources that name publishers, the word "course", and the calm ceilings were rules in the way and not listed. | Listed, as 2, 5, 8, and 9. |
| A gate cannot read a source's page at build time. | The gate checks that the fields and the signature are there. The reading is a person's. |
| The first release was five modules, turns, and a folded book, and still did not show a word answered. | It is now the crow, for one typist. Turns and printing follow with the ship. |
| Forks, stories fitted to weak keys, and three stories bound to keys were unproven. | Forks and fitted words wait on proof. One story bound to keys is built, and tried. |

Not taken: the skeptic would cut the family's turns and printing from the early releases altogether. They stay in P2, since the families plan waits on them.

## What P1 settled

Written while building, December 23, 2026.

- **One run, not one for each line.** A story is one run of the typing engine, its lines as paragraphs, with wrong keys held. Everything before the cursor is then typed right, so the count of finished words can be read from the cursor and the engine needed no new event. It is read in the engine's own frame, never in the keydown.
- **The picture is a function of the count.** `stateAt(story, words)` folds the beats in order. Backspace steps the picture back, across a line as well, and a book taken up again or printed asks the same function.
- **A state is names and values** on the drawing's root, such as `data-pebbles="3"`, and the drawing's own style sheet shows and moves its parts.
- **A story is one module,** `art/stories/<id>.mjs`, with its words, its beats, and its drawing. The build writes it to one file of data.

## What P3 and P4 settled

- **A poem's own words stay,** in a story offered to children too (the owner, December 23, 2026). "The Owl and the Pussy-Cat" is typed as Lear wrote it. In every sentence of ours she is the Cat.
- **A story bound to keys names its lesson,** and the lessons page offers it after that lesson. It is no lesson and is in no count. It is not offered where any of the ten keys is elsewhere, the semicolon among them, which leaves out more layouts than the page's line about QWERTY does.
- **Where a returning check shows.** Decided by the coordinating session in the owner's place, December 23, 2026: the switch for checks that come back stands on the page of subjects, beside what it governs, and not in Settings, and a check that is due shows there alone. A later question is whether it should show in Practice too, once people use it.
- **How long a check is.** Six questions the first time, and four when it comes back, with the words missed asked first.
- **P4 is taken in parts:** the Owl first, then "Ozymandias", then Read to me.

## What the last page settled

The owner approved the drawings and the figures on December 23, 2026: "yes to both, build the keys and the last page".

- **Nothing counts while a story is told.** The figures wait for the last page: speed, accuracy, and time, beside the best. The gentler form shows the words typed and how many without a slip. Two buttons change the form, and the choice is a preference, `storyFigures`, so it syncs and goes into the file a person takes away. A child's place starts with the gentler form.
- **A slip is a letter,** wrong at the first press, however many wrong keys were pressed at it. Accuracy is the letters right at the first press.
- **Time at the keys:** a stop counts as three seconds at most (`LOOK_MS`). Time typed, for the totals and Service, keeps the site's own measure of one second.
- **A story is a run.** `mode` is "story", or "subject" for the sentences of a unit, and `st` is its id. It counts as other practice does. It has a best of its own, sets none of a test's, feeds no measured speed, and has no link, so it is not shared.
- **A unit's last page is the same page,** with the check's count first, what to look at again beside its picture, and what is known in a line each.

## How Subjects shows its units

Decided by the coordinating session on December 23, 2026, in the place of the owner, who was away.

- **Each unit has its own small picture,** in groups named for what they are about. A group of one shows its name where its subject has other groups, and none where it is the only one.
- **A subject is one card,** decided on December 24, 2026: its picture, its name, "3/6", and **Check due** when one is. It opens its units in place, and there is no page for each subject. Biology stood open while it was alone. Since Chemistry came, a subject begins folded, unless a check in it is due. What a person folds or opens is kept in the preference `subjectsOpen`.
- **The subject's picture never changes.** It is its first unit's. A card that changes its face is harder to find among many.
- **Marks, at the right of a unit's card, under the subject's arrow:** a check for a unit done, a dot for the next one, and **Check due**. The count of right answers is not there, since "5/6" could be taken for the subject's own count. The unit's last page gives it.
- **The ages stand on a unit's first page,** and not on its card.
- **The count is of the units on the page.** No unit that is not yet drawn is shown, counted, or named.

## What Writing well settled

Decided by the coordinating session on December 24, 2026, in the place of the owner, who was away.

- **A sentence to be mended stands over the line that mends it,** with its fault underlined. The picture draws what it says, and changes at the word that mends it. It is said to a screen reader before the line, its marks by name, and it is never the thing typed.
- **A check may ask for a whole sentence,** and there the marks count. An answer the unit does not know may still be right: the page shows one that is, and why, and does not count the person's.
- **One source, the 1918 text of *The Elements of Style*,** at the one address that the courses gate allows by name for this subject alone. The unit on the apostrophe may also use the Style Manual of the Government Printing Office of 1928, cited by page, once its scan is opened.
- **"Make this better" and not "Mend this"** stands over a sentence that is not wrong, such as one in the passive, and its underline is straight.
- **Two speeches are two typed lines on one page.** Going on to the second, with Enter or the space bar, is the new paragraph.
- **The six units** and the rules behind each are in `notes/boards/stories/unit-the-sentence.md`.

## Not verified


- Five of the eighteen papers on learning, which their publishers' hosts still refuse. Each is marked in the table.
- The count of files in a deploy.
- That the browser's voice and the reader's queue do not talk over each other on each screen reader. To be tried by hand, as `notes/screen-reader-hand-tests.md` lists.
- That *A Sad Salad* pleases a beginner. To be tried on three.
