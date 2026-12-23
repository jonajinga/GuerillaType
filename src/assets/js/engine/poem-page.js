/* A shared poem as its page shows it, drawn by the Pages function that
   answers its address (functions/poem/[[path]].js), or by the page
   itself where no function runs (pages/poem-boot.js). One module, so the
   two cannot differ. */
import { bookYears } from "./poem-id.js";

const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const indent = (l) => esc(l.trimEnd()).replace(/^ +/, (m) => "\u00a0".repeat(m.length)).replace(/\.\.\./g, "…");
const cut = (s, n) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, "")}…`);

/* Whose page the text is from. */
const FROM = (at) => (/gutenberg/.test(at) ? "Project Gutenberg" : /standardebooks/.test(at) ? "Standard Ebooks" : "Wikisource");
const WHERE = (at) => String(at).replace(/^https:\/\/github\.com\/standardebooks\//, "https://github.com/standardebooks/");

export function poemHtml(p) {
  const line = (l) => `<p class="poem-line">${indent(l)}</p>`;
  const gap = '<p class="poem-line poem-line--break" aria-hidden="true">\u00a0</p>';
  const note = (l) => `<p class="poem-note">${esc(l)}</p>`;
  const before = [...(p.motto || []), ...(p.tune ? [p.tune] : [])].map(note).join("");
  const body = p.text.split("\n\n").map((s, i) => (p.heads && p.heads[i] ? `<h2 class="poem-part">${esc(p.heads[i])}</h2>` : "") + s.split("\n").map(line).join("")).join(gap);
  return {
    title: esc(p.title) + (p.sub ? `<span class="corpus-page__sub">${esc(p.sub)}</span>` : ""),
    byline: `<a class="src-link" href="/poetry/?by=${encodeURIComponent(p.poet)}">${esc(p.author)}</a> · <cite class="work">${esc(p.source)}</cite>${bookYears(p) ? ` · ${bookYears(p)}` : ""}${p.tr ? ` · translated by ${esc(p.tr)}` : ""}`,
    text: (before ? before + gap : "") + body + (p.date ? gap + note(p.date) : ""),
    foot: `Text from <a class="src-link" href="${esc(WHERE(p.at))}" rel="noopener">${FROM(p.at)}</a>. <a class="src-link" href="/contact/?about=problem&amp;page=/poem/${p.id.replace("--", "/")}/">Report a mistake</a>`,
  };
}

/* The words of its title, its description and its preview. */
export function poemMeta(p) {
  const long = `“${p.title}” by ${p.author}`, by = p.author.replace(/,.*/, "").split(" ").pop();
  const title = [long, `“${p.title}” by ${by}`, `“${p.title}”`].find((t) => t.length <= 60) || cut(`“${p.title}”`, 60);
  const about = [`Read the poem “${p.title}” by ${p.author}, then type it on GuerillaType, the free typing site.`, `Read and type the poem “${p.title}” by ${p.author}.`].find((t) => t.length <= 160) || cut(`Read and type a poem by ${p.author}.`, 160);
  return { title, description: about };
}
export const typeHref = (p) => `/practice/?mode=poem&pid=${p.id}&from=poem`;
export const readHref = (p) => `/read/?poem=${p.id}&zen=1`;
export { esc };
