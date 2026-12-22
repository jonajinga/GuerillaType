/* The characters beside the mark's gorilla (plans/guerrilla-theme.md,
   "Characters"; plans/boards.md, "Characters"). Written by
   scripts/character-art.mjs from art/primates/draw.mjs and eyes.mjs; do
   not edit by hand, scripts/check-pictures.mjs fails if this drifts
   from the drawings.

   Each head is in the mark's 512 units, cut as the head picture, and
   wears the mark's own bandana path for path. Parts are [id, class, d]:
   class is ink, paper, hair (ink, or the orangutan's fixed warm color)
   or skin (always ink). eyeAt and mouthAt move the mark's expression
   lines onto the head ([dx, dy, scale]); a head with its own `eyes`
   draws them with characterEyes, for every one of the ten faces.

   Plain ESM with no imports and nothing of the browser, like picture.js
   beside it, which is the only file that reads it. */

/* The orangutan's hair: fixed like a bandana's color. */
export const WARM = "#B0521F";

export const CHARACTER_ART = Object.freeze({
  "female": {
    head: [
      ["body", "hair", "M200,226 C232,219 260,210 278,198 C290,189 295,178 294,166 C293,153 284,143 275,134 L276,117 C281,104 290,94 301,88 C312,82 324,80 336,80.5 C350,81.5 363,87 373,95 C380,101 386,106 390,112 C394,120 398,127 400.5,134 C402.5,140 403.5,146 404,153 L405.5,166 C407,175 409.5,183 410.5,191 C411.5,200 409.5,207 406.5,212 C400.5,222 392.5,229 382.5,233 C374.5,236 366,237 359,237 L358,246 C372,252 386,262 394,277 C399,288 401,300 401,312 V330 H130 V240 C146,234 172,230 200,226 Z"],
      ["ear", "paper", "M315,140.98 C315,140.98 312.16,138.55 310.46,137.92 C309.33,137.52 307.84,137.43 306.81,138.01 C305.37,138.82 303.8,140.17 303.66,141.83 C303.16,147.23 305.01,157.99 305.01,157.99 C305.01,157.99 299.07,152.86 298.17,149.26 C297,144.63 296.19,138.69 299.16,134.91 C301.77,131.62 307.58,130.95 311.49,132.43 C314.37,133.56 315,140.98 315,140.98 Z"],
    ],
    face: [
      ["brow", "paper", "M340,155 C340,146 346,138 355,137.5 C363,137.5 370,140 377,143 C384,142 391,141 395,143 C396.5,145.5 397,147.5 397,150 L392,147 L388,149 L385,150.5 L382,149 L378,150.5 L374,149 C366,145 358,144 352,145.5 C346,147 342,151 340,155 Z"],
      ["cheek", "paper", "M335,164 C339,160 344,157 351,156 C357,156 362,157 366,158.5 C361,160 358,161 355,162.5 C349,163 342,163.5 335,164 Z"],
      ["muzzle", "paper", "M339,180 C340,176 342,173 344,172 C349,168 354,166 357,163 L365,161.5 L378,160.5 L384,163.5 L390,162 L396,162 C398.5,165 399.5,170 399.5,175 C402,180 403.5,186 403.5,191 C403.5,204 395,216 381,221 C376,222.5 369,222.5 364,220.5 C351,216 341,205 339,193 C338.5,188 338.5,184 339,180 Z"],
      ["nose", "ink", "M366,158.5 C362.5,164 362.5,171.5 368,177 L372.5,177 C369,171.5 368,166 371,160 Z"],
      ["nostril-left", "ink", "M374,167 C375,164.5 379.5,165 382.5,167.5 C385.5,170 385.5,173.5 383.5,174 C380.5,174 377,171.5 375,169.5 C374,168.5 374,168 374,167 Z"],
      ["nostril-right", "ink", "M389.5,169 C389.5,166 392.5,165.5 395,166.5 C397.5,168 399,171 398.5,174.5 C396,173.5 392.5,172.5 391,171.5 C390,171 389.5,170 389.5,169 Z"],
      ["crease", "ink", "M388.5,179.5 L391,179.5 L394,188.5 L392,188.5 Z"],
    ],
    eyeAt: [0,0.5,1], mouthAt: [-1.5,-2.5,0.92],
    eyes: null,
    warm: false,
  },
  "female-tuft": {
    head: [
      ["body", "hair", "M200,226 C232,219 260,210 278,198 C290,189 295,178 294,166 C293,153 284,143 275,134 L276,117 C281,104 290,94 301,88 C312,82 324,80 336,80.5 C350,81.5 363,87 373,95 C380,101 386,106 390,112 C394,120 398,127 400.5,134 C402.5,140 403.5,146 404,153 L405.5,166 C407,175 409.5,183 410.5,191 C411.5,200 409.5,207 406.5,212 C400.5,222 392.5,229 382.5,233 C374.5,236 366,237 359,237 L358,246 C372,252 386,262 394,277 C399,288 401,300 401,312 V330 H130 V240 C146,234 172,230 200,226 Z"],
      ["ear", "paper", "M315,140.98 C315,140.98 312.16,138.55 310.46,137.92 C309.33,137.52 307.84,137.43 306.81,138.01 C305.37,138.82 303.8,140.17 303.66,141.83 C303.16,147.23 305.01,157.99 305.01,157.99 C305.01,157.99 299.07,152.86 298.17,149.26 C297,144.63 296.19,138.69 299.16,134.91 C301.77,131.62 307.58,130.95 311.49,132.43 C314.37,133.56 315,140.98 315,140.98 Z"],
      ["tuft", "hair", "M316,86 C315,79 317,72 323,68 C325,73 327,76 330,78 C331,72 335,68 341,66 C339,71 339,76 341,81 C344,78 348,77 352,78 C348,81 346,85 346,89 Z"],
    ],
    face: [
      ["brow", "paper", "M340,155 C340,146 346,138 355,137.5 C363,137.5 370,140 377,143 C384,142 391,141 395,143 C396.5,145.5 397,147.5 397,150 L392,147 L388,149 L385,150.5 L382,149 L378,150.5 L374,149 C366,145 358,144 352,145.5 C346,147 342,151 340,155 Z"],
      ["cheek", "paper", "M335,164 C339,160 344,157 351,156 C357,156 362,157 366,158.5 C361,160 358,161 355,162.5 C349,163 342,163.5 335,164 Z"],
      ["muzzle", "paper", "M339,180 C340,176 342,173 344,172 C349,168 354,166 357,163 L365,161.5 L378,160.5 L384,163.5 L390,162 L396,162 C398.5,165 399.5,170 399.5,175 C402,180 403.5,186 403.5,191 C403.5,204 395,216 381,221 C376,222.5 369,222.5 364,220.5 C351,216 341,205 339,193 C338.5,188 338.5,184 339,180 Z"],
      ["nose", "ink", "M366,158.5 C362.5,164 362.5,171.5 368,177 L372.5,177 C369,171.5 368,166 371,160 Z"],
      ["nostril-left", "ink", "M374,167 C375,164.5 379.5,165 382.5,167.5 C385.5,170 385.5,173.5 383.5,174 C380.5,174 377,171.5 375,169.5 C374,168.5 374,168 374,167 Z"],
      ["nostril-right", "ink", "M389.5,169 C389.5,166 392.5,165.5 395,166.5 C397.5,168 399,171 398.5,174.5 C396,173.5 392.5,172.5 391,171.5 C390,171 389.5,170 389.5,169 Z"],
      ["crease", "ink", "M388.5,179.5 L391,179.5 L394,188.5 L392,188.5 Z"],
    ],
    eyeAt: [0,0.5,1], mouthAt: [-1.5,-2.5,0.92],
    eyes: null,
    warm: false,
  },
  "orangutan": {
    head: [
      ["body", "hair", "M150,330 V272 C188,266 220,260 244,252 C240.7,225.84 268.6,198.84 298,192 C287.82,191.42 272.52,197.72 264,206 C265.08,188.52 281.28,168.72 300,162 C287.82,160.46 268.92,166.76 258,176 C261.3,158.44 280.2,140.44 300,136 C289.3,133.94 272.2,138.44 262,146 C265.18,134.6 278.68,123.8 292,122 C290.23,119.92 286.18,118.12 283,118 C285,108 291,96 300,89 C299,82 296,76 291,72 C299,73 305,77 309,83 C310,76 312,70 318,66 C318,72 320,77 323,81 C326,75 331,71 338,69 C335,74 335,79 336,83 C356,84 372,90 384,99 C392,110 396,120 397,130 C399,136 399.5,142 399,148 C400,156 403.5,163 408.5,171 C414.5,181 418,193 417.5,203 C417,213 412,220 404,225 C403.9,230.35 399.4,237.1 394,240 C393.94,236.28 391.24,230.88 388,228 C387.88,234.42 382.48,242.52 376,246 C376.06,242.03 373.36,236.18 370,233 C369.22,239.49 362.92,247.14 356,250 C356.44,246.52 354.64,241.12 352,238 C351.06,244.24 344.76,251.44 338,254 L340,330 Z"],
      ["skin", "skin", "M356,126 C374,123 388,124 395,129 C397,136 397.5,142 397,148 C398,157 401.5,164 406.5,172 C412,182 415.5,193 415,203 C414.5,212 410,219 402,223 C388,230 366,230 352,221 C341,206 337,188 338,170 C339,152 345,136 356,126 Z"],
    ],
    face: [
      ["brow", "paper", "M364,143 C370,137 378,134.5 386,134.5 C392,134.5 396,136.5 397.5,139.5 L397,144 C392,141.5 384,141 377,142 C372,142.8 368,143.6 364,143 Z"],
      ["muzzle", "paper", "M347,192 C347,177 355,166 368,163 C376,161.5 386,161 394,161.5 C399,162 402,164.5 404.5,168.5 C408.5,176 411,184 411.5,193 C412,206 404,217 391,221 C381,224 368,223 358,217 C351,211 347,202 347,192 Z"],
      ["nostril-left", "ink", "M382,167.5 C384.5,165.6 389,165.6 391.5,167.4 C390,170 384.6,170.4 382,167.5 Z"],
      ["nostril-right", "ink", "M395.6,167.4 C397.6,166 400.6,166.2 402.4,167.8 C401,170.2 397.4,170.2 395.6,167.4 Z"],
    ],
    eyeAt: [-2,-2,1.15], mouthAt: [1,4,0.92],
    eyes: [{"cx":365.48,"cy":152,"w":14.4,"ht":4.58,"hb":3.69,"r":2.51,"ground":"ink","lid":0.2,"tilt":-5,"stroke":3.2,"lidLine":2.2},{"cx":390,"cy":151.8,"w":15.75,"ht":5.01,"hb":4.04,"r":2.75,"ground":"ink","lid":0.2,"tilt":-5,"stroke":3.4,"lidLine":2.3}],
    warm: true,
  },
  "orangutan-pads": {
    head: [
      ["body", "hair", "M150,330 V272 C188,266 220,260 244,252 C240.7,225.84 268.6,198.84 298,192 C287.82,191.42 272.52,197.72 264,206 C265.08,188.52 281.28,168.72 300,162 C287.82,160.46 268.92,166.76 258,176 C261.3,158.44 280.2,140.44 300,136 C289.3,133.94 272.2,138.44 262,146 C265.18,134.6 278.68,123.8 292,122 C290.23,119.92 286.18,118.12 283,118 C285,108 291,96 300,89 C299,82 296,76 291,72 C299,73 305,77 309,83 C310,76 312,70 318,66 C318,72 320,77 323,81 C326,75 331,71 338,69 C335,74 335,79 336,83 C356,84 372,90 384,99 C392,108 398,114 405,117 C415,122 421,132 421.5,145 C422,156 417,163 410,167 C415,177 418.5,189 418,200 C417.5,211 412.5,219 404,225 C403.9,230.35 399.4,237.1 394,240 C393.94,236.28 391.24,230.88 388,228 C387.88,234.42 382.48,242.52 376,246 C376.06,242.03 373.36,236.18 370,233 C369.22,239.49 362.92,247.14 356,250 C356.44,246.52 354.64,241.12 352,238 C351.06,244.24 344.76,251.44 338,254 L340,330 Z"],
      ["skin", "skin", "M352,121 C372,117 392,116 405,119 C415,124 419,133 419,145 C419,155 415,161 408,166 C413,176 416,188 415.5,199 C415,210 410,218 401,223 C388,231 365,231 350,222 C338,206 334,186 334,166 C334,147 340,131 352,121 Z"],
      ["flange", "paper", "M348,120 C326,124 309,144 308,170 C307,198 322,220 344,232 C337,216 333,196 333.5,174 C334,152 338,134 348,120 Z"],
    ],
    face: [
      ["brow", "paper", "M364,143 C370,137 378,134.5 386,134.5 C392,134.5 396,136.5 397.5,139.5 L397,144 C392,141.5 384,141 377,142 C372,142.8 368,143.6 364,143 Z"],
      ["muzzle", "paper", "M347,192 C347,177 355,166 368,163 C376,161.5 386,161 394,161.5 C399,162 402,164.5 404.5,168.5 C408.5,176 411,184 411.5,193 C412,206 404,217 391,221 C381,224 368,223 358,217 C351,211 347,202 347,192 Z"],
      ["nostril-left", "ink", "M382,167.5 C384.5,165.6 389,165.6 391.5,167.4 C390,170 384.6,170.4 382,167.5 Z"],
      ["nostril-right", "ink", "M395.6,167.4 C397.6,166 400.6,166.2 402.4,167.8 C401,170.2 397.4,170.2 395.6,167.4 Z"],
    ],
    eyeAt: [-2,-2,1.15], mouthAt: [1,4,0.92],
    eyes: [{"cx":365.48,"cy":152,"w":14.4,"ht":4.58,"hb":3.69,"r":2.51,"ground":"ink","lid":0.2,"tilt":-5,"stroke":3.2,"lidLine":2.2},{"cx":390,"cy":151.8,"w":15.75,"ht":5.01,"hb":4.04,"r":2.75,"ground":"ink","lid":0.2,"tilt":-5,"stroke":3.4,"lidLine":2.3}],
    warm: true,
  },
  "chimpanzee": {
    head: [
      ["body", "hair", "M150,330 V258 C198,250 236,236 258,218 C274,205 284,194 290,182 C294,168 293,150 292,130 C289,110 296,94 310,87 C324,80 342,79 357,83 C371,87 383,97 392,110 C398,118 404,125 407,131 C409,136 408,141 403,144 C399,147 397,152 398,158 C401,164 407,170 412,176 C417,183 420,191 419.5,198 C419,205 416,210 411,214 C406,219 399,223 392,226 C383,230 373,233 364,234 L360,246 C370,256 378,270 382,290 L382,330 Z"],
      ["ear", "hair", "M300,128 C314,128 323,141 322,158 C321,176 311,188 297,188 C283,188 273,176 274,158 C275,140 286,128 300,128 Z"],
      ["ear-inner", "paper", "M299,135.5 C309,135.5 315.5,145 315,158 C314.5,171 307.5,180.5 298,180.5 C288.5,180.5 281,171 281.5,158 C282,145 289,135.5 299,135.5 Z"],
      ["ear-fold", "ink", "M305,147 C300,143 293,145 290,151 C287,158 289,167 295,171 C292,165 292,157 295,152 C297,149 301,148 305,147 Z"],
    ],
    face: [
      ["brow", "paper", "M338,152 C338,141 347,133 360,131 C374,129 391,128.5 402,131 C404,134.5 403.5,138.5 400,141.5 C391,140.5 383,140.5 375,142 C362,144 348,147.5 338,152 Z"],
      ["mask", "paper", "M336,180 C335,166 338,156 346,152 C356,149.5 368,148 380,147.5 C387,147.3 392,147.5 395,148.5 C394,152.5 394,157 396,161 C399,165.5 404,170.5 408,175.5 C413.5,182 413.5,190 413,197 C412.5,204 409,209.5 403.5,213.5 C397,218 389.5,220.5 381,221 C366,222.5 350,214 342,202 C338,195 336,188 336,180 Z"],
      ["nostril-left", "ink", "M388,170 C389,167.5 393,167 395.5,169 C396.5,171 394.5,173 391.5,173 C389.5,173 388,172 388,170 Z"],
      ["nostril-right", "ink", "M400,169.5 C401,167.5 404,167.5 405.5,169.5 C406,171.5 404.5,173 402.5,173 C401,173 400,171.5 400,169.5 Z"],
    ],
    eyeAt: [-1,0,1.2], mouthAt: [2,7,0.95],
    eyes: [{"cx":362.76,"cy":154.8,"w":13.28,"ht":4.11,"hb":3.43,"r":2.57,"ground":"paper","tilt":-4,"stroke":3.2,"crease":true},{"cx":387.4,"cy":154.6,"w":14.4,"ht":4.46,"hb":3.72,"r":2.79,"ground":"paper","tilt":-4,"stroke":3.4}],
    warm: false,
  },
});

