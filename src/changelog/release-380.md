---
release: 380
date: 2026-12-10
order: 408
title: "The guide moves to the top, and two pages hold still"
labels: [help, library, accessibility]
---
{% if site.accounts.enabled -%}
- Fixed: Ask the guide no longer floats at the bottom right, where it covered words and links as a page scrolled. It is a question mark at the top of every page, beside Search and your picture.
- Better: On a phone it is not on the typing page, whose top holds the test's controls.
{% endif -%}
- Fixed: Today's list no longer grows shorter as its picks arrive. Each row kept room for a second line that is no longer shown, so the rows closed up and the page moved.
- Fixed: The guide keeps its look after Stats or Settings has been opened over it. Its column used to narrow, and a rule appeared above every heading, until the page was loaded again.
