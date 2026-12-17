/* /llms.txt: a plain map of the site for AI tools, in the llms.txt format
   (a title, a one-line summary, then sections of links with a short note
   each), written by src/llms.njk through the llmsText filter. Everything
   in it is read from the site's own data, so it stays true as the site
   changes, and in both builds: the menus' sections and links
   (src/_data/navigation.js, which leaves out what the build without
   accounts does not have), the guide's topics and articles with the
   descriptions their pages carry (src/_data/guideWiki.js, likewise), the
   About page's description (src/_data/pageMeta.json), the Everything
   pages (src/_data/everything.js), and the footer's pages. Only the build with accounts says anything about accounts.
   check-llms holds every link to a built page. */

const line = (s) => String(s || "").replace(/\s+/g, " ").trim();

export function llmsText({ site, navigation, guideWiki, pageMeta, everything }) {
  const abs = (href) => site.url + href;
  const out = [];
  const seen = new Set();
  const link = (label, href, note) => {
    if (!href || seen.has(href)) return;
    seen.add(href);
    out.push(`- [${line(label)}](${abs(href)})${note ? `: ${line(note)}` : ""}`);
  };

  out.push("# GuerillaType", "");
  /* The description the About page carries in its head, its line in
     pageMeta.json (check-llms compares the two). */
  const aboutLine = pageMeta?.["/about/"]?.description;
  if (!aboutLine) throw new Error("llms.txt: pageMeta.json has no description for /about/");
  out.push(`> ${line(aboutLine)}`, "");
  out.push(
    "Every feature is open to every visitor, and there are no ads. Learn to touch type from the first key, take a typing test, play typing games, or type your way through a real book.",
  );
  out.push(
    site.accounts.enabled
      ? "An account is optional and locks nothing: every test, lesson, game, text and setting works the same without one, and progress stays in the browser until you sign in."
      : "There is nothing to sign up for: your progress is kept in your own browser.",
  );
  out.push("", `Every address below is a page on the site. The guide answers questions about any part of it. The About page, the guide, the encyclopedia's letters, the plays, the poems and the parables each have a Markdown copy at the page's address followed by index.md, such as ${abs("/about/index.md")}.`, "");

  for (const s of navigation.sections) {
    if (!s.page) continue;
    out.push(`## ${s.label}`, "");
    if (s.page.description) out.push(line(s.page.description), "");
    link(`${s.label}: every place in it`, s.page.href);
    for (const g of s.groups || []) {
      for (const i of g.items || []) {
        if (i.signedIn) continue;
        link(i.label, i.href, g.label);
      }
    }
    out.push("");
  }

  if (site.accounts.enabled) {
    out.push("## Accounts", "");
    out.push(
      "An account keeps your runs, bests and settings on every device, and opens the leaderboards, friends, duels, camps and the rest of Compete. You sign in with Google, GitHub, a passkey, or a link sent to your email; there is no password. Your codename is made for you, and you never type one. An account is for people 13 or older.",
      "",
    );
    for (const slug of ["accounts", "signing-in", "signing-out-and-deleting-an-account"]) {
      const a = guideWiki.articles.find((x) => x.slug === slug);
      if (a) link(a.title, a.url, a.description);
    }
    out.push("");
  }

  out.push("## Guide", "");
  out.push("How to use every part of the site, in topics.", "");
  link("The guide", "/guide/");
  out.push("");
  for (const t of guideWiki.topics) {
    out.push(`### ${line(t.title)}`, "");
    if (t.line) out.push(line(t.line), "");
    link(`${t.title}: every article`, t.url);
    for (const g of t.groups) for (const a of g.articles) link(a.title, a.url, a.description);
    out.push("");
  }

  out.push("## Search", "");
  out.push(
    `${abs("/.well-known/search?q={query}")} searches the whole site with a GET request and answers in Markdown: up to 20 links, each with a short description, then how many pages and texts matched. A query is at most 200 characters.`,
    "",
  );
  out.push("## Optional", "");
  /* The "Everything in" pages (src/_data/everything.js), The site's among
     them, then the footer's pages. */
  for (const e of everything?.built || []) link(e.title, e.href, e.description);
  for (const f of navigation.footer) link(f.label, f.href);
  out.push("");

  return out.join("\n").replace(/\n{3,}/g, "\n\n");
}
