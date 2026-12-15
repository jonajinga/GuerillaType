---
release: 531
date: 2026-12-15
order: 559
title: "Pets drawn whole in the item sheet"
labels: [profiles]
---
{% if site.accounts.enabled -%}
- Fixed: A pet pressed in the Shop, Your items, or Trades showed as a plain black shape in its sheet. It now has its eyes, its markings, and its collar, as on its card, in both themes.
{% else -%}
- Fixed: A pet pressed in the Shop or Your items showed as a plain black shape in its sheet. It now has its eyes, its markings, and its collar, as on its card, in both themes.
{% endif -%}
