export default {
  title: "GuerillaType",
  shortTitle: "GuerillaType",
  description: "A free typing tutor for everyone — beginners learning home row, pros chasing 100 wpm, writers warming up. Lessons, drills, challenges, adaptive practice, custom text. No account needed.",
  url: process.env.SITE_URL || "https://guerillatype.com",
  author: "Pikes Peak Web Designs",
  email: "hello@guerillatype.com",
  language: "en",
  locale: "en_US",
  themeColor: "#F6F5F1",
  // Share card. PNG, not SVG: every major platform (X, Facebook,
  // LinkedIn, Slack, iMessage) refuses an SVG og:image and shows no
  // preview at all. The design is defaultCard() in lib/og/card.js; the
  // build rewrites the committed PNG whenever that design changes.
  ogImage: "/assets/img/og-default.png",
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: "GuerillaType, a free typing tutor for everyone",
  // Analytics — fill these in to enable. Both are optional; both are
  // privacy-friendly and require no cookie banner.
  umami: { enabled: true, src: "https://cloud.umami.is/script.js", websiteId: "7627d387-9e08-4f42-92cd-a36f19785920" },
  cloudflare: { enabled: false, token: "" },
  /* Optional accounts (sign-in and cross-device sync).

     OFF unless the build is given GT_ACCOUNTS=1. That keeps this site
     deployable on its own: the account API is a separate Worker
     (workers/api), and a build that advertised sign-in before that
     Worker was live would be offering something that does not work.
     With the flag off the built site has no account markup, loads no
     account code and makes no request to the API. Set GT_ACCOUNTS=1 in
     the Pages build environment once the Worker answers at `api`.

     GT_API_ORIGIN overrides the origin, for a local `wrangler dev`. */
  accounts: {
    enabled: process.env.GT_ACCOUNTS === "1",
    api: (process.env.GT_API_ORIGIN || "https://api.guerillatype.com").replace(/\/$/, ""),
  },
};
