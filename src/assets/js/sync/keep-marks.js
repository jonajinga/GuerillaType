/* What this browser knows about the account's own things (release 41c,
   "Accounts keep more"; plans/boards.md).

   An account keeps, beside its profiles, three things that belong to the
   browser as a whole rather than to one profile: a person's word lists
   (engine/own-lists.js), the keys that delete their short links
   (share/short-link.js), and their own texts (engine/custom-text.js).
   Every profile in the account sees them, as every profile in a browser
   does today. The part that talks to the account is sync/keep.js, loaded
   only for somebody signed in; this file is the bookkeeping it shares
   with the pages, and holds no network code at all, so the stores above
   can call it on every page, signed in or not.

   One value, localStorage "tt:sync-keep":

     own    { "<kind>:<id>": account }  which account each thing is in.
            Kinds: "l" a word list, "s" a short link (by its code), "t"
            a text. A thing with no entry is in no account yet, and
            joins the account of whoever is signed in, as a profile
            does. One in another account is left alone, as another
            person's profile is (sync/reconcile.js, "other-account").
     gone   { "<kind>:<id>": { a, at, e? } }  a thing in an account that
            was deleted here. Kept as the record of the delete, so the
            delete reaches the account's other devices and none of them
            brings the thing back: a year, or for a short link until the
            link would have expired anyway (e).
     texts  { "<id>": { a, bytes, w } }  a text whose words are in that
            account, with the length it had when they went (or came) and
            `w`, the time they last changed (the record's `wordsAt`, set
            by an edit). A text whose length or `w` changes afterwards is
            sent again, or, past the cap, leaves the account (41c.3). A
            removed text (release 493) is in it too, for its 30 days.
     away   { "<account>": { "<id>": "cap" | "full" | "left" } }  texts
            of that account kept on this device only: past the caps below
            (TEXT_MAX_CHARS a text, ACCOUNT_TEXT_CHARS in all), or taken
            out on another device. Your texts marks each of these "On this
            device only" while that account is signed in, and says nothing
            more (41c.2).
     caps   { "<account>": { t, a } }  the caps this browser last found in
            force for that account: the smaller of its own and what the
            account service states (keepCaps), so the page says the
            numbers that apply.
     refused { "<account>": { "<id>": { sig, why } } }  a text the account
            service itself refused (a 413). It is not sent again until
            something about it or the account changes (`sig`), so a
            refusal is not asked again every cycle.
     fat    { "<folder key>": time }  when each of the folders of Your
            texts last changed here, and the deletes of folders are `gone`
            records under "f:<key>" (release 493). The list of folders is
            folded between devices; the order Your texts is shown in is a
            preference of the device and does not travel.
     seen   { "<account>": { "<device>": updatedAt } }  the other
            devices' copies this browser has folded in.
     sent   { "<account>": hash }  the last copy this browser uploaded,
            so an unchanged one is not sent again.
     pull   { "<account>": { "<id>": record } }  texts another device
            put in the account whose words this browser has yet to fetch.
     dirty  when something here last changed that the account keeps, so
            the next page looks at the account even if this one closed
            first. */

const KEY = "tt:sync-keep";
const SESSION_KEY = "tt:session.v1";
export const CHANGED_EVENT = "gt:keep-changed";
/* The owner's caps (December 12, 2026: 2 million characters a text and 20
   million in all, in place of 100,000 and 1,000,000 of November 15), held
   by the server too (workers/api/src/sync/keep.ts). Every number a
   visitor is shown comes from here. */
export const TEXT_MAX_CHARS = 2000000;
export const ACCOUNT_TEXT_CHARS = 20000000;
/* What an account service from before release 493 holds, and says
   nothing of in its manifest. The service and the site deploy apart, so
   the page takes the smaller of its own caps and the service's, and these
   where the service states none. */
export const LEGACY_TEXT_CHARS = 100000;
export const LEGACY_ACCOUNT_CHARS = 1000000;
export const GONE_KEEP_MS = 365 * 24 * 3600 * 1000;

const whole = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
/* The caps in force with this manifest's `keep`: { text, account }. */
export function keepCaps(keep) {
  const c = keep && typeof keep === "object" && keep.caps && typeof keep.caps === "object" ? keep.caps : null;
  const t = c ? whole(Number(c.text)) : 0, a = c ? whole(Number(c.account)) : 0;
  return {
    text: Math.min(TEXT_MAX_CHARS, t || LEGACY_TEXT_CHARS),
    account: Math.min(ACCOUNT_TEXT_CHARS, a || LEGACY_ACCOUNT_CHARS),
  };
}

/* The caps this browser last found in force for an account, to say to a
   visitor; the page's own where it has not looked yet. */
export function capsFor(acct) {
  const c = obj(obj(readKeep().caps)[acct]);
  return { text: whole(c.t) || TEXT_MAX_CHARS, account: whole(c.a) || ACCOUNT_TEXT_CHARS };
}

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

