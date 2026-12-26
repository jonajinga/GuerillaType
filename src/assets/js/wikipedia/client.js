/* Asking this site's Wikipedia relay (/wikipedia-api/*, lib/wikipedia/
   api.js) from the browser, and getting an article ready to read and
   type: the copy kept on this device when there is one, else the
   revision fetched through the relay and cleaned here (clean.js).

   Every failure is one of three, and the page says which in plain words:
     offline       this device is not online
     unreachable   the relay could not get an answer from Wikipedia (it
                   is busy, or this site's daily allowance of requests is
                   used up), or the relay itself did not answer
     missing       there is no such article
   The service worker never keeps these answers (src/sw.njk): no search
   words or article names sit in its cache. */

import { cleanArticle, CLEAN_VERSION } from "./clean.js";
import { getCopy, putCopy, recentRecord } from "./store.js";

export class WikiError extends Error {
  constructor(kind) { super(kind); this.kind = kind; }
}

const BASE = "/wikipedia-api";

/* One request to the relay, as JSON or text. */
async function ask(path, as = "json") {
  if (typeof navigator !== "undefined" && navigator.onLine === false) throw new WikiError("offline");
  let res;
  try {
    res = await fetch(BASE + path, { cache: "no-store", credentials: "omit", headers: { Accept: as === "json" ? "application/json" : "text/html" } });
  } catch {
    throw new WikiError(typeof navigator !== "undefined" && navigator.onLine === false ? "offline" : "unreachable");
  }
  if (res.status === 404) {
    /* The relay's own "no such article" is JSON; a 404 page from a host
       with no relay at all (a preview, a local server) is not. */
    const type = res.headers.get("Content-Type") || "";
    throw new WikiError(/json/.test(type) ? "missing" : "unreachable");
  }
  if (!res.ok) throw new WikiError("unreachable");
  const type = res.headers.get("Content-Type") || "";
  if (as === "json") {
    if (!/json/.test(type)) throw new WikiError("unreachable");
    try { return await res.json(); } catch { throw new WikiError("unreachable"); }
  }
  if (!/html/.test(type)) throw new WikiError("unreachable");
  return res.text();
}

export const searchArticles = (lang, q) => ask(`/${lang}/search?q=${encodeURIComponent(q)}`);
export const aboutArticle = (lang, id) => ask(`/${lang}/about/${encodeURIComponent(id)}`);
export const featuredOn = (lang, date) => ask(`/${lang}/featured/${date}`);
export const pictureUrl = (lang, id) => `${BASE}/${lang}/picture/${encodeURIComponent(id)}`;

/* Today in UTC, the day Wikipedia's featured article changes on. */
export const utcToday = (d = new Date()) => d.toISOString().slice(0, 10);

/* One revision, cleaned, with what `about` said of its article. */
async function fetchRevision(lang, rev, about) {
  const html = await ask(`/${lang}/revision/${encodeURIComponent(rev)}`, "html");
  const a = cleanArticle(html, { lang });
  if (!a.chapters.length) throw new WikiError("empty");
  return {
    ...a,
    lang,
    rev: a.rev || Number(rev),
    id: a.id || (about && about.id) || null,
    title: a.title || (about && about.title) || "",
    key: (about && about.key) || String(a.title || "").replace(/ /g, "_"),
    description: (about && about.description) || "",
    picture: about && about.rev === Number(rev) ? about.picture || null : null,
  };
}

/* The article to show: { article, about, newer } where `newer` is the
   newest revision's id when it is not the one kept. Order:
     1. the revision this person reads (their profile's record, or `rev`
        asked for), from this device's copy: works offline;
     2. else that revision through the relay;
     3. else the newest revision.
   `about` is null when the relay could not be asked; the kept copy is
   still shown. */
