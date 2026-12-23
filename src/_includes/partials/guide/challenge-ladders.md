## Challenge ladders

A ladder is one challenge at rising speeds. Each speed is a tier, and you climb the ladder by clearing one tier after another.

### How a ladder works

{% set sp = [] %}{% set named = [] %}{% for r in modeLists.challenges.rows %}{% if r.id == "sp-60" %}{% set sp = (sp.push(r), sp) %}{% for t in r.tiers %}{% if t.name %}{% set named = (named.push(t), named) %}{% endif %}{% endfor %}{% endif %}{% endfor %}{% set s60 = sp[0] %}
Take **Speed, 1 minute**. It asks you to type for 1 minute at the tier's speed or faster, with 95% accuracy. It has {{ s60.tiers.length }} tiers, from {{ s60.tiers[0].wpm }} wpm to {{ s60.tiers[s60.tiers.length - 1].wpm }} wpm. {% for t in named %}{% if loop.last %}and {% endif %}{{ t.name }} ({{ t.wpm }} wpm){% if not loop.last %}, {% endif %}{% endfor %} are tiers with names.

On the [challenges page](/challenges/), a ladder is one row. Press the number of tiers to open them, and press a tier to type it. **Type** opens the first tier you have not cleared, or the last once you have cleared every tier. The row shows how many tiers you have cleared, such as 3/{{ s60.tiers.length }}, with a check when all are cleared, and **Tried** when you have tried a tier and cleared none. A ladder's best is its fastest cleared tier.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "challenge-ladder", "phone", "The ladder Speed, 1 minute opened on a phone: its name, its number of tiers, the tiers as round buttons, some named Bronze, Silver, Gold, Platinum, and Diamond, and a Type button.", "The ladder Speed, 1 minute, on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "challenge-ladder", "computer", "The ladder Speed, 1 minute opened on a computer: its name, its number of tiers, the tiers as round buttons, some named Bronze, Silver, Gold, Platinum, and Diamond, and a Type button.", "The ladder Speed, 1 minute, on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### The families

The ladders come in {{ modeLists.challenges.filters[0].options.length }} families.

{% set byKind = modeLists.challenges.rows | groupby("kindLabel") %}
| Family | Ladders | What it asks |
| --- | --- | --- |
| Speed | {{ byKind["Speed"].length }} | Type for 15 seconds, 30 seconds, 1 minute, or 2 minutes at the tier's speed or faster, with 95% accuracy. |
| Distance | {{ byKind["Distance"].length }} | Type 25, 50, 100, 200, 500, or 1,000 words at the tier's speed or faster, with 95% accuracy. |
| Accuracy | {{ byKind["Accuracy"].length }} | Type 50, 100, or 250 words at 97%, 98%, 99%, or 100% accuracy, at the tier's speed. |
| Endurance | {{ byKind["Endurance"].length }} | Type for 5, 10, 20, 30, or 60 minutes and hold the tier's speed at 96% accuracy. |
| Consistency | {{ byKind["Consistency"].length }} | Type for 1 or 2 minutes at an even speed, word by word, at 70%, 80%, or 90% consistency. |
| No fixing | {{ byKind["No fixing"].length }} | Type 50, 100, or 200 words without Backspace, at 95%, 97%, or 99% accuracy. |
| Stop on error | {{ byKind["Stop on error"].length }} | The cursor stops at every wrong key until it is right. Type 50 or 100 words. |
| Second wind | {{ byKind["Second wind"].length }} | Type for 3, 5, or 10 minutes. Only the second half counts. |
| Languages | {{ byKind["Languages"].length }} | Type 60 seconds of one word list, a ladder for each list. |
| Code | {{ byKind["Code"].length }} | Type 50 tokens of one code list. Not every code list has a ladder. |
| Numbers, symbols and capitals | {{ byKind["Numbers, symbols and capitals"].length }} | Type numbers, punctuation, symbols, or acronyms in capitals, alone. |
| Real texts | {{ byKind["Real texts"].length }} | Type a quote, a poem, a speech, or a pangram, picked at random. |
| Your keys | {{ byKind["Your keys"].length }} | Type 50 words chosen for the keys you type slowest or miss most. |
| Special | {{ byKind["Special"].length }} | Mountain climb, where the words get harder as you climb; Alphabet sprint; Numbers and alphabet; and Code marathon. |

Most challenges draw their words from the word list chosen in the test bar. The Languages, Code, and Numbers, symbols and capitals ladders have lists of their own.

### How a challenge is judged

A run clears a challenge when its speed and its accuracy reach the goal, and, where the challenge has one, its consistency. The results card says "cleared" or "missed" and, when missed, by how much, such as "63 wpm, below the 70 wpm goal".

A challenge runs under its own rules, whatever your settings say. It turns your assists off. No fixing takes Backspace away, Stop on error stops the cursor at a wrong key, and Second wind scores only the second half of the run. Your difficulty and minimums never apply. A run flagged as faster than a person types, or typed with a test modifier on, clears nothing.

### Finding a ladder

**Search challenges** finds a ladder by its name. **Filters** narrow the list by Kind, Length (Under 2 minutes, 2 to 10 minutes, Over 10 minutes), and Progress: Every tier cleared, A tier cleared, Not every tier cleared, or Tried, none cleared. The sort offers Default order; Name, A to Z; Easiest first; Your best first; and Recently played.

### Five to start with

The Learn menu's Challenges group links one of each main kind.

| Menu link | Challenge |
| --- | --- |
| Sprint | Start [Speed, 1 minute, 60 wpm](/practice/?mode=time&duration=60&challenge=sp-60-60). |
| Distance | Start [Distance, 50 words, 40 wpm](/practice/?mode=words&words=50&challenge=ds-50-40). |
| Accuracy | Start [Accuracy, 100 words at 97%, 20 wpm](/practice/?mode=words&words=100&challenge=ac-100-97-20). |
| Stamina | Start [Endurance, 5 minutes, 30 wpm](/practice/?mode=time&duration=300&challenge=nd-5-30). |
| No fixing | Start [No fixing, 100 words at 95%, 30 wpm](/practice/?mode=words&words=100&challenge=nf-100-95-30). |
