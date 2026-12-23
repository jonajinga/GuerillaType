import { defineConfig } from "vitest/config";
import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-pool-workers";

// Read at CONFIG time and inject as a binding -- the pool's supported way
// to get schema into each test's isolated database.
const migrations = await readD1Migrations("./migrations");

export default defineConfig({
  plugins: [
    cloudflareTest({
      isolatedStorage: true,
      wrangler: { configPath: "./wrangler.jsonc" },
      miniflare: {
        bindings: {
          TEST_MIGRATIONS: migrations,
          // Production-shaped on purpose: APP_ORIGIN comes from
          // wrangler.jsonc and is https, so the tests exercise the Secure,
          // __Host- cookies and the strict origin list. The few tests that
          // need the local-http behaviour build their own env.
          STATE_SECRET: "test-state-secret-0123456789abcdef",
          RESEND_API_KEY: "test-resend-key",
          GOOGLE_CLIENT_ID: "test-google-id",
          GOOGLE_CLIENT_SECRET: "test-google-secret",
          GITHUB_CLIENT_ID: "test-github-id",
          GITHUB_CLIENT_SECRET: "test-github-secret",
          // wrangler.jsonc ships LIVE_ON "1" (release 479); the live races'
          // tests do not depend on it. The one test of the off switch
          // passes its own env.
          LIVE_ON: "1",
          // Off in wrangler.jsonc until the rooms open (src/play/).
          PLAY_ON: "1",
          PAD_ON: "1",
          // The tests of the limit by the minute ask for more links than a
          // network has in a day; test/service-limits.test.ts tests the
          // day's limit with an env of its own.
          MAIL_NETWORK_DAILY: "1000",
          // The room's things are tested with the room shown; the tests of
          // the room put away pass their own env.
          GT_QUARTERS: "1",
          // The hourly run must never reach the real IndexNow from a test;
          // test/indexnow.test.ts passes its own env and fetch.
          INDEXNOW_ON: "0",
        },
      },
    }),
  ],
  /* Time limits, so a slow machine fails a test with its name instead of
     a run that hangs without a word (plans/open-source.md, angle 3). A
     test here replays whole runs and games in the local runtime, which
     takes a few seconds on a quiet machine and several times that on a
     busy one or a free runner. */
  test: { setupFiles: ["./test/applyMigrations.ts"], testTimeout: 60_000, hookTimeout: 60_000, teardownTimeout: 30_000 },
});
