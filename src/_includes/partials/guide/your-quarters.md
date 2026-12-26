<h2 id="your-quarters">Your room</h2>

Your room is a place of your own that grows in {{ quartersGuide.stepCount }} steps as you practice. You furnish them with things you buy with GuerillaCoin. They are a picture, not a game: nothing in them changes how the site works.

### Going in

Open [Your room](/you/room/) from You. The page opens on your room seen from outside. Press the door to go inside, and press any place in the picture to choose what stands there. **Step outside** takes you back out. **List view**, at the top of the page, shows the same choices as lists. **Hide spots**, under the picture, takes away the dots over the places; each place still opens when you press it.

The first step, the {{ quartersGuide.steps[0].name }}, is yours from your first run. [Building the next step](/guide/building-the-next-step/) says what each later step asks for.

### The five steps

| Step | What it asks for | Trophies on the shelf |
|---|---|---|
{% for s in quartersGuide.steps %}| {{ s.name }} | {% if s.coins %}{{ s.coinsText }} coins, {{ s.needsText | lower }}{% else %}{{ s.coinsText }}{% endif %} | {{ s.trophies }} |
{% endfor %}
A step is never lost. A missed day takes nothing away, and the coins for a step are spent once, when you build it.

### What stands in the room

The room has {{ quartersGuide.places }} places: {{ quartersGuide.placeNames }}. Outside there are {{ quartersGuide.outside }} more: the {{ quartersGuide.outsideNames }}. The Tent opens the desk, floor, lighting, pet's bed, and flooring. The Hut adds the trophy shelf, library shelf, wall, wallpaper, art, and window. The Bungalow adds the keyboard on the desk.

Each place holds one thing you own, apart from Art, which has [a page of its own](/guide/quarters-art/). Things for sale cost {{ quartersGuide.prices.standard }}, {{ quartersGuide.prices.rare }} or {{ quartersGuide.prices.unique }} coins, by grade, in the [Shop](/guide/supply-depot/). What you buy goes to [your items](/guide/your-cache/), and from there you place it. [Arranging a room](/guide/arranging-a-room/) says how.

### What the room shows of your practice

Some of the room is yours without buying a thing.

- The trophy shelf holds your [achievements](/guide/achievements/), as many as your step has room for: {{ quartersGuide.steps[0].trophies }} in the {{ quartersGuide.steps[0].name }} and {{ quartersGuide.steps[4].trophies }} at {{ quartersGuide.steps[4].name }}.
- A calendar marks the days of this month you practiced, from your first run.
- Your picture hangs on the wall from the Hut up.
- From the Hut, your best speeds stand on the shelf beside the trophies, and a ribbon marks your place in the book you are reading.
- From the Bungalow, a board shows today's mission and how many of its tasks are done.
- The desk lamp is lit on a day you typed.

### Who sees your room

{% if site.accounts.enabled %}Signed in, your room reaches your other devices with your profile. Your [public page](/you/page/) shows it, with the first three trophies of the shelf and the book you are reading, until you turn off **Show my room** there. Those two parts also follow Show my achievements and Show my library. A visitor sees the room and its outside as pictures.{% else %}Your room stays in this browser, with your profile, and nobody else sees them.{% endif %}
