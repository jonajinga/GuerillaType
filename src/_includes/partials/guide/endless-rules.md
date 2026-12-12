<h2 id="endless-rules">Endless rules</h2>

An endless run has two rules, **Stop on error** and **Sudden death**, in place of the five rule levels of a test. Each decides what a wrong key does, and each keeps its own best.

{% guideFlow "What a wrong key does" %}
key: You type | a wrong key [strong]
rule: Which rule | is on?
stop: Stop on error: | the cursor holds
fix: Type the right key, | or press Backspace
go: The run goes on
death: Sudden death: | the run ends
card: The card shows | what was right
key -> rule
rule -> stop
rule -> death
stop -> fix
fix -> go
death -> card
- You type a wrong key.
- With Stop on error, the wrong key shows in the cursor's place and the cursor holds.
- You type the right key, or press Backspace and then the right key, and the run goes on.
- With Sudden death, the run ends at once.
- The card shows what was right before that key.
{% endguideFlow %}

### What Stop on error does to a wrong key

A wrong key shows as wrong in the cursor's place, and the cursor does not move. Nothing further goes in until you put it right: type the right key, or press <kbd>Backspace</kbd> and then the right key. A right key is never taken back.

Capitals and accents do not count, so `aland islands` types *Åland Islands*. Each wrong key is a correction, and the card counts them.

### What Sudden death does

Under Sudden death, one wrong key ends the run at once. The run keeps what was right before that key. The card says which key you typed and which was next.

### How an endless run ends

The run has no time limit and no length. Press <kbd>End</kbd> or <kbd>Esc</kbd> when you want to stop, or **End the run** on a phone. <kbd>Tab</kbd> starts the run again.

A minute with no key ends it too, and so does a sprint's last item. The run keeps what you typed right, so it never ends on a mistake.

### Where you choose the rule

Press **Options** in the test bar, then **Rules**, and choose **Stop on error** or **Sudden death**. Stop on error is the start. Each run and its sudden death keep their own best, so a best under one rule is never set against the other.

[Rule levels](/guide/rule-levels/) tells about the five levels a test has. They do not apply to an endless run.
