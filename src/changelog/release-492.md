---
release: 492
date: 2026-12-12
order: 520
title: "Verse, code, and lists"
labels: [your-texts]
---
- New: Every text of your own now has a kind: Prose, Verse, Code, or List. Add a text picks one from the words and shows it in a Kind pop-up under the preview, where you can change it. A paragraph, wrapped lines, and a book with chapters stay Prose.
- New: Verse keeps every line. Stanzas stay apart, the lines of a stanza sit close together, and a line's indentation is shown.
- New: Code keeps every line and its indentation, in the code face. The indentation is shown and never typed: at the end of a line the cursor goes to the first character that is not indentation. A tab counts as 4 spaces.
- New: A list is typed a line at a time. By part, each line is a run. By page, each line is its own paragraph. Markers such as - and 1. are kept and typed.
- Better: A text's page names its kind under the title, unless it is Prose. Edit has the same pop-up, and changing the kind keeps your place. Export all, Duplicate, Remove, and Put back keep the kind.
{% if site.accounts.enabled -%}
- Better: A text your account keeps is typed the same way on your other devices.
{% endif -%}