const f = (n) => +(+n).toFixed(2);

/* The eyes, from art/primates/eyes.mjs. */
/* What each of the ten faces does to the eye. lid: how far down the
   lid comes, 0 at the top of the almond and 1 at the bottom, at the
   back corner (l) and the front corner (r), added to the head's own
   resting lid. */
const STATE = {
  original: { kind: "open", l: 0, r: 0 },
  grin: { kind: "open", l: 0.05, r: 0.05 },
  determined: { kind: "open", l: 0.12, r: 0.52 },
  skeptical: { kind: "open", l: 0.46, r: 0.4, flat: true },
  sleepy: { kind: "open", l: 0.64, r: 0.64, noGlint: true },
  tired: { kind: "open", l: 0.6, r: 0.46, noGlint: true },
  surprised: { kind: "round" },
  wink: { kind: "wink" },
  calm: { kind: "calm" },
  proud: { kind: "proud" },
};

const almond = (cx, cy, w, ht, hb) => {
  const xl = cx - w / 2, xr = cx + w / 2, kt = ht / 0.75, kb = hb / 0.75;
  return `M${f(xl)},${f(cy)} C${f(xl + w * 0.22)},${f(cy - kt)} ${f(xr - w * 0.22)},${f(cy - kt)} ${f(xr)},${f(cy)} `
    + `C${f(xr - w * 0.22)},${f(cy + kb)} ${f(xl + w * 0.22)},${f(cy + kb)} ${f(xl)},${f(cy)} Z`;
};
const ellipse = (cx, cy, rx, ry) => `M${f(cx - rx)},${f(cy)} a${f(rx)},${f(ry)} 0 1 0 ${f(2 * rx)},0 a${f(rx)},${f(ry)} 0 1 0 ${f(-2 * rx)},0 Z`;
const circle = (cx, cy, r) => `M${f(cx - r)},${f(cy)} a${f(r)},${f(r)} 0 1 0 ${f(2 * r)},0 a${f(r)},${f(r)} 0 1 0 ${f(-2 * r)},0 Z`;

