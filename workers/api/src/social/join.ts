import { assertTrustedOrigin, json } from "../http.js";
import { HttpError } from "../http.js";
import { nowIso } from "../crypto.js";
import { limitBy, readJsonObject } from "./common.js";
import { ensureClasses, holdBack, refuseCode, spread } from "./classes.js";
import { ensureFamilies } from "./families.js";
import { normalizeCode } from "../../../../src/assets/js/social/classes.js";
import type { Env } from "../env.js";

/* POST /join/find { code } -> { kind: "class" | "family", name }

   The one code box (plans/groups.md, "Shared decisions", 1; /join/ and
   /together/ on the site). A class's code and a family's look alike, so
   the service says which it is, and the page of that kind takes over:
   it says what is seen before anyone joins. No account. A code that
   matches nothing is counted as one typed on Join a class is, by the
   address and apart from its other use (classes.ts). */
export async function find(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  holdBack(request);
  await ensureClasses(env);
  await ensureFamilies(env);
  const code = normalizeCode((await readJsonObject(request, 256, "Too much to send.")).code);
  if (code) {
    const [c, f] = await env.DB.batch<{ id: string; name: string }>([
      env.DB.prepare(`SELECT id, name FROM classes WHERE code = ?`).bind(code),
      env.DB.prepare(`SELECT id, name FROM families WHERE code = ? AND code_until > ?`).bind(code, nowIso()),
    ]);
    const cls = c?.results?.[0], fam = f?.results?.[0];
    if (cls) {
      await limitBy(env, `cf:${cls.id}:${spread()}`);
      return json({ kind: "class", name: cls.name }, request, env);
    }
    if (fam) {
      await limitBy(env, "f:" + fam.id);
      return json({ kind: "family", name: fam.name }, request, env);
    }
  }
  await refuseCode(env, request);
  throw new HttpError(404, "no_code", "No class or family has that code. Check it with whoever gave it to you.");
}
