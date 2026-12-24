#!/usr/bin/env node
/* Notifications on people's devices (release 78; plans/boards.md,
   "Release 78, notifications on people's devices", P.1 A to P.6 A). The
   account service's routes, the encryption and the signature are tested
   in workers/api/test/push.test.ts; this holds the shared rules, the
   service's source, the words and the pages.

   Node only, always:
     G. The groups (social/push-rules.js, P.1): six, in Settings' order,
        three on and two off; the owner's own, on, for the owner alone
        (P.6); every inbox kind in one of the six, and a kind in none
        never notifies; Settings names them in the same words.
     L. P.4 as pure functions: one every 15 minutes, the rest held and
        gathered into the next ("3 new in your inbox"); quiet hours,
        10 PM to 8 AM by default, in the device's own time zone, drop
        what arrives and what was held, and nothing is sent later for
        them; the sweep's flush; how long a push service may hold one.
     W. The words (P.3): who and what, never what was typed. Every kind,
        with every field of its notice filled with words, says only its
        own line; a group's name only as the site makes one; Someone for
        a sender the inbox would not name; where pressing it goes.
     S. The service's source: every notice passes through the push hook
        (putNotice, the board's news, a bracket's or relay's turn); the
        payload is payloadFor's alone; the routes are wired; signing out,
        Sign out everywhere, the account's deletion and the hourly sweep
        delete devices; migration 0049 keeps no notice's words; only the
        browsers' push services are posted to; the subject is an https
        address, never an email address; no package.
     P. The privacy page's sentences, as pinned here (a sentence a gate
        pins changes with the gate), with accounts only; the guide's
        part; What's new; the service worker's handlers, with accounts
        only, beside caching rules left as they were.

   In a browser, with BASE_URL (the build served), in whichever mode the
   site was BUILT (read from the gt-api tag):
     O. Accounts off: no inbox, no Notifications in Settings, no push
        handler in the service worker, and no word of notifications on
        the privacy page or in the guide.
     A. Accounts on, the service stood in by this script (page.route):
        the inbox's offer, as drawn, even before anything has arrived
        (23 November 2026, so the one ask is easy to find), and not for
        a service that is not ready; the browser's
        permission is not asked until Turn on is pressed; Not now hides
        it for 30 days on this device, and after 30 days it comes back;
        on an iPhone in Safari, the two steps in place of Turn on; a
        notice opened from a notification is marked; Settings' rows, as
        drawn, off and on, the owner's row for the owner alone, a change
        saved with the device, the iPhone steps and not ready.

   Usage: node scripts/check-push.mjs
          BASE_URL=http://127.0.0.1:8905 node scripts/check-push.mjs      (accounts off)
          BASE_URL=http://localhost:8905 node scripts/check-push.mjs      (accounts on) */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";
import { competePart, competeOnlyWithAccounts } from "./lib/guide-compete.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail && !ok ? "  " + String(detail).slice(0, 400) : ""}`);
}

/* The privacy page's sentences on notifications, accounts on. */
const PRIVACY = [
  "**Notifications on your devices.** Notifications need your browser's permission, on each device: in Settings, under Account, then Notifications, or at the top of the inbox.",
  "Your browser asks for it only after you press Turn on.",
  "Once they are on, every kind starts on, and Settings turns off any you do not want.",
  "For each device that turns them on, the account service keeps the address your browser's push service gave it, the device's own keys, the kinds you chose, your quiet hours with your time zone, and when it last told the device and how many notices wait for the next notification.",
  "A notification is carried to your device by your browser maker's push service (Google's for Chrome, Mozilla's for Firefox, Apple's for Safari, Microsoft's for Edge), encrypted for that one device, so that service cannot read it; it sees only that something was sent, and when.",
  "A notification says who and what, such as \"BraveFinch sent you a duel.\", and never a message's words or a run's: only a codename, a camp's name, a message's reference or a post's status.",
  "At most one comes every 15 minutes, and none in your quiet hours.",
  "Turning notifications off on a device deletes what is kept for it at once, and so do signing out of that device, Sign out everywhere and deleting your account; so does a push service that says the device is gone.",
  "What is kept for a device's notifications goes when that device's sign-in ends, or sooner when you turn them off there.",
];

const R = await import(pathToFileURL(join(ROOT, "src/assets/js/social/push-rules.js")).href);
const COPY = await import(pathToFileURL(join(ROOT, "src/assets/js/util/settings-copy.js")).href);

