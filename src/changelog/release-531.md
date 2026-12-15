---
release: 531
date: 2026-12-15
order: 559
title: "Every Shop item opens its preview"
labels: [profiles]
---
- Fixed: A pet pressed in the Shop or in Your items showed as a plain black shape in its sheet. It now has its eyes, its markings, and its collar, as on its card, in both themes.
- Better: A small pet, such as the owl or the parrot, fills its picture on its card and in its sheet.
- Better: What is under See all in the Shop, not on sale today or earned, opens its sheet when pressed, with its picture and how it is sold or earned.
{% if site.accounts.enabled -%}
- Fixed: A pet in Trades is drawn whole in its sheet too.
{% endif -%}
