/* What a person sees of which profile speaks for the account
   (social/speaks.js): the switches, on You, Account and in the notice
   shown once; the line at the top of a page whose doings count for the
   account; and the panel in place of a run that would. */

import { getProfiles } from "../profiles.js";
import { toast } from "../util/dom.js";
import { openProfile, RUN_GOING } from "../util/open-profile.js";
import { SPEAKS_HREF, SPEAKS_EVENT, accountId, candidates, notText, openName, pageProfile, speaker, speaks, stateOf } from "./speaks.js";
import { setSpeaks } from "./speaks-settle.js";

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

/* The profiles here with how each stands, two or more, or none. */
export function rows() {
  const uid = accountId(), list = getProfiles(), page = pageProfile(uid);
  const mine = uid ? candidates(list, uid) : [];
  return mine.length < 2 ? [] : mine.map((p) => ({ id: p.id, name: p.name || "Default", state: stateOf(p, list, uid, page) }));
}
export function switchRow(r, label = `${r.name} speaks for your account`) {
  const li = el("li");
  li.dataset.id = r.id;
  const row = el("label", "glist__row"), sw = el("span", "switch"), input = el("input");
  input.type = "checkbox";
  input.checked = r.state === "yes";
  input.setAttribute("aria-label", label);
  sw.append(input, el("span", "switch__track"));
  const name = el("span", "glist__label", r.name);
  if (r.state === "waiting") name.append(el("span", "glist__sub", "Waiting for your account to be read"));
  row.append(name, sw);
  li.append(row);
  input.addEventListener("change", () => { if (!setSpeaks(r.id, input.checked)) { input.checked = !input.checked; toast("Not saved: this browser has no room left for it.", "bad"); } });
  return li;
}

/* The notice, once (social/speaks-settle.js): who speaks, and a switch
   for each of the others. */
export function showNotice(told) {
  const all = rows(), who = all.find((r) => r.state === "yes"), rest = all.filter((r) => r !== who);
  if (!who || !rest.length) return;
  const d = el("dialog", "info-modal speaks-notice");
  d.id = "speaks-notice";
  d.setAttribute("aria-labelledby", "speaks-notice-title");
  const head = el("div", "info-modal__head"), title = el("h2", "info-modal__title", `${who.name} speaks for your account`), body = el("div", "info-modal__body");
  title.id = "speaks-notice-title";
  head.append(title);
  const list = el("ul", "glist__rows");
  list.append(...rest.map((r) => switchRow(r)));
  const group = el("div", "glist"), acts = el("div", "info-modal__actions"), done = el("button", "btn btn--primary", "Done");
  group.append(list);
  done.type = "button";
  done.addEventListener("click", () => d.close());
  acts.append(done);
  body.append(
    el("p", "info-modal__message", `Several profiles share this browser. Others see the picture, rank, and runs of ${who.name}, and its coins are your account’s. The profiles below keep their runs, bests, and coins to themselves. Turn on each one that is yours.`),
    group,
    el("p", "glist__footnote", "These switches are also on You, Account."),
    acts,
  );
  d.append(head, body);
  d.addEventListener("close", () => { d.remove(); told(); });
  document.body.append(d);
  d.showModal();
}

/* Pages where what a person does counts for the account. */
const PAGES = /^\/(ranked|race|d|weekly-hour|leagues|you\/trades|you\/service|games\/together|menu\/compete)\/$/;
export function mountLine() {
  if (!PAGES.test(location.pathname) || document.getElementById("speaks-line")) return;
  const at = document.querySelector("main .page-title, main h1");
  if (!at) return;
  const box = el("div", "speaks-line");
  box.id = "speaks-line";
  box.append(el("p", "speaks-line__text", `${notText()} Nothing you do here counts for it.`), actions());
  at.after(box);
  window.addEventListener(SPEAKS_EVENT, () => { if (speaks() !== "no") box.remove(); });
}
/* Change to the profile that speaks, or open the switches. */
export function actions() {
  const row = el("p", "speaks-line__acts"), who = speaker(), other = el("a", "btn btn--small btn--quiet", "Choose who speaks");
  if (who) {
    const b = el("button", "btn btn--small btn--primary", `Change to ${who.name}`);
    b.type = "button";
    b.dataset.openSpeaker = "";
    b.addEventListener("click", () => { if (!openProfile(who.id)) toast(RUN_GOING, "bad"); });
    row.append(b);
  }
  other.href = SPEAKS_HREF;
  row.append(other);
  return row;
}
/* A run that would count, asked for by a profile that does not speak:
   false, and the panel says so, or true. `panel` is the run's own. */
export function mayRun(panel, stage, { id = "", plain = "/practice/" } = {}) {
  if (speaks() !== "no") return true;
  const title = el("h2", "ranked-panel__title", `${openName()} does not speak for your account`), acts = actions(), test = el("a", "btn btn--small btn--quiet", "Ordinary test");
  if (id) title.id = id;
  acts.className = "ranked-panel__actions";
  test.href = plain;
  acts.append(test);
  panel.replaceChildren(title, el("p", "ranked-panel__body", "This run would count for your account, so only a profile that speaks for it can type it. Your own bests are kept either way."), acts);
  panel.hidden = false;
  stage.hidden = true;
  return false;
}
