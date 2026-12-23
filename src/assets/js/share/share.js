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

   A run of a public text may get a short link (the owner's decision of
   1 November 2026): when the button carries data-share-shorten="1", the
   press asks this site to keep the run (share/short-link.js) and shares
   guerillatype.com/s/<code> in place of the long link. The press waits
   for the answer only briefly, and any failure (no store bound, a day's
   writes used up, no network) shares the long link with nothing said.
   A run of your own text never carries the flag. The social intents
   keep the query-only link either way, so the keystrokes still reach
   only the people a link is sent to.

   Either way the sheet opens small, behind the system menu on a phone,
   with one button, "More ways to share", which unfolds everything else:
   the system menu again, the picture, a short video of the run
   (share/run-video.js, made on this device), the eleven destinations and
   Copy link. Every other kind of share (a quote, a poem, a book) opens
   the whole sheet as it always has.
*/

import { inChildRoom } from "../room.js";
import { ownWorn, showWornOn } from "../social/worn.js";
import { speedFigure } from "../util/speed-figure.js";
import { toast } from "../util/dom.js";
import { Analytics } from "../analytics.js";
import { signedInShareHandle, shareUnnamed, setShareUnnamed, shareRank, HANDLE_RE } from "./share-handle.js";
import { rankByNo } from "../engine/rank.js";
const rankName = (n) => (rankByNo(Number(n)) || { name: "" }).name;

const MASTODON_KEY = "tt:mastodon-instance";
const enc = encodeURIComponent;

/* A run's mode -> the pre-rendered Free-plan result card that
   scripts/gen-og-images.mjs wrote into _site/og/run/ (release 218): one
   a mode, naming it and no number, and /og/run.png for a run with no
   known mode. The browser's copy of resultCardPath in lib/og/r-meta.js,
   kept here so this file loads no more of lib/og; check-share-sheet
   holds the two to the same answer for every mode. */
const RESULT_MODES = new Set(["time", "words", "quote", "zen", "custom", "adaptive", "letters", "lesson", "drill", "challenge", "book", "poem", "idiom", "parable", "fable", "tape", "game", "wikipedia", "speech", "song", "encyclopedia", "selftalk", "fact", "rhyme", "twister"]);
export function resultImagePath(mode) {
  const m = String(mode || "");
  return RESULT_MODES.has(m) ? `/og/run/${m}.png` : "/og/run.png";
}

/* ── icons ─────────────────────────────────────────────────────────
   Our own, written here by scripts/gen-icons.mjs. The destinations (X,
   Facebook, Email and the rest) are named, not drawn: we do not copy
   other companies' logos. */
const PATHS = {
  /* icons:start native=share copyImage=copy copy=link download more=chevron-down image video trash close */
  "native": "M10 .7 4.8 6.2h4.3v6.3H11V6.2h4.2zM4 9.6h1.8q.9 0 1-1-.1-.7-1-.8H4q-2.7 0-2.7 2.7v5.7q0 2.7 2.7 2.7h12q2.7 0 2.7-2.7v-5.7q0-2.7-2.7-2.7h-1.8q-.9 0-1 .9.1.8 1 .9H16q1 0 1 .9v5.7q0 .9-1 .9H4q-1 0-1-1v-5.6q0-1 1-1",
  "copyImage": "M4.5 14.4h-.8q-1.4 0-2.2-.8-.8-.7-.8-2.1V3.7q0-1.4.8-2.2.9-.8 2.2-.8h7.5q3 0 2.9 3v.5h-1.5v-.5q0-1.4-1.4-1.4H3.7q-.7 0-1 .3-.4.4-.4 1v7.9q0 .7.3 1 .4.4 1 .4h.9zM17 6H8.3q-.7 0-1.5.6-.6.7-.6 1.6v8.6A2 2 0 0 0 8.3 19H17a2 2 0 0 0 2.2-2.2V8.2Q19 6.2 17 6m0 10.5.7-.1V8.2q0-.7-.7-.7H8.3q-.3 0-.4.2-.2.2-.2.5v8.2l.6.1z",
  "copy": "M10.11 9.02q-.45-.45-.88-.74-.03-1.09 1.06-2.18l3.06-3.06q2.12-2.11 4.24 0l.12.12q2.11 2.12 0 4.24l-3.06 3.06q-1.58 1.57-3.14.82a4.3 4.3 0 0 0-1.28-2.14zm1.58-1.52q-.72.72 0 1.44l.12.12q.72.72 1.44 0L16.31 6q.72-.72 0-1.44l-.12-.12q-.72-.72-1.44 0zm-9.4 9.34q-2.11-2.12 0-4.24l3.06-3.06q2.12-2.12 4.24 0l.12.12q2.11 2.12 0 4.24l-3.06 3.06q-2.12 2.11-4.24 0zM3.69 14q-.72.72 0 1.44l.12.12q.72.72 1.44 0l3.06-3.06q.72-.72 0-1.44l-.12-.12q-.72-.72-1.44 0z",
  "download": "M11 1.2H9v6H4.7L10 13l5.3-5.8h-4.2zM3 16v-3.2a1 1 0 0 0-2.1 0V16q0 3 2.9 2.9h12.6q3 0 2.9-2.9v-3.2q-.1-.9-1-1a1 1 0 0 0-1 1V16q0 .8-.9.8H3.7q-.9 0-.8-.8",
  "more": "m10.7 14 6.7-6.6q.3-.3.3-.7l-.3-.8a1 1 0 0 0-1.5 0L10 12 4 6l-.7-.3-.7.3a1 1 0 0 0 0 1.5l6.7 6.7q.7.6 1.4 0",
  "image": "M16.67 1.17H3.33a2 2 0 0 0-2 2v13.66a2 2 0 0 0 2 2h13.34a2 2 0 0 0 2-2V3.17a2 2 0 0 0-2-2m0 15.16q.25 0 .5-.06V3.17q0-.5-.5-.5H3.33q-.5 0-.5.5v13.1q.25.06.5.06zM7.08 7.17a2.92 2.92 0 0 1 5.84 0 2.92 2.92 0 0 1-5.84 0m-2.41 8.16c0-3.16 2-4.16 5.33-4.16 3.33 0 5.33 1 5.33 4.16z",
  "video": "M3 3.7h8.2c1.2 0 2.1 1 2.1 2.1v8.4c0 1.2-1 2.1-2.1 2.1H3q-.9 0-1.5-.6-.7-.7-.7-1.5V5.8A2 2 0 0 1 3 3.7m8.8 10-.6.1H2.3v-8l.2-.4.5-.2h8.2q.6 0 .6.6zM15 8q-.5.4-.5 1v2q0 .7.5 1l3.6 2.6q.3.2.4.1.2 0 .2-.4V5.7q0-.4-.2-.4h-.4z",
  "trash": "M12.33.83H7.67a1 1 0 0 0-1 1v1q0 .23.09.43H2.33c-.36 0-.66.3-.66.67v.64c0 .37.3.67.66.67h15.34c.36 0 .66-.3.66-.67v-.64c0-.37-.3-.67-.66-.67h-4.43q.09-.2.09-.43v-1a1 1 0 0 0-1-1m-8.8 5.92q0-.2.08-.31.1-.1.31-.11h12.16q.2 0 .31.11.1.1.08.31l-.84 10.76q-.13 1.66-1.8 1.66H6.17q-1.67 0-1.8-1.66zm2.34 10.64-.75-9.56h9.76l-.75 9.56q-.02.28-.3.28H6.17q-.29 0-.3-.28m2.24-8.22h.2c.36 0 .66.3.66.66v5.34c0 .36-.3.66-.66.66h-.2a.67.67 0 0 1-.67-.66V9.83c0-.36.3-.66.67-.66m3.86 0h-.19c-.37 0-.67.3-.67.66v5.34c0 .36.3.66.67.66h.19c.37 0 .67-.3.67-.66V9.83c0-.36-.3-.66-.67-.66",
  "close": "M10 8.5 4.6 3a1 1 0 0 0-1.5 0 1 1 0 0 0 0 1.5L8.5 10 3 15.4a1 1 0 0 0 0 1.5 1 1 0 0 0 1.5 0l5.4-5.4 5.4 5.4a1 1 0 0 0 1.5 0 1 1 0 0 0 0-1.5L11.5 10 17 4.6a1 1 0 0 0 0-1.5 1 1 0 0 0-1.5 0z",
  /* icons:end */
};
const ICONS = Object.fromEntries(Object.entries(PATHS).map(([k, d]) => [k, `<svg class="icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`]));

