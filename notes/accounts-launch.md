# Launching accounts: the owner's checklist

Accounts are built and tested but switched off. Every step below happens in an account only the owner holds (Cloudflare, Google, GitHub, Resend), so none of it can be done from the repository. Do the steps in order; each says how to check it before going on.

Accounts are optional and lock nothing. With them off, the site is complete; with them on, a person who signs in gets sync, ranked runs, a public profile if they want one, and friends. See "What accounts give" at the end.

## Before you start

- A computer with Node 22 and this repository checked out, then `cd workers/api && npm install`.
- `guerillatype.com` is a zone in the same Cloudflare account as the Pages project (it is, since the site is served there).
- A payment card on the Cloudflare account. R2 asks for one before it can be switched on, even though this use stays inside the free tier.

## 1. Sign in to Cloudflare from the command line

```sh
cd workers/api
npx wrangler login
```

A browser window opens; approve it. Check: `npx wrangler whoami` names your account.

## 2. Create the database

```sh
npx wrangler d1 create guerillatype
```

It prints a `database_id`. Open `workers/api/wrangler.jsonc` and put it in place of `"TBD"` on the `d1_databases` line. Commit that change; the id is not a secret.

## 3. Create the storage bucket

```sh
npx wrangler r2 bucket create guerillatype-sync
```

This holds each signed-in device's copy of its profiles. Check: `npx wrangler r2 bucket list` shows it.

## 4. Apply the database schema

```sh
npm run db:migrate:remote
```

It applies every migration in `workers/api/migrations/`, 0001 to the newest. Check: it ends without an error and lists each one as applied.

0010 drops `user_badges`, the table 0006 made for badges granted by hand. No badge is granted by hand any more (the owner's decision of 8 November 2026), the Worker no longer reads it, and nobody was ever given one, so nothing is lost; `DROP TABLE IF EXISTS` makes it safe to run on a database where the table is already gone.

## 5. Set the secrets

Each command asks for the value; it is stored in Cloudflare and never in the repository.

```sh
npx wrangler secret put STATE_SECRET          # any long random string: openssl rand -base64 48
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
npx wrangler secret put RESEND_API_KEY
```

Where the values come from:

- **Google.** <https://console.cloud.google.com/apis/credentials>, then Create credentials, OAuth client ID, Web application. Authorized redirect URI: `https://api.guerillatype.com/auth/callback/google`. Scopes: `openid email profile` (only the email address and its id are kept; the name and picture are never stored). The consent screen needs the app name, the site's address and the privacy page, `https://guerillatype.com/privacy/`.
- **GitHub.** <https://github.com/settings/developers>, then New OAuth App. Homepage `https://guerillatype.com`, callback `https://api.guerillatype.com/auth/callback/github`. Scopes requested by the Worker: `read:user user:email`.
- **Resend** (the emailed sign-in link). At <https://resend.com>, add the domain `guerillatype.com`; it shows SPF and DKIM records to add in Cloudflare DNS for `guerillatype.com`. When Resend says the domain is verified, create an API key with sending access only. Mail goes from `signin@guerillatype.com` (the `EMAIL_FROM` setting). That address only sends sign-in links; it is never shown on the site and needs no inbox. The Worker sends at most 90 mails a day (`MAIL_DAILY_LIMIT`), under Resend's free 100.

Any one of the three ways in is enough to launch. Without `RESEND_API_KEY`, email sign-in answers that it is unavailable and Google and GitHub still work.

## 6. Settle one setting

In `wrangler.jsonc`, `EARLY_ADOPTER_BEFORE` is `2027-04-01T00:00:00Z` (April 1, 2027, the owner's answer F9): accounts made before then carry the Early adopter badge. Change it now if you want another date, or empty it for no such badge.

## 7. Deploy the account service

```sh
npx wrangler deploy
```

The `routes` block in `wrangler.jsonc` makes `api.guerillatype.com` a Custom Domain, so this creates its DNS record and certificate; nothing is added by hand. Never set `DEV_LINKS` in production (it is only read by a local Worker, but leave it out all the same).

Check: open <https://api.guerillatype.com/health>. It answers `{"ok":true}`. If the certificate is still being issued, wait a few minutes.

## 8. Switch accounts on in the site

Cloudflare dashboard, Workers & Pages, the GuerillaType Pages project, Settings, Environment variables, **Production**:

| Variable | Value |
|---|---|
| `GT_ACCOUNTS` | `1` |
| `GT_API_ORIGIN` | `https://api.guerillatype.com` |
| `GT_ACCOUNTS_SINCE` | the launch date, e.g. `2026-12-01` |

Leave Preview without them unless you want preview builds to show accounts too. Then redeploy the site (Deployments, the newest, Retry deployment, or push any commit).

Check: the site shows Sign in under You. Sign in with each way you set up, add a profile to the account, sign in on a second browser and see the profile arrive.

## 9. Short share links (separate from accounts, same screen)

While in the Pages project's settings: Bindings, Add, KV namespace. Variable name `SHORT_RUNS` exactly, a new namespace `guerillatype-short-runs`, Production only. Redeploy. Until this is bound, sharing a run makes a long link instead of a short one.

## What it costs

Everything above fits the free tiers at first:

- **Cloudflare Workers free plan:** 100,000 requests a day across the account service and the site's Functions (Wikipedia lookups, short links). At the limit, requests are refused until the next day; the free plan cannot run up a bill.
- **D1:** 5 GB and 5 million row reads a day free.
- **R2:** 10 GB and a million writes a month free.
- **Resend:** 100 mails a day, 3,000 a month free.
- **Google and GitHub sign-in:** free.

Workers Paid ($5 a month) is needed only if the daily limits are reached.

## What accounts give

- **Sync.** A profile added to an account is the same on every device signed in: runs, bests, settings, reading places, typed marks, highlights and notes on library texts and Wikipedia, and Wikipedia reading places. A person's own texts, and their highlights, never leave the device.
- **Ranked runs and leaderboards.** A ranked run uses the default settings, has no pause, and is measured by the server, which replays the keystrokes against the text it chose. Each person's fastest run on each board is kept, with a replay anyone can watch. An account must be a day old to rank. There is a daily ranked run, the same for everyone.
- **A public profile, on unless the person turns it off** (owner, 23 November 2026; it was off until turned on). It shows a generated handle (never a typed name), the chosen profile's level and layout, and its bests. Turning it off deletes the page.
- **Friends.** Follow someone by their handle; a follow back makes a friend. Blocking is built in.
- **Badges** such as Early adopter.
- **Sign-in without a password:** Google, GitHub or an emailed link. Only the email address and the provider's id are kept; no name and no picture.

Signed out, nothing changes: everything works in the browser, as it does today.
