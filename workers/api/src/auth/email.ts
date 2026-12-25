import { DAY_MS, hmacSha256, isoIn, nowIso, randomToken, sha256Hex } from "../crypto.js";
import { HttpError, assertTrustedOrigin, json, readBodyCapped } from "../http.js";
import { devLinksAllowed, type Env } from "../env.js";
import { resolveUser } from "../db.js";
import { mailable, signInHere } from "./place.js";
import { clientKey, landing, limit, safeRedirectPath } from "./routes.js";
import { checkPerson } from "../person-check.js";
import { sweepExpiredLinks } from "../sweep.js";

/* Sign-in by emailed link.

   Not everyone has a Google or a GitHub account, and nobody should need
   one to keep their typing history. There is still no password: the link
   IS the proof, because only someone who can read that inbox can follow
   it. That is the same guarantee the two OAuth providers give ("this
   address is verified"), so an emailed link may safely join an existing
   account that has the same address.

   Four things this file is careful about.

   1. NO ENUMERATION. POST /auth/email answers the same way whether or not
      the address has an account, has asked too often, or is brand new.

   2. MAIL SCANNERS. Corporate mail gateways and some clients fetch every
      link in a message before the person sees it. If the GET signed you
      in, the scanner would spend the link and the person would find it
      already used. So the GET only shows a page with one button, and the
      button POSTs. Scanners do not submit forms.

   3. LOGIN CSRF. The POST is refused unless it comes from this origin's
      own page, so another site cannot post an attacker's valid token on a
      visitor's behalf and sign them in to the attacker's account.

   4. ONE USE. The token row is claimed with a single UPDATE that only
      matches an unused, unexpired row, so two racing submits cannot both
      succeed. The raw token is never stored: the primary key is its hash,
      exactly as with sessions.

   And what it costs. Every request for a link is a database write and,
   past the throttles, an outbound mail that somebody pays for. Anyone can
   ask, for any address. So the page's check that a person is asking comes
   first (person-check.ts), while EMAIL_CHECK_ON is "1" and
   TURNSTILE_SECRET is set, and then the
   limits, from the narrowest out: 3 unused links per address per 15
   minutes, 5 per address per day, 20 requests a minute and
   MAIL_NETWORK_DAILY links a UTC day per client network, and a global
   number of mails per UTC day (MAIL_DAILY_LIMIT), kept below the mail
   provider's quota. The first two answer as if they had sent, so they
   reveal nothing; the last two are the same for every address.

   A third of the day's mails is kept for addresses that already have an
   account. Once the rest is spent, everyone is answered alike
   ({ ok, limited: true }), and the page says that a link comes only if
   the address has an account. The mail is then sent after the answer, so
   the time it takes says nothing either. A page from before release 612,
   kept open or kept by a service worker, sends no `token` field and
   cannot say that, so it is told that email sign-in is not available.

   A network's day is counted under a keyed hash of its address and the
   day, never the address, and the count is deleted once the day is over
   (src/sweep.ts).

   Retention. A row holds the address a link was sent to. A used link is
   deleted as soon as it has expired (fifteen minutes after it was sent;
   until then it still counts towards the fifteen-minute limit), by the
   next sweep. An unused one is kept about a day past its expiry, because
   the per-address daily limit has to be able to count it until then.
   Sweeps run whenever a link is sent and hourly (src/sweep.ts). */

const LINK_TTL_MINUTES = 15;
const MAX_LINKS_PER_WINDOW = 3;
const MAX_LINKS_PER_DAY = 5;
const DEFAULT_MAIL_DAILY_LIMIT = 90;
const DEFAULT_MAIL_NETWORK_DAILY = 15;
// Both bodies are a few dozen bytes: an address and a path, or a token.
const MAX_BODY_BYTES = 4096;
// Rows removed per sweep. Bounded so that a sweep can never be a scan of
// a table some flood has filled.
const SWEEP_BATCH = 200;

// Deliberately loose. The only real test of an address is whether the
// mail arrives; this just rejects what is obviously not one.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normaliseEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (email.length < 6 || email.length > 254 || !EMAIL_RE.test(email)) return null;
  return email;
}

