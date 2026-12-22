---
date: 2026-11-22
order: 152
title: "Steadier pages"
labels: [typing-test, look-and-sound, accessibility]
---
- Fixed: On a phone, the header and the bottom bar hold still while the typing test loads.
- Fixed: Choosing None for the background takes the picture away at once, where it could stay up for a moment.
{% if site.accounts.enabled -%}
- Fixed: The inbox tells a screen reader it is still loading until every notice is drawn, so it never reads an empty inbox first.
{% endif -%}
