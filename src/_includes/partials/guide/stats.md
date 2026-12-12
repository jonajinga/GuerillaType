## Stats

The [stats page](/stats/) opens on a summary: four large numbers, your average speed, your accuracy, the time you typed and your streak, then one chart of your speed and the keys to work on next. Under it are the reports in three groups: Progress, Endurance, Training (from your first Training lesson), Habits{% if site.accounts.enabled %}, By kind of typing and People like you{% else %} and By kind of typing{% endif %}; Keys and fingers, Errors, and Letters and words; Runs and bests, Library, By work, Games and Achievements.

Each report's name shows one figure from it. On a phone the names stand under the summary, two to a row; a report opens over the summary, and **Stats**, at its top, goes back. On a wide screen the reports are listed on the left, and the one you are reading is marked.

**7 days**, **30 days**, **12 months** and **All time**, above the numbers, choose the time they cover: 7 days is today and the six days before it, 30 days and 12 months the same back by 30 and 365 days, counted on the calendar so a change of the clocks moves no day in or out. The line under your speed compares it with the same length of time before, once each has 5 runs; the change in accuracy is in points. The chart draws your speed by day for 7 or 30 days, by week for 12 months, and for all time by whichever fits your runs, each day, week or month in its place, with a gap where you typed nothing. Your streak is the same whichever you choose. The choice changes the summary only; a report with a choice of its own has the same four, and keeps its own.

Stats keeps your last {{ site.sessionsCap | num }} runs in full. Each day also keeps the sum of its runs' speed and accuracy, so the summary and Progress average your runs past those {{ site.sessionsCap | num }}. Days typed before these sums were kept, and before the runs kept, count toward your time and runs but not your speed. A time that reaches back to them says "From your last {{ site.sessionsCap | num }} runs.", and a report that reads each run says the same when its time reaches back past the runs kept. A comparison whose earlier time is not all kept is left out.

**Print stats**, under the reports, prints the summary and every report, or saves them as a PDF, with a cover page.

Before your first run the page shows one line and one button, which starts a 30-second test.

Choose Stats from the You menu, a results card, or with `Alt + S`. It opens over the page you are on, and a test you were typing is paused until your next key. Close, Escape or Back returns you to it.

<h3 id="errors-in-stats">Errors</h3>

<details class="article-more"><summary>How the kinds are counted</summary>

Each wrong key is named as one of six kinds: **next key** (a key beside the right one on your layout), **missed key** (a letter left out), **extra key** (a letter added), **swapped letters** (two letters in the wrong order), **doubled letter** (one letter typed twice) and **wrong case** (a capital missed or added). A key that is none of these is **other**.

Each row gives its kind's share of your wrong keys, and a kind opens the mistakes it is made of, most often first. A letter left out with Stop on error off puts the keys after it one place off; those count once.

A run keeps its wrong keys from this report's first day on, so runs typed before it are not counted. **Early and late in a run** compares your errors per 1,000 keys in the first and the second half of each run's time. **Speed, second half** compares the keys you typed in each half, which take equal time, so it is the change in your raw speed as a run goes on: "5% slower" means you tire, "3% faster" that you warm up. It needs 5 runs and 200 keys in each half.

</details>

**Keys you mix up**, under the kinds, names the pairs of letters you most often type in each other's place, from what you typed instead of each key; a pair shows once you have mixed it up 5 times, either way round, and a slip of case alone does not count. Old slips count for less: a pair's count halves for every 30 days since you last mixed the two up, so the pairs you mix up now come first, and a pair you have mended drops away on its own. Press a pair for a short drill: the two letters in turn, then words that hold both, and for keys under the same finger of each hand, words that move from hand to hand. A key on the keyboard offers the same drill, as **Practice r against t**, and after a run with such a slip, so does **Practice the keys you mixed up** in the results card's Details. A slip between two keys tends to repeat, and typing the two side by side teaches each finger its own key. The drill is practice, so it sets no personal best, and in Training it uses only the letters you have opened.