/* POST /auth/email  { email, redirect, token, only }

   `only`: the link signs in, and makes no account if there is none. The
   answer here is the same either way; the link says so when followed. */
export async function requestLink(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);

  // Read with a byte limit: this endpoint is open to anyone, and an
  // unlimited body would be parsed whole before anything looked at it.
  let body: { email?: unknown; redirect?: unknown; token?: unknown; only?: unknown };
  const raw = await readBodyCapped(request, MAX_BODY_BYTES, "That request is too large.");
  try { body = JSON.parse(new TextDecoder().decode(raw)) ?? {}; } catch { throw new HttpError(400, "bad_request", "Expected a JSON body."); }
  if (typeof body !== "object") throw new HttpError(400, "bad_request", "Expected a JSON body.");

  const email = normaliseEmail(body.email);
  // A malformed address is the one thing worth reporting: it says nothing
  // about whether an account exists.
  if (!email) throw new HttpError(400, "bad_email", "That does not look like an email address.");
  const redirect = safeRedirectPath(typeof body.redirect === "string" ? body.redirect : null);
  if (env.EMAIL_CHECK_ON === "1" && env.TURNSTILE_SECRET) {
    await checkPerson(env, body.token,
      "The check that you are a person did not finish. Reload the page and try again, or sign in with Google, GitHub or a passkey.",
      "The check that you are a person could not be reached. Try again shortly, or sign in with Google, GitHub or a passkey.");
  }

  // How much of the day's mail is spent decides the answer, before
  // anything about this address is looked at.
  const cap = countOf(env.MAIL_DAILY_LIMIT, DEFAULT_MAIL_DAILY_LIMIT);
  const open = cap - Math.floor(cap / 3);
  const day = nowIso().slice(0, 10);
  const spent = (await env.DB.prepare(`SELECT sent FROM mail_budget WHERE day = ?`).bind(day).first<{ sent: number }>())?.sent ?? 0;
  if (spent >= cap) throw mailSpent();
  const limited = spent >= open;
  if (limited && !("token" in body)) throw mailSpent();
  const done = (extra: Record<string, unknown> = {}) => json({ ok: true, ...(limited ? { limited: true } : {}), ...extra }, request, env);

  await spendNetwork(env, request, day);
  // Per-address throttles, so nobody can use this endpoint to bury a
  // stranger's inbox. Over either limit we answer exactly as if we had
  // sent. Both counts come from one read of the (email, created_at) index.
  // The fifteen-minute limit counts every link sent. The daily one counts
  // only links nobody followed, which is what a flood of unwanted mail
  // looks like; someone signing in on several devices in a day is not
  // held back by it.
  const counts = await env.DB.prepare(
    `SELECT COALESCE(SUM(created_at > ?), 0) AS recent,
            COALESCE(SUM(used_at IS NULL), 0) AS today
       FROM magic_links WHERE email = ? AND created_at > ?`,
  ).bind(isoIn(-LINK_TTL_MINUTES * 60_000), email, isoIn(-DAY_MS)).first<{ recent: number; today: number }>();
  if ((counts?.recent ?? 0) >= MAX_LINKS_PER_WINDOW || (counts?.today ?? 0) >= MAX_LINKS_PER_DAY) {
    return done();
  }

  if (limited) {
    const known = await env.DB.prepare(`SELECT 1 FROM users WHERE email = ?`).bind(email).first();
    if (!known) return done();
  }

  const send = async (): Promise<string> => {
    await spendMailBudget(env, day, cap);
    const link = (await makeLink(env, request, email, redirect)) + (body.only === true ? "&only=1" : "");

    // Old rows are swept here, off the response path, and only when a row
    // was just added: the table cannot grow without this running, and a
    // request that was throttled or refused does no work at all. The
    // sweep reads the expires_at index and removes at most SWEEP_BATCH
    // rows. It used to run on every request and read the whole table each
    // time, so a day's reads grew with the square of a day's requests. The
    // hourly sweep (src/sweep.ts) covers quiet days.
    ctx.waitUntil(sweepExpiredLinks(env, SWEEP_BATCH).then(() => {}, () => {}));

    await deliver(env, request, email, link);
    return link;
  };
  // The link itself is returned ONLY by a Worker that is local on every
  // count: http:// app origin, DEV_LINKS=1, and a request that reached it
  // on a loopback address (env.ts, devLinksAllowed). That is what lets
  // sign-in be exercised end to end without a mail provider. It used to
  // take only the first of those, so one config value turned a deployed
  // Worker into one that signed anyone in as anyone.
  const dev = devLinksAllowed(env, request);
  if (limited && !dev) {
    ctx.waitUntil(send().then(() => {}, (e) => console.error("[guerillatype-api] a sign-in link was not sent", e instanceof HttpError ? e.code : e)));
    return done();
  }
  const link = await send();
  return done(dev ? { devLink: link } : {});
}

