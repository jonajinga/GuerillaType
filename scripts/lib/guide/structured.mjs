/* Structured data for a guide article, read from the article as built
   (the search audit, December 16, 2026). Nothing is written by hand and
   nothing is invented: a page gets FAQPage only when it holds questions
   as headings, each with its answer under it, and HowTo only when a
   heading that names a task ("How to ...", "The steps", "Make a backup")
   is followed by a numbered list of steps. Both are put in a JSON-LD block
   at the end of <main>; check-seo holds every question, answer and step to
   the page's own words.

   guideStructuredData(html, { url, siteUrl }) -> html, with the block
   added when the article holds either, or unchanged. */

const unescape = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const textOf = (html) => unescape(String(html).replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<figure\b[\s\S]*?<\/figure>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").replace(/\s+([.,;:!?])/g, "$1").trim();

/* A heading that names one task whose numbered list is its steps, in order.
   ("Switch, add and rename" is three tasks in one list, and is left out.) */
const TASK = /^(how to\b|the steps$|what to do$|make\b|add\b|turn\b|switch\b|type a\b|match\b|keep\b)/i;
/* A heading that is only a placeholder, so the article's title names it. */
const GENERIC = /^(the steps|what to do)$/i;

export function guideStructuredData(html, { url, siteUrl }) {
  const main = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(html);
  if (!main) return html;
  const body = main[1];
  const canonical = siteUrl + url;
  const title = textOf((/<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html) || [])[1] || "");

  const heads = [...body.matchAll(/<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/gi)].map((m) => ({
    level: Number(m[1]),
    id: (/\bid="([^"]+)"/.exec(m[2]) || [])[1] || "",
    text: textOf(m[3]),
    start: m.index,
    end: m.index + m[0].length,
  }));
  const sectionOf = (i) => {
    const h = heads[i];
    const next = heads.slice(i + 1).find((x) => x.level <= h.level);
    return body.slice(h.end, next ? next.start : body.length);
  };

  const graph = [];

  const questions = heads
    .map((h, i) => ({ h, answer: textOf(sectionOf(i).replace(/<nav\b[\s\S]*?<\/nav>/gi, " ")) }))
    .filter(({ h, answer }) => h.text.endsWith("?") && answer);
  if (questions.length >= 2) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${canonical}#faq`,
      url: canonical,
      name: title,
      mainEntityOfPage: { "@id": `${canonical}#webpage` },
      mainEntity: questions.map(({ h, answer }) => ({
        "@type": "Question",
        name: h.text,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    });
  }

  for (let i = 0; i < heads.length; i++) {
    const h = heads[i];
    if (!TASK.test(h.text)) continue;
    const ol = /<ol\b[^>]*>([\s\S]*?)<\/ol>/i.exec(sectionOf(i));
    if (!ol || /<ol\b/i.test(ol[1])) continue;
    /* Split on each <li>, since a minified page leaves out </li>. */
    const steps = ol[1].split(/<li\b[^>]*>/i).slice(1).map((x) => textOf(x.replace(/<\/li>\s*$/i, ""))).filter(Boolean);
    if (steps.length < 2) continue;
    const anchor = h.id ? `${canonical}#${h.id}` : canonical;
    graph.push({
      "@type": "HowTo",
      "@id": `${canonical}#howto`,
      name: GENERIC.test(h.text) ? title : h.text,
      url: anchor,
      mainEntityOfPage: { "@id": `${canonical}#webpage` },
      step: steps.map((text, n) => ({ "@type": "HowToStep", position: n + 1, text, url: anchor })),
    });
    break;
  }

  if (!graph.length) return html;
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  const at = main.index + main[0].length - "</main>".length;
  return `${html.slice(0, at)}<script type="application/ld+json">${json}</script>${html.slice(at)}`;
}
