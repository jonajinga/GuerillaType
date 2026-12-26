## Achievement families

The {{ achievementCatalog.count | num }} achievements of this build are sorted into {{ achievementCatalog.families }} families, such as Speed, Accuracy, and Library. Each family is a row on the Achievements page and has a ribbon of its own.

### What each family holds

{% guideChart "Achievements in each family", achievementFamilies.list | chartRows("name", "count"), "achievements", "Family" %}

| Family | What it gathers |
|---|---|
{% for f in achievementFamilies.list %}| {{ f.name }} | {{ f.groups }} |
{% endfor %}
The counts come from the build you are on. With accounts, some families hold more, because there are achievements about ranked runs and other parts only an account has.

### How a family is shown

Open a family on [Stats](/stats/), under **Achievements**, and it shows its achievements in one of three ways.

- Where achievements count the same thing, such as speed, runs, or days in a row, one card holds them all. It marks each tier and names the next one with a bar.
- Where they are different things to collect, such as the course stages or a first of each kind of text, one card holds them too. It counts how many you have, like 4/15, has a small mark for each, and names the next one.
- The rest are one line each.

A family that still has things to earn shows how many are waiting. Hidden achievements you have not earned are one line that says how many are left, and the Special family is mostly hidden ones. A hidden achievement counts toward a ribbon only once you find it.

### Why the families matter

Your first achievement in a family gives you its ribbon, and the share of a family you hold adds brass devices to the ribbon. [Ribbons and medals](/guide/ribbons-and-medals/) says how. [Achievements](/guide/achievements/) says how one is earned.