/* spec: cx, cy, w, ht, hb (the almond), r (iris), ground "ink" or
   "paper", tilt (degrees), lid (resting lid), stroke (closed eye width),
   crease (an upper-lid fold above the eye, paper ground only).
   F: { ink, paper } fills. Returns SVG for one eye. */
export function eyeSvg(spec, face, seed, F) {
  const st = STATE[face] || STATE.original;
  const { cx, cy, w, ht, hb, r, ground } = spec;
  const fg = ground === "ink" ? F.paper : F.ink; // the eye's own lines
  const sw = spec.stroke || 3.2;
  const line = (d, width = sw) => `<path d="${d}" fill="none" stroke="${fg}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let s = "";
  const xl = cx - w / 2, xr = cx + w / 2;
  if (st.kind === "wink") {
    // squeezed shut: a chevron pointing back, as in the mark's wink
    s += line(`M${f(xr + 0.5)},${f(cy - ht - 0.6)} L${f(xl + 1)},${f(cy)} L${f(xr + 0.5)},${f(cy + hb + 0.6)}`);
    if (ground === "paper") s += line(`M${f(xl + 3)},${f(cy - ht - 4.4)} C${f(cx)},${f(cy - ht - 6.4)} ${f(xr - 1)},${f(cy - ht - 5.8)} ${f(xr + 2)},${f(cy - ht - 3.4)}`, 1.8);
  } else if (st.kind === "calm" || st.kind === "proud") {
    // closed at rest (bowing down) or closed in a happy curve (bowing up)
    const k = st.kind === "calm" ? hb * 1.5 : -ht * 1.3;
    const y0 = st.kind === "calm" ? cy - 0.5 : cy + 2.4;
    s += line(`M${f(xl)},${f(y0)} C${f(xl + w * 0.3)},${f(y0 + k)} ${f(xr - w * 0.3)},${f(y0 + k)} ${f(xr)},${f(y0 - 0.6)}`);
    if (ground === "paper") s += line(`M${f(xl + 2)},${f(cy - ht - 3.6)} C${f(cx)},${f(cy - ht - 5.6)} ${f(xr - 1)},${f(cy - ht - 5)} ${f(xr + 1.5)},${f(cy - ht - 2.6)}`, 1.8);
  } else {
    const round = st.kind === "round";
    const R = (ht + hb) * 0.78;
    const RX = Math.min(R, w * 0.56); // a far eye stays narrow, turned away
    const shape = round ? ellipse(cx, cy - 0.4, RX, R) : almond(cx, cy, w, ht, hb);
    const top = round ? cy - 0.4 - R : cy - ht, span = round ? 2 * R : ht + hb;
    const lidL = round ? 0 : (spec.lid || 0) + st.l, lidR = round ? 0 : (spec.lid || 0) + st.r;
    const yl = top + lidL * span, yr = top + lidR * span;
    const id = `eye-${seed}`;
    const clip = `<clipPath id="${id}"><path d="M${f(xl - 8)},${f(yl - (yr - yl) * 0.3)} L${f(xr + 8)},${f(yr + (yr - yl) * 0.3)} L${f(xr + 8)},${f(cy + 20)} L${f(xl - 8)},${f(cy + 20)} Z"/></clipPath>`;
    if (ground === "paper") {
      // the ink rim, heavy at the top: the upper lid
      const k = spec.rim ?? 1;
      const rim = round ? ellipse(cx, cy - 0.9, RX + 2.2 * k, R + 2.2 * k) : almond(cx - 0.2, cy - 0.2, w + 4.4 * k, ht + 3.4 * k, hb + 1.5 * k);
      s += `<path d="${rim}" fill="${F.ink}"/>`;
      if (spec.crease) s += line(`M${f(xl + 1)},${f(top - 4.8)} C${f(cx - 2)},${f(top - 7.4)} ${f(xr - 2)},${f(top - 7)} ${f(xr + 2.4)},${f(top - 3.8)}`, 1.8);
    }
    const ir = round ? Math.min(r * 0.82, RX * 0.6) : r;
    const ix = round ? cx + 0.4 : cx + w * 0.2, iy = round ? cy - 0.4 : cy + (hb - ht) * 0.25 + 0.2;
    s += `<g clip-path="url(#${id})"><path d="${shape}" fill="${F.paper}"/><path d="${circle(ix, iy, ir)}" fill="${F.ink}"/></g>`;
    if (!st.noGlint && Math.max(lidL, lidR) < 0.5) s += `<path d="${circle(ix + ir * 0.34, iy - ir * 0.36, ir * 0.36)}" fill="${F.paper}"/>`;
    // on an ink ground a lowered lid needs its edge drawn, or the eye
    // reads as a broken sliver: a paper line along the lid
    if (ground === "ink" && !round && Math.max(st.l, st.r) > 0.3) {
      const lid = `${id}-lid`;
      s += `<clipPath id="${lid}"><path d="${almond(cx, cy, w + 4, ht + 2, hb + 2)}"/></clipPath>`
        + `<g clip-path="url(#${lid})"><path d="M${f(xl - 4)},${f(yl - (yr - yl) * 0.25)} L${f(xr + 4)},${f(yr + (yr - yl) * 0.25)}" stroke="${F.paper}" stroke-width="${spec.lidLine || 2}" stroke-linecap="round"/></g>`;
    }
    s = clip + s;
  }
  return spec.tilt ? `<g transform="rotate(${spec.tilt} ${cx} ${cy})">${s}</g>` : s;
}

/* Both eyes of a three-quarter face: the near eye, and the far eye past
   the bridge of the nose, narrower because it turns away. A wink closes
   only the near eye; every other face moves both. */
export function characterEyes(specs, face, seed, F) {
  const list = Array.isArray(specs) ? specs : [specs];
  return list.map((sp, k) => eyeSvg(sp, k > 0 && face === "wink" ? "original" : face, `${seed}-${k}`, F)).join("");
}
