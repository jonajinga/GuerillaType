/* The share sheet — one dialog, every destination.

   Contract (the whole site depends on exactly this):

     <button type="button" data-share
             data-share-title="…"
             data-share-text="…"
             data-share-url="<absolute canonical url>"
             data-share-image="<absolute png url>"
             data-share-kind="quote|idiom|parable|poem|book|result">

   Any such button, anywhere, on any page, opens the sheet. main.js
   calls wireShareButtons() once on load and the listener is delegated
   from the root, so buttons rendered later (the results card is built
   after a run finishes) need no wiring of their own.

   Two URLs travel with every share, and which one goes where is not
   cosmetic:
     - shortUrl  query only, no fragment. Social intents get this one.
       Bluesky caps a post at 300 graphemes and Threads at 500; a
       result link carrying a keystroke replay in its fragment does not
       fit, and the fragment is not sent to a server anyway, so a
       scraper could never expand it.
     - fullUrl   everything, fragment included. Copy link, the native
       share sheet, email and Telegram carry this, because those go to
       a person, not to a crawler.

   Privacy: analytics see {surface, kind, mode, target, variant} and
   nothing else. Never a title, never the text, never a URL, never a
   custom text's id. Typed content must not reach an intent URL either
   — call sites build `text` from numbers and mode names only.

   A run is shared in one press (plans/app.md, decision 24 of 31
   October). A button whose kind is "result" -- the results card's
   Share, a row on /stats/, Share this on /r/ -- does not open the grid
   of destinations first:

     - on a phone (a coarse pointer and navigator.share), it opens the
       phone's own share menu at once, with the full link and the card
       image as a file where the browser takes files;
     - anywhere else, it copies the full link and says so.

   Either way the sheet opens small, behind the system menu on a phone,
   with one button, "More ways to share", which unfolds everything else:
   the system menu again, the picture, a short video of the run
   (share/run-video.js, made on this device), the ten destinations and
   Copy link. Every other kind of share (a quote, a poem, a book) opens
   the whole sheet as it always has.
*/

import { toast } from "../util/dom.js";
import { Analytics } from "../analytics.js";

const MASTODON_KEY = "tt:mastodon-instance";
const enc = encodeURIComponent;

/* ── accuracy bands ────────────────────────────────────────────────
   Mirror of bandFor() in lib/og/labels.js. That file is Node-side
   (satori runs there); this one ships to the browser. They must agree
   or a result links to a card that was never rendered — the file name
   is the contract between them. */
export function bandFor(acc) {
  const a = Number(acc);
  if (!Number.isFinite(a)) return "u80";
  if (a >= 100) return "100";
  if (a >= 98) return "98";
  if (a >= 95) return "95";
  if (a >= 90) return "90";
  if (a >= 80) return "80";
  return "u80";
}

/* wpm + accuracy -> the pre-rendered Free-plan result card that
   scripts/gen-og-images.mjs wrote into _site/og/result/. Anything
   over 200 wpm shares the "200p" (200+) card. */
export function resultImagePath(wpm, acc) {
  const w = Math.max(0, Math.round(Number(wpm) || 0));
  const seg = w > 200 ? "200p" : String(w);
  return `/og/result/${seg}-${bandFor(acc)}.png`;
}

/* ── icons ─────────────────────────────────────────────────────────
   Stroke-based, 20px, currentColor — the same vocabulary as the rest
   of the site's icons. Brand marks are approximations on purpose: a
   pixel-accurate logo is a trademark question and these read fine at
   20px next to their label. */
const S = (inner) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

