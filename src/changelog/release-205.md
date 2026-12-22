---
release: 205
date: 2026-11-29
order: 227
title: "Your menu, full screen on a phone"
labels: [profiles]
---
- Better: On a phone, your menu fills the screen, and what does not fit scrolls under Close.
{% if site.accounts.enabled -%}
- New: The picture at the top of your menu opens Your picture.
- Fixed: Your codename at the top of your menu shows in full, on a second line when it is long, where it could be cut off.
{% endif -%}
