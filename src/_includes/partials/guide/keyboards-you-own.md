## Keyboards you own

{% if site.quarters.on %}A keyboard you own sits on the desk in your room, and it gives{% else %}A keyboard you own gives{% endif %} its look to the keyboard under your typing text. It is never worn in your picture: the gorilla always holds the G board. Every keyboard is bought with GuerillaCoin or earned by practice, and anyone can have any of them.

### How you get one

The [Shop](/guide/supply-depot/) sells whole keyboards and the parts of a keyboard, at {{ quartersGuide.prices.standard }}, {{ quartersGuide.prices.rare }} or {{ quartersGuide.prices.unique }} coins by grade. What you buy goes to [your items](/guide/your-cache/), where {% if site.quarters.on %}**Put on your desk** places it and **Take off your desk** clears the desk.{% else %}a whole keyboard has **Use it**, which makes it the one you type on, and **Stop using it**, which puts the plain keyboard back.{% endif %} A part has **Fit it on the workbench** instead, which opens [the workbench](/guide/the-workbench/) at that part. The Shop also has {{ keyboardsGuide.earnedCount }} keyboard things that are earned and never sold. They wait on the shelf named **Earned, never sold**, with how to earn them:

{% for e in keyboardsGuide.earned %}- {{ e.name }}, for {{ e.how }}
{% endfor %}
{% guideChart "Keyboard things in each group", keyboardsGuide.groups | chartRows("name", "count"), "things", "Group" %}

The chart counts the {{ keyboardsGuide.earnedCount }} earned things with the rest. Of the Unique keyboards, {{ keyboardsGuide.alive }} have something alive in them: lights that follow the time of day on your own clock, a typewriter whose carriage moves as you type and returns with a soft bell when Sound is on, and a board whose edge light beats with the rhythm of your keys.

### {% if site.quarters.on %}The desk{% else %}The keyboard in use{% endif %}

{% if site.quarters.on %}The desk's **Keyboard** place opens in the Bungalow, the third step of your [room](/guide/your-quarters/). It holds one keyboard you own. Its **Build your keyboard** opens [the workbench](/guide/the-workbench/).{% else %}A whole keyboard you buy arrives as a build of its own in the workbench, and one build is in use at a time. **Build your keyboard**, in [Settings](/settings/keyboard/) and in the Keyboards part of the Shop, opens [the workbench](/guide/the-workbench/).{% endif %}

### Where it shows

A keyboard {% if site.quarters.on %}on your desk{% else %}in use{% endif %} shows in these places.

{% if site.quarters.on %}- On the desk in your room.
{% else %}{% endif %}- Under your typing text, in its own form and colors: a split keyboard is split, and a full size one has its number pad. The keys keep the layout you type on, whatever it is: QWERTY, Dvorak, Colemak or any other the site offers. On a phone, only its typing keys are drawn, so the letters stay large enough to read.
- In the workbench, and in the picture you save there, with its cable, wrist rest and mat.
- In the key map in [Stats](/stats/), which takes the form, the caps and the case only, so its colors still mean what they did.
{% if site.accounts.enabled %}- On your [public page](/you/page/), on its own card, with its cable, wrist rest and mat, while **Show my keyboard** is on.
{% endif %}
[Use the plain keyboard](/settings/keyboard/#pref-plainKeyboard), in Settings, turns the {% if site.quarters.on %}desk {% else %}{% endif %}keyboard off for the keyboard under your typing text and the key map. A part your build wears comes first, then its board, then the plain keyboard.

### Marks a keyboard earns

A keyboard's sheet, in [Your items](/you/items/), says how long you have typed on it while it was the one {% if site.quarters.on %}on your desk{% else %}in use{% endif %}, and marks {{ boardMarks | join(", ") | replace(", 100", " and 100") }} hours. A mark is earned by typing alone. It pays nothing and is never lost, and a keyboard you sell back keeps its hours in case you buy it again. The time is counted from December 2026 on.

### Parts you own

A keyboard you own gives its parts to every build in the workbench. If you own "Keycaps, olive and sand", any build can wear olive caps. A whole keyboard, such as the 75 percent, is a board and not a part: any build can be made on it.
