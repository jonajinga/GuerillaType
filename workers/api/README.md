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
- **Localhost origins are trusted only by a local Worker.** `isDev()` is
  true when `APP_ORIGIN` is `http://`. It drops `Secure` and `__Host-` from
  the cookies, adds the localhost ports to the CORS list, and returns an
  emailed link to the caller so sign-in can be tested with no mail
  provider. None of that is reachable with an `https://` `APP_ORIGIN`.
- **Rate limiting is on `/auth/*`.** 20 requests a minute per client
  address. Those endpoints are unauthenticated, and asking for a link costs
  a database write and an outbound mail.

## Routes

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | — | liveness |
| GET | `/auth/login?provider=&redirect=` | — | sign the `state`, set the nonce cookie, 302 to the provider |
| GET | `/auth/callback/:provider` | — | check the state, exchange the code, set the session cookie, 302 to the app |
| POST | `/auth/email` | — | `{ email, redirect }`: mail a one-use sign-in link |
| GET | `/auth/callback/email?token=` | — | the page the emailed link opens; changes nothing |
| POST | `/auth/email/verify` | — | that page's button: claim the link, set the session cookie, 303 to the app |
| GET | `/auth/me` | yes | `{ user: {…, providers}, expiresAt }` |
| POST | `/auth/handle/reroll` | yes | a new generated handle |
| POST | `/auth/logout` | optional | revoke this session; idempotent |
| POST | `/auth/logout-all` | yes | revoke every session for the user |
| DELETE | `/auth/account` | yes | erase the account and everything stored for it |
| GET | `/sync` | yes | which profile blobs the account has, and which profiles were deleted |
| PUT | `/sync/:profileId?device=&name=` | yes | write this device's blob; 409 if the profile was deleted, unless `resurrect=1` |
| GET | `/sync/:profileId/:deviceId` | yes | read one device's blob |
| DELETE | `/sync/:profileId` | yes | forget a profile on every device, and remember that it was forgotten |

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
returned to the page. Provider sign-in needs real OAuth apps with a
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
  `EMAIL_FROM` var in `wrangler.jsonc`. Without the key, email sign-in
  answers 503 and the two providers still work.

Finally uncomment the `routes` block in `wrangler.jsonc` so the Worker
answers at `api.guerillatype.com`, check `https://api.guerillatype.com/health`,
and only then set `GT_ACCOUNTS=1` in the Pages build environment.

**Port 8791 is pinned deliberately.** Wrangler silently increments past a
busy port, and a sibling project lost time to the app quietly talking to
the wrong API.
