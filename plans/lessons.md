# Lessons plan

The lessons should take a person who has never touch-typed to steady, accurate typing on whichever keyboard layout they use, and keep an experienced typist improving after that. At present they cannot. The path through them is broken, much of the generated text is gibberish, the rest is fixed text that can be memorized, and nothing changes for a Dvorak or Colemak typist. This plan fixes the path at once, then builds a new course beside the old lessons without breaking anyone's progress.

## Release 247: teach before use, the code lessons replaced, rules by stage (November 30, 2026)

The learning audit of November 30, 2026 (round 2), and the owner's decisions of the same day. Ids never move and are never reused; positions in `STAGES` never move.

**Order.** A stage's ranges are taught in the order they are listed (`courseOrder`), so a stage can interleave lessons whose ids are far apart. Stage 1 now runs the single-key drills, the G and H drills and the home-row lessons together: F, J, F and J, Lesson "fj", D, K, ... The old Stage 3 (single-key drills) became **Shift and basic marks** (lessons 15, then 11 to 14) and sits before the alphabet, the numbers and every sentence, which use capitals and marks. Lessons 3 to 9 got the home row they promised: 3 `asdfghjkl;`, 4 adds e and i, 5 t and n, 6 o and r, 7 u and c; 8 and 9 are named Left hand and Right hand. The digit lessons use only digits already taught. `scripts/check-lesson-keys.mjs` holds every lesson to the keys taught before it (a set text names the keys it brings in, in `teaches`).

**Code left the course.** The 95 lessons of code, markup, shell and config are in `RETIRED_LESSONS` (engine/course.js), with their titles, so a saved result still has a name, and a link to one says the lesson was retired. Their stage keeps its place in `STAGES` (index 17), filled with **Symbols in everyday writing** (ids 501 to 540, `src/_data/lesson-symbols.js`). **Reading passages** (ids 541 to 596, built by `scripts/build-lesson-passages.mjs` from the library and checked in) is a new stage at the end of `STAGES` (index 28, achievement `course-stage-29`), taught after the symbols through `SEQUENCE`. Why a sequence and not a hidden stage: no stage emptied once the owner chose to replace the code lessons, and a new stage at the end changes no saved id, while an insertion in the middle would rename every later course-stage achievement and every class's stage work. Labels are numbered by their place in `SEQUENCE`, so the stage you see as "Stage 19" is `STAGES[28]`.

**Pass rule by stage.** 95% accuracy everywhere (one aim: the guide, the card and the drills agree; 90% let one key in ten be wrong, and that is practised). The speed rises and never falls:

| Stages | Speed | Why |
|---|---|---|
| Home row | 12 wpm | The keys are new; this asks only that the fingers find them. |
| Rows, Shift and marks | 14 | A whole hand, and Shift, are new reaches. |
| Letters A to Z, number keys | 16 | Every key is known; the number row is the longest reach. |
| Reaches, confusable letters | 18 | The old rule, at the point where all keys are taught. |
| Pairs, common words, the 1000 words, phrases | 20 to 25 | Real words: the chunks speed comes from. |
| Speed builders to everyday symbols | 28 | Held flat through capitals, punctuation, numbers and symbols, which slow everyone. |
| Reading, prose, poetry | 30 | Real prose at a beginner's working speed. |
| Speeches, documents | 32 | |
| Rhythm, foreign phrases | 34 | |
| Endurance, professional, specialized | 35 | |
| Final mastery | 40 | The course's end: a working typist's speed. |

Passes saved before stay passed: a pass is a best in `lessonBests`, which nothing removes.

**Review.** After every fifth lesson, a review built when it is typed from the keys taught so far, half its words holding the person's weakest of them (`engine/weak-keys.js`). Five, because a lesson takes a minute or two: the earlier keys come back every few minutes, mixed in, not after a whole stage. A lesson missed on an earlier day and not passed since is offered first on the lessons page, marked Review; it is read from `lessonResults`, so nothing new is stored. Reviews pass no lesson and count toward no stage.

**Weak keys.** One ranking (`engine/weak-keys.js`): each key's error rate drawn toward the person's own with a Beta prior worth 20 presses, ranked on errors first, then speed against the other keys of the same finger, letters, capitals, digits and symbols apart, and only keys the practice can give. Adaptive practice, Work on next and the reviews use it.

## Where things stand