/* ================================================================ node */
console.log("## G. The groups (P.1, P.6)");
{
  chk(JSON.stringify(R.GROUPS.map((g) => [g.id, g.label, g.on])) === JSON.stringify([
    ["duels", "Duels and races", true], ["replies", "Replies to my messages", true], ["asks", "Asks and friend requests", true],
    ["social", "Reactions and runs", true], ["board", "Board news", true],
    ["boards", "Starred leaderboards", true], ["reminders", "Race reminders", true],
  ]), "seven groups, every one on once notifications are on (the owner, 23 November 2026; it was four on and two off, P.1 A; Race reminders since release 542)", JSON.stringify(R.GROUPS));
  chk(R.OWNER_GROUP.id === "owner" && R.OWNER_GROUP.on === true && R.OWNER_GROUP.label === "New messages on the desk", "the owner's own group, on by default (P.6 A)");
  chk(JSON.stringify(R.defaultGroups()) === JSON.stringify({ duels: true, replies: true, asks: true, social: true, board: true, boards: true, reminders: true, owner: true }), "a device starts with each group's default: every one on");
  const kinds = (/export const KINDS = \[([^\]]+)\]/.exec(read("workers/api/src/social/inbox.ts")) || [])[1] || "";
  const all = [...kinds.matchAll(/"(\w+)"/g)].map((m) => m[1]);
  /* A kind the inbox adds later joins a group with one line in
     KIND_GROUP; until it does, this fails, so no kind is left out. */
  const homeless = all.filter((k) => !R.GROUP_IDS.includes(R.groupOf(k)));
  chk(all.length >= 17 && homeless.length === 0, `every inbox kind is in a group (${all.length})`, homeless.join(", "));
  chk(Object.keys(R.KIND_GROUP).every((k) => all.includes(k)), "and the groups name no kind the inbox lacks");
  const ownerKinds = Object.keys(R.KIND_GROUP).filter((k) => R.KIND_GROUP[k] === "owner");
  const others = all.filter((k) => !ownerKinds.includes(k));
  chk(ownerKinds.length <= 1 && others.every((k) => R.GROUPS.some((g) => g.id === R.groupOf(k))), `every other kind is in one of the six; the owner's group holds at most the desk's own kind (${ownerKinds.join(", ") || "none yet: release 77 adds it"})`);
  chk(R.groupOf("nonsense") === null && R.groupOf("__proto__") === null && R.groupOf("toString") === null, "a kind in no group never notifies");
  chk(JSON.stringify(R.cleanGroups({ social: false, duels: "yes", other: true })) === JSON.stringify({ duels: true, replies: true, asks: true, social: false, board: true, boards: true, reminders: true, owner: true }), "a device's switches are kept whole: a wrong value takes the default, anything else is dropped");
  const words = Object.fromEntries(Object.entries(COPY.controls).filter(([id]) => id.startsWith("push-")).map(([id, c]) => [id, c.label]));
  const same = R.GROUPS.every((g) => words[`push-${g.id}`] === g.label) && words["push-owner"] === R.OWNER_GROUP.label;
  chk(same && words["push-on"] === "On this device" && words["push-quiet"] === "Quiet hours", "Settings names the groups in the same words, with On this device and Quiet hours (settings-copy.js)", JSON.stringify(words));
  chk(Object.entries(COPY.controls).filter(([id]) => id.startsWith("push-")).every(([, c]) => c.accountsOnly === true), "and every one is the build with accounts' alone");
}

console.log("\n## L. How often (P.4)");
{
  const M = 60_000, NOON = Date.UTC(2026, 10, 16, 12, 0);
  const Q = { on: false, from: 1320, to: 480 };
  let s = { last: 0, held: 0 };
  const step = (now, q = Q, tz = "UTC") => { const r = R.decide({ now, state: s, quiet: q, tz, offset: 0 }); s = r.state; return r; };
  const a = step(NOON), b = step(NOON + M), c = step(NOON + 2 * M), d = step(NOON + 15 * M);
  chk(a.send && a.count === 1 && !b.send && !c.send && d.send && d.count === 3 && s.held === 0 && s.last === NOON + 15 * M,
    "one now; the next two within 15 minutes held; the next after 15 minutes gathers all three", JSON.stringify([a, b, c, d]));
  chk(R.payloadFor({ id: "abcdefgh1234", kind: "duel", data: {} }, { count: 3 }).body === "3 new in your inbox." && R.payloadFor(null, { count: 2 }).url === "/you/inbox/", "gathered, it says how many and opens the inbox");
  chk(R.WINDOW_MS === 15 * M && JSON.stringify(R.QUIET_DEFAULT) === JSON.stringify({ on: true, from: 1320, to: 480 }), "15 minutes; quiet hours 10 PM to 8 AM, on by default (P.4 A)");
  /* Quiet hours, in New York: noon UTC is 7 AM there in November. */
  s = { last: 0, held: 2 };
  const q = step(NOON, R.QUIET_DEFAULT, "America/New_York");
  chk(!q.send && s.held === 0, "in quiet hours nothing is sent, and what was held is dropped, not kept for later", JSON.stringify(q));
  const after = R.flush({ now: NOON + 90 * M, state: s, quiet: R.QUIET_DEFAULT, tz: "America/New_York", offset: -300 });
  chk(!after.send, "so when quiet hours end there is nothing to send for them");
  const held = R.flush({ now: NOON + 20 * M, state: { last: NOON, held: 2 }, quiet: Q, tz: "UTC" });
  const early = R.flush({ now: NOON + 10 * M, state: { last: NOON, held: 2 }, quiet: Q, tz: "UTC" });
  const quietFlush = R.flush({ now: NOON + 20 * M, state: { last: NOON, held: 2 }, quiet: { on: true, from: 12 * 60 + 15, to: 13 * 60 }, tz: "UTC" });
  chk(held.send && held.count === 2 && !early.send && early.state.held === 2 && !quietFlush.send && quietFlush.state.held === 0, "the sweep sends what was held once 15 minutes have passed, and drops it in quiet hours", JSON.stringify([held, early, quietFlush]));
  chk(R.inQuiet(23 * 60, R.QUIET_DEFAULT) && R.inQuiet(7 * 60 + 59, R.QUIET_DEFAULT) && !R.inQuiet(8 * 60, R.QUIET_DEFAULT) && !R.inQuiet(12 * 60, R.QUIET_DEFAULT)
    && R.inQuiet(13 * 60, { on: true, from: 12 * 60, to: 14 * 60 }) && !R.inQuiet(13 * 60, { on: false, from: 12 * 60, to: 14 * 60 }) && !R.inQuiet(0, { on: true, from: 60, to: 60 }),
    "quiet hours wrap past midnight; off, or the same hour twice, is none");
  chk(R.localMinute(NOON, "America/New_York", 0) === 7 * 60 && R.localMinute(Date.UTC(2026, 6, 16, 12), "America/New_York", 0) === 8 * 60 && R.localMinute(NOON, null, 330) === 17 * 60 + 30 && R.localMinute(NOON, null, -300) === 7 * 60,
    "the device's own time: its time zone, with summer time, or else its offset");
  /* A live chat's notification goes at once, outside the fifteen
     minutes, and quiet hours still hold (the owner, December 10, 2026). */
  {
    const st = { last: NOON - M, held: 2 };
    const now = R.decideNow({ now: NOON, state: st, quiet: Q, tz: "UTC", offset: 0 });
    const hush = R.decideNow({ now: NOON, state: st, quiet: R.QUIET_DEFAULT, tz: "America/New_York", offset: 0 });
    chk(now.send && now.count === 1 && now.state.held === 2 && !hush.send && hush.state.held === 2,
      "a live chat's notification goes at once, keeps what the fifteen minutes hold, and waits out quiet hours", JSON.stringify([now, hush]));
    chk(R.KIND_GROUP.chat === "replies" && R.payloadFor({ id: "abcdefgh1234", kind: "chat", data: {}, ref: "conv-0001abcd" }).body === "I replied in our chat."
      && R.payloadFor({ id: "abcdefgh1234", kind: "chat", data: {}, ref: "conv-0001abcd" }).url === "/?chat=conv-0001abcd"
      && R.payloadFor({ id: "abcdefgh1234", kind: "desk", data: { chat: "msg" }, ref: "conv-0001abcd" }, {}).url === "/desk/#chat",
      "a reply in a live chat says so, in Replies, and opens the box on it; the founder's opens the desk's Chat");
  }
  chk(R.cleanZone("Europe/London") === "Europe/London" && R.cleanZone("Mars/Olympus") === null && R.cleanZone("../x") === null && R.cleanOffset(9999) === 0, "a time zone or offset that is not one is not kept");
  chk(R.ttlFor({ now: NOON, quiet: { on: true, from: 12 * 60 + 10, to: 13 * 60 }, tz: "UTC" }) === 600 && R.ttlFor({ now: NOON, quiet: Q, tz: "UTC" }) === R.TTL_MAX && R.ttlFor({ now: NOON + 30000, quiet: { on: true, from: 12 * 60 + 1, to: 13 * 60 }, tz: "UTC" }) === 60,
    "a push service may hold one only until quiet hours begin, four hours at most, a minute at least");
}

