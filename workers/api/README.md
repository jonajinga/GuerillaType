# guerillatype-api

Accounts for GuerillaType: sign-in and, on top of it, cross-device sync.
A dependency-free Cloudflare Worker over D1 (identity, the sync index) and
R2 (sync blobs). No framework, no `nodejs_compat` — Web Crypto and `fetch`
only, which keeps cold starts cheap. Cold start is on the critical path
for a sign-in redirect, so that matters.

> **Status.** Not deployed. The site only talks to this Worker when it is
> built with `GT_ACCOUNTS=1` (see `src/_data/site.js`); the default build
> has no account markup, loads no account code and makes no request here.
> Deploy this first, then switch the flag on in the Pages build.

## Design notes worth knowing before you change anything

- **Sessions are opaque rows, not JWTs.** `sessions.id` *is*
  `sha256(token)`, so the primary key doubles as the hash index and the raw
  token is never stored anywhere. Costs one indexed D1 read per request;
  buys instant revocation, which is what makes "sign out everywhere" real.
- **`SameSite=Lax`, not `Strict`.** The OAuth callback is a cross-site
  top-level navigation back from Google/GitHub, and `Strict` withholds the
  cookie on exactly that hop — the user would land signed out every time.
- **No `Domain` on the cookie.** `guerillatype.com` → `api.guerillatype.com`
  is same-*site*, which is what the `__Host-` prefix requires.
- **The OAuth `state` is signed, not stored.** `src/auth/state.ts`. It used
  to live in KV, whose free tier allows 1,000 writes a day: a hard cap on
  sign-in starts, on an unauthenticated endpoint. Now it is
  `payload.hmac`, and nothing is written. Its nonce is mirrored in a
  short-lived HttpOnly cookie, and the callback refuses a state whose nonce
  is not in that cookie, which is what stops a sign-in started in one
  browser being finished in another (login CSRF).
- **Every way in proves the email first.** Account linking matches on
  email, so an unproven address would let anyone who can set an email at
  one provider take over an account at another. Providers refuse
  unverified addresses (`test/providers.test.ts`), and an emailed link can
  only be followed by someone who can read the inbox.
- **Email sign-in is a link, with a button.** `src/auth/email.ts`. Opening
  the link shows a page; only pressing its button signs in. Mail scanners
  open links and would otherwise spend them. The button's POST is accepted
  only from this API's own origin. Asking for a link answers the same way
  for every address, and is throttled per address and per client.
- **Passkeys are added, never the only way in.** `src/auth/passkey.ts`. A
  passkey is added by someone signed in; every account keeps its email
  address. Verified on Web Crypto from the WebAuthn specification, with no
  library: the challenge (signed, single use), the origin, the relying
  party id, the signature and the counter. No attestation is asked for.
- **Handles are generated, never typed.** `src/auth/handle.ts`. No username
  to moderate, no impersonation vector, no uniqueness UX. Users can reroll.
- **Nothing from the provider but the address and its id.** Google and
  GitHub also offer a display name and an avatar; neither is stored
  (`src/db.ts`). The site shows a generated handle and nothing else, so a
  real name and a photo would be personal data held for no purpose.
- **A completed sign-in returns with `?auth=ok`.** The site never contacts
  this API for an anonymous visitor, and the cookie is HttpOnly, so the
  marker is how a page learns to ask who it is. Forged, it costs one
  request that answers 401.
- **Return paths are checked by the URL parser, not by string tests.**
  `safeRedirectPath` resolves the path and keeps it only if it stays on the
  same origin, and `landing()` checks the final URL's origin again. String
  tests let `"/<TAB>/evil.example"` through, which the parser reads as
  `//evil.example`.
- **Localhost origins are trusted only by a local Worker.** `isDev()` is
  true when `APP_ORIGIN` is `http://`. It drops `Secure` and `__Host-` from
  the cookies and adds the localhost ports to the CORS list. A Worker in
  that mode answers 500 to any request that did not arrive on a loopback
  host, so a deployed Worker with a local config serves nothing. Returning
  an emailed link to the caller (so sign-in can be tested with no mail
  provider) needs `DEV_LINKS=1` as well, on top of both.
- **Rate limiting.** `/auth/*`: 20 requests a minute per client network (the
  address for IPv4, the /64 for IPv6). `/sync`: 60 a minute per account.