async function makeLink(env: Env, request: Request, email: string, redirect: string): Promise<string> {
  const token = randomToken(32);
  await env.DB.prepare(
    `INSERT INTO magic_links (id, email, redirect, created_at, expires_at) VALUES (?, ?, ?, ?, ?)`,
  ).bind(await sha256Hex(token), email, redirect, nowIso(), isoIn(LINK_TTL_MINUTES * 60_000)).run();
  return `${new URL(request.url).origin}/auth/callback/email?token=${encodeURIComponent(token)}`;
}

/* POST /auth/place/mail { ref } -> { ok }: a link to the address of the
   account put away in this browser (place.ts), which the page is never
   told. Nobody types an address, and only a browser that holds the place
   can ask, so no check that a person is asking; the limits on one
   mailbox, one network, and the day hold as for any link. */
export async function mailPlace(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  const email = await mailable(request, env);
  const day = nowIso().slice(0, 10);
  await spendNetwork(env, request, day);
  const n = await env.DB.prepare(
    `SELECT COALESCE(SUM(created_at > ?), 0) AS recent, COALESCE(SUM(used_at IS NULL), 0) AS today FROM magic_links WHERE email = ? AND created_at > ?`,
  ).bind(isoIn(-LINK_TTL_MINUTES * 60_000), email, isoIn(-DAY_MS)).first<{ recent: number; today: number }>();
  if ((n?.recent ?? 0) >= MAX_LINKS_PER_WINDOW || (n?.today ?? 0) >= MAX_LINKS_PER_DAY) {
    throw new HttpError(429, "sent_already", "Links were sent a short while ago. Look in your mail, and in its junk folder.");
  }
  await spendMailBudget(env, day, countOf(env.MAIL_DAILY_LIMIT, DEFAULT_MAIL_DAILY_LIMIT));
  const link = await makeLink(env, request, email, "/who/");
  await deliver(env, request, email, link);
  return json({ ok: true, ...(devLinksAllowed(env, request) ? { devLink: link } : {}) }, request, env);
}

/* Count one mail against today's global budget, or refuse. One statement,
   so concurrent requests cannot both take the last one: the update only
   happens while the count is under the limit, and RETURNING says whether
   it did. The day is UTC, which is also when the provider resets. */
async function spendMailBudget(env: Env, day: string, cap: number): Promise<void> {
  const row = await env.DB.prepare(
    `INSERT INTO mail_budget (day, sent) VALUES (?, 1)
     ON CONFLICT (day) DO UPDATE SET sent = sent + 1 WHERE sent < ?
     RETURNING sent`,
  ).bind(day, cap).first<{ sent: number }>();
  if (!row) throw mailSpent();
}

const countOf = (set: string | undefined, usual: number) => {
  const n = Number(set);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : usual;
};
const mailSpent = () => {
  console.error("[guerillatype-api] daily sign-in mail budget is spent");
  return new HttpError(503, "email_unavailable", "Email sign-in is not available right now. Try again tomorrow, or sign in with Google, GitHub or a passkey.");
};

/* One link asked for from this client network today, or a refusal, the
   same whatever the address. A 403, since the page answers every 429
   with "Wait a minute", which is not true of a day. */