const ICONS = {
  native: S(`<path d="M12 16V4"/><path d="m8 8 4-4 4 4"/><path d="M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"/>`),
  x: S(`<path d="M4 4 20 20"/><path d="M20 4 4 20"/>`),
  facebook: S(`<path d="M15 4h-2a3 3 0 0 0-3 3v3H8v3h2v7h3v-7h2.5l.5-3h-3V7.6c0-.4.3-.6.7-.6H15z"/>`),
  linkedin: S(`<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="8" y1="11" x2="8" y2="17"/><circle cx="8" cy="7.5" r="1" fill="currentColor" stroke="none"/><path d="M12 17v-4a2 2 0 0 1 4 0v4"/><line x1="12" y1="11" x2="12" y2="17"/>`),
  reddit: S(`<circle cx="12" cy="13.5" r="7.5"/><circle cx="9.3" cy="12.6" r=".9" fill="currentColor" stroke="none"/><circle cx="14.7" cy="12.6" r=".9" fill="currentColor" stroke="none"/><path d="M9.2 16.2c1.7 1.1 3.9 1.1 5.6 0"/><path d="m14.4 6.2-.9 4"/><circle cx="14.8" cy="5" r="1.4"/>`),
  bluesky: S(`<path d="M12 10.6C10.4 7.2 7.6 4.9 5.4 4.9c-1.4 0-2 1-2 2.4 0 2.5 1.6 5.2 3.9 6.2-2.3.3-2.9 1.5-1.6 2.8 1.3 1.3 3.8-.3 6.3-4 2.5 3.7 5 5.3 6.3 4 1.3-1.3.7-2.5-1.6-2.8 2.3-1 3.9-3.7 3.9-6.2 0-1.4-.6-2.4-2-2.4-2.2 0-5 2.3-6.6 5.7z"/>`),
  threads: S(`<path d="M16.3 10.4C15.6 8.3 13.9 7.2 12 7.2c-2.9 0-4.9 2-4.9 4.8s2 4.8 4.9 4.8c2.3 0 3.8-1.2 3.8-2.7 0-1.4-1.1-2.3-2.7-2.3-1.2 0-2 .6-2 1.4 0 .6.5 1 1.1 1"/><circle cx="12" cy="12" r="9.2"/>`),
  mastodon: S(`<path d="M5 9.5C5 6 7.6 4 12 4s7 2 7 5.5V14c0 1.6-1.2 2.6-2.8 2.8l-4.6.5"/><path d="M8.6 12.4V9.9a1.9 1.9 0 0 1 3.4-1.1 1.9 1.9 0 0 1 3.4 1.1v2.5"/><path d="M6.6 15.8c1 2.6 3.2 3.6 6 3.6 1.4 0 2.6-.2 3.6-.6"/>`),
  whatsapp: S(`<path d="M3.8 20.2 5 16.6a7.7 7.7 0 1 1 2.9 2.7z"/><path d="M9 9.4c0 2.6 2.4 5 5 5 .8 0 1.4-.5 1.4-1.2l-1.7-.8-.8.8a5.7 5.7 0 0 1-2.4-2.4l.8-.8-.8-1.7c-.7 0-1.5.5-1.5 1.4z"/>`),
  telegram: S(`<path d="M21 4 2.8 11.2l5.6 1.8L19 6.4l-8.2 8.3.3 5 2.7-3.7 4.4 3.2z"/>`),
  email: S(`<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>`),
  copy: S(`<rect x="2" y="9" width="9" height="6" rx="3"/><rect x="13" y="9" width="9" height="6" rx="3"/><line x1="8" y1="12" x2="16" y2="12"/>`),
  download: S(`<path d="M12 4v11"/><path d="m8 11 4 4 4-4"/><path d="M4 19h16"/>`),
  /* Lucide: chevron-down, image, video. */
  more: S(`<path d="m6 9 6 6 6-6"/>`),
  image: S(`<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>`),
  video: S(`<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>`),
};

/* ── intents ───────────────────────────────────────────────────────
   `variant` records which URL the destination receives, and it is the
   one analytics prop here that is not decorative: it is how we will
   see, later, whether the short-link destinations are the ones people
   actually use. */
const INTENTS = [
  {
    id: "x", label: "X", icon: ICONS.x, variant: "short",
    href: (c) => `https://x.com/intent/post?text=${enc(c.text)}&url=${enc(c.shortUrl)}`,
  },
  {
    id: "facebook", label: "Facebook", icon: ICONS.facebook, variant: "short",
    href: (c) => `https://www.facebook.com/sharer/sharer.php?u=${enc(c.shortUrl)}`,
  },
  {
    id: "linkedin", label: "LinkedIn", icon: ICONS.linkedin, variant: "short",
    href: (c) => `https://www.linkedin.com/sharing/share-offsite/?url=${enc(c.shortUrl)}`,
  },
  {
    id: "reddit", label: "Reddit", icon: ICONS.reddit, variant: "short",
    href: (c) => `https://www.reddit.com/submit?url=${enc(c.shortUrl)}&title=${enc(c.title)}`,
  },
  {
    /* 300 graphemes. The short URL is the only one that fits. */
    id: "bluesky", label: "Bluesky", icon: ICONS.bluesky, variant: "short",
    href: (c) => `https://bsky.app/intent/compose?text=${enc(c.text + " " + c.shortUrl)}`,
  },
  {
    /* 500 characters, same reasoning. */
    id: "threads", label: "Threads", icon: ICONS.threads, variant: "short",
    href: (c) => `https://www.threads.net/intent/post?text=${enc(c.text + " " + c.shortUrl)}`,
  },
  {
    id: "mastodon", label: "Mastodon", icon: ICONS.mastodon, variant: "short",
    /* Every instance is its own host, so there is no single intent URL.
       We ask once and remember the answer. */
    host: () => savedMastodonHost(),
    href: (c, host) => `https://${host}/share?text=${enc(c.text + " " + c.shortUrl)}`,
  },
  {
    id: "whatsapp", label: "WhatsApp", icon: ICONS.whatsapp, variant: "short",
    href: (c) => `https://wa.me/?text=${enc(c.text + " " + c.shortUrl)}`,
  },
  {
    /* Goes to a person in a chat, not to a crawler: full URL. */
    id: "telegram", label: "Telegram", icon: ICONS.telegram, variant: "full",
    href: (c) => `https://t.me/share/url?url=${enc(c.fullUrl)}&text=${enc(c.text)}`,
  },
  {
    id: "email", label: "Email", icon: ICONS.email, variant: "full",
    href: (c) => `mailto:?subject=${enc(c.title)}&body=${enc(c.text + "\n\n" + c.fullUrl)}`,
  },
];

