#!/usr/bin/env node
/* check-pictures: release 38, pictures drawn from the mark and the
   mascot (plans/boards.md, A1 to A10).

     N. Node only.
        - lib/og/picture.js draws src/assets/img/mark/mark.svg, the redraw
          the owner approved: every path of its head, bandana, face and
          keyboard layers is the file's, and the colors are the file's
          three (ink, paper and bandana).
        - Ten faces and nine bandanas, as the owner approved them on 14
          November 2026; a face changes only the eye, the mouth and the
          lip; a colored bandana keeps its paper band line.
        - Each bandana's color stands apart from the ink of the light and
          the dark theme (2.5 to 1 or more).
        - A picture id reads and writes back; anything not made here is
          none. The site's summary, the Worker and lib/og/picture.js agree
          on the shape of an id.
        - A shared run's link keeps a picture only beside a handle, and
          its card draws the mark's picture beside the handle.
     C. Node only. The characters (plans/boards.md, "Characters"): the
        gorilla, the female gorilla plain and with a tuft, the orangutan
        with and without cheek pads, and the chimpanzee. lib/og/
        characters.js is the drawings, as scripts/character-art.mjs
        writes them from art/primates/, and the drawings are the files;
        each takes the ten faces, the mark's bandana and the rank's
        patch; ink, paper and the bandana are its only colors, with the
        orangutans' fixed warm hair; an id with no fifth field is the
        gorilla, as every id made before; a run's card draws the
        character.
     O. Node only. The owner's picture is the one the owner chose
        (November 29, 2026): nothing makes the beret's id any more, in
        the Worker or the browser; an old cached one is still read and
        drawn, and no list, link, summary or PUT /me/picture can carry
        it; the picture page has no line for the owner.
     T. Node only. The tabs (release 259, the quiet pass, step 6;
        plans/quiet.md): src/you-picture.njk has one tablist of four
        tabs, Character, Face, Bandana and More, in the editor's order,
        each a role=tab button with aria-selected and aria-controls
        naming its role=tabpanel, labelled by the tab; the first is the
        one Tab stop and every other panel starts hidden; the cut sits
        in Character's panel and the Gear row in More's; the page's
        early script reads the #anchor and then the tab kept on this
        device, in a try; pages/picture-boot.js answers the arrow keys,
        Home, End and a hash changed later, and keeps the tab in a try.
     B. In a browser, with BASE_URL:
        - /you/picture/: the default picture at first (23 November 2026,
          util/default-picture.js), with nothing stored; a face saves a
          picture at once, in the profile; the bandana and the cut
          change it; a character changes it and hides the cut, and the
          gorilla brings the cut back; No picture goes back to none,
          kept as a choice.
        - The tabs (release 259): a tablist with one Tab stop; Right,
          Left (round the ends), Home and End move the choice and the
          focus; only the chosen tab's panel shows; a press keeps the
          tab for the next visit, and #face, #build, #cut and #gear open their
          tabs whatever was kept; the preview stays above the tabs; the
          controls in the first screen at 390 by 844 are the tabs and
          the shown panel's, under the 27 of every part at once.
        - /menu/you/: the Your picture row names the picture.
        - The 404 page and the offline page show the mascot, hidden from
          screen readers. Settings has no Your picture on a new best
          since release 227: the card says the words alone.

   Usage: node scripts/check-pictures.mjs   (N only)
          BASE_URL=http://127.0.0.1:PORT node scripts/check-pictures.mjs
          (npm run pictures) */
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(".");
const BASE = (process.env.BASE_URL || "").replace(/\/+$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const mod = (p) => import(pathToFileURL(join(ROOT, p)).href);
const read = (p) => readFileSync(join(ROOT, p), "utf8");

const P = await mod("lib/og/picture.js");

console.log("\nN. The drawing, the choices and the ids");
{
  const svg = read("src/assets/img/mark/mark.svg");
  const norm = (d) => d.replace(/\s+/g, " ").trim();
  const byId = (id) => { const m = new RegExp(`<path id="${id}" class="([a-z-]+)" d="([^"]+)"`).exec(svg); return m ? [m[1], norm(m[2])] : null; };
  const named = [...P.MARK_BANDANA, ...P.MARK_FACE];
  for (const [id, cls, d] of named) {
    const f = byId(id);
    chk(!!f && f[0] === cls && f[1] === norm(d), `mark.svg: ${id} is the file's (${cls})`);
  }
  /* The head's two paths and the keyboard have no id in the file: in order. */
  const head = svg.slice(svg.indexOf('<g id="head">'), svg.indexOf('<g id="bandana">'));
  const headDs = [...head.matchAll(/ d="([^"]+)"/g)].map((m) => norm(m[1]));
  chk(headDs.length === 2 && headDs[0] === norm(P.MARK_HEAD[0][2]) && headDs[1] === norm(P.MARK_HEAD[1][2]), "mark.svg: the head and the ear are the file's");
  const kb = svg.slice(svg.indexOf('<g id="keyboard">'));
  const kbDs = [...kb.matchAll(/<path[^>]* d="([^"]+)"/g)].map((m) => norm(m[1]));
  chk(kbDs[0] === norm(P.MARK_KEYBOARD[0][2]) && kbDs[1] === norm(P.MARK_KEYBOARD[1][2]), "mark.svg: the keyboard and the G are the file's");
  const rects = [...kb.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  chk(JSON.stringify(rects) === JSON.stringify(P.MARK_KEYS), "mark.svg: the ten keys are the file's");

  chk(P.FACES.map((f) => f.id).join() === "original,determined,surprised,wink,calm,grin,sleepy,skeptical,proud,tired", "ten faces, the six approved first");
  chk(P.BANDANAS.length === 9 && P.BANDANAS[0].id === "own" && !P.BANDANAS[0].color && P.BANDANAS.slice(1).every((b) => /^#[0-9A-F]{6}$/.test(b.color)), "nine bandanas: the mark's own and eight colors");
  const base = P.faceParts("original").map((p) => p[0]).join();
  chk(base === P.MARK_FACE.map((p) => p[0]).join(), "the original face is the mark's face");
  for (const f of P.FACES) {
    const parts = P.faceParts(f.id);
    const changed = parts.filter(([id, , d]) => { const o = P.MARK_FACE.find((x) => x[0] === id); return !o || o[2] !== d; }).map((p) => p[0]);
    /* The eye is the face's own (FACE_EYES, art/parts/expressions.mjs):
       the original almond, iris, pupil and catchlight with its lids moved,
       or the lash line of a closed eye. */
    const kept = P.MARK_FACE.filter(([id]) => !["eye", "iris", "pupil", "glint", "smile", "lip"].includes(id)).every(([id, , d]) => parts.some((p) => p[0] === id && p[2] === d));
    chk(kept && changed.every((id) => ["eye", "iris", "pupil", "glint", "smile", "lip", "mouth", "teeth"].includes(id)), `${f.id}: only the eye, the mouth and the lip change`, changed.join());
  }
  /* Every face's eyes are built as the original's (the owner, November
     30, 2026): an open eye keeps its iris and pupil, near and far; a shut
     eye is one paper line. */
  {
    const SHUT = { calm: ["eye"], proud: ["eye"], wink: ["eye"] };
    const bad = P.FACES.filter((f) => {
      const near = (P.FACE_EYES[f.id] || []).map((p) => p[0]).join(), far = (P.FAR_EYES[f.id] || []).map((p) => p[0]).join();
      const open = (ids, sfx) => ids.startsWith(`eye${sfx},iris${sfx},pupil${sfx}`);
      return (SHUT[f.id] ? near !== "eye" : !open(near, "")) || !(f.id === "calm" || f.id === "proud" ? far === "eye-far" : open(far, "-far"));
    }).map((f) => f.id);
    /* clean outlines (art/STANDARD.md, section 8): no point closer than a
       quarter of the art's unit (4.5 of the mark's) to the next */
    const { pointCheck } = await mod("art/check.mjs");
    const rough = P.FACES.filter((f) => !pointCheck([...P.FACE_EYES[f.id], ...P.FAR_EYES[f.id]].map(([, , d]) => `<path d="${d}"/>`).join(""), 4.5).pass).map((f) => f.id);
    chk(!rough.length, "every face's eyes are clean outlines: no point closer than a quarter unit to the next", rough.join());
    chk(!bad.length && JSON.stringify(P.FACE_EYES.original) === JSON.stringify(P.MARK_FACE.filter(([id]) => ["eye", "iris", "pupil", "glint"].includes(id))), "every face's eyes are the original eye with its lids moved: open with an iris and a pupil, or shut", bad.join());
  }
  /* Two eyes (the owner, November 28, 2026: L2): the second eye on a head
     from 32 px and on the whole mark from 96 px, where it is two pixels
     wide; one eye below. Every face has its second eye; a wink's is open.
     The pupil and the catchlight are the darker and the lighter of ink
     and paper, so the eye reads in both themes. */
  const far = (o) => /data-part="eye-far"/.test(P.markSvg(o));
  chk(far({ size: 32 }) && !far({ size: 31 }) && far({ cut: "whole", size: 96, disc: false }) && !far({ cut: "whole", size: 95, disc: false }) && P.TWO_EYES_PX.head === 32 && P.TWO_EYES_PX.whole === 96,
    "two eyes on a head from 32 px and on the whole mark from 96 px, one below");
  chk(P.FACES.every((f) => (P.FAR_EYES[f.id] || []).some(([id]) => id === "eye-far")) && JSON.stringify(P.FAR_EYES.wink) === JSON.stringify(P.FAR_EYES.original), "every face has its second eye, a wink's open");
  chk(/<path id="eye-far" class="paper"/.test(svg) && /\.pupil \{/.test(svg) && /\.glint \{/.test(svg), "mark.svg: two eyes, and the pupil and catchlight follow the theme");
  const lightEye = P.markSvg({ size: 64, ink: "#111111", paper: "#ffffff" }), darkEye = P.markSvg({ size: 64, ink: "#EDEDED", paper: "#111111" });
  chk(/data-part="pupil" fill="#111111"/.test(lightEye) && /data-part="glint" fill="#ffffff"/.test(lightEye) && /data-part="pupil" fill="#111111"/.test(darkEye) && /data-part="glint" fill="#EDEDED"/.test(darkEye)
    && /data-part="pupil" fill="[^"]+" style="fill:light-dark\(/.test(P.markSvg({ size: 64 })), "the pupil dark and the catchlight light in both themes (built for dark)");
  {
    /* The layers are what scripts/gen-mark.mjs writes from the art, and
       the back rises from the shoulder to the skull with no wedge of page
       (the owner, November 28, 2026; art/phase1/nape.mjs). */
    const G = await import(pathToFileURL(join(ROOT, "scripts/gen-mark.mjs")).href);
    const src = readFileSync(join(ROOT, "lib/og/picture.js"), "utf8");
    chk(src.includes(G.layersSource()) && readFileSync(join(ROOT, "src/assets/img/mark/mark.svg"), "utf8") === G.svgSource(), "lib/og/picture.js's mark layers and mark.svg are what scripts/gen-mark.mjs writes from the art");
    const { BODY } = await import(pathToFileURL(join(ROOT, "art/parts/head.mjs")).href);
    const back = BODY[0].slice(0, 2), flat = back.some(([, y]) => y >= 28);
    chk(!flat && back[0][1] > back[1][1], "the back rises from the shoulder to the skull, with no flat back and no corner at the nape", JSON.stringify(back));
  }
  chk(P.MARK_KEYS.every(([x, , w], i) => x === [177, 212, 247, 283, 177, 227, 177, 247, 177, 212][i] - (i === 7 ? 19 : 17)) && /Q323\.5,249 316\.5,249 H269 A5,5/.test(P.MARK_KEYBOARD[1][2]), "the keys inside the case, the G's bar cut in smooth");

  /* A colored bandana: the band and tails in its color, the band line paper. */
  const s = P.markSvg({ face: "grin", band: "teal", ink: "#111111", paper: "#ffffff" });
  chk(/data-part="band" fill="#1F8585"/.test(s) && /data-part="tail-upper" fill="#1F8585"/.test(s) && /data-part="band-line" fill="#ffffff"/.test(s), "a colored bandana keeps its paper band line");
  const own = P.markSvg({ band: "own", ink: "#111111", paper: "#ffffff" });
  chk(/data-part="band" fill="#111111"/.test(own), "the mark's own bandana is ink");
  chk(/var\(--pic-ink/.test(P.markSvg({})) && /var\(--pic-paper/.test(P.markSvg({})), "in the page, ink and paper are the theme's");
  const colors = new Set([...P.markSvg({ cut: "whole", face: "grin", band: "red", ink: "#000001", paper: "#fffffe" }).matchAll(/fill="([^"]+)"/g)].map((m) => m[1]));
  chk([...colors].every((c) => ["#000001", "#fffffe", "#C8372D"].includes(c)), "three colors only: ink, paper and the bandana", [...colors].join());

  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const L = (h) => { const n = parseInt(h.slice(1), 16); return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
  const ratio = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const tok = read("src/assets/css/partials/tokens.css");
  const fg0 = [...tok.matchAll(/--fg-0:\s*(#[0-9A-Fa-f]{6})/g)].map((m) => m[1]);
  const inks = [...new Set(["#111111", "#EDEDED", ...fg0.slice(0, 2)])];
  for (const b of P.BANDANAS.slice(1)) {
    const worst = Math.min(...inks.map((i) => ratio(b.color, i)));
    chk(worst >= 2.5, `${b.id} stands apart from the light and dark ink`, worst.toFixed(2));
  }

  for (const id of ["m:head:grin:teal", "m:whole:original:own", "bg:twilight", "bg:cover:moby-dick"]) {
    chk(P.pictureId(P.parsePicture(id)) === id, `reads and writes back: ${id}`);
  }
  for (const bad of ["", "m:head:grin", "m:head:nope:teal", "m:side:grin:teal", "m:head:grin:mauve", "https://x.example/a.png", "bg:<b>", "bg:a:b:c", 7, null]) {
    chk(P.parsePicture(bad) === null, `none: ${JSON.stringify(bad)}`);
  }
  chk(P.markLabel(P.parsePicture("m:head:grin:teal")) === "Grin, teal" && P.markLabel(P.parsePicture("m:whole:original:own")) === "Original, whole mark", "a picture's name");
  chk(P.bandanasFor([]).length === 9, "no season tier adds a bandana yet");

  /* One shape of id in three places. */
  const S = await mod("src/assets/js/engine/public-summary.js");
  const wre = /export const PICTURE_RE = (\/.+\/);/.exec(read("workers/api/src/social/common.ts"));
  chk(!!wre && wre[1] === String(S.PICTURE_RE), "the Worker and the site's summary hold the same shape");
  const ids = ["m:head:grin:teal", "bg:twilight", "bg:cover:moby-dick", "m:x:y:z", "bg:", "m:head:grin", "hello", "bg:a:b:c"];
  chk(ids.every((id) => !P.parsePicture(id) || S.PICTURE_RE.test(id)), "every id lib/og/picture.js reads passes the Worker's shape");
  const prof = { preferences: { picture: "m:head:calm:gold" } };
  chk(S.buildSummary(prof).pic === "m:head:calm:gold" && !("pic" in S.buildSummary({ preferences: {} })) && !("pic" in S.buildSummary({ preferences: { picture: "javascript:x" } })), "the public summary carries the picture, and only a picture");

  /* A shared run. */
  const R = await mod("lib/og/r-meta.js");
  const V = await mod("lib/og/validate.js");
  chk(R.canonicalQuery("v=1&wpm=80&acc=97&by=SteadyHeron208&pic=m:head:grin:teal") === "v=1&wpm=80&acc=97&by=SteadyHeron208&pic=m%3Ahead%3Agrin%3Ateal", "a run's link keeps a picture beside a handle", R.canonicalQuery("v=1&wpm=80&acc=97&by=SteadyHeron208&pic=m:head:grin:teal"));
  chk(R.canonicalQuery("v=1&wpm=80&acc=97&pic=m:head:grin:teal") === "v=1&wpm=80&acc=97", "and drops one with no handle");
  chk(R.canonicalQuery("v=1&wpm=80&acc=97&by=SteadyHeron208&pic=evil") === "v=1&wpm=80&acc=97&by=SteadyHeron208", "and drops one it cannot draw, keeping the run");
  const C = await mod("lib/og/card.js");
  const card = (q) => JSON.stringify(C.buildCard(V.validate(new URLSearchParams(q))));
  chk(card("v=1&wpm=80&acc=97&by=SteadyHeron208&pic=m:head:grin:teal").includes("data:image/svg+xml;base64,"), "the card draws the sharer's picture beside the handle");
  chk(!card("v=1&wpm=80&acc=97&by=SteadyHeron208").includes("data:image/svg+xml;base64,"), "and none without one");
}

console.log("\nC. The characters");
{
  const A = await mod("scripts/character-art.mjs");
  const D = await mod("art/primates/draw.mjs");
  chk(read("lib/og/characters.js") === A.artSource(), "lib/og/characters.js is the drawings, as scripts/character-art.mjs writes them");
  for (const [, key] of A.SITE_IDS) {
    chk(read(`art/primates/${key}.svg`) === D.fileSvg(key), `art/primates/${key}.svg is the drawing (art/primates/draw.mjs)`);
  }
  chk(P.CHARACTERS.map((c) => c.id).join() === "gorilla,female,female-tuft,orangutan,orangutan-pads,chimpanzee" && P.DEFAULT_MARK.who === "gorilla",
    "six characters, the gorilla first and the default; no mandrill yet");
  chk(A.SITE_IDS.map(([id]) => id).join() === P.CHARACTERS.slice(1).map((c) => c.id).join(), "every character but the gorilla is drawn in lib/og/characters.js");
  chk(A.SITE_IDS.filter(([, k]) => k.startsWith("orangutan")).every(([, k]) => k.endsWith("-warm")) && P.WARM === "#B0521F", "the orangutans are the warm drawings, #B0521F");
  for (const c of P.CHARACTERS.slice(1)) {
    const bad = [];
    for (const f of P.FACES) {
      const s = P.markSvg({ who: c.id, face: f.id, band: "teal", ink: "#000001", paper: "#fffffe" });
      const colors = new Set([...s.matchAll(/(?:fill|stroke)="([^"]+)"/g)].map((m) => m[1]).filter((x) => x !== "none"));
      const allowed = ["#000001", "#fffffe", "#1F8585", ...(c.id.startsWith("orangutan") ? [P.WARM] : [])];
      if (![...colors].every((x) => allowed.includes(x))) bad.push(`${f.id}: ${[...colors].join(" ")}`);
      if (!/data-part="band" fill="#1F8585"/.test(s) || !/data-part="mouth-at"/.test(s) || !/data-part="eye/.test(s)) bad.push(`${f.id}: parts`);
      if (s === P.markSvg({ face: f.id, band: "teal", ink: "#000001", paper: "#fffffe" })) bad.push(`${f.id}: the gorilla`);
    }
    chk(!bad.length, `${c.id}: the ten faces, the bandana, and only ink, paper and the bandana${c.id.startsWith("orangutan") ? " with the warm hair" : ""}`, bad.join(" | "));
    const w = P.markSvg({ who: c.id, cut: "whole", size: 48 });
    chk(/viewBox="250 70 176 176"/.test(w), `${c.id}: always the head, whatever the cut`);
    chk(/data-rank-patch/.test(P.markSvg({ who: c.id, size: 64, rank: 3 })) && !/data-rank-patch/.test(P.markSvg({ who: c.id, size: 24, rank: 3 })), `${c.id}: the rank's patch at 32 px and up, as on the gorilla`);
    const ids = [...P.markSvg({ who: c.id, face: "grin", size: 48 }).matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
    const again = [...P.markSvg({ who: c.id, face: "grin", size: 48 }).matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
    chk(ids.every((id) => !again.includes(id)), `${c.id}: two on one page share no clip id`);
  }
  chk(!/data-part="band-edge"/.test(P.markSvg({ who: "chimpanzee", band: "orange" })) && /data-part="band-edge"/.test(P.markSvg({ who: "orangutan", band: "orange" })) && !/data-part="band-edge"/.test(P.markSvg({ who: "orangutan", band: "own" })),
    "on the orangutans' warm hair a colored bandana has an ink edge, and nowhere else");

  for (const id of ["m:head:grin:teal:chimpanzee", "m:head:original:own:female", "m:head:wink:red:female-tuft", "m:head:calm:gold:orangutan", "m:head:proud:pink:orangutan-pads"]) {
    chk(P.pictureId(P.parsePicture(id)) === id, `reads and writes back: ${id}`);
  }
  chk(P.parsePicture("m:head:grin:teal").who === "gorilla" && P.pictureId({ kind: "mark", cut: "whole", face: "grin", band: "teal", who: "gorilla" }) === "m:whole:grin:teal",
    "an id with no fifth field is the gorilla, and the gorilla's id is written as before");
  for (const bad of ["m:head:grin:teal:gorilla", "m:whole:grin:teal:chimpanzee", "m:head:grin:teal:mandrill", "m:head:grin:teal:chimpanzee:x", "m:head:grin:teal:"]) {
    chk(P.parsePicture(bad) === null, `none: ${bad}`);
  }
  chk(P.markLabel(P.parsePicture("m:head:grin:teal:chimpanzee")) === "Chimpanzee, grin, teal" && P.markLabel(P.parsePicture("m:head:original:own:orangutan-pads")) === "Orangutan with cheek pads, original",
    "a character's picture is named by the character first");
  const S = await mod("src/assets/js/engine/public-summary.js");
  chk(["m:head:grin:teal:chimpanzee", "m:head:original:own:female-tuft"].every((id) => S.PICTURE_RE.test(id)) && !S.PICTURE_RE.test("m:head:grin:teal:chimpanzee:x"), "the Worker's shape takes a character, and one only");
  chk(S.buildSummary({ preferences: { picture: "m:head:calm:gold:orangutan" } }).pic === "m:head:calm:gold:orangutan", "the public summary carries a character");
  const R = await mod("lib/og/r-meta.js");
  const V = await mod("lib/og/validate.js");
  const C = await mod("lib/og/card.js");
  chk(R.canonicalQuery("v=1&wpm=80&acc=97&by=SteadyHeron208&pic=m:head:grin:teal:chimpanzee").endsWith("pic=m%3Ahead%3Agrin%3Ateal%3Achimpanzee"), "a run's link keeps a character beside a handle");
  const card = (q) => JSON.stringify(C.buildCard(V.validate(new URLSearchParams(q))));
  const img = (q) => { const m = /data:image\/svg\+xml;base64,([A-Za-z0-9+/=]+)/.exec(card(q)); return m ? Buffer.from(m[1], "base64").toString("utf8") : ""; };
  chk(/data-part="mouth-at"/.test(img("v=1&wpm=80&acc=97&by=SteadyHeron208&pic=m:head:grin:teal:chimpanzee")) && !/data-part="mouth-at"/.test(img("v=1&wpm=80&acc=97&by=SteadyHeron208&pic=m:head:grin:teal")),
    "the card draws the sharer's character");
}

console.log("\nO. The owner's picture is the one the owner chose (November 29, 2026)");
{
  /* Until release 205 the account service sent the beret ("owner") for
     the account in OWNER_ACCOUNT. Now nothing produces that id: the
     owner's account is shown, and sees itself, as any other. The id is
     still read and drawn, so an answer cached before then draws, and it
     can still never be chosen, stored or sent. */
  chk(P.OWNER_PICTURE === "owner" && P.parsePicture("owner") === null && JSON.stringify(P.parseServedPicture("owner")) === '{"kind":"owner"}',
    "an old cached \"owner\" id is still read by parseServedPicture, and parsePicture refuses it");
  chk(!("ownerPictureId" in P), "nothing makes the owner's id any more (ownerPictureId is gone)");
  const inLists = [...P.CUTS, ...P.FACES, ...P.BANDANAS].some((x) => /owner/i.test(x.id + " " + x.name));
  const choices = read("src/_data/pictureChoices.js");
  chk(!inLists && !/owner/i.test(choices), "it is in no list a person chooses from (the cuts, faces, bandanas and the picker's data)");
  const S = await mod("src/assets/js/engine/public-summary.js");
  chk(!S.PICTURE_RE.test("owner") && !("pic" in S.buildSummary({ preferences: { picture: "owner" } })), "the Worker's shape refuses it, so PUT /me/picture and a public summary cannot carry it");
  const R = await mod("lib/og/r-meta.js");
  chk(R.canonicalQuery("v=1&wpm=80&acc=97&by=SteadyHeron208&pic=owner") === "v=1&wpm=80&acc=97&by=SteadyHeron208", "a run's link cannot carry it");
  const svg = P.ownerSvg({ size: 32 });
  chk(svg.includes("#B8282E") && svg.includes("#E2B227") && svg.includes('width="32" height="32"'), "an old cached id still draws");
  const worker = (f) => read("workers/api/src/" + f);
  const files = ["social/pictures.ts", "social/feed.ts", "social/partners.ts", "social/together.ts", "social/welcome.ts", "lb/routes.ts", "lb/games.ts", "lb/sequences.ts", "lb/time-skill.ts", "profile/routes.ts", "social/owner-picture.ts"];
  const swaps = files.filter((f) => /pictureOf|ownerPictureId|OWNER_PICTURE/.test(worker(f)));
  chk(!swaps.length, "the Worker sends the owner's own picture wherever it sends a picture, as anyone's", swaps.join(" "));
  const browser = ["src/assets/js/social/my-picture.js", "src/assets/js/social/you-button.js", "src/assets/js/pages/picture-boot.js", "src/assets/js/pages/practice-boot.js", "src/assets/js/social/welcome.js"]
    .filter((f) => /ownerPictureId|isOwnerSession|user\.owner|psPic: boss|worn = owner/.test(read(f)));
  chk(!browser.length, "the owner's own pages show the picture the owner chose, with what it wears and the picture nudge, as anyone's", browser.join(" "));
  chk(!/picture-alone|yours alone/.test(read("src/you-picture.njk")), "the picture page has no line telling the owner the beret is theirs");
}

console.log("\nD. The default picture (23 November 2026)");
{
  /* Everyone has a picture from the first visit (plans/boards.md, "Your
     picture, front and center"), and everyone is somebody (the owner,
     December 25, 2026; plans/avatar-engine.md, 2.1): a character and a
     face drawn from the profile's id, in a free bandana with a color. */
  const D = await mod("src/assets/js/util/default-picture.js");
  const free = P.bandanasFor([]).filter((b) => b.color).map((b) => b.id);
  chk(JSON.stringify(D.DEFAULT_PICTURE_BANDS) === JSON.stringify(free), "its bandanas are the free ones with a color, in order", D.DEFAULT_PICTURE_BANDS.join(" "));
  const ids = Array.from({ length: 4000 }, (_, i) => `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`);
  const pics = ids.map((id) => D.defaultPicture(id));
  const whoPool = D.SEED_POOLS.who.map((x) => x[0]), facePool = D.SEED_POOLS.face.map((x) => x[0]);
  chk(whoPool.every((w) => P.characterById(w)) && facePool.every((f) => P.faceById(f)) && [...D.SEED_POOLS.who, ...D.SEED_POOLS.face].every((x) => Number.isInteger(x[1]) && x[1] >= 1 && x[1] <= 8), "the seed draws only from characters and faces the site has, each with a whole weight");
  chk(new Set(whoPool).size === whoPool.length && new Set(facePool).size === facePool.length, "and names each once");
  chk(pics.every((id) => { const x = P.parsePicture(id); return !!x && x.kind === "mark" && x.cut === "head" && facePool.includes(x.face) && whoPool.includes(x.who) && free.includes(x.band) && P.pictureId(x) === id; }), "for a stored profile: a head from free parts alone, as the id the site itself writes");
  chk(ids.every((id) => D.defaultPicture(id) === D.defaultPicture(id)), "the same for the same profile");
  const count = (key) => { const n = {}; for (const id of pics) { const v = P.parsePicture(id)[key]; n[v] = (n[v] || 0) + 1; } return n; };
  const share = (pool, n) => { const all = pool.reduce((a, x) => a + x[1], 0); return pool.every(([id, w]) => Math.abs((n[id] || 0) / pics.length - w / all) < 0.03); };
  chk(share(D.SEED_POOLS.who, count("who")) && share(D.SEED_POOLS.face, count("face")), "each character and face comes as often as its weight says, within three in a hundred", JSON.stringify([count("who"), count("face")]));
  chk(Object.keys(count("band")).length === free.length && new Set(pics).size > 300, `every color is used, and ${ids.length} profiles make more than 300 different pictures`, String(new Set(pics).size));
  /* The bandana is the one a profile had before the seed chose more. */
  chk(ids.slice(0, 200).every((id) => P.parsePicture(D.defaultPicture(id)).band === D.defaultBand(id)), "the bandana is still the one the profile's id picked before");
  /* One choice knows nothing of another: a list with a new kind of
     choice beside it draws the same, and an option added to a list moves
     only the people who draw it. */
  {
    const seeds = ids.slice(0, 1000), grown = [...D.SEED_POOLS.who, ["a-new-one", 1]];
    const moved = seeds.filter((s) => D.seedPick(s, "who", grown) !== D.seedPick(s, "who", D.SEED_POOLS.who));
    chk(moved.length > 0 && moved.every((s) => D.seedPick(s, "who", grown) === "a-new-one"), "an option added to a list changes only the people who draw the new one", String(moved.length));
    chk(seeds.some((s) => D.seedPick(s, "who", D.SEED_POOLS.who) !== D.seedPick(s, "kind", D.SEED_POOLS.who)), "and each choice is drawn under its own name");
  }
  /* Pinned: what a row of seeds draws today is what it drew when the
     list was written (scripts/lib/seed-pins.json), in the page and in the
     account service, which reads this same module. A picture changes
     only when a commit says so: SEED_PINS_WRITE=1 writes the list. */
  {
    const file = join(ROOT, "scripts/lib/seed-pins.json");
    const words = ["Crimson", "Amber", "Quiet", "Swift", "Mossy", "Brave", "Silver", "Lucky", "Tidal", "Hollow"], things = ["Cypress", "Falcon", "River", "Maple", "Otter", "Heron", "Cedar", "Comet", "Lynx", "Harbor"];
    const seeds = [...ids.slice(0, 40), ...Array.from({ length: 60 }, (_, i) => words[i % 10] + things[(i * 7 + 3) % 10] + (100 + (i * 37) % 900)), "a", "Trail Boss", "p2", "\u00e9\u4e16\u754c"];
    const now = Object.fromEntries(seeds.map((s) => [s, D.seededPicture(s)]));
    if (process.env.SEED_PINS_WRITE === "1") { writeFileSync(file, JSON.stringify(now, null, 1) + "\n"); console.log("  wrote scripts/lib/seed-pins.json"); }
    let kept = {};
    try { kept = JSON.parse(read("scripts/lib/seed-pins.json")); } catch { kept = {}; }
    const moved = Object.keys(now).filter((s) => kept[s] !== now[s]);
    chk(Object.keys(kept).length === Object.keys(now).length && !moved.length, `every pinned seed draws the picture it was pinned to (${Object.keys(now).length})`, moved.slice(0, 5).join(" "));
    chk(/seededPicture\(handle\)/.test(read("workers/api/src/social/common.ts")) && /util\/default-picture\.js/.test(read("workers/api/src/social/common.ts")), "the account service draws from this same module for an account that has sent no picture");
  }
  chk(D.defaultPicture("") === "m:head:original:own" && D.defaultPicture() === D.UNSTORED_PICTURE, "before anything is stored: the mark's own bandana");
  const S = await mod("src/assets/js/engine/public-summary.js");
  chk(S.buildSummary({ id: ids[0], preferences: {} }).pic === D.defaultPicture(ids[0]), "a public summary carries the default for a profile that never chose");
  chk(!("pic" in S.buildSummary({ id: ids[0], preferences: { picture: "" } })), "and none for a profile that chose No picture");
  const Y = (await mod("src/_data/pictureChoices.js")).default.youDefault;
  /* The early script draws only what it can draw right: the mark's own
     gorilla for a browser with nothing stored. A stored profile's picture
     is the kept one, and nothing changes in a page already drawn. */
  chk(Object.keys(Y).join() === "svg" && !/data-part|#[0-9A-Fa-f]{6}/.test(Y.svg) && /fill="var\(--pic-ink/.test(Y.svg), "the early script's copy is the mark's own gorilla, in the theme's ink, with no color of its own");
  const early = read("src/_includes/partials/nav/you-early.njk");
  chk(/if \(!a\) d\.documentElement\.setAttribute\("data-you-new", ""\)/.test(early) && /if \(!ok && !none && !a\)/.test(early) && !/Y\.ids|Y\.colors/.test(early), "it marks a page begun with nothing stored, and draws the default for that page alone");
  chk(/data-you-new/.test(read("src/assets/js/social/my-picture.js")) && /data-you-new|beganNew/.test(read("src/assets/js/social/you-button.js")), "and a page begun so keeps its picture until the next page");
}

console.log("\nT. The tabs (release 259)");
{
  const njk = read("src/you-picture.njk");
  const list = /<div class="[^"]*picture-tabs[^"]*" role="tablist" aria-label="([^"]+)"/.exec(njk);
  chk(!!list && (njk.match(/picture-tabs[^"]*" role="tablist"/g) || []).length === 1 && (njk.match(/role="tablist"/g) || []).length === 2, "one tablist on the page, named, and one in the build's sheet", list && list[1]);
  const block = njk.slice(njk.indexOf('role="tablist"'), njk.indexOf("</div>", njk.indexOf('role="tablist"')));
  const tabs = [...block.matchAll(/\{ id: "([a-z]+)", name: "([^"]+)", also: "([^"]*)" \}/g)].map((m) => ({ id: m[1], name: m[2], also: m[3] }));
  chk(JSON.stringify(tabs.map((t) => t.name)) === JSON.stringify(["Character", "Face", "Bandana", "More"]), "four tabs in the editor's order: Character, Face, Bandana and More", tabs.map((t) => t.name).join(", "));
  chk(/role="tab" id="picture-tab-\{\{ t\.id \}\}" aria-controls="picture-panel-\{\{ t\.id \}\}" aria-selected="\{\{ 'true' if loop\.first else 'false' \}\}" tabindex="\{\{ '0' if loop\.first else '-1' \}\}"/.test(block), "each a role=tab button with aria-controls, aria-selected and one Tab stop, the first");
  const panels = [...njk.matchAll(/<div class="[^"]*" role="tabpanel" id="picture-panel-([a-z]+)" aria-labelledby="picture-tab-([a-z]+)"([^>]*)>/g)].map((m) => ({ id: m[1], by: m[2], hidden: /\bhidden\b/.test(m[3]) }));
  chk(JSON.stringify(panels.map((x) => x.id)) === JSON.stringify(tabs.map((t) => t.id)) && panels.every((x) => x.by === x.id), "a role=tabpanel for each tab, in order, labelled by its tab", JSON.stringify(panels));
  chk(panels.length === 4 && !panels[0].hidden && panels.slice(1).every((x) => x.hidden), "only the first panel shows before any script");
  const panelOf = (needle) => { const at = njk.indexOf(needle); const before = njk.slice(0, at); const m = [...before.matchAll(/id="picture-panel-([a-z]+)"/g)].pop(); return m ? m[1] : null; };
  chk(panelOf('name="picture-who"') === "who" && panelOf('id="picture-build"') === "who" && panelOf('name="picture-face"') === "face" && panelOf('name="picture-band"') === "bandana", "the characters and the row for the build in Character, the faces in Face, the bandanas in Bandana");
  chk(panelOf("data-picture-cuts") === "more" && panelOf('id="picture-other"') === "more" && panelOf('id="picture-gear"') === "more" && panelOf('id="picture-none"') === "more", "the cut, A picture or a book cover, Gear and No picture in More");
  chk(/<dialog class="[^"]*build-sheet[^"]*" id="build-sheet" aria-labelledby="build-sheet-title">/.test(njk) && /id="picture-build" data-opens="build-sheet" aria-haspopup="dialog"/.test(njk) && (njk.match(/name="picture-build"/g) || []).length === 1 && njk.indexOf('name="picture-build"') > njk.indexOf('id="build-sheet"'), "the row for the build opens a sheet, and the six builds are in it");
  chk(njk.indexOf("data-picture-preview") < njk.indexOf('role="tablist"'), "the preview stands above the tabs");
  const early = (/<script>(\(function\(\)\{try\{var tabs=[\s\S]*?)<\/script>/.exec(njk) || [])[1] || "";
  chk(/location\.hash/.test(early) && /try\{k=localStorage\.getItem\("tt:picture-tab"\)/.test(early) && early.indexOf("location.hash") < early.indexOf("localStorage"), "the early script opens the #anchor's tab first, then the kept one, reading storage in a try");
  chk(njk.indexOf("(function(){try{var tabs=") > njk.lastIndexOf('role="tabpanel" id="picture-panel-'), "and it comes after the last panel, so the panels it shows are there to show");
  chk(tabs.find((t) => t.id === "who").also.split(" ").includes("build") && ["cut", "gear"].every((w) => tabs.find((t) => t.id === "more").also.split(" ").includes(w)), "#build opens Character, and #cut and #gear open More");
  const boot = read("src/assets/js/pages/picture-boot.js");
  chk(["ArrowRight", "ArrowLeft", "Home", "End"].every((k) => boot.includes(`"${k}"`)) && /addEventListener\("hashchange"/.test(boot), "the script answers the arrow keys, Home, End and a later hash");
  chk(/try \{ localStorage\.setItem\(TAB_KEY/.test(boot) && /TAB_KEY = "tt:picture-tab"/.test(boot), "and keeps the tab chosen on this device, in a try");
}

if (BASE) {
  console.log("\nB. In a browser");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  const pref = () => page.evaluate(() => {
    const ps = JSON.parse(localStorage.getItem("gt:profiles") || localStorage.getItem(Object.keys(localStorage).find((k) => /profiles$/.test(k)) || "") || "[]");
    const act = JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => /active-profile$/.test(k)) || "") || "null");
    const p = ps.find((x) => x.id === act) || ps[0];
    return p && p.preferences ? p.preferences.picture : undefined;
  });

  await page.goto(BASE + "/you/picture/", { waitUntil: "networkidle" });
  chk(await page.locator('input[name="picture-face"]').count() === 10, "ten faces to choose");
  chk(await page.locator('input[name="picture-band"]').count() === 9, "nine bandanas to choose");
  chk(await page.locator('input[name="picture-cut"]').count() === 2, "two cuts");
  chk(await page.locator('input[name="picture-who"]').count() === 6, "six characters to choose");
  await page.waitForFunction(() => document.getElementById("picture-name").textContent.trim() !== "None", null, { timeout: 5000 }).catch(() => {});
  chk((await page.locator("#picture-name").textContent()).trim() === "Original", "the default picture at first, named", await page.locator("#picture-name").textContent());
  chk(await page.locator("#picture-face-original").isChecked() && await page.locator("#picture-band-own").isChecked(), "and its face and bandana checked");
  chk(await pref() === undefined, "nothing stored at first");
  const tab = (id) => page.locator(`#picture-tab-${id}`);
  /* Press a part's tab until its panel shows (the page's script may
     still be wiring the tabs on a cold first load). */
  const openTab = async (id) => {
    for (let i = 0; i < 3; i++) {
      await tab(id).click();
      if (await page.waitForSelector(`#picture-panel-${id}:not([hidden])`, { timeout: 2000 }).then(() => true, () => false)) return;
    }
  };
  await openTab("face");
  await page.locator("#picture-face-grin").check();
  await page.waitForTimeout(200);
  chk(await pref() === "m:head:grin:own", "a face saves a picture at once", await pref());
  chk((await page.locator("#picture-name").textContent()).trim() === "Grin", "and names it");
  chk(await page.locator('[data-picture-preview][data-pic="mark"] svg').count() === 1, "the preview draws it");
  await openTab("bandana");
  await page.locator("#picture-band-teal").check();
  /* The cut is under More since the build took its place in Character (release 968). */
  await openTab("more");
  await page.locator("label:has(#picture-cut-whole)").click();
  await page.waitForTimeout(200);
  chk(await pref() === "m:whole:grin:teal", "the bandana and the cut change it", await pref());
  chk(await page.locator(".picture-tile__pic").first().evaluate((el) => el.innerHTML.includes("#1F8585")), "the faces are shown in the chosen bandana");
  /* The picture's whole name is on its own page; the row on You shows
     no value beside it (the owner, December 20, 2026: no row on You has
     a value). */
  chk((await page.locator("#picture-name").textContent()).trim() === "Grin, teal, whole mark", "the picture page names the whole picture", await page.locator("#picture-name").textContent());
  /* Surprise me (December 25, 2026): a fresh picture at one press, from
     the free parts on the page, saved as any choice is. */
  {
    const btn = page.locator("#picture-surprise");
    const box = await btn.boundingBox(), fig = await page.locator(".picture-page__preview").boundingBox();
    chk(!!box && box.width >= 44 && box.height >= 44 && (await btn.getAttribute("aria-label")) === "Surprise me" && (await btn.textContent()).trim() === "" && await btn.locator("svg").count() === 1, "Surprise me is an icon button of 44 px with its name for a screen reader and no words to see", JSON.stringify(box));
    chk(!!box && !!fig && box.x >= fig.x - 1 && box.x + box.width <= fig.x + fig.width + 1 && box.y >= fig.y - 1, "it stands inside the preview, at its corner");
    const seen = [];
    let was = P.parsePicture(await pref()), ok = true;
    for (let i = 0; i < 24; i++) {
      await btn.click();
      const id = await pref(), now = P.parsePicture(id);
      seen.push(id);
      ok = ok && !!now && now.kind === "mark" && now.cut === "head" && now.who !== was.who && now.face !== was.face && now.band !== was.band && P.pictureId(now) === id && !P.bandanaById(now.band).tier;
      was = now || was;
    }
    chk(ok, "each press saves a head with another character, another face, and another bandana, from free parts", seen.slice(0, 4).join(" "));
    chk(new Set(seen).size >= 16 && new Set(seen.map((id) => P.parsePicture(id).who)).size >= 4, "and the presses do not repeat themselves", String(new Set(seen).size));
    await page.waitForTimeout(250);
    const shown = await page.evaluate(() => ({ name: document.getElementById("picture-name").textContent.trim(), who: document.querySelector('input[name="picture-who"]:checked')?.value, drawn: !!document.querySelector('[data-picture-preview] svg') }));
    chk(shown.who === was.who && shown.drawn && shown.name !== "None" && shown.name !== "Grin, teal, whole mark", "the preview, its name, and the choices follow", JSON.stringify(shown));
    await page.locator("#picture-surprise").focus();
    await page.keyboard.press("Enter");
    chk(await pref() !== seen.at(-1), "the keyboard presses it too");
    /* As it was, for what follows. */
    await page.evaluate(async () => { (await import("/assets/js/social/my-picture.js")).setMyPicture("m:whole:grin:teal"); });
    await page.waitForTimeout(200);
  }
  /* Your picture as a file (plans/avatar-engine.md, section 3): Download,
     under More, in a word the site has. The file is made on the device:
     a PNG of 512 px, the picture with what it wears. */
  {
    await openTab("more");
    const row = page.locator("#picture-save");
    chk(await row.isVisible() && (await row.textContent()).trim() === "Download" && await row.evaluate((el) => el.tagName === "BUTTON" && el.classList.contains("glist__row")), "Download is a row under More, shown while the picture is a drawing");
    const requests = [];
    const hear = (r) => { if (!/^(data|blob):/.test(r.url())) requests.push(r.url()); };
    page.on("request", hear);
    const [file] = await Promise.all([page.waitForEvent("download", { timeout: 15000 }), row.click()]);
    const bytes = readFileSync(await file.path());
    page.off("request", hear);
    const w = bytes.readUInt32BE(16), h = bytes.readUInt32BE(20);
    chk(file.suggestedFilename() === "guerillatype-picture.png" && bytes.subarray(1, 4).toString() === "PNG" && w === 512 && h === 512 && bytes.length > 4000, "it saves a PNG of 512 px, named for the site", `${file.suggestedFilename()} ${w}x${h} ${bytes.length}`);
    chk(requests.filter((u) => !/\/assets\/js\//.test(u)).length === 0, "and nothing is sent anywhere to make it", requests.join(" "));
    const ACCOUNTS = await page.evaluate(() => !!document.querySelector('meta[name="gt-api"]'));
    const link = await page.locator("#picture-link").count();
    chk(ACCOUNTS ? link === 1 && !(await page.locator("#picture-link").isVisible()) : link === 0, ACCOUNTS ? "Copy link is there for somebody signed in with a public page, and hidden here, signed out" : "without accounts there is no address, and no Copy link");
    if (ACCOUNTS) {
      /* Signed in, with the public page on and published from this profile:
         the address the picture has of its own (lib/og/u-picture.js). */
      await ctx.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
      await page.evaluate(async () => {
        const m = await import("/assets/js/profiles.js");
        m.saveProfiles(m.getProfiles());
        const id = m.getActive().id;
        localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: "BraveOtter42" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() }));
        localStorage.setItem("tt:public-profile", JSON.stringify({ account: "u-1", on: true, profileId: id }));
      });
      await page.goto(BASE + "/you/picture/#more", { waitUntil: "load" });
      await page.waitForFunction(() => { const el = document.querySelector("[data-picture-preview]"); return !!el && ("tone" in el.dataset || "pic" in el.dataset); }, null, { timeout: 15000 }).catch(() => {});
      await openTab("more");
      const lk = page.locator("#picture-link");
      const shown = await lk.isVisible();
      chk(shown && (await lk.locator(".glist__label").textContent()).trim() === "Copy link", "signed in with the public page on, Copy link is a row under More", String(shown));
      if (shown) {
        await lk.click();
        await page.waitForTimeout(300);
        const copied = await page.evaluate(() => navigator.clipboard.readText()).catch(() => "");
        const said = (await lk.locator("[data-picture-link-said]").textContent()).trim();
        chk(copied === BASE + "/u/BraveOtter42/picture.svg" && said === "Copied", "it copies the address of the picture, and says Copied", `${copied} | ${said}`);
      }
      await page.evaluate(() => localStorage.setItem("tt:public-profile", JSON.stringify({ account: "u-1", on: false, profileId: null })));
      await page.goto(BASE + "/you/picture/#more", { waitUntil: "load" });
      await page.waitForTimeout(800);
      chk(!(await page.locator("#picture-link").isVisible()) && await page.locator("#picture-save").isVisible(), "with the public page off there is no address to copy, and Download stays");
      await page.evaluate(() => { localStorage.removeItem("tt:session.v1"); localStorage.removeItem("tt:public-profile"); });
      await page.goto(BASE + "/you/picture/", { waitUntil: "networkidle" }).catch(() => {});
      await openTab("more");
    }
    await page.evaluate(async () => { (await import("/assets/js/social/my-picture.js")).setMyPicture(""); });
    await page.waitForTimeout(200);
    chk(!(await row.isVisible()), "with No picture there is nothing to download");
    await page.evaluate(async () => { (await import("/assets/js/social/my-picture.js")).setMyPicture("m:whole:grin:teal"); });
    await page.waitForTimeout(200);
  }
  await page.goto(BASE + "/menu/you/", { waitUntil: "networkidle" });
  const youRow = await page.evaluate(() => { const a = document.getElementById("you-picture-row"); return a ? { text: a.textContent.replace(/\s+/g, " ").trim(), values: a.querySelectorAll(".glist__value, [data-you-picture-value]").length } : null; });
  chk(!!youRow && youRow.text === "Your picture" && youRow.values === 0, "the Your picture row on You is its picture and its name, with no value beside it", JSON.stringify(youRow));
  chk(await page.locator('[data-you-picture][data-pic="mark"] svg').first().count() === 1, "and draws the picture");
  await page.goto(BASE + "/you/picture/", { waitUntil: "networkidle" });
  chk(await tab("more").getAttribute("aria-selected") === "true", "More's tab was the last pressed, so it opens again", await tab("more").getAttribute("aria-selected"));
  await openTab("who");
  await page.locator("#picture-who-chimpanzee").check();
  await page.waitForTimeout(200);
  chk(await pref() === "m:head:grin:teal:chimpanzee", "a character changes it, to the head", await pref());
  chk((await page.locator("#picture-name").textContent()).trim() === "Chimpanzee, grin, teal", "and names it", await page.locator("#picture-name").textContent());
  await openTab("more");
  chk(await page.locator("[data-picture-cuts]").isHidden(), "and hides the cut, which is the gorilla's alone");
  await openTab("who");
  chk(await page.locator('.picture-tile__pic[data-face="wink"]').evaluate((el) => el.innerHTML.includes('data-part="mouth-at"')), "the faces are shown on the chosen character");
  await page.locator("#picture-who-gorilla").check();
  await page.waitForTimeout(200);
  await openTab("more");
  chk(await pref() === "m:head:grin:teal" && await page.locator("[data-picture-cuts]").isVisible(), "the gorilla again: the id as before, and the cut back", await pref());
  /* The build (plans/gorilla-body.md): a row in Character opens a sheet of six, a press is kept at once, and the picture's own id does not change. */
  await openTab("who");
  const bodyPref = () => page.evaluate(() => { try { const k = Object.keys(localStorage).find((x) => /profiles/i.test(x)), all = JSON.parse(localStorage.getItem(k)), list = Array.isArray(all) ? all : all.profiles || Object.values(all); return (list.find((p) => p && p.preferences && "body" in p.preferences) || { preferences: {} }).preferences.body; } catch { return "?"; } });
  chk(await page.locator('[data-picture-body] svg[data-figure="body"]').count() === 1 && (await page.locator("[data-build-name]").textContent()).trim() === "Oak", "the whole body stands beside the picture, and the row says Oak before any choice");
  await page.locator("#picture-build").click();
  await page.waitForSelector("#build-sheet[open]", { timeout: 4000 }).catch(() => {});
  chk(await page.locator("#build-sheet[open] input[name=picture-build]").count() === 6 && await page.locator('#build-sheet .picture-build__pic svg[data-figure="body"]').count() === 6, "the row opens a sheet of six builds, each a body");
  await page.locator("label:has(#picture-build-ridge)").click();
  await page.waitForTimeout(300);
  chk(await bodyPref() === "b1:ridge:kkkkk:ink:-:-:ready" && await pref() === "m:head:grin:teal", "a build is kept at once beside the picture, whose own id does not change", String(await bodyPref()));
  chk(await page.locator('[data-picture-body] svg[data-build="ridge"]').count() === 1 && await page.locator("#build-sheet[open]").count() === 1 && (await page.locator("[data-build-name]").textContent()).trim() === "Ridge", "the body in the preview changes at once, the sheet stays open, and the row names the build");
  /* The rest of the body (release 2 of plans/gorilla-body.md): its shape and
     its look, made in the same sheet, each kept as it is chosen. */
  const sheetTabs = () => page.evaluate(() => ({ names: [...document.querySelectorAll("#build-sheet [role=tab]")].map((t) => t.textContent.trim()), shown: [...document.querySelectorAll("#build-sheet [role=tabpanel]")].filter((x) => !x.hidden).map((x) => x.id), stops: [...document.querySelectorAll("#build-sheet [role=tab]")].filter((t) => t.tabIndex === 0).length }));
  let st = await sheetTabs();
  chk(st.names.join(",") === "Build,Shape,Look" && st.shown.join(",") === "build-panel-build" && st.stops === 1, "the sheet has three tabs, Build, Shape and Look, with one Tab stop and one panel shown", JSON.stringify(st));
  await page.locator('[data-build-tab="build"]').focus(); await page.keyboard.press("ArrowRight");
  st = await sheetTabs();
  chk(st.shown.join(",") === "build-panel-shape" && await page.evaluate(() => document.activeElement && document.activeElement.dataset.buildTab) === "shape", "Right moves to Shape, with the focus", JSON.stringify(st));
  const seen = (sel) => page.evaluate((q) => { const el = document.querySelector(q); return !!el && !el.hidden; }, sel);
  chk(await page.locator("#build-panel-shape input[type=range][data-body-shape]").count() === 5 && await seen('[data-body-own="saddle"]') && !(await seen('[data-body-own="hair"]')) && await seen("[data-body-hair]"), "Shape has five sliders, each with its name, and on the gorilla the silver back and the hair");
  chk(await page.evaluate(() => [...document.querySelectorAll("#build-panel-shape input[type=range]")].every((r) => r.labels && r.labels[0] && r.labels[0].textContent.trim())), "every slider is named by its label");
  const before = await page.locator("[data-build-large]").innerHTML();
  await page.locator("#body-shape-belly").evaluate((r) => { r.value = "9"; r.dispatchEvent(new Event("input", { bubbles: true })); });
  chk(await bodyPref() === "b1:ridge:kkkkk:ink:-:-:ready" && before !== await page.locator("[data-build-large]").innerHTML(), "a slider being moved draws the body and is not yet kept", String(await bodyPref()));
  await page.locator("#body-shape-belly").dispatchEvent("change");
  await page.locator("label:has(#body-saddle-broad)").click(); await page.locator("label:has(#body-hair-shaggy)").click();
  await page.waitForTimeout(200);
  chk(await bodyPref() === "b2:ridge:kktkk:ink:-:shaggy:broad:ready", "let go, it is kept, with the silver back and the hair", String(await bodyPref()));
  await page.locator('[data-build-tab="look"]').click();
  chk(await page.locator("#build-panel-look input[name=body-coat]").count() === 9 && await page.locator("#build-panel-look input[name=body-second]").count() === 9 && await page.locator("#build-panel-look input[name=body-stance]").count() === 4 && await page.evaluate(() => [...document.querySelectorAll("#build-panel-look input[name=body-coat],#build-panel-look input[name=body-second]")].every((r) => r.getAttribute("aria-label"))), "Look has the plain coat and eight more, a second color or none, and four stances, every color named");
  await page.locator("label:has(#body-coat-moss)").click(); await page.locator("label:has(#body-second-sand)").click(); await page.locator("label:has(#body-stance-proud)").click();
  await page.waitForTimeout(300);
  chk(await bodyPref() === "b2:ridge:kktkk:moss:sand:shaggy:broad:proud" && await pref() === "m:head:grin:teal", "a coat, a second color and a stance are kept at once, and the picture's own id does not change", String(await bodyPref()));
  chk(await page.locator('[data-picture-body] svg[data-coat="moss"][data-stance="proud"]').count() === 1 && await page.locator('[data-build-large] svg[data-coat="moss"]').count() === 1, "the body in the preview and in the sheet wear the coat and take the stance");
  {
    const dot = () => page.evaluate(() => getComputedStyle(document.querySelector("#body-coat-moss + .build-coat")).backgroundColor);
    const light = await dot(), fur = () => page.evaluate(() => { const el = document.querySelector('[data-picture-body] svg [data-part="trunk"]'); return el ? getComputedStyle(el).fill : ""; }), furLight = await fur();
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    await page.waitForTimeout(500);
    chk(light !== await dot() && furLight && furLight !== await fur(), "in a dark theme the coat is its paler fur, on the dot and on the body, drawn again as the theme changes", `${light} ${await dot()} ${furLight} ${await fur()}`);
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
    await page.waitForTimeout(300);
  }
  await page.locator("#build-sheet [data-closes]").click();
  await page.waitForTimeout(200);
  /* An orangutan keeps its own hair: the length to choose, and no coat. */
  await page.locator("#picture-who-orangutan").check();
  await page.waitForTimeout(300);
  chk(!(await seen("[data-body-coats]")) && await seen('[data-body-own="hair"]') && !(await seen('[data-body-own="saddle"]')) && !(await seen("[data-body-hair]")), "on an orangutan the sheet has the hair's length and neither a coat nor a silver back");
  await page.locator("#picture-who-gorilla").check();
  await page.waitForTimeout(300);
  await openTab("more");
  await page.locator("#picture-none").click();
  await page.waitForTimeout(200);
  chk(await pref() === "", "No picture goes back to none, kept as a choice", JSON.stringify(await pref()));
  chk(await page.locator("#picture-none").isHidden(), "and the button goes");

  /* The tabs (release 259). */
  {
    const tp = await ctx.newPage();
    tp.on("pageerror", (e) => errors.push(String(e)));
    await tp.goto(BASE + "/you/picture/", { waitUntil: "networkidle" });
    await tp.evaluate(() => { try { localStorage.removeItem("tt:picture-tab"); } catch {} });
    await tp.reload({ waitUntil: "networkidle" });
    const state = () => tp.evaluate(() => {
      const tabs = [...document.querySelectorAll('.picture-tabs[role="tablist"] [role="tab"]')];
      const panels = [...document.querySelectorAll('[role="tabpanel"][id^="picture-panel-"]')];
      const shown = (el) => !!el && !el.hidden && el.getClientRects().length > 0;
      return {
        lists: document.querySelectorAll('.picture-tabs[role="tablist"]').length,
        names: tabs.map((t) => t.textContent.trim()),
        selected: tabs.filter((t) => t.getAttribute("aria-selected") === "true").map((t) => t.textContent.trim()),
        stops: tabs.filter((t) => t.tabIndex === 0).map((t) => t.textContent.trim()),
        shown: panels.filter(shown).map((p) => p.id),
        controls: tabs.every((t) => { const p = document.getElementById(t.getAttribute("aria-controls")); return p && p.getAttribute("role") === "tabpanel" && p.getAttribute("aria-labelledby") === t.id; }),
        focus: document.activeElement && document.activeElement.textContent.trim(),
        previewAbove: document.querySelector("[data-picture-preview]").getBoundingClientRect().bottom <= document.querySelector('[role="tablist"]').getBoundingClientRect().top,
        cut: [...tabs.map((t) => t.textContent)].every((n, i) => tabs[i].scrollWidth <= tabs[i].clientWidth + 1),
      };
    });
    let s0 = await state();
    chk(s0.lists === 1 && s0.names.join(",") === "Character,Face,Bandana,More" && s0.controls, "a tablist of Character, Face, Bandana and More, each tab naming its panel", JSON.stringify(s0));
    chk(s0.selected.join() === "Character" && s0.stops.join() === "Character" && s0.shown.join() === "picture-panel-who", "a first visit: Character chosen, the one Tab stop, and its panel alone shown", JSON.stringify(s0));
    chk(s0.previewAbove && s0.cut, "the preview above the tabs, and no tab's name cut", JSON.stringify(s0));
    await tp.locator("#picture-tab-who").focus();
    const steps = [["ArrowRight", "Face"], ["ArrowRight", "Bandana"], ["End", "More"], ["ArrowRight", "Character"], ["ArrowLeft", "More"], ["Home", "Character"], ["ArrowLeft", "More"]];
    let keysOk = true, keysAt = "";
    for (const [key, want] of steps) {
      await tp.keyboard.press(key);
      const st = await state();
      const panel = "picture-panel-" + { Character: "who", Face: "face", Bandana: "bandana", More: "more" }[want];
      if (!(st.selected.join() === want && st.stops.join() === want && st.focus === want && st.shown.join() === panel)) { keysOk = false; keysAt = `${key}: ${JSON.stringify(st)}`; break; }
    }
    chk(keysOk, "Right, Left (round the ends), Home and End move the choice, the Tab stop and the focus, and one panel shows at a time", keysAt);
    /* One Tab stop: Tab from the chosen tab leaves the row for its panel. */
    await tp.locator("#picture-tab-face").click();
    await tp.keyboard.press("Tab");
    const after = await tp.evaluate(() => ({ role: document.activeElement.getAttribute("role"), name: document.activeElement.name || "", inPanel: !!document.activeElement.closest("#picture-panel-face") }));
    chk(after.role !== "tab" && after.inPanel && after.name === "picture-face", "Tab from the chosen tab goes into its panel, not to the next tab", JSON.stringify(after));
    chk(await tp.evaluate(() => { try { return localStorage.getItem("tt:picture-tab"); } catch { return null; } }) === "face", "a press keeps the tab on this device");
    await tp.reload({ waitUntil: "networkidle" });
    s0 = await state();
    chk(s0.selected.join() === "Face" && s0.shown.join() === "picture-panel-face", "and it opens again on the next visit", JSON.stringify(s0));
    for (const [hash, want, panel] of [["#bandana", "Bandana", "picture-panel-bandana"], ["#build", "Character", "picture-panel-who"], ["#cut", "More", "picture-panel-more"], ["#gear", "More", "picture-panel-more"]]) {
      /* A fresh load, so the page's early script reads the anchor. */
      await tp.goto("about:blank");
      await tp.goto(BASE + "/you/picture/" + hash, { waitUntil: "networkidle" });
      const st = await state();
      chk(st.selected.join() === want && st.shown.join() === panel, `/you/picture/${hash} opens ${want}, whatever was kept`, JSON.stringify(st));
    }
    await tp.evaluate(() => { location.hash = "face"; });
    await tp.waitForTimeout(100);
    s0 = await state();
    chk(s0.selected.join() === "Face" && s0.shown.join() === "picture-panel-face", "a hash changed on the page opens its tab", JSON.stringify(s0));
    chk(await tp.evaluate(() => { try { return localStorage.getItem("tt:picture-tab"); } catch { return null; } }) === "face", "and an #anchor alone changes nothing kept");
    /* The first screen, as the calm gate counts it: a shown control with
       at least half its box inside 390 by 844 before any scroll. */
    await tp.evaluate(() => { try { localStorage.removeItem("tt:picture-tab"); } catch {} history.replaceState(null, "", location.pathname); });
    await tp.reload({ waitUntil: "networkidle" });
    await tp.evaluate(() => window.scrollTo(0, 0));
    const first = await tp.evaluate(() => {
      const H = innerHeight, W = innerWidth;
      const page = document.querySelector("[data-picture-page]");
      const els = [...page.querySelectorAll('a[href],button,input:not([type="hidden"]),select,[role="tab"]')];
      const seen = new Set();
      let n = 0, hiddenPanel = 0;
      for (const el of els) {
        if (seen.has(el)) continue; seen.add(el);
        if (el.closest("dialog")) continue;
        const box = (el.labels && el.labels[0] ? el.labels[0] : el).getBoundingClientRect();
        if (!box.width || !box.height) continue;
        const inH = Math.max(0, Math.min(box.bottom, H) - Math.max(box.top, 0)) * Math.max(0, Math.min(box.right, W) - Math.max(box.left, 0));
        if (inH * 2 < box.width * box.height) continue;
        n++;
        if (el.closest('[role="tabpanel"][hidden]')) hiddenPanel++;
      }
      const tabs = document.querySelectorAll('.picture-tabs [role="tab"]').length;
      const panel = [...document.querySelector('[role="tabpanel"]:not([hidden])').querySelectorAll('a[href],button:not([hidden]),input')].filter((el) => (el.labels && el.labels[0] ? el.labels[0] : el).getClientRects().length).length;
      return { n, hiddenPanel, tabs, panel };
    });
    chk(first.hiddenPanel === 0 && first.n <= first.tabs + first.panel + 2 && first.n < 27, "the page's own controls in the first screen at 390 are the tabs and the shown panel's, under the 27 of every part at once", JSON.stringify(first));
    await tp.close();
  }

  for (const [url, face] of [["/404.html", "skeptical"], ["/offline/", "sleepy"]]) {
    await page.goto(BASE + url, { waitUntil: "load" });
    const m = page.locator(`.mascot[data-mascot="${face}"] svg[aria-hidden="true"]`);
    chk(await m.count() === 1, `${url}: the mascot, ${face}, hidden from screen readers`);
  }
  await page.goto(BASE + "/settings/", { waitUntil: "networkidle" });
  chk(await page.locator("#pref-cardMascot").count() === 0 && await page.locator("#pref-bestFireworks").count() === 1, "Settings: no Your picture on a new best (release 227), and the fireworks beside where it was");
  chk(!errors.length, "no console errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\nB. skipped (no BASE_URL)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
