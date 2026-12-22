# How a session works

The owner's standing instructions for working sessions (November 28, 2026), and what each session learned about running the work here. Kept out of the build. Read it at the start of every session, after CLAUDE.md, and add to it when something new is learned.

## Start of a session

1. Read CLAUDE.md, this note, and the newest `notes/handoff-*.md`. The handoff names what is live, what is in progress, and where unfinished work is saved.
2. Read `notes/decisions-2026-11-24.md`, "The owner's answers". An answer there overrides a recommendation and any older plan.
3. Check `git log` and `git status` against the handoff before trusting it.
4. List the open pull requests and the assigned issues (`gh api repos/{owner}/{repo}/pulls?state=open` and `issues?assignee=*`). Outside contributors work here too (plans/open-source.md, angle 4). Do not change the files of an open pull request without saying so on it, and do not start on an issue someone has claimed.

## Outside contributors

- The issue is the claim: a person says on an issue that they mean to build it, and the maintainer assigns it. An issue assigned for two weeks with no pull request is freed, with a kind word.
- One pinned issue, "Being rebuilt now", lists the pages and folders a session is in the middle of. Update it when the handoff changes.
- At merge, the session writes the What's new entry from the pull request's "What's new line", with the next number and order, adds the `CHANGELOG.md` entry, and squashes the pull request into one commit whose message says why and names it. The contributor stays the author.
- A session may draft answers to issues and pull requests for the owner. A drafted answer says so in one short line at its foot, and keeps the times in `CONTRIBUTING.md`: seven days for a first answer, fourteen for a small fix, three for a security report.
- Never answer an issue by arguing a rule that is the owner's decision; say that it is one.

## Saving usage: who does what

The owner asked that work be split so the costly model does only what needs judgment.

