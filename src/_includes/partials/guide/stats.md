## Stats

The [stats page](/stats/) shows everything you have typed, in eleven parts: This month, Level and XP, Accuracy, Totals, This year, Progress, Keys and fingers, Letters and words, Runs and bests, Games and Achievements. On a wide screen the parts are listed on the left, and the one you are reading is marked. On a phone or tablet, **Sections**, in the bar under the header, names the part you are in and opens the list.

Choose Stats from the You menu, the phone's menu, a results card, or with `Alt + S`. It opens over the page you are on. A test you were typing is paused, not ended, and goes on with your next key. Close, Escape or Back returns you to it. The address /stats/ opens the page on its own, and so does a middle click or a Ctrl click.

### Lifetime tiles

Four numbers: runs completed, best speed, average accuracy and your streak. Best speed counts only tests that could set a personal best.

### This month

Your average speed and accuracy over the runs of this month, the time and words you typed, and the days you practiced, each beside last month's. Months follow your own calendar, and a word is five characters, as in wpm. A flagged run enters none of these.

**Summary in words**, under Settings → After a run, adds a few sentences above them, once this month has five runs: how its speed and accuracy compare with last month's, and the key you miss most often. It is off at first.

### Accuracy

A best accuracy says little once one run is perfect. Stats shows how you type from run to run instead.

- **Average accuracy** is the mean of your last 30 counted runs, with its change from the 30 before.
- **Clean runs** is the share of those runs with no error left in the text.
- **Errors per 1,000 keys** counts every mistake, corrected or not, over those runs and over every run kept.
- **Accuracy at speed** compares your runs at or above your median speed with the slower ones. It shows whether going faster costs you accuracy.

A flagged run enters none of these.

### Totals

Characters typed, time typed, runs started, runs finished and restarts, for the profile you are on. A run starts with its first key and finishes when it ends without being stopped early. A restart is a run you began again before its end. A profile counts these from the day it first saw this version.

### This year

The month's goal and the year's three ladders from the [challenges page](/challenges/): words, hours and days of practice, each with its next tier.

### Daily goal

Today's count against your daily goal, with a thin bar, when you have set one under Settings → After a run → Daily goal.

### Daily activity grid

A heatmap of the days you typed. The darker the square, the more you typed. Buttons show a year, 12 weeks or 2 weeks. Choose a day to see its runs and an hourly strip of when you typed.

From the keyboard, Tab reaches the grid once. The arrow keys move a day (up and down) or a week (left and right). Home and End go to the first and last day. Enter opens the day.

### Speed trend

Your last {{ site.trendRuns }} runs as a line. It helps you see a plateau. A flagged run (over 250 wpm) is left out. The note by the heading says how many were, and how many runs the chart holds until it has {{ site.trendRuns }}.

### Progress over time

The average speed of your runs in each day, week or month, as a line, from the runs the profile keeps. A ring marks a period in which a test set a new personal best. **Show as a table** gives each period's runs, speed and accuracy.

### Lesson trends

Speed and accuracy for each lesson you have practiced, one panel each, for your 24 most recent. Every panel uses the same speed scale, so the panels compare.

### Keyboard heatmap

Each key's error rate or speed, as you choose, drawn on your layout. A pale key is clean. A darker key is slower or less accurate, scaled against your worst key. A key with fewer than two samples is left unfilled. Point at a key to read its sample count.

### Slowest keys

Up to 30 keys as bars, slowest first, by average press time. These are the keys to work on next.

### Keys at a glance and per-finger errors

Point at, tap or focus a letter for its average speed, samples and error rate. The per-finger chart gives each finger's error rate and average key time, so you can see which one needs work.

### Character report

Every character you have typed, with its samples, errors, error rate and average time. Sort by any column.

### Bigram chord

Each ribbon is a pair of letters you have typed. It leaves the key you pressed first and lands on the key you pressed next. Its width is the number of samples the adaptive model holds for the pair. Its color is how often you got the pair wrong. Choose a ribbon to see the trigrams it leads into.

The counts are recent, not lifetime: the model keeps about the last 100 samples of each pair. The space bar is left out, because every word boundary passes through it.

### Missed words

The words you mistype most, weighted by how often and how recently you missed them. **Practice these** starts a 25-word test from them, and **Clear** empties the list. The "My missed words" word list draws from it.

### Personal bests

One for each setup of a timed, word or quote test: its length, word list, punctuation and numbers, rules and keyboard layout. They are grouped as timed tests, word tests and quotes, and ordered by length. Each quote you have typed keeps a best of its own. A run sets a best only if it counts: not practice, an early end, a pause, a repeat, a run from a link, a run under the minimum length, or a flagged run.

### Run detail

The results card draws your speed second by second. The solid line is net speed so far. The dashed line is the raw pace of each second. A cross marks a second with a wrong key. Hover, touch or focus the chart and use the arrow keys to read a second.

Under Details you will find a chart of each word's speed, and then each word tinted by its speed. A wavy underline means a wrong key landed in the word, and the line beneath says what you typed. The character line counts correct, incorrect, extra and missed characters as the text stood when the run ended. A letter you backspaced and fixed counts once, as correct.

### Timeline of records

Each new personal best among the runs the profile keeps, in the order you set it, and each achievement on the day you earned it, newest first.

### History

Every run kept on this device, up to 1,000. Sort any column. Filter by mode, word list, length, dates or personal bests, and save up to eight filters. A histogram shows your speeds. Export the rows that match as CSV.

The Setup column gives a run's extras and rules, such as **punctuation · assisted**, or **standard** when there is nothing to add. A run from before these were kept says **not kept**. Failed runs are never saved, so they are not here.

### Recent runs

Your last 60 runs, each with its mode, length, speed, accuracy and Share. For a timed test the length is the time you chose; for any other, the time it took. Sort by date, speed, accuracy or duration.

### Games and achievements

For each game and mode: your best score, the rounds you kept, your wins and when you last played. Games keep their own bests and add nothing to your level or XP. Achievements shows a tile for each one.
