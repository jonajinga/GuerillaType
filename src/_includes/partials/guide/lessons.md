## Lessons

{# Counted from the course (src/_data/lessons.js, engine/course.js), so the numbers stay true as lessons come and go. #}The course's {{ lessons.length | num }} lessons, in {{ modeLists.lessons.groups.length }} stages, take you from one-key home-row drills to fluent typing across the full keyboard, then on through numbers, symbols, reading, prose, poetry, and speeches.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "lessons", "phone", "The lessons page on a phone: the Course and Training switch, the next lesson with its Type button, and the start of the course list.", "The lessons page on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "lessons", "computer", "The lessons page on a computer: the Course and Training switch and the next lesson with its Type button.", "The lessons page on a computer." %}
{% endguideTab %}
{% endguideTabs %}

Every lesson uses only the keys the course has taught before it, or the one or two it is there to teach. Words come either from a filtered dictionary (every letter must be in the lesson's key set) or, for very small key sets, groupings of the lesson's keys, weighted toward the keys you miss. The pair lessons use real words that hold the pairs they name. Later lessons are set texts. A lesson counts as passed at {{ course.passAcc }}% accuracy, at a speed that starts at {{ course.passWpm }} wpm on the home row and rises stage by stage to {{ course.passWpmLast }} wpm in the last; the practice page names each lesson's speed under its text. Nothing is locked: every lesson opens whenever you like.

**Reviews.** After every fifth lesson of the course comes a short review, built when you type it from the keys taught so far, with more of the ones you miss most. It is practice: it passes no lesson and counts toward no stage. A lesson you did not pass comes back the next day: the lessons page marks it **Review** and offers it before your next lesson.

The [lessons page](/lessons/) offers two ways to learn: **Course**, these lessons, and **Training**, which builds each lesson from your own letters, as [letters](#letters-mode) does. Training's page draws your keyboard with each letter as the focus letter, unlocked with its confidence, or still locked, and **Start training** begins a lesson. You can switch between them at any time and lose neither; both count toward your stats, XP and daily goal alike.

How the course runs:

1. **Home row:** one key at a time, then the whole home row, then the most common letters above it.
2. **Top and bottom rows:** the rest of the letters, a hand at a time.
3. **Shift and basic marks:** capitals, then the comma, period, apostrophe, hyphen, and the other marks of a sentence.
4. **Each letter, each number key, reaches, and letters that look alike.**
5. **Letter pairs, common words, phrases,** and speed builders.
6. **Capitals, punctuation, numbers, and symbols** in whole sentences, then the symbols of everyday writing: prices, dates, scores, and notes.
7. **Reading passages, prose, poetry, speeches, historical documents, and specialized formats**, ending in a mastery stage.

The [lessons page](/lessons/) opens on your **next lesson**, the first in the course you have not passed, with Start, or on a lesson due for review. Under it is **The course**, its stages folded under their names: each row shows its count of lessons, or how many you have passed, and a dot marks the stage you are in. Press a stage to open its lessons. The stage of your next lesson starts open, and a search or a filter opens every stage it finds; you can search the lessons and filter them by stage, text, difficulty and progress. The information button beside the page's title says what each stage teaches.

{% if held.handGuide %}In the lessons that teach where the keys are (the home row, the other rows, the single keys, each letter and digit, and the reach drills), two hands under the text show which finger types the next key. The **hand guide** is described under Settings, Keyboard; it can show in every test, or not at all.{% endif %}
