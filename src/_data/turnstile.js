/* The spam challenge on the contact form (release 46, plans/boards.md
   46.7): Cloudflare Turnstile's site key, which is public. Set
   TURNSTILE_SITE_KEY in the Pages build environment; its secret half is
   the account service's TURNSTILE_SECRET. Without it the form shows no
   challenge, which a local Worker accepts and a deployed one does not. */
export default {
  siteKey: process.env.TURNSTILE_SITE_KEY || "",
};
