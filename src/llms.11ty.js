/* /llms.txt: a plain map of the site for AI tools, in the llms.txt format
   (a title, a one-line summary, then sections of links with a short note
   each). Everything in it is read from the site's own data, so it stays
   true as the site changes, and in both builds: the menus' sections and
   links (src/_data/navigation.js, which leaves out what the build without
   accounts does not have), the guide's topics and articles with their
   descriptions, the ones their pages carry (src/_data/guideWiki.js,
   likewise), the About page's own
   description, and the footer's pages. Only the build with accounts says
   anything about accounts. check-llms holds every link to a built page. */

const line = (s) => String(s || "").replace(/\s+/g, " ").trim();

export default class {
  data() {
    return { permalink: "/llms.txt", eleventyExcludeFromCollections: true };
  }

  render({ site, navigation, guideWiki, collections, pageMeta }) {
    const abs = (href) => site.url + href;
    const about = collections.all.find((p) => p.url === "/about/");
    const out = [];
    const seen = new Set();
    const link = (label, href, note) => {
      if (!href || seen.has(href)) return;
      seen.add(href);
      out.push(`- [${line(label)}](${abs(href)})${note ? `: ${line(note)}` : ""}`);
    };

    out.push("# GuerillaType", "");
    /* The description the About page carries in its head: its line in
       pageMeta.json, else its own front matter. */
    out.push(`> ${line(pageMeta?.["/about/"]?.description || about.data.description)}`, "");
    out.push(
      "Every feature is open to every visitor, and there are no ads. Learn to touch type from the first key, take a typing test, play typing games, or type your way through a real book.",
    );
    out.push(
      site.accounts.enabled
        ? "An account is optional and locks nothing: every test, lesson, game, text and setting works the same without one, and progress stays in the browser until you sign in."
        : "There is nothing to sign up for: your progress is kept in your own browser.",
    );
    out.push("", "Every address below is a page on the site. The guide answers questions about any part of it.", "");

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

    out.push("## Optional", "");
    for (const f of navigation.footer) link(f.label, f.href);
    out.push("");

    return out.join("\n").replace(/\n{3,}/g, "\n\n");
  }
}
