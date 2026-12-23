# Running your own copy

Everything GuerillaType made is in the public domain, so you may run your own copy, under any name, for any purpose, without asking. This page says how to do it honestly: so that your copy claims to be no one else, reports to no one else, and tells its visitors the truth.

## What a plain build already does

A build of this repository with nothing set (`npm run build`) makes a site that reports to no one and claims to be no one:

- **No analytics.** The analytics script is added only when the build names a website id.
- **No account service.** The site asks no service anything unless the build names one, so sign-in, sync, the boards and the contact form are not offered.
- **No owner's handle.** The note to the site's owner names no one.

## Settings for your build

Set these in your host's build settings, never in a file.

| Setting | What it does |
|---|---|
| `SITE_URL` | Your site's address, used in links, the site map and link previews. Without it, the build uses guerillatype.com, so set it. |
| `GT_UMAMI_ID` | An Umami website id, if you want cookieless counts of visits. Without it, no analytics. |
| `GT_API_ORIGIN` | The address of your own account service. Without it, no account service. |
| `GT_DATA_ORIGIN` | The address of a data host of your own for the books, the encyclopedia, the dictionary and the covers, such as an R2 bucket on a domain. Without it they are served from your site itself, which is simplest, but Cloudflare Pages takes at most 20,000 files in a deploy and the full site needs more; `scripts/r2-sync.mjs` uploads them to a bucket. Without it the built site is about 20,000 files, which is more than some free hosting plans take in one deploy. |
| `GT_ACCOUNTS` | `1` to offer sign-in, sync and the boards, once your account service answers. |
| `GT_OWNER_HANDLE` | Your generated handle on your own site, if you want notes addressed to it. |
| `TURNSTILE_SITE_KEY` | The spam challenge's site key, for the contact form, messages and sign-in by email. Set it before the account service has `EMAIL_CHECK_ON` at `"1"`, or email sign-in is refused. |

## What to write yourself

These pages speak as the owner of guerillatype.com, about that site's services. On your copy they would be false, so rewrite them before you publish:

- **Privacy** (`src/privacy.md`): what your copy keeps, where, and who runs the services it uses.
- **Terms** (`src/terms.md`).
- **Contact** and **About** (`src/contact.njk`, `src/about.njk`).

Change the name, the address and the colors if you wish. The name, the mascot and every picture drawn for the site are free to use as they are.

## What to remove or check again

- **The comparison pages** (`src/compare*.njk`, `src/_data/compare.js`, `src/_data/compareSites/`) state what was seen elsewhere on the day each cell was checked. Remove them, or check every cell again and change its date.
- **The gift link.** The yearly gift link is built only when the build names its address in `GT_SUPPORT_ADDRESS` (`src/_data/support.js`). Leave it unset, or name your own.

## One request

The name GuerillaType is free for anyone to use; no trademark is claimed in it. One request, which is not a condition: if you run your own copy for the public, say plainly that it is not the site at guerillatype.com, so that no one mistakes it for that one.

## The texts

Every book, poem and other text here is in the public domain **in the United States**: most by its date, some because it is a work of the United States government, and some later books because their copyright was not renewed. `docs/data.md`, "Later books", says where each of those has its reason. In countries that count from the author's death, some of these authors are still in copyright. If you run a copy outside the United States, check the texts against your country's law. `THIRD-PARTY-NOTICES.md` lists where each comes from.

## Accounts on your own copy

Accounts need a Cloudflare account of your own. `workers/api/README.md` describes the service, and "Local development" there runs it on your machine first. For a live copy you need:

- **A Worker** from `workers/api/`, with your own route in `wrangler.jsonc` (the file names the live site's route, sender of mail and origin; change each).
- **A D1 database**: create one and put its id in `wrangler.jsonc` in place of the one there, which belongs to the live site and is useless to anyone else.
- **An R2 bucket** for synced profiles, named in `wrangler.jsonc`.
- **These secrets**, set with Cloudflare's tools, never in a file: `STATE_SECRET` (any long random string), `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` (the two sign-in providers), `RESEND_API_KEY` (sends sign-in links), `OWNER_ACCOUNT` (your account's id, which opens the desk), `OWNER_ALERT_TO` (where alerts of new messages go), `TURNSTILE_SECRET` (the spam challenge), and `MODEL_KEY` (only if you switch on Ask the guide).
- **On your machine only**, `workers/api/.dev.vars`, which Git ignores: copy `.dev.vars.example` and change nothing.

Never commit a key. If one is ever pushed, make a new key at the service and remove the old one there first; that is the step that makes you safe. Removing it from the history comes after, and does not make it secret again.

The live site's account service answers signed-in requests only from guerillatype.com, so a copy cannot use its accounts.
