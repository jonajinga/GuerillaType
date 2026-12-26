<h2 id="supply-depot">Shop</h2>

The [Shop](/you/shop/), in You, is where your GuerillaCoin buys gear for your picture and {% if site.quarters.on %}things for your room{% else %}keyboards{% endif %}. Nothing it sells changes how the site works.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "depot", "phone", "The Shop on a phone: your character, your coins, and the first shelf of items with their prices.", "The Shop on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "depot", "computer", "The Shop on a computer: your character at the left, the shelves at the right.", "The Shop on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What the Shop costs and when it sells

Standard gear costs {{ depotPrices.standard | num }} coins, Rare gear {{ depotPrices.rare | num }}, and Unique gear {{ depotPrices.unique | num }}. Holiday gear is sold only in its season, such as Thanksgiving week or December 1 to 26, and comes back every year. The Shop shows only what is for sale, so what you own is in [Your items](/guide/your-cache/).

### How the Shop is laid out

The Shop opens on your character and your coins, with a switch for its parts: {% if site.quarters.on %}You, Typing, Keyboards, or Room{% else %}You, Typing, or Keyboards{% endif %}. Every shelf in a part is open and shows its first items, each with its picture, its grade, and its price. An item you cannot buy yet says how many more coins it takes. A shelf moves sideways on a phone. **All**, with the number on the shelf, shows the rest in place.

- **You** holds Head, Face, Neck, Back, Flag, Country flags, Looks, Frame, Bandana, Background, and Nameplate.
- **Typing** holds Cursor and Effects.
- **Keyboards** holds whole keyboards {% if site.quarters.on %}for your desk{% else %}to use{% endif %} and the parts of a keyboard: keycaps, cases, artisan keys, cables, wrist rests, profiles, voices, lights, and mats, which any build in the workbench can wear.
{% if site.quarters.on %}- **Room** holds Furniture, Walls and floors, Outside, Pets, Kinds and styles, and Art frames.
{% endif %}
A part starts with **Within your coins**, a mix of what you can buy now, and then what is in season. It ends with **Earned, never sold**.

### How to find something in the Shop

- **Show** narrows the shelves to what is within your coins, to one grade, or to holiday gear, with when each holiday's gear is sold.
- **Find by name** looks through every part at once. Type a word of the name, or a country.

### How to buy an item

Press an item and one sheet opens, the same sheet wherever you press a thing: the item large, its name, its grade, its price, and a line on where it goes. Buy spends the coins at once, and the thing leaves the shelf and goes to your items.

### Trying things on

**Try on** shows an item on your character, over what you wear. **Keep it on** leaves it on the picture at the top of the Shop, so you can try more with it: a hat, then a frame, then a flag. Under the picture, **Trying on** lists what is on it, what it comes to, and the coins you would have left, with one button that buys all of it and one that takes it all off. Once you have bought it, **Wear them** puts it on. Nothing you wear changes until then, and what you try is forgotten when you leave the page.

What a picture cannot wear is shown another way. A cursor moves along a line of words, a personal best effect plays once, a background goes behind your picture, and a nameplate takes your own rank and name. A keyboard's part shows on the keyboard you use, its lights shine, and **Hear it** sounds a voice while Sound is on.

### What else the Shop sells for your picture

Besides what your picture wears, the Shop sells backgrounds for the head of the You page, cursors for the typing test, nameplates for your name, and personal best effects, which play once on the results card when you set a new best.

### Keyboards with something alive in them

Of the Unique keyboards, {{ keyboardsGuide.alive }} have something alive in them: lights that follow the time of day on your own clock, a typewriter whose carriage moves as you type and returns at the end of a line with a soft bell when Sound is on, and a board whose edge light beats with the rhythm of your keys. {% if site.quarters.on %}Put one on your desk{% else %}Use one{% endif %}, and it plays in the workbench and, with Effects on, under the typing text. The Keyboards part also has Build your keyboard, which opens the [workbench](/keyboard/).

### What the Shop does not sell

Some things are earned and never sold. They wait on the last shelf of each part, **Earned, never sold**, with how to earn them, and [Gear you earn](/guide/gear-you-earn/) lists them. [Country flags](/guide/country-flags/) has its own shelf, and [Selling back](/guide/selling-back/) tells how to return an item for coins.
