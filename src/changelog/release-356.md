---
release: 356
date: 2026-12-09
order: 384
title: "Your picture is ready when the menu opens"
labels: [profiles, settings]
---
{% if site.accounts.enabled -%}
- Fixed: Your picture in the menu is drawn with the rest of the card, so it is there as soon as the menu opens.
- Fixed: On You, the rank patch on your picture stays when you wear a nameplate. It used to show at first and then go.
{% endif -%}
- Fixed: The windows that explain a page, such as About the ranks, are laid out properly: each term in bold with its words under it, and a line between them.
