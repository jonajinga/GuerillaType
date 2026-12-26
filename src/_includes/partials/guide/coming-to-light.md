## Coming to Light

[Coming to Light](/practice/coming-to-light/) tells the true story of a picture, a line for each of its parts. As you type, the picture comes up out of blank paper. It trains you to type whole sentences steadily.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-comingtolight", "phone", "The Coming to Light start screen on a phone: a Games link, the title with a pin button, a speaker button, and an information button, a line that says what to do, tabs for One picture and Daily, a row of three small drawings with Both together chosen and its name under the row, and a wide button that starts a picture.", "The Coming to Light start screen, on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-comingtolight", "computer", "The Coming to Light start screen on a computer: a Games link, the title with a pin button, a speaker button, and an information button, a line that says what to do, tabs for One picture and Daily, a row of three small drawings with Both together chosen and its name under the row, and a wide button that starts a picture.", "The Coming to Light start screen, on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Coming to Light

1. Press the button that starts with a picture's name, or choose another picture under it. **Show all** opens the rest of the list. The next one offered is the next you have not typed.
2. Type the line under the picture, its capitals and its punctuation too. The part it speaks of comes up as you type.
3. The line's last key finishes its part. The next line is ready at once.
4. After the last line the whole picture stands clear, for as long as you like. Press <kbd>Enter</kbd> or **Go on** for the round's last screen.

There is no clock, and nothing can be lost.

### Three ways a picture takes shape

The three drawings on the start screen choose how the picture comes up. The choice changes no rule and no score.

| Way | What you see |
|---|---|
| **Both together** | A pale print from the first key, and each part in color with its own line. |
| **The darkroom** | The whole picture at once, its dark parts first, a little more with each line. |
| **Part by part** | Each part with its own line, on blank paper. |

### Clear lines and soft ones

You type and correct as in a test, by your own [settings for mistakes](/guide/mistakes/). A line with no wrong key leaves its part sharp. A line with a wrong key leaves it soft, even if you put it right. At the end the whole picture is sharp either way, unless you ask for the blur to stay, and the round's last screen says how many lines were clear. Your profile keeps the most you have had clear in one telling.

### Keep mistakes blurred

**Keep mistakes blurred**, under the three drawings, starts off. Turn it on, and the parts of the lines with a wrong key stay soft when the story is told. The words under the picture say how many words are left to put right.

- **Correct** brings each word back in its sentence. Type it, and its part grows clear. With the last one, so does the whole picture.
- **See it clear** shows the whole picture at once, without that.

A word is one to correct if a wrong key was pressed in it, even if you put it right as you went. Your score, your best, and the day's result are settled before you go back, and going back changes none of them.

### The whole picture, at the end

**Full screen** shows the picture alone, with its credit and a link to its own page.{% if pictureLibrary.on %} **Use as my background** puts it behind the pages of the site, as [Picture behind the page](/guide/background-pictures/) does.{% endif %}

### The day's picture

**Daily** is one picture a day, the same for everyone. It changes at midnight UTC. [Today](/today/) names it under the day's picks.

### How Coming to Light is scored

The score is your speed, from the first key to the last. The time you spend looking at the picture is not counted. One picture and Daily each keep a best, and the list under the start screen keeps your best in each picture.

### Where the pictures and their stories come from

Each line was written from a page that was opened and read, and was then checked against that page by a second reader.

| Picture | From | Read in |
|---|---|---|
{% for s in lightStories.stories %}| [{{ s.name }}]({{ s.page }}) | {{ s.holder }} | {% for w in s.works %}[{{ w.title }}]({{ w.url }}){% if not loop.last %}; {% endif %}{% endfor %} |
{% endfor %}

### Coming to Light with less motion, or by ear

When your device asks for less motion, or [Motion](/settings/accessibility/#pref-motion) is off, a part does not fade in: it is there when its line is done. A screen reader says each line as it comes, and names the picture at the end.

{% if site.gameSounds %}The sounds are few and low: one as the paper goes into its tray, a drop after each word, and two notes for a clear line. They start on. The speaker button on the start screen, and **Game sounds** in the pause menu, turn them off.{% endif %}

### What Coming to Light saves and counts

For each picture you finish, your profile keeps your best speed, the most lines you had clear, and how many times you finished it. A round you end early keeps no picture. A kept round counts as [every game's does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed.

On a phone, or when your browser asks to save data, a smaller copy of the picture is used.