- **The session's own model:** reads the plan once, writes a short and exact brief for each agent (files to read, what to build, what is out of scope, how to tell it is done), reviews every diff against the owner's rules, writes the What's new and CHANGELOG lines, makes the decisions the plan leaves open or asks the owner, and commits.
- **The middle model, as an agent:** writes code from a brief. When a second task depends on the first, it waits; when two touch different files, they run at once.
- **The smallest model, as an agent:** mechanical work with long output, above all a first gate run, returning only pass, fail, and the failing lines.
- **Do it directly** when it takes two or three commands, or when the output is short (reading a gate run's summary with `grep`). An agent reads everything again from nothing, so it costs more than it saves on small jobs.
- Continue an agent with a message rather than starting a new one; it keeps what it read.
- Never ask an agent to review its own work or to confirm an idea; review the diff yourself.
- A forked agent runs on the session's own model and saves nothing.

## Gates: only the necessary ones

The owner, November 22 and 28, 2026: run only the gates the change needs.

- Choose them with `npm run release-check -- --only=a,b` and check the choice with `--list`. The full release run is for a change that reaches every page.
- A chosen run draws the link-preview cards (a few dozen since release 218) only when a chosen gate reads them; `--list` says which.
- Before choosing, ask which gates read the changed files: a gate for each mode touched, `voice` and `changelog` for new words, `anchors` for the guide, `calm` for a page whose controls or words change, `typing-perf` for anything on the typing page.

## Iterating fast (the owner, November 28, 2026: "I have to iterate much much much faster")

A full release run took over two hours here and buried real faults among false ones from load. So:

- Never run the full release run in this container. Build both versions yourself with `OG_SKIP=1` (about 5 minutes side by side), serve each on its own port, and run only the gates the change touches, a few at a time.
- For a mode or a page, narrow a gate further where it allows it (`COMBO_ONLY`, `calm --only=<page>`).
- A gate run in the accounts copy needs `GT_ACCOUNTS=1` in its own environment, and a gate that serves `_site` itself needs its own `PORT`.
- A failure that passes when the gate runs alone is load, not the site. Before fixing a failure, check whether its files changed since main (`git diff origin/main --stat`); if not, it is older, and is fixed only when it is quick.
- Ship when the touched gates pass. The release run is for the owner's machine, before a change that reaches every page.

## How Cloudflare builds the site

- Cloudflare Pages runs Eleventy itself (`npx @11ty/eleventy`), never `npm run build`. A step that must run after the build (the link-preview cards, the import versioner, the guide's index, the agents' search index, the Markdown copies, the IndexNow list) goes in an `eleventy.after` hook in eleventy.config.js. A step that sat only in package.json's `build` never ran on the live site (December 17, 2026: the Markdown copies were missing and the search for agents answered 503). check-markdown, G, holds the three added that day.
- The reading data (the books' outlines and parts, the encyclopedia, the dictionary and the covers) is served from https://data.guerillatype.com in the build that names it in `GT_DATA_ORIGIN` (the Pages project's setting since OS5), and from `_site` in every other (lib/data-origin.js; December 21, 2026). That build writes it to `.cache/r2-data`, never to `_site`. Before a push to main that changes any of it: `GT_DATA_ORIGIN=https://data.guerillatype.com GT_ACCOUNTS=1 OG_SKIP=1 npx @11ty/eleventy`, then `npm run r2-sync` (with CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID), then the push. The pages name the data's version (`?v=`, a hash of the files, the same on every machine), so data uploaded after the deploy would be served under the new address with the old contents. `npm run r2-data` checks a build of either kind.
- The free plan takes at most 20,000 files in a deploy (the owner, December 17, 2026); check-markdown, F, fails a build of more than 18,500. A Pages function has about 10 ms of CPU a request, so heavy work belongs at build time.

## This container

Cloud sessions run in a fresh container, so each of these comes up again.

- `node_modules` is missing at first: run `npm ci` at the root and in `workers/api` (release-check links both).
- The container's Chromium is a newer build than the project's Playwright expects. Set `GT_CHROMIUM_PATH=/opt/pw-browsers/chromium` for every gate run; `scripts/lib/gate-browser.mjs` reads it.
- The accounts build lives in a copy of the tree, `.cache/release-check/accounts`. With `--no-build`, that copy keeps its old `scripts/`; copy the current ones in first (`rm -rf .cache/release-check/accounts/scripts && cp -a scripts .cache/release-check/accounts/scripts`). There is no `rsync`.
- The site's fonts come from fonts.bunny.net, which the sandbox blocks: screenshots show a fallback face, and `look` cannot pass here.
- Never rebuild `_site` or edit files a gate reads while a gate run is going. Work ahead in a git worktree (`git worktree add -b ahead ../gt-ahead HEAD`, with `node_modules` linked in) and bring the commits across when the run ends.
- Wait for a long run with one background command that ends when the run does; do not poll.
- Never pipe a gate through `tail` or `grep` in a chain that decides whether to commit: the pipe hides its failure. Save the output to a file, check the exit code, then read the file (a public-clean failure was committed this way on November 28, 2026, and caught before main).

## Designs and the Apple rules

The owner, November 28, 2026: every redesign meets the Apple rules (plans/apple-sitewide.md, plans/quiet.md), and "I'm not a fan of things wrapping to two lines or the chips taking up so much space."

- No chips. One of up to three short choices is a segmented control; more choices are a pop-up button (a name and a chevron) that opens a list.
- Every label, name, button and row is one line at 360 px and up where it can be, and when it cannot, it wraps onto another line. Text is never cut off, with no ellipsis and no clipping (the owner, November 29, 2026: "text should never get cut off"); the only exception is text a person typed into a field, which scrolls inside it.
- A list page has one line of controls on top. On a phone, a whole row may be the button.
- Before showing a design or shipping a page, measure it: each run of text in a control at 390 and 1280 px must sit on one line.

## Showing the owner the work

- Keep a progress page as a private artifact: the releases and their state, screenshots of what changed (taken at device scale 2 from the local build), the checks and their results, and what waits on the owner. Update the same page as work moves, rather than making a new one. Say what is verified and what is not.
- Screenshots: serve `_site` on a free port, open it through Playwright with the Chromium above, and answer fonts.bunny.net and Umami with an empty reply.
- Questions for the owner go on the page and in the reply; the owner decides, and the answer is recorded in the handoff.

## Questions and recommendations as you go

The owner, November 28, 2026: always pose questions and improvements as the work goes, so the project gets to be the best it can be, with free rein to recommend on any part of it.

- When something seen while working could be better (a layout, a word, a rule, a gate, a tool, a risk), say so at once with a short reason and a recommendation, as with the mental math cursor that sat far from its problem.
- A question the plan does not settle goes to the owner, with the choices and the one recommended; do not decide it silently, and do not hold up other work for it.
- Put each one on the progress page and in the reply, and record the owner's answer in the day's handoff.
- Keep them few and real: what a visitor would notice, what could break, or what the owner would want to know. A list of small preferences is noise.

## Commits and pushes

- Commit to the session's branch as work is done, so nothing lives only in the container; push only to that branch.
- Nothing goes to main without the owner's word, since main goes live within minutes. When several sessions work at once, one of them, the coordinating session, does the merging and gives each release its number, order and date.
- Delete a `task/` branch once it is merged, so old branches do not pile up in public.
- The account service (`workers/api`) deploys and applies its own migrations on every push to main, as the site does. Nothing is run by hand: never write a `npx wrangler deploy` or a `d1 migrations apply` step for the owner (the owner, December 1, 2026; the old steps are in `notes/todo-archive-2026-12-01.md`).
- Model names stay out of everything pushed: commit messages, code, and notes. The required co-author lines are the exception.
- Update the day's handoff whenever the state changes, not only at the end.
