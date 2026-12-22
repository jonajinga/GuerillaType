/* The check that a person is sending: Cloudflare Turnstile, drawn only
   for someone it is unsure of ("interaction-only"). The contact form and
   the emailed sign-in link use it (pages/contact-boot.js,
   pages/account-panel.js), and the account service looks at the token it
   gives (workers/api/src/person-check.ts).

   Nothing is loaded until load() is called: the contact form calls it
   once a topic is chosen, and the sign-in form once the email field is
   opened. A build with no site key has no check, and every call here is
   a quiet no.

     const check = personCheck(box, siteKey);
     check.load();               start it, once
     await check.token();        the token, or "" after ten seconds
     check.asking                true while it waits for the person
     check.reset();              a token works once: ask for another */
let ready = null;
function turnstile() {
  if (ready) return ready;
  ready = new Promise((resolve) => {
    window.gtTurnstileReady = () => resolve(window.turnstile || null);
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=gtTurnstileReady";
    s.async = true;
    /* Blocked or offline: the next press tries again. */
    s.onerror = () => { ready = null; s.remove(); resolve(null); };
    document.head.append(s);
  });
  return ready;
}

const dark = () => /dark/.test(getComputedStyle(document.documentElement).colorScheme || "");

export function personCheck(box, siteKey) {
  let token = "", widget = null, starting = null;
  const self = {
    on: !!(siteKey && box),
    asking: false,
    load() {
      if (!self.on || widget != null) return Promise.resolve();
      if (starting) return starting;
      starting = turnstile().then((t) => {
        starting = null;
        if (!t) return;
        try {
          widget = t.render(box, {
            sitekey: siteKey,
            appearance: "interaction-only",
            size: "flexible",
            theme: dark() ? "dark" : "light",
            callback: (v) => { token = v; self.asking = false; },
            "before-interactive-callback": () => { self.asking = true; },
            "expired-callback": () => { token = ""; },
            "error-callback": () => { token = ""; },
          });
        } catch {}
      });
      return starting;
    },
    /* The token, waiting up to ten seconds for the check to finish. A
       script that never answers is not waited for past that either. */
    async token() {
      if (!self.on) return "";
      const started = self.load();
      for (let i = 0; i < 40 && !token; i++) {
        const settled = await Promise.race([started.then(() => true), new Promise((r) => setTimeout(r, 250, false))]);
        if (settled && widget == null) break;
        if (settled && !token) await new Promise((r) => setTimeout(r, 250));
      }
      return token;
    },
    reset() {
      token = "";
      self.asking = false;
      try { if (widget != null) window.turnstile.reset(widget); } catch {}
    },
  };
  return self;
}