<h3 id="habits-in-stats">Habits</h3>

<details class="article-more"><summary>How habits are worked out</summary>

Your average speed by the hour and by the day of the week, from your device's clock. The fastest hour is named once it has 10 runs and is at least 1 wpm faster than the next hour with as many; until then the report says there is no clear fastest hour yet.

The fastest day is named once it has 3 runs and another day to compare with. **Through a sitting** takes runs less than 10 minutes apart as one sitting, and draws your average speed at each run of a sitting, the first eight, once 3 sittings reach it.

</details>

<h3 id="by-kind-in-stats">By kind of typing</h3>

<details class="article-more"><summary>What each view groups</summary>

Your runs, their count, average speed and accuracy, grouped by **Mode** (dictation and endurance by their own name), by **Text** (word lists, code, quotes, books and stories, lessons, training and the rest), by **Language** and by **Layout**. Language and Layout show once you have typed in more than one; a run's language is its word list's.

</details>

{% if site.accounts.enabled -%}
<h3 id="people-like-you-in-stats">People like you</h3>

<details class="article-more"><summary>How the groups are made</summary>

People like you shows how typists who started at a speed went on over their first five weeks. A group is everyone whose first week averaged within the same 10 wpm, such as 30 to under 40 wpm, and its line is the middle speed of the group in each week, counted from each person's first run. It comes from the synced profiles of people with an account, and I work it out once a day.

Every group shows, however small, so a line may come from one typist; it never names anyone. A week's middle speed is of the typists who reached that week, so a later week may come from fewer, and the line says "up to" the group's number when it does. A starting speed nobody has begun at has no chart. **Started at** chooses the group, and opens on your own. Your own line is dashed, drawn in your browser from your own runs, and **Show my line** hides it; nobody else sees it. Anyone can open the page and choose a group.

</details>

<h3 id="progress-link">Share my progress</h3>

<details class="article-more"><summary>A link for a teacher, a parent or a friend</summary>

**Share my progress**, beside Print stats and under You, makes a link to a page of a few of your stats that someone else can read and nobody can change: your five weakest keys, your speed and accuracy over your last 30 runs, and the days you practiced. It shows nothing you typed, none of your own texts, and not your name. You need no account.

Nothing is sent until you press **Make a link**. The link lasts 30 days; **Update with my latest stats** replaces what it shows and starts the 30 days again, and **Withdraw** deletes it at once. Each profile has one link, which you can give to as many people as you like. Only this browser can update or withdraw it{% if site.accounts.enabled %}, and, if you made it signed in, every other device of your account{% endif %}. It is never listed or searched.

</details>

{% endif -%}
<h3 id="library-in-stats">Library</h3>

<details class="article-more"><summary>What the library counts</summary>

Books, stories and poems you typed to the end, never those only read: the books, the pages and the paragraphs you typed (a page counts once every paragraph on it is typed), the time your book, story and poem runs took, and the longest book, then each text, newest first. A book or story counts on the day you typed its last paragraph. It opens on all time; the other reports open on 30 days.

</details>

<h3 id="by-work-in-stats">By work</h3>

<details class="article-more"><summary>What each work keeps</summary>

Every book, story, speech, play, Wikipedia article, poem, song, rhyme, tongue twister, fable, idiom, quote, self-talk line and fact you have typed, each with your average speed, your accuracy and the time you typed it, and a link to its page. **Recent**, **Speed**, **Accuracy** and **Time** sort the list, and **Kind** narrows it to one kind once you have typed two.

A first or last line and a dialogue passage count toward the book they come from, and your own texts are not listed. Each work keeps its totals: the runs, the time, the characters, the mistakes, the average and best speed, the accuracy and the first and last day, and for a book the same for each chapter. They are sums, kept apart from the runs, so they last after your oldest runs are gone. Your runs from before these totals began are counted once, from the runs kept. A flagged run counts toward none. The {{ site.worksLongCap | num }} books and articles and the {{ site.worksShortCap | num }} shorter pieces typed most recently are kept.

