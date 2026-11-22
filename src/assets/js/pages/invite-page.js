/* /f/<code>: a friend invite (release 96; src/f.njk).

   The code comes from the address. The account service says whose code
   it is (GET /friends/invite/:code); the page shows their handle and
   picture, and Add friend, which makes you friends at once (POST). A
   code that ended, was cancelled, was never made, or is someone's you
   blocked or who blocked you says only that it is not in use. Signed
   out, the page asks you to sign in, then to open the link again. */

import { normalizeInvite } from "../social/invites.js";
import { signedInHandle, explain } from "../social/add-friend.js";

const $ = (id) => document.getElementById(id);
const api = () => import("../net/social-api.js");

function show(title, lede) {
  $("iv-loading").hidden = true;
  $("iv-card").hidden = false;
  $("iv-title").textContent = title;
  $("iv-lede").textContent = lede || "";
  $("iv-title").focus();
}

async function boot() {
  const raw = decodeURIComponent(location.pathname.replace(/^\/f\/?/, "").replace(/\/$/, "")) || new URLSearchParams(location.search).get("code") || "";
  const code = normalizeInvite(raw);
  if (!code) { show("This invite is not in use", "Ask your friend for their link or their code again."); return; }
  let who = null;
  try {
    who = await (await api()).readInvite(code);
  } catch (e) {
    show("This invite is not in use", e && e.status === 404 ? "It may have ended or been cancelled. Ask your friend for a new one." : explain(e));
    return;
  }
  const handle = who.handle;
  try { (await import("../social/person.js")).fillDisc($("iv-disc"), handle, who.pic, who.rankNo); } catch {}
  if (who.mine) {
    show("This is your own invite", "Share it with a friend: whoever opens it and presses Add friend becomes your friend.");
    $("iv-friends").hidden = false;
    return;
  }
  show(`${handle} invites you to be friends`, "Friends can duel, race each other's runs and see each other on the leaderboards' Friends filter.");
  if (!signedInHandle()) {
    $("iv-lede").textContent = "Sign in, then open this link again to add them. An account is free, and optional everywhere else on the site.";
    $("iv-signin").hidden = false;
    return;
  }
  const add = $("iv-add");
  add.hidden = false;
  add.addEventListener("click", async () => {
    add.disabled = true;
    try {
      await (await api()).acceptInvite(code);
      add.hidden = true;
      $("iv-friends").hidden = false;
      $("iv-status").textContent = `You and ${handle} are friends.`;
      $("iv-friends").focus();
    } catch (e) {
      add.disabled = false;
      $("iv-status").textContent = e && e.status === 404 ? "This invite ended a moment ago. Ask your friend for a new one." : explain(e);
    }
  });
}

boot();
