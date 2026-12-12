## Kinds and styles

Your quarters come as field quarters, and a kind changes the whole look of them. A style changes the outside of one step of the field quarters. Both are choices of looks, and neither changes what a step asks for.

### The kinds

The field quarters are everyone's. There are {{ quartersGuide.kinds.others }} other kinds, from a treehouse village to a castle keep. Of these, {{ quartersGuide.kinds.sold }} are for sale in the [Supply Depot](/guide/supply-depot/), once each, at {{ quartersGuide.kinds.prices }} coins by grade, and {{ quartersGuide.kinds.earned }} are earned and never sold:

{% for k in quartersGuide.kinds.earnedLines %}- The {{ k.name | lower }}, earned with the achievement {{ k.how }}
{% endfor %}
A kind covers all {{ quartersGuide.stepCount }} steps and gives each step a name of its own. The field quarters go {{ quartersGuide.kinds.fieldSteps | join(", ") }}. Each other kind has its own names for them. Each kind also has its own walls, floor, window and view inside.

### Choosing a kind

Open [Your quarters](/you/quarters/), and from outside press **More**, then **Kind**, followed by the name of your kind. A grid of pictures opens. Press a kind you own to live in it. A kind you do not own shows its price or its achievement, with the way to the Supply Depot. Changing kind keeps every step you have built, so you can try one and go back.

### The styles of the field quarters

Each step of the field quarters has styles of its own, for the outside of that step only. There are {{ quartersGuide.styles.count }} styles. Of these, {{ quartersGuide.styles.sold }} are for sale, and {{ quartersGuide.styles.earned }} is earned: the {{ quartersGuide.styles.earnedLines[0].name | lower }}, earned with the achievement {{ quartersGuide.styles.earnedLines[0].how }}. **Style**, beside Kind in More, opens a step's styles, and "As built" gives you the step's own look back. A style shows only while you live in the field quarters.

### What cannot be sold back

A kind or a style is never sold back, because it shapes the whole of your quarters. Anything earned is never sold back either. [Selling back](/guide/selling-back/) covers what can be.
