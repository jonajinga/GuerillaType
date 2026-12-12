---
release: 450
date: 2026-12-12
order: 478
title: "A coach that talks plainly"
labels: [lessons, help]
---
- Better: The Coaching section of a run's card now starts closed, like the others.
- Better: Coach's information box is shorter and plainer.
{% if site.accounts.enabled -%}
- Better: The coach's answers are laid out to read quickly: one short sentence, then up to three numbered steps, each with its own button.
- Better: Ask for challenges and the coach names real ones, each with a button to it.
- Better: The coach follows the conversation and does not repeat an answer it already gave.
- Better: Your first question to the coach now goes at once. A line under the field says a summary of your stats goes with it, and its information button shows the whole summary.
- Better: The coach can see your most recent run, so "what should I do after this run" gets an answer about that run.
- Fixed: An answer with a decimal in it, such as 93.4%, no longer loses the start of its sentence.
{% endif -%}
