/* What is a person's own at the camp (foot/camp.js; plans/footer.md): their
   own character by the fire, in their own body and what their picture wears; the keyboard in
   use, on the crate, with the parts of the person's build, as on the desk in
   their quarters (pages/quarters-page.js); the flag they fly beside their
   codename; and up to two friends at the fire.
   It reads this browser alone (the open profile, and foot/mates.js), and
   loads only for somebody who has one of them. A child's place has no
   friends and no flag on the pole, and a build without accounts neither.
   For anyone else the camp is whole without any of it. */
import { ownFlag, flagSvg } from "../og/flags.js";
import { markSvg, parsePicture, parseServedPicture, MARK_BANDANA, EYE_PART_IDS, WARM } from "../og/picture.js";
import { shownPicture, myBodyValue } from "../social/my-picture.js";
import { ownWorn } from "../social/worn.js";
import { matesKept } from "./mates.js";

/* Their character as the games draw it (og/figure.js), parted for the camp:
   the bandana's two ends, which turn about the knot, and the rest, with its
   face at rest and with the wink. Each eye's parts stand in a group, so that
   a blink can close them. `flown` is the flag on the camp's pole, which they
   do not wear as well. Null for a picture that is no character.

   Somebody who has made a body (social/my-body.js) stands there in it, in
   their own build, coat, and stance (og/body-figure.js); anybody else is the
   mark, whole. Every body has one scale, so a big build is bigger, up to
   TALLEST; it stands on one spot, and a wide one further from the fire. */
const SCALE = .42, TALLEST = 270, SPOT = [-4, 8], ROOM = 79;
async function figure(profile, flown, dark) {
  const pic = parsePicture(shownPicture(profile)); if (!pic || pic.kind !== "mark") return null;
  const worn = ownWorn(profile).filter((id) => !id.startsWith("frame-") && id !== flown);
  const value = myBodyValue(profile), [make, lazy] = await Promise.all([value ? import("../og/body-figure.js").then((m) => m.bodyFigureSvgWith) : import("../og/figure.js").then((m) => m.figureSvgWith), import("../og/outfit-lazy.js")]);
  await lazy.loadDepotItems(worn).catch(() => {});
  const NS = "http://www.w3.org/2000/svg", TAILS = MARK_BANDANA.filter(([id]) => id.startsWith("tail-")), BAND = MARK_BANDANA.find(([id]) => id === "band")[2];
  const g = (kids, cls) => { const e = document.createElementNS(NS, "g"); if (cls) e.setAttribute("class", cls); kids[0].before(e); e.append(...kids); return e; };
  const cut = (id, d, inner) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
  const draw = (face) => {
    const box = document.createElement("div");
    const fig = make(lazy.outfitSvgLoaded, { who: pic.who, band: pic.band, face, worn, ink: "var(--ink)", paper: "var(--paper)", seed: "foot", ...(value ? { body: value, dark, size: 230 } : {}) });
    box.innerHTML = fig.svg;
    const svg = box.firstElementChild, all = (q) => [...svg.querySelectorAll(q)];
    /* The gorilla's head is the body's own, and would lie over a corner of the board. */
    if (!value && (!pic.who || pic.who === "gorilla")) all('[data-part="body"]').slice(1).forEach((e) => e.remove());
    /* The orangutans have orange hair all over, and it shows in the gap of the board's G. */
    if (!value && String(pic.who || "").startsWith("orangutan")) for (const e of [all('[data-part="body"]')[0], ...all('[data-part="keys"]')]) e.setAttribute("fill", WARM);
    for (const at of all('[data-part="eyes"]')) g([...at.childNodes], "eye");
    for (const far of [false, true]) { const eye = all("[data-part]").filter((e) => EYE_PART_IDS.has(e.dataset.part) && e.dataset.part.endsWith("-far") === far); if (eye.length) g(eye, "eye"); }
    /* The rim of paper round what a body wears is a filter there, which a browser works out again at every
       step of a breath. Here it is the same shapes, stroked, laid under the thing (foot.css, .rim). */
    for (const thing of all('[filter$="-rim)"]')) {
      const under = thing.cloneNode(true); for (const e of under.querySelectorAll("defs,clipPath,mask,filter,use")) e.remove();
      for (const e of [under, ...under.querySelectorAll("*")]) for (const a of ["filter", "transform", "data-gear", "id"]) if (e === under || a !== "transform") e.removeAttribute(a);
      under.setAttribute("class", "rim"); thing.removeAttribute("filter"); thing.prepend(under);
    }
    /* A body's head is turned and set on it by two groups, and the bandana's ends go with them. */
    const sets = value ? [svg.querySelector('[data-part="head"]'), svg.querySelector('[data-part="head"] > g')].map((e) => e.getAttribute("transform") || "") : [];
    /* A cloth with a pattern lies over the band and its ends in one piece. */
    const over = all("[data-band-over]")[0], cloth = over ? over.innerHTML : "";
    const ends = TAILS.map(([id, , d], i) => {
      const tails = all(`[data-part="${id}"]`), edge = all('[data-part="band-edge"] path').filter((e) => e.getAttribute("d") === d);
      let end = (edge.length ? `<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linejoin="round"/>` : "") + tails.at(-1).outerHTML;
      for (const e of [...tails, ...edge]) e.remove();
      if (cloth) end += cut(`foot-end${i}`, d, cloth);
      /* What the end is filled with goes with it. */
      const need = [...new Set([...end.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]))].filter((k) => !end.includes(`id="${k}"`)).map((k) => svg.querySelector(`[id="${k}"]`)).filter(Boolean);
      return need.map((e) => e.outerHTML).join("") + sets.reduceRight((s, t) => `<g transform="${t}">${s}</g>`, end);
    });
    if (over) over.innerHTML = cut(`foot-band-${face}`, BAND, cloth);
    let at = "", knot = "";
    if (value) {
      const [x, , w, h] = fig.box, k = Math.min(SCALE, TALLEST / h), dx = SPOT[0] - Math.max(0, (x + w) * k - ROOM);
      at = `translate(${dx.toFixed(1)} ${SPOT[1]}) scale(${k.toFixed(4)})`;
      /* Where the bandana is tied, in the box he stands in (foot/scene.js). */
      const probe = document.createElementNS(NS, "g"); probe.setAttribute("transform", [at, ...sets].join(" "));
      const m = probe.transform.baseVal.consolidate().matrix, [kx, ky] = [281, 111.5];
      knot = `${(m.a * kx + m.c * ky + m.e + 90).toFixed(1)}px ${(m.b * kx + m.d * ky + m.f + 176).toFixed(1)}px`;
    }
    return { ends, rest: svg.innerHTML, at, knot };
  };
  const rest = draw(pic.face), wink = draw("wink");
  return { ...rest, wink: wink.rest };
}