/* ── mastodon instance memory ──────────────────────────────────── */
function savedMastodonHost() {
  try {
    return normalizeHost(localStorage.getItem(MASTODON_KEY) || "");
  } catch { return ""; }
}
/* Accepts "mastodon.social", "https://mastodon.social/", "@me@host".
   Returns "" for anything that is not a plausible host, so a typo
   cannot build a link to nowhere (or anywhere else). */
export function normalizeHost(raw) {
  let h = String(raw || "").trim().toLowerCase();
  h = h.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  if (h.indexOf("@") !== -1) h = h.slice(h.lastIndexOf("@") + 1);
  return /^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/.test(h) ? h : "";
}
async function askMastodonHost() {
  let answer = null;
  try {
    const mod = await import("../util/modal.js");
    answer = await mod.promptModal({
      title: "Your Mastodon server",
      label: "Server address",
      message: "Mastodon has no single address. Enter the server you post from; it is kept in this browser.",
      placeholder: "mastodon.social",
      confirmLabel: "Save",
    });
  } catch {
    try { answer = window.prompt("Your Mastodon instance host", "mastodon.social"); } catch {}
  }
  const host = normalizeHost(answer);
  if (!host) return "";
  try { localStorage.setItem(MASTODON_KEY, host); } catch {}
  return host;
}

/* ── the private-text card ─────────────────────────────────────────
   A result typed from a text of your own cannot be previewed by the
   server: the text is on this device and nowhere else. Download PNG for
   those runs draws the card in the browser instead
   (share/local-card.js), so the picture can include the words.

   The excerpt travels through this module-level slot rather than a
   data-share-* attribute, deliberately. Everything in that dataset is
   one careless template away from an intent url, and
   scripts/check-share-sheet.mjs asserts the whole dataset is free of
   anything typed. A page sets this when it renders a result and the
   sheet reads it; it never reaches a url, an analytics prop, or the
   dialog's own text.

     setLocalCard({ text, stats })   stats is the canonical share query
                                     (v=1&wpm=..&acc=..), the same shape
                                     lib/og/validate.js parses.
     setLocalCard(null)              forget it. */
let localCard = null;

export function setLocalCard(src) {
  localCard = src && src.text && src.stats
    ? { text: String(src.text), stats: String(src.stats) }
    : null;
}

/* ── the dialog ────────────────────────────────────────────────── */
let sheetEl = null;
let ctx = null;        // the share currently on screen
let opener = null;     // element focus returns to