The survey of 15 October 2026 counted and sampled every lesson (`src/_data/lessons.js`, `lessonStages.js`, `drills.js`, `engine/lesson-text.js`).

**Shape.**

- There are 500 lessons in 28 stages. Only 25 have generated text; the other 475 are fixed passages that are the same on every attempt.
- The stages are uneven: programming has 74 lessons, "Top + bottom rows" has 2.
- The `difficulty` and `tags` fields exist but are used for nothing.

**The path is broken.**

- "Next lesson" and auto-advance go to the next id, not the next lesson in teaching order. After lesson 9 a learner lands on what the lessons page calls Lesson 175 (`practice-boot.js:1832, 2516`).
- The megamenu's "Lesson 5: top row" opens "Add t and n". It also says "to unlock the next", though nothing is ever locked.
- The pass rule exists three times and disagrees with itself:
  - 90 percent accuracy at 18 wpm when recording;
  - 90 percent at 25 wpm in analytics;
  - 95 percent promised by the stage 19 description and never applied.

**The order is wrong.**

- Lesson 8 adds eight new keys at once, the whole left hand. Lesson 9 does the same for the right.
- `g` and `h` are never taught as home-row keys, and `, . /` never appear in a key-set lesson.
- After the whole keyboard is covered, stage 3 drills single keys ("f f f f f"), and stage 4 then goes through the alphabet letter by letter.

**The text is often gibberish.** Real samples from the generator:

- Lesson 3: "rrlsr dark ljds djd; drr rr f;;"
- Lesson 9: "pmoih jhhy unyyy"
- Lesson 16, "Common bigrams": "iht hien iet teeth entt"
- Lesson 19: "ccggk cc qhg cq", not one real word

**Content problems.**

- Seven pairs of lessons are exact duplicates.
- Several finger drills use words that need other fingers.
- Some lessons contain characters a US keyboard cannot type (× ² π √ € £ ¥ ° and Japanese).
- There is crude filler in a few places.
- Several texts labeled public domain are probably not:
  - Hemingway (1952);
  - Sagan;
  - Mary Oliver, unattributed;
  - speeches by Mandela and Havel;
  - Ted Perry's 1971 text, presented as Chief Seattle's;
  - possibly Churchill.

**Nothing adapts to the layout.** A Colemak typist's first lesson still asks for `f` and `j` wherever those letters sit. Yet the layout registry (`engine/layout-registry.js`, `layouts.js`) already records the row and finger of every key on 31 layouts, which is everything a layout-aware course needs.

**What works.**

- The on-screen keyboard follows the chosen layout and names the finger for each key.
- Drills adapt within their own keys.
- The stats page shows lesson trends.

**What is missing.**

- No placement test.
- No grades or stars.
- No rising targets.
- No instructions or hand diagrams in a lesson.
- No link from the lessons page to the posts on posture and technique.

**Constraints the overhaul must respect.** Lesson ids are permanent keys in saved bests, synced results, achievements, share links (`ls:<id>`), one preview image per lesson, and the megamenu. Renumbering would break people's progress. And because nothing on the site may be locked, any "unlock" can only be a recommendation.

## The standard

From general knowledge, not checked today:

- **One school curriculum** introduces one or two keys at a time in keyboard order, always cumulative, with stars and rising targets, animated hands, and one-handed courses.
- **Another school curriculum** builds each lesson as a sequence: new keys with a hand diagram, a drill, words, sentences, then a check. It has a placement test.
- **An adaptive lesson site** starts with a few frequent letters and makes pronounceable practice words from them, adding a letter only when every current key is fast enough, and always working the weakest key. It works on any layout and in many languages. Its code is AGPL, so its ideas may guide this plan but nothing may be copied.
- **A lesson site** shows color-coded finger zones and gates each exercise on accuracy.

GuerillaType's course should do all of this, and do two things none of them does:

- **It follows the learner's own layout and language**, from the first lesson.
- **It never asks a person to type the same text twice in a row**, so a lesson can never be memorized.

The measure of success: a beginner who follows the course reaches 30 wpm at 95 percent accuracy without looking at the keys, on any of the main layouts.

## The design

**A course map, separate from the lesson ids.** A new data file describes the course as units of lessons in teaching order. Each lesson in it names:

- its id (existing ids where a lesson survives, new ids above 500 for new ones);
- its type: new keys, practice, review or check;
- its target speed and accuracy;
- its text recipe.

