import { DAY_MS, isoIn, nowIso, randomToken, sha256Hex } from "../crypto.js";
import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { isDev, type Env } from "../env.js";
import { resolveUser } from "../db.js";
import { mintSession, sessionCookie } from "./session.js";
import { landing, limit, safeRedirectPath } from "./routes.js";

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
      exactly as with sessions. */

const LINK_TTL_MINUTES = 15;
const MAX_LINKS_PER_WINDOW = 3;

// Deliberately loose. The only real test of an address is whether the
// mail arrives; this just rejects what is obviously not one.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normaliseEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (email.length < 6 || email.length > 254 || !EMAIL_RE.test(email)) return null;
  return email;
}

/* POST /auth/email  { email, redirect } */
export async function requestLink(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);

  let body: { email?: unknown; redirect?: unknown };
  try { body = await request.json(); } catch { throw new HttpError(400, "bad_request", "Expected a JSON body."); }

  const email = normaliseEmail(body.email);
  // A malformed address is the one thing worth reporting: it says nothing
  // about whether an account exists.
  if (!email) throw new HttpError(400, "bad_email", "That does not look like an email address.");
  const redirect = safeRedirectPath(typeof body.redirect === "string" ? body.redirect : null);

  // Old rows are swept here, off the response path, rather than by a cron
  // this Worker would otherwise need.
  ctx.waitUntil(
    env.DB.prepare(`DELETE FROM magic_links WHERE expires_at < ?`).bind(isoIn(-DAY_MS)).run().then(() => {}, () => {}),
  );

  // Per-address throttle, so nobody can use this endpoint to bury a
  // stranger's inbox. Over the limit we answer exactly as if we had sent.
  const since = isoIn(-LINK_TTL_MINUTES * 60_000);
  const recent = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM magic_links WHERE email = ? AND created_at > ?`,
  ).bind(email, since).first<{ n: number }>();
  if ((recent?.n ?? 0) >= MAX_LINKS_PER_WINDOW) return json({ ok: true }, request, env);

  const token = randomToken(32);
  await env.DB.prepare(
    `INSERT INTO magic_links (id, email, redirect, created_at, expires_at) VALUES (?, ?, ?, ?, ?)`,
  ).bind(await sha256Hex(token), email, redirect, nowIso(), isoIn(LINK_TTL_MINUTES * 60_000)).run();

  const link = `${new URL(request.url).origin}/auth/callback/email?token=${encodeURIComponent(token)}`;
  await deliver(env, email, link);

  // The link itself is returned ONLY on a local http:// origin, so sign-in
  // can be exercised end to end without a mail provider. isDev() is the
  // same switch that drops `Secure` from the cookies; it cannot be true in
  // production, where APP_ORIGIN is https.
  return json(isDev(env) ? { ok: true, devLink: link } : { ok: true }, request, env);
}

async function deliver(env: Env, email: string, link: string): Promise<void> {
  if (!env.RESEND_API_KEY) {
    if (isDev(env)) { console.log(`[guerillatype-api] sign-in link for ${email}: ${link}`); return; }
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

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.EMAIL_FROM || "GuerillaType <signin@guerillatype.com>",
      to: [email],
      subject: "Your GuerillaType sign-in link",
      text,
      html,
    }),
  });
  if (!res.ok) {
    console.error("[guerillatype-api] mail provider refused", res.status);
    throw new HttpError(502, "email_failed", "The sign-in email could not be sent. Try again shortly.");
  }
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* GET /auth/callback/email?token=  -- the page the emailed link opens.
   It changes nothing. See point 2 in the header. */
export function confirmPage(request: Request, env: Env): Response {
  const token = new URL(request.url).searchParams.get("token") ?? "";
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
    <input type="hidden" name="token" value="${escapeHtml(token)}">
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

/* POST /auth/email/verify  (form-encoded: token) */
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

  let token = "";
  try { token = String((await request.formData()).get("token") ?? ""); } catch { /* handled below */ }
  if (!token) return bounce(env, "expired_link");

  // Claim the row in one statement. A second submit of the same token
  // matches nothing, because used_at is no longer NULL.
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
  const { token: sessionToken, expiresAt } = await mintSession(env, user.id, request.headers.get("User-Agent"));

  return new Response(null, {
    status: 303,
    headers: {
      Location: landing(env, row.redirect),
      "Set-Cookie": sessionCookie(env, sessionToken, expiresAt),
    },
  });
}

const bounce = (env: Env, reason: string) =>
  Response.redirect(`${env.APP_ORIGIN}/settings/?auth_error=${encodeURIComponent(reason)}`, 303);
