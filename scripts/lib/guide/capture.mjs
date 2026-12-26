/* Opening a picture's state, for the maker and the gate alike, so they
   cannot drift: a new context for each picture, at its size and theme,
   with the motion reduced and the help button off; the page opened to
   network idle; the random numbers seeded and the day fixed; the steps; a pause; the site's header, tab bar and help button taken
   out of the picture; then the fingerprint of what the picture shows. */
import { fingerprint } from "./fingerprint.mjs";
import { heavySeedSource } from "../heavy-profile.mjs";

export const SIZES = {
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  computer: { viewport: { width: 1024, height: 640 }, isMobile: false, hasTouch: false },
};

/* A frame with a margin of the page around it: an icon at the frame's edge
   may be drawn a hair outside its box, and a picture cut at the box would
   lose the tip. */
async function padded(page, frame, pad) {
  const b = await page.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height }; }, frame);
  const x = Math.max(0, Math.floor(b.x - pad)), y = Math.max(0, Math.floor(b.y - pad));
  return page.screenshot({ type: "png", fullPage: true, clip: { x, y, width: Math.ceil(b.x + b.width + pad) - x, height: Math.ceil(b.y + b.height + pad) - y } });
}

export async function openShot(browser, base, shot, size, theme) {
  const s = SIZES[size];
  const ctx = await browser.newContext({ viewport: s.viewport, deviceScaleFactor: (shot.scale && shot.scale[size]) || 2, isMobile: s.isMobile, hasTouch: s.hasTouch, colorScheme: theme, reducedMotion: "reduce", serviceWorkers: "block" });
  await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); localStorage.setItem("gt:help", "off"); } catch (e) {} }, theme);
  /* A page that draws words or tips at random draws the same ones every
     time, so the picture and the gate see one state. */
  await ctx.addInitScript(() => { let a = 0x9e3779b9; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
  /* A new person's face is drawn from the profile's id, so ids are the same ones
     every time too. */
  await ctx.addInitScript(() => { let n = 0; crypto.randomUUID = () => `b5d5a91c-aa37-4ac5-8db2-${(0x00abdd170c58 + n++).toString(16).padStart(12, "0")}`; });
  /* So does a new profile's name for itself: a person who has not chosen a
     picture is given one by it, and a taller head reached below the header. */
  await ctx.addInitScript(() => {
    crypto.getRandomValues = (into) => { const bytes = new Uint8Array(into.buffer, into.byteOffset, into.byteLength); for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256); return into; };
    crypto.randomUUID = () => { const h = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, "0")).join(""); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20)}`; };
  });
  /* A page that follows the calendar (today's mission, today's picks, a
     streak) is photographed on one fixed day, noon on December 11, 2026,
     so its picture does not go stale at midnight. Only the date read
     with no argument is fixed; timers run as ever. */
  await ctx.addInitScript(() => {
    const T = Date.UTC(2026, 11, 11, 12, 0, 0), Real = Date;
    class Fixed extends Real { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } }
    window.Date = Fixed;
  });
  /* The picture of the day stays out: a guide's picture shows the page, and
     would go stale each time the library grew. A background a person has
     chosen is drawn as ever. */
  await ctx.route("**/data/picture-days.json*", (r) => r.abort());
  const page = await ctx.newPage();
  await page.goto(base.replace(/\/$/, "") + shot.url, { waitUntil: "networkidle" });
  /* A page that is empty until there are runs is pictured with a year
     of them: the same made-up profile every time, as of the fixed day. */
  if (shot.seed) {
    /* A learner's numbers, not a fast typist's: the About page is read
       by someone starting out (the owner's answer of December 13, 2026). */
    await page.evaluate(async (src) => (new Function(`return (${src})`)())({ speed: 0.5 }), heavySeedSource);
    await page.reload({ waitUntil: "networkidle" });
  }
  for (const [kind, a, b] of shot.steps || []) {
    if (kind === "click") await page.click(a);
    else if (kind === "select") await page.selectOption(a, b);
    else if (kind === "type") {
      /* With the site's keyboard up the box is read only, and only keys type. */
      if (await page.locator(a).evaluate((e) => e.readOnly)) { await page.focus(a); await page.keyboard.type(b, { delay: 8 }); } else await page.fill(a, b);
    }
    else if (kind === "wait") await page.waitForTimeout(a);
    else if (kind === "waitFor") await page.waitForSelector(a);
    /* "settle": the pointer leaves the page and no tooltip stays up, so a
       picture shows the page and not what the last click left hovering. */
    else if (kind === "settle") {
      await page.mouse.move(0, 0);
      await page.evaluate(() => document.querySelectorAll("[data-tippy-root]").forEach((e) => e.remove()));
    }
    else throw new Error(`${shot.name}: no step "${kind}"`);
  }
  /* out: parts of the page a picture leaves out, because they differ from
     one device to the next (a line about the voices this device has). */
  if (shot.out) await page.addStyleTag({ content: `${shot.out}{display:none!important}` });
  await page.waitForTimeout(400);
  /* A picture shows the page's content, not the site's frame: from the
     header's bottom edge down, with the phone's tab bar and the help
     button out of sight. chrome: true keeps the whole viewport. */
  let top = 0;
  if (!shot.frame && !shot.chrome) {
    await page.addStyleTag({ content: "#tab-bar,.help-fab{display:none!important}" });
    top = Math.ceil(await page.evaluate(() => { const h = document.getElementById("site-header"); return h ? h.getBoundingClientRect().bottom : 0; }));
  }
  /* A frame taller than the window is scrolled to be taken, and would pass
     under the header, which then lay across the picture of Stats. */
  const png = async () => {
    if (!shot.frame) return page.screenshot({ type: "png", clip: { x: 0, y: top, width: vp.width, height: vp.height - top } });
    await page.evaluate((sel) => { const f = document.querySelector(sel); for (const e of document.querySelectorAll("#site-header,#tab-bar,.help-fab")) if (!e.contains(f)) e.style.setProperty("visibility", "hidden", "important"); }, shot.frame);
    return shot.pad ? padded(page, shot.frame, shot.pad) : page.locator(shot.frame).screenshot({ type: "png" });
  };
  const vp = s.viewport;
  return {
    ctx, page, top,
    fp: () => fingerprint(page, shot.frame, top, !!shot.long),
    png,
  };
}
