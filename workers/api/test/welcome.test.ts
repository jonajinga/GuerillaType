import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { resolveUser } from "../src/db.js";
import { putWelcome, welcomeId } from "../src/social/welcome.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";
import { welcomeText } from "../../../src/assets/js/social/welcome.js";

/* The welcome dispatch (22 November 2026, social/welcome.ts): one in
   each new account's Field Post, once, with its handle, and with the
   owner's handle and Send a duel (release 134 had Add as a friend too;
   since 22 November 2026 a new account starts as the owner's friend) in a
   last lines when OWNER_ACCOUNT names another account; none otherwise. */

beforeEach(clearAll);

let owner = "";
async function inbox(h: Record<string, string>, ownerAccount: string | undefined = owner) {
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + "/inbox", { headers: { ...h, Origin: ORIGIN } }), { ...env, OWNER_ACCOUNT: ownerAccount } as any, ctx);
  await waitOnExecutionContext(ctx);
  return res.json<any>();
}
const welcomes = (box: any) => (box.notices || []).filter((n: any) => n.kind === "welcome");

describe("the welcome dispatch", () => {
  it("is put in a new account's Field Post once, holds its handle, and is unread", async () => {
    owner = "";
    const a = await signIn(undefined, { welcome: true });
    const box = await inbox(a.h, undefined);
    const w = welcomes(box);
    expect(w).toHaveLength(1);
    expect(box.unseen).toBe(1);
    expect(w[0]).toMatchObject({ kind: "welcome", from: null, seen: false });
    expect(w[0].welcome.title).toBe(`Welcome to the Revolution, Comrade ${a.u.handle}`);
    expect(w[0].welcome.body[0]).toBe("You have joined the ranks. Your account keeps your runs, your personal bests, and your settings in step on every device you use. Every part of the site is free.");
    expect(w[0].welcome.close).toBe("Type well, Comrade. The keyboard is the people's instrument.");
    /* The switches are in the inbox, under What can reach you, not
       in Settings (the owner's plain words of 22 November 2026). */
    expect(w[0].welcome.list[3]).toBe("Notices like this one arrive here, in your inbox. Every kind starts on, and you can turn off any of them. Open your inbox and look under What can reach you.");
    expect(JSON.stringify(w[0].welcome)).not.toContain("in Settings");
    expect(w[0].welcome.sign).toBe("GuerillaType");
  });

  it("never comes again: a second sign-in, or a second call, adds none", async () => {
    const profile = { providerUserId: "welcome-once", email: "once@example.com", name: null, avatarUrl: null };
    const u = await resolveUser(env, "google", profile);
    await resolveUser(env, "google", profile);
    await resolveUser(env, "github", { ...profile, providerUserId: "welcome-once-gh" });
    await putWelcome(env, u.id, u.handle);
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM notices WHERE user_id = ? AND kind = 'welcome'").bind(u.id).first<{ n: number }>();
    expect(n?.n).toBe(1);
    /* Deleted, it stays gone: signing in again makes no new one. */
    await env.DB.prepare("DELETE FROM notices WHERE id = ?").bind(welcomeId(u.id)).run();
    await resolveUser(env, "google", profile);
    const m = await env.DB.prepare("SELECT COUNT(*) AS n FROM notices WHERE user_id = ?").bind(u.id).first<{ n: number }>();
    expect(m?.n).toBe(0);
  });

  it("names the owner, says the two start out as friends, and offers Send a duel, when OWNER_ACCOUNT is set", async () => {
    const boss = await signIn();
    owner = boss.u.id;
    const a = await signIn(undefined, { welcome: true });
    const [w] = welcomes(await inbox(a.h));
    expect(w.welcome.ps).toBe(`I am ${boss.u.handle}, and I built this place. I have added you as a friend, so you can send me a duel. You can remove me from your friends at any time, the same as anyone, under You → Friends → People.`);
    /* Already friends (social/owner-friend.ts), so no Add friend. */
    expect(w.welcome.links).toEqual([
      { action: "duel", handle: boss.u.handle, label: "Send a duel" },
    ]);
    expect(welcomeText(w.welcome)).toContain(boss.u.handle);
  });

  it("leaves the owner's lines out with no OWNER_ACCOUNT, for the owner's own account, and across a block", async () => {
    const a = await signIn(undefined, { welcome: true });
    const [none] = welcomes(await inbox(a.h, undefined));
    expect(none.welcome.ps).toBeNull();
    expect(none.welcome.links).toEqual([]);
    expect(welcomeText(none.welcome)).not.toContain("I built this place");

    const [gone] = welcomes(await inbox(a.h, "no-such-account"));
    expect(gone.welcome.ps).toBeNull();

    const [self] = welcomes(await inbox(a.h, a.u.id));
    expect(self.welcome.ps).toBeNull();
    expect(self.welcome.links).toEqual([]);

    const boss = await signIn();
    await env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(boss.u.id, a.u.id, new Date().toISOString()).run();
    const [blocked] = welcomes(await inbox(a.h, boss.u.id));
    expect(blocked.welcome.ps).toBeNull();
  });

  it("reads the handle as it is now, after a reroll", async () => {
    const a = await signIn(undefined, { welcome: true });
    await env.DB.prepare("UPDATE users SET handle = ? WHERE id = ?").bind("QuietOtter123", a.u.id).run();
    const [w] = welcomes(await inbox(a.h, undefined));
    expect(w.welcome.title).toBe("Welcome to the Revolution, Comrade QuietOtter123");
  });
});
