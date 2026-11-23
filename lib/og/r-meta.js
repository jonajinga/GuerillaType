/* A /r/ query string -> the five strings a link preview is made of.
 *
 * Split out from functions/r/index.js on purpose. A Cloudflare Pages
 * Function is awkward to test: it needs a Worker runtime, an ASSETS
 * binding and HTMLRewriter. The interesting part of it is not any of
 * those -- it is "given this query, what should the title say and
 * which card should the scraper fetch" -- and that is a pure function
 * of a string, so it lives here and scripts/check-share-page.mjs runs
 * it in Node.
 *
 * Nothing drawn or written here comes from the query as text. The
 * numbers are range-checked by validate.js, the mode / language /
 * layout are keys into the label maps, and `src` is a public id. A
 * link carrying mode=BUY-NOW produces the default card, not a title
 * with those words in it.
 */
import { RANK_ART } from "./rank-art.js";
import { validate } from "./validate.js";
import { MODES, LANGS, LAYOUTS, KIND_EYEBROW, BANDS, bandFor, durationLabel } from "./labels.js";

export const DEFAULT_IMAGE = "/assets/img/og-default.png";
export const SITE_NAME = "GuerillaType";
export const DEFAULT_TITLE = "GuerillaType";
export const DEFAULT_DESCRIPTION =
  "Power to the typists. Lessons, tests, books and games, free for everyone, with no account needed.";

/* The query keys a /r/ link may carry, in the order they are written
   back out. Anything else -- utm tags, fbclid, a stray `t` somebody
   moved out of the fragment by hand -- is dropped here, so the card
   URL is stable and a cache entry means one thing. */
export const CANONICAL_KEYS = [
  "v", "wpm", "raw", "acc", "con", "dur", "n", "err", "w",
  "mode", "lang", "lay", "pb", "ok", "d", "src", "by", "pic", "rk",
];

function paramsOf(input) {
  if (input && typeof input.get === "function") return input;
  const s = String(input == null ? "" : input).replace(/^[?#]/, "");
  try { return new URLSearchParams(s); } catch { return new URLSearchParams(); }
}

/* The validated query, written back in a fixed key order. */
export function canonicalQuery(input) {
  const params = paramsOf(input);
  const model = validate(params);
  if (!model) return "";
  const out = new URLSearchParams();
  for (const k of CANONICAL_KEYS) {
    /* A picture is kept only when it is valid and beside a handle. */
    if (k === "pic") { if (model.pic) out.set(k, model.pic); continue; }
    /* So is a rank. */
    if (k === "rk") { if (model.rk) out.set(k, String(model.rk)); continue; }
    if (params.has(k)) out.set(k, params.get(k));
  }
  return out.toString();
}

/* wpm + accuracy -> the pre-rendered Free-plan card that
   scripts/gen-og-images.mjs wrote into _site/og/result/. The band
   thresholds are bandFor()'s, imported, never repeated: the file name
   is the only contract between the generator and the scraper, and two
   opinions about where 95% starts means a 404 preview. */
export function resultCardPath(wpm, acc) {
  const w = Math.max(0, Math.round(Number(wpm) || 0));
  const seg = w > 200 ? "200p" : String(w);
  /* One card a speed since release 101: no accuracy band. `acc` is kept
     in the signature for the callers, and unused. */
  return `/og/result/${seg}.png`;
}

/* A timed test's length as a reader says it: "30-second", "1-minute",
   "90-second". The link carries whole seconds. */
export function secondsPhrase(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  if (s >= 60 && s % 60 === 0) return `${s / 60}-minute`;
  return `${s}-second`;
}

/* What the run was, in words, for the title and the description: its
   kind and its length (plans/app.md, decision 26). Public content
   resolves to its kind ("a quote", "a page of a book"); anything else
   is named by its mode, with the length a timed or words test has. */
export function whatLabel(model) {
  if (model.src && KIND_EYEBROW[model.src.kind]) {
    const kind = model.src.kind;
    if (kind === "book") return "a page of a book";
    if (kind === "wikipedia") return "a page of a Wikipedia article";
    if (kind === "song") return "a song";
    if (kind === "selftalk") return "a self-talk line";
    if (kind === "twister") return "a tongue twister";
    return `a ${kind}`;
  }
  if (model.mode && MODES[model.mode]) {
    const m = MODES[model.mode];
    if ((model.mode === "time" || model.mode === "tape") && model.dur) return `a ${secondsPhrase(model.dur)} test`;
    if (model.mode === "words") return model.w ? `a ${model.w}-word test` : "a words test";
    if (model.mode === "time") return "a timed test";
    return `a ${m.toLowerCase()} run`;
  }
  return "a typing run";
}

/* query -> { ok, title, description, image, alt, url, query }.
   options.origin   absolute origin for image and url ("https://guerillatype.com")
   options.dynamic  true to point og:image at the on-demand renderer
                    (/og/result.png?<canonical>) instead of the grid card */
export function rMeta(input, options = {}) {
  const origin = String(options.origin || "").replace(/\/+$/, "");
  const abs = (p) => (origin ? origin + p : p);
  const params = paramsOf(input);
  const model = validate(params);

  if (!model) {
    return {
      ok: false,
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      image: abs(DEFAULT_IMAGE),
      alt: "GuerillaType. Power to the typists.",
      url: abs("/r/"),
      query: "",
    };
  }

  const wpm = Math.round(model.wpm);
  const acc = model.acc == null ? null : Math.round(model.acc);
  const band = BANDS[bandFor(acc == null ? 0 : acc)];
  const query = canonicalQuery(params);

  const accPhrase = acc == null ? "" : ` at ${acc}% accuracy`;
  const what = whatLabel(model);
  /* The title is what most previews show, and some show nothing else,
     so it carries the speed, the accuracy, and the kind and length of
     the test. */
  /* A run that names its sharer (release 98: the link preview's words
     say who, since the build's card cannot): "..., by BrassKestrel482,
     on GuerillaType". */
  const who = model.by ? `${model.rk && RANK_ART[model.rk - 1] ? `${RANK_ART[model.rk - 1].name} ` : ""}${model.by}` : "";
  const by = who ? `, by ${who}` : "";
  const title = `${wpm} wpm${accPhrase}, ${what}${by} on ${SITE_NAME}`;

  const bits = [];
  bits.push(`${wpm} wpm${accPhrase} on ${what}`);
  if (who) bits.push(`typed by ${who}`);
  if (model.lay && LAYOUTS[model.lay] && model.lay !== "qwerty") bits.push(LAYOUTS[model.lay]);
  if (model.lang && LANGS[model.lang]) bits.push(LANGS[model.lang]);
  if (model.pb === 2) bits.push("a new lifetime best");
  else if (model.pb === 1) bits.push("a new best for this mode");
  if (model.ok === true) bits.push("challenge cleared");
  const description = `${bits.join(" · ")}. Open it to watch the run and type the same test.`;

  const image = options.dynamic && query
    ? abs(`/og/result.png?${query}`)
    : abs(resultCardPath(wpm, acc));

  return {
    ok: true,
    title,
    description,
    image,
    alt: `${wpm} wpm${who ? `, typed by ${who}` : ""}, on a ${SITE_NAME} card`,
    url: abs(query ? `/r/?${query}` : "/r/"),
    query,
  };
}

export default rMeta;