function ensureSheet() {
  if (sheetEl) return sheetEl;
  const el = document.createElement("dialog");
  el.className = "share-sheet";
  el.id = "share-sheet";
  el.setAttribute("aria-label", "Share");
  el.innerHTML = `
    <div class="share-sheet__head">
      <h2 class="share-sheet__title" data-share-heading>Share</h2>
      <button type="button" class="share-sheet__close" aria-label="Close" data-share-close>&times;</button>
    </div>
    <div class="share-sheet__body">
      <p class="share-sheet__status" data-share-status role="status" aria-live="polite"></p>
      <p class="share-sheet__preview" data-share-preview></p>
      <button type="button" class="btn share-sheet__more" data-share-more aria-expanded="false" aria-controls="share-sheet-more" hidden>
        <span>More ways to share</span>${ICONS.more}
      </button>
      <div class="share-sheet__panel" id="share-sheet-more" data-share-more-panel>
        <button type="button" class="btn btn--primary share-sheet__native" data-share-native hidden>
          ${ICONS.native}<span>Share&hellip;</span>
        </button>
        <div class="share-sheet__row">
          <button type="button" class="btn share-sheet__action" data-share-copy>${ICONS.copy}<span>Copy link</span></button>
          <button type="button" class="btn share-sheet__action" data-share-download hidden>${ICONS.image}<span>Save the image</span></button>
        </div>
        <div class="share-sheet__video" data-share-video hidden>
          <button type="button" class="btn share-sheet__action" data-share-video-make>${ICONS.video}<span data-share-video-label>Make a video</span></button>
          <progress class="share-sheet__progress" data-share-video-progress max="1" value="0" hidden aria-label="Making the video"></progress>
          <video class="share-sheet__clip" data-share-video-clip muted playsinline loop controls hidden></video>
          <div class="share-sheet__row" data-share-video-actions hidden>
            <button type="button" class="btn share-sheet__action" data-share-video-save>${ICONS.download}<span>Save the video</span></button>
            <button type="button" class="btn share-sheet__action" data-share-video-share hidden>${ICONS.native}<span>Share the video&hellip;</span></button>
          </div>
          <p class="share-sheet__note" data-share-video-note hidden></p>
        </div>
        <div class="share-sheet__grid" data-share-grid></div>
      </div>
      <p class="share-sheet__note">The numbers travel in the link. What you typed sits after the # and never reaches this site; it travels only where you choose to send the link.</p>
      <p class="share-sheet__note share-sheet__note--local" data-share-local-note hidden>The picture includes your text and is made on your device</p>
    </div>
  `;
  document.body.appendChild(el);
  sheetEl = el;

  el.querySelector("[data-share-close]").addEventListener("click", () => el.close());
  el.addEventListener("click", (e) => { if (e.target === el) el.close(); });
  el.addEventListener("close", () => {
    /* Focus goes back where it came from. Without this the page loses
       the caret entirely and a keyboard user restarts at the top. */
    const back = opener;
    opener = null;
    if (back && document.contains(back)) { try { back.focus(); } catch {} }
  });
  /* <dialog>.showModal() traps Tab on its own in every browser that
     ships the top layer, but the trap is cheap and it is the kind of
     thing that silently regresses, so it is explicit here too. */
  el.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = focusables(el);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  el.querySelector("[data-share-native]").addEventListener("click", onNativeShare);
  /* A toast would sit under the dialog's backdrop, so the sheet says it
     itself, in its status line. */
  el.querySelector("[data-share-copy]").addEventListener("click", () => {
    copyLink(ctx, { quiet: true }).then((ok) => setStatus(ok
      ? "Link copied."
      : "The link could not be copied. Try again, or choose another way to share it."));
  });
  el.querySelector("[data-share-download]").addEventListener("click", onDownload);
  el.querySelector("[data-share-grid]").addEventListener("click", onGridClick);
  el.querySelector("[data-share-more]").addEventListener("click", () => {
    const open = el.querySelector("[data-share-more]").getAttribute("aria-expanded") !== "true";
    setMore(open);
  });
  el.querySelector("[data-share-video-make]").addEventListener("click", onMakeVideo);
  el.querySelector("[data-share-video-save]").addEventListener("click", onSaveVideo);
  el.querySelector("[data-share-video-share]").addEventListener("click", onShareVideo);
  return el;
}

function focusables(root) {
  return Array.from(root.querySelectorAll(
    "a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex='-1'])"
  )).filter((e) => !e.hidden && e.offsetParent !== null);
}

/* Same shape as practice-boot's emit(): call the named helper when the
   loaded analytics.js has it, fall back to Analytics.custom with the
   wire name when it does not. Every import now carries the build's
   ?v=, so a stale analytics.js should be impossible -- but a share
   that throws on the way to a dashboard would be a silly way to break
   the button, and Analytics.custom has always existed. */
const EMIT_NAMES = {
  shareOpened: "share_opened",
  shareTarget: "share_target",
  shareCopied: "share_copied",
  shareImageSaved: "share_image_saved",
  shareVideoSaved: "share_video_saved",
};
function emit(name, p) {
  try {
    const fn = Analytics && Analytics[name];
    if (typeof fn === "function") fn(p);
    else if (Analytics && typeof Analytics.custom === "function") Analytics.custom(EMIT_NAMES[name] || name, p);
  } catch {}
}

/* Analytics props. Everything the sheet knows that is NOT in here —
   title, text, both URLs, the image URL — is either user content or
   points at it. Keep this function the only source of props. */
function props(extra) {
  const c = ctx || {};
  return Object.assign({ kind: c.kind || "page", mode: c.mode || "" }, extra || {});
}

function paintGrid() {
  const grid = sheetEl.querySelector("[data-share-grid]");
  grid.innerHTML = INTENTS.map((it) => {
    const host = it.host ? it.host() : null;
    const needsHost = !!it.host && !host;
    const href = needsHost ? "#" : it.href(ctx, host);
    return `<a class="share-sheet__target" data-share-target="${it.id}"
      href="${escapeAttr(href)}" target="_blank" rel="noopener"${needsHost ? " data-share-needs-host" : ""}>
      <span class="share-sheet__target-icon">${it.icon}</span>
      <span class="share-sheet__target-label">${it.label}</span>
    </a>`;
  }).join("");
}

