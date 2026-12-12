<h2 id="rule-levels">Rule levels</h2>

A test is typed at one of five rule levels: Standard, Assisted, Strict, Expert, and Master. Each level keeps its own personal bests, so a best set with help is never compared with one set without.

### The five levels

| Level | What it means |
|---|---|
{% for l in ruleLevels %}| {{ l.name }} | {{ l.note }} |
{% endfor %}
Expert and Master fail a test that breaks their rule. See [Difficulty and minimums](/guide/difficulty-and-minimums/). Strict is [Opposite-hand Shift](/settings/typing-test/#pref-oppositeShift). Assisted is any of the [assists](/guide/assists/).

### Which level a test has

You do not pick the level apart from the rules. The rules make it, and the first line that fits decides.

1. If any assist is on, the test is **Assisted**, whatever else is set.
2. If Difficulty is Expert or Master, the test is that level.
3. If Opposite-hand Shift is on, the test is **Strict**.
4. Otherwise the test is **Standard**.

[Ignore capitalization](/settings/typing-test/#pref-ignoreCapitalization) is an assist, so it makes a test Assisted and turns Opposite-hand Shift off. The settings under [Mistakes](/guide/mistakes/), such as Stop on error and Delete on error, change how a mistake is put right and never change the level.

### Choose a level on the test

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "test-rules", "phone", "The Test rules sheet on a phone: a list of Standard, Assisted, Strict, Expert, and Master with a round button beside each, Standard chosen and Assisted dimmed, and a Customize row below.", "The Test rules sheet on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "test-rules", "computer", "The Test rules window on a computer: a list of Standard, Assisted, Strict, Expert, and Master with a round button beside each, Standard chosen and Assisted dimmed, and a Customize row below.", "The Test rules window on a computer." %}
{% endguideTab %}
{% endguideTabs %}

1. Press **Options**, then **Rules**. On a phone, press the name of the test at the top, then **Rules**.
2. Choose a level. Standard, Strict, Expert, and Master each set the rules behind them: they turn every assist off and set Difficulty, and only Strict turns Opposite-hand Shift on.
3. Close the window. The test starts again, with the same words if it had not begun.

Assisted cannot be chosen here. It stays dimmed until an assist is on, because which assist you want is yours to say. **Customize** opens Settings at Typing test, where you turn one on.

### Choose a level in Settings

**[Level](/settings/typing-test/#pref-ruleLevel)**, the first row of Rules in [Typing test](/settings/typing-test/), is the same choice. When you change a rule below it, the level moves to match.

### Where a level applies

Expert and Master count only where difficulty applies: in a test, and in the practice you add under **Also in practice**. In other practice the window says how the run is typed, for example that a lesson is typed as Standard. See [Difficulty and minimums](/guide/difficulty-and-minimums/#where-difficulty-and-the-minimums-apply).

### What a level changes about your bests

A personal best is kept for each setup of a test: its length, its word list, punctuation and numbers, British spelling, its rule level, and your keyboard layout. A change of level is a change of setup, so the new level starts its own best. The results card and your history name the level when it is not Standard. See [Personal bests](/guide/personal-bests/) and [Runs that set no best](/guide/runs-that-set-no-best/).
