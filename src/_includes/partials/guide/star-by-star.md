## Star by Star

[Star by Star](/practice/star-by-star/) tells the story of a constellation, a line for each of its stars. Type a line, and a firework climbs from the hill and leaves a star where it belongs. When the last star is up, the lines join and the figure shows itself. It trains you to type whole sentences steadily.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-starbystar", "phone", "The Star by Star start screen on a phone: a Games link, the title with a pin button, a speaker button, and an information button, a line that says what to do, a row of four icons for One constellation, Daily, North sky, and South sky with One constellation chosen and its name under the row, and a wide button that starts Orion.", "The Star by Star start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-starbystar", "computer", "The Star by Star start screen on a computer: a Games link, the title with a pin button, a speaker button, and an information button, a line that says what to do, a row of four icons for One constellation, Daily, North sky, and South sky with One constellation chosen and its name under the row, and a wide button that starts Orion.", "The Star by Star start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Star by Star

1. Press **Start with Orion**, or the name of whichever constellation is offered. The next one offered is the next you have not found.
2. Type the line under the sky, its capitals and its punctuation too. Each right key lifts the firework.
3. The line's last key bursts it, and its star stays. The next line is ready at once.
4. After the last line, look at the figure for as long as you like, up to 14 seconds, or about 6 in a night. Press <kbd>Enter</kbd> or **Go on** for the round's last screen.

There is no clock, and nothing can be lost.

### The day's constellation

**Daily** is one constellation a day, the same for everyone. It changes at midnight UTC, and in it a word waits until it is right, whatever your settings are.{% if site.accounts.enabled %} Signed in, your first whole telling of the day goes on [its board](/leaderboards/games/?board=starbystar-daily), if [Post my runs to the boards](/you/account/#post-runs) is on. The most clear stars come first, and then the shorter time. Any telling after the first is practice.{% endif %}

### A night's sky

**North sky** and **South sky** run from nightfall to dawn, in five minutes of typing. You type the constellations that are up tonight, one after another, and the ones that set first come first. Each stands as it truly does at that hour, so in the south Orion is on his head. The bar above the sky shows the time of night, by the sun. The night waits while you look at a finished figure.

The northern sky is seen from halfway between the equator and the pole, about as far north as Madrid or New York, and the southern from about as far south as Cape Town or Sydney. The date is your device's.

Dawn ends the night. A figure half made keeps its stars for the score, but only a whole one goes on the chart.

### Clear stars and haze

You type and correct as in a test, by your own [settings for mistakes](/guide/mistakes/). A line with no wrong key leaves a clear star. A line with a wrong key leaves its star in haze, thicker with more of them, even if you put it right. To clear a star, type the constellation again. Your chart keeps the most stars you have had clear in one telling.

A star's size never depends on your typing. It is the star's true brightness.

### The chart of the sky

Under the start screen, and under the round's last screen, is a chart of all {{ starStories.all }} constellations in two maps, north and south. The ones you have found stand out with their pictures. The rest are faint. {{ starStories.stories.length }} have a story to type so far. Press one on the chart to type it. The list under the chart holds some you have found and the next three, and **All** opens the rest.

The places and the brightness of the stars come from the records of Wikidata, which are in the public domain. The lines that join them and the pictures were drawn for this game. The fine dust around the stars is only dust.

### How Star by Star is scored

In **One constellation** and **Daily** the score is your speed, from the first key to the last star. The time you spend looking at the figure is not counted. Your best over every constellation is the mode's personal best, and the list under the chart keeps your best in each.

In a night the score is the number of stars you place, and the north and the south each keep a best.

### Where the stories come from

Each line was written from a page that was opened and read, and was then checked against that page a second time.

| Constellation | Stars | Read in |
|---|---|---|
{% for s in starStories.stories %}| {{ s.name }} | {{ s.stars }} | {% for w in s.works %}{{ w.title }}{% if not loop.last %}; {% endif %}{% endfor %} |
{% endfor %}

### Star by Star with less motion, or by ear

When your device asks for less motion, or [Motion](/settings/accessibility/#pref-motion) is off, no firework flies: the star appears in its place, and the figure is simply there at the end. A screen reader says each line as it comes, and the constellation's name and last sentence when it is whole, so the game can be played by ear.

{% if site.gameSounds %}The sounds are few and low: a lift, a small note after each word, and a bell for each star, lower for a bright one. They start on. The speaker button on the start screen, and **Game sounds** in the pause menu, turn them off.{% endif %}

### What Star by Star saves and counts

For each constellation you finish, your profile keeps your best speed, the most stars you had clear, and how many times you finished it. A round you end early keeps no constellation. A kept round counts as [every game's does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed.

[World by World](/guide/world-by-world/) tells the stories of the Sun, the planets, and their moons in the same way.
