## Off the Earth

[Off the Earth](/practice/off-the-earth/) tells the story of people in space, a line for each event, and each line brings its scene. The first chapter goes from the first satellite, in 1957, to the last flight before the Moon landing, in 1969. It trains you to type whole sentences steadily.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-offtheearth", "phone", "The Off the Earth start screen on a phone: a Games link, the title with a pin button, a speaker button, and an information button, a line that says what to do, and a wide Start button.", "The Off the Earth start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-offtheearth", "computer", "The Off the Earth start screen on a computer: a Games link, the title with a pin button, a speaker button, and an information button, a line that says what to do, and a wide Start button.", "The Off the Earth start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Off the Earth

1. Press **Start**, and type the line under the picture, its capitals and its punctuation too.
2. The scene comes as you type, with its date above it. The line at the foot of the picture has the years, and a mark for each event.
3. After the last line, look for as long as you like, up to 14 seconds. Press <kbd>Enter</kbd> or **Go on** for the round's last screen.

You type and correct as in a test, by your own [settings for mistakes](/guide/mistakes/). A line with a wrong key leaves its scene in haze. There is no clock, and nothing can be lost. The score is your speed from the first key to the last.

### The line for those who died

One line stands for the people who died in flight, or in training for it, in those years. Each has a light and a name. While you type it no key makes a sound, a wrong key does nothing, and neither its letters nor its time are in your score. The next line waits a few seconds, until every name has been seen.

### The people it names, and where

Everyone here is in the public record, and is named for what they did. Each name leads to a page of NASA's that has it.

| Name | For |
|---|---|
{% for p in earthStories[0].people %}| [{{ p.name }}]({{ p.work.url }}) | {{ p.for }} |
{% endfor %}

Those who did not come home:

| Name | Day |
|---|---|
{% for p in earthStories[0].remembered %}| [{{ p.name }}]({{ p.work.url }}) | {{ p.day }} |
{% endfor %}

### How the pictures are made

Every picture was made for this game. The craft and the people are solids, worked out by a small tool and lit by one Sun. The people are figures and not likenesses. The shapes of the craft were read in the sources. No page gives the colors of the Soviet hulls or of the dogs' coats, so I chose them.

The ground of the Moon is drawn from its measured heights, near the places the crews flew over, and its tones are painted. The Earth's seas, lands, and clouds are made up. Nothing is to scale.

### Where the lines of Off the Earth come from

Each line was written from a page that was opened and read, and was then checked against that page by a reader who had not written it. They are {% for w in earthStories[0].works %}[{{ w.title }}]({{ w.url }}){% if loop.revindex == 2 %}, and {% elif not loop.last %}, {% endif %}{% endfor %}.

### Off the Earth with less motion, or by ear

When your device asks for less motion, or [Motion](/settings/accessibility/#pref-motion) is off, each scene stands still and is there at once. A screen reader says each line as it comes, and all the names at the line for those who died.

{% if site.gameSounds %}The sounds are few and low: a small note after each word, and a soft chord for each line. They start on. The speaker button on the start screen, and **Game sounds** in the pause menu, turn them off.{% endif %}

[World by World](/guide/world-by-world/) tells the stories of the Sun, the planets, and their moons in the same way.
