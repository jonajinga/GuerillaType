## Lessons

{# Counted from the course (src/_data/lessons.js, engine/course.js), so the numbers stay true as lessons come and go. #}The course's {{ lessons.length | num }} lessons, in {{ modeLists.lessons.groups.length }} stages, take you from two-key home-row drills to fluent typing across the full keyboard, then on through numbers, symbols, code, prose, poetry, and speeches.

Early lessons use only the keys they have introduced. Words come either from a filtered dictionary (every letter must be in the lesson's key set) or, for very small key sets, synthetic random groupings, weighted toward the keys you miss. Later lessons are fixed text. A lesson counts as cleared at {{ course.passAcc }}% accuracy and {{ course.passWpm }} wpm. Nothing is locked: every lesson opens whenever you like.

The [lessons page](/lessons/) offers two ways to learn: **Course**, these lessons, and **Training**, which builds each lesson from your own letters, as [letters](#letters-mode) does. Training's page draws your keyboard with each letter as the focus letter, unlocked with its confidence, or still locked, and **Start training** begins a lesson. You can switch between them at any time and lose neither; both count toward your stats, XP and daily goal alike.

How the curriculum runs:

1. **Home row:** the foundation. Lessons 1 to 7.
2. **Top and bottom rows:** the rest of the alphabet. Lessons 8 and 9.
3. **Reach, single-key and confusable-letter drills:** one key at a time, then the pairs fingers mix up.
4. **Bigrams, trigrams, common words, and phrases:** the building blocks of real text, then speed builders.
5. **Capitals, punctuation, numbers, and symbols.**
6. **Code:** more than thirty languages and tools.
7. **Prose, poetry, speeches, historical documents, and specialized formats**, ending in a mastery stage.

The [lessons page](/lessons/) opens on your **next lesson**, the first in the course you have not passed, with Start. Under it is the course, stage by stage, each with how many of its lessons you have passed; **All {{ modeLists.lessons.groups.length }} stages** shows the stages past the first five. A stage opens its lessons in **Every lesson**, the list of all of them, where you can search them and filter them by stage, text, difficulty and progress. There each stage is folded under its name and its count of lessons: press it to open it. The stage of your next lesson starts open, and a search or a filter opens every stage it finds. The information button beside the page's title says what each stage teaches.

{% if held.handGuide %}In the lessons that teach where the keys are (the home row, the other rows, the single keys, each letter and digit, and the reach drills), two hands under the text show which finger types the next key. The **hand guide** is described under Settings, Keyboard; it can show in every test, or not at all.{% endif %}