console.log("\n## W. The words (P.3)");
{
  const SECRET = "zebra quokka marmalade";
  const stuffed = { q: `m=words&t=${SECRET}`, f: `t=${SECRET}`, phrase: SECRET, title: SECRET, text: SECRET, body: SECRET, words: SECRET, merged: SECRET, book: SECRET, ach: SECRET, id: SECRET, wpm: 61.5, acc: 97, theirs: 48, mine: { wpm: 77 }, kind: "book", status: "nonsense", ref: SECRET, topic: SECRET, name: `${SECRET}!` };
  const kinds = [...Object.keys(R.KIND_GROUP), "nonsense"];
  const lines = kinds.map((k) => R.payloadFor({ id: "abcdefgh1234", kind: k, data: stuffed, ref: SECRET }, { who: "BraveFinch123" }));
  const leaks = lines.filter((p) => /zebra|quokka|marmalade|61|77|97|48/i.test(JSON.stringify(p)));
  chk(leaks.length === 0, `no kind carries a field of its notice: no run, phrase, title, text, number or reference that is not one (${kinds.length} kinds)`, JSON.stringify(leaks));
  chk(lines.every((p) => p.title === "GuerillaType" && Object.keys(p).sort().join() === "body,tag,title,url" && p.body.length <= 120), "each is the site's name, one short line, where it goes and a tag, nothing else");
  const line = (kind, data = {}, who = "BraveFinch123", extra = {}) => R.payloadFor({ id: "abcdefgh1234", kind, data, ref: "thread-0001", ...extra }, { who }).body;
  const want = {
    duel: [line("duel"), "BraveFinch123 sent you a duel."],
    handicap: [line("duel", { handicap: true }), "BraveFinch123 invites you to a handicap duel."],
    race: [line("race", { wpm: 50 }, null), "Someone raced your run."],
    group: [line("group_race", { name: "Calm Elk" }), "BraveFinch123 started a race in Calm Elk."],
    turn: [line("relay", { name: "Calm Elk" }, "BraveFinch123", { turn: true }), "Your part of the relay in Calm Elk is open."],
    reply: [line("message", { ref: "M-4821", topic: "idea" }), "I replied to your message M-4821."],
    board: [line("board", { status: "planned", title: SECRET }), "A post you follow is now Planned."],
    ask: [line("partner_ask"), "BraveFinch123 asks you to be study partners."],
    unknown: [line("nonsense"), "Something new in your inbox."],
  };
  const wrong = Object.entries(want).filter(([, [got, w]]) => got !== w).map(([k, [got]]) => `${k}: ${got}`);
  chk(wrong.length === 0, "who and what, as drawn: \"BraveFinch123 sent you a duel.\"; Someone where the inbox would not name them", wrong.join(" | "));
  chk(line("group_race", { name: "<b>x</b>" }) === "BraveFinch123 started a race in your camp." && line("duel", {}, "not a handle!") === "Someone sent you a duel.", "a group's name only as the site makes one, a handle only as one");
  const p = R.payloadFor({ id: "abcdefgh1234", kind: "duel", data: {} });
  chk(p.url === "/you/inbox/#notice-abcdefgh1234" && p.tag === "gt-abcdefgh1234" && R.payloadFor({ id: "../x", kind: "duel", data: {} }).url === "/you/inbox/", "pressing it opens that notice in the inbox");
  /* The owner's group, as release 77's kind will use it (P.6 A): its
     notice's data { ref, topic }, and the message's id as its ref. */
  chk(R.ownerLine({ ref: "M-4822", topic: "problem", text: SECRET }) === "New message M-4822: Problem." && R.ownerLine({ ref: SECRET, topic: SECRET }) === "New message."
    && R.ownerUrl("msgthread01") === "/desk/#msgthread01" && R.ownerUrl("../x") === "/desk/", "the owner's own: \"New message M-4822: Problem.\", and it opens the thread on the desk");
}