/* ── intents ───────────────────────────────────────────────────────
   `variant` records which URL the destination receives, and it is the
   one analytics prop here that is not decorative: it is how we will
   see, later, whether the short-link destinations are the ones people
   actually use. */
const INTENTS = [
  {
    id: "x", label: "X", variant: "short",
    href: (c) => `https://x.com/intent/post?text=${enc(c.text)}&url=${enc(c.shortUrl)}`,
  },
  {
    id: "facebook", label: "Facebook", variant: "short",
    href: (c) => `https://www.facebook.com/sharer/sharer.php?u=${enc(c.shortUrl)}`,
  },
  {
    id: "linkedin", label: "LinkedIn", variant: "short",
    href: (c) => `https://www.linkedin.com/sharing/share-offsite/?url=${enc(c.shortUrl)}`,
  },
  {
    id: "reddit", label: "Reddit", variant: "short",
    href: (c) => `https://www.reddit.com/submit?url=${enc(c.shortUrl)}&title=${enc(c.title)}`,
  },
  {
    /* 300 graphemes. The short URL is the only one that fits. */
    id: "bluesky", label: "Bluesky", variant: "short",
    href: (c) => `https://bsky.app/intent/compose?text=${enc(c.text + " " + c.shortUrl)}`,
  },
  {
    /* 500 characters, same reasoning. */
    id: "threads", label: "Threads", variant: "short",
    href: (c) => `https://www.threads.net/intent/post?text=${enc(c.text + " " + c.shortUrl)}`,
  },
  {
    id: "mastodon", label: "Mastodon", variant: "short",
    /* Every instance is its own host, so there is no single intent URL.
       We ask once and remember the answer. */
    host: () => savedMastodonHost(),
    href: (c, host) => `https://${host}/share?text=${enc(c.text + " " + c.shortUrl)}`,
  },
  {
    id: "whatsapp", label: "WhatsApp", variant: "short",
    href: (c) => `https://wa.me/?text=${enc(c.text + " " + c.shortUrl)}`,
  },
  {
    /* A text message goes to a person: full URL. "sms:?&body=" is the
       form both phone systems read; no number is filled in. */
    id: "sms", label: "Text message", variant: "full",
    href: (c) => `sms:?&body=${enc(c.text + " " + c.fullUrl)}`,
  },
  {
    /* Goes to a person in a chat, not to a crawler: full URL. */
    id: "telegram", label: "Telegram", variant: "full",
    href: (c) => `https://t.me/share/url?url=${enc(c.fullUrl)}&text=${enc(c.text)}`,
  },
  {
    id: "email", label: "Email", variant: "full",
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
      message: "Mastodon has no single address. Enter the server you post from.",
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

/* ── the run card (release 94) ──────────────────────────────────────
   Every run of your own is shared with the card this browser draws
   (lib/og/run-card.js): every number, a line of its speed, the mode,
   your handle and picture unless you share without your name, in the
   size chosen here, in your theme. The numbers and the speed line come
   through this slot, as the local card's words do, never through an
   attribute; the words are passed only for a text of your own or a
   public text, never for a list of random words.

     setRunCard({ stats, series, unit, text })   stats is the canonical
                                                 share query
     setRunCard(null)                            forget it. */
let runCardSrc = null;
/* What else the results card's Share can do (December 22, 2026: the card's
   More menu is gone): share the test and not the run, and suggest it to a
   friend. Buttons at the end of More ways to share, for the run on the
   card alone. Each is { id, icon, label, attrs, closes, pick }: `closes`
   puts the sheet away first, for one that opens a box of its own or
   answers in a toast; the rest draw the sheet again in place, so no sheet
   ever opens over another. setRunAlso([]) forgets them. */
let runAlso = [];
export function setRunAlso(list) { runAlso = Array.isArray(list) ? list : []; }
function paintAlso(on) {
  const row = sheetEl.querySelector("[data-share-also]");
  row.replaceChildren(...(on ? runAlso : []).map((x) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn share-sheet__action";
    b.id = x.id;
    for (const [k, v] of Object.entries(x.attrs || {})) b.setAttribute(k, v);
    b.innerHTML = `${x.icon || ""}<span></span>`;
    b.lastElementChild.textContent = x.label;
    b.addEventListener("click", () => {
      if (x.closes && sheetEl.open) sheetEl.close();
      if (x.pick) x.pick();
    });
    return b;
  }));
  row.hidden = !row.children.length;
}
export function setRunCard(src) {
  runCardSrc = src && src.stats
    ? {
      stats: String(src.stats),
      series: (Array.isArray(src.series) ? src.series : []).slice(0, 1200).map(Number).filter(Number.isFinite),
      /* Raw speed, second by second (release 102): the chart's dashed line. */
      rawSeries: (Array.isArray(src.rawSeries) ? src.rawSeries : []).slice(0, 1200).map(Number).filter(Number.isFinite),
      unit: /^[a-z]{2,6}$/i.test(String(src.unit || "")) ? String(src.unit) : "wpm",
      /* The speed and raw speed in that unit, as the results card shows
         them; the card falls back to the link's wpm without them. */
      speed: src.speed != null ? String(src.speed).slice(0, 12) : "",
      raw: src.raw != null ? String(src.raw).slice(0, 12) : "",
      text: src.text ? String(src.text).slice(0, 600) : "",
    }
    : null;
}
export const CARD_SIZES = Object.freeze([["wide", "Wide"], ["square", "Square"], ["story", "Story"]]);
const SIZE_KEY = "tt:share-size";
export function sizeNow() {
  try { const v = localStorage.getItem(SIZE_KEY); if (CARD_SIZES.some(([id]) => id === v)) return v; } catch {}
  return "wide";
}
/* The size the person last chose, kept for the card and for the video of a
   race (live/race-video.js), which offers the same three. */
export function rememberSize(id) {
  if (!CARD_SIZES.some(([k]) => k === id)) return;
  try { localStorage.setItem(SIZE_KEY, id); } catch {}
}
function themeNow() {
  try { return getComputedStyle(document.documentElement).colorScheme === "dark" ? "dark" : "light"; } catch { return "light"; }
}
/* What the card is drawn from, for this share at this size: the handle
   and picture only when the run names you; the QR code (story only)
   points at the short link when there is one, else the link without its
   "#" part, which a code can hold. */
function runCardFor(c, size) {
  const r = c && c.runCard;
  if (!r) return null;
  return {
    stats: renameQuery(r.stats, c.handle, c.named),
    series: r.series, rawSeries: r.rawSeries, unit: r.unit, text: r.text, speed: r.speed, raw: r.raw,
    handle: c.named ? c.handle : "",
    pic: c.named ? linkPicture(c) : "",
    /* What your picture wears, while Show what I wear is on. A country
       flag is a file of its own, which a picture made here cannot hold. */
    worn: c.named && showWornOn() ? ownWorn().filter((id) => !id.startsWith("flag-cc-")) : [],
    rank: c.named ? shareRank() : null,
    url: (c.short && c.short.url) || c.shortUrl || "",
    size: size || c.size || "wide",
    theme: themeNow(),
  };
}
const runCardKey = (r) => (r ? ["run", r.size, r.theme, r.stats, r.handle, r.pic, r.worn.join(" "), r.rank, r.url, r.text, r.unit, r.speed, r.raw, r.series.join(","), r.rawSeries.join(",")].join("\n") : "");

/* The card's picture in the sheet, at the size chosen, with words for a
   screen reader. Drawn when the sheet opens and again when the size or
   the naming changes. */
let cardUrl = "";
function cardAlt(c) {
  const q = new URLSearchParams(renameQuery(c.runCard.stats, c.handle, c.named));
  const bits = [`${c.runCard.speed || speedFigure(Number(q.get("wpm")) || 0)} ${c.runCard.unit}`];
  if (q.get("acc")) bits.push(`${q.get("acc")}% accuracy`);
  if (c.named && c.handle) {
    const rk = new URLSearchParams(renameQuery(c.runCard.stats, c.handle, c.named)).get("rk");
    bits.push(`typed by ${rk ? `${rankName(rk)} ` : ""}${c.handle}`);
  }
  return `The card: ${bits.join(", ")}.`;
}
function paintCard() {
  if (!sheetEl) return;
  const c = ctx;
  const box = sheetEl.querySelector("[data-share-card]");
  const img = sheetEl.querySelector("[data-share-card-img]");
  box.hidden = !(c && c.runCard);
  sheetEl.querySelector("[data-share-copy-image]").hidden = !(c && c.runCard) || !canCopyImage();
  if (box.hidden) return;
  box.dataset.size = c.size;
  for (const b of sheetEl.querySelectorAll("[data-share-size]")) {
    const on = b.dataset.shareSize === c.size;
    b.setAttribute("aria-checked", String(on));
    b.tabIndex = on ? 0 : -1;
  }
  box.setAttribute("aria-busy", "true");
  prepareFile(c).then((file) => {
    if (ctx !== c || !file) return;
    if (cardUrl) URL.revokeObjectURL(cardUrl);
    cardUrl = URL.createObjectURL(file);
    img.src = cardUrl;
    img.alt = cardAlt(c);
    box.removeAttribute("aria-busy");
  });
}
function onSize(e) {
  const b = e.target.closest && e.target.closest("[data-share-size]");
  if (!b || !ctx) return;
  ctx.size = b.dataset.shareSize;
  try { localStorage.setItem(SIZE_KEY, ctx.size); } catch {}
  paintCard();
}
/* Arrow keys move along the sizes, as in any group of radios. */
function onSizeKey(e) {
  if (!/^Arrow(Left|Right|Up|Down)$/.test(e.key) || !ctx) return;
  e.preventDefault();
  const ids = CARD_SIZES.map(([id]) => id);
  const at = ids.indexOf(ctx.size);
  const next = ids[(at + (/Right|Down/.test(e.key) ? 1 : ids.length - 1)) % ids.length];
  const b = sheetEl.querySelector(`[data-share-size="${next}"]`);
  if (b) { b.click(); b.focus(); }
}
function canCopyImage() {
  return typeof ClipboardItem === "function" && !!(navigator.clipboard && navigator.clipboard.write);
}
/* Copy the image: the card at the size chosen, for pasting into a
   message or a post. The clipboard is handed a promise of the picture
   inside the press, as Safari asks. */
async function onCopyImage() {
  const c = ctx;
  if (!c || !c.runCard) return;
  try {
    const blob = prepareFile(c).then((f) => { if (!f) throw new Error("no card"); return f.slice(0, f.size, "image/png"); });
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    toast("Image copied.");
    emit("shareImageSaved", { kind: c.kind || "page", mode: c.mode || "", method: "copy" });
  } catch {
    toast("The image could not be copied. Save it instead.", "bad");
  }
}

/* ── what the sheet says a run's link holds ────────────────────────
   Three cases, and the sheet says only the one that is true for the
   link on screen:
     plain   a link this site was never sent: a run of your own text,
             a run with nothing after the "#" worth keeping, or a long
             link shared again from /r/;
     public  a run of a public text whose link stayed long, because no
             short link could be made (for any reason) or it was deleted;
     short   a short link: the run is kept on this site.
   Sharing makes the run public, so the sheet says one plain fact, under
   twelve words: who can open it, and for how long (release 41a, part 2;
   plans/boards.md, 41a.4). Where the words travel, and what this site
   keeps, is on the privacy page and in the guide. */
const RUN_NOTE = {
  plain: "Anyone with the link can read what you typed.",
  public: "Anyone with the link can see the whole run.",
  shortMade: (until) => `Anyone with the link can open it ${until ? `until ${until}` : "for a year"}.`,
  shortShared: "Anyone with the link can open it for up to a year.",
};
/* Share this test (release 45; pages/test-link.js): the link is the
   test's address, with nothing of the run or of the person in it. */
export const TEST_NOTE = "The link holds the test's setup and nothing about you or this run.";

/* "November 1, 2027". */
function dayLabel(ms) {
  try {
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
  } catch { return ""; }
}

/* share/short-link.js, imported on the first press that needs it (or a
   moment before, on pointerdown), so a page that never shares a run
   never loads it. */
let shortModP = null;
function loadShort() {
  if (!shortModP) {
    shortModP = import("./short-link.js").catch((err) => { shortModP = null; throw err; });
  }
  return shortModP;
}

/* How long a press waits for a short link before it shares the long
   one. A phone's share menu refuses to open once the press is more
   than a moment old, so it waits less; a computer hands the clipboard
   a promise (see writeClipboard), so it can wait a little longer. */
const DESKTOP_SHORT_WAIT_MS = 1500;
const PHONE_SHORT_WAIT_MS = 900;

/* c -> Promise<the url to share>. Starts making a short link for the
   run on screen and resolves with whatever is ready when the wait is
   up: the short link, or the long one. A short link that lands after
   that is still applied to the sheet, so Copy link and Delete this link
   see it. Never rejects. */
function shareUrlFor(c, waitMs) {
  if (!c || !c.shorten || c.short) return Promise.resolve(c ? c.fullUrl : location.href);
  const made = loadShort()
    .then((m) => m.makeShortLink(c.runUrl, { run: c.run }))
    .then((link) => { if (link) applyShort(c, link); return link; })
    .catch(() => null)
    .then((link) => { c.settled = true; if (!link && ctx === c) paintLinkInfo(); return link; });
  return Promise.race([made, later(waitMs)]).then(() => c.fullUrl);
}

function applyShort(c, link) {
  c.short = { code: link.code, url: link.url, until: dayLabel(link.expires), mine: true, fresh: !link.reused };
  c.fullUrl = link.url;
  if (ctx === c) paintLinkInfo();
}

/* The link line, the note and Delete this link, for the link on screen. */
function paintLinkInfo() {
  if (!sheetEl || !ctx) return;
  const c = ctx;
  const isRun = c.kind === "result";
  const isTest = c.kind === "test";
  const line = sheetEl.querySelector("[data-share-link]");
  const runNote = sheetEl.querySelector("[data-share-run-note]");
  const shortBox = sheetEl.querySelector("[data-share-short]");
  const shortNote = sheetEl.querySelector("[data-share-short-note]");
  const del = sheetEl.querySelector("[data-share-delete]");
  const short = c.short || null;
  line.hidden = !short;
  line.textContent = short ? short.url.replace(/^https?:\/\//, "") : "";
  shortBox.hidden = !(isRun && short);
  del.hidden = !(short && short.mine);
  shortNote.textContent = !short ? "" : (short.mine ? RUN_NOTE.shortMade(short.until) : RUN_NOTE.shortShared);
  /* While a short link is being asked for, neither note: the answer
     decides which one is true. */
  const pending = c.shorten && !short && !c.settled;
  runNote.textContent = isTest ? TEST_NOTE : c.shorten || c.deleted ? RUN_NOTE.public : RUN_NOTE.plain;
  runNote.hidden = isTest ? false : !isRun || !!short || pending;
  sheetEl.dataset.link = short ? "short" : (pending ? "pending" : "long");
  /* While it is being asked for, its lines keep their room, unseen
     (share-sheet.css), so the buttons do not move under a hand when it
     comes (plans/motion-2.md, M3). */
  const held = pending && isRun;
  sheetEl.toggleAttribute("data-held", held);
  if (held) { line.textContent = "\u00a0"; shortNote.textContent = RUN_NOTE.shortMade(dayLabel(Date.now())); }
  paintGrid();
}

async function onDeleteShort() {
  const c = ctx;
  if (!c || !c.short || !c.short.mine) return;
  const code = c.short.code;
  let ok = false;
  try {
    const mod = await import("../util/modal.js");
    ok = await mod.confirmModal({
      title: "Delete this link?",
      message: "The run is deleted from this site and the link stops working, everywhere within a minute. Anyone who opens it after that is told it has expired. This cannot be undone.",
      confirmLabel: "Delete link",
      danger: true,
      typed: "delete",
    });
  } catch {
    /* No plain confirm() in its place: nothing is deleted for good
       without the typed confirmation, so the link stays. */
    ok = false;
  }
  const del = sheetEl.querySelector("[data-share-delete]");
  /* Kept, or the sheet moved on: focus goes back to the button, not to
     the top of the page. */
  if (!ok || ctx !== c || !c.short || c.short.code !== code) {
    if (ctx === c && !del.hidden) { try { del.focus(); } catch {} }
    return;
  }
  del.disabled = true;
  let res = { ok: false };
  try { res = await (await loadShort()).deleteShortLink(code); } catch { res = { ok: false }; }
  del.disabled = false;
  if (ctx !== c) return;
  if (res.ok) {
    c.short = null;
    c.fullUrl = c.runUrl;
    c.shorten = false;
    c.deleted = true;
    paintLinkInfo();
    setStatus("Link deleted. Copy link now copies the long link, with the whole run in it.");
    try { sheetEl.querySelector("[data-share-more]").focus(); } catch {}
  } else {
    setStatus("The link could not be deleted. Check your connection and try again.");
  }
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
      <button type="button" class="share-sheet__close" aria-label="Close" data-share-close>${ICONS.close}</button>
    </div>
    <div class="share-sheet__body">
      <p class="share-sheet__status" data-share-status role="status" aria-live="polite"></p>
      <div class="glist glist--inset share-sheet__who" data-share-who hidden>
        <div class="glist__rows">
          <div class="glist__row person">
            <span class="disc" data-share-who-disc aria-hidden="true"></span>
            <span class="glist__label"><span data-share-who-handle></span><span class="glist__sub" data-share-who-sub></span></span>
          </div>
          <button type="button" class="glist__row" role="switch" aria-checked="false" data-share-unnamed><span class="glist__label">Share without my name</span><span class="switch__track" aria-hidden="true"></span></button>
        </div>
      </div>
      <div class="share-sheet__card" data-share-card hidden>
        <img class="share-sheet__card-img" data-share-card-img alt="" width="1200" height="630">
        <div class="seg seg--full share-sheet__sizes" role="radiogroup" aria-label="Size of the picture" data-share-sizes>
          ${CARD_SIZES.map(([id, name], i) => `<button type="button" role="radio" class="seg__opt" data-share-size="${id}" aria-checked="${i ? "false" : "true"}" tabindex="${i ? "-1" : "0"}">${name}</button>`).join("")}
        </div>
      </div>
      <p class="share-sheet__link" data-share-link hidden></p>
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
          <button type="button" class="btn share-sheet__action" data-share-copy-image hidden>${ICONS.copyImage}<span>Copy the image</span></button>
          <button type="button" class="btn share-sheet__action" data-share-download hidden>${ICONS.image}<span>Save the image</span></button>
        </div>
        <div class="share-sheet__row" data-share-also hidden></div>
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
      <p class="share-sheet__note" data-share-run-note>${RUN_NOTE.plain}</p>
      <div class="share-sheet__short" data-share-short hidden>
        <p class="share-sheet__note" data-share-short-note></p>
        <button type="button" class="btn btn--small share-sheet__delete" data-share-delete hidden>${ICONS.trash}<span>Delete this link</span></button>
      </div>
      <p class="share-sheet__note share-sheet__note--local" data-share-local-note hidden>The picture includes your text.</p>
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
  el.querySelector("[data-share-copy-image]").addEventListener("click", onCopyImage);
  el.querySelector("[data-share-sizes]").addEventListener("click", onSize);
  el.querySelector("[data-share-sizes]").addEventListener("keydown", onSizeKey);
  el.querySelector("[data-share-grid]").addEventListener("click", onGridClick);
  el.querySelector("[data-share-more]").addEventListener("click", () => {
    const open = el.querySelector("[data-share-more]").getAttribute("aria-expanded") !== "true";
    setMore(open);
  });
  el.querySelector("[data-share-video-make]").addEventListener("click", onMakeVideo);
  el.querySelector("[data-share-video-save]").addEventListener("click", onSaveVideo);
  el.querySelector("[data-share-video-share]").addEventListener("click", onShareVideo);
  el.querySelector("[data-share-delete]").addEventListener("click", onDeleteShort);
  el.querySelector("[data-share-unnamed]").addEventListener("click", onUnnamed);
  return el;
}

/* ── your name on a run you share (release 41b) ────────────────────
   Signed in, a run of your own names you by default: its link carries
   your handle as `by`, and your picture as `pic` (share/share-handle.js).
   The sheet says so at the top, with the handle and the picture, and
   offers one switch, Share without my name, off until turned on and
   remembered in this browser. On, the link carries your picture alone,
   as a run shared signed out does.

   Only for a run of your own (data-share-own): Share this on /r/ hands
   on somebody else's run, and their name in it is theirs. The switch
   rewrites the link on screen at once, so the sheet never shares the
   other one: the handle goes or comes back, and nothing else in the link
   changes. A short link already made for the other version by this press
   is deleted, so the site does not keep a copy of the run with a name
   its sharer has just taken out; one made by an earlier press stays,
   since it may already have been sent. */
function renameQuery(qs, handle, named) {
  const q = new URLSearchParams(String(qs || "").replace(/^\?/, ""));
  const pic = q.get("pic");
  q.delete("by");
  q.delete("pic");
  q.delete("rk");
  if (named && handle && HANDLE_RE.test(handle)) q.set("by", handle);
  if (pic) q.set("pic", pic);
  /* Your rank, beside your codename only (lib/og/validate.js, rk). */
  const rk = named && handle && HANDLE_RE.test(handle) ? shareRank() : null;
  if (rk) q.set("rk", String(rk));
  return q.toString();
}
function renameUrl(url, handle, named) {
  const s = String(url || "");
  const h = s.indexOf("#");
  const head = h < 0 ? s : s.slice(0, h), hash = h < 0 ? "" : s.slice(h);
  const qAt = head.indexOf("?");
  if (qAt < 0 || !/\/r\/$/.test(head.slice(0, qAt))) return s;
  return `${head.slice(0, qAt)}?${renameQuery(head.slice(qAt + 1), handle, named)}${hash}`;
}
/* Put the switch's answer into a run's links: named when signed in and
   the switch is off. A run built while signed out gains the handle once
   signed in, and loses it once signed out. */
function applyNaming(c) {
  if (!c || !c.own || c.kind !== "result") return;
  c.handle = signedInShareHandle();
  const named = !!c.handle && !shareUnnamed();
  c.named = named;
  c.shortUrl = renameUrl(c.shortUrl, c.handle, named);
  c.runUrl = renameUrl(c.runUrl, c.handle, named);
  if (!c.short) c.fullUrl = renameUrl(c.fullUrl, c.handle, named);
  if (c.localCard) c.localCard = { ...c.localCard, stats: renameQuery(c.localCard.stats, c.handle, named) };
}
function linkPicture(c) {
  try {
    const u = String((c && c.runUrl) || "");
    const head = u.split("#")[0];
    return new URLSearchParams(head.slice(head.indexOf("?") + 1)).get("pic") || "";
  } catch { return ""; }
}
function paintWho() {
  if (!sheetEl) return;
  const c = ctx;
  const box = sheetEl.querySelector("[data-share-who]");
  const show = !!(c && c.own && c.kind === "result" && c.handle);
  box.hidden = !show;
  if (!show) return;
  const pic = linkPicture(c);
  const whoName = sheetEl.querySelector("[data-share-who-handle]");
  whoName.textContent = c.handle;
  const rk = shareRank();
  import("../social/rank-tag.js").then((m) => { if (ctx === c) m.setCodename(whoName, c.handle, rk); }).catch(() => {});
  sheetEl.querySelector("[data-share-who-sub]").textContent = c.named ? "Shown with the run" : pic ? "Your picture only" : "Not shown";
  sheetEl.querySelector("[data-share-unnamed]").setAttribute("aria-checked", c.named ? "false" : "true");
  const disc = sheetEl.querySelector("[data-share-who-disc]");
  /* The rank and its insignia are before the codename: no patch (release 252). */
  import("../social/person.js").then((m) => { if (ctx === c) m.fillDisc(disc, c.handle, pic, rk, undefined, { patch: false }); }).catch(() => {});
}
function onUnnamed() {
  const c = ctx;
  if (!c || !c.own || !c.handle) return;
  setShareUnnamed(c.named);
  const old = c.short;
  c.short = null;
  c.settled = false;
  c.deleted = false;
  /* Not found again by the run's id: that would hand out the other
     version's short link. */
  c.run = null;
  applyNaming(c);
  if (old && old.mine && old.fresh && old.code) loadShort().then((m) => m.deleteShortLink(old.code)).catch(() => {});
  paintWho();
  paintCard();
  paintLinkInfo();
  if (sheetEl.dataset.flow === "run" && sheetEl.dataset.device === "desktop") {
    const pending = c.shorten ? shareUrlFor(c, DESKTOP_SHORT_WAIT_MS) : null;
    copyLink(c, { quiet: true, pending }).then((ok) => {
      if (ctx !== c) return;
      setStatus(ok ? (c.named ? "Link copied, with your name." : "Link copied, without your name.")
        : "The link could not be copied. Choose another way below.");
    });
  } else {
    setStatus(c.named ? "The link names you now. Share it again below." : "The link leaves out your name now. Share it again below.");
    if (sheetEl.dataset.flow === "run") setMore(true);
  }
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
      ${it.icon ? `<span class="share-sheet__target-icon">${it.icon}</span>` : ""}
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
  const run = runCardFor(c);
  if (run) {
    try {
      const mod = await import("./local-card.js");
      const blob = await mod.renderRunPng(run);
      return tagged(new File([blob], fileName(c), { type: "image/png" }), "run");
    } catch {
      /* Fall through to the card it would have had before. */
    }
  }
  if (c.private && c.localCard) {
    try {
      const mod = await import("./local-card.js");
      const blob = await mod.renderCardPng(c.localCard);
      return tagged(new File([blob], fileName(c), { type: "image/png" }), "local");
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
  return tagged(new File([blob], fileName(c), { type: blob.type || "image/png" }), "server");
}
/* Where a picture came from, for analytics: "run" (the run card, drawn
   here), "local" (the card of your own text, drawn here) or "server"
   (the build's card). */
function tagged(file, method) {
  try { Object.defineProperty(file, "gtMethod", { value: method }); } catch {}
  return file;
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
  const run = runCardFor(c);
  if (run) return runCardKey(run);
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

/* A picture and a link together (release 100): an app that takes a
   file, as Messages and Instagram do, drops the separate link, so with a
   picture the link goes in the words and nowhere else. */
function withLink(payload) {
  if (payload.files && payload.files.length && payload.url) {
    payload.text = `${payload.text ? `${payload.text} ` : ""}${payload.url}`;
    delete payload.url;
  }
  return payload;
}

async function onNativeShare() {
  if (!navigator.share || !ctx) return;
  const payload = { title: ctx.title, text: ctx.text, url: ctx.fullUrl };
  /* A run's link: the short one when it is made (release 94: the sheet
     asked for it as it opened), else the long one. */
  const urlReady = ctx.kind === "result" ? shareUrlFor(ctx, PHONE_SHORT_WAIT_MS) : null;
  /* Each press says only what happened to it. */
  if (ctx.kind === "result") setStatus("");
  /* A preview card that travels with the post is the whole point of
     the native sheet on a phone; it is also the only path that can
     attach a file at all. */
  try {
    if (typeof navigator.canShare === "function") {
      const file = await prepareFile(ctx);
      if (file && navigator.canShare({ files: [file] })) payload.files = [file];
    }
  } catch {}
  if (urlReady) payload.url = await urlReady;
  try {
    await navigator.share(withLink(payload));
    if (ctx.kind === "result") setStatus("Shared.");
    emit("shareTarget", props({ target: "native", variant: "full" }));
  } catch (err) {
    /* AbortError is the user closing the OS sheet — not a failure. */
    if (err && err.name === "AbortError") return;
    /* A run's sheet says it where the person is looking, beside the
       other ways (release 94); anything else says it in a toast. */
    if (ctx && ctx.kind === "result") { setStatus("Your browser would not open its share menu. Choose another way below."); setMore(true); }
    else toast("Your browser would not open its share menu. Copy the link instead.", "bad");
  }
}

/* The one press on a phone: the system menu, at once, with the full
   link and the picture if it is ready. The sheet is already open
   behind it, so whatever the person does there, they come back to
   "More ways to share". */
async function shareRunNatively() {
  const c = ctx;
  const payload = { title: ctx.title, text: ctx.text, url: ctx.fullUrl };
  /* The picture and the short link are waited for side by side, each
     with its own short ceiling, so the menu opens while the press still
     counts. Whichever is not ready is left out: no file, or the long
     link. */
  const urlReady = shareUrlFor(c, PHONE_SHORT_WAIT_MS);
  try {
    if (typeof navigator.canShare === "function") {
      const file = await Promise.race([prepareFile(c), later(PHONE_FILE_WAIT_MS)]);
      if (file && navigator.canShare({ files: [file] })) payload.files = [file];
    }
  } catch {}
  payload.url = await urlReady;
  try {
    await navigator.share(withLink(payload));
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

/* A clipboard write that starts now and finishes when `pending` (a
   promise of the text) settles. Safari allows a write only inside the
   press itself, and a short link takes a round trip to make; handing
   the clipboard a promise is how the two fit together. Resolves false
   where the browser has no such write, or refuses it, and the caller
   falls back to writeText with the settled text. */
async function writePromised(pending) {
  try {
    if (typeof ClipboardItem !== "function" || !navigator.clipboard || typeof navigator.clipboard.write !== "function") return false;
    const blob = Promise.resolve(pending).then((s) => new Blob([String(s)], { type: "text/plain" }));
    await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
    return true;
  } catch { return false; }
}

/* opts.quiet: say nothing in a toast. The run's one-press share says
   it in the sheet instead, where the person is looking.
   opts.pending: a promise of the link to copy, when it is still being
   made (a short link); it settles to the short link or the long one. */
export async function copyLink(c, opts = {}) {
  const url = (c && c.fullUrl) || location.href;
  let ok = false;
  if (opts.pending) ok = await writePromised(opts.pending);
  const text = ok ? "" : String(opts.pending ? await opts.pending : url);
  if (!ok) try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    /* Safari without permission, and any non-secure context. A
       textarea + execCommand still works in both. */
    /* Selecting the textarea takes focus, and removing it drops focus
       on the page body. The copy can now land after the sheet has put
       focus on More ways to share (a short link takes a moment), so
       focus is handed back to wherever it was. */
    const had = document.activeElement;
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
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
    if (had && had !== document.body && document.contains(had) && typeof had.focus === "function") {
      try { had.focus(); } catch { /* it went away */ }
    }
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
  if (!ctx || (!ctx.imageUrl && !ctx.runCard)) return;
  if (ctx.runCard) {
    const file = await prepareFile(ctx);
    if (file) {
      saveBlob(file);
      emit("shareImageSaved", { kind: ctx.kind || "page", mode: ctx.mode || "", method: file.gtMethod || "run" });
      return;
    }
  }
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
    /* What goes to a person: the long link, or the short link once one
       is made (applyShort). */
    fullUrl: full,
    /* The long link, always, whatever is shared: the video is made from
       the run it carries. */
    runUrl: o.runUrl || full,
    /* Ask for a short link: only a run of a public text, and only when
       its link has a run worth keeping after the "#" (the caller sets
       data-share-shorten="1"; short-link.js checks again). */
    shorten: !!o.shorten,
    /* The profile's id for the run, so the stats page can find its link. */
    run: typeof o.run === "string" && o.run ? o.run : null,
    /* A short link that is already the link being shared (the replay
       page, opened from one): no new one is made, and none is deleted. */
    short: o.sharedShort ? { code: "", url: full, until: "", mine: false } : null,
    settled: false,
    deleted: false,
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
    /* A run of your own (data-share-own), which may name you. */
    own: !!o.own,
    /* The run card (release 94), for a run of your own, and its size. */
    runCard: o.own && (o.kind || "page") === "result" ? runCardSrc : null,
    size: sizeNow(),
    handle: null,
    named: false,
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

/* The same sentences for the video of a race (what is "race"): the run's
   words, with the noun changed and the image left out. */
export function videoWhy(reason, what = "run") {
  if (what === "run") return VIDEO_WHY[reason] || VIDEO_WHY.failed;
  if (reason === "recorder") return `This browser cannot record video, so it cannot make one of this ${what}. The link still works.`;
  if (reason === "codec") return `This browser has no video format it can record in, so it cannot make one of this ${what}. The link still works.`;
  return VIDEO_WHY.failed;
}
/* The file's name, as the run's: guerillatype-run.mp4, guerillatype-race.webm. */
export function videoFileName(v, what = "run") {
  return `guerillatype-${what}.${(v && v.ext) || "webm"}`;
}

/* What the panel knows about the video for the link on screen. */
const videoCache = new Map();   // runUrl -> { blob, type, ext, url }
let videoBusy = null;           // the runUrl being recorded, if any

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
  const made = videoCache.get(ctx.runUrl);
  prog.hidden = videoBusy !== ctx.runUrl;
  if (!support.ok || !linkHasReplay(ctx.runUrl)) {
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
  make.disabled = videoBusy === ctx.runUrl;
  label.textContent = videoBusy === ctx.runUrl ? `Making the video, ${Math.round((Number(prog.value) || 0) * 100)}%` : "Make a video";
  box.dataset.video = videoBusy === ctx.runUrl ? "making" : "ready";
}

function videoName(v) {
  return videoFileName(v, "run");
}

async function onMakeVideo() {
  if (!ctx || videoBusy) return;
  const c = ctx;
  const key = c.runUrl;
  videoBusy = key;
  paintVideo();
  const prog = sheetEl.querySelector("[data-share-video-progress]");
  prog.value = 0;
  try {
    const mod = await import("./run-video.js");
    const v = await mod.makeRunVideo({
      url: key,
      onProgress: (f) => {
        if (ctx !== c) return;
        prog.value = Math.max(0, Math.min(1, f));
        /* In words as well as in the bar: a video takes about as long as it
           lasts, and a still line looked stopped. */
        const label = sheetEl.querySelector("[data-share-video-label]");
        if (label && videoBusy === key) label.textContent = `Making the video, ${Math.round(prog.value * 100)}%`;
      },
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
  const v = ctx && videoCache.get(ctx.runUrl);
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
  const v = ctx && videoCache.get(ctx.runUrl);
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
  /* A child's place shares nothing (src/_data/childAway.js). Every share
     on the site comes through here. */
  if (inChildRoom()) return;
  const o = opts || {};
  ctx = makeCtx(o);
  applyNaming(ctx);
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
  dl.hidden = !ctx.imageUrl && !ctx.runCard;
  el.querySelector("[data-share-local-note]").hidden = !ctx.private;
  paintWho();
  paintCard();
  const more = el.querySelector("[data-share-more]");
  more.hidden = !runFlow;
  paintAlso(runFlow && ctx.surface === "result" && ctx.own);
  setStatus("");
  /* What a run's link carries, and the grid. A book, quote, poem or the
     like carries neither numbers nor anything typed, so the notes are
     for runs only. */
  paintLinkInfo();
  opener = o.opener || (document.activeElement instanceof HTMLElement ? document.activeElement : null);

  if (runFlow) {
    setMore(false);
    const phone = isPhoneShare();
    el.dataset.device = phone ? "phone" : "desktop";
    if (!el.open) el.showModal();
    /* Both calls start inside the press, before anything is awaited:
       the clipboard and the share menu each refuse a request that
       arrives after the press has stopped counting. */
    if (phone && ctx.runCard) {
      /* With the run card (release 94) the person sees the picture
         before it goes: the sheet opens on the card, its sizes and
         Share, which carries the card at the size chosen. The phone's
         own menu waits for that press, since drawing the card takes
         longer than a press stays a press. */
      setMore(true);
      /* The short link, asked for now as a computer's press asks for it,
         so Share has it ready. */
      if (ctx.shorten && !ctx.short) shareUrlFor(ctx, PHONE_SHORT_WAIT_MS).then(() => { if (sheetEl) paintLinkInfo(); }).catch(() => {});
      setTimeout(() => { try { native.focus(); } catch {} }, 20);
    } else if (phone) {
      shareRunNatively();
    } else {
      const c = ctx;
      /* A run that may have a short link hands the clipboard a promise
         of it, settled by the short link or, after a moment, the long
         one. Every other run copies its link at once. */
      const pending = c.shorten && !c.short ? shareUrlFor(c, DESKTOP_SHORT_WAIT_MS) : null;
      copyLink(c, { quiet: true, pending }).then((ok) => {
        if (ctx !== c) return;
        if (ok) setStatus("Link copied. Paste it anywhere to share this run.");
        else {
          setStatus("The link could not be copied. Choose another way below.");
          setMore(true);
        }
      });
    }
    if (!(phone && ctx.runCard)) setTimeout(() => { try { more.focus(); } catch {} }, 20);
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
  if (inChildRoom()) return;
  try {
    const o = opts || {};
    if ((o.kind || "page") !== "result") return;
    /* The short-link module, fetched before the press needs it. This
       loads code and nothing else: no run is sent until the press. */
    if (o.shorten) loadShort().catch(() => {});
    if (!isPhoneShare()) return;
    const c = makeCtx(o);
    applyNaming(c);
    prepareFile(c);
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
    /* Flags and a local id, never the text: may this run have a short
       link, and which run in the profile it is. */
    shorten: d.shareShorten === "1",
    run: d.shareRun || null,
    /* A run of your own, which may name you (release 41b). */
    own: d.shareOwn === "1",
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