- **Sign-in mail is budgeted.** 3 unused links per address per 15 minutes,
  5 per day, and `MAIL_DAILY_LIMIT` (90) mails a day in total, below the
  mail provider's free quota; past that, asking answers 503.
- **One account's storage is bounded.** 50 profiles, 20 browsers per
  profile, 200 synced copies, 32 MB in all, 8 MB per upload, 200 deletion
  records. Past a bound, an upload is refused with 413 and a message the
  site shows. Bodies are counted as they arrive, never buffered whole first.
- **A deletion cannot lose a race with an upload.** An upload writes its
  bytes, then records them with a statement that only succeeds if the
  account exists and the profile has no deletion record; if it fails, the
  upload removes its own bytes. See `push` in `src/sync/routes.ts`.
- **An unchanged manifest costs one read.** Each account has a sync
  revision that triggers on the two manifest tables move with every write
  (migration 0009). `GET /sync?rev=<the one the client holds>` answers
  `{ unchanged: true, rev }` from the session lookup when it is current. A
  session's last-used time is written at most every five minutes.
- **Retention is enforced, hourly.** `src/sweep.ts`, on a Cron Trigger.
  Signed-out sessions are deleted at once, expired ones within the hour; a
  used sign-in link once it expires, an unused one about a day after it
  expired; deletion records after a year; unspent leaderboard tickets once
  they expire.
- **Leaderboard numbers are the server's own.** A ranked run starts with a
  signed, single-use ticket that fixes its text; the submitted keystroke
  log is replayed with the same verifier the site uses
  (`src/assets/js/engine/verify.js`, bundled by relative import) and the
  claimed numbers are only compared with the replay. See `src/lb/routes.ts`.

## Routes

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | — | liveness |
| GET | `/auth/login?provider=&redirect=` | — | sign the `state`, set the nonce cookie, 302 to the provider |
| GET | `/auth/callback/:provider` | — | check the state, exchange the code, set the session cookie, 302 to the app |
| POST | `/auth/passkey/options` | — | a signed challenge for signing in with a passkey |
| POST | `/auth/passkey` | — | check the passkey's answer, set the session cookie |
| GET | `/auth/passkeys` | session | the account's passkeys (name, added, last used) |
| POST | `/auth/passkeys/options` | session | a signed challenge for adding a passkey |
| POST | `/auth/passkeys` | session | keep the passkey the browser made (ten at most) |
| DELETE | `/auth/passkeys/:id` | session | remove one |
| POST | `/auth/email` | — | `{ email, redirect }`: mail a one-use sign-in link |
| GET | `/auth/callback/email?token=` | — | the page the emailed link opens; changes nothing |
| POST | `/auth/email/verify` | — | that page's button: claim the link, set the session cookie, 303 to the app |
| GET | `/auth/me` | yes | `{ user: {…, providers}, expiresAt }` |
| POST | `/auth/handle/reroll` | yes | a new generated handle |
| POST | `/auth/logout` | optional | delete this session; idempotent |
| POST | `/auth/logout-all` | yes | delete every session for the user |
| DELETE | `/auth/account` | yes | erase the account and everything stored for it |
| GET | `/sync[?rev=]` | yes | which profile blobs the account has, which profiles were deleted, and the account's revision; `{ unchanged: true }` when `rev` is current |
| PUT | `/sync/:profileId?device=&name=` | yes | write this device's blob; 409 if the profile was deleted, unless `resurrect=1` |
| GET | `/sync/:profileId/:deviceId` | yes | read one device's blob |
| DELETE | `/sync/:profileId` | yes | forget a profile on every device, and remember that it was forgotten |
| GET | `/me/public` | yes | `{ public, handle, profileId?, updatedAt? }`: is my public profile on |
| PUT | `/me/public` | yes | `{ profileId, summary }` (16 KB max): publish; the summary is validated and clamped, unknown keys dropped |
| DELETE | `/me/public` | yes | withdraw it; the row is deleted |
| GET | `/me/badges` | yes | `{ badges: [{ id, grantedAt }] }` |
| PUT | `/me/picture` | yes | `{ pic }`: the account's picture id, or `""` for none (release 41b); friends see it always, wherever a friend is shown |
| GET | `/u/:handle` | — | `{ handle, since, updatedAt, summary, verified, badges }`; 404 unless public; cached 60 s |
| POST | `/lb/ticket` | yes | `{ board }` -> `{ ticket, seed, board, period, issuedAt, expiresAt }`; single use, ten minutes |
| POST | `/lb/submit` | yes | `{ ticket, log, claimed: { wpm, raw, acc, ms }, board?, prefs? }` (64 KB max): replay and rank |
| GET | `/lb/:board?period=&friends=1` | optional | top 100, plus `me` when signed in; public and cached 60 s when signed out |
| GET | `/lb/:board/proof/:handle?period=` | — | an entry's stored keystroke log, seed and text; cached 60 s |
| DELETE | `/lb/me` | yes | remove all my entries and proofs |
| POST | `/lb/report` | yes | `{ board, period, handle, reason }`; ten a day |
| GET | `/friends` | yes | `{ following: [{ handle, mutual, public, pic }], followers: [{ handle, public, pic }] }`; `pic` is a friend's account picture always, anyone else's only while their public page is on |
| POST | `/friends/:handle` | yes | follow (100 max) -> `{ handle, mutual }` |
| DELETE | `/friends/:handle` | yes | unfollow |
| GET | `/blocks` | yes | `{ blocked: [handle] }` |
| POST | `/blocks/:handle` | yes | block: hides their entries from me and removes follows both ways |
| DELETE | `/blocks/:handle` | yes | unblock |

