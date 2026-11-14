# Phase 8 sweep: the brief every stream shares

You are building one stream of phase 8, the quiet sweep, of the GuerillaType site. Read these first, in your own worktree:

1. `CLAUDE.md` (the project's rules; they bind you).
2. `plans/quiet.md`, sections 3, 5, 6 and 7 (the standard, the calm gate, what shipped, and the owner's answers for this sweep). Section 7 is your specification. Your stream's row in its table names your files.
3. `plans/copy.md` for every word you write.

## Your setup

- Your worktree and branch are named in your prompt. Work and commit only there. `node_modules` is already linked; do not install anything.
- Every command that opens Chromium needs `export PLAYWRIGHT_BROWSERS_PATH=/home/user/pw-browsers`.
- Seven other streams run beside you on a machine with four cores. Share it:
  - Builds, one at a time: `flock /tmp/gt-build.lock env OG_SKIP=1 npm run build` (accounts off) and `flock /tmp/gt-build.lock env OG_SKIP=1 GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:<your api port> npm run build` (accounts on).
  - Calm runs, one at a time: `flock /tmp/gt-calm.lock env ... npm run calm ...`.
  - Gates that start a local account service (`account-card`, `public-profile`, `sync-e2e`, and any other that starts the Worker): `flock /tmp/gt-account.lock ...`.
  - Disk is short (about 29 GB for everyone; a `_site` is 1.4 GB). Keep one `_site` in your worktree. Delete it when you finish.
- Use only your own ports (in your prompt). Serve a build with `python3 -m http.server <port> -d _site` in the background, and stop it when done. Do not run `npm run release-check` itself (it builds twice and uses shared ports); you may run `node scripts/release-check.mjs --changed --list` to learn which gates your files touch.
- `look` cannot pass here (no fonts.bunny.net); skip it.

## How to work

- Follow "How each stream works" in `plans/quiet.md`, section 7. The points that matter most:
  - A sentence a gate pins changes in the same commit as the gate.
  - Control ids and stored preference keys never change; an id that leaves a page gets an alias (`npm run anchors`).
  - Raise no calm ceiling, ever. If your change cannot pass a ceiling without raising it, stop on that piece, leave the ceiling, and report the page, measure, value, ceiling and why. Lower ceilings with `CALM_WRITE=1` for the pages you changed (`--only=<pages>`), in both builds, and commit them with the change.
  - A new kind of page gets a line in `scripts/lib/calm/pages.mjs` and its ceilings from a `CALM_WRITE=1` run (that is a new file, not a raise).
  - Files owned by another stream: change only the lines your stream needs, and mark that commit "SHARED:" in its subject.
- Do not edit `CHANGELOG.md`, `TODO.md` or `plans/quiet.md`; the integrator writes those from your report. Put the changelog lines in your report instead.
- Do not push, do not merge into main, do not rebase or force-push. Before you report, run `git merge main` in your worktree (main may have moved as other streams land) and recheck what the merge touched.
- Where a choice is the owner's (a design question the answers in section 7 do not settle, a sentence of policy, anything removed outright), do not guess silently. Make the plainest choice that is easy to reverse, note it under "Questions for the owner", and go on.
- Commit messages explain why. End each with:

  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_019d7yQwmUJcLMiZt2nJT3Dw

## Checks before you report

In both builds (accounts off, then on, each built clean from an empty `_site`):
- Your stream's own gates (those that read or pin the files you changed).
- `npm run calm` in full (it must pass; lower ceilings for the pages you changed).
- `npm run voice`, `npm run public-clean`, `npm run anchors`.
Rerun a failed gate alone once before judging it; say which failed and why.

Take a few screenshots at 390x844 of what you changed (deviceScaleFactor 1) into the scratchpad folder named in your prompt, and look at them yourself.

## Your report (short and plain)

1. Commits (hash and subject).
2. What was done against the stream's row and the answers it serves; anything not done.
3. Choices made without asking.
4. Files outside your stream.
5. Gates and results, in each build; expected failures and why.
6. Calm: ceilings lowered; any ceiling you could not meet.
7. Changelog lines for visitors (in the site's voice).
8. Screenshot paths.
9. Questions for the owner.