console.log("\n## S. The service's source");
{
  const inbox = read("workers/api/src/social/inbox.ts");
  const put = (/export async function putNotice[^]*?\n\}/.exec(inbox) || [""])[0];
  chk(/await pushNotice\(env, \{ id, user_id: to, from_id: from, kind, data, ref, now: !!opts\.now \}\)/.test(put), "every notice put in an inbox goes to the push hook (putNotice)");
  chk(/await clearHeld\(env, user\.id\)/.test(inbox), "opening the inbox clears what was held");
  chk(/await pushStored\(env, \{ kind: "board"/.test(read("workers/api/src/board/votes.ts")) && /await pushStored\(env, \{ kind, ref, userIds, turn: true \}\)/.test(read("workers/api/src/social/group-games.ts")), "and so do the notices written in bulk: the board's news, a bracket's or relay's turn");
  const writes = [];
  for (const f of ["social/duels.ts", "social/groups.ts", "social/partners.ts", "social/together.ts", "social/suggest.ts", "social/shared.ts", "social/group-races.ts", "social/bracket.ts", "social/relay.ts", "messages/routes.ts"]) {
    if (/INSERT INTO notices/.test(read(`workers/api/src/${f}`))) writes.push(f);
  }
  /* The desk's notice (release 77) is written in its own batch, replacing
     the thread's last one, and goes to the hook itself (P.6 A). */
  const desk = read("workers/api/src/messages/routes.ts");
  const deskNotice = (/export async function noticeOwner[^]*?\n\}/.exec(desk) || [""])[0];
  const deskOk = /INSERT INTO notices/.test(deskNotice) && /await pushNotice\(env, \{ id, user_id: owner, from_id: owner, kind: "desk", data, ref: m\.id \}\)/.test(deskNotice)
    && (desk.match(/INSERT INTO notices/g) || []).length === 1;
  chk(deskOk, "the desk's notice goes to the push hook itself, and is the messages routes' one notice written past putNotice");
  /* Word that a camp is yours is written in the batch that passes it on,
     and goes to the hook when that batch is done. */
  const camps = read("workers/api/src/social/groups.ts");
  chk((camps.match(/INSERT INTO notices/g) || []).length === 1 && /pushStored\(env, \{ kind: "camp_keeper", ref \}\)/.test(camps) && /tellKeepers\(env, \[id\]\)/.test(camps) && /tellKeepers\(env, camps\)/.test(read("workers/api/src/auth/routes.ts")),
    "a camp's new keeper is told through the hook, once the camp is theirs");
  chk(writes.filter((f) => f !== "messages/routes.ts" && f !== "social/groups.ts").length === 0, "nothing else writes a notice past the hook", writes.join(", "));
  const send = read("workers/api/src/push/send.ts");
  const payloads = [...send.matchAll(/sendTo\(env, d, ([^,]+\([^)]*\)[^,]*),/g)].map((m) => m[1]);
  chk(payloads.length === 3 && payloads.every((x) => /^payloadFor\(/.test(x)), "what is sent is payloadFor's alone", payloads.join(" | "));
  chk(/res\.status === 404 \|\| res\.status === 410/.test(send) && /DELETE FROM push_devices WHERE endpoint = \?/.test(send), "a push service's 404 or 410 drops the device");
  chk(/\^https:/.test((/export function pushReady[^]*?\n\}/.exec(send) || [""])[0]) && !/mailto/i.test(send + read("workers/api/src/env.ts").split("VAPID_PUBLIC_KEY?")[0].slice(-600)), "the subject is an https address of the site, never an email address");
  const routes = read("workers/api/src/push/routes.ts");
  chk(/const PUSH_HOSTS = \["fcm\.googleapis\.com", "android\.googleapis\.com", "push\.services\.mozilla\.com", "push\.apple\.com", "notify\.windows\.com"\]/.test(routes), "only the browsers' own push services are posted to");
  const index = read("workers/api/src/index.ts");
  chk(/pathname === "\/push\/subscription"/.test(index) && /push\.get\(/.test(index) && /push\.put\(/.test(index) && /push\.remove\(/.test(index), "GET, PUT and DELETE /push/subscription are wired");
  const auth = read("workers/api/src/auth/routes.ts");
  chk(/dropSessionDevice\(env, await sha256Hex\(token\)\)/.test(auth) && /await dropUserDevices\(env, user\.id\);\s*await revokeAllForUser/.test(auth) && /dropUserDevicesStep\(env, user\.id\)/.test(auth), "signing out, Sign out everywhere and deleting the account delete the devices");
  chk(/await sweepPush\(env, BATCH\)/.test(read("workers/api/src/sweep.ts")), "the hourly sweep sends what was held and deletes a device whose session has gone");
  const mig = read("workers/api/migrations/0049_push.sql");
  const cols = ((/CREATE TABLE IF NOT EXISTS push_devices \(([^;]+)\) WITHOUT ROWID;/.exec(mig) || [])[1] || "").split("\n").map((l) => l.trim().split(/\s+/)[0]).filter(Boolean);
  chk(cols.join() === "endpoint,user_id,session_id,p256dh,auth,kinds,quiet_on,quiet_from,quiet_to,tz,tz_offset,last_at,held,created_at", "migration 0049 keeps the device's address, keys, switches, quiet hours, time zone and state, and nothing a notice said", cols.join());
  chk(/session_id TEXT NOT NULL UNIQUE REFERENCES sessions\(id\) ON DELETE CASCADE/.test(mig) && /user_id\s+TEXT NOT NULL REFERENCES users\(id\) ON DELETE CASCADE/.test(mig), "a device goes with its session and its account");
  const pkg = JSON.parse(read("workers/api/package.json"));
  chk(Object.keys(pkg.dependencies || {}).length === 0 && !/from "(?!\.)/.test(send + routes + read("workers/api/src/push/webpush.ts") + read("workers/api/src/push/store.ts")), "no package: Web Push is written here with WebCrypto");
  chk(existsSync(join(ROOT, "scripts/push-keys.mjs")) && /generateKey\(\{ name: "ECDSA", namedCurve: "P-256" \}/.test(read("scripts/push-keys.mjs")), "scripts/push-keys.mjs makes the key pair");
  chk(/"push":\s*"node scripts\/check-push\.mjs"/.test(read("package.json")), "npm run push runs this gate");
}

console.log("\n## P. The words on the site");
{
  const privacy = read("src/privacy.md");
  const flat = privacy.replace(/\s+/g, " ");
  const missing = PRIVACY.filter((s) => !flat.includes(s));
  chk(missing.length === 0, "the privacy page's sentences on notifications are as pinned", missing.join(" | "));
  const from = privacy.indexOf('{% if site.accounts.enabled %}<h2 id="site-totals">'), to = privacy.indexOf("{% endif %}## Cookies");
  const at = privacy.indexOf("**Notifications on your devices.**"), howLong = privacy.indexOf(PRIVACY[PRIVACY.length - 1]);
  chk(from > 0 && to > from && at > privacy.indexOf('<h2 id="if-you-sign-in">') && at < to && howLong > at && howLong < to, "and they are in If you sign in, with accounts only");
  const guide = competePart("notifications");
  chk(/^<h2 id="your-notifications">Notifications<\/h2>\n\nSigned in, the site can tell this device when something arrives in your inbox, even with the site closed\./.test(guide) && competeOnlyWithAccounts("notifications"), "the guide has Notifications, under Accounts, with accounts only");
  const entry = read("src/changelog/release-78.md");
  chk(/^---\nrelease: 78\ndate: 2026-11-16\norder: 92\n/.test(entry) && /\naccounts: true\n/.test(entry), "What's new has release 78, about accounts alone");
  const sw = read("src/sw.njk");
  const block = (/\{% if site\.accounts\.enabled %\}\n([^]*?)\{% endif %\}/.exec(sw) || [])[1] || "";
  chk(/addEventListener\("push"/.test(block) && /addEventListener\("notificationclick"/.test(block) && (sw.match(/addEventListener\("push"/g) || []).length === 1, "the service worker shows a notification and opens it, in the build with accounts only");
  chk(!/caches\.|cache\./.test(block), "and its new handlers touch no cache");
  chk(["const SHELL_URLS = [", "Network-first for HTML", "url.pathname.startsWith(\"/wikipedia-api/\")", "url.pathname === \"/api/online\"", "url.pathname.startsWith(\"/assets/audio/\")", "url.pathname.startsWith(\"/og/\")", "url.pathname.startsWith(\"/data/\")", "gt:keep-theme"].every((s) => sw.includes(s)), "its caching rules are as they were");
  const dev = read("src/assets/js/social/push-device.js");
  const ask = dev.split("Notification.requestPermission").length - 1;
  chk(ask === 1 && /export async function turnOn/.test(dev) && dev.indexOf("Notification.requestPermission") > dev.indexOf("export async function turnOn"), "the browser's permission is asked in one place, turnOn, which only a press calls");
}

/* ================================================================ browser */
if (!B) {
  console.log("\n(no BASE_URL: the browser half is skipped)");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const SETTINGS = join(ROOT, "_site", "settings", "index.html");
if (!existsSync(SETTINGS)) { console.error("\n_site/settings/index.html is missing. Build first.\n"); process.exit(2); }
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const API = apiOf(readFileSync(SETTINGS, "utf8"));
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
const watch = (p) => {
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  p.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 200)); });
};

if (!API) {
  console.log("\n## O. Accounts off: no notifications anywhere");
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  watch(p);
  chk((await p.request.get(B + "/you/inbox/")).status() === 404, "no inbox, so no offer");
  await p.goto(B + "/settings/", { waitUntil: "load" });
  chk(await p.evaluate(() => !document.getElementById("push-device") && !document.getElementById("notifications") && !document.getElementById("push-open")), "Settings has no Notifications");
  const sw = await (await p.request.get(B + "/sw.js")).text();
  chk(!/addEventListener\("push"|notificationclick|showNotification/.test(sw) && /addEventListener\("fetch"/.test(sw), "the service worker has no push handler, and its own rules");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  chk(await p.evaluate(() => !/notification|push service/i.test(document.querySelector("main").textContent)), "the privacy page says nothing of notifications");
  await p.goto(B + GUIDE_ALL, { waitUntil: "load" });
  chk(await p.evaluate(() => !document.getElementById("notifications") && !/Get these on this device|Turn on notifications/i.test(document.body.textContent)), "nor does the guide");
  await ctx.close();
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed   (accounts OFF build)`);
  process.exit(fail ? 1 : 0);
}

const KEY = "BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8";
const ENDPOINT = "https://fcm.googleapis.com/fcm/send/stand-in-device";
const cors = { "Access-Control-Allow-Origin": B, "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE", "Access-Control-Allow-Headers": "Content-Type" };
const NOTICE = { id: "abcdefgh1234", kind: "duel", from: "BraveFinch123", pic: null, at: new Date().toISOString(), seen: false, data: {}, reply: null, canReply: false, duel: "duel0001", open: true, endsAt: new Date(Date.now() + 864e5).toISOString() };
const session = () => JSON.stringify({ user: { id: "u-1", handle: "QuietOtter123" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });

/* A browser that stands in for the push service's half: the permission
   as `perm` says, a count of every time the page asked for it, and, with
   `subscribed`, a service worker registration that holds ENDPOINT. */
function browserSide({ perm = "default", subscribed = false } = {}) {
  return ({ perm: p0, subscribed: sub0, endpoint }) => {
    window.__asked = 0;
    window.__perm = p0;
    try {
      Object.defineProperty(Notification, "permission", { configurable: true, get: () => window.__perm });
      Notification.requestPermission = async () => { window.__asked++; window.__perm = "denied"; return "denied"; };
    } catch {}
    const subscription = { endpoint, options: {}, toJSON: () => ({ endpoint, keys: { p256dh: "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4", auth: "BTBZMqHH6r4Tts7J_aSIgg" } }), unsubscribe: async () => true };
    if (sub0 && navigator.serviceWorker) {
      navigator.serviceWorker.getRegistration = async () => ({ pushManager: { getSubscription: async () => subscription } });
    }
  };
}

async function open(path, { notices = [NOTICE], push = "ready", owner = false, device = null, ua = null, perm = "default", subscribed = false, later = null } = {}) {
  const opts = { viewport: { width: 390, height: 844 }, serviceWorkers: "block" };
  if (ua) Object.assign(opts, { userAgent: ua, isMobile: true, hasTouch: true });
  const ctx = await browser.newContext(opts);
  const asked = [];
  await ctx.addInitScript(browserSide(), { perm, subscribed, endpoint: ENDPOINT });
  if (later != null) await ctx.addInitScript((t) => { try { localStorage.setItem("gt:push-offer-later", String(t)); } catch {} }, later);
  await ctx.route(`${API}/**`, async (r) => {
    const req = r.request();
    if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
    const u = new URL(req.url());
    const send = (status, body) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
    let body = null;
    try { body = req.postData() ? JSON.parse(req.postData()) : null; } catch {}
    asked.push({ method: req.method(), path: u.pathname, body });
    if (u.pathname === "/auth/me") return send(200, { user: { id: "u-1", handle: "QuietOtter123" }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
    if (u.pathname === "/inbox") return send(200, { notices, prefs: { race: true, reactions: false, runs: false, duels: true, suggestions: false, posts: true }, unseen: notices.length });
    if (u.pathname === "/inbox/count") return send(200, { unseen: 0, groups: 0 });
    if (u.pathname === "/inbox/seen") return send(200, { ok: true });
    if (u.pathname === "/push/subscription") {
      if (push === "old") return send(404, { error: "not_found", message: "No such endpoint." });
      if (push === "not-ready") return send(503, { error: "push_not_ready", message: "This is not ready yet. Try again later." });
      if (req.method() === "GET") return send(200, { key: KEY, owner, device, defaults: { groups: { duels: true, replies: true, asks: true, social: true, board: true, boards: true, owner: true }, quiet: { on: true, from: 1320, to: 480 } } });
      if (req.method() === "PUT") return send(200, { device: { endpoint: body.endpoint, groups: body.groups, quiet: body.quiet, tz: body.tz } });
      if (req.method() === "DELETE") return send(200, { ok: true });
    }
    return send(404, { error: "not_found", message: "No such endpoint." });
  });
  const p = await ctx.newPage();
  watch(p);
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
  await p.goto(B + path, { waitUntil: "load" });
  /* /settings/#<id> is sent on to its group's page (release 128). */
  if (path.startsWith("/settings/")) {
    await p.waitForURL((u) => u.pathname !== "/settings/", { timeout: 8000 }).catch(() => {});
    await p.waitForSelector("#settings-shell[data-mounted]", { state: "attached", timeout: 15000 }).catch(() => {});
    /* The answer is in when the switch can be pressed, or a line says why not. */
    if (path.endsWith("#notifications")) await p.waitForFunction(() => { const on = document.getElementById("push-on"), say = document.getElementById("push-status"); return on && (!on.disabled || say.textContent.trim()); }, null, { timeout: 8000 }).catch(() => {});
  }
  /* The inbox asks for its notices, then for this device's subscription.
     On a busy machine that takes longer than any fixed wait, so the wait
     is for the list to be drawn, and then for the offer or a quiet
     second and a half. */
  if (path === "/you/inbox/") {
    await p.waitForFunction(() => { const l = document.getElementById("inbox-list"); return l && !l.hasAttribute("aria-busy"); }, null, { timeout: 15000 }).catch(() => {});
    await p.waitForFunction(() => { const b = document.getElementById("inbox-push"); return b && !b.hidden; }, null, { timeout: 1500 }).catch(() => {});
  }
  await p.waitForTimeout(900);
  return { ctx, p, asked };
}
const offerOf = (p) => p.evaluate(() => {
  const box = document.getElementById("inbox-push");
  const vis = (id) => { const el = document.getElementById(id); return !!el && !el.hidden && el.getClientRects().length > 0; };
  return {
    shown: !!box && !box.hidden && box.getClientRects().length > 0,
    q: (document.getElementById("inbox-push-q") || {}).textContent,
    steps: vis("inbox-push-steps") ? document.getElementById("inbox-push-steps").textContent : null,
    on: vis("inbox-push-on") ? document.getElementById("inbox-push-on").textContent : null,
    later: vis("inbox-push-later") ? document.getElementById("inbox-push-later").textContent : null,
    first: box && box.nextElementSibling && box.nextElementSibling.querySelector("#inbox-list") ? true : false,
    asked: window.__asked,
    status: (document.getElementById("inbox-push-status") || {}).hidden === false ? document.getElementById("inbox-push-status").textContent : "",
  };
});

console.log("\n## A. Accounts on, the service stood in by this script");
{
  const { ctx, p } = await open("/you/inbox/");
  const o = await offerOf(p);
  chk(o.shown && o.first && o.q === "Get these on this device?" && o.on === "Turn on" && o.later === "Not now",
    "the offer at the top of the inbox, as drawn (P.2 A)", JSON.stringify(o));
  chk(o.asked === 0, "the browser has not been asked for its permission");
  await p.click("#inbox-push-on");
  await p.waitForTimeout(400);
  await p.waitForSelector("#inbox-push-status:not([hidden])", { state: "attached", timeout: 8000 }).catch(() => {});
  const after = await offerOf(p);
  chk(after.asked === 1, "Turn on asks the browser, once", JSON.stringify(after));
  chk(after.status === "This browser blocks notifications from this site. Allow them in the browser's settings to turn these on." && after.on === null, "a refusal is said plainly, and the offer's row goes", JSON.stringify(after));
  chk(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "no sideways scroll at 390 px");
  await ctx.close();
}
{
  const { ctx, p } = await open("/you/inbox/");
  await p.click("#inbox-push-later");
  const t = await p.evaluate(() => Number(localStorage.getItem("gt:push-offer-later")));
  chk(!(await offerOf(p)).shown && Math.abs(t - Date.now()) < 60000, "Not now hides it, and this device keeps when");
  await p.reload({ waitUntil: "load" });
  await p.waitForTimeout(900);
  chk(!(await offerOf(p)).shown, "it stays hidden on this device");
  await ctx.close();
  const back = await open("/you/inbox/", { later: Date.now() - 31 * 86400000 });
  chk((await offerOf(back.p)).shown, "after 30 days it comes back");
  await back.ctx.close();
  const still = await open("/you/inbox/", { later: Date.now() - 29 * 86400000 });
  chk(!(await offerOf(still.p)).shown, "but not after 29");
  await still.ctx.close();
}
{
  const none = await open("/you/inbox/", { notices: [] });
  chk((await offerOf(none.p)).shown, "an empty inbox offers it too, so the one ask is easy to find (23 November 2026)");
  await none.ctx.close();
  for (const push of ["not-ready", "old"]) {
    const nr = await open("/you/inbox/", { push });
    chk(!(await offerOf(nr.p)).shown, `a service that is not ready (${push === "old" ? "from before release 78" : "no key pair"}) offers nothing`);
    await nr.ctx.close();
  }
  const on = await open("/you/inbox/", { device: { endpoint: ENDPOINT, groups: {}, quiet: {}, tz: "UTC" }, subscribed: true, perm: "granted" });
  chk(!(await offerOf(on.p)).shown, "a device that has them on is not offered them");
  await on.ctx.close();
  const blocked = await open("/you/inbox/", { perm: "denied" });
  chk(!(await offerOf(blocked.p)).shown, "nor is a browser that blocks them");
  await blocked.ctx.close();
}
{
  const IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
  const { ctx, p } = await open("/you/inbox/", { ua: IOS });
  const o = await offerOf(p);
  chk(o.shown && o.steps === "Share, then Add to Home Screen. Open GuerillaType from there to turn these on." && o.on === null && o.later === "Not now",
    "on an iPhone in Safari, the two steps in place of Turn on (P.5 A)", JSON.stringify(o));
  await ctx.close();
  const s = await open("/settings/#notifications", { ua: IOS });
  const st = await s.p.evaluate(() => ({ say: document.getElementById("push-status").textContent, off: document.getElementById("push-on").disabled }));
  chk(st.say === "On an iPhone or iPad: Share, then Add to Home Screen. Open GuerillaType from there to turn these on." && st.off, "and in Settings, with On this device not offered", JSON.stringify(st));
  await s.ctx.close();
}
{
  const { ctx, p } = await open("/you/inbox/#notice-abcdefgh1234");
  await p.waitForSelector('#inbox-list li[data-id="abcdefgh1234"][data-opened]', { state: "attached", timeout: 8000 }).catch(() => {});
  chk(await p.evaluate(() => { const li = document.querySelector('#inbox-list li[data-id="abcdefgh1234"]'); return !!li && li.hasAttribute("data-opened"); }), "a notice opened from a notification is marked in the inbox");
  await ctx.close();
}

console.log("\n   Settings");
{
  const { ctx, p, asked } = await open("/settings/#notifications");
  const s = await p.evaluate(() => {
    const name = (id) => (document.getElementById(id + "-name") || {}).textContent;
    return {
      row: (document.querySelector("#push-open .glist__label") || {}).textContent,
      value: (document.getElementById("push-open-value") || {}).textContent,
      title: (document.getElementById("notifications-title") || {}).textContent,
      on: name("push-on"), checked: document.getElementById("push-on").checked, disabled: document.getElementById("push-on").disabled,
      kinds: document.getElementById("push-kinds").hidden, quiet: document.getElementById("push-quiet-group").hidden,
      labels: [...document.querySelectorAll("#push-kinds [data-push-group]")].map((b) => name(b.id)),
      tell: (document.querySelector("#push-kinds .settings-group__title") || {}).textContent,
      owner: document.getElementById("push-owner-row").hidden,
      asked: window.__asked,
    };
  });
  chk(s.row === "Notifications" && s.title === "Notifications" && s.value === "Off", "Account has a Notifications row, Off, that opens its page", JSON.stringify(s));
  chk(s.on === "On this device" && !s.checked && !s.disabled && s.kinds && s.quiet, "On this device, off, and the rest waits until it is on, as drawn", JSON.stringify(s));
  chk(JSON.stringify(s.labels) === JSON.stringify(["Duels and races", "Replies to my messages", "Asks and friend requests", "Reactions and runs", "Board news", "Starred leaderboards", "Race reminders", "New messages on the desk"]) && s.tell === "Tell me about" && s.owner, "Tell me about, the seven kinds, and the desk's for the owner alone (P.1, P.6)", JSON.stringify(s));
  chk(s.asked === 0 && asked.filter((a) => a.path === "/push/subscription").every((a) => a.method === "GET"), "opening it asks the browser nothing, and the service only about this device");
  await p.evaluate(() => document.getElementById("push-on").click());
  await p.waitForTimeout(400);
  const t = await p.evaluate(() => ({ asked: window.__asked, checked: document.getElementById("push-on").checked, say: document.getElementById("push-status").textContent }));
  chk(t.asked === 1 && !t.checked && t.say === "This browser blocks notifications from this site. Allow them in the browser's settings to turn these on.", "turning it on asks the browser then; a refusal leaves it off and says why", JSON.stringify(t));
  await ctx.close();
}
{
  const device = { endpoint: ENDPOINT, groups: { duels: true, replies: true, asks: false, social: false, board: false, owner: true }, quiet: { on: true, from: 1320, to: 480 }, tz: "UTC" };
  const { ctx, p, asked } = await open("/settings/#notifications", { device, owner: true, subscribed: true, perm: "granted" });
  const s = await p.evaluate(() => ({
    value: document.getElementById("push-open-value").textContent,
    on: document.getElementById("push-on").checked,
    kinds: !document.getElementById("push-kinds").hidden, quiet: !document.getElementById("push-quiet-group").hidden,
    boxes: [...document.querySelectorAll("#push-kinds [data-push-group]")].map((b) => b.checked),
    owner: !document.getElementById("push-owner-row").hidden,
    q: [document.getElementById("push-quiet").checked, document.getElementById("push-quiet-from").value, document.getElementById("push-quiet-to").value],
    from: [...document.querySelectorAll("#push-quiet-from option")].map((o) => o.textContent),
  }));
  chk(s.value === "On" && s.on && s.kinds && s.quiet && JSON.stringify(s.boxes) === "[true,true,false,false,false,true,true,true]", "on, the switches show this device's choices (Race reminders, release 542, not named by the device, takes its default)", JSON.stringify(s));
  chk(s.owner, "the owner's account has New messages on the desk");
  chk(JSON.stringify(s.q) === JSON.stringify([true, "1320", "480"]) && s.from.length === 24 && s.from[22] === "10 PM" && s.from[8] === "8 AM" && s.from[0] === "Midnight", "quiet hours, 10 PM to 8 AM, with every hour to choose (P.4 A)", JSON.stringify(s));
  await p.evaluate(() => document.getElementById("push-social").click());
  for (let i = 0; i < 50 && !asked.some((a) => a.method === "PUT" && a.path === "/push/subscription" && a.body && a.body.groups && a.body.groups.social === true); i++) await p.waitForTimeout(100);
  /* The push subscription's own request: the account's picture (PUT
     /me/picture, sent for the default picture since release 151) may
     go at any moment beside it. */
  const put = asked.filter((a) => a.method === "PUT" && /^\/push\//.test(a.path)).pop();
  chk(put && put.body.endpoint === ENDPOINT && put.body.groups.social === true && put.body.groups.asks === false && put.body.quiet.from === 1320 && typeof put.body.tz === "string",
    "a change is saved with the device, with the rest as they were", JSON.stringify(put));
  await p.evaluate(() => document.getElementById("push-on").click());
  /* Wait for the request and the switch's answer, not a fixed time. */
  for (let i = 0; i < 50 && !asked.some((a) => a.method === "DELETE" && a.path === "/push/subscription"); i++) await p.waitForTimeout(100);
  await p.waitForFunction(() => document.getElementById("push-kinds").hidden && document.getElementById("push-open-value").textContent === "Off", null, { timeout: 5000 }).catch(() => {});
  chk(asked.some((a) => a.method === "DELETE" && a.path === "/push/subscription") && await p.evaluate(() => document.getElementById("push-kinds").hidden && document.getElementById("push-open-value").textContent === "Off"), "turning it off deletes this device's");
  await ctx.close();
}
{
  for (const push of ["not-ready", "old"]) {
    const { ctx, p } = await open("/settings/#notifications", { push });
    const st = await p.evaluate(() => ({ say: document.getElementById("push-status").textContent, off: document.getElementById("push-on").disabled, kinds: document.getElementById("push-kinds").hidden }));
    chk(st.say === "This is not ready yet. Try again later." && st.off && st.kinds, `not ready (${push}): Settings says so and offers nothing to press`, JSON.stringify(st));
    await ctx.close();
  }
}

chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed   (accounts ON build)`);
process.exit(fail ? 1 : 0);
