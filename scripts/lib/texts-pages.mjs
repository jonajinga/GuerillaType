/* Your texts is two pages (release 482): /texts/ holds the list, and
   /texts/add/ holds the box that takes a text. The gates that add a
   text or read the list go through these, so a wait is written once.

   The local test server does not read src/_redirects, so a gate never
   opens /custom/. */

/* The list: open /texts/ and wait until it is drawn (a row, or the line
   that says there are none). `hash` is "#word-lists", "#pick-<id>" and
   so on. */
export async function openTexts(page, base, { hash = "", waitUntil = "domcontentloaded", timeout = 30000 } = {}) {
  await page.goto(`${base}/texts/${hash}`, { waitUntil });
  if (/^#(word-lists|wl-)/.test(hash)) {
    await page.waitForSelector("#word-lists:not([hidden])", { timeout });
  } else {
    await page.waitForSelector(".saved-item, .stats-empty", { timeout });
  }
}

/* The box: open /texts/add/ and wait until its script has taken hold. */
export async function openAdd(page, base, { waitUntil = "domcontentloaded", timeout = 30000 } = {}) {
  await page.goto(`${base}/texts/add/`, { waitUntil });
  await page.waitForSelector('#uploader[data-ready="true"]', { state: "attached", timeout });
}

/* A text's id from the address of its Type it link on the done panel
   (the reader's address, ?book=custom:<id>) or of an old one (?custom=<id>). */
export const idOfHref = (href) => {
  const m = /[?&]custom=([^&]+)/.exec(href || "") || /[?&]book=custom%3A([^&]+)/.exec(href || "") || /[?&]book=custom:([^&]+)/.exec(href || "");
  return m ? decodeURIComponent(m[1]) : null;
};

/* Add a text through the real box and the real Save button, on
   /texts/add/ (opened here unless the page is already there). Resolves
   to the new text's id. */
export async function addText(page, base, { title = "", text, file = null, timeout = 60000 } = {}) {
  if (!/\/texts\/add\/?$/.test(new URL(page.url(), "http://x").pathname) || !(await page.$('#uploader[data-ready="true"]'))) await openAdd(page, base);
  if (file) {
    await page.setInputFiles("#uploader-file", file);
    await page.waitForFunction(() => document.querySelector("#paste-text").value.length > 20, { timeout });
  } else {
    await page.fill("#paste-text", text);
    await page.waitForSelector("#import-preview:not([hidden])", { timeout });
  }
  if (title) await page.fill("#paste-title", title);
  await page.click("#paste-save");
  await page.waitForSelector("#import-done:not([hidden])", { timeout });
  return idOfHref(await page.getAttribute("#import-done-chapter", "href"));
}

/* A row's More menu: open it by its button, and press one of its rows
   by its data-action. */
export async function openMore(page, id) {
  const menu = `#menu-${id}`;
  if (await page.$(`${menu}:not([hidden])`)) return;
  await page.click(`#more-${id}`);
  await page.waitForSelector(`${menu}:not([hidden])`, { timeout: 5000 });
}
export async function pressItem(page, id, action) {
  await openMore(page, id);
  await page.click(`#menu-${id} [data-action="${action}"]`);
}

/* Put the bundled sample out of the way and empty the stores, so the
   first row is the one a gate put there. */
export async function clearTexts(page) {
  await page.evaluate(async () => {
    localStorage.clear();
    localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
    /* Both places texts are kept: the old database and the one since
       release 483. A database left behind would bring the texts back
       onto the list (engine/texts-move.js, recoverList). */
    for (const name of ["tt-custom", "tt-texts"]) {
      await new Promise((r) => {
        const q = indexedDB.deleteDatabase(name);
        q.onsuccess = q.onerror = q.onblocked = () => r();
      });
    }
  });
}

/* Texts as the site keeps them since release 483 (engine/texts-db.js):
   chapters of paragraphs in the new database, and a small record on the
   list marked v 2. `texts` is [{ id, title, chapters: [{ title,
   paragraphs: ["…"] }], ...fields of the record }]; a record field given
   here (forLesson, typedAt, meta, play) goes onto the record. The page
   must be on the site (any page); the old stores are left alone. Resolves
   to the ids. */
export async function seedTexts(page, texts, { replace = true } = {}) {
  return page.evaluate(async ({ texts, replace }) => {
    const db = await import("/assets/js/engine/texts-db.js");
    const key = "tt:custom-texts";
    const list = replace ? [] : JSON.parse(localStorage.getItem(key) || "[]");
    for (const t of texts) {
      const chapters = t.chapters.map((c) => ({ title: c.title, paragraphs: c.paragraphs.map((text, i) => ({ id: `p${i}`, text })) }));
      const { id, title, chapters: _c, ...extra } = t;
      const parts = chapters.reduce((n, c) => n + c.paragraphs.length, 0);
      const chars = chapters.reduce((n, c) => n + c.paragraphs.reduce((m, p) => m + p.text.length, 0), 0);
      const rec = { id, title, createdAt: new Date().toISOString(), bytes: chars, words: Math.round(chars / 6), segCount: parts, chapCount: chapters.length, meta: null, v: 2, ...extra };
      await db.putText(id, chapters, rec);
      list.unshift(rec);
    }
    localStorage.setItem(key, JSON.stringify(list));
    return texts.map((t) => t.id);
  }, { texts, replace });
}

/* The words still to type on the typing surface (a space for a space).
   What a resumed page shows as already typed (tt-char--before) is not
   part of it. */
export const typingTarget = (page) => page.$$eval(".tt-char:not(.tt-char--before)", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));

/* Type the whole visible target, as a person would. */
export async function typeAll(page, { delay = 3 } = {}) {
  await page.click(".tt-stage").catch(() => {});
  const target = await typingTarget(page);
  for (const ch of target) await page.keyboard.type(ch, { delay });
  return target;
}
