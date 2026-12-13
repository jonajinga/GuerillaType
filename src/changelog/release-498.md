---
release: 498
date: 2026-12-13
order: 526
title: "Speed by quarter of a test"
labels: [stats, lessons]
---
- New: A test of 20 seconds or more now keeps how fast you typed in each quarter of it. Coach uses it: if your speed falls late in a test, it says so, with the speed you start at and the speed you end at.
- New: When your speed falls and your mistakes rise late in the same tests, Coach says both in one finding.
- New: On the results card, Coaching shows "Late in the run" when your last quarter was 10% or more slower than your first.
{% if site.accounts.enabled -%}
- New: Your Monday field report ends with a line from the Coach, when the Coach holds a result for that week, such as how your accuracy moved. It links to Coach.
{% endif -%}
- Better: Tests you typed before this have no quarters, and Coach leaves them out of the speed it reads.
{% if site.accounts.enabled -%}
- Better: If you ask the coach a question, the summary now holds your speed in the first and the last quarter of a test, and What is sent lists it.
{% endif -%}
