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

/* A text's id from the address of its Type link on the done panel. */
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
  return idOfHref(await page.getAttribute("#import-done-segment", "href"));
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
    await new Promise((r) => {
      const q = indexedDB.deleteDatabase("tt-custom");
      q.onsuccess = q.onerror = q.onblocked = () => r();
    });
  });
}