"Next lesson", auto-advance, the megamenu and every lesson number shown to a person are read from this map. Lessons that leave the course keep their ids and their data, so old bests, links and achievements still resolve; they move to an archive that can still be reached from the stats page.

**One grading module.** One function, in one file, decides pass and grade for every lesson. A lesson earns one to three stars, from accuracy first and speed second. Targets rise through the course. The results card, the lessons page, achievements and analytics all ask this function; nothing else decides.

**Text that is always fresh and always real.** The generator works in this order:

1. Take the keys a lesson allows, for the person's layout, from the layout registry.
2. Draw real words that use only those keys, from the word list of the person's language.
3. When too few real words exist (as in the first lessons), fill with pronounceable practice words made by a generator written for this project. It builds syllables from the letter frequencies of the language and never produces runs like "rrlsr".
4. From the point where enough keys are known, build short sentences from a curated public-domain corpus filtered by the keys.
5. Seed every attempt differently, so that no two attempts are the same.

**Each lesson is a short sequence**, about two minutes in all:

1. An introduction: the new keys, the finger for each, and a hand diagram.
2. A drill on the new keys.
3. Words mixing new and known keys.
4. A sentence.
5. A check with the lesson's target.

The on-screen keyboard is shown at first and fades as accuracy on those keys grows; the learner can always bring it back.

**Advisory unlocks.** The course recommends the next lesson once the current one is passed, and suggests going back when a key's accuracy falls. Every lesson can always be opened.

## The course

The outline below is for QWERTY. For any other layout the same rules choose the keys: home row first, then the keys nearest home, index fingers before middle before ring before little finger, frequent letters before rare ones. The registry supplies the positions.

1. **Foundation**, about 40 lessons.
   - The home row in pairs: `f j`, `d k`, `s l`, `a ;`, then `g h`.
   - Then the top row near home: `e i`, `r u`, `t y`, `w o`, `q p`.
   - Then the bottom row: `v m`, `c ,`, `x .`, `z /`, `b n`.
   - Each pair is followed by a practice lesson and every fourth lesson is a review. Space is taught with the thumb from the start.
2. **Capitals and punctuation**, about 15 lessons. Shift with the opposite hand; the full stop, comma, apostrophe, question mark, quotation marks, hyphen, colon, semicolon and brackets, each in real sentences.
3. **Numbers and symbols**, about 15 lessons. The number row in pairs, then common symbols, then the numeric keypad as its own short course (the six numpad drills already exist).
4. **Fluency**, open-ended. Common words, then the learner's own weak letters and pairs of letters from their record, then sentences and paragraphs, with a pace marker for speed work.
5. **Specialised tracks**, outside the main path and optional:
   - code, by language;
   - prose and speeches, public domain only;
   - numbers and data entry;
   - endurance;
   - one-handed courses for the left and right hand;
   - courses in other languages.

   The best of today's 475 fixed passages move here, after the content audit.

**A placement test.** Two minutes, at the start of the course and offered on the lessons page. It recommends where to begin and marks earlier units as optional; it never locks anything.

**Spaced review.** Review lessons draw on the keys and pairs a person has found hardest recently, and come back at widening intervals.

## The work

### Phase 1. Fix the path now

These are small changes to the existing lessons, worth making before the new course exists.

1. **Add the course map with today's teaching order** (the order `lessonStages.js` already shows), and drive "Next lesson", auto-advance, the megamenu and the "Lesson n passed" strip from it.
2. **Put the pass rule in one module** and use it everywhere: one rule, 90 percent at 18 wpm for now, until phase 3 brings targets. Remove the 95 percent promise from stage 19 and the word "unlock" from the megamenu and the guide.
3. **Show the lesson's title and its keys** on the practice page, above the text.
4. **Link the posture and technique posts** from the top of the lessons page.
5. **Update the gates that pin the old behavior**: `check-auto-advance` section J (which asserts lesson 1 goes to lesson 2 by id) and the strip text.

**Done on 16 October** (branch `task/lessons-phase1`), with these notes:

