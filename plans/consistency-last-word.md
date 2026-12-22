# Counting the last word in consistency

**Decided.** The owner said yes on December 22, 2026: new words, quote, and book runs count the last word in consistency, and old runs keep their figures. It is one release, built on December 22, 2026, after the slips work. A two-word run showing a figure where it showed a dash is fine.

## Now

A word's speed is taken when its space is typed, so a words, quote, or book run leaves out its last word. A timed run ends inside a word, which stays out, so timed runs do not change.

## What changes for new runs

These figures come from a simulation of 20,000 runs at each length, with words varying by 20 percent, and not from real runs. The average does not move, but one run's figure does.

| Length | Typical change |
| --- | --- |
| 10 words | 0.9 points; one run in twenty moves 3.4 or more |
| 25 words | 0.3 points |
| 100 words | 0.1 points |

## Old figures

They stay. A stored run keeps only its figure, and most have no record of keys to work it out from again. Coaching, achievements (80, 85, 90, and 95 percent), zen bests, and the averages in Stats read old and new together; the shift is too small to need a mark. Nothing earned is taken back.

## The account service

It works consistency out itself (`engine/verify.js`, `engineWordWpm`) and never compares a claimed one, so no run is refused while an old page meets a new service. A new page says in its claim that it counts the last word (`lastWord`); a page opened before does not, and the service keeps the figure that page showed, so the card and the board agree for a run of either age. Every board is ordered by speed and then date, so no place moves. Rows already on a board keep their figure; worked out again from their records they would differ slightly, which is not a fault.

## Steps, in one release

1. `typing-engine.js` scores the last word when the text is finished.
2. `verify.js` does the same, and so do the slips work's own word speeds (`wordSpeeds`).
3. The word chart gains the last word, and a replay ends on "0 words left", where it said "1 word left".
4. One line in the guide's Consistency article.
5. What's new says in plain words that short tests may read a point or two differently.

Gates: verify, the results-card gates, share-replay, and the service's own tests.
