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
          // The hourly run must never reach the real IndexNow from a test;
          // test/indexnow.test.ts passes its own env and fetch.
          INDEXNOW_ON: "0",
        },
      },
    }),
  ],
  test: { setupFiles: ["./test/applyMigrations.ts"] },
});