</details>

### Lifetime tiles

Under Runs and bests, Totals: runs, best speed, your accuracy over your last 30 runs, to one decimal as in Accuracy, and the days you practiced in all. Best speed counts only tests that could set a personal best. Your streak is on the summary, with the longest you have had.

### This month

In Progress, under the name of the month. Your average speed and accuracy over the runs of this calendar month, the time and words you typed, and the days you practiced, each with last month's under it. The summary's **30 days** is the last 30 days instead, whatever the month.

Months follow your own calendar, and a word is five characters, as in wpm. A flagged run enters none of these.

**Summary in words**, under Settings → After a run, adds a few sentences above them, once this month has five runs: how its speed and accuracy compare with last month's, and the key you miss most often. It is on at first.

<h3 id="accuracy-in-stats">Accuracy</h3>

In Progress, from your recent runs that counted. A best accuracy says little once one run is perfect. Stats shows how you type from run to run instead.

- **Average accuracy** is the mean of your last 30 counted runs, or of all of them before you have 30, with its change from the 30 before. The note beside the heading says how many runs it is.
- **Clean runs** is the share of those runs with no error left in the text.
- **Errors per 1,000 keys** counts every mistake, corrected or not, over those runs and over every run kept.
- **Accuracy at speed** compares your runs at or above your median speed with the slower ones. It shows whether going faster costs you accuracy.
- **Mistakes fixed** is the share of your wrong keys in those runs that you fixed before each run ended, with how many you fixed and how many you left in. A run's mistakes left in are the characters still wrong at its end, held to its wrong keys, since one wrong key can leave two characters wrong; so the figure is close rather than exact. It needs 20 mistakes. The results card gives the same for one run, under Mistakes in Details.

A flagged run enters none of these.

<h3 id="totals-in-stats">Totals</h3>

In Runs and bests. Characters typed, time typed, runs started, runs finished and restarts, for the profile you are on.

A run starts with its first key and finishes when it ends without being stopped early. A restart is a run you began again before its end. A profile counts these from the day it first saw this version.

<h3 id="this-year-in-stats">This year</h3>

In Progress. The month's goal and the year's three ladders, the same for everyone, from the [challenges page](/challenges/): words, hours and days of practice, each with its next tier.

<h3 id="daily-goal-in-stats">Daily goal</h3>

In Progress. Today's count against your daily goal, with a bar, when you have set one under Settings → After a run → Daily goal. Without one, a row opens that setting.

### Daily activity grid

Activity, in Progress, is a calendar of one month. The darker the day, the more you typed. The note beside it counts the days you practiced in the month shown; Totals has the days of all time.

The arrows move a month back or forward. Choose a day to see its runs and an hourly strip of when you typed, whose name gives each hour's runs and minutes to a screen reader. A flagged run is listed, marked, and left out of the day's figures. A day from before your last {{ site.sessionsCap | num }} runs says its runs are no longer kept in detail.

From the keyboard, Tab reaches the calendar once. The arrow keys move a day (left and right) or a week (up and down). Home and End go to the first and last day of the month. Enter opens the day.

<h3 id="speed-trend-in-stats">Speed trend</h3>

Speed, in Progress, opens on **Measured**: your measured speed each day, the speed your level is read from, mistakes included, which the skill model works out from your keys after each run of 30 seconds or more. It does not move with how hard a text was, so a day of long quotes or code does not read as a slump. **All runs** shows the speed of the runs themselves instead.

The line is the average of your readings within a week either side of each day. The shaded band around it is how sure that average is: the true average lies inside it about two times in three, so it is wider where the readings around a day differ more. **Show as a table** lists each day's reading.

Under the chart is one sentence on your last four to six weeks, from a straight line fitted to their readings once 8 days have one. When the line clearly rises, so that nine times in ten its true slope is above zero, it says how many weeks the next rank may take at that pace, as a range and never a date, and only when that is a year or less; your rank in Level and XP says the same. When it clearly falls, it says so. Otherwise it says you are **holding steady**, with one thing to try. With fewer readings it says nothing.

