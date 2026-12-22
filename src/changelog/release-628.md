---
release: 628
date: 2026-12-22
order: 660
title: "Easier to use without a mouse or a screen"
labels: [accessibility, typing-test, profiles]
---
- Fixed: Shift+Tab leaves the typing test, even when you let go of Shift between presses.
- Fixed: In riddles, mental math, Morse code, numbers, fill in the blank and dictation, a screen reader hears the question. It used to hear the answer.
- Better: Show the word, in those modes, now says the word to a screen reader.
- Better: While you type, the timer and the numbers beside it are darker, so they read at a glance.
- Fixed: In a high contrast mode, the test bar shows which length is chosen, and the timer is at full strength.
- Fixed: With large text in your browser, the buttons on the results card keep each word whole.
- Fixed: The table on the About page fits a phone.
{% if site.accounts.enabled -%}
- Better: The sign-up page says that your public page starts on, and where to turn it off.
{% endif -%}
