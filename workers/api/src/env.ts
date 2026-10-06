export interface Env {
  DB: D1Database;
  SYNC: R2Bucket;
  AUTH_LIMIT?: RateLimit;

  APP_ORIGIN: string;
  SESSION_TTL_DAYS?: string;
  /* Extra origins allowed to make credentialed requests, comma-separated.
     For a staging site. Empty in production. */
  EXTRA_ORIGINS?: string;

  /* Signs the OAuth `state` parameter (auth/state.ts). Any long random
     string; `wrangler secret put STATE_SECRET`. */
  STATE_SECRET: string;

  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;

  /* Email sign-in (auth/email.ts). Without a key, production answers 503
     and a local http:// origin logs the link instead of sending it. */
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
}

export const sessionTtlDays = (env: Env) => Number(env.SESSION_TTL_DAYS || "30");

/* One switch drives the `Secure` cookie attribute, the __Host- prefix,
   the localhost CORS origins and whether an emailed sign-in link is also
   returned to the caller, so localhost sign-in is actually testable
   without a second code path that could drift from production. It is true
   only when the app itself is served over plain http, which production
   never is. */
export const isDev = (env: Env) => env.APP_ORIGIN.startsWith("http://");
