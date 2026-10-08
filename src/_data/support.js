/* How to give money to the site, and where it goes.

   One file, read by the support page, the cost page, the contribute hub,
   the footer and the gate (scripts/check-support-copy.mjs), so a link
   is never pasted in two places and left to drift.

   A link that is still an empty string is not shown anywhere; the
   support page says the way is being set up instead of pointing at
   nothing. Fill them in as each is created:

     stripe    a Stripe Payment Link for one-time tips. In the Payment
               Link settings add one optional custom field, "Name for the
               supporters wall", and leave everything else off. Stripe
               hosts the page; nothing of it runs on this site.
     kofi      the Ko-fi page (https://ko-fi.com/<name>).
     sponsors  the GitHub Sponsors profile (https://github.com/sponsors/<user>).
               Sponsors works on a user profile whatever the repository's
               visibility, so going private changed nothing here.

   No script from any of them is ever loaded on this site: every way to
   give is a plain link that leaves for the processor's own page. That
   is what lets the privacy page say what it says. */

export default {
  links: {
    stripe: "",
    kofi: "",
    sponsors: "",
  },

  /* Shown on the support page, in this order. `kind` is the key above. */
  ways: [
    {
      kind: "stripe",
      label: "Tip by card",
      body: "A one-time amount of your choosing, through Stripe. There is a box for the name you want on the supporters wall, if you want one.",
      chip: "$",
    },
    {
      kind: "kofi",
      label: "Buy a coffee on Ko-fi",
      body: "One-time or monthly, in a few clicks. Ko-fi takes no cut of one-time tips.",
      chip: "K",
    },
    {
      kind: "sponsors",
      label: "GitHub Sponsors",
      body: "Monthly or one-time, from a GitHub account. Cancel any time from the same page.",
      chip: "GH",
    },
  ],

  /* What a donation pays for, in the order it would be spent. Numbers are
     the providers' published prices on 2026-10-07; the cost page carries
     the running total. */
  funds: [
    { item: "The domain", cost: "about $12 a year", when: "every year" },
    // `accounts`: only in a build with accounts, which is the only build
    // that has an account service to pay for.
    { item: "Cloudflare Workers paid plan, for the account service", cost: "$5 a month", when: "once sign-ins outgrow the free plan", accounts: true },
    { item: "Resend, for emailed sign-in links", cost: "$20 a month", when: "once more than 100 people a day ask for a link", accounts: true },
    { item: "Development time", cost: "donated", when: "always" },
  ],
};
