## Game boards

The [game boards](/leaderboards/games/), under Compete, hold a leaderboard for each game mode, for this week and for all time. A round posts itself when it ends, once the site has checked it.

### Which game boards there are

| Game | Boards |
|---|---|
{% for g in gameBoards %}| {{ g.title }} | {% for b in g.boards %}{{ b.label }}{% if b.closed %} (no longer played){% endif %}{% if not loop.last %}, {% endif %}{% endfor %} |
{% endfor %}

Each board is kept for this week and for all time. Ciphers' Daily, Typing Golf's daily course, and Keep the Fire's Tonight are kept for today and for all time, and Star by Star's Daily for today alone, since one day's constellation has more stars than another's. Star by Star's other modes have no board, and neither has Coming to Light. Typing Race's **Your best** has no board, since each person's ghost there is their own. Boss Battle's **One at a time** has none, since nothing in it is timed. Word chain and Word ladder are modes of the typing test, and each has a board of its own: see [More modes](/guide/more-modes/). Star Shooter's **Survival** is no longer played, and its board keeps its scores of all time.

### How a round gets onto a board

{% guideFlow "How a game round gets onto a board" %}
end: A round ends [strong]
on: Signed in, posting | turned on?
keep: 10 right keys, | and it counts?
check: The server | checks it
posted: Posted. A line | says where [strong]
no: Not posted. | A line says why
end -> on
on -> no
on -> keep
keep -> no
keep -> check
check -> posted
check -> no
- A round ends, and a signed-in round that began with a ticket from the server is sent to it.
- With [Post my runs to the boards](/you/account/#post-runs) off, nothing is posted, and the line under the buttons says so.
- A round needs at least 10 right keys. A lost Typing Race is not posted, and Ciphers' Daily, Typing Golf's daily course, Star by Star's Daily, and Keep the Fire's Tonight each post one round a day for each account, the first.
- The server checks the round. If it passes, the round is posted. If it does not, the line says why.
{% endguideFlow %}

One line under the round's last buttons says where it went, such as "Posted to Ciphers, Sprint: 3rd this week.", or why it was not posted. A higher score in the same window replaces your entry, and so does the same score in less time. First place on a board's first window sets off the fireworks.

### How the server checks a game round

As a round begins, the server gives it a ticket. A ticket lasts 3 hours and counts once. For every game, the keys must be timed like a person's, come no faster than a person types, and, in a timed mode, end within the mode's time.

- **Ciphers and Typing Golf.** The server draws the round again from its ticket, plays your keys on the game's rules, and puts its own score on the board. On Typing Golf's long course it checks that the nine holes have the course's shape. The daily course's board counts strokes over par, not points, and takes only a round of all nine holes.
- **Star by Star's Daily.** The server works out the day's constellation from the ticket's date, types its story again from your keys, and puts its own count of clear stars on the board. The more clear stars come first, and among equals the shorter time, which ends with the last star. Two rounds equal in both share a place. Only a whole constellation is posted.
- **Typing Race.** The server types your keys again on the race's text, works out your speed from its right words, and takes only a win.
- **Catch the Word, Star Shooter, Skyline Guard, Boss Battle, and Punctuation Storm.** Where the words fell cannot be rebuilt from your keys. The server checks that the score is one your right keys could earn, in the time the mode allows.
- **Word chain.** The chain's first letter is drawn from the ticket. The server draws it again, types the run's keys again into words, checks each against the same dictionary, and puts its own count of words on the board. It refuses a run with a gap of more than a minute between two keys, since a minute with no key ends the chain.
- **Word ladder.** The ladder is the day's, by the ticket's date. The server draws it again, types the climb's keys again into steps, checks each against the same words, and puts its own count of steps over the fewest on the board. Only a ladder climbed to its last word is posted.

### Reading a game board

The page opens on one board: choose the game and mode in **Board**, and the window in **Window**. A board lists the top 100, each with a place, a generated handle, and a score. Signed in, your own place comes first and large, and **Play** opens the game in that mode. On the [games page](/games/), a game's tile shows your best place on its boards, as "Your place" with the mode named.
