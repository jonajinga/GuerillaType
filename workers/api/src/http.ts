import { isDev, isLoopbackRequest, type Env } from "./env.js";

export class HttpError extends Error {
  /* `extra` rides in the answer beside error and message, for the few
     refusals a page acts on (release 84: how long is left). */
  constructor(readonly status: number, readonly code: string, message?: string, readonly extra?: Record<string, unknown>) {
    super(message ?? code);
  }
}

/* Where a local build of the site is served: the gates use 8765, the
   Eleventy dev server 8080. Trusted ONLY when the Worker itself is running
   against an http:// app origin, which production never is. They used to
   be on the list unconditionally, which meant the production API would
   have honoured a credentialed request from whatever happened to be
   listening on a visitor's own localhost. */
const DEV_ORIGINS = [
  "http://localhost:8765", "http://127.0.0.1:8765",
  "http://localhost:8080", "http://127.0.0.1:8080",
];

/* Exact-origin allowlist. Doubles as the CSRF allowlist below -- one list,
   so the two can never disagree. Never "*": that is forbidden with
   credentials, and a wildcard here would also silently widen CSRF. */
export function credentialedOrigins(env: Env): string[] {
  const extra = (env.EXTRA_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return isDev(env) ? [env.APP_ORIGIN, ...DEV_ORIGINS, ...extra] : [env.APP_ORIGIN, ...extra];
}

export function corsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get("Origin");
  if (!origin) return {};
  // Vary unconditionally whenever an Origin is present, or a cache could
  // hand one origin's ACAO to another.
  const h: Record<string, string> = { "Vary": "Origin" };
  if (credentialedOrigins(env).includes(origin)) {
    h["Access-Control-Allow-Origin"] = origin;
    h["Access-Control-Allow-Credentials"] = "true";
    /* The site reads the time on Date to correct a device's clock for
       the times sync's changes carry (src/assets/js/util/clock.js). */
    h["Access-Control-Expose-Headers"] = "Date";
  }
  return h;
}

export function preflight(request: Request, env: Env): Response {
  return new Response(null, {
    status: 204,
    headers: {
      ...corsHeaders(request, env),
      "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,Authorization,If-Match",
      "Access-Control-Max-Age": "86400",
    },
  });
}

export function json(data: unknown, request: Request, env: Env, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      ...corsHeaders(request, env),
      ...(init.headers as Record<string, string> | undefined),
    },
  });
}

/* CSRF backstop for state-changing requests. A cross-origin page cannot
   set Authorization, so bearer callers are CSRF-immune by construction
   and return early. */
export function assertTrustedOrigin(request: Request, env: Env): void {
  if (request.headers.get("Authorization")) return;
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return;
  const origin = request.headers.get("Origin");
  if (!origin || !credentialedOrigins(env).includes(origin)) {
    throw new HttpError(403, "forbidden_origin", "Request origin is not allowed.");
  }
}

/* The local-mode switch (isDev) relaxes cookies and CORS. That is right
   for `wrangler dev` and wrong anywhere else, and the only thing that
   turned it on was one config string. A Worker that believes it is local
   but is being reached on a real hostname has been deployed with a local
   config, so it refuses everything rather than run with those relaxations,
   in the same way secretOf() in auth/state.ts refuses to sign with a
   missing secret. Called once, in index.ts, before any route runs. */
export function assertDevIsLocal(request: Request, env: Env): void {
  if (isDev(env) && !isLoopbackRequest(request)) {
    console.error("[guerillatype-api] APP_ORIGIN is http:// but this request did not arrive on a loopback address");
    throw new HttpError(500, "server_misconfigured", "This server is not configured correctly.");
  }
}

/* Read a request body, refusing it as soon as it passes `max` bytes.

   Checking Content-Length alone is not enough. A chunked HTTP/1.1 body,
   or an HTTP/2 body sent without the header, has no declared length, and
   request.arrayBuffer() would then pull the whole thing into memory, up
   to the platform's 100 MB request limit, before any check could run.
   An isolate has 128 MB and serves other requests at the same time. So
   the stream is read here with a running count and cancelled the moment
   it goes over. A declared length that is already too large is refused
   before a single byte is read; a declared length that lies is harmless,
   because HTTP framing stops the body at the declared length. */
export async function readBodyCapped(request: Request, max: number, message: string): Promise<Uint8Array> {
  const tooLarge = () => new HttpError(413, "too_large", message);
  const declared = request.headers.get("Content-Length");
  if (declared !== null && Number(declared) > max) throw tooLarge();
  if (!request.body) return new Uint8Array(0);

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await reader.cancel().catch(() => {});
      throw tooLarge();
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.byteLength; }
  return out;
}

export function errorResponse(error: unknown, request: Request, env: Env): Response {
  if (error instanceof HttpError) {
    return json({ ...(error.extra ?? {}), error: error.code, message: error.message }, request, env, { status: error.status });
  }
  // Never leak an internal message or stack to the client.
  console.error("[guerillatype-api] unhandled", error);
  return json({ error: "internal_error", message: "The server hit an error, so that did not go through. Try again in a minute." }, request, env, { status: 500 });
}
