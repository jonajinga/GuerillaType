## Challenges

Challenges are practice tests with concrete goals: each has a target speed and accuracy, and you clear it by reaching both. Each challenge keeps its own best, for each profile{% if not site.accounts.enabled %} on this device{% endif %}; a challenge is practice, so it sets no personal best for a test. {% if site.accounts.enabled %}Challenges are scored on this device, just you against your own bar; the public boards are separate, on [Leaderboards](/leaderboards/).{% else %}There are no leaderboards and no online scoring: just you against your own bar.{% endif %}

- **Sprint:** 60 seconds, 60 wpm, 95% accuracy.
- **Marathon:** 5 minutes, 50 wpm, 96%.
- **100 Words / 500 Words:** endurance.
- **Quote chase:** type a literary quote at speed.
- **Mountain climb:** words get progressively harder as you climb.
- **Pangram run:** every letter in the alphabet, in one sentence.
- **Numbers gauntlet:** numbers only.
- **Punctuation gauntlet:** apostrophes, hyphens, periods.
- **Code mode:** function, const, return.
- **Zen:** no goal, no end.

There are {{ challenges.length }} in all. The rest include five speed tiers, each 60 seconds, from Bronze (40 wpm at 92%) to Diamond (130 wpm at 98%); endurance runs as long as the Hour of power; and precision runs such as Perfect 100, Stop on error and No backspace.

If you are new to them, start with Sprint. Then work the precision runs while your accuracy is under 95%, the speed tiers once it is steady, and the endurance runs when a one-minute test goes well but a five-minute one does not.

### The month and the year

The challenges page opens on **today's challenge**, in large type, with this week's under it, each picked by the date and the same for everyone. Under them, above the list of every ladder, are a goal for the month and three ladders for the year, the same for everyone. The month's goal is a number of words, hours or days of practice, and it changes on the first of each month. The year's ladders are words typed ({% for n in periodic.tiers.words %}{% if loop.last %}and {% endif %}{{ n | num }}{% if not loop.last %}, {% endif %}{% endfor %}), hours typed ({% for n in periodic.tiers.hours %}{% if loop.last %}and {% endif %}{{ n | num }}{% if not loop.last %}, {% endif %}{% endfor %}) and days practiced ({% for n in periodic.tiers.days %}{% if loop.last %}and {% endif %}{{ n | num }}{% if not loop.last %}, {% endif %}{% endfor %}). Each says how long it has left, by your own calendar.

They count everything you type and every round of a game, once, from the day it was typed; a run flagged as faster than a person types counts toward nothing. A word is five characters, as in wpm, and a day of practice is a day with at least one saved run in it; a day of games alone is not one.

Nothing is lost by missing a day, and each year stays readable under **Earlier years** at the foot of the page. Meeting a month's goal and reaching each tier of the year earn achievements. Stats shows the same numbers under **This year**.

The **text of the year** is one passage from the books, stories and speeches, the same for everyone all year. Type it as often as you like; your best run of it in the year is kept, by the same rules as a quote's own best.

Open the [challenges page](/challenges/) to see goals and your current bests.
