/* Settings, Account, Notifications (release 78; plans/boards.md, P.1 A
   to P.6 A, as drawn): On this device, the five kinds' switches, the
   owner's own, and quiet hours.

   Only in the build with accounts (partials/settings/account.njk), and
   mounted by pages/settings-boot.js only when the sub-page is there.
   Signed in, it asks the account service once about this device (GET
   /push/subscription). The browser's permission is asked only when On
   this device is turned on (social/push-device.js, turnOn). Each change
   to a switch or to quiet hours is saved with the device as it is made,
   and put back if the save fails. Nothing is kept in the profile: the
   choices belong to this device.

   Not ready (no key pair, or an account service from before release 78):
   the sub-page says so and offers nothing to press. On an iPhone or iPad
   outside the Home Screen app, it shows P.5's two steps instead. */

import { bootAccount, getAccount, onAccountChange } from "../account.js";
import { $ } from "../util/dom.js";
import { cleanGroups, cleanQuiet, defaultGroups, QUIET_DEFAULT } from "../social/push-rules.js";
import { canPush, currentSubscription, needsHomeScreen, permission, saveChoices, turnOff, turnOn } from "../social/push-device.js";

export const SAY = {
  notReady: "Notifications are not ready yet. Try again later.",
  signedOut: "Sign in to get notifications on this device.",
  homeScreen: "On an iPhone or iPad: Share, then Add to Home Screen. Open GuerillaType from there to turn these on.",
  unsupported: "This browser cannot show notifications from a site.",
  blocked: "This browser blocks notifications from this site. Allow them in the browser's settings to turn these on.",
  failed: "Notifications could not be turned on. Check your connection and try again.",
  saveFailed: "That change was not saved. Check your connection and try again.",
};

export function mountPushSettings({ signal } = {}) {
  const on = $("#push-on");
  const status = $("#push-status");
  const kinds = $("#push-kinds");
  const quietGroup = $("#push-quiet-group");
  const ownerRow = $("#push-owner-row");
  const quiet = $("#push-quiet");
  const from = $("#push-quiet-from");
  const to = $("#push-quiet-to");
  const value = $("#push-open-value");
  if (!on || !status) return;
  const boxes = [...document.querySelectorAll("[data-push-group]")];
  let info = null;       // the service's answer: { key, owner, device, defaults }
  let device = null;     // this device as the service keeps it, or null
  let seq = 0;

  const say = (msg) => { status.textContent = msg || ""; status.hidden = !msg; };
  const showGroups = (yes) => { kinds.hidden = !yes; quietGroup.hidden = !yes; };

  function choices() {
    const groups = {};
    for (const b of boxes) groups[b.dataset.pushGroup] = b.checked;
    return { groups: cleanGroups({ ...(device ? device.groups : defaultGroups()), ...groups }), quiet: cleanQuiet({ on: quiet.checked, from: Number(from.value), to: Number(to.value) }) };
  }

  function paint() {
    const isOn = !!device;
    on.checked = isOn;
    if (value) value.textContent = info ? (isOn ? "On" : "Off") : "";
    showGroups(isOn);
    if (ownerRow) ownerRow.hidden = !(info && info.owner);
    if (!isOn) return;
    const g = cleanGroups(device.groups);
    for (const b of boxes) b.checked = !!g[b.dataset.pushGroup];
    const q = cleanQuiet(device.quiet);
    quiet.checked = q.on;
    from.value = String(q.from);
    to.value = String(q.to);
    from.disabled = to.disabled = !q.on;
  }

  async function load(session) {
    const mine = ++seq;
    info = null; device = null;
    on.disabled = true;
    paint();
    if (!session) { say(SAY.signedOut); return; }
    let r;
    try {
      r = await (await import("../net/push-api.js")).getPush();
    } catch (e) {
      if (mine !== seq) return;
      say(SAY.notReady);
      return;
    }
    if (mine !== seq) return;
    info = r;
    /* On here means the service keeps this device and the browser still
       has the same address; either alone is off. */
    const sub = await currentSubscription();
    if (mine !== seq) return;
    device = r.device && sub && sub.endpoint === r.device.endpoint ? r.device : null;
    paint();
    if (device) { on.disabled = false; say(""); return; }
    if (needsHomeScreen()) { say(SAY.homeScreen); return; }
    if (!canPush()) { say(SAY.unsupported); return; }
    if (permission() === "denied") { say(SAY.blocked); return; }
    on.disabled = false;
    say("");
  }

  on.addEventListener("change", async () => {
    if (!info) { on.checked = false; return; }
    on.disabled = true;
    if (on.checked) {
      const defaults = info.defaults || { groups: defaultGroups(), quiet: { ...QUIET_DEFAULT } };
      const r = await turnOn(info.key, { groups: defaults.groups, quiet: defaults.quiet });
      if (r.ok && r.device) {
        device = r.device;
        say("");
      } else {
        device = null;
        say(r.why === "denied" ? SAY.blocked : r.why === "dismissed" ? "" : r.why === "unsupported" ? SAY.unsupported : SAY.failed);
      }
      paint();
      on.disabled = r.why === "denied" || r.why === "unsupported";
      return;
    }
    try {
      await turnOff();
      device = null;
      say("");
    } catch {
      say(SAY.saveFailed);
    }
    paint();
    on.disabled = false;
  }, { signal });

  const save = (el) => async () => {
    if (!device) return;
    const before = device;
    el.disabled = true;
    try {
      const r = await saveChoices(choices());
      if (r && r.device) device = r.device;
      say("");
    } catch {
      device = before;
      say(SAY.saveFailed);
    }
    paint();
    el.disabled = el === from || el === to ? !quiet.checked : false;
  };
  for (const el of [...boxes, quiet, from, to]) el.addEventListener("change", save(el), { signal });

  bootAccount().then(() => load(getAccount()));
  const off = onAccountChange((s) => load(s));
  if (signal) signal.addEventListener("abort", off);
}

export default { mountPushSettings };
