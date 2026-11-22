// Glasses for the mark's three-quarter face (512 units).
// The face turns to the right: the near eye sits in the shade under the
// brow's left lobe (about x 356), the far eye is the paper sliver at
// x 383 to 395, by the profile edge. So the near lens is the larger one,
// the far lens is narrower (foreshortened) and its top tucks under the
// brow's right lobe, which is drawn again over it.
import { MARK_FACE } from "/home/user/GuerillaType/lib/og/picture.js";

const BROW = MARK_FACE.find((p) => p[0] === "brow")[2];
const EYE = MARK_FACE.find((p) => p[0] === "eye")[2];
let n = 0;

/* The brow's right lobe, drawn again so it overlaps the far lens. */
const browOver = (id) => `<clipPath id="${id}"><rect x="377" y="120" width="40" height="29.5"/></clipPath>`
  + `<path clip-path="url(#${id})" style="fill:var(--paper-c)" d="${BROW}"/>`;

const STYLES = {
  aviators: {
    name: "Aviators",
    near: "M342.92,146.72 C350.84,145.4 361.4,145.4 370.2,146.28 C372.4,146.72 373.02,149.36 372.49,152.44 C371.43,161.24 366.33,170.3 358.41,170.66 C348.73,171.01 341.16,163.44 340.72,154.2 C340.54,149.89 340.98,147.25 342.92,146.72 Z",
    far: "M381.67,146.13 C387.48,145.6 394.52,145.78 399.8,147.01 C401.56,147.71 401.74,150 401.21,152.64 C399.98,159.86 395.93,165.49 390.12,165.84 C384.84,166.19 380.97,160.56 380.53,152.99 C380.35,149.65 380.44,146.66 381.67,146.13 Z",
    bridge: `<path d="M372.4,146.4 L380.8,146.4" stroke="#B48A16" stroke-width="2" stroke-linecap="round"/>`
      + `<path d="M372.4,151.6 C374.6,148.4 378.4,148.4 380.4,151.6" fill="none" stroke="#B48A16" stroke-width="1.8" stroke-linecap="round"/>`,
    arm: "M341.2,148 L311,140.6",
    frame: "#B48A16", frameDark: "#6F5408",
    lens: (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10302B"/><stop offset=".55" stop-color="#2D5B52"/><stop offset="1" stop-color="#5E9384"/></linearGradient>`,
    lensOpacity: 0.94,
    glints: `<path d="M344.8,159.6 C346,153.4 349.8,149.8 355.4,149.2" fill="none" stroke="#FFFFFF" stroke-linecap="round" opacity=".9" stroke-width="2.4"/><path d="M348.6,163.4 L351.8,159.2" fill="none" stroke="#FFFFFF" stroke-linecap="round" opacity=".9" stroke-width="1.7"/>`
      + `<path d="M383.6,156.4 C384.4,152.2 386.4,149.8 389.6,149.4" fill="none" stroke="#FFFFFF" stroke-linecap="round" opacity=".9" stroke-width="1.8"/>`,
  },
  round: {
    name: "Round field glasses",
    near: "M356,145 A13,13 0 1 1 355.99,145 Z",
    far: "M390.8,146 A9.2,11.4 0 1 1 390.79,146 Z",
    bridge: `<path d="M369.2,153.6 C371.8,149.4 378.6,149.2 381.4,153.4" fill="none" stroke="#3E454C" stroke-width="2.6" stroke-linecap="round"/>`,
    arm: "M343.2,154 L311,140.6",
    frame: "#3E454C", frameDark: "#1E2328",
    lens: (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE0EA"/><stop offset="1" stop-color="#E6F3F6"/></linearGradient>`,
    lensOpacity: 0.42,
    glints: `<path d="M346.4,156.6 C347.2,152 350.4,148.8 354.8,148.2" fill="none" stroke="#FFFFFF" stroke-linecap="round" opacity=".9" stroke-width="2.2"/>`
      + `<path d="M384.6,155.4 C385,151.8 386.8,149.4 389.6,149" fill="none" stroke="#FFFFFF" stroke-linecap="round" opacity=".9" stroke-width="1.7"/>`,
  },
};

export const GLASSES = Object.fromEntries(Object.entries(STYLES).map(([k, s]) => [k, { name: s.name }]));

export function glassesSvg(key) {
  const s = STYLES[key];
  const id = `gl-${key}-${++n}`;
  const st = "";
  const halo = (d, w) => `<path d="${d}" fill="none" stroke="var(--paper-c)" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const lensPath = (d) => `<path d="${d}" fill="url(#${id})" fill-opacity="${s.lensOpacity}"/>`;
  const rim = (d, w) => `<path d="${d}" fill="none" stroke="${s.frame}" stroke-width="${w}" stroke-linejoin="round"/>`;
  // Far side first, so the near lens and the bridge lie over it.
  let out = `<defs>${s.lens(id)}</defs>${st}`;
  out += `<path d="${s.arm}" stroke="var(--paper-c)" stroke-width="7" stroke-linecap="round"/>`;
  out += halo(s.far, 7) + lensPath(s.far) + rim(s.far, 2.2);
  out += browOver(id + "c");
  out += `<path d="${s.bridge.match(/d="([^"]+)"/)[1]}" stroke="var(--paper-c)" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  out += halo(s.near, 8) + lensPath(s.near) + rim(s.near, 2.6);
  out += s.bridge;
  out += `<path d="${s.arm}" stroke="${s.frame}" stroke-width="2.8" stroke-linecap="round"/>`;
  out += s.glints;
  return out;
}
