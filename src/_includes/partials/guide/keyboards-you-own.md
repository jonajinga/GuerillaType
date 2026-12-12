## Keyboards you own

A keyboard you own sits on the desk in your quarters, and it gives its look to the keyboard under your typing text. It is never worn in your picture: the gorilla always holds the G board. Every keyboard is bought with GuerillaCoin or earned by practice, and anyone can have any of them.

### How you get one

The [Supply Depot](/guide/supply-depot/) sells whole keyboards and the parts of a keyboard, at {{ quartersGuide.prices.standard }}, {{ quartersGuide.prices.rare }} or {{ quartersGuide.prices.unique }} coins by grade. What you buy goes to [your cache](/guide/your-cache/), where **Put on your desk** places it and **Take off your desk** clears the desk. The Depot also has {{ keyboardsGuide.earnedCount }} keyboard things that are earned and never sold. They wait under See all with how to earn them:

{% for e in keyboardsGuide.earned %}- {{ e.name }}, for {{ e.how }}
{% endfor %}
{% guideChart "Keyboard things in each group", keyboardsGuide.groups | chartRows("name", "count"), "things", "Group" %}

The chart counts the {{ keyboardsGuide.earnedCount }} earned things with the rest. Of the Unique keyboards, {{ keyboardsGuide.alive }} have something alive in them: lights that follow the time of day on your own clock, a typewriter whose carriage moves as you type and returns with a soft bell when Sound is on, and a board whose edge light beats with the rhythm of your keys.

### The desk

The desk's **Keyboard** place opens in the Bungalow, the third step of your [quarters](/guide/your-quarters/). It holds one keyboard you own. Its **Build your keyboard** opens [the workbench](/guide/the-workbench/).

### Where it shows

A keyboard on your desk shows in these places.

- On the desk in your quarters.
- Under your typing text, as the colors of the keys and the case. The keys keep the layout you type on, whatever it is: QWERTY, Dvorak, Colemak or any other the site offers.
- In the key map in [Stats](/stats/), which takes the caps and the case only, so its colors still mean what they did.
{% if site.accounts.enabled %}- On your [public page](/you/page/), on its own card, while **Show my keyboard** is on.
{% endif %}
[Use the plain keyboard](/settings/keyboard/#pref-plainKeyboard), in Settings, turns the desk keyboard's colors off for the keyboard under your typing text and the key map. The keyboard you built in the workbench comes first, then the keyboard on your desk, then the plain one.

### Parts you own

A keyboard you own gives its parts to every build in the workbench. If you own "Keycaps, olive and sand", any build can wear olive caps. A whole keyboard's form, such as 75 percent, stays with that keyboard and is not a part.