function escapeAttr(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;")
    .replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function onGridClick(e) {
  const a = e.target.closest && e.target.closest("[data-share-target]");
  if (!a) return;
  const id = a.dataset.shareTarget;
  const intent = INTENTS.find((i) => i.id === id);
  if (!intent) return;
  if (a.hasAttribute("data-share-needs-host")) {
    e.preventDefault();
    const host = await askMastodonHost();
    if (!host) return;
    const href = intent.href(ctx, host);
    a.setAttribute("href", href);
    a.removeAttribute("data-share-needs-host");
    emit("shareTarget", props({ target: id, variant: intent.variant }));
    /* The prompt broke the user-gesture chain, so window.open may be
       refused. If it is, the link is now live — say so rather than
       silently doing nothing. */
    const w = window.open(href, "_blank", "noopener");
    if (!w) toast("Saved your Mastodon server. Tap Mastodon again to post.");
    return;
  }
  emit("shareTarget", props({ target: id, variant: intent.variant }));
}

/* What the user is told when the browser could not draw their words
   into the picture. One string: the system sheet and Download PNG are
   two ways to the same disappointment, and two wordings would be two
   promises. */
const PLAIN_CARD_TOAST = "Saved the plain card. The picture will not include your text.";

/* The picture a share carries, as a File, or null.

   A result typed from a text of your own gets the card THIS BROWSER
   drew, with the words in it -- the same picture Download PNG
   produces, for the same reason: guerillatype.com has never seen the
   words, so the only machine that can draw them is this one. The
   system sheet used to attach the pre-rendered grid card here, a
   number and an accuracy band and nothing else, while the Download
   PNG button two rows below it drew the real thing for the same
   result.

   `ctx.imageUrl` stays the grid card in every case and is what goes
   into og:image: a scraper must never be sent a picture of something
   the server has never seen. This is the other path, the one where a
   person has chosen where the picture is going.

   Everything here is best-effort. A renderer that will not run, a
   blocked wasm, a failed fetch, an opaque response: any of them must
   still leave a working text share behind. */
async function shareFile(c = ctx) {
  if (c.private && c.localCard) {
    try {
      const mod = await import("./local-card.js");
      const blob = await mod.renderCardPng(c.localCard);
      return new File([blob], fileName(c), { type: "image/png" });
    } catch {
      /* Fall through to the grid card, and say so in the same words
         the download path says it in. */
      toast(PLAIN_CARD_TOAST, "bad");
    }
  }
  if (!c.imageUrl) return null;
  const res = await fetch(c.imageUrl);
  if (!res.ok) return null;
  const blob = await res.blob();
  return new File([blob], fileName(c), { type: blob.type || "image/png" });
}

/* The picture, fetched or drawn once per share and kept for the next
   press. A phone's share menu has to open while the press still counts
   as the person's own (browsers refuse a share that comes seconds
   after the tap), so the run's Share button starts this on pointerdown
   and the press waits for it only briefly. Keyed by what the picture
   is made from: the card's address, or the local card's numbers and
   words, which stay in memory and nowhere else. */
const fileCache = new Map();
function fileKey(c) {
  if (c.private && c.localCard) return `local\n${c.localCard.stats}\n${c.localCard.text}`;
  return c.imageUrl ? `url\n${c.imageUrl}` : "";
}
function prepareFile(c) {
  const key = fileKey(c);
  if (!key) return Promise.resolve(null);
  if (!fileCache.has(key)) {
    const p = shareFile(c).catch(() => null);
    fileCache.set(key, p);
    /* A failure is not remembered: the next press tries again. */
    p.then((f) => { if (!f) fileCache.delete(key); });
    if (fileCache.size > 8) fileCache.delete(fileCache.keys().next().value);
  }
  return fileCache.get(key);
}

/* How long the first press on a phone waits for the picture before it
   opens the share menu without one. */
const PHONE_FILE_WAIT_MS = 400;
const later = (ms) => new Promise((res) => setTimeout(() => res(null), ms));

async function onNativeShare() {
  if (!navigator.share || !ctx) return;
  const payload = { title: ctx.title, text: ctx.text, url: ctx.fullUrl };
  /* A preview card that travels with the post is the whole point of
     the native sheet on a phone; it is also the only path that can
     attach a file at all. */
  try {
    if (typeof navigator.canShare === "function") {
      const file = await prepareFile(ctx);
      if (file && navigator.canShare({ files: [file] })) payload.files = [file];
    }
  } catch {}
  try {
    await navigator.share(payload);
    emit("shareTarget", props({ target: "native", variant: "full" }));
  } catch (err) {
    /* AbortError is the user closing the OS sheet — not a failure. */
    if (err && err.name === "AbortError") return;
    toast("Your browser would not open its share menu. Copy the link instead.", "bad");
  }
}

/* The one press on a phone: the system menu, at once, with the full
   link and the picture if it is ready. The sheet is already open
   behind it, so whatever the person does there, they come back to
   "More ways to share". */
async function shareRunNatively() {
  const c = ctx;
  const payload = { title: ctx.title, text: ctx.text, url: ctx.fullUrl };
  try {
    if (typeof navigator.canShare === "function") {
      const file = await Promise.race([prepareFile(c), later(PHONE_FILE_WAIT_MS)]);
      if (file && navigator.canShare({ files: [file] })) payload.files = [file];
    }
  } catch {}
  try {
    await navigator.share(payload);
    if (ctx === c) setStatus("Shared.");
    emit("shareTarget", props({ target: "native", variant: "full" }));
  } catch (err) {
    if (err && err.name === "AbortError") return;
    if (ctx !== c) return;
    setStatus("Your phone would not open its share menu. Choose another way below.");
    setMore(true);
  }
}

function fileName(c) {
  return `guerillatype-${(c && c.kind) || "share"}.png`;
}

/* opts.quiet: say nothing in a toast. The run's one-press share says
   it in the sheet instead, where the person is looking. */
export async function copyLink(c, opts = {}) {
  const url = (c && c.fullUrl) || location.href;
  let ok = false;
  try {
    await navigator.clipboard.writeText(url);
    ok = true;
  } catch {
    /* Safari without permission, and any non-secure context. A
       textarea + execCommand still works in both. */
    try {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:-9999px";
      /* Inside the open dialog when there is one: a modal dialog makes
         everything outside it inert, and an inert textarea cannot be
         selected, so the copy would fail. */
      (document.querySelector("dialog[open]") || document.body).appendChild(ta);
      ta.select();
      ok = document.execCommand("copy");
      ta.remove();
    } catch { ok = false; }
  }
  if (ok) {
    if (!opts.quiet) toast("Link copied.");
    emit("shareCopied", { kind: (c && c.kind) || "page", mode: (c && c.mode) || "" });
  } else if (!opts.quiet) {
    toast("The link could not be copied. Try again, or choose another way to share it.", "bad");
  }
  return ok;
}

function saveBlob(blob) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = fileName(ctx);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 10000);
}

