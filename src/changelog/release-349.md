---
release: 349
date: 2026-12-08
order: 377
title: "The Pay book and the Service book"
labels: [profiles, stats, typing-test]
---
- New: The Pay book lists every GuerillaCoin you earned and spent, newest first and by day, with your balance after each. Show only what you earned or spent, or one kind, such as missions or the Supply Depot. Each entry opens where its coins came from or went.
- New: The Service book shows your service points this week, last week, and all time, how far you are from the next milestone, and the last twelve weeks as a chart, which you can also read as a table. Under it, every run's points, with the week's total after each.
- New: Export CSV downloads either book as a spreadsheet file.
{% if site.accounts.enabled -%}
- Better: In your picture's menu, the coin opens the Pay book and the logbook opens the Service book.
{% endif -%}
- Better: On You, the coin opens the Pay book and the logbook opens the Service book.
- Better: In Earned, on the results card, your coin total opens the Pay book and your service points open the Service book.
- New: A link to one run opens Stats at that run, with its replay when it is still kept.
- Fixed: The Supply Depot opens the shelf of any item a link names, gear included.