Under **All runs**, **Run** draws your last {{ site.trendRuns }} runs as a line. It helps you see a plateau.

A flagged run (over {{ site.flagWpm }} wpm) is left out. The note under the chart says how many were, and how many runs the chart holds until it has {{ site.trendRuns }}. The dashed line is the average of each run and the six before it. A screen reader reads the chart's range, and each run from a table under it.

### Progress over time

**Day**, **Week** and **Month**, under All runs in Speed, draw the average speed of your runs in each of the last 30 days, 26 weeks or 24 months, from your first period with a run if that is later. Every period has its place, so a gap in the line is time you did not type, and the note says how many periods the chart spans. A ring marks a period in which a test set a new personal best. **Show as a table** gives each period with runs: its runs, speed and accuracy.

<h3 id="lesson-trends-in-stats">Lessons</h3>

Each lesson you have practiced, the most recent first, with your latest speed and accuracy, your best speed, and whether you have passed it. An arrow shows whether your speed is going up, down or staying level: your latest run against the average of up to three before it, level within 1 wpm.

The list shows eight lessons, and **Show all** shows the rest. **Show as a table** gives the same in columns, with the runs of each lesson.

<h3 id="keyboard-heatmap-in-stats">Keyboard heatmap</h3>

Each key's speed, error rate or mastery, as you choose at the top of Keys and fingers, drawn on your layout. For speed and errors, a pale key is clean and a darker key is slower or less accurate, scaled against your worst key. The legend under the keyboard names the colors.

**Mastery** colors each letter key as mastered, learning or untyped, and the legend counts each. A key is untyped under 10 presses. It is mastered at 60 presses or more, with under 5% errors and a speed at or above the middle speed of your letters typed 10 times or more; any other is learning. The number pad has no letter keys, so it has no Mastery.

A key with fewer than two samples is left unfilled. Press, point at or focus a key to read its speed, its error rate, how often you pressed it, its mastery and when you last missed it. From the keyboard, Tab reaches the keyboard once, the arrow keys move from key to key, and Home and End go to the ends of a row. A letter key counts both its cases, z and Z with Shift, and gives each one under the figures.

Under a key's figures, two more lines follow once there is enough to go on. "Median 160 ms, hesitates 1 in 8" gives the middle of the key's press times, half quicker and half slower, and how many of its presses take twice that or longer. Each press is counted in one of six bands of time, so both are close rather than exact, and a key needs 30 presses counted since the bands began. **Typed instead** lists the keys you typed in its place, most often first, with how many times, counted from the day it began; a letter key counts both its cases.

On a phone the keyboard shows the letters, and **123** shows the numbers and marks.

**Show as a table**, under the keyboard, lists every character you have typed, with its samples, errors, error rate, average time and, for a letter, its key's mastery, and the keys you typed in its place (**Typed instead**). A capital has a row of its own, as **Shift Z**. Sort it by error rate, speed, samples or A to Z.

<h3 id="slowest-keys-in-stats">Slowest keys</h3>

Your slowest keys in order, slowest first, each with its speed as a bar and a mark at your average key. The list opens to 30 keys. Point at or Tab to a key for its samples and error rate.

A capital letter has a row of its own, marked **Shift**, since a letter typed with Shift is slower than the same letter alone. **Practice these keys** starts adaptive practice, which gives you more of the keys that slow you down.

The key views count every press you have ever typed, so they do not follow the Week, Month, Year and All time switch. A key's speed is the time of a single press, so it is usually faster than a run's speed, which also counts pauses, spaces and mistakes. That is why your average key can be faster than your average speed.

<h3 id="fingers-in-stats">Fingers</h3>

Fingers gives each finger's error rate, average key time and presses, so you can see which one needs work. The darker a bar, the slower that finger's average press. A screen reader reads the same from a table.

<h3 id="bigram-chord-in-stats">Slowest letter pairs</h3>

<details class="article-more"><summary>How the pairs are ranked</summary>

