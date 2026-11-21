#!/usr/bin/env node
/* Finding friends (release 96; plans/sharing-friends-duels.md, release 96).

   Node, always:
     A. The rules (src/assets/js/social/invites.js): a code is eight
        characters with no look-alikes, written XXXX-XXXX, read in any
        case and spacing; 7 days or 10 friends; the link is /f/<code>;
        its QR code (lib/og/qr.js) is drawn and holds the link.
     B. The account service: the routes, above /friends/:handle; the
        migration; the tables also made on first use; an invite's answer
        is the handle and picture only; the Worker tests are there.
     C. The site's source: /f/ is served by its own function with no
        import, noindex and no analytics; People has the four groups;
        People you have met is kept on this device and fed only by
        duels, groups and raced runs, never a leaderboard; the privacy
        page and People's help say what each keeps.
   The build (when _site is there):
     D. Accounts on: /f/ and People's groups are built. Accounts off:
        neither, and nothing links to /f/.

   Usage: node scripts/check-friend-invites.mjs (npm run friend-invites) */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(join(ROOT, p), "utf8");

console.log("## A. The rules");
const I = await import(join(ROOT, "src/assets/js/social/invites.js"));
{
  const codes = Array.from({ length: 200 }, () => I.randomInvite());
  chk(codes.every((c) => /^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/.test(c)), "a code is eight characters, XXXX-XXXX, with no 0, O, 1, I or L", codes.slice(0, 3).join(" "));
  chk(new Set(codes).size === codes.length, "two hundred codes, all different");
  chk(I.normalizeInvite(" abcd efgh ") === "ABCD-EFGH" && I.normalizeInvite("ABCDEFGH") === "ABCD-EFGH" && I.normalizeInvite("ABCD-EFG0") === null && I.normalizeInvite("ABC") === null,
    "read in any case and spacing; anything else is not a code");
  chk(I.INVITE_DAYS === 7 && I.INVITE_USES === 10, "7 days or 10 friends (the owner's answer Q8)");
  chk(I.inviteUrl("ABCD-EFGH") === "https://guerillatype.com/f/ABCD-EFGH", "the link is /f/<code>");
  const Q = await import(join(ROOT, "lib/og/qr.js"));
  const q = Q.qrMatrix(I.inviteUrl("ABCD-EFGH"));
  chk(!!q && q.version <= 4 && /<svg[^>]+viewBox/.test(Q.qrSvg(I.inviteUrl("ABCD-EFGH"))), "its QR code is drawn, small enough for any camera", q && `version ${q.version}`);
}

console.log("\n## B. The account service");
{
  const idx = read("workers/api/src/index.ts");
  const at = (s) => idx.indexOf(s);
  chk(at('"/friends/invite"') > 0 && at('"/friends/invite/:code"') > 0 && at('"/friends/known"') > 0, "the routes: /friends/invite, /friends/invite/:code and /friends/known");
  chk(at('"/friends/invite/:code"') < at('"/friends/:handle"'), "matched before /friends/:handle");
  const mig = readdirSync(join(ROOT, "workers/api/migrations")).find((f) => /friend_invites/.test(f));
  const sql = mig ? read(`workers/api/migrations/${mig}`) : "";
  chk(/CREATE TABLE friend_invites/.test(sql) && /CREATE TABLE friends_known/.test(sql) && /ON DELETE CASCADE/.test(sql), "the migration makes both tables, deleted with the account", mig);
  const src = read("workers/api/src/social/invites.ts");
  chk(/CREATE TABLE IF NOT EXISTS friend_invites/.test(src) && /CREATE TABLE IF NOT EXISTS friends_known/.test(src), "and the Worker makes them on first use too");
  chk(/json\(\{ handle: r\.handle, pic, mine: viewer === r\.user_id \}/.test(src), "opening a code answers with the handle, the picture and whether it is yours, nothing else");
  chk(/blocked\(env, viewer, r\.user_id\)/.test(src) && /throw unknown\(\)/.test(src), "a blocked person's code answers as unknown");
  chk(existsSync(join(ROOT, "workers/api/test/invites.test.ts")), "the Worker tests are there (workers/api/test/invites.test.ts)");
}

console.log("\n## C. The site's source");
{
  const fn = read("functions/f/[[code]].js");
  chk(!/^\s*import\b/m.test(fn) && /noindex/.test(fn) && /new URL\("\/f\/"/.test(fn), "/f/ has its own function: no import, noindex, the one shell for every code");
  chk(/"\/f", "\/f\/\*"/.test(read("src/_routes.json")), "and Pages routes /f/ to it");
  const page = read("src/f.njk");
  chk(/noThirdPartyScripts:\s*true/.test(page) && /noindex:\s*true/.test(page), "the invite page carries no analytics and is not indexed: its address is the code");
  const people = read("src/you-friends-people.njk");
  chk(["invite-box", "invite-use-form", "met-box", "known-box"].every((id) => people.includes(`id="${id}"`)), "People has Invite a friend, a friend's code, People you have met and People your friends know");
  const met = read("src/assets/js/social/met.js");
  chk(/localStorage/.test(met) && !/apiFetch|fetch\(/.test(met), "People you have met is kept on this device and sent nowhere");
  const fed = ["src/assets/js/pages/duel-run.js", "src/assets/js/pages/groups-page.js", "src/assets/js/social/run-by.js"].every((f) => /noteMet\(/.test(read(f)));
  chk(fed && !/noteMet/.test(read("src/assets/js/pages/leaderboards-boot.js")), "fed by duels, groups and raced runs, never by a leaderboard");
  const priv = read("src/privacy.md");
  chk(/\*\*Finding friends\.\*\*/.test(priv) && /never who/.test(priv) && /kept on this device only/.test(priv) && /off until you turn it on/.test(priv), "the privacy page says what each keeps");
  chk(/\["Invites", /.test(people) && /\["People your friends know", /.test(people), "and People's help explains them");
}

const SITE = join(ROOT, "_site");
if (existsSync(join(SITE, "index.html"))) {
  const on = /<meta[^>]+name="?gt-api"?/.test(readFileSync(join(SITE, "index.html"), "utf8"));
  console.log(`\n## D. The build, with accounts ${on ? "on" : "off"}`);
  const f = join(SITE, "f", "index.html");
  if (on) {
    chk(existsSync(f), "/f/ is built");
    const people = existsSync(join(SITE, "you/friends/people/index.html")) ? readFileSync(join(SITE, "you/friends/people/index.html"), "utf8") : "";
    chk(/id="?invite-box"?/.test(people) && /find-friends\.js/.test(people), "People carries the new groups and their script");
  } else {
    chk(!existsSync(f), "no /f/ without accounts");
  }
} else {
  console.log("\n(no _site: the build checks D are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