export function readKeep() {
  let v = null;
  try { v = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { v = null; }
  const s = obj(v);
  return {
    v: 1, own: obj(s.own), gone: obj(s.gone), texts: obj(s.texts), away: obj(s.away),
    seen: obj(s.seen), sent: obj(s.sent), pull: obj(s.pull), caps: obj(s.caps), refused: obj(s.refused),
    fat: obj(s.fat), dirty: Number(s.dirty) || 0,
  };
}
const PARTS = ["own", "gone", "texts", "away", "seen", "sent", "pull", "caps", "refused", "fat"];
export function writeKeep(state) {
  try {
    const empty = !state.dirty && !PARTS.some((k) => Object.keys(obj(state[k])).length);
    if (empty) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch { return false; }
}

/* The account signed in on this browser, or "". */
export function signedInAccount() {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    return s && s.user && typeof s.user.id === "string" ? s.user.id : "";
  } catch { return ""; }
}

/* Something the account keeps was made or changed here: sync looks soon. */
export function touched() {
  if (signedInAccount()) {
    const s = readKeep();
    s.dirty = Date.now();
    writeKeep(s);
  }
  try { window.dispatchEvent(new CustomEvent(CHANGED_EVENT)); } catch {}
}

/* Nothing waits any more: the account took it, or this account service
   keeps none of it (a Worker from before release 41c). */
export function clearKeepDirty() {
  const s = readKeep();
  if (!s.dirty) return;
  s.dirty = 0;
  writeKeep(s);
}

/* A thing was deleted here. If it is in an account, the delete is kept
   as a record for that account's other devices; otherwise there is
   nothing to tell anyone. `extra.e`: when a short link would have
   expired, after which its record can go. */
export function noteGone(kind, id, extra = {}) {
  const k = `${kind}:${id}`;
  const s = readKeep();
  const a = s.own[k];
  if (a) {
    s.gone[k] = { a, at: new Date().toISOString(), ...(Number.isFinite(extra.e) ? { e: extra.e } : {}) };
    s.dirty = Date.now();
    delete s.own[k];
    if (kind === "t") {
      delete s.texts[id];
      for (const m of Object.values(s.away)) if (m && typeof m === "object") delete m[id];
      for (const m of Object.values(s.refused)) if (m && typeof m === "object") delete m[id];
    }
    writeKeep(s);
  }
  try { window.dispatchEvent(new CustomEvent(CHANGED_EVENT)); } catch {}
}

/* The key two folders' names are the same by (engine/text-folders.js,
   folderKey), written here so this file imports nothing. */
export const folderKeyOf = (name) => String(name == null ? "" : name).replace(/\s+/g, " ").trim().normalize("NFC").toLocaleLowerCase();

/* A folder of Your texts was made or renamed to this here: the account's
   record of it is as new as now (release 493). Nothing to tell anyone
   when nobody is signed in: a folder with no time joins the account as
   the oldest. */
export function noteFolder(name) {
  const acct = signedInAccount();
  const key = folderKeyOf(name);
  if (acct && key) {
    const s = readKeep();
    s.fat[key] = new Date().toISOString();
    delete s.gone["f:" + key];
    s.dirty = Date.now();
    writeKeep(s);
  }
  try { window.dispatchEvent(new CustomEvent(CHANGED_EVENT)); } catch {}
}

/* A folder was deleted here, or renamed away from this name: the record of
   the delete goes to the account's other devices. */
export function noteFolderGone(name) {
  const acct = signedInAccount();
  const key = folderKeyOf(name);
  if (acct && key) {
    const s = readKeep();
    s.gone["f:" + key] = { a: acct, at: new Date().toISOString() };
    delete s.fat[key];
    s.dirty = Date.now();
    writeKeep(s);
  }
  try { window.dispatchEvent(new CustomEvent(CHANGED_EVENT)); } catch {}
}

/* The texts Your texts marks "On this device only": those the signed-in
   account keeps on this device, and those that are in another account.
   Empty while nobody is signed in, when every text is on the device only
   and saying so of each would be noise. */
export function deviceOnlyTexts() {
  const acct = signedInAccount();
  if (!acct) return new Set();
  const s = readKeep();
  const out = new Set(Object.keys(obj(s.away[acct])));
  for (const [k, a] of Object.entries(s.own)) if (k.startsWith("t:") && a !== acct) out.add(k.slice(2));
  return out;
}

/* The ids of the texts whose words are in this account and stay there:
   highlights and notes on them sync with their profile (release 41c);
   those on any other text of the person's own stay here. */
export function textsInAccount(acct) {
  const s = readKeep();
  const away = obj(s.away[acct]);
  const out = new Set();
  for (const [id, t] of Object.entries(s.texts)) if (t && t.a === acct && !away[id]) out.add(id);
  return out;
}

/* The account is gone (deleted): nothing here is in it any more. Its
   things stay on the device, in no account. */
export function forgetKeepAccount(acct) {
  const s = readKeep();
  for (const [k, a] of Object.entries(s.own)) if (a === acct) delete s.own[k];
  for (const [k, g] of Object.entries(s.gone)) if (g && g.a === acct) delete s.gone[k];
  for (const [id, t] of Object.entries(s.texts)) if (t && t.a === acct) delete s.texts[id];
  delete s.away[acct];
  delete s.seen[acct];
  delete s.sent[acct];
  delete s.pull[acct];
  delete s.caps[acct];
  delete s.refused[acct];
  writeKeep(s);
}
