## The hand guide

The hand guide draws two hands under the text and lights the finger that types the next key. It is there to teach where your fingers belong, and it shows in the first lessons unless you choose otherwise.

### What the hand guide shows

Two hands are drawn from above, palms down. The finger for the next key is lit, and it moves from where it rests on the home row toward the key. When you type the key, the next finger starts again from its rest. The finger for each key follows the keyboard layout you chose. On Dvorak the letters sit in other places, and the hands rest on the same home keys.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "hand-guide", "phone", "Two hands drawn side by side, the left index finger lit and the letter f above it.", "The hand guide in the first lesson, on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "hand-guide", "computer", "Two hands drawn side by side, the left index finger lit and the letter f above it.", "The hand guide in the first lesson, on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### Where the hand guide shows

By default it shows in the lessons that teach where the keys are:

{% for s in lessonStages %}{% if s.chip in ["home", "rows", "key", "alphabet", "digit", "reach"] %}- Stage {{ s.num }}, {{ s.name }}
{% endif %}{% endfor %}
Later lessons are about words and speed, and the guide stays out of the way. In these lessons the [on-screen keyboard](/guide/on-screen-keyboard/) shows above the hands, so you can see where each key is. It labels the keys the lessons have taught so far, and the rest are blank; turn on **On-screen keyboard** in Settings to see every label. In any other test the hands show with or without it.

### The card before a new key

The first lesson opens on a card called **Where your hands go**. It says which keys your fingers rest on, how to find F and J by their bumps, to keep your thumbs over Space, and which finger types the lesson's key. A picture of the keyboard outlines the home keys and fills in the new one.

Every lesson that brings in a new key opens on a card like it, with the new key and its finger. Press **Start** to begin. You can also type: the card closes, and your letter counts. The card shows until you have passed the lesson, once each time you open it, and a restart goes straight to the text.

### Choosing when it shows

**[Hand guide](/settings/keyboard/#pref-handGuide)**, in Settings under Keyboard, has three choices.

| Choice | What it does |
| --- | --- |
| In the lessons that teach the keys | Shows the hands, the keyboard and the cards in the stages above. This is how it starts. |
| In every test | Shows the hands in every test, and the keyboard and the cards in those lessons. |
| Off | Shows no hands and no cards, and leaves the keyboard to its own setting. |

### If you ask for less motion

When your device asks for reduced motion, the finger does not move. It is lit where it rests, and the key it types is named above it.

### Reading the keys without the picture

A lesson that teaches keys lists them under its title, with the finger for each, so a screen reader hears the keys and their fingers whether or not the hands show.
