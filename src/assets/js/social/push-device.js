/* Notifications on this device, the browser's half (release 78;
   plans/boards.md, P.2 and P.5). Settings (pages/push-settings.js) and
   the inbox's offer (pages/inbox-page.js) share it.

   Nothing here runs until a page asks: the browser's permission is asked
   only inside turnOn(), which only a press of Turn on or of the switch
   On this device calls (P.2 A). Turning on asks the browser for a push
   address with the account service's public key, and sends the account
   service that address, the device's keys and its choices. Turning off
   deletes them there, and the browser forgets the address.

   On an iPhone or iPad a site can notify only once it is added to the
   Home Screen and opened from there (Apple's rule): needsHomeScreen()
   says when to show P.5's two steps in place of Turn on. */

import { cleanGroups, cleanQuiet } from "./push-rules.js";

/* Not now hides the inbox's offer for 30 days on this device (P.2 A). */
export const LATER_KEY = "gt:push-offer-later";
export const LATER_DAYS = 30;
export function offerHidden(now = Date.now()) {
  try {
    const t = Number(localStorage.getItem(LATER_KEY));
    return Number.isFinite(t) && t > 0 && now - t < LATER_DAYS * 86400000;
  } catch { return false; }
}
export function hideOffer(now = Date.now()) {
  try { localStorage.setItem(LATER_KEY, String(now)); } catch {}
}

/* An iPhone, iPod or iPad, which says it is a Mac when it asks for the
   full site but has a touch screen. */
export function isAppleMobile(nav = navigator) {
  const ua = String(nav.userAgent || "");
  return /\b(iPhone|iPad|iPod)\b/.test(ua) || (/\bMacintosh\b/.test(ua) && (nav.maxTouchPoints || 0) > 1);
}
export function inHomeScreenApp(win = window) {
  if (win.navigator.standalone === true) return true;
  try { return win.matchMedia("(display-mode: standalone)").matches; } catch { return false; }
}
export const needsHomeScreen = (win = window) => isAppleMobile(win.navigator) && !inHomeScreenApp(win);
export const canPush = (win = window) => "serviceWorker" in win.navigator && "PushManager" in win && "Notification" in win;
export const permission = () => ("Notification" in window ? Notification.permission : "denied");

function bytesOf(b64) {
  const s = String(b64).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(s + "=".repeat((4 - (s.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
function sameKey(sub, key) {
  const had = sub && sub.options && sub.options.applicationServerKey;
  if (!had) return false;
  const a = new Uint8Array(had), b = bytesOf(key);
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

/* The service worker that shows notifications, once it is running. */
async function worker() {
  const reg = await Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, no) => setTimeout(() => no(Object.assign(new Error("no worker"), { code: "no_worker" })), 10000)),
  ]);
  return reg;
}

/* This browser's push address for the site, or null. */
export async function currentSubscription() {
  if (!canPush()) return null;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    return reg ? await reg.pushManager.getSubscription() : null;
  } catch { return null; }
}

/* What the account service keeps for this device. */
export function deviceBody(sub, { groups, quiet } = {}) {
  const j = sub.toJSON();
  let tz = null;
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch {}
  return { endpoint: j.endpoint, keys: { p256dh: j.keys.p256dh, auth: j.keys.auth }, groups: cleanGroups(groups), quiet: cleanQuiet(quiet), tz, offset: -new Date().getTimezoneOffset() };
}

/* Turn notifications on for this device: { ok: true, device } or
   { ok: false, why } with why "denied" (the browser said no, for good),
   "dismissed" (the question was closed), "unsupported" or "failed". */
export async function turnOn(key, choices) {
  if (!canPush()) return { ok: false, why: "unsupported" };
  let p = permission();
  if (p !== "granted") {
    try { p = await Notification.requestPermission(); } catch { p = "default"; }
  }
  if (p === "denied") return { ok: false, why: "denied" };
  if (p !== "granted") return { ok: false, why: "dismissed" };
  try {
    const reg = await worker();
    let sub = await reg.pushManager.getSubscription();
    if (sub && !sameKey(sub, key)) { await sub.unsubscribe().catch(() => {}); sub = null; }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytesOf(key) });
    const api = await import("../net/push-api.js");
    const r = await api.putPush(deviceBody(sub, choices));
    return { ok: true, device: r && r.device };
  } catch (e) {
    return { ok: false, why: "failed", error: e };
  }
}

/* Save new choices for a device that is on. */
export async function saveChoices(choices) {
  const sub = await currentSubscription();
  if (!sub) throw Object.assign(new Error("off"), { code: "off" });
  const api = await import("../net/push-api.js");
  return api.putPush(deviceBody(sub, choices));
}

/* Turn notifications off for this device: the account service deletes
   it, and the browser forgets the address. */
export async function turnOff() {
  const api = await import("../net/push-api.js");
  await api.deletePush();
  const sub = await currentSubscription();
  if (sub) await sub.unsubscribe().catch(() => {});
}