- The course map is `src/assets/js/engine/course.js`: the stages, the order, and the pass rule. Each lesson carries its number in the course as `n` in `/data/lessons.json`, so the lessons page, the practice page, the menus, the strip, lesson trends and the share cards all print the same number.
- Section J of `check-auto-advance` needed no change: lessons 1 and 2 are next to each other in the course as well as by id. The new `check-course` gate covers the case that was broken, lesson 9 to lesson 81, and fails if any script compares a lesson result against a rule of its own.
- The analytics event for a passed lesson now uses the same rule as everything else (18 wpm, not 25), so its counts will rise from that day.
- Found on the way, for phase 2: the punctuation stage opens with the numbers row (lesson 10), and capital letters (lesson 15) sit in it too; lesson 9, "Top-row right", drills the whole right hand; and the first single-key drill is "f f f f f f ff fff". The menu's punctuation link skips to the first true punctuation lesson.

### Phase 2. The content audit

1. **Remove or replace the texts with copyright risk**, listed above, with public-domain texts whose sources are recorded.
2. **Resolve the seven duplicate pairs**: keep one of each in the course, archive the other.
3. **Fix the finger drills** so that every word uses only the named finger's keys.
4. **Remove the untypeable characters**, or move those lessons to a track that explains the special input they need.
5. **Remove the crude filler.**
6. **Record a source and license for every fixed text**, in the data, checked by a gate.

### Phase 3. The new engine

1. **Layout-aware key sets** from the registry.
2. **The practice-word generator**, written fresh, with tests that its output is pronounceable (no triple letters, a vowel in every syllable, no runs the language never produces) and varied.
3. **The grading module** with stars and the target table.
4. **The lesson sequence screens**: introduction, drill, words, sentence, check. They are built to the accessibility plan's phase 2, so that every step is read correctly by a screen reader.
5. **The fading on-screen keyboard.**

### Phase 4. The new course

1. **Write the foundation, punctuation and numbers units** in the course map, for QWERTY first, then check them on Dvorak, Colemak, Colemak-DH, Workman, AZERTY and QWERTZ.
2. **Write the course page**: units, lessons with their stars and best speeds, a "Continue" button, and a keyboard drawing that shows each key's mastery.
3. **Add the placement test.**
4. **Add spaced review.**
5. **Move the surviving fixed passages into the specialized tracks**, and archive the rest.

### Phase 5. Beyond English

Course units for the languages that already have word lists, once the English course is settled, with the generator's syllable rules set per language.

### The gate

Update `check-lesson-caps`, which pins exact generated strings for lessons 1 to 20, to the new generator. Add `check-course`, which fails the build when:

- any lesson in the map uses a key it has not yet taught, on any supported layout;
- any lesson contains a character its layout cannot type;
- two lessons share a text;
- a fixed text has no recorded source and license;
- targets fall as the course goes on;
- any course lesson cannot be reached from "Next lesson";
- the generator produces a run it should not (three identical letters, a word with no vowel).

## How we will know it is done

- A beginner can follow "Next lesson" from the first lesson to the end of the foundation without meeting a key they have not been taught, on any of the seven main layouts.
- No lesson ever shows the same text twice in a row.
- Every lesson grades the same way everywhere.
- The course page shows where a person is and what to do next.
- Every old lesson link and best still works.

## Decisions for you

1. **How lessons are graded.** Recommendation: one to three stars, with the first star for passing, the second for the target, and the third for beating it.
2. **The targets.** Recommendation:
   - foundation lessons: 95 percent accuracy, with speed rising from 10 to 25 wpm;
   - punctuation and numbers: 95 percent at 20 to 30 wpm;
   - fluency: 96 percent at 30 to 40 wpm.

   Accuracy matters more than speed at every stage.
3. **Which layouts first.** Recommendation: QWERTY, Dvorak, Colemak, Colemak-DH, Workman, AZERTY and QWERTZ for the launch of the course, the rest after.
4. **How lessons are numbered for people.** Recommendation: "Unit 3, lesson 4" in the course, with the old "Lesson 175" style kept only in the archive.
5. **What happens to the 475 fixed passages.** Recommendation: keep the best, about a hundred, in the specialized tracks after the audit, and archive the rest.
6. **Languages after English.** Recommendation: the languages with the most practice on the site so far, as shown by your analytics, two at a time.

## Quiet standard (added 14 November 2026)

Every page this plan adds meets the standard in [quiet.md](quiet.md), section 3: 44 px targets, no text under 12 px, labels only with the help in the guide behind an information button, at most two levels, one primary action, and the calm gate passed with no ceiling raised unless the owner says so. A lesson's introduction is one screen with one primary button; grading and stars on Learn follow N1 and N2 (quiet.md, section 2), with the explanation in the guide.
