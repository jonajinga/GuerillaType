import { nowIso } from "./crypto.js";
import { generateHandle } from "./auth/handle.js";
import { putWelcome } from "./social/welcome.js";
import { befriendOwner } from "./social/owner-friend.js";
import type { Env } from "./env.js";
import type { NormalizedProfile, ProviderName } from "./auth/providers.js";
import type { SessionUser } from "./auth/session.js";

/* Everything a person can sign in with. "email" is not an OAuth provider
   (it never reaches providers.ts); it is the emailed-link method in
   auth/email.ts, recorded in the same identities table so an account
   lists every way into it. */
export type IdentityProvider = ProviderName | "email";

/* Account resolution, in strict order:
     1. known identity  -- this provider account has signed in before
     2. known email     -- a DIFFERENT provider already established this
                           address, so link rather than fork the account
     3. new account, unless the person asked only to sign in (`make`
        false): then null, and nothing is written, since the page has
        not asked whether they are 13 or older

   Step 2 is only safe because every way in proves the address first:
   providers.ts refuses unverified addresses, and an emailed link can only
   be followed by someone who can read that inbox. Without that guarantee,
   anyone able to set an email at one provider could take over an existing
   account at another. */
export async function resolveUser(env: Env, provider: IdentityProvider, profile: NormalizedProfile): Promise<SessionUser>;
export async function resolveUser(env: Env, provider: IdentityProvider, profile: NormalizedProfile, make: boolean): Promise<SessionUser | null>;
export async function resolveUser(
  env: Env, provider: IdentityProvider, profile: NormalizedProfile, make = true,
): Promise<SessionUser | null> {
  const email = profile.email.toLowerCase();

  const known = await env.DB.prepare(
    `SELECT u.* FROM identities i JOIN users u ON u.id = i.user_id
      WHERE i.provider = ? AND i.provider_user_id = ?`,
  ).bind(provider, profile.providerUserId).first<any>();

  if (known) {
    await env.DB.prepare(`UPDATE users SET updated_at = ? WHERE id = ?`).bind(nowIso(), known.id).run();
    return publicUser(known);
  }

  const byEmail = await env.DB.prepare(`SELECT * FROM users WHERE email = ?`).bind(email).first<any>();
  if (byEmail) {
    await env.DB.prepare(
      `INSERT INTO identities (provider, provider_user_id, user_id, email, created_at)
       VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`,
    ).bind(provider, profile.providerUserId, byEmail.id, email, nowIso()).run();
    return publicUser(byEmail);
  }

  if (!make) return null;

  const id = crypto.randomUUID();
  const handle = await uniqueHandle(env);
  const ts = nowIso();
  /* The provider also offers a display name and an avatar. Neither is
     stored: the site shows a generated handle and nothing else, so
     holding somebody's real name and photo would be data kept for no
     purpose. The columns stay in the schema, empty. */
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO users (id, email, handle, name, avatar_url, created_at, updated_at)
       VALUES (?, ?, ?, NULL, NULL, ?, ?)`,
    ).bind(id, email, handle, ts, ts),
    env.DB.prepare(
      `INSERT INTO identities (provider, provider_user_id, user_id, email, created_at)
       VALUES (?, ?, ?, ?, ?)`,
    ).bind(provider, profile.providerUserId, id, email, ts),
  ]);
  /* The welcome dispatch (22 November 2026, social/welcome.ts): once, as
     the account is made, and with it a friendship with the owner's
     account (social/owner-friend.ts, the same day). */
  await putWelcome(env, id, handle);
  await befriendOwner(env, id);
  return { id, email, handle };
}

/* handle is UNIQUE, so retry on collision. Bounded, then fall back to a
   wider discriminator rather than looping forever. */
async function uniqueHandle(env: Env): Promise<string> {
  for (let i = 0; i < 6; i++) {
    const h = generateHandle();
    const taken = await env.DB.prepare(`SELECT 1 FROM users WHERE handle = ?`).bind(h).first();
    if (!taken) return h;
  }
  return generateHandle() + "-" + crypto.randomUUID().slice(0, 4);
}

/* Give a user a fresh generated handle. The check in uniqueHandle() and
   the write here are two statements, so two rerolls can still race to the
   same name; the UNIQUE constraint is the real guard, and one retry with
   a new name settles it. */
export async function rerollHandle(env: Env, userId: string): Promise<string> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const handle = await uniqueHandle(env);
    try {
      await env.DB.prepare(`UPDATE users SET handle = ?, updated_at = ? WHERE id = ?`)
        .bind(handle, nowIso(), userId).run();
      return handle;
    } catch (e) {
      if (attempt === 1) throw e;
    }
  }
  throw new Error("unreachable");
}

export const publicUser = (u: any): SessionUser => ({ id: u.id, email: u.email, handle: u.handle });

export async function listIdentities(env: Env, userId: string): Promise<string[]> {
  const r = await env.DB.prepare(`SELECT provider FROM identities WHERE user_id = ? ORDER BY provider`)
    .bind(userId).all<{ provider: string }>();
  return (r.results ?? []).map((x) => x.provider);
}
