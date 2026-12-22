<h2 id="supply-depot">Shop</h2>

The [Shop](/you/shop/), in You, is where your GuerillaCoin buys gear for your picture and {% if site.quarters.on %}things for your room{% else %}keyboards{% endif %}. Nothing it sells changes how the site works.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "depot", "phone", "The Shop on a phone: your character, your coins, and the shelves under the switch.", "The Shop on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "depot", "computer", "The Shop on a computer: your character at the left, the shelves at the right.", "The Shop on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What the Shop costs and when it sells

Standard gear costs {{ depotPrices.standard | num }} coins, Rare gear {{ depotPrices.rare | num }}, and Unique gear {{ depotPrices.unique | num }}. Holiday gear is sold only in its season, such as Thanksgiving week or December 1 to 26. The Shop shows only what is for sale, so what you own is in [Your items](/guide/your-cache/).

### How the Shop is laid out

The Shop opens on your character, with a switch at the top: {% if site.quarters.on %}You, Keyboards, or Room{% else %}You or Keyboards{% endif %}. Each part has its groups, in the same order in the Shop, in your items{% if site.quarters.on %}{% if site.accounts.enabled %}, in Trades{% endif %} and in your room{% else %}{% if site.accounts.enabled %} and in Trades{% endif %}{% endif %}.

- **You** holds Head, Face, Neck, Back, Flag and Looks; Your picture holds Frame, Bandana, Background and Nameplate; Typing holds Cursor and Effects.
- **Keyboards** holds whole keyboards {% if site.quarters.on %}for your desk{% else %}to use{% endif %} and the parts of a keyboard: keycaps, cases, artisan keys, cables, wrist rests, profiles, voices, lights and desk mats, which any build in the workbench can wear.
{% if site.quarters.on %}- **Room** holds Furniture, Walls and floors, Outside, Pets, Kinds and styles, and Art frames.
{% endif %}
A shelf with nothing for sale yet is not shown. Open a shelf to see its row of items, and See all for the whole grid and what is not on sale today.

### How to buy an item

Press an item and one sheet opens, the same sheet wherever you press a thing: the item large, its name, its grade, its price, and a line on where it goes. Try on shows an item on your character, and nothing is saved until you buy it. Buy spends the coins at once, and the thing leaves the shelf and goes to your items.

### What else the Shop sells for your picture

Besides what your picture wears, the Shop sells backgrounds for the head of the You page, cursors for the typing test, nameplates for your name, and personal best effects, which play once on the results card when you set a new best.

### Keyboards with something alive in them

Of the Unique keyboards, {{ keyboardsGuide.alive }} have something alive in them: lights that follow the time of day on your own clock, a typewriter whose carriage moves as you type and returns at the end of a line with a soft bell when Sound is on, and a board whose edge light beats with the rhythm of your keys. {% if site.quarters.on %}Put one on your desk{% else %}Use one{% endif %}, and it plays in the workbench and, with Effects on, under the typing text. The Keyboards part also has Build your keyboard, which opens the [workbench](/keyboard/).

### What the Shop does not sell

Some things are earned and never sold. They wait under See all with how to earn them, and [Gear you earn](/guide/gear-you-earn/) lists them. [Country flags](/guide/country-flags/) has its own shelf, and [Selling back](/guide/selling-back/) tells how to return an item for coins.