export async function loadArticle(lang, id, { rev: wantRev = null } = {}) {
  const rec = recentRecord(null, lang, id);
  const rev = Number(wantRev) || (rec && Number(rec.rev)) || null;
  let about = null, aboutErr = null;
  const askAbout = async () => {
    try { about = await aboutArticle(lang, id); } catch (e) { aboutErr = e; about = null; }
    return about;
  };
  if (rev) {
    const old = await getCopy(lang, rev);
    if (old) {
      await askAbout();
      const kept = await recleaned(lang, old, about);
      return { article: kept, about, newer: about && about.rev > kept.rev ? about.rev : null };
    }
    await askAbout();
    if (aboutErr && aboutErr.kind === "missing") throw aboutErr;
    const article = await fetchRevision(lang, rev, about);
    try { await putCopy(article); } catch { /* kept next time, perhaps */ }
    return { article, about, newer: about && about.rev > article.rev ? about.rev : null };
  }
  await askAbout();
  if (!about) throw aboutErr || new WikiError("unreachable");
  const article = await fetchRevision(lang, about.rev, about);
  try { await putCopy(article); } catch { /* kept next time, perhaps */ }
  return { article, about, newer: null };
}

/* A copy kept from an older way of cleaning (clean.js, CLEAN_VERSION),
   cleaned again from the same revision when the relay answers; the copy
   as it is when it does not (offline, say). The text of the revision is
   the same, so only what cleaning made of it can change, and marks saved
   against the old copy's structure are then set aside as stale. */
async function recleaned(lang, kept, about) {
  if (!kept || kept.clean === CLEAN_VERSION) return kept;
  try {
    const got = await fetchRevision(lang, kept.rev, about);
    /* What `about` would have said, from the old copy when it is not here. */
    const article = { ...got, key: about ? got.key : kept.key || got.key, description: got.description || kept.description || "", picture: got.picture || kept.picture || null };
    try { await putCopy(article); } catch { /* kept next time, perhaps */ }
    return article;
  } catch {
    return kept;
  }
}

/* The newer revision, fetched and kept, for "Get the newer version". */
export async function loadRevision(lang, rev, about) {
  const kept = await getCopy(lang, rev);
  if (kept) return recleaned(lang, kept, about);
  const article = await fetchRevision(lang, rev, about);
  try { await putCopy(article); } catch { /* kept next time, perhaps */ }
  return article;
}

/* What each failure says, in the site's words. */
export function failureText(kind, onWikipedia) {
  const link = onWikipedia ? ` You can also <a href="${onWikipedia}" rel="noopener">read it on Wikipedia</a>.` : "";
  if (kind === "offline") return `You are offline. Articles you opened before are under <a href="/wikipedia/">Recent articles</a>.`;
  if (kind === "missing") return `Wikipedia has no article at this address. <a href="/wikipedia/">Search for another</a>.`;
  if (kind === "empty") return `This article has no paragraphs to read here: it may be a list, a table, or a page that points to others.${link || ` <a href="/wikipedia/">Search for another</a>.`}`;
  return `Wikipedia cannot be reached through this site right now. Try again in a few minutes.${link}`;
}

/* Wikipedia's own addresses, for the attribution and "read it on
   Wikipedia". Links the person follows themselves; nothing is fetched. */
export const HOSTS = { en: "en.wikipedia.org" };
export const articleUrl = (lang, key) => `https://${HOSTS[lang] || HOSTS.en}/wiki/${encodeURIComponent(String(key || "")).replace(/%2F/g, "/")}`;
export const revisionUrl = (lang, key, rev) => `https://${HOSTS[lang] || HOSTS.en}/w/index.php?title=${encodeURIComponent(String(key || ""))}&oldid=${encodeURIComponent(rev)}`;
export const historyUrl = (lang, key) => `https://${HOSTS[lang] || HOSTS.en}/w/index.php?title=${encodeURIComponent(String(key || ""))}&action=history`;
export const LICENSE_URL = "https://creativecommons.org/licenses/by-sa/4.0/";
