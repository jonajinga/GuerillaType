## Drills by language

Each language with a 5,000-word list has a page of drills of its own: its commonest letter pairs and groups of letters, and its words by rank. They are made from the language's own word list.

### Which languages have a page

{{ modeLists.drillLanguages.length }} languages have a page: {% for l in modeLists.drillLanguages %}{% if loop.last %}and {% endif %}[{{ l.name }}](/drills/{{ l.code }}/){% if not loop.last %}, {% endif %}{% endfor %}. The [drills page](/drills/) links every one under the list, after "Other languages". A page is titled "Drills in" and the language, such as Drills in French.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "drills-french", "phone", "The page Drills in French on a phone: a search box and Filters button, the count of drills, and the first rows of letter pairs, each with a Type button.", "Drills in French on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "drills-french", "computer", "The page Drills in French on a computer: a search box and Filters button, the count of drills, and the first rows of letter pairs, each with a Type button.", "Drills in French on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What a language's drills are

Each page lists three kinds of drill, in this order.

| Drill | Named | What it types |
| --- | --- | --- |
| A letter pair | "Pair: en" | Words of the language that hold those two letters |
| A group of letters | "Group: tion" | Words that hold a group of three or four letters |
| A band of words | "Words 1 to 100" | Words of that rank in the language's list |

The pairs and the groups are the commonest in the language, found from its word list, and a pair or a group is kept only when at least 12 words hold it, so the drill has words to type. The bands run in hundreds up to the thousandth word, and then in five hundreds. English has {{ modeLists.drillLanguages[0].list.rows.length | num }} drills on its page.

### How a language drill is made

When you press **Type**, the drill draws words from the language's list that fit it, in a new order each time. A pair or a group draws words that hold it. A band draws words from its ranks.

### Searching a language's drills

A language's page has the same **Search drills** box and **Filters** as the drills page, and the same marks of Done and Tried. A drill is done at 95% accuracy over at least 20 keys. See [Drills](/guide/drills/#when-a-drill-is-done).

### Typing a language on your keyboard

A language's letters have to be on your keyboard. If the layout lacks characters a drill types, a message says so, names them, and suggests another drill or another layout in Settings. For a language in another script, such as Russian, choose a matching layout under Keyboard in [Settings](/settings/keyboard/). In Filters, the **Keyboard layout** choice that starts with "Suits" and names your layout keeps the drills it can type.
