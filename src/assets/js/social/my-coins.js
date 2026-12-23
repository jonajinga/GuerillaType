/* Your coins, one figure everywhere (the Shop, Trades, the Pay book, the
   head of You, the picture menu and the results card).

   Once Trades has started for the signed-in account, the account service
   keeps the coins, and its last word is kept in this browser
   (social/purse-kept.js): that is the balance, with what is still on its
   way beside it. Before that, and without an account, it is this
   browser's own count (engine/depot.js ledgerOf). */

import { getActive } from "../profiles.js";
import { ledgerOf } from "../engine/depot.js";
import { keptPurse } from "./purse-kept.js";

/* { coins, way, kept }: `way` is what has not arrived yet, `kept` whether
   the service keeps them. `ledger` is one already worked out. */
export function coinsNow(ledger = null) {
  const k = keptPurse();
  if (k) return { coins: k.coins, way: (k.coming && k.coming.coins) || 0, kept: true };
  let l = ledger;
  try { const p = getActive(); if (!l && p) l = ledgerOf(p); } catch { /* no count */ }
  return { coins: l ? l.balance : 0, way: 0, kept: false };
}
