# Endurance mode: a plan

Written 9 November 2026, at the owner's request. Nothing here is built yet. Decided work moves into [TODO.md](../TODO.md) a phase at a time.

## What exists today

There is no endurance mode. The pieces are scattered:

- A custom test can run up to 3,600 seconds or 1,000 words (`CUSTOM_LIMITS` in `pages/practice-boot.js`).
- The Endurance challenge ladder: 5, 10, 20, 30 and 60 minutes, with tiers from 30 to 90 wpm ([challenges and drills](challenges-drills.md)).
- An endurance family of achievements ([achievements](achievements.md)).
- Books, which are long runs in practice but measure nothing about stamina.

Nothing measures how a person holds up over a long run, keeps a long run safe from a closed tab, or trains stamina on purpose.

## The rules this plan keeps

Free and open to everyone; no account needed; nothing public by default; the plain voice of `plans/copy.md`; no guilt in any wording about streaks, breaks or slowing down; reduced motion respected.

## 1. The mode

- **Lengths:** 5, 10, 20, 30, 45 and 60 minutes, 2 hours, and "until I stop". Or a word goal: 1,000, 2,000, 5,000, 10,000. Or a chapter, or a whole book.
- **What to type:** words drawn endlessly from the chosen list and language, a book from where the person left off, quotes in a row, or a mix. Long texts are drawn as they are needed, so a two-hour run stays light.
- **A quiet view:** only the text, a thin progress line and a dim clock, with everything else out of sight until the person pauses. Works with Zen, tape mode and any font.
- **Pacing:** an optional pace cursor at a chosen steady speed, so the person can hold a pace they can keep for the whole run.

## 2. Splits, like a runner's

Every minute (or every 5 minutes, the person's choice) the run records a split: speed, accuracy and errors for that stretch. A small, quiet note shows the last split and whether it was faster or slower than the one before. A finish with the second half faster than the first is a "negative split".

## 3. What the results show

- **Speed and accuracy over time**, split by split, with the slowest stretch marked.
- **Fatigue:** how much speed fell from the first quarter to the last, as a percentage. A rise counts as a second wind.
- **Keys that tire first:** each key's speed and accuracy early in the run against late, so the person sees which fingers fade. No typing site we compared shows this.
- **The steadiest stretch:** the longest run of minutes within 5% of the average speed.
- A heatmap of the keyboard for the first and last ten minutes, side by side.

## 4. A speed-duration curve

Across all runs, keep the best average speed the person has held for 1, 5, 10, 20, 30 and 60 minutes, drawn as one curve, the way cyclists track their best power for each length of effort. It shows at a glance where their stamina gives out, and each point is a personal best of its own. Computed from runs already stored, so it fills in from the first day.

## 5. Breaks and comfort

- **Break reminders,** off by default: every 25 minutes (a 5-minute break), or a short pause every 10 minutes with the 20-20-20 rule for the eyes (look 20 feet away for 20 seconds).
- During a break, a short stretch for wrists, hands, shoulders and neck, in plain words with simple drawings.
- **Pauses don't end the run.** Paused time is left out of every number. A record still needs a run without long pauses (decision 2).
- A gentle note at 60 minutes and every 30 minutes after, suggesting a rest. Never a warning tone and never a lock.

## 6. Long runs that survive

- The run's state is saved to the browser every few seconds, so a refresh, a closed tab or a crash resumes it where it stopped.
- The screen is kept awake during a run (Screen Wake Lock), where the browser allows it.
- When the tab is hidden, the run pauses itself.
- Long texts are drawn only around the cursor, so speed holds steady at the end of a two-hour run. A gate measures it.

## 7. Training

- **A stamina plan:** from 5 minutes to 60 over several weeks, a few runs a week, tied to the daily goal.
- **Intervals:** blocks that alternate fast and steady (for example 2 minutes fast, 3 minutes easy, repeated).
- **Tempo runs:** 20 or 30 minutes held at a target speed, with the pace cursor.
- The Endurance challenge ladder and its tiers stay, and gain a negative split ladder and a "no fade" ladder (fatigue under 5%).

## 8. Records, achievements and boards

- Personal bests for each length and word goal, and for the curve in section 4.
- New achievements: a first hour, 10,000 words in one run, a negative split, a run with no fade, a book typed in one sitting.
- Leaderboards: endurance boards for 10 and 30 minutes, opt-in like every board ([leaderboards](leaderboards.md)). Longer runs are kept off the boards, because replaying an hour of keystrokes on the server costs too much (decision 3).
- Social, with [the social plan](social.md): a group goal of words typed this week, and a book relay where friends each type a chapter.

## Phases

1. The mode itself: lengths, sources, the quiet view, splits, saving and resuming, wake lock, drawing long texts around the cursor (sections 1, 2 and 6).
2. The results: speed and accuracy over time, fatigue, keys that tire first, the steadiest stretch (section 3).
3. The speed-duration curve and endurance records (sections 4 and 8).
4. Breaks and comfort (section 5). Built in release 40 (plans/boards.md, P4 to P7): break reminders, off for everyone until turned on, every 10 or 25 minutes of typing, as a row of the results card, and the stretch screen between runs (engine/breaks.js, pages/break-screen.js).
5. Training: the stamina plan, intervals, tempo runs, new ladders (section 7). Release 40 (P1 to P3, P8, P9): built. The rules are engine/endurance-training.js and engine/next-letter.js; /endurance/ has a Training group above the lengths (the stamina plan's seven steps and where you stand, an interval run and a tempo run, 20 minutes each), with the hours one press down under Longer runs; an interval or tempo run moves the pace cursor at each block's speed and names the block under the text; "Next letter in about 3 lessons." is on Learn and in the lesson summary; Stats has a Training report with each day's confidence. The new ladders are not built.
6. Boards, achievements and the social pieces (section 8).

## Gates

- A new `check-endurance`: a simulated hour-long run holds its typing speed at the end within 5% of the start; a reload in the middle resumes at the same character with the same splits; paused time is left out; hiding the tab pauses the run.
- The fatigue and keys-that-tire numbers are checked against hand-worked runs.
- `check-voice` covers every split note and break message; `check-screen-reader` covers the splits (spoken when the person asks).

## Decisions open

Decided 13 November 2026 (release 25): 1, up to 24 hours and "until I stop"; 2, any pause, since paused time never counts and people typing for hours need breaks for food, sleep and a wash. Decided 14 November 2026 (release 40, P4): 4, break reminders always start off. 3 is still open.

1. The longest length offered: 2 hours, or no limit with "until I stop".
2. How long a pause a run may hold and still count for records (for example, no single pause over 2 minutes).
3. Which lengths get leaderboards: 10 and 30 minutes, or 60 minutes as well.
4. Whether break reminders start on for runs of 30 minutes or more, or always start off.

## Quiet standard (added 14 November 2026)

Every page this plan adds meets the standard in [quiet.md](quiet.md), section 3: 44 px targets, no text under 12 px, labels only with the help in the guide behind an information button, at most two levels, one primary action, and the calm gate passed with no ceiling raised unless the owner says so. Releases 33 and 40 start with a design board. The results view opens no sheet inside the results card's More, where Details already sits; nothing is added to the test screen during a run; two heatmaps side by side must not scroll sideways at 390 px. Break reminders are one settings group with labels only; the 20-20-20 rule and the like belong in the guide; stretch screens come between runs, not over the test.
