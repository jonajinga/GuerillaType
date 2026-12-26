## World by World

[World by World](/practice/world-by-world/) tells the story of a world, and each line brings a part of it out of the dark: its clouds, its rings, a moon, or a craft on its way past. {{ worldStories.length }} worlds have a story so far. It trains you to type whole sentences steadily.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-worldbyworld", "phone", "The World by World start screen on a phone: a Games link, the title with a pin button, a speaker button, and an information button, a line that says what to do, and a wide button that starts the Sun.", "The World by World start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-worldbyworld", "computer", "The World by World start screen on a computer: a Games link, the title with a pin button, a speaker button, and an information button, a line that says what to do, and a wide button that starts the Sun.", "The World by World start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in World by World

1. Press **Start with the Sun**, or the name of whichever world is offered. The next one offered is the next you have not found.
2. Type the line under the sky, its capitals and its punctuation too. Its part of the world comes as you type.
3. The line's last key finishes that part. The next line is ready at once.
4. After the last line, look at the world for as long as you like, up to 14 seconds. Press <kbd>Enter</kbd> or **Go on** for the round's last screen.

There is no clock, and nothing can be lost. The score is your speed from the first key to the last.

### Clear lines and haze

You type and correct as in a test, by your own [settings for mistakes](/guide/mistakes/). A line with a wrong key leaves its part of the world in haze, even if you put it right. To clear it, type the story again. Your profile keeps the most lines you have had clear in one telling.

### The worlds under the start screen

The worlds stand in groups. Press a group to open it. Each world has a picture there. One you have typed to the end shows itself, with the lines you had clear and your best speed. The rest are dark. Press any of them to type it.

### What is to scale, and what is not

The rings of Saturn, Uranus, and Neptune are where they are, and so are the plains of the Moon and the great canyon of Mars. Uranus has thirteen rings, and nine are drawn, wider than they are. The lands of Earth are drawn roughly. The dot beside the Sun is Earth at its true size against it, and the row of thirty Earths under the Moon is true too. Six of the great moons have stories of their own, with their planet in the sky behind them, smaller than it would look from there. In the planets' stories the moons are drawn larger and closer than they are, so that they can be seen, but the farther ones go round more slowly, as they do. Under its clouds, Venus has the orange that radar maps are given. The Sun is drawn in gold, as a camera's filter shows it. To the eye it is white. Never look at it.

The pictures were drawn for this game.

### The long way out

The last story goes from the Sun to Pluto with the light, and each line is a stop. The strip at the foot has the worlds at their average distances from the Sun, to scale, so the near ones crowd together. When the last line is typed, all ten stand in a row, which is not to scale.

### Walks on the Moon

After the long way out come six walks on the Moon: its seas, its craters, its mountains, the landing places, the poles, and the far side. Each line brings a new piece of ground, and the light goes over it as you type. The small Moon in the corner shows where you are. A gold ring marks the spot where a craft came down. At the end the whole Moon has a mark for each place you came to: full for a clear line, and a ring for the others.

The heights of the ground are measured, by a laser on a craft of NASA's, and the shadows are worked out from them. The tones of the seas and the bright rays are painted by eye. The Sun is put where it shows the ground best.

### Where the lines come from

Each line was written from a page that was opened and read, and was then checked against that page a second time.

| World | Lines | Read in |
|---|---|---|
{% for s in worldStories %}| {{ s.name }} | {{ s.lines }} | {% for w in s.works %}{{ w.title }}{% if not loop.last %}; {% endif %}{% endfor %} |
{% endfor %}

### World by World with less motion, or by ear

When your device asks for less motion, or [Motion](/settings/accessibility/#pref-motion) is off, nothing moves: each part is simply there when its line is typed. A screen reader says each line as it comes, and the world's name when it is whole, so the game can be played by ear.

{% if site.gameSounds %}The sounds are few and low: a small note after each word, and a soft chord for each line. They start on. The speaker button on the start screen, and **Game sounds** in the pause menu, turn them off.{% endif %}

[Star by Star](/guide/star-by-star/) tells the stories of the constellations in the same way, and [Off the Earth](/guide/off-the-earth/) the story of people in space.
