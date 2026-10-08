import { assertDevIsLocal, errorResponse, json, preflight, HttpError } from "./http.js";
import { runSweep } from "./sweep.js";
import * as auth from "./auth/routes.js";
import * as email from "./auth/email.js";
import * as sync from "./sync/routes.js";
import type { Env } from "./env.js";

/* Tiny matcher: ":name" segments capture. Enough for this surface, and
   it keeps the Worker dependency-free (no framework, no cold-start tax). */
function match(path: string, pattern: string): Record<string, string> | null {
  const p = path.split("/").filter(Boolean);
  const q = pattern.split("/").filter(Boolean);
  if (p.length !== q.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < q.length; i++) {
    const seg = q[i]!;
    if (seg.startsWith(":")) params[seg.slice(1)] = decodeURIComponent(p[i]!);
    else if (seg !== p[i]) return null;
  }
  return params;
}

async function route(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { pathname } = new URL(request.url);
  const m = request.method;

  if (m === "GET" && pathname === "/health") return json({ ok: true }, request, env);
  if (m === "GET" && pathname === "/auth/login") return auth.login(request, env);
  if (m === "GET" && pathname === "/auth/me") return auth.me(request, env, ctx);
  if (m === "POST" && pathname === "/auth/logout") return auth.logout(request, env);
  if (m === "POST" && pathname === "/auth/logout-all") return auth.logoutAll(request, env, ctx);
  if (m === "POST" && pathname === "/auth/handle/reroll") return auth.rerollHandle(request, env, ctx);
  if (m === "DELETE" && pathname === "/auth/account") return auth.deleteAccount(request, env, ctx);

  // Email sign-in. These sit ABOVE the generic /auth/callback/:provider
  // match on purpose: "email" is not an OAuth provider and must never
  // reach the OAuth callback.
  if (m === "POST" && pathname === "/auth/email") return email.requestLink(request, env, ctx);
  if (m === "GET" && pathname === "/auth/callback/email") return email.confirmPage(request, env);
  if (m === "POST" && pathname === "/auth/email/verify") return email.verify(request, env);

  const cb = match(pathname, "/auth/callback/:provider");
  if (cb && m === "GET") return auth.callback(request, env, cb.provider!);

  if (m === "GET" && pathname === "/sync") return sync.manifest(request, env, ctx);

  const one = match(pathname, "/sync/:profileId");
  if (one && m === "PUT") return sync.push(request, env, ctx, one.profileId!);
  if (one && m === "DELETE") return sync.forget(request, env, ctx, one.profileId!);

  const blob = match(pathname, "/sync/:profileId/:deviceId");
  if (blob && m === "GET") return sync.pull(request, env, ctx, blob.profileId!, blob.deviceId!);

  throw new HttpError(404, "not_found", "No such endpoint.");
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    try {
      // Before anything else, preflights included: a Worker configured
      // for local use must not serve a real hostname at all (http.ts).
      assertDevIsLocal(request, env);
      if (request.method === "OPTIONS") return preflight(request, env);
      return await route(request, env, ctx);
    } catch (error) {
      // Single funnel: no handler ever builds an error response or has to
      // remember to attach CORS headers.
      return errorResponse(error, request, env);
    }
  },

  /* Hourly (wrangler.jsonc, "triggers"). Deletes what has outlived its
     purpose; see src/sweep.ts for what and when. */
  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(runSweep(env));
  },
} satisfies ExportedHandler<Env>;
