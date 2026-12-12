# The brief for a writer of one topic of the guide

Kept out of the build. Releases W3 to W10 of plans/guide-wiki.md each rewrite one or more topics of the guide into the articles of the plan's appendix. One writer (an agent) takes one topic, from this brief plus a short list of the topic's articles and what is known about them. The session reviews every article against the source before it ships.

## What you are doing

You are rewriting one topic of GuerillaType's guide as a set of short articles, one subject to an article, so that a person can land on the answer and so that Ask the guide (which answers only from passages of these pages) has a passage for any question about the topic.

Read first, in this order: `CLAUDE.md` (every rule binds you); `plans/copy.md`, the sections "The voice" and the glossary; `plans/guide-wiki.md` sections 2.3, 2.5, 3 and 4; the map file of your topic in `scripts/lib/guide/map/`; the parts of today's guide your topic holds, in `src/_includes/partials/guide/`; and one finished article with media, `src/_includes/partials/guide/supply-depot.md`, for how the shortcodes are used.

## Truth comes first

- Every sentence must be true in both builds: with accounts (`GT_ACCOUNTS=1`) and without. A sentence true in one build only goes inside `{% if site.accounts.enabled %}` or its `{% else %}`.
- Take every fact from the source, not from today's guide and not from memory: the data files in `src/_data/`, the engine in `src/assets/js/`, the templates, and the built page. Today's guide is a draft to check, and it has been wrong before. When the guide and the source disagree, the source wins; note each such case in your report.
- A number a reader sees is computed from the data with a template expression, as today's parts do (`{{ challenges.length }}`, `{{ rewards.daily | num }}`), or it is left out. Never type a count by hand. A fixed rule of the engine (a threshold, a limit) may be written as a number only if you read it in the code, and you list it in your report with the file and line.
- Describe what a person sees and does, never the machinery: no file names, storage keys, function names, "client-side".
- If you cannot verify something, leave it out and say so in the report. Do not soften it into a vague sentence.

## The voice

Plain words in the manner of Strunk and White: short sentences, active voice, positive form, concrete, no hype, no jokes, no qualifiers. "I" for the owner where a person speaks; "you" for the reader. Sentence case. American spelling. No em or en dashes. No exclamation marks. The serial comma. Numbers as numerals for anything counted. One word for one thing: test or run (never session), cursor (never caret), your texts, personal best, stats, speed or wpm. Buttons and labels are written exactly as the site shows them, in bold the first time (**Start typing**). `npm run voice` checks much of this.

## The shape of an article

- One subject. If you need "and" in the title, it is probably two articles.
- A part file, `src/_includes/partials/guide/<slug>.md`, that starts with its heading as an h2: `## Title`, or `<h2 id="old-id">Title</h2>` when it must keep an old id (see "Addresses" below).
- The first thing after the heading is one paragraph of one to three sentences that says what the thing is and what it is for. The build takes it for information sheets and search, and fails if it is a list, a table or longer.
- Then sections, each an h3 (`### Heading`) that says what the section answers, in the reader's words where it can ("What counts as a personal best", not "Details"). Keep a section under about 150 words. No bold lead-ins standing in for headings.
- Steps a person follows are a numbered list. Choices and their effects are a table with a header row. Anything else is short paragraphs.
- Link every page, setting and button you name to the real thing: a page by its address, a setting by its own address (`/settings/<group>/#<id>`; the anchors gate fails a link that does not land). Link another article of the guide as `[its title](/guide/<slug>/)`.
- 150 to 600 words is the usual size. An article shorter than 80 words should be folded into its neighbor unless people ask for it by name.

## The map entry

In your topic's file in `scripts/lib/guide/map/`, each article has:

- `slug`, `title`, and `accounts: true` if only the build with accounts has it;
- `summary`: one sentence, what the article tells;
- `asks`: 3 to 8 short phrases a person would type or say to find it, in their words, not the site's ("how do I restart", "undo a word", "wpm");
- `covers`: the feature keys the article is the home of. Run `npm run guide-coverage` to see the keys of your topic (`page:`, `setting:`, `mode:`, `game:`, `modifier:`, `rule:`, `rank:`, `achievement-family:`, `stats:`); claim each key in exactly one article, and link to each page or setting you claim;
- `also`: 2 to 6 other articles a reader would want next;
- `open`: one to three links into the real page ("Open the test", "Open Settings, Typing test"), each `{ label, href }`.

