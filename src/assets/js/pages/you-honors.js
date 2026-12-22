/* Your season honors, on You (/menu/you/; partials/you/header.njk;
   release 270, plans/coins.md, C2): each top three place on a ranked
   board when a season closed, newest first, from GET /honors/me. You
   see your own whether or not Show my season honors shows them to
   others. Hidden while signed out, with none, and with an account
   service from before release 270 (a 404), so the page stays as it
   was. Built only with accounts, as the block is. */

import { icon } from "../util/icons.js";
import { htmlEscape } from "../util/dom.js";

const SHOWN = 5;
const box = document.getElementById("you-honors");

async function boot() {
  if (!box || !document.querySelector('meta[name="gt-api"]')) return;
  let account;
  try {
    account = await import("../account.js");
    await account.bootAccount();
  } catch {
    return;
  }
  async function paint() {
    const a = account.getAccount();
    box.hidden = true;
    if (!(a && a.user)) return;
    let d;
    try { d = await (await import("../net/lb-api.js")).getMyHonors(); } catch { return; }
    const { honorsList, honorRows } = await import("../lb/honors.js");
    const all = honorsList(d && d.honors);
    if (!all.length) return;
    const shown = all.slice(0, SHOWN);
    document.getElementById("you-honors-list").innerHTML = honorRows(shown, icon("award"), htmlEscape);
    const note = document.getElementById("you-honors-note");
    note.textContent = all.length > shown.length ? `The newest ${shown.length} of ${all.length.toLocaleString("en-US")}.` : "";
    note.hidden = !note.textContent;
    box.hidden = false;
  }
  account.onAccountChange(paint);
  paint();
}

boot();