/* { keyboard, medal, him, flag, mates }: each a drawing, or nothing. */
export async function drawMine(profile, dark = false) {
  const prefs = (profile && profile.preferences) || {}, worn = Array.isArray(prefs.outfit) ? prefs.outfit : [];
  const built = !!prefs.keyboard, id = ((prefs.quarters || {}).places || {}).keyboard || (built ? "plain" : "");
  let keyboard = "";
  if (id) try { keyboard = await (await import("../keyboards/draw.js")).portraitSvg(id, 96, built ? (await import("../keyboards/parts.js")).wornFor(profile).values : null); } catch { /* the mug stands there instead */ }
  /* A child's place, and a build without accounts, has no friends and no
     flag on the pole (plans/footer.md). */
  const kids = document.documentElement.hasAttribute("data-child"), others = !kids && !!document.querySelector('meta[name="gt-api"]'), cc = others ? ownFlag(profile) : "";
  /* The mark's own head is cut close above for a disc; here it has its room. */
  const room = (svg) => svg.replace(/viewBox="[^"]*" width="\d+" height="\d+"/, 'viewBox="262 52 176 176" width="112" height="112"');
  const head = (pic) => { const p = parseServedPicture(pic); if (!p || p.kind !== "mark") return "";
    const svg = markSvg({ cut: "head", face: p.face, band: p.band, who: p.who, size: 112, disc: false, ink: "var(--ink)", paper: "var(--paper)" });
    return p.who === "gorilla" ? room(svg) : svg;
  };
  let him = null; try { him = await figure(profile, cc ? `flag-cc-${cc}` : "", dark); } catch { /* the plain gorilla sits there */ }
  return {
    /* A medal hangs in the tent's door only where nobody wears it. */
    keyboard, him, medal: worn.some((w) => /^neck-medal-/.test(w)) && !(him && him.rest.includes('data-gear="neck-medal-')),
    flag: cc ? flagSvg(cc, { w: 108, h: 72 }) : "",
    mates: !others ? [] : matesKept().map(head).filter(Boolean),
  };
}