Add two questions for each article to `scripts/lib/guide/questions.json`, written as a person would ask them, in full sentences, and never the same words as an `asks` entry. `npm run guide-questions` (with accounts) fails when Ask the guide's own search would not hand the model your article for the question; when it fails, the article is usually missing the plain words people use, so fix the article, not the question.

## Addresses

- A heading id that was ever live must stay on the page `/guide/all/`. The list is `scripts/lib/anchors/guide-ids.json`. When you turn an old h3 into an article, give its h2 the old id (`<h2 id="where-to-start">Where to start</h2>`). When an old heading goes away altogether, add an alias in that file from the old id to the id that now holds its subject. `npm run anchors` holds this.
- An article's address that was ever live must keep leading somewhere. The list is `scripts/lib/anchors/guide-articles.json`. When an old article is split and its slug is no longer an article, add it to `moved` there with the slug that best continues it, and add the redirect line to `src/_redirects`.
- Every part must be included once in `src/guide.md` (the whole guide on one page), in the order of the map. The build fails if a part is left out.
- Do not add a new id to any heading unless it keeps an old one; ids come from the heading's words.

## Media

Use media where it tells something words tell worse, and never for decoration. Each one must have its words beside it, since Ask the guide and search read only words.

- A picture of a page: `{% guideShot "name", "phone" | "computer", "alt", "caption" %}`, usually as the two panels of `{% guideTabs "Device" %}` (see supply-depot.md). Register the picture in `scripts/lib/guide/shots.mjs` (name, url, sizes, and `steps` if a state must be reached first). Make it with `npm run guide-shots` against both builds. Look at each light picture before you write its alt text, and say in the alt what is visible, in one sentence. Do not photograph Settings (the gates' browser lays it out differently) and do not photograph a page that needs a signed-in person.
- A chart from the site's data: `{% guideChart "Title", rows, "unit", "First column" %}`, where rows come from data (`list | chartRows("name", "value")`).
- A flow chart for a process with branches: `{% guideFlow "Label" %}` with nodes, arrows and the steps in words. At most seven boxes; a label of at most two short lines.
- Tabs where the same task differs by device: `{% guideTabs "Device" %}` with `{% guideTab "On a phone" %}` and `{% guideTab "On a computer" %}`. Each panel must read true alone. Check what a phone really shows before you write it: open the built page at 390 px.
- A topic needs at least one flow chart or chart, and a picture for each page a reader is sent to, but no article needs more than three.

## What you must not do

- Do not change any page of the site other than the guide's parts, the map, the questions, the anchors lists, `src/guide.md`, `src/_redirects` and the picture registry. If you find the site itself wrong or unclear, report it; do not fix it.
- Do not touch another topic's parts or map file. Where another topic's article links into yours by an id you are moving, the build's link check will say so; fix that one link and report it.
- Do not write a What's new entry or CHANGELOG entry; the session writes them.
- Do not commit. Do not run two site builds at once.

## How to check your work

1. Build without accounts (`OG_SKIP=1 npm run build`), then with them in the copy the session names. One at a time.
2. Run, in each build, each to a file, reading the exit code: `anchors`, `info-sheets`, `guide-media` (node, then with `BASE_URL`), `guide-coverage`, `voice`, `public-clean`, `site-hygiene`, `page-meta`, `minify`; with `BASE_URL`: `no-cut`, `screen-reader`, `search`, `menu-coverage`; `calm` for the guide's pages with `--table` (never write ceilings; report the numbers); with accounts only: `guide`, `guide-questions`.
3. Look at each article at 390 and 1024 px in a browser screenshot, and at each picture you made.
4. Read every article once more against the source, sentence by sentence, and list in your report each fact you checked with its file and line.

## The report

Under 600 words: the articles written, with their slugs and word counts; old ids kept, aliased or moved; pictures, charts and flow charts made; every place the old guide was wrong or the site itself looks wrong; every number written by hand, with its source; each gate's exit code in each build, with failing lines; the calm numbers; anything you could not verify and left out.
