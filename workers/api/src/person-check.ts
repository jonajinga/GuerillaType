import { HttpError } from "./http.js";
import type { Env } from "./env.js";

/* The check that a person is sending: Cloudflare Turnstile's token, which
   the site's page got (src/assets/js/util/person-check.js), looked at
   once with TURNSTILE_SECRET. Used by the contact form
   (messages/routes.ts) and by the emailed sign-in link (auth/email.ts),
   each with its own words for what to do next. */
export async function checkPerson(env: Env, token: unknown, refused: string, unreachable: string): Promise<void> {
  const refuse = () => new HttpError(400, "challenge", refused);
  if (typeof token !== "string" || !token || token.length > 4096) throw refuse();
  let ok = false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // No client address: the check works without it, and it is not ours to pass on.
      body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token }),
    });
    const out = (await res.json().catch(() => null)) as { success?: unknown } | null;
    ok = res.ok && !!out && out.success === true;
  } catch {
    throw new HttpError(503, "challenge_unavailable", unreachable);
  }
  if (!ok) throw refuse();
}
