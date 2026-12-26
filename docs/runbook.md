# Runbook

How the site and the account service go live, what each one does, and what to check when something breaks. This page names no secret and no value. A secret is named in `workers/api/src/env.ts` and in the comment at the foot of `workers/api/wrangler.jsonc`, and its value is set in Cloudflare, never in the repository.

## How it deploys

- **The site.** Cloudflare Pages builds `main` on every push, by running Eleventy (`npx @11ty/eleventy`) and publishing `_site/`. A push to `main` goes live within a few minutes. Nothing is deployed by hand. A pull request does not go live; only the maintainer merges. A pull request runs the checks in `.github/workflows/checks.yml`, which deploy nothing.
- **The account service.** `workers/api` is deployed, and its D1 migrations in `workers/api/migrations/` applied, by Cloudflare on every push to `main` (`notes/working-method.md`). Nobody runs `wrangler deploy` or `d1 migrations apply` by hand. A change to the database is a new numbered file in `migrations/`, and it goes live with the code that needs it.
- The build's settings are set where the site is built, never in a file, and `docs/your-own-copy.md` says what each one does. A part of the site whose setting is missing is left out of the build, so when a whole part is gone, check its setting first. Upload changed reading data with `npm run r2-sync` before the push that needs it (`notes/working-method.md`).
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
3. The free plan takes at most 20,000 files in a deploy. The reading data goes to the data host and does not count. `check-markdown` fails a build that would send more than 13,000, or that holds more than 24,000 with the reading data beside the pages.
4. A build that ends in "heap out of memory" has outgrown the memory Node allows it. `.npmrc` sets that limit for `npm run build` and for the host's own command, `npx @11ty/eleventy`, and keeps what `NODE_OPTIONS` already says. The live site stays as it was until a build succeeds. First find what the build holds and need not (the poems' texts were one, December 23, 2026; then the copies of the shared data and the finished pages, which `lib/build-memory.js` lets go), and only then raise the limit. With 1,794 books what the build holds comes to about 1 GB at most; the process takes 4.3 GB, or 3.5 GB under Node's old limit of 4 GB, where it also finishes; a build that prints `[build-memory] this Eleventy keeps its pages another way` holds some 3 GB more. Before a push, build with that command and with no limit of your own in `NODE_OPTIONS`: a higher one hides the fault.
5. A browser may hold an old copy: scripts and styles carry `?v=<build>`, and the service worker clears its caches at each deploy (`npm run upgrade` checks that a returning browser keeps working).

**Sign-in, sync, boards or races fail.**
1. Open the Worker's logs in Cloudflare. Errors are logged. Ordinary requests are not, on purpose: a request log would record addresses a person typed (`wrangler.jsonc`, `observability`).
2. Check the daily caps and switches below. A cap that is reached answers an error until 00:00 UTC.
3. Check the latest migration applied: a missing table or column shows in the log as a database error.
4. For a Pages function, test its address: the answer says what went wrong.

**A game looks different from its tile on the games page.** The tile is a recording. Make it again when the game's look changes.

1. Build the site and serve it on port 8765. For Play together, run `node art/bout/page/build.mjs .cache/bout/index.html` and serve this folder on port 8766.
2. `npm run game-loops` makes all sixteen, wide and square, in several minutes. For one game, `node scripts/record-games.mjs --only=race && node scripts/encode-games.mjs --only=race --keep`, and the same two with `--square` for the phone's. It needs ffmpeg on the machine, built with libx264 (GPL). That is a tool for making the files: no part of it is in the repository or the site. What each tile shows, and from which second, is in `scripts/lib/game-loops.mjs`.
3. Look at each one. The words come from the seed there and are the same each time. The script reads them against the site's word filter and a short list of grim words, and plays a loop that fails on the next seed, which it tells you to write down.
4. `npm run games-tiles`, then build for production and `npm run r2-sync` before the push, as for the reading data. A file that changed has a new name, so an old page keeps its old loop.

The photograph in Coming to Light's tile is in the public domain. Its credit stands where the game shows it whole, in its story (`src/assets/js/games/light-stories.js`), and the tile has none.

**The caps and switches.** Each is a variable in `workers/api/wrangler.jsonc` under `vars`. Change it and push.

- `MAIL_DAILY_LIMIT`, `ALERT_DAILY_LIMIT`: sign-in mails and the owner's alerts a day.
- `MAIL_NETWORK_DAILY`: sign-in links one client network may ask for in a day.
- `EMAIL_CHECK_ON`: `"1"` asks for the check that a person is asking before a sign-in link is mailed. The site needs `TURNSTILE_SITE_KEY` first.
- `GUIDE_ON` and `GUIDE_DAILY_*`, `COACH_ON` and `COACH_DAILY_*`: the help and coach model calls. `"0"` stops them at once. Past the total, answers are links alone.
- `CHAT_DAILY_*`: chat messages a day.
- `LIVE_ON`, `LIVE_ROOMS_DAILY`, `LIVE_RACES_DAILY`, `LIVE_GUEST_DAILY`, `LIVE_JOIN_DAILY`, `CHALLENGE_DAILY`, `RACE_NOW_DAILY`: live races. With `LIVE_ON` at `"0"`, every `/live/` route answers as unknown.
- `PLAY_ON`: Boss raid and Tug of War, played together in a room. To shut the rooms, set it to `"0"` and push: every `/play/` route answers as unknown, and the site is built without Play together, its two guide articles and every link to them. The site and the service deploy from the same commit, and until both are done a page may still be there while its rooms are shut; it then says that the room is not open. A round under way stops, since the deploy cuts its connections and no one can come back. Move the What's new entry back to `notes/held/` in the same commit. A guest's rooms count against `LIVE_GUEST_DAILY`.
- `PLAY_ROOMS_DAILY`, `PLAY_ROUNDS_DAILY`: rooms opened and rounds started in a day, across the site. Together they hold the rooms to half of the service's day; `workers/api/test/play-cost.test.ts` fails if they are raised past that. A round is counted again for each three and a half minutes it runs. Past either, the page says that there are no more rounds with friends today.
- `INDEXNOW_ON`, `INDEXNOW_DAILY`: the hourly list of changed addresses sent to search engines.
- Rate limits (`AUTH_LIMIT`, `SYNC_LIMIT` and the rest) are in `ratelimits` in the same file.

**The site's own switches** are in `src/_data/site.js`. `help.shown` and `coach.ask` show or hide Ask the guide, Talk with the founder and Ask the coach on the pages. Both are off. The Worker's `GUIDE_ON` and `COACH_ON` are separate, so turning one side on does not turn the other on. `accounts.enabled` follows `GT_ACCOUNTS`. `src/_data/support.js` is the one switch for the yearly gift campaign.

## Known faults

Faults that came up before are in `notes/`: `notes/working-method.md` (the after-build steps that never ran on the live site until they moved into `eleventy.after`), and the newest `notes/handoff-*.md`. Add a line there when you learn something new.
