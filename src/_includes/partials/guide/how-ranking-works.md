<h2 id="how-ranking-works">How ranking works</h2>

A ranked run posts itself when it ends, and so does a run of a quote with a board of its own. The site replays your keystrokes against the text and puts its own numbers on the board, so every entry is measured, not claimed.

### How a run reaches a board

{% guideFlow "How a run reaches a board" %}
end: A ranked run | ends [strong]
check: Post my runs on, | 95% accuracy or | better, not ended | early?
send: The server replays | your keystrokes
board: On the board, with | the server's numbers
stay: Not posted. | The card says why
count: Counts toward your | rating, leagues and | time typed
end -> check
check -> send
check -> stay
send -> board
board -> count
- A ranked run ends, or a test with a board's exact settings.
- If Post my runs to the boards is on, the run was not ended early and it has 95% accuracy or better, it is sent.
- The server replays the keystrokes against the text it gave you and puts its own numbers on the board.
- A run that is not posted still counts as practice, and the card says why it was not posted.
- A posted run counts toward the rating, the leagues, and time typed, as each of those pages says.
{% endguideFlow %}

### Verified

A run on a rated board that the server replayed and accepted shows **Verified**, with its badge, on its results card. Its speed and accuracy are the server's own, measured from your keystrokes against the text it gave you, so nothing in them is taken on trust from your browser. A run that waits for the owner's review is not marked until it is cleared. The [Rating](/guide/rating/) section lists the rated boards.

### What counts toward a board

Speed counts only whole words typed right, with the space after each, as everywhere on the site: a word with a mistake left in, or one the time cut off, counts for nothing, and a mistake you fix before the end costs time and accuracy, not the word. A run needs 95% accuracy or better. A run is posted once. Your best run in a window is your entry there; a faster one replaces it. A run the server does not count, because it did not look typed by a person or was posted before, stays in your history and your stats, and earns nothing; its card says so.

Until December 17, 2026, speed counted every right character on its own, so a word with a mistake left in still earned its right letters. Entries and personal bests from before then keep the speeds they had.

### The switch that sends your runs

Post my runs to the boards, on You → [Account](/you/account/) and under More on the leaderboards page, starts on. Turn it off and no run of yours is sent, on any device. A ranked run still works, and its card says it was not posted, with a link to the switch; there is no button to post it anyway. Runs typed while it is off do not count toward the rating, the leagues, or time typed either, and they cannot be posted later. Entries already on a board stay until Remove my entries takes them off.

### Windows and resets

Each board is kept for this week, this month, this season and all time. Weeks start on Monday, the seasons are the calendar quarters (January to March, April to June, July to September, and October to December), and every window starts empty at 00:00 UTC. The Daily's board is kept by the day, the Weekly challenge's by the week, and the text of the year's by the year.

### Quote boards

Of the site's {{ quotes.length | num }} [quotes](/quotes/), {{ quoteFacets.boards | num }} also have a board of their own, kept for all time. All of them are typed with the plain keys, with no curly quotes or dashes. The list was fixed when these boards began, so a quote added since has no board. Signed in, a run of the quote typed anywhere on the site posts itself to its board when it ends, if the server would take it and Post my runs to the boards is on, and its results card says where it went or why it was not posted. See the board, in the quote's More in the reader and in Details on the card, opens its board.

### Racing a run is practice

A row shows the rank, the codename, the speed, and the accuracy. Race opens the run's own page and starts the same text at once, with that run as a second, fainter cursor. A race is practice: it is never sent to a board. Your own place and what the next place takes are in the card at the top of the leaderboards page. When you are past the top ten, the board shows the five places either side of yours. [A run to beat](/guide/a-run-to-beat/) says more.

### How many people you were faster than

After any run typed with a ranked run's setup, ranked or not, the results card can say how many people on that run's board you were faster than. It asks the service only for how the board's speeds are spread, with no names in it, and compares your run in your browser: your speed is not sent. It works on a board of any size, and a board with no entries says nothing.

### Take your entries off

Remove my entries, under More on the leaderboards page, takes your entries off the boards, and with them your rating, your place on Most improved, Time typed, Skill, and Service, and your runs of the weekly hour. The switch for posting is on [Account](/you/account/).
