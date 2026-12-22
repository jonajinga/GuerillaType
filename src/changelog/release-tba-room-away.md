---
release: tba-room-away
date: 2026-12-22
order: 9001
title: "Only what you can see"
labels: [profiles]
---
- Fixed: The Pay book lists every purchase and sale at its price, and names only things the Shop shows today.
{% if site.accounts.enabled -%}
- Fixed: Notices about trades name only things the Shop shows today.
{% endif -%}
