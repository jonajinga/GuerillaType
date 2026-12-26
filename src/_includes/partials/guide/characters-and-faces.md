## Characters and faces

Your picture is built from four choices: a character, a cut, a face, and a bandana. The Character, Face, and Bandana tabs on [Your picture](/you/picture/) hold them. This page lists what each tab offers.

### The characters

There are {{ pictureChoices.characters.length }} characters:

{% for c in pictureChoices.characters %}- {{ c.name }}
{% endfor %}
The mascot's ink and paper follow your theme, so every character reads on a light page and a dark one. Only the bandana and the orangutans' warm orange hair keep their color.

### The cut

The gorilla comes in two cuts: **Head**, which suits small pictures, and **Whole mark**, the gorilla carrying the keyboard that makes the letter G. The cut shows under **Cut** on the Character tab. The other characters have the head only, so the Cut choice is hidden for them.

The gorilla's keyboard is always the G board. A keyboard you own never goes on the gorilla;{% if site.quarters.on %} it sits on the desk in your room.{% else %} it dresses the keyboard under your typing text.{% endif %} [Keyboards you own](/guide/keyboards-you-own/) says where it shows instead.

### The faces

The Face tab offers {{ pictureChoices.faces.length }} faces, each drawn on the character's head:

{% for f in pictureChoices.faces %}- {{ f.name }}
{% endfor %}
### The bandana

The Bandana tab offers **The mark's own**, which keeps the ink color, and {% set cols = pictureChoices.bandanas | selectattr("color") %}{{ cols.length }} colors: {% for b in cols %}{% if loop.last %}and {% endif %}{{ b.name | lower }}{% if not loop.last %}, {% endif %}{% endfor %}. Each color is chosen to stand apart from the ink and paper of both themes.{% if site.quarters.on %} The same colors are the collars a pet can wear in your [room](/guide/pets/).{% endif %}

[Your picture](/guide/your-picture/) explains where it shows and who sees it.