The pairs of letters you type slowest, slowest first, in Letters and words, each with its speed, the presses it is from and its error rate. A pair's time is the time of its second key after the first, over about your last 100 presses of that pair. Press a pair to see the three letters that end in it, which show the letter before it that slows it most.

A pair typed only a few times could be slow by chance, so its time is pulled toward your usual pair time, as if it had 10 more presses at that time; a pair with many presses keeps nearly its own. The speed shown is that time as a speed. A press after a pause of two seconds or more is not timed and not counted, and pairs with a space are left out, because every word passes through the space bar.

</details>

<h3 id="missed-words-in-stats">Missed words</h3>

The words you mistype most, by a score of how often and how recently you missed them, the highest first. The list keeps up to {{ site.missedWordsCap | num }}; once it is full it names them your {{ site.missedWordsCap | num }} most-missed words.

Sort the list by score, count, the most recent or A to Z. **Practice these** starts a 25-word test from them, and **Clear** empties the list. The "My missed words" word list draws from it.

**Slow** shows instead the words you pause before. After each run, the pause before each word, from the key that ended the word before it to the word's first key, is read against your usual pause in that run: twice as long or more, and at least 0.2 seconds longer, marks the word slow. A pause of over three seconds is a break, not a pause, and a run needs 8 words to compare. Each slow word shows how many runs it was slow in, and how long you usually pause before it, as times your usual pause. A word typed quickly and with no wrong key three times leaves the list. **Practice these** and **Clear** work on the list shown{% if site.accounts.enabled %}, and slow words sync as missed words do, the words of your own texts staying on this device{% endif %}.

<h3 id="personal-bests-in-stats">Personal bests</h3>

One for each setup of a timed, word or quote test: its length, word list, punctuation and numbers, rules and keyboard layout. They are grouped as timed tests, word tests and quotes, and ordered by length. Each quote you have typed keeps a best of its own.

A run sets a best only if it counts: not practice, an early end, a pause, a repeat, a run from a link, a run under the minimum length, or a flagged run.

On the results card a new best says what it beat: "New personal best" and then "2.40 wpm faster than your old best, 68.00 wpm". A test that could set a best and did not says your best for its setup and your usual speed there, the middle of your last 10 counted runs of it once there are 3: "Your best here: 72. Usual: 64."

**Its history**, on a best, opens the runs that raised that best, newest first, among the runs the profile keeps. A best whose run is no longer kept still counts, so a slower run after it is not called a new best. The day you earned each achievement is under Achievements.

### Run detail

<details class="article-more"><summary>How to read the charts</summary>

What a run earned is one line under the card's numbers: "Earned 34 coins, 48 XP, 12 service points, and 2 achievements." Each part shows only when the run earned some, and a run that earned nothing has no line. Pressing the line opens More about this run at Earned, which shows each total the run added to, with what it added: your coins, your XP with the bar of your level (or, when your XP did not rise, one line that says what happened to it), your service points for all time and this week, and your achievements, with the names of the new ones. Point at a total, or focus or tap it, for its words, such as where the coins came from. **Missions**, the next section, shows only when the run moved a mission forward. Each mission it moved has its name, how far it has come, this run's part as a gain on a bar, and a note when it is close, such as "2 to go". Under the one nearest done, a link starts a run that finishes it, for that run only, so none of your settings change. More about this run has seven sections: **Earned**, **Missions**, **Words**, **Chart**, **Keys**, **Compared with you** and **This run**. Each opens and closes on its own, and they start closed, and the card remembers which you open. Settings, under After a run, can hide any of them.{% if site.accounts.enabled %} When you are signed in, the card's first line is you, as you dressed yourself: your picture with what it wears, your flag, and the nameplate you wear, if any, in place of the plain codename and rank.{% endif %}

Under Chart, in More about this run, the card draws your speed second by second. The solid line is net speed so far. The dashed line is the raw pace of each second. A cross marks a second with a wrong key. Hover, touch or focus the chart and use the arrow keys to read a second.

