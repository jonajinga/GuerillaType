/* The ledger over a Buy button: what a thing costs, what you have, and
   what is left after, a row each, with the figures in one column on the
   right. The Shop's Trying on card (panels/depot.js) and the sheet that
   buys one thing (social/item-sheet.js) both show it, so the two read
   alike. A list of terms and their values, so a screen reader hears each
   row as a label and its figure. */
import { htmlEscape } from "../util/dom.js";

const n = (v) => Number(v).toLocaleString("en-US");

/* The rows for something that costs `cost` with `have` coins kept. The
   first says what the cost is: Price for one thing, Total for several,
   and none where the thing's own row has just said it. */
export const buyRows = (cost, have, label = "Price") => [
  ...(label ? [{ label, coins: cost }] : []),
  { label: "You have", coins: have },
  have >= cost ? { label: "Left after", coins: have - cost, last: true } : { label: "You need", coins: cost - have, after: "more", last: true },
];
/* `coin` gives a fresh drawing of the coin for each row. `rule` puts the
   line over the first of them, under rows the page wrote itself. */
export const ledgerHtml = (rows, coin, { rule = false } = {}) => rows.map((r, i) =>
  `<div class="ledger__row${r.last ? " ledger__row--last" : ""}${rule && !i ? " ledger__row--rule" : ""}"><dt>${htmlEscape(r.label)}</dt><dd>${coin()}<span>${n(r.coins)}${r.after ? ` ${htmlEscape(r.after)}` : ""}</span></dd></div>`).join("");
