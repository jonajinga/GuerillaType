## Ranks

A rank is a name and an insignia for a band of levels. You earn one by holding its speed for ten runs, and you keep it for good.

### Which rank each level has

Each level has a rank: {% for r in ranks %}{% if loop.last %}and {% endif %}{{ r.name }} for levels {{ r.levels }}{% if loop.last %}.{% else %}, {% endif %}{% endfor %} The chart gives the speed where each rank begins. [Ranks](/ranks/) lists them all with their insignia.

{% guideChart "The speed each rank begins at", ranks | chartRows("name", "fromWpm"), "wpm", "Rank" %}

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "ranks", "phone", "The Ranks page on a phone: the line that says your rank shows after a few runs, then the ranks from Recruit up, each with its insignia and the speed where it begins.", "The Ranks page on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "ranks", "computer", "The Ranks page on a computer: the line that says your rank shows after a few runs, then the ranks from Recruit up, each with its insignia and the speed where it begins.", "The Ranks page on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### How you earn a rank

You earn a rank with ten runs at its first level or above, and you keep it for good, even in a slow week. A run counts if it counts toward your level, as [Measured speed and levels](/guide/xp-and-levels/) tells.

### What the pips under an insignia mean

Each level inside a rank is a grade, shown as a pip under the insignia where it is large enough to hold one: a pip fills for each level you have reached in the rank, and a slow week never takes the rank itself. {{ rankRules.last }} has no top level, so it has no pips.

### Your rank and your pace

Your level still moves with your speed, and when it is in another rank than yours, a quiet line under your rank says so, as in "Typing at Squad Leader pace this week". [Ranks](/ranks/) shows your rank after a few runs of {{ rankRules.paceSeconds }} seconds or more.

### Where your rank shows

[Stats](/stats/#level) shows your rank with its insignia and the speed where the next rank begins, and [You](/menu/you/) shows it at the top of the page. [Ranks](/ranks/) shows every rank with its insignia, how many of the ten runs you have toward the next, and how far you are from it. In the list, a solid line joins the ranks you have, and a bar in your own row fills as you near the next.{% if site.accounts.enabled %}

### How your rank shows beside your codename

Signed in, your rank has its own line above your codename on You, on your public page and in your picture's menu, comes before it in the inbox and in duels, beside it in friends lists, and after it on the leaderboards. Its insignia shows once: before the rank's name, or as a patch at the lower left of your picture. Your account keeps the highest rank your devices and your ranked runs on the boards have earned, and your devices take it from it, so every device shows the same one. A new rank shows to others at once. When it is more than one rank above the last, it shows to them after a day for each rank more, and your own page says which day.

### Verified ranks

A rank comes from your own practice; Verified means the service replayed the runs. Leaderboards, the rating, leagues, duels, and live races show the rank your ranked runs have earned, by the same ten runs, and your codename shows alone there until they have earned one. Your public page shows both when they differ. Your own rank stays as it is.{% endif %}