Under Compared with you, in More about this run, the card sets the run beside your own. Personal best says how far under your best for the same test the run was, or how far it beat your old best. Recent average gives your speed and your accuracy against the average of your last ten runs of that test, each with a small bar from your lowest run to your highest, a mark for the average and a dot for this run. It needs three earlier runs of the test. A run that failed, or was not saved, has neither.

Under Words, in More about this run, Missed words says how many of the run's words had a wrong key, such as 2/25; point at it, or focus or tap it, for the words themselves. Then you will find a chart of each word's speed, and then each word tinted by its speed. A wavy underline means a wrong key landed in the word, and the line beneath says what you typed. The character line counts correct, incorrect, extra and missed characters as the text stood when the run ended. A letter you backspaced and fixed counts once, as correct. When you fixed any wrong keys, the line adds how many, so every wrong key in your accuracy is there.

</details>

<h3 id="history-in-stats">History</h3>

<details class="article-more"><summary>What History holds</summary>

Every run kept on this device, up to 1,000. Sort any column. Filter by mode, word list, length, dates or personal bests, and save up to eight filters.

A histogram shows your speeds. Export the rows that match as CSV.

The Setup column gives a run's extras and rules, such as **punctuation · assisted**, or **standard** when there is nothing to add. A run from before these were kept says **not kept**. Failed runs are never saved, so they are not here.

**Time** is the time you chose for a timed test, and the time any other run took. **Share**, on a row, shares that run as its results card does.

</details>

### Games and achievements

Games shows, for each game and mode, your best score, the rounds you kept, your wins and when you last played. A game or mode no longer offered is listed last, under **Retired**, so the rounds in the table add up to the count on the Games row. Games keep their own bests and add nothing to your level or XP.

A profile can earn {{ achievementCatalog.count | num }} achievements, in {{ achievementCatalog.families }} families. Each asks for something you type or play: a speed, an accuracy, a number of runs, days or hours, a lesson, a challenge, a book, a mode, or a game. One you earn is yours for good, and what your profile already holds counts at your next run or round. Achievements shows how many you have earned, then **Next up**: the three goals you are nearest, each with a bar. Under them is a row for each family, closed until you open it. Where achievements count the same thing, such as speed, runs or days in a row, one card holds them all: it marks each tier and names the next one with a bar. Where they are different things to collect, such as the course stages or a first of each kind of text, one card holds them too: it counts how many you have, like 4/15, has a small mark for each, and names the next one. The rest are one line each. Hover or focus a card, a mark or a line to see what it asks for and the day you earned it; a screen reader reads the same in words. An earned mark is brass; one you have not earned is an outline. Hidden achievements you have not earned are one line that says how many are left.

### Ribbons

Each family has a ribbon, and your first achievement in a family gives you its ribbon. Brass keycaps on a ribbon, called devices, show how much of its family you hold: one at 10%, two at 25%, three at 50% and four at 75%. Each year has a campaign ribbon too, which comes with the month's goal met in any month of that year.

A hidden achievement counts toward a device only once you find it. At 90% of a family comes its medal, a brass piece in the family's own shape hung from its ribbon. Ribbons and medals are earned only: they are never sold, traded or given.

Once you hold a ribbon, Achievements shows the ribbons you wear under the families, up to twelve in rows of three. **All ribbons** opens every ribbon, faded until you earn it; hover or focus one to see when you earned it and when its next device comes. **Choose** sets which you wear and in what order, and the You page wears them under your rank. Once you hold a medal, **Medals** opens every medal, and **Dress** wears the medals' miniatures in place of the ribbons, in the same order, on Achievements and on You; **Everyday** wears the ribbons again. {% if site.accounts.enabled %}The rarest come first, by how many public pages hold each; **My order** keeps your own, which Move up and Move down change. Your public page shows the ribbons you wear, or your miniatures in Dress, while Show my achievements is on.{% else %}They come in the site's order, the families' own; **My order** keeps your own, which Move up and Move down change.{% endif %}