## Local development

```sh
npm install
npm test          # miniflare — no Cloudflare account needed
npm run typecheck
```

`npm test` runs entirely locally against miniflare. You do **not** need to
be logged into Cloudflare to work on this.

To run the Worker against a local build of the site:

```sh
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run dev                      # http://localhost:8791
# in the repo root, build the site pointed at it:
GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:8791 OG_SKIP=1 npm run build
```

Email sign-in then works with no mail provider: the link is logged and
returned to the page (that takes `DEV_LINKS=1` from `.dev.vars`, and a
request to `localhost`). Provider sign-in needs real OAuth apps with a
`http://localhost:8791/auth/callback/<provider>` redirect.

`npm run account-card` in the repo root drives all of this end to end
(it starts its own Worker in a throwaway directory).

**`compatibility_date` is pinned.** It cannot be later than the workerd
bundled with `@cloudflare/vitest-pool-workers` supports, or the test pool
fails to start and vitest hangs with no output. Raise the two together.

## Setup that needs the Cloudflare account

Nothing below can run without `wrangler login` (browser OAuth).

```sh
npx wrangler login

# 1. D1 — copy the printed database_id into wrangler.jsonc
npx wrangler d1 create guerillatype

# 2. R2
npx wrangler r2 bucket create guerillatype-sync

# 3. Apply the schema
npm run db:migrate:remote
```

### Secrets

```sh
npx wrangler secret put STATE_SECRET          # any long random string, e.g. `openssl rand -base64 48`
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
npx wrangler secret put RESEND_API_KEY
npx wrangler deploy
```

- **Google** — <https://console.cloud.google.com/apis/credentials> → OAuth
  client ID → Web application. Scopes: `openid email profile`. Redirect:
  `https://api.guerillatype.com/auth/callback/google`.
- **GitHub** — <https://github.com/settings/developers> → New OAuth App.
  Scopes: `read:user user:email`. Callback:
  `https://api.guerillatype.com/auth/callback/github`.
- **Resend** — verify `guerillatype.com` as a sending domain (SPF and DKIM
  records in Cloudflare DNS), then create an API key. The sender is the
  `EMAIL_FROM` var in `wrangler.jsonc`. Replies go nowhere unless you set
  the secret `REPLY_TO` (`wrangler secret put REPLY_TO`); it is sent as the
  mail's Reply-To and is never written in the repository or on the site.
  Without the key, email sign-in
  answers 503 and the two providers still work.

The `routes` block in `wrangler.jsonc` makes `api.guerillatype.com` a
Custom Domain, so `wrangler deploy` creates its DNS record and certificate.
Check `https://api.guerillatype.com/health`, and only then set
`GT_ACCOUNTS=1` in the Pages build environment. The whole launch, in order,
is in `notes/accounts-launch.md`.

**Port 8791 is pinned deliberately.** Wrangler silently increments past a
busy port, and a sibling project lost time to the app quietly talking to
the wrong API.
