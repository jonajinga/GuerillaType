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
     B. In a browser, with BASE_URL:
        - /you/picture/: the default picture at first (23 November 2026,
          util/default-picture.js), with nothing stored; a face saves a
          picture at once, in the profile; the bandana and the cut
          change it; a character changes it and hides the cut, and the
          gorilla brings the cut back; No picture goes back to none,
          kept as a choice.
        - /menu/you/: the Your picture row names the picture.
        - The 404 page and the offline page show the mascot, hidden from
          screen readers; Settings has Your picture on a new best, on.

   Usage: node scripts/check-pictures.mjs   (N only)
          BASE_URL=http://127.0.0.1:PORT node scripts/check-pictures.mjs
          (npm run pictures) */
import { readFileSync } from "node:fs";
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
     picture, front and center"): the head with the original face, in a
     free bandana with a color picked from the profile's id. */
  const D = await mod("src/assets/js/util/default-picture.js");
  const free = P.bandanasFor([]).filter((b) => b.color).map((b) => b.id);
  chk(JSON.stringify(D.DEFAULT_PICTURE_BANDS) === JSON.stringify(free), "its bandanas are the free ones with a color, in order", D.DEFAULT_PICTURE_BANDS.join(" "));
  const ids = Array.from({ length: 400 }, (_, i) => `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`);
  const pics = ids.map((id) => D.defaultPicture(id));
  chk(pics.every((id) => { const x = P.parsePicture(id); return !!x && x.kind === "mark" && x.cut === "head" && x.face === "original" && x.who === "gorilla" && free.includes(x.band); }), "for a stored profile: the gorilla's head, the original face, a free bandana with a color");
  chk(ids.every((id) => D.defaultPicture(id) === D.defaultPicture(id)) && new Set(pics).size === free.length, "the same for the same profile, and every color is used");
  chk(D.defaultPicture("") === "m:head:original:own" && D.defaultPicture() === D.UNSTORED_PICTURE, "before anything is stored: the mark's own bandana");
  const S = await mod("src/assets/js/engine/public-summary.js");
  chk(S.buildSummary({ id: ids[0], preferences: {} }).pic === D.defaultPicture(ids[0]), "a public summary carries the default for a profile that never chose");
  chk(!("pic" in S.buildSummary({ id: ids[0], preferences: { picture: "" } })), "and none for a profile that chose No picture");
  const Y = (await mod("src/_data/pictureChoices.js")).default.youDefault;
  chk(JSON.stringify(Y.ids) === JSON.stringify(D.DEFAULT_PICTURE_BANDS) && Y.colors.every((c, i) => c === P.bandanaById(Y.ids[i]).color), "the early script's copy has the same bandanas and colors");
  const early = Y.svg.split(Y.band).join(Y.colors[2]);
  chk(early.includes(Y.colors[2]) && !/#BAND|data-part/.test(early) && /fill="var\(--pic-ink/.test(early), "and draws the head in the theme's ink and the bandana's color");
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
  await page.locator("#picture-face-grin").check();
  await page.waitForTimeout(200);
  chk(await pref() === "m:head:grin:own", "a face saves a picture at once", await pref());
  chk((await page.locator("#picture-name").textContent()).trim() === "Grin", "and names it");
  chk(await page.locator('[data-picture-preview][data-pic="mark"] svg').count() === 1, "the preview draws it");
  await page.locator("#picture-band-teal").check();
  await page.locator("label:has(#picture-cut-whole)").click();
  await page.waitForTimeout(200);
  chk(await pref() === "m:whole:grin:teal", "the bandana and the cut change it", await pref());
  chk(await page.locator(".picture-tile__pic").first().evaluate((el) => el.innerHTML.includes("#1F8585")), "the faces are shown in the chosen bandana");
  await page.goto(BASE + "/menu/you/", { waitUntil: "networkidle" });
  chk((await page.locator("[data-you-picture-value]").first().textContent()).trim() === "Grin, teal, whole mark", "the Your picture row on You names the picture", await page.locator("[data-you-picture-value]").first().textContent());
  chk(await page.locator('[data-you-picture][data-pic="mark"] svg').first().count() === 1, "and draws it");
  await page.goto(BASE + "/you/picture/", { waitUntil: "networkidle" });
  await page.locator("#picture-who-chimpanzee").check();
  await page.waitForTimeout(200);
  chk(await pref() === "m:head:grin:teal:chimpanzee", "a character changes it, to the head", await pref());
  chk((await page.locator("#picture-name").textContent()).trim() === "Chimpanzee, grin, teal", "and names it", await page.locator("#picture-name").textContent());
  chk(await page.locator("[data-picture-cuts]").isHidden(), "and hides the cut, which is the gorilla's alone");
  chk(await page.locator('.picture-tile__pic[data-face="wink"]').evaluate((el) => el.innerHTML.includes('data-part="mouth-at"')), "the faces are shown on the chosen character");
  await page.locator("#picture-who-gorilla").check();
  await page.waitForTimeout(200);
  chk(await pref() === "m:head:grin:teal" && await page.locator("[data-picture-cuts]").isVisible(), "the gorilla again: the id as before, and the cut back", await pref());
  await page.locator("#picture-none").click();
  await page.waitForTimeout(200);
  chk(await pref() === "", "No picture goes back to none, kept as a choice", JSON.stringify(await pref()));
  chk(await page.locator("#picture-none").isHidden(), "and the button goes");

  for (const [url, face] of [["/404.html", "skeptical"], ["/offline/", "sleepy"]]) {
    await page.goto(BASE + url, { waitUntil: "load" });
    const m = page.locator(`.mascot[data-mascot="${face}"] svg[aria-hidden="true"]`);
    chk(await m.count() === 1, `${url}: the mascot, ${face}, hidden from screen readers`);
  }
  await page.goto(BASE + "/settings/", { waitUntil: "networkidle" });
  const sw = page.locator("#pref-cardMascot");
  /* Settings marks its switches once its module has mounted, which can
     come after the network is quiet on a busy machine. */
  await page.waitForFunction(() => { const el = document.getElementById("pref-cardMascot"); return !!el && el.checked; }, null, { timeout: 8000 }).catch(() => {});
  chk(await sw.count() === 1 && await sw.isChecked(), "Settings: Your picture on a new best, on");
  chk(!errors.length, "no console errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\nB. skipped (no BASE_URL)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