async function spendNetwork(env: Env, request: Request, day: string): Promise<void> {
  const who = (await hmacSha256(env.STATE_SECRET, `mail-network:${day}:${clientKey(request.headers.get("CF-Connecting-IP"))}`)).slice(0, 32);
  const row = await env.DB.prepare(
    `INSERT INTO mail_networks (day, who, n) VALUES (?, ?, 1)
     ON CONFLICT (day, who) DO UPDATE SET n = n + 1 WHERE n < ?
     RETURNING n`,
  ).bind(day, who, countOf(env.MAIL_NETWORK_DAILY, DEFAULT_MAIL_NETWORK_DAILY)).first<{ n: number }>();
  if (!row) {
    throw new HttpError(403, "network_limit", "Too many sign-in links were asked for from your network today. Try again tomorrow, or sign in with Google, GitHub or a passkey.");
  }
}

async function deliver(env: Env, request: Request, email: string, link: string): Promise<void> {
  if (!env.RESEND_API_KEY) {
    if (devLinksAllowed(env, request)) { console.log(`[guerillatype-api] sign-in link for ${email}: ${link}`); return; }
    console.error("[guerillatype-api] RESEND_API_KEY is not set; cannot send sign-in mail");
    throw new HttpError(503, "email_unavailable", "Email sign-in is not available right now.");
  }
  const text =
    `Use this link to sign in to GuerillaType:\n\n${link}\n\n` +
    `It works once and expires in ${LINK_TTL_MINUTES} minutes. ` +
    `If you did not ask for it, you can ignore this message and nothing will happen.\n`;
  const html =
    `<p>Use this link to sign in to GuerillaType:</p>` +
    `<p><a href="${escapeHtml(link)}">Sign in to GuerillaType</a></p>` +
    `<p>It works once and expires in ${LINK_TTL_MINUTES} minutes. ` +
    `If you did not ask for it, you can ignore this message and nothing will happen.</p>`;

  const sent = await sendMail(env, { to: email, subject: "Your GuerillaType sign-in link", text, html, replyTo: env.REPLY_TO });
  if (!sent) throw new HttpError(502, "email_failed", "The sign-in email could not be sent. Try again shortly.");
}

/* One mail, through the sign-in mail service (Resend). The one path every
   mail from this Worker takes: the sign-in links above, and the owner's
   alert of a new message (messages/routes.ts). False when the provider
   refused it; the caller decides what that means. */
export async function sendMail(env: Env, mail: { to: string; subject: string; text: string; html: string; replyTo?: string }): Promise<boolean> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.EMAIL_FROM || "GuerillaType <signin@guerillatype.com>",
      to: [mail.to],
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      // Set only as a Worker secret, never written in the repository.
      ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
    }),
  });
  if (!res.ok) {
    console.error("[guerillatype-api] mail provider refused", res.status);
    return false;
  }
  return true;
}

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* GET /auth/callback/email?token=  -- the page the emailed link opens.
   It changes nothing. See point 2 in the header. */
