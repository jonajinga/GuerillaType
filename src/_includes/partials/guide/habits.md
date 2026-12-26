<h2 id="habits-in-stats">Habits</h2>

The Habits report shows when you type and how fast you are then: by the hour, by the day of the week, and through a sitting. It reads your device's clock, so the hours are your own.

### Where to find Habits

Open [Stats](/stats/#habits) and choose **Habits**, under Speed and progress. The time range opens on **30 days**; **7 days**, **12 months**, and **All time** change it. One run is enough to draw the bars. The report counts the last {{ site.sessionsCap | num }} runs, and a note under the range says so when your range reaches back past them.

### How the hours and days are worked out

Each run counts in the hour and the day of the week it ended in, and each bar is the average speed of the runs in it, in your speed unit. A week starts on Monday. A flagged run, one faster than {{ site.flagWpm }} wpm, is left out, as it is everywhere on the stats page.

### When a fastest hour or day is named

Over each chart is a line such as "Fastest at 9 am: 62 wpm." It appears only when the lead is real.

- An hour needs 10 runs, and a second hour with 10 runs to compare with. It must also be at least 1 wpm faster than that hour.
- A day needs 3 runs, and a second day with 3 runs to compare with.

Until then the line is left out. The heading's tooltip says what is missing.

### What a sitting is

**Through a sitting** takes runs less than 10 minutes apart as one sitting. The chart draws your average speed at the first run of a sitting, the second, and so on up to the eighth. A point needs 3 sittings that reached that run, and the chart appears from two points. The heading's tooltip gives the finding in a sentence, such as "Your speed rises over your first three runs, then holds."

### Using your fastest hour

If your fastest hour is one you can choose, put the runs you care about there. If your speed falls after the first run of a sitting, shorter sittings suit you. If it rises over the first runs, warm up before a run that counts.
