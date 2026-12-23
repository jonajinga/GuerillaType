import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { cleanSummary, withoutRoom } from "../src/profile/routes.js";

/* Your room put away (src/assets/js/util/quarters-switch.js), as the live
   service has it, on a public page. The other tests run with GT_QUARTERS
   "1"; test/purse-start.test.ts has the Trades half of this. */
describe("a public page with the room put away", () => {
  it("sends no room, pet or room switch, whatever was stored", () => {
    const s = cleanSummary({ show: { quarters: true, records: true }, quarters: { step: 3, kind: "field", places: { shelf: "shelf-brass" } } });
    expect(s.quarters).toBeTruthy();
    const out = withoutRoom({ ...env, GT_QUARTERS: "0" } as any, s);
    expect("quarters" in out).toBe(false);
    expect("quarters" in out.show!).toBe(false);
    expect(out.show!.records).toBe(true);
    expect(withoutRoom({ ...env, GT_QUARTERS: "1" } as any, s)).toEqual(s);
  });
});