export function confirmPage(request: Request, env: Env): Response {
  const asked = new URL(request.url).searchParams;
  const token = asked.get("token") ?? "";
  if (!token) return bounce(env, "expired_link");

  const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Sign in to GuerillaType</title>
<style>
  :root { color-scheme: light dark; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; font: 17px/1.5 Georgia, "Times New Roman", serif; background: #f6f5f1; color: #111; }
  main { max-width: 26rem; padding: 2rem; text-align: center; }
  h1 { font-size: 1.6rem; margin: 0 0 .75rem; }
  p { margin: 0 0 1.5rem; }
  button { font: 600 1rem/1 system-ui, sans-serif; padding: .9rem 1.4rem; border: 1px solid #111; background: #111; color: #f6f5f1; cursor: pointer; }
  button:focus-visible { outline: 3px solid #111; outline-offset: 3px; }
  small { display: block; margin-top: 1.5rem; color: #555; font: .85rem/1.4 system-ui, sans-serif; }
  @media (prefers-color-scheme: dark) {
    body { background: #111; color: #f6f5f1; }
    button { border-color: #f6f5f1; background: #f6f5f1; color: #111; }
    button:focus-visible { outline-color: #f6f5f1; }
    small { color: #aaa; }
  }
</style>
</head>
<body>
<main>
  <h1>Finish signing in</h1>
  <p>Press the button to sign in to GuerillaType on this device.</p>
  <form method="post" action="/auth/email/verify">
    <input type="hidden" name="token" value="${escapeHtml(token)}">${asked.get("only") === "1" ? '<input type="hidden" name="only" value="1">' : ""}
    <button type="submit">Sign in to GuerillaType</button>
  </form>
  <small>This link works once. If you did not ask for it, close this page.</small>
</main>
</body>
</html>`;

  return new Response(page, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      // The address of this page contains the token, so it must never
      // be sent to another site as a referrer. NOT `no-referrer`: under
      // that policy a browser sends `Origin: null` on this page's own
      // form post, and verify() below would refuse every real submit.
      // `same-origin` withholds the referrer from every other origin and
      // still lets this API see its own origin on its own form.
      "Referrer-Policy": "same-origin",
      "X-Frame-Options": "DENY",
      "X-Content-Type-Options": "nosniff",
      // No scripts at all. The form posts back here, and form-action also
      // has to name the app: Chromium applies it to the redirect that
      // FOLLOWS a form post, and a successful sign-in redirects there.
      // With only 'self' the browser cancels that hop and the button
      // appears to do nothing.
      "Content-Security-Policy": `default-src 'none'; style-src 'unsafe-inline'; form-action 'self' ${env.APP_ORIGIN}; base-uri 'none'; frame-ancestors 'none'`,
    },
  });
}

/* POST /auth/email/verify  (form-encoded: token, only) */
export async function verify(request: Request, env: Env): Promise<Response> {
  await limit(env, request);

  // Same-origin only. This is a form post from the page above, so the
  // app's own origin is NOT what we expect here: the Origin header is this
  // API's origin. Anything else is another site posting on a visitor's
  // behalf, which is the login CSRF this check exists to stop.
  const origin = request.headers.get("Origin");
  if (!origin || origin !== new URL(request.url).origin) {
    throw new HttpError(403, "forbidden_origin", "Request origin is not allowed.");
  }

  // The form carries one token of 43 characters. Read with a byte limit,
  // as requestLink does: nothing has authenticated this request yet.
  const raw = await readBodyCapped(request, MAX_BODY_BYTES, "That request is too large.");
  const form = new URLSearchParams(new TextDecoder().decode(raw));
  const token = form.get("token") ?? "";
  if (!token) return bounce(env, "expired_link");

  /* Asked for only to sign in, and the address has no account: say so,
     and make none. The link is not used up. Only somebody who can read
     that mailbox holds the token, so nobody else learns it. */
  if (form.get("only") === "1") {
    const to = await env.DB.prepare(
      `SELECT EXISTS (SELECT 1 FROM users u WHERE u.email = m.email)
           OR EXISTS (SELECT 1 FROM identities i WHERE i.provider = 'email' AND i.provider_user_id = m.email) AS has
         FROM magic_links m WHERE m.id = ? AND m.used_at IS NULL AND m.expires_at > ?`,
    ).bind(await sha256Hex(token), nowIso()).first<{ has: number }>();
    if (to && !to.has) return bounce(env, "no_account");
  }

  // Claim the row in one statement. A second submit of the same token
  // matches nothing, because used_at is no longer NULL. The row is not
  // deleted here because the fifteen-minute limit still counts it; the
  // sweep deletes it the moment it expires (src/sweep.ts).
  const row = await env.DB.prepare(
    `UPDATE magic_links SET used_at = ?
      WHERE id = ? AND used_at IS NULL AND expires_at > ?
      RETURNING email, redirect`,
  ).bind(nowIso(), await sha256Hex(token), nowIso()).first<{ email: string; redirect: string }>();
  if (!row) return bounce(env, "expired_link");

  // The provider id for an email identity is the address itself: it is the
  // only stable thing we know about this sign-in method.
  const user = await resolveUser(env, "email", {
    providerUserId: row.email, email: row.email, name: null, avatarUrl: null,
  });
  /* The link reached the person's own mail, which proves who they are, so
     it also opens a place put away in this browser (place.ts). */
  const { cookies } = await signInHere(env, request, user.id, true, row.redirect.startsWith("/who/"));
  const headers = new Headers({ Location: landing(env, row.redirect) });
  for (const c of cookies) headers.append("Set-Cookie", c);
  return new Response(null, { status: 303, headers });
}

const bounce = (env: Env, reason: string) =>
  Response.redirect(`${env.APP_ORIGIN}/settings/?auth_error=${encodeURIComponent(reason)}`, 303);
