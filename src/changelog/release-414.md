---
release: 414
date: 2026-12-11
order: 442
title: "The search page matches the panel"
labels: [help, accessibility]
---
- Better: The search page opens with the same choices as the search panel: what to continue, a quick start, your recent results, and a few places. They take the place of Quick links.
- New: The search page finds settings and actions too. Press one and it happens, as in the panel.
- Better: Results on the search page have an icon for their kind, and the words you typed stand out.
- Better: When nothing matches, the search page offers Terrain and Contact.
{% if site.accounts.enabled -%}
- Better: When nothing matches, the search page also offers Ask the guide.
{% endif -%}
- Fixed: Show all on the search page stays open when more results arrive.
