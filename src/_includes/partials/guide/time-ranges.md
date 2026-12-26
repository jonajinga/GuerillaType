## Time ranges

The summary at the top of [Stats](/stats/) covers one of four times: **7 days**, **30 days**, **12 months**, or **All time**. Some reports have the same four choices of their own, apart from the summary's.

### What each range covers

**7 days** is today and the six days before it. **30 days** and **12 months** go back the same way, by 30 days and by 365 days. They are counted on the calendar, by your device's clock, so a change of the clocks moves no day in or out. **All time** is every run. The summary opens on **30 days**.

The choice changes the summary only. Your streak is the same whichever you choose.

### When the line under your speed shows a change

The line under **Average speed** compares it with the same length of time before: "Up 2.40 wpm against the 30 days before", or "The same as the 30 days before" when the two are less than 0.5 wpm apart. The change in accuracy is in points, and shows when it is 0.05 points or more.

{% guideFlow "Does the summary show a change?" %}
choose: You choose 7 days, | 30 days or 12 months [strong]
runs: 5 runs in this time | and 5 before it?
kept: Are all of the runs | before it kept?
shown: A change is shown [strong]
none: No change is shown
choose -> runs
runs -> kept
runs -> none
kept -> shown
kept -> none
- You choose 7 days, 30 days, or 12 months. All time has nothing before it to compare with, so it shows no change.
- Each of the two times needs 5 runs.
- The earlier time must be wholly kept, since part of it would compare with its newest runs only.
- When both hold, the change is shown. Otherwise the line says nothing.
{% endguideFlow %}

### What the chart draws

The chart under the numbers is named for its points: **Speed by day** for 7 days or 30 days, **Speed by week** for 12 months. For all time it draws a point for each day when your runs span 45 days or fewer, for each week up to 400 days, and for each month beyond that. Every period has its place, so a gap in the line is time when you typed nothing.

### Why a range can say "From your last runs"

Stats keeps your last {{ site.sessionsCap | num }} runs in full. Each day also keeps the sum of its runs' speed and accuracy, so the summary and [Progress over time](/guide/progress-over-time/) average your runs past those {{ site.sessionsCap | num }}. Days typed before these sums were kept, and before the runs kept, count toward your time and runs but not your speed.

A range that reaches back to those days says "From your last {{ site.sessionsCap | num }} runs." A report that reads each run says the same when its time reaches back past the runs kept.

### Reports with a range of their own

These reports have the four choices above their figures, and each keeps its own:

| Report | Opens on |
| --- | --- |
| [Errors](/guide/errors/) | 30 days |
| [Habits](/guide/habits/) | 30 days |
| [By kind of typing](/guide/by-kind-of-typing/) | 30 days |
| [Training report](/guide/training-report/) | 30 days |
| [Library report](/guide/library-report/) | All time |
| [Endurance report](/guide/endurance-report/) | All time |

The key reports, [Keyboard heatmap](/guide/keyboard-heatmap/), [Slowest keys](/guide/slowest-keys/), [Fingers](/guide/fingers/), [Slowest letter pairs](/guide/slowest-letter-pairs/) and [Missed words](/guide/missed-words/), count what you have typed and have no range. The charts in Progress have their own periods: [Speed trend](/guide/speed-trend/) and [Progress over time](/guide/progress-over-time/).
