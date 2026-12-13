---
release: 488
date: 2026-12-12
order: 516
title: "Remove a text, and put it back"
labels: [your-texts]
---
- New: Remove, in More on a text's page, takes the text off your list at once and asks nothing. A message on Your texts says what was removed and has Undo, which puts the text back where it was. It stays until your next click or key press.
- New: A removed text is kept 30 days in this browser. While there is one, Removed texts is a link under your list. Each text shows when it was removed and until when it is kept, and Put back returns it as it was, with your place and numbers.
- Better: Delete is now only for a text you are finished with. In Removed texts it asks once, with no word to type, and then deletes the text for good, with your place in it and its numbers.
- Better: A removed text still takes room, so the messages about room say that deleting removed texts for good frees it.
{% if site.accounts.enabled -%}
- Better: Signed in, removing a text takes it out of your account, and putting it back adds it again.
{% endif -%}
