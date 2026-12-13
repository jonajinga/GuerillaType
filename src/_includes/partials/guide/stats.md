## Stats

The [stats page](/stats/) adds up your runs into a summary of four numbers and one chart, with a list of reports under it. This article maps the page; each report has an article of its own.

### What the summary shows

The summary covers the time you choose with **7 days**, **30 days**, **12 months** or **All time**. [Time ranges](/guide/time-ranges/) tells how that choice works.

| Number | What it is |
| --- | --- |
| **Average speed** | The average speed of your runs in that time, with how it changed against the same length of time before. |
| **Accuracy** | Their average accuracy, with the change in points. |
| **Time typed** | How long you typed, and how many runs that was. |
| **Streak** | Your days in a row, with your longest. [Streaks](/guide/streaks/) says what makes a day count. |

A speed is in your unit, wpm unless you chose another. A run flagged as faster than a person can type counts toward no average or total on this page.

Under the numbers is a chart of your speed by day, week or month, drawn from zero unless you turn off [Speed charts start at zero](/settings/after-a-run/#pref-graphsFromZero).

### What Work on next names

**Work on next** names up to three keys you most need to practice. The row and its button are left out when no key stands out from your usual. They come from your recent typing, about the last 200 presses of each key: keys with the most errors first, then keys slow against the other keys under the same finger. It names only keys that the word list behind **Practice these keys** can give. That button starts [adaptive practice](/guide/adaptive-practice/). The **Work on next** row itself opens the [Coach](/coach/), which names more of what stands out in your typing.

[Slowest keys](/guide/slowest-keys/) ranks by speed over everything you have typed, so its first keys can differ.

### Where the reports are

Under the summary, the reports stand in three groups, and each row shows one figure from its report, such as **Slowest: e, t**. On a phone the rows sit two to a row; a report opens over the summary, and **Stats**, at its top, goes back. On a screen 1,024 px wide or more the list stays at the left, with **Summary** at its top, and marks the report you are reading.

| Group | Report | Where it is explained |
| --- | --- | --- |
| Speed and progress | **Progress** | [Speed trend](/guide/speed-trend/), [Progress over time](/guide/progress-over-time/), [Accuracy](/guide/accuracy/), [Daily activity](/guide/daily-activity/), [Lesson trends](/guide/lesson-trends/), and below for the rest |
| Speed and progress | **Endurance** | [Endurance report](/guide/endurance-report/) |
| Speed and progress | **Training** | [Training report](/guide/training-report/) |
| Speed and progress | **Habits** | [Habits](/guide/habits/) |
| Speed and progress | **By kind of typing** | [By kind of typing](/guide/by-kind-of-typing/) |
{%- if site.accounts.enabled %}
| Speed and progress | **People like you** | [People like you](/guide/people-like-you/) |
{%- endif %}
| Keys and errors | **Keys and fingers** | [Keyboard heatmap](/guide/keyboard-heatmap/) |
| Keys and errors | **Keys and fingers** | [Slowest keys](/guide/slowest-keys/) |
| Keys and errors | **Keys and fingers** | [Fingers](/guide/fingers/) |
| Keys and errors | **Errors** | [Errors](/guide/errors/) |
| Keys and errors | **Errors** | [Keys you mix up](/guide/keys-you-mix-up/) |
| Keys and errors | **Letters and words** | [Slowest letter pairs](/guide/slowest-letter-pairs/) |
| Keys and errors | **Letters and words** | [Missed words](/guide/missed-words/) |
| Records | **Runs and bests** | [Personal bests in Stats](/guide/personal-bests-in-stats/) |
| Records | **Runs and bests** | [History](/guide/run-history/) |
| Records | **Runs and bests** | [Totals](/guide/stats-totals/) |
| Records | **Library** | [Library report](/guide/library-report/) |
| Records | **By work** | [By work](/guide/by-work/) |
| Records | **Games** | [Games report](/guide/games-report/) |
| Records | **Achievements** | [Achievements](/guide/achievements/) |

### Reports that wait for something to show

**Endurance**, **Training**, **By work** and **Games** stay out of the list until there is something to show in them. Training shows once you have done a Training lesson, and Games once you have played a round. {% if site.accounts.enabled %}**People like you** is in the list only in this build, since the groups come from the account service. {% endif %}The other reports are always in the list, and say what they need when they are empty.

### The rest of Progress

Progress also holds [Level and XP](/guide/xp-and-levels/), [Missions](/guide/missions/), [Service](/guide/service/), and these two.

<h3 id="this-year-in-stats">This year</h3>

The month's goal and the year's three ladders, the same for everyone, from the [challenges page](/challenges/): words, hours and days of practice, each with its next tier. [The month and the year](/guide/the-month-and-the-year/) tells how they count.

<h3 id="daily-goal-in-stats">Daily goal</h3>

Today's count against your daily goal, with a bar, when you have set one under [Daily goal](/settings/after-a-run/#pref-dailyGoal) in Settings. Without one, a row opens that setting. [Your daily goal](/guide/daily-goal/) tells how to set it.

### How to open Stats

Choose **Stats** under Your progress in the menu, choose **View stats**, under More in a results card's details, or press `Alt + S`. Stats opens over the page you are on, and a test you were typing is paused, not ended. **Close**, `Escape` or Back returns you to it.

### Before your first run

Before your first run the page shows one line, "Type your first test and your stats will appear here.", and one button, **Start a 30-second test**. The summary and the list of reports wait for a run.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "stats-first", "phone", "What the stats page shows before a first run, on a phone: the line Type your first test and your stats will appear here, above the button Start a 30-second test.", "The stats page before a first run, on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "stats-first", "computer", "What the stats page shows before a first run, on a computer: the line Type your first test and your stats will appear here, above the button Start a 30-second test.", "The stats page before a first run, on a computer." %}
{% endguideTab %}
{% endguideTabs %}
