## Challenges

Challenges are practice tests with concrete goals: each has a target speed and accuracy, and you clear it by reaching both. Each challenge keeps its own best, for each profile{% if not site.accounts.enabled %} on this device{% endif %}; a challenge is practice, so it sets no personal best for a test. {% if site.accounts.enabled %}Challenges are scored on this device, just you against your own bar; the public boards are separate, on [Leaderboards](/leaderboards/).{% else %}There are no leaderboards and no online scoring: just you against your own bar.{% endif %}

Challenges come in ladders. A ladder is one goal at rising speeds, and each speed is a tier: Speed, 1 minute has a tier at 20 wpm, one at 30 wpm, and so on up. The ladders are in families:

- **Speed:** type for 15 seconds, 30 seconds, 1 minute or 2 minutes at the tier's speed or faster, with 95% accuracy.
- **Distance:** type 25, 50, 100, 200, 500 or 1,000 words at the tier's speed or faster, with 95% accuracy.
- **Accuracy:** type 50, 100 or 250 words at 97%, 98%, 99% or 100% accuracy.
- **Endurance:** type for 5, 10, 20, 30 or 60 minutes and hold the tier's speed at 96% accuracy.
- **Consistency:** type for 1 or 2 minutes at an even speed, word by word.
- **No fixing:** type 50, 100 or 200 words without Backspace.
- **Stop on error:** the cursor stops at every wrong key until it is right.
- **Second wind:** type for 3, 5 or 10 minutes; only the second half counts.
- **Languages:** 60 seconds of one word list.
- **Code:** 50 tokens of one programming language.
- **Numbers, symbols and capitals:** numbers, punctuation, symbols or acronyms in capitals, alone.
- **Real texts:** a quote, a poem, a speech or a pangram, picked at random.
- **Your keys:** 50 words chosen for the keys you type slowest or miss most.
- **Special:** Mountain climb, where the words get harder as you climb; Alphabet sprint; Numbers and alphabet; and Code marathon.

There are {{ challenges.length }} in all. Five tiers of Speed, 1 minute have names: Bronze (40 wpm), Silver (70 wpm), Gold (90 wpm), Platinum (110 wpm) and Diamond (130 wpm), each at 95% accuracy.

If you are new to them, start with Speed, 1 minute. Then work Accuracy and No fixing while your accuracy is under 95%, Speed once it is steady, and Endurance when a one-minute test goes well but a five-minute one does not.

### The month and the year

The challenges page opens on **today's challenge**, in large type, with this week's under it, each picked by the date and the same for everyone. Under them, above the list of every ladder, are a goal for the month and three ladders for the year, the same for everyone. The month's goal is a number of words, hours or days of practice, and it changes on the first of each month. The year's ladders are words typed ({% for n in periodic.tiers.words %}{% if loop.last %}and {% endif %}{{ n | num }}{% if not loop.last %}, {% endif %}{% endfor %}), hours typed ({% for n in periodic.tiers.hours %}{% if loop.last %}and {% endif %}{{ n | num }}{% if not loop.last %}, {% endif %}{% endfor %}) and days practiced ({% for n in periodic.tiers.days %}{% if loop.last %}and {% endif %}{{ n | num }}{% if not loop.last %}, {% endif %}{% endfor %}). Each says how long it has left, by your own calendar.

They count everything you type and every round of a game, once, from the day it was typed; a run flagged as faster than a person types counts toward nothing. A word is five characters, as in wpm, and a day of practice is a day with at least one saved run in it; a day of games alone is not one.

Nothing is lost by missing a day, and each year stays readable under **Earlier years** at the foot of the page. Meeting a month's goal and reaching each tier of the year earn achievements. Stats shows the same numbers under **This year**.

The **text of the year** is one passage from the books, stories and speeches, the same for everyone all year. Type it as often as you like; your best run of it in the year is kept, by the same rules as a quote's own best.

Open the [challenges page](/challenges/) to see goals and your current bests.
