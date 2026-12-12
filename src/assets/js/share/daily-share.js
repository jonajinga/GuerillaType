/* The daily result to share (release 56; plans/social.md, section 6;
   plans/boards.md, "Release 56"): on the card of a finished Daily run,
   one Share button, which shares the picture of the run
   (share/daily-picture.js). Since release 346 the picture is not shown
   on the card (plans/earned-tallies.md); the sheet shows it, with its
   words for a screen reader, beside the ways to share it.

   The board's answers: the Daily, the existing daily ranked run, is the
   one daily thing (56.1); Share uses the device's own share, with the
   picture and a link to today's Daily, and where the device has none,
   a sheet: Copy picture and link, Save picture and Copy link only
   (56.2). The picture is drawn here, in the browser, and nothing about
   it is sent to this site: it leaves only through the device's share,
   the clipboard or a saved file, when the person chooses one.

   Loaded by pages/ranked-run.js only for a finished Daily, so no other
   card downloads it. */

import { wordBlocks, dailyModel, dailyPng, pictureAlt } from "./daily-picture.js";
import { icon } from "../util/icons.js";

/* The address of today's Daily in its language: the run a person who
   follows the link can type. */
export const dailyLink = (board, origin) => `${origin}/practice/?ranked=${encodeURIComponent(board)}`;
export const fileName = (day) => `guerillatype-daily-${day}.png`;

/* paintDaily({ resultsEl, result, board, day, lang, speed })
   `speed` is the run's speed as the card shows it ("61.25 wpm"), `lang`
   the name of the Daily's language or null for English. Adds Share to
   the card's actions; returns { model, link, picture, button }, the
   picture an image kept off the card. Does nothing for a model that does
   not hold. */
export function paintDaily({ resultsEl, result, board, day, lang = null, speed }) {
  if (!resultsEl || !result) return null;
  const model = dailyModel({ speed, acc: result.accuracy, blocks: wordBlocks(result.target, result.typed, result.skippedSpans), day, lang });
  if (!model) return null;
  const link = dailyLink(board, location.origin);
  const png = dailyPng(model);

  const img = document.createElement("img");
  img.className = "daily-result__picture";
  img.id = "tt-daily-picture";
  img.width = 1080;
  img.height = 1080;
  img.alt = pictureAlt(model);
  const actions = resultsEl.querySelector(".results__actions");
  const share = document.createElement("button");
  share.type = "button";
  share.className = "btn results__btn";
  share.id = "tt-daily-share";
  share.setAttribute("aria-label", "Share the daily picture");
  share.innerHTML = `${icon("share-2")}<span class="results__btn-label">Share</span>`;
  share.dataset.tip = "Share the picture of this run and a link to today's Daily.";
  if (actions) actions.append(share);
  /* A picture that cannot be made takes its Share with it. */
  let url = null;
  png.then((blob) => { url = URL.createObjectURL(blob); img.src = url; }).catch(() => { share.remove(); });
  share.addEventListener("click", async () => {
    let blob;
    try { blob = await png; } catch { return; }
    const file = new File([blob], fileName(day), { type: "image/png" });
    const nav = navigator;
    if (nav.share && nav.canShare && nav.canShare({ files: [file] })) {
      try {
        await nav.share({ files: [file], title: model.title, url: link });
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
    }
    openSheet({ blob, url, link, day, returnTo: share, picture: img });
  });
  return { model, link, picture: img, button: share };
}

/* ── the sheet, where the device has no share of its own ───────────── */
let sheet = null;
function build() {
  const d = document.createElement("dialog");
  d.className = "dialog";
  d.id = "daily-share";
  d.setAttribute("aria-labelledby", "daily-share-title");
  d.innerHTML = `
    <div class="dialog__head">
      <h2 class="dialog__title" id="daily-share-title">Share</h2>
      <button type="button" class="dialog__close" aria-label="Close" data-closes>${icon("x")}</button>
    </div>
    <div class="dialog__body">
      <div class="daily-result" id="daily-share-picture"></div>
      <p class="glist__footnote" id="daily-share-about"></p>
      <div class="glist glist--inset">
        <ul class="glist__rows" aria-labelledby="daily-share-title">
          <li><button type="button" class="glist__row" id="daily-share-both"><span class="glist__label">${icon("copy")} Copy picture and link</span></button></li>
          <li><a class="glist__row" id="daily-share-save" download><span class="glist__label">${icon("download")} Save picture</span></a></li>
          <li><button type="button" class="glist__row" id="daily-share-link"><span class="glist__label">${icon("copy")} Copy link only</span></button></li>
        </ul>
      </div>
      <p class="glist__footnote" id="daily-share-status" role="status"></p>
    </div>`;
  d.querySelector("[data-closes]").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  document.body.append(d);
  return d;
}

/* `about` and `file` are for another picture shared through this sheet
   (share/today-share.js): its sentence under the picture, and the name
   of its saved file. The daily run's are the defaults. */
const DAILY_ABOUT = "The picture shows your speed, your accuracy and the blocks. It has no name and none of the words.";
export function openSheet({ blob, url, link, day, returnTo, picture = null, about = DAILY_ABOUT, file = fileName(day) }) {
  sheet ||= build();
  sheet.querySelector("#daily-share-about").textContent = about;
  /* The picture being shared, with its words for a screen reader. */
  const room = sheet.querySelector("#daily-share-picture");
  room.replaceChildren(...(picture ? [picture] : []));
  room.hidden = !picture;
  const status = sheet.querySelector("#daily-share-status");
  const say = (msg) => { status.textContent = msg || ""; };
  say("");
  const save = sheet.querySelector("#daily-share-save");
  save.href = url || URL.createObjectURL(blob);
  save.setAttribute("download", file);
  const both = sheet.querySelector("#daily-share-both");
  const only = sheet.querySelector("#daily-share-link");
  const copyLink = async () => { await navigator.clipboard.writeText(link); };
  both.onclick = async () => {
    try {
      if (typeof ClipboardItem === "undefined" || !navigator.clipboard || !navigator.clipboard.write) throw new Error("no picture copy");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob, "text/plain": new Blob([link], { type: "text/plain" }) })]);
      say("Copied the picture and the link.");
    } catch {
      try {
        await copyLink();
        say("This browser would not copy the picture, so only the link was copied. Save picture keeps the picture.");
      } catch {
        say("Nothing could be copied here. Save picture keeps the picture.");
      }
    }
  };
  only.onclick = async () => {
    try { await copyLink(); say("Copied the link."); } catch { say("The link could not be copied. Save picture keeps the picture."); }
  };
  if (returnTo) sheet.addEventListener("close", () => { try { returnTo.focus({ preventScroll: true }); } catch {} }, { once: true });
  if (!sheet.open) sheet.showModal();
  return sheet;
}
