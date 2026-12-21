# Runbook

How the site and the account service go live, what each one does, and what to check when something breaks. This page names no secret and no value. A secret is named in `workers/api/src/env.ts` and in the comment at the foot of `workers/api/wrangler.jsonc`, and its value is set in Cloudflare, never in the repository.

## How it deploys

- **The site.** Cloudflare Pages builds `main` on every push, by running Eleventy (`npx @11ty/eleventy`) and publishing `_site/`. A push to `main` goes live within a few minutes. Nothing is deployed by hand. A pull request does not go live; only the maintainer merges. A pull request runs the checks in `.github/workflows/checks.yml`, which deploy nothing.
- **The account service.** `workers/api` is deployed, and its D1 migrations in `workers/api/migrations/` applied, by Cloudflare on every push to `main` (`notes/working-method.md`). Nobody runs `wrangler deploy` or `d1 migrations apply` by hand. A change to the database is a new numbered file in `migrations/`, and it goes live with the code that needs it.
- The build's settings are variables in the Pages project, and the live site needs all of them: `GT_ACCOUNTS=1` builds the site with accounts; `GT_API_ORIGIN` names the account service; `GT_UMAMI_ID` switches the analytics on; `GT_OWNER_HANDLE` is the owner's generated handle; `UMAMI_API_KEY` and `UMAMI_WEBSITE_ID` let the count of people online ask the analytics; `GT_DATA_ORIGIN` names the data host the books and the encyclopedia are read from. Upload changed data with `npm run r2-sync` before the push that needs it (`notes/working-method.md`). Without one, that part is left out of the site, as in a plain build of a copy (`docs/your-own-copy.md`).
- To undo a change, revert it on `main`. Both services then deploy again.

## What each service does

- **Pages (static files).** Every page, script, style and data file. The service worker (`src/sw.njk`) caches them in browsers.
- **Pages functions (`functions/`).** Short links, shared-run previews, public profile, invite, duel and progress shells, the Wikipedia relay, the people-online count, and search for agents. They run only for the paths in `src/_routes.json`, and the free plan gives each request about 10 ms of CPU.
- **The account service (`workers/api`).** Sign-in, sync, profiles, boards, social features, live races and the help and coach models. Data is in D1 and one R2 bucket. A cron runs an hourly sweep (`src/sweep.ts`). Chat and live races use Durable Objects.

## When something breaks

Start with what changed last, and whether it is the site or the service.

**The site looks wrong or a page is missing.**
1. Open the project's latest build in Cloudflare Pages and read its log.
2. Eleventy's after-build steps log a warning and carry on when they fail, so a deploy can succeed and still lack something. Search the log for `[11ty:`. A warning names the step: `guide-index` (the guide's search then answers "busy"), `agent-search-index`, `markdown-copies`, `indexnow-pages`, or `og` (no link-preview cards). The minify step stops the build when it fails.
3. The free plan takes at most 20,000 files in a deploy. `check-markdown` fails a build over 18,500.
4. A browser may hold an old copy: scripts and styles carry `?v=<build>`, and the service worker clears its caches at each deploy (`npm run upgrade` checks that a returning browser keeps working).

**Sign-in, sync, boards or races fail.**
1. Open the Worker's logs in Cloudflare. Errors are logged. Ordinary requests are not, on purpose: a request log would record addresses a person typed (`wrangler.jsonc`, `observability`).
2. Check the daily caps and switches below. A cap that is reached answers an error until 00:00 UTC.
3. Check the latest migration applied: a missing table or column shows in the log as a database error.
4. The Pages project's own logs stay off, and the Wikipedia relay and the short links write nothing to the console, so a function fault shows only as its answer. Test the address.

**The caps and switches.** Each is a variable in `workers/api/wrangler.jsonc` under `vars`. Change it and push.

- `MAIL_DAILY_LIMIT`, `ALERT_DAILY_LIMIT`: sign-in mails and the owner's alerts a day, set below the mail provider's own quota on purpose.
- `GUIDE_ON` and `GUIDE_DAILY_*`, `COACH_ON` and `COACH_DAILY_*`: the help and coach model calls. `"0"` stops them at once. Past the total, answers are links alone.
- `CHAT_DAILY_*`: chat messages a day.
- `LIVE_ON`, `LIVE_ROOMS_DAILY`, `LIVE_RACES_DAILY`, `LIVE_GUEST_DAILY`, `CHALLENGE_DAILY`, `RACE_NOW_DAILY`: live races. With `LIVE_ON` at `"0"`, every `/live/` route answers as unknown.
- `INDEXNOW_ON`, `INDEXNOW_DAILY`: the hourly list of changed addresses sent to search engines.
- Rate limits (`AUTH_LIMIT`, `SYNC_LIMIT` and the rest) are in `ratelimits` in the same file.

**The site's own switches** are in `src/_data/site.js`. `help.shown` and `coach.ask` show or hide Ask the guide, Talk with the founder and Ask the coach on the pages. Both are off. The Worker's `GUIDE_ON` and `COACH_ON` are separate, so turning one side on does not turn the other on. `accounts.enabled` follows `GT_ACCOUNTS`. `src/_data/support.js` is the one switch for the yearly gift campaign.

## Known faults

Faults that came up before are in `notes/`: `notes/working-method.md` (the after-build steps that never ran on the live site until they moved into `eleventy.after`), and the newest `notes/handoff-*.md`. Add a line there when you learn something new.
