import { applyD1Migrations, env } from "cloudflare:test";
import { forgetKept } from "../src/kept.js";
await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
/* A test reads what it has just written; test/kept.test.ts keeps answers. */
forgetKept(true);
