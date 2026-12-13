## Drills

Drills are short, repeated practice on one part of the keyboard or one kind of text, from a single key to code, numbers, and letter pairs. A drill is done at 95% accuracy, with no speed asked.

### Where to find the drills

Press **Learn**, then **Drills**, or open the [drills page](/drills/). The Learn menu also links the three rows: [Home row](/practice/?drill=home-row), [Top row](/practice/?drill=top-row), and [Bottom row](/practice/?drill=bottom-row).

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "drills", "phone", "The drills page on a phone: the title Drills, a search box and Filters button, the count of drills, a Show hidden drills button, and the first rows, each with its kind, its keys, and a Type button.", "The drills page on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "drills", "computer", "The drills page on a computer: the title Drills, a search box and Filters button, the count of drills, and the first rows, Home row, Top row, Bottom row, and Left hand, each with its kind, its keys, and a Type button.", "The drills page on a computer." %}
{% endguideTab %}
{% endguideTabs %}

Each row gives a drill's name, a line about it when it needs one, its kind and its keys, your result, and **Type**. **Search drills and keys** finds a drill by its name or by a key. **Filters** narrow the list by Kind, Row, Hand, Finger, Keyboard layout, and Progress. The sort offers Default order; Name, A to Z; Newest first; Your best first; and Recently played. Below the list, **Suggest a drill** opens the [contact form](/contact/?about=type&kind=drill).

### What the drills hold

{% set byKind = modeLists.drills.rows | groupby("kindLabel") %}{% set kindRows = [] %}{% for k, rows in byKind %}{% set kindRows = (kindRows.push(["Rows and reaches" if k == "Rows together and reaches" else k, rows.length]), kindRows) %}{% endfor %}
The drills page lists {{ modeLists.drills.rows.length | num }} drills that are not about one language, in {{ kindRows.length }} kinds.

{% guideChart "Drills of each kind", kindRows, "drills", "Kind" %}

Letter pairs and common words are drills for each language too, on a page of their own. See [Drills by language](/guide/drills-by-language/). Three drills are made from your own typing. See [Drills made from your typing](/guide/drills-made-from-your-typing/).

### When a drill is done

A drill is done when a run of it reaches 95% accuracy over at least 20 keys. No speed is asked. A run that failed, that was flagged as faster than a person types, that had a test modifier on, or that an assist helped does not count. The results card says "Drill not done yet" and gives the reason.

On the drills page, a done drill shows a check and your best speed. A drill you have typed and not finished shows **Tried**. **Progress**, in Filters, can show Done, Not done yet, or Tried, not done yet. A drill is practice, so it sets no personal best for a test.

### How a drill picks its words

A drill with a fixed set of words repeats them to fill the run. Once the site knows something about the keys of that drill, it spends the repeats on the words that hold the keys you type worst. A drill typed in order keeps its order: A to Z, Z to A, and Tongue twisters. The [tongue twisters](/tongue-twisters/) page has whole twisters from old books, one at a time.

### Drills and your keyboard layout

A drill of places on the keyboard, such as a row, a hand, a finger, or one key, is made from your keyboard layout's keys when you start it. On Dvorak, Home row drills a o e u i d h t n s. **Top right** is the exception: it types the keys QWERTY puts there, so on another layout it suits only a layout that keeps them in the same places. In Filters, the **Keyboard layout** choice that starts with "Suits" and names your layout keeps the drills whose every character your layout has.

On a touch screen with no keyboard switched on in Settings, the drills of places and the number pad drills are hidden until you press **Show hidden drills**, since there are no keys under your fingers.

{% if site.accounts.enabled %}
### Words everyone misses

**Words everyone misses** is a drill of the words typists mistyped most on the site, in the language of your word list. A new set of 20 words comes every Monday. The row stays out of the list until the week's words have arrived, and it is not shown when there are fewer than 20.
{% endif %}

### Going straight to the next drill

**Auto-advance** skips the results card and goes into the next drill in the list. Turn it on for [Drills](/settings/after-a-run/#pref-autoAdvance-drill), in Settings under After a run.
