<h2 id="while-you-type-settings">While you type</h2>

These settings change what the screen shows while you type, besides the text: the numbers above it, a second cursor to race, the test bar, warnings, and break reminders.

### What shows above the text

The first rows are on the group's page. The rest are under **Advanced** in **Live numbers** and in **Around the text**, one level down. Every speed here uses your speed unit.

| Setting | What it does | Choices |
|---|---|---|
| **[Live speed](/settings/while-you-type/#set-live-wpm)** | Shows your speed above the text while you type. Until you turn it on, only the time or the words left show. | On or off. Starts off. |
| **[Live accuracy](/settings/while-you-type/#pref-showLiveAccuracy)** | Shows your accuracy beside the live speed. | On or off. Starts off. |
| **[Timer and progress](/settings/while-you-type/#pref-timerStyle)** | The clock above the text: a thin bar with the seconds or percent, the bar alone, the text alone, or nothing. | Bar and text; Bar only; Text only; Off. Starts at Bar and text. |
| **[Speed unit](/settings/while-you-type/#pref-speedUnit)** | wpm (words per minute) by default, or cpm (characters per minute), wps (words per second), cps (characters per second) or wph (words per hour). A word is five characters. Every speed the site shows you uses it: the readout above the text, the results card and its charts, your stats, history and its CSV, your personal bests, achievements, the goals of lessons and challenges, the games, {% if site.accounts.enabled %}the leaderboards and public profiles, {% endif %}and a run someone shares with you. What you share stays in wpm for whoever reads it: the text, the picture and the video. Runs are kept the same way whatever you choose, so a new unit changes nothing recorded. This guide gives speeds in wpm. | wpm, cpm, wps, cps or wph. Starts at wpm. |
| **[Live burst](/settings/while-you-type/#pref-showLiveBurst)** | Adds your burst to the live numbers: your speed over the last two seconds or the last word, as the next row says. It shows beside Live accuracy. | On or off. Starts off. |
| **[Live burst measures](/settings/while-you-type/#pref-liveBurst)** | What the burst measures. The last word is also what Minimum burst judges. | The last two seconds; The last word. Starts at The last two seconds. |
| **[Recent average](/settings/while-you-type/#pref-showAverage)** | Shows your average over your latest runs in the same mode, beside the timer while you type. | Off; Speed; Accuracy; Speed and accuracy. Starts at Off. |
| **[Flash the timer](/settings/while-you-type/#pref-timerFlash)** | Hides the timer during a run and shows it for a moment at each mark: every 15 seconds of a timed test, every 10 words of a word test, and every quarter of any other text. | On or off. Starts off. |
| **[Readout style](/settings/while-you-type/#pref-liveStyle)** | How the numbers are drawn. Text puts labels beside them, Bar puts each over a short bar (the time bar fills as the test goes, the speed bar toward your best speed in that mode, and the accuracy bar shows the percent), and Corner puts small numbers at the right end of the line above the text. On a narrow screen with several on, the numbers take two or three lines. | Text; Bar; Corner. Starts at Text. |
| **[Timer and live numbers color](/settings/while-you-type/#pref-liveColor)** | The color of the numbers, their bars and the timer bar: the theme's accent, the text color, or its faint color. | Accent; Text; Faint. Starts at Accent. |
| **[Timer and live numbers strength](/settings/while-you-type/#pref-liveFade)** | How strongly they show. Until you choose a strength, they go to 75% while you type, and come back in full when you pause or the run ends. A high contrast mode always shows them in full. At 50% and 25% they are hard to read on some themes. In the Corner style the small numbers use the text color in place of the accent, which can be hard to read that small. | 100%; 75%; 50%; 25% |
| **[Update speed and accuracy every](/settings/while-you-type/#pref-reportFrequency)** | How often the speed and accuracy update. Page waits for the end of a run, and so does Line on the tape. The time keeps counting either way. | Word; Line; Page. Starts at Word. |
| **[Frame rate](/settings/while-you-type/#pref-fpsLimit)** | Draws the live numbers, the timer bar and the pace cursor at most this often, for an old or busy computer. It is kept on this device. | Automatic; At most 60 a second; At most 30 a second; At most 15 a second. Starts at Automatic. |

### A second cursor to race

The pace cursor is fainter than yours and moves at a speed you pick. It is never recorded.

| Setting | What it does | Choices |
|---|---|---|
| **[Pace cursor](/settings/while-you-type/#pref-paceCaret)** | Sets the speed it moves at, measured in the mode you are typing. With no run to measure yet, it moves at 40 wpm.{% if site.accounts.enabled %} The typical typist moves at the middle speed of everyone who typed the same quote, poem, parable or idiom here, from the first such run. On a text nobody has typed that way yet, on any other test, and on your own texts, there is no pace cursor.{% endif %} | Off; My average; My personal best; My last run; My average today; My best with a tag; A speed I choose{% if site.accounts.enabled %}; The typical typist{% endif %}. Starts at Off. |
| **[Pace cursor speed](/settings/while-you-type/#pref-paceCaretWpm)** | The speed it moves at when you choose a speed. It shows only with that choice. | A speed, in your speed unit. |
| **[Pace cursor tag](/settings/while-you-type/#pref-paceCaretTag)** | The result tag whose best run it follows. It shows only with that choice. You put tags on a run from its results card. | A list of result tags. |
| **[Pace cursor style](/settings/while-you-type/#pref-paceCaretStyle)** | How it is drawn. It keeps a faint color of its own, so it is never taken for your cursor. | Line; Thick; Block; Outline; Underline; Dot. Starts at Line. |
| **[Race your last try on Repeat](/settings/while-you-type/#pref-paceRepeat)** | When you press Repeat on the results card, a pace cursor moves at the speed of the try you just finished, for that run only. | On or off. Starts off. |
{%- if site.accounts.enabled %}
| **[Ghosts on the daily text](/settings/while-you-type/#pref-crowdGhosts)** | On the daily text, the same 50 words for everyone today, up to four thin, faint cursors race with you, with no account needed. Each is a run already sent to today's daily board, near your recent speed on word tests, and none has a name. Each moves as its typist did, and with reduced motion it steps a word at a time. With no such run, or when the board cannot be reached, there is none. | On or off. Starts on. |{% endif %}
{%- if site.accounts.enabled %}
| **[The road in a race](/settings/while-you-type/#pref-raceRoad)** | In a live race, the painted road of Typing Race stands above the text: your car, the land going by at your speed, and every racer in their own character, each in a car the color of their mark. On a wide screen the racers are named beneath it, and on a phone over it until the race begins. Off, the track chosen in **Race track** stands as it did. A device that falls behind, or that asks to save data, gets the strip. | On |
| **[Pacers in a race](/settings/while-you-type/#pref-racePacers)** | Where nobody and no recording fills a seat in Race now, the site plays it, and marks it Pacer. Turned off, the seat stays empty. |
| **[Race track](/settings/while-you-type/#pref-raceTrack)** | In a live race, a track above the text shows how far each racer is from the flag. **Lanes** gives each racer a line, with their codename, their speed so far and, while they show their keyboard, a small picture of it with its keys going down as they type; on a small screen, or with more than four racers, it is the strip. **Strip** puts every racer's mark on one line. The cursors in the text stay in every choice. | Lanes; Strip; Off. Starts at Lanes. |{% endif %}

### The bar and the page

| Setting | What it does | Choices |
|---|---|---|
| **[Test bar](/settings/while-you-type/#pref-testBar)** | The bar above the text. Without the modes hides the mode, the length and Options and leaves Restart. Hidden hides the whole bar. Esc still ends a test, and Tab, then Enter restarts it. | Shown; Without the modes; Hidden. Starts at Shown. |
| **[Hide UI](/settings/while-you-type/#pref-hideUI)** | An older control, now part of Test bar. It stays so that an old address still lands. | On or off. Not shown on the page. |
| **[Hide the mode bar](/settings/while-you-type/#pref-hideToolbar)** | An older control, now part of Test bar. It stays so that an old address still lands. | On or off. Not shown on the page. |
| **[Caps Lock warning](/settings/while-you-type/#pref-capsLockWarning)** | Says so in a line above the text, in place of the numbers there, while Caps Lock is on. | On or off. Starts on. |
| **[Auto-scroll](/settings/while-you-type/#pref-autoScroll)** | On a long passage the page eases down a line at a time, so the cursor stays in the middle band of the screen. Off, you scroll by hand. | On or off. Starts on. |
| **[Out-of-focus warning](/settings/while-you-type/#pref-focusWarning)** | Says so above the text if the text loses the keyboard during a run. | On or off. Starts off. |
| **[Blur the text until it has focus](/settings/while-you-type/#pref-focusBlur)** | On a computer, blurs the words while the text does not have the keyboard, before you start or when you click away, so you cannot learn them by heart before a run. A click or a key brings them back at once. | On or off. Starts on. |
| **[Key tips](/settings/while-you-type/#pref-showKeyTips)** | The line under the text that reminds you of the restart and end keys: `Tab` then `Enter` to restart, `Esc` to end the test. | On or off. Starts on. |
| **[Ticker of your last keys](/settings/while-you-type/#pref-showTicker)** | Adds a strip below the text with a green or red cell for each key, the last 40 shown, and your speed so far in the run, as the live numbers show it. | On or off. Starts off. |

### What the break reminder does

| Setting | What it does | Choices |
|---|---|---|
| **[Break reminder](/settings/while-you-type/#pref-breakReminder)** | When that much typing adds up, the results card of the run that reaches it says so, with **Take a break**. A reminder never stops a run: it waits for the run's end. | Off; Every 10 minutes; Every 25 minutes. Starts at Every 25 minutes. |

**Take a break** shows a short stretch for the eyes, neck, shoulders, wrists and hands, in words with simple drawings, and **Done** brings the card back. The count starts again after a break you take there, or after five minutes or more with no run, and a reminder you pass over comes back after the same time again. The count is kept in this browser. For the eyes, the 20-20-20 rule is a good habit: every 20 minutes, look at something 20 feet away for 20 seconds.
