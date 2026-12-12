## Pets

A pet lives in your quarters, in the place called the pet's bed. It sleeps at night, wakes in the day, and never needs feeding. Your first pet is free.

### Your first pet

Build the Hut, the second step, and you choose a first pet, free. Choose from the {{ quartersGuide.pets.firstCount }} Standard pets: {{ quartersGuide.pets.firstNames }}. Then you give it a name from a list. The name is chosen, never typed{% if site.accounts.enabled %}, so no typed word can show on a public page{% endif %}. You can add other pets later. The first pet is never sold back, since you did not buy it.

### More pets

The [Supply Depot](/guide/supply-depot/) sells the {{ quartersGuide.pets.soldCount }} others, at {{ quartersGuide.prices.rare }} or {{ quartersGuide.prices.unique }} coins by grade: the {{ quartersGuide.pets.soldNames }}. A pet you buy can be placed in your quarters, sells back at half its price, and is traded like any thing.

The pets that are earned and never sold, each with an achievement, are:

{% for p in quartersGuide.pets.earned %}- The {{ p.name | lower }}, earned with the achievement {{ p.how }}
{% endfor %}
Each pet has a home that suits it: a bed, a tank, a hammock, a perch, a box, a stack of books or a piece of cork bark.

### How to dress a pet

Press the pet's bed in your quarters, or its row in List view, to open **Your pet**. There you can choose:

- its name, from a list of {{ quartersGuide.pets.namesCount }};
- its coat, such as plain, spotted or striped;
- its bed or home, from the beds you own for that animal;
- the cloth of its bed, in plain colors and prints;
- a collar, for the animals that wear one.

Each pet keeps its own choices, so changing the dog does not change the cat.

### When a pet sleeps

By night, from 9 in the evening to 7 in the morning on your own clock, a pet sleeps. The {{ quartersGuide.pets.nightNames }} sleep by day and wake at night.

{% if site.accounts.enabled %}Your public page shows your pet with your quarters while Show my quarters is on.{% endif %}