async function onDownload() {
  if (!ctx || !ctx.imageUrl) return;
  /* A result typed from your own text: draw the real card here, with
     the words in it. The module (and the 915 KB behind it) is imported
     on this click and never before. If any of it fails -- wasm blocked,
     a browser too old for the SVG path, numbers that do not validate --
     say what the user is about to get and fall through to the
     pre-rendered grid card, which is always a correct picture of the
     run; it just cannot show the text. */
  if (ctx.private && ctx.localCard) {
    try {
      const mod = await import("./local-card.js");
      saveBlob(await mod.renderCardPng(ctx.localCard));
      emit("shareImageSaved", { kind: ctx.kind || "page", mode: ctx.mode || "", method: "local" });
      return;
    } catch {
      toast(PLAIN_CARD_TOAST, "bad");
    }
  }
  try {
    const res = await fetch(ctx.imageUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    saveBlob(await res.blob());
    /* "server" = the card the build pre-rendered; "local" = drawn in
       this browser by share/local-card.js. */
    emit("shareImageSaved", { kind: ctx.kind || "page", mode: ctx.mode || "", method: "server" });
  } catch {
    toast("The image could not be downloaded. Try again, or share the link instead.", "bad");
  }
}

/* ── public API ────────────────────────────────────────────────── */

/* ── the run's one press, and what unfolds after it ───────────────── */

/* A phone, for the purpose of sharing: its own share menu exists and
   the main pointer is a finger. A laptop with a touch screen has a fine
   main pointer and copies the link, as decision 24 asks of a desktop. */
export function isPhoneShare() {
  try {
    if (typeof navigator.share !== "function") return false;
    return !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  } catch { return false; }
}

function setStatus(msg) {
  if (!sheetEl) return;
  const s = sheetEl.querySelector("[data-share-status]");
  s.textContent = msg || "";
}

function setMore(open) {
  if (!sheetEl) return;
  const btn = sheetEl.querySelector("[data-share-more]");
  const panel = sheetEl.querySelector("[data-share-more-panel]");
  btn.setAttribute("aria-expanded", open ? "true" : "false");
  panel.hidden = !open;
  sheetEl.dataset.more = open ? "open" : "closed";
  if (open) paintVideo();
}

function makeCtx(o) {
  const full = o.fullUrl || o.shortUrl || location.href;
  return {
    title: o.title || document.title,
    text: o.text || o.title || document.title,
    shortUrl: o.shortUrl || full,
    fullUrl: full,
    imageUrl: o.imageUrl || "",
    kind: o.kind || "page",
    mode: o.mode || "",
    surface: o.surface || (document.body && document.body.dataset.page) || "page",
    /* Private only when the caller says so AND a page actually left a
       text here. `imageUrl` stays the grid card either way: it is what
       goes into og:image, and a scraper must never be sent a picture of
       something the server has never seen. */
    private: !!o.private && !!localCard,
    localCard: o.private ? localCard : null,
  };
}

/* ── the video of the run ──────────────────────────────────────────
   Offered for a run whose link carries its replay. The support test is
   here, small and synchronous, so the panel can say at once why there
   is no video; the recorder itself (share/run-video.js) is imported on
   the press and never before. */
export function videoSupport() {
  try {
    if (typeof MediaRecorder !== "function") return { ok: false, reason: "recorder" };
    const c = document.createElement("canvas");
    if (typeof c.captureStream !== "function") return { ok: false, reason: "recorder" };
    const types = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
    const type = types.find((t) => { try { return MediaRecorder.isTypeSupported(t); } catch { return false; } });
    return type ? { ok: true, type } : { ok: false, reason: "codec" };
  } catch { return { ok: false, reason: "recorder" }; }
}

const VIDEO_WHY = {
  recorder: "This browser cannot record video, so it cannot make one of this run. The link and the image still work.",
  codec: "This browser has no video format it can record in, so it cannot make one of this run. The link and the image still work.",
  noreplay: "There is no video of this run: its link carries no replay to make one from.",
  failed: "The video could not be made. Try again, or share the link instead.",
};

/* What the panel knows about the video for the link on screen. */
const videoCache = new Map();   // fullUrl -> { blob, type, ext, url }
let videoBusy = null;           // the fullUrl being recorded, if any

function linkHasReplay(full) {
  const i = String(full || "").indexOf("#");
  if (i < 0) return false;
  try {
    const f = new URLSearchParams(full.slice(i + 1));
    return !!(f.get("r") || f.get("ru"));
  } catch { return false; }
}

function paintVideo() {
  if (!sheetEl || !ctx) return;
  const box = sheetEl.querySelector("[data-share-video]");
  const make = sheetEl.querySelector("[data-share-video-make]");
  const label = sheetEl.querySelector("[data-share-video-label]");
  const note = sheetEl.querySelector("[data-share-video-note]");
  const prog = sheetEl.querySelector("[data-share-video-progress]");
  const clip = sheetEl.querySelector("[data-share-video-clip]");
  const actions = sheetEl.querySelector("[data-share-video-actions]");
  const shareBtn = sheetEl.querySelector("[data-share-video-share]");
  box.hidden = ctx.kind !== "result";
  if (box.hidden) return;
  const why = (msg) => { note.textContent = msg; note.hidden = !msg; };
  const support = videoSupport();
  const made = videoCache.get(ctx.fullUrl);
  prog.hidden = videoBusy !== ctx.fullUrl;
  if (!support.ok || !linkHasReplay(ctx.fullUrl)) {
    make.hidden = true; clip.hidden = true; actions.hidden = true;
    why(!support.ok ? VIDEO_WHY[support.reason] : VIDEO_WHY.noreplay);
    box.dataset.video = "unavailable";
    return;
  }
  why("");
  if (made) {
    make.hidden = true;
    if (clip.dataset.src !== made.url) { clip.src = made.url; clip.dataset.src = made.url; }
    clip.hidden = false;
    actions.hidden = false;
    let canFile = false;
    try {
      canFile = typeof navigator.share === "function" && typeof navigator.canShare === "function"
        && navigator.canShare({ files: [new File([made.blob], videoName(made), { type: made.type })] });
    } catch { canFile = false; }
    shareBtn.hidden = !canFile;
    box.dataset.video = "made";
    return;
  }
  clip.hidden = true; actions.hidden = true;
  if (clip.dataset.src) { clip.removeAttribute("src"); delete clip.dataset.src; }
  make.hidden = false;
  make.disabled = videoBusy === ctx.fullUrl;
  label.textContent = videoBusy === ctx.fullUrl ? "Making the video…" : "Make a video";
  box.dataset.video = videoBusy === ctx.fullUrl ? "making" : "ready";
}

function videoName(v) {
  return `guerillatype-run.${(v && v.ext) || "webm"}`;
}

async function onMakeVideo() {
  if (!ctx || videoBusy) return;
  const c = ctx;
  const key = c.fullUrl;
  videoBusy = key;
  paintVideo();
  const prog = sheetEl.querySelector("[data-share-video-progress]");
  prog.value = 0;
  try {
    const mod = await import("./run-video.js");
    const v = await mod.makeRunVideo({
      url: key,
      onProgress: (f) => { if (ctx === c) prog.value = Math.max(0, Math.min(1, f)); },
    });
    v.url = URL.createObjectURL(v.blob);
    videoCache.set(key, v);
    if (videoCache.size > 4) {
      const [oldKey, old] = videoCache.entries().next().value;
      try { URL.revokeObjectURL(old.url); } catch {}
      videoCache.delete(oldKey);
    }
    videoBusy = null;
    if (ctx === c) { paintVideo(); setStatus("The video is ready."); }
  } catch (err) {
    console.warn("[share] video", err);
    videoBusy = null;
    if (ctx === c) {
      paintVideo();
      const note = sheetEl.querySelector("[data-share-video-note]");
      note.textContent = VIDEO_WHY.failed;
      note.hidden = false;
    }
  }
}

function onSaveVideo() {
  const v = ctx && videoCache.get(ctx.fullUrl);
  if (!v) return;
  const a = document.createElement("a");
  a.href = v.url;
  a.download = videoName(v);
  document.body.appendChild(a);
  a.click();
  a.remove();
  emit("shareVideoSaved", { kind: ctx.kind || "page", mode: ctx.mode || "", how: "download" });
}

async function onShareVideo() {
  const v = ctx && videoCache.get(ctx.fullUrl);
  if (!v || typeof navigator.share !== "function") return;
  const file = new File([v.blob], videoName(v), { type: v.type });
  try {
    await navigator.share({ files: [file], title: ctx.title, text: ctx.text, url: ctx.fullUrl });
    emit("shareVideoSaved", { kind: ctx.kind || "page", mode: ctx.mode || "", how: "native" });
  } catch (err) {
    if (err && err.name === "AbortError") return;
    setStatus("Your browser would not share the video. Save it instead, then send the file.");
  }
}

/* ── public API ────────────────────────────────────────────────── */

export function openShareSheet(opts) {
  const o = opts || {};
  ctx = makeCtx(o);
  /* A run is shared in one press; everything else opens the whole
     sheet. o.flow lets a caller ask for either. */
  const runFlow = (o.flow || (ctx.kind === "result" ? "run" : "page")) === "run";
  const el = ensureSheet();
  el.dataset.flow = runFlow ? "run" : "page";
  el.querySelector("[data-share-heading]").textContent = o.heading || "Share";
  el.querySelector("[data-share-preview]").textContent = ctx.text;
  const native = el.querySelector("[data-share-native]");
  native.hidden = typeof navigator.share !== "function";
  const dl = el.querySelector("[data-share-download]");
  dl.hidden = !ctx.imageUrl;
  el.querySelector("[data-share-local-note]").hidden = !ctx.private;
  const more = el.querySelector("[data-share-more]");
  more.hidden = !runFlow;
  setStatus("");
  paintGrid();
  opener = o.opener || (document.activeElement instanceof HTMLElement ? document.activeElement : null);

  if (runFlow) {
    setMore(false);
    const phone = isPhoneShare();
    el.dataset.device = phone ? "phone" : "desktop";
    if (!el.open) el.showModal();
    /* Both calls start inside the press, before anything is awaited:
       the clipboard and the share menu each refuse a request that
       arrives after the press has stopped counting. */
    if (phone) {
      shareRunNatively();
    } else {
      const c = ctx;
      copyLink(c, { quiet: true }).then((ok) => {
        if (ctx !== c) return;
        if (ok) setStatus("Link copied. Paste it anywhere to share this run.");
        else {
          setStatus("The link could not be copied. Choose another way below.");
          setMore(true);
        }
      });
    }
    setTimeout(() => { try { more.focus(); } catch {} }, 20);
  } else {
    setMore(true);
    delete el.dataset.device;
    if (!el.open) el.showModal();
    const firstBtn = native.hidden ? el.querySelector("[data-share-target]") : native;
    if (firstBtn) setTimeout(() => { try { firstBtn.focus(); } catch {} }, 20);
  }
  emit("shareOpened", { surface: ctx.surface, kind: ctx.kind, mode: ctx.mode });
  return el;
}

/* Warm the picture before the press lands, on a phone only: that is
   the one place the first press has to carry the file. */
export function prepareShare(opts) {
  try {
    if (!isPhoneShare()) return;
    const o = opts || {};
    if ((o.kind || "page") !== "result") return;
    prepareFile(makeCtx(o));
  } catch {}
}

/* Read the share payload off a button, or off the nearest ancestor
   carrying one — a row of icons shares a single payload rather than
   repeating ten attributes per icon. */
export function shareOptsFrom(el) {
  const src = el.hasAttribute("data-share-url") || el.hasAttribute("data-share-title")
    ? el
    : (el.closest("[data-share-url], [data-share-title]") || el);
  const d = src.dataset;
  const full = d.shareUrl || location.href;
  return {
    title: d.shareTitle || document.title,
    text: d.shareText || d.shareTitle || document.title,
    shortUrl: d.shareShortUrl || full,
    fullUrl: full,
    imageUrl: d.shareImage || "",
    kind: d.shareKind || "page",
    mode: d.shareMode || "",
    surface: d.shareSurface || (document.body && document.body.dataset.page) || "page",
    /* A flag, not the text. The text is in setLocalCard(). */
    private: d.sharePrivate === "1",
    opener: el,
  };
}

const wiredRoots = new WeakSet();

/* Called from main.js on every page. Delegated from the root so a
   button that does not exist yet — the results card is rendered when
   a run ends — still works without anyone remembering to re-wire. */
export function wireShareButtons(root = document) {
  const target = root || document;
  if (!wiredRoots.has(target)) {
    wiredRoots.add(target);
    target.addEventListener("click", (e) => {
      const btn = e.target.closest && e.target.closest("button[data-share]");
      if (!btn || !target.contains(btn)) return;
      e.preventDefault();
      openShareSheet(shareOptsFrom(btn));
    });
    /* The finger lands a beat before the click does; that beat is
       enough to fetch a picture that is almost always cached. */
    target.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest && e.target.closest("button[data-share]");
      if (!btn || !target.contains(btn)) return;
      prepareShare(shareOptsFrom(btn));
    }, { passive: true });
  }
  return target;
}

/* Deliberately global: the results card is built as an HTML string and
   inline handlers are how every other button there is wired. */
try { window.ttOpenShareSheet = (opts) => openShareSheet(opts); } catch {}
