/* The one fetch behind a partner keyboard in a build (release K9;
   keyboards/desk-build.js). It lives in its own file because the account
   service bundles desk-build.js through keyboards/parts.js, and a bundler
   follows even an import made on demand into the browser's network code. */

import { getActive } from "../profiles.js";
import { itemById } from "../engine/depot.js";
import { isPartnerKeyboard } from "../engine/partner-keyboards.js";
import { settledKeyboard, boardIn } from "./parts.js";

/* A page that has not read the partners' list (the typing page, the
   workbench) asks once when a build of the person's names a board it does not
   know, in a build with accounts. Resolves to true when that made it known,
   so the page draws again. Nothing is fetched with no accounts or when no
   build names one of a partner's. */
export async function knowDeskPartner(p = getActive()) {
  if (typeof document === "undefined" || !document.querySelector('meta[name="gt-api"]')) return false;
  const k = settledKeyboard(p);
  const raw = k && k.builds.map(boardIn).find((id) => id && !isPartnerKeyboard(id) && !itemById(id));
  if (!raw) return false;
  try { await (await import("../net/partner-keyboards.js")).loadPartnerKeyboards(); } catch { return false; }
  return isPartnerKeyboard(raw);
}
