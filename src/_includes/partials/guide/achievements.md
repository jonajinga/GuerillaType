<h2 id="achievements-you-earn">Achievements</h2>

An achievement is a goal you earn once, by typing or playing: a speed, a number of days, a lesson cleared, a book begun. A profile can earn {{ achievementCatalog.count | num }} achievements, in {{ achievementCatalog.families }} families. Each one earns {{ rewards.achievement | num }} coins.

### What an achievement asks for

Each asks for something you type or play: a speed, an accuracy, a number of runs, days or hours, a lesson, a challenge, a book, a mode, or a game. [Achievement families](/guide/achievement-families/) lists the groups. An achievement you earn is yours for good, and what your profile already holds counts at your next run or round.

### What counts toward an achievement

Everything you type that is saved counts toward the ones it fits: tests, lessons, drills, challenges, quotes, books, and the rounds of the games. A run counts when it lasts {{ achievementFamilies.minSeconds }} seconds, types {{ achievementFamilies.minWords }} words, or finishes a whole text, such as a quote, an idiom, or a poem, at any length. A one-word test or a two-second burst counts for nothing.

Some runs count toward no achievement, or toward no speed achievement:

- A run flagged as faster than a person types, which is over {{ site.flagWpm }} wpm.
- A run with a [modifier](/guide/runs-that-set-no-best/) on, which earns no speed achievement. So does a run ended early or paused.
- Reading. Reading never counts as typing.

### What you get

Each achievement earns {{ rewards.achievement | num }} coins, once, and the ones you earned before count too. The results card counts them in its row of what a run earned, beside the coins, measured speed, and service points, and says it in words to a screen reader, such as "Earned 34 coins, 0.40 wpm measured speed, 12 service points, and 2 achievements." See [GuerillaCoin](/guide/guerillacoin/).

Your first achievement in a family also gives you its ribbon: see [Ribbons and medals](/guide/ribbons-and-medals/).

### Where to see them

Open [Stats](/stats/) and then **Achievements**. The page shows:

1. How many you have earned, as a number with a bar.
2. **Next up**, the three goals you are nearest, each with a bar.
3. **Achievement families**, a row for each family, closed until you open it.
4. **Ribbons**, once you hold one.
{% if site.accounts.enabled %}5. **Together**, once you have earned something with a friend. See [Achievements together](/guide/achievements-together/).
{% endif %}
Hover or focus a card, a mark, or a line to see what it asks for and the day you earned it. A screen reader reads the same in words. An achievement you have earned shows a brass badge in its family's shape, and one you have not earned is an outline. A badge grows richer as you climb a ladder: <span class="badge-row" role="img" aria-label="Five brass badges in a row, from a plain piece to one with rays behind it and a polished field.">{{ badgeRow | safe }}</span> Hidden achievements you have not earned are one line that says how many are left. There are {{ achievementFamilies.hidden }} in this build.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "achievements", "phone", "Achievements on a phone for a new visitor: a large 0 of the whole count earned, an empty bar, and under Next up three goals, two of them with a bar.", "Achievements on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "achievements", "computer", "Achievements on a computer for a new visitor: a large 0 of the whole count earned, an empty bar, and under Next up three goals, two of them with a bar.", "Achievements on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### Where else they show

{% if site.quarters.on %}Your achievements stand on the trophy shelf in your [room](/guide/your-quarters/).{% if site.accounts.enabled %} Your public page lists how many you have, and your friends see yours from the last 14 days under **What friends did**, while Show my achievements and Share with friends are on.{% endif %}{% elif site.accounts.enabled %}Your public page lists how many you have and shows your trophies in a plain row headed **Trophies**, and your friends see yours from the last 14 days under **What friends did**, while Show my achievements and Share with friends are on.{% endif %}
