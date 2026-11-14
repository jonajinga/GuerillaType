# Adaptive training: a course that builds itself

Written 12 November 2026, at the owner's request: a training model like the adaptive lesson site's, offered beside the scripted course, not in place of it. Nothing beyond the letters mode is built yet. Decided work moves into [TODO.md](../TODO.md) a phase at a time.

The adaptive lesson site is AGPL. Its ideas are learned from its public pages and help; no line of its code is read or copied, and every line here is written fresh.

## Where it stands

- **The scripted course:** 500 lessons in 28 stages, mostly fixed passages, English and QWERTY ([the lessons plan](lessons.md)).
- **The letters mode** on `task/letter-unlock` (paused, its own gate passing 52 of 52): it starts with six letters, unlocks the next when every unlocked letter reaches a target (35 wpm and 95% by default), puts the slowest letter in every word, and keeps progress per language and layout, synced with an account. This plan grows it into a full course.

## The rules this plan keeps

Free, no account needed (progress syncs with one), nothing public by default, the plain voice, no guilt about streaks or slow days, reduced motion respected, the word filter on every generated word.

## 1. Two ways to learn, side by side

The Learn page offers both: **Course** (the scripted lessons) and **Training** (this plan). A person can switch at any time without losing either. Both count toward XP, levels, achievements and the daily goal in the same way.

## 2. Letters in a sensible order

- Each language and layout gets its own order: the most common letters first, starting on the home row and the strongest fingers, so early words are easy to reach. Built from the language's word list and the layout's finger data, written fresh.
- Works for every language with a word list and every layout in the registry, including the new ones on `task/languages-layouts`.

## 3. Confidence for every key

- Each key's speed (time from the key before) and accuracy, smoothed over its recent presses, give a confidence from 0 to 100%.
- A key reaches full confidence when it meets the target speed and accuracy. The target is the person's choice (default 35 wpm and 95%).
- Shown on a keyboard drawn in the person's layout: locked, unlocked, the focus key, and each key's confidence as a number and a fill pattern, never color alone.

## 4. Unlocking and focus

- The next letter unlocks when every unlocked letter reaches full confidence.
- The focus letter is the least confident unlocked letter. It appears in every word until it improves, then focus moves on.
- The person can unlock the next letter by hand, or turn on a faster pace that unlocks at 80% confidence.

## 5. Words to type

- While few letters are unlocked: pronounceable made-up words, built from how letters follow one another in the language's own words.
- As soon as enough real words can be made from the unlocked letters, real words mix in. A setting chooses how many (default: as many real words as the letters allow).
- Every word goes through the word filter.
- Later, an option to practice the person's weakest letter pairs as well as single letters.

## 6. Lessons that are short and clear

- One lesson is one short run (default about 45 seconds, or 40 words; the person can change it).
- After each lesson, a compact summary: speed and accuracy, which keys gained confidence, how close the next unlock is ("2 letters still under target"), and a Next button that starts the next lesson at once.
- The keyboard map stays in view between lessons.

## 7. Beyond letters

Once every letter is unlocked, training goes on the same way through stages the person can switch on or off: capitals, then punctuation, then numbers, then symbols. Each stage unlocks its keys one at a time, with the same confidence rule.

## 8. Progress over time

- A chart for each key: confidence over the days.
- An estimate of the next unlock, from the person's recent pace ("about 3 more lessons").
- Progress kept for each language and layout separately, with Reset and Unlock all.
- Training runs show in Stats under their own mode name.

## 9. Help while learning

- The animated hand guide (`task/speech-hands`) shows the finger for the next key.
- Spoken letters, with the finger ("f, left index"), for those who turn speech on.
- A screen reader hears the next word and, if asked, each letter.

## Phases

1. **Release the letters mode** (`task/letter-unlock`): finish its gates and push it live as it is.
2. **Training on the Learn page:** the Course and Training choice, the keyboard map with confidence, the summary after each lesson, lesson length (sections 1, 3 and 6).
3. **Order and words:** letter order for every language and layout; made-up words, then real words mixed in (sections 2 and 5).
4. **Beyond letters:** capitals, punctuation, numbers and symbols (section 7).
5. **Progress over time:** charts, unlock estimates, Stats (section 8).
6. **Help while learning:** hand guide, spoken letters, screen reader (section 9), once those branches are live.
7. **Letter pairs:** practice the weakest pairs (section 5, last item).

## Gates

- `check-letters` grows with each phase: unlock order per language and layout; the unlock rule; the focus letter in every word; real words only from unlocked letters; the word filter on every word; progress kept per language and layout; capitals, punctuation and numbers unlock in their order.
- A confidence check against hand-worked key timings.
- `check-screen-reader`, `check-voice`, `check-alignment` on the Learn page and the keyboard map.

## Decisions open

Decided 13 November 2026 (release 24): 1, 35 wpm and 95%; 2, about 45 seconds; 3, the Course first. Question 4 is still open.

1. The default target: 35 wpm and 95%, or something gentler for beginners (for example 25 wpm).
2. The default lesson length: about 45 seconds, or 40 words.
3. Which the Learn page suggests first to a new visitor: Course or Training.
4. Whether capitals, punctuation and numbers start on or off once all letters are unlocked.

## Quiet standard (added 14 November 2026)

Every page this plan adds meets the standard in [quiet.md](quiet.md), section 3: 44 px targets, no text under 12 px, labels only with the help in the guide behind an information button, at most two levels, one primary action, and the calm gate passed with no ceiling raised unless the owner says so. Release 32 follows the standard directly: the stages (capitals, punctuation, numbers, symbols) are one grouped list with labels only, and Training's settings have one home. Release 40's progress charts follow release 30's rules for Stats.
