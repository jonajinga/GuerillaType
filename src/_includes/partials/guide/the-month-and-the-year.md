## The month and the year

Under today's challenge, the challenges page keeps a goal for the month and three ladders for the year, the same for everyone. They count the practice you already do, so there is nothing to start.

### The goal for the month

**This month** shows one goal, such as "Type 50,000 words in runs or games", "Type or play for 10 hours", or "Type on 20 days". The goal changes on the first of each month, by your own calendar. The row shows how far you have come, such as 0/10, and a check and "Met" once you reach it. Hovering or pressing it says how many days are left.

### The ladders for the year

**This year** has three ladders, each with {{ periodic.tiers.words.length }} tiers:

- **Words** typed: {% for n in periodic.tiers.words %}{% if loop.last %}and {% endif %}{{ n | num }}{% if not loop.last %}, {% endif %}{% endfor %}.
- **Hours** typed: {% for n in periodic.tiers.hours %}{% if loop.last %}and {% endif %}{{ n | num }}{% if not loop.last %}, {% endif %}{% endfor %}.
- **Days** practiced: {% for n in periodic.tiers.days %}{% if loop.last %}and {% endif %}{{ n | num }}{% if not loop.last %}, {% endif %}{% endfor %}.

Each row shows how far you are toward the next tier, with a bar under it, and a check once you have reached the last tier. Hovering or pressing a row says how many tiers you have reached. Beside the heading, the page says how many days are left in the year.

### What counts

Everything you type counts, and so does every round of a game, once, from the day it was typed. A run flagged as faster than a person types counts toward nothing. A word is five characters, as in wpm. A day of practice is a day with at least one saved run in it; a day of games alone is not one.

### Missing a day

Nothing is lost by missing a day. The count is added up from your saved days, so you can always read a past month or year again.

### Earlier years

Each year stays readable under **Earlier years** at the foot of the page, once you have practiced in a year that has ended. It gives that year's words, hours, and days practiced, how many months met their goal, and your speed on its text of the year.

### The text of the year

The **text of the year** is one passage, the same for everyone all year, shown under This year with its title and author. Press it to type it. Type it as often as you like. Your best run of it in the year is kept, by the same rules as the best of a quote, and the row shows your best with a check, such as "Best 82.40 wpm at 100%", once you have one.

### What the month and the year earn

Meeting a month's goal earns achievements, and so does reaching each tier of the year's three ladders. [Stats](/stats/) shows the same numbers under **This year**.
