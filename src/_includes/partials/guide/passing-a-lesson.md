## Passing a lesson

A lesson counts as passed when a run of it reaches the accuracy and the speed the lesson asks for. Passing is a sign that you are ready for the next lesson, and it never opens or closes anything.

### The rule for passing a lesson

A lesson counts as passed at {{ course.passAcc }}% accuracy, at a speed that starts at {{ course.passWpm }} wpm on the home row and rises stage by stage to {{ course.passWpmLast }} wpm in the last; the practice page names each lesson's speed under its text. Nothing is locked: every lesson opens whenever you like.

Accuracy comes first. A run that is short on both is told to slow down, since speed returns once the mistakes stop. The speed each stage asks is in [Course stages](/guide/course-stages/). For why accuracy leads, see [Accuracy before speed](/guide/accuracy-before-speed/).

### What the practice page tells you

Above the text, the page names the lesson, such as "Lesson 1: F key drill". A lesson that drills keys or letter pairs lists them. Under the text, the rule reads "Pass at {{ course.passWpm }} wpm and {{ course.passAcc }}% accuracy." A screen reader reads the keys and their fingers as well.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "lesson-page", "phone", "The first lesson on a phone: the title Lesson 1: F key drill, a line of the letter f, the line Pass at " + course.passWpm + " wpm and " + course.passAcc + "% accuracy, a keyboard with F alone labeled and marked, and two hands with the left index finger lit.", "The first lesson on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "lesson-page", "computer", "The first lesson on a computer: the title Lesson 1: F key drill, two lines of the letter f, the line Pass at " + course.passWpm + " wpm and " + course.passAcc + "% accuracy, and a keyboard with F alone labeled and marked.", "The first lesson on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### How a lesson run is judged

{% guideFlow "How a lesson is passed" %}
start: Type a lesson [strong]
acc: Accuracy {{ course.passAcc }}% | or better?
speed: Speed at the | stage's rule?
fail: Not passed | Try it again
pass: Passed | Best is kept
next: Next lesson | or a review
start -> acc
acc -> speed
acc -> fail
speed -> pass
speed -> fail
pass -> next
fail => start
- You type a lesson.
- The card checks accuracy first. Under {{ course.passAcc }}%, the lesson is not passed.
- With enough accuracy, the card checks your speed against the rule of the lesson's stage.
- A run that misses either one is not passed, and you can type the lesson again.
- A run that meets both passes the lesson, and your best is kept.
- Next lesson opens, or a review when five lessons have gone by.
{% endguideFlow %}

### What the lesson strip says

The strip on the results card says whether the lesson passed, and a line under it says what to do.

| When | What the card says |
| --- | --- |
| The run passed | "Lesson 4 passed", then "Lesson passed. You are ready for the next one." |
| Accuracy was short | "Lesson 4 not passed (aim for {{ course.passAcc }}% at {{ course.passWpm }} wpm)", then "Accuracy was 91%. Slow down until it reaches {{ course.passAcc }}%." |
| Speed was short | The same strip, then "Speed was 10 wpm. Keep your accuracy and aim for {{ course.passWpm }} wpm." |

The numbers are those of your run and of that lesson, and speeds show in your own unit.

### The buttons after a lesson

When a lesson is not passed, the first button is **Try again**. After a pass, the first button is **Next lesson**, and `Enter` presses it. **Repeat** types the same text again, and **New words** draws a fresh one where the lesson has no set passage. After a run that did not pass, the lesson comes first again, and **Next lesson** is still there if you want to move on.

### Where your pass is kept

Passing keeps your fastest passing run of the lesson, and the lessons page shows it beside the lesson. A run that fails keeps nothing there. A run flagged as faster than a person types, which is over {{ site.flagWpm }} wpm, sets no lesson best. Passing lessons earns achievements, including one for each stage you clear. A lesson is practice, so it sets no personal best for a test. See [Runs that set no best](/guide/runs-that-set-no-best/).

### Reviews and missed lessons

After every fifth lesson of the course, the card's first button is **Review** in place of **Next lesson**. A review is a short text built when you type it, from the keys taught so far, with more of the ones you miss most. It passes no lesson and counts toward no stage. When it is done, **Next lesson** follows.

A lesson you missed on an earlier day and have not passed since comes back. The [lessons page](/lessons/) marks it **Review** and puts it in the large card before your next lesson, with the line "You missed it on an earlier day, so try it again first."

### After the last lesson

The large card shows the first lesson of the course you have not passed. When you have passed every lesson, it says "Every lesson passed" and offers **Start training** instead.

### Rules that apply in a lesson

A lesson runs under the way you like to type: your assists and your choices under [Mistakes](/guide/mistakes/) apply as in a test. Difficulty and the minimums apply to lessons only when you add Lessons under **Also in practice**. See [Difficulty and minimums](/guide/difficulty-and-minimums/#where-difficulty-and-the-minimums-apply).

### Going straight to the next lesson

**Auto-advance** skips the card and goes into the next lesson. Turn it on for [Lessons](/settings/after-a-run/#pref-autoAdvance-lesson), in Settings under After a run. The one-line strip still says whether you passed, and a best is recorded only on a pass.
