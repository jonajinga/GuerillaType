/* The craft, the people, and the things of the second chapter of Off the
   Earth, On the Moon: told as distances (solid.mjs), like those of the first
   (models.mjs). Read from the agency's own accounts and drawn by eye; nothing
   is to scale, and the people are figures and not likenesses. */
import { put, ball, egg, rod, drum, box, hoop, join, cut, frame, fbm, noise, clamp, mix, smooth, SPACE_LIGHT, FIELD_LIGHT } from "./solid.mjs";
import { S, figure, lander, person, at } from "./models.mjs";
const { hypot, abs, max, min, sin, cos, PI, atan2, floor } = Math;
const step = (v, n) => abs((((v * n) % 1) + 1) % 1 - 0.5);
/* The light on the Moon: one hard Sun, and a little from the ground. */
const MOON = (sun = [-0.8, 0.42, 0.5]) => ({ sun, bright: [3.0, 2.95, 2.8], below: [0.34, 0.33, 0.31], above: [0.015, 0.018, 0.03] });

/* A suit with its pack, gray with dust to the knees. */
const DUSTY = { ...S.suit, c: (X, Y, Z) => { const v = 0.8 + 0.12 * noise(X * 34, Y * 34, Z * 34) + 0.08 * noise(X * 5, Y * 5, Z * 5), k = smooth(-0.55, -1.35, Y + 0.3 * (noise(X * 4, Y * 4, Z * 4) - 0.5)) * 0.75; return [mix(v, 0.4, k), mix(v, 0.385, k), mix(v * 0.975, 0.36, k)]; } };
const man = (arms, legs, more = {}, tool = null) => (x, y, z) => { if (tool) tool(x, y, z); figure(x, y, z, { arms, legs, suit: DUSTY, chest: { ...S.dull, metal: 0.2, c: [0.5, 0.51, 0.53] }, ...more }); put(box(x, y - 0.14, z + 0.42, 0.33, 0.5, 0.17, 0.06), { c: [0.83, 0.83, 0.8], rough: 0.95, bump: 0.05, fine: 6 }); put(box(x, y - 0.74, z + 0.4, 0.32, 0.1, 0.16, 0.04), { c: [0.74, 0.74, 0.71], rough: 0.9 }); for (const m of [-1, 1]) put(join(rod(x, y, z, m * 0.14, -0.1, 0.34, m * 0.33, -0.16, 0.2, 0.025), rod(x, y, z, m * 0.33, -0.16, 0.2, m * 0.3, -0.1, -0.24, 0.025), 0.03), { c: [0.2, 0.28, 0.5], rough: 0.8 }); };
const STAND = [[-0.22, -0.98, 0.1, -0.26, -1.56, 0], [0.24, -0.98, 0.16, 0.3, -1.54, 0.04]];
const one = man([[-0.56, 0.0, 0.08, -0.62, -0.36, 0.34], [0.58, 0.02, 0.06, 0.6, -0.38, 0.28]], STAND), two = man([[-0.62, 0.2, 0.16, -0.72, 0.02, 0.52], [0.62, 0.22, 0.1, 0.9, 0.36, 0.3]], [[-0.24, -0.92, 0.34, -0.26, -1.46, 0.12], [0.24, -1.0, 0.02, 0.32, -1.5, -0.24]]);
export const pair = (x, y, z) => { if (x < 0.1) frame([-1.12, 0, 0], 0, 0.42, 0)(x, y, z, one); if (x > -0.3) frame([1.12, -0.02, -0.35], 0, -0.5, 0.05)(x, y, z, two); };
/* A golfer, with one hand, as the suit would not bend for two. */
export const golfer = (x, y, z) => { frame([0, 0, 0], 0.1, 0.55, 0.05)(x, y, z, man([[-0.5, -0.02, 0.24, -0.3, -0.42, 0.52], [0.56, 0.0, 0.2, 0.5, -0.4, 0.46]], STAND, {}, (X, Y, Z) => { put(rod(X, Y, Z, 0.44, -0.4, 0.44, 1.06, -1.5, 0.98, 0.024), S.steel); put(box(X - 1.12, Y + 1.54, Z - 1.02, 0.13, 0.07, 0.04, 0.015), S.steel); })); };
export const golfball = (x, y, z) => put(ball(x, y, z, 1) + 0.02 * smooth(0.6, 1, noise(x * 5, y * 5, z * 5)), S.white);
/* Arms out: what he dropped is drawn apart, so that it can fall. */
export const dropper = (x, y, z) => frame([0, 0, 0], 0, 0.06, 0)(x, y, z, man([[-0.62, 0.32, 0.18, -0.98, 0.42, 0.44], [0.62, 0.32, 0.18, 0.98, 0.42, 0.44]], STAND));
export const hammer = (x, y, z) => { put(rod(x, y, z, 0, -0.9, 0, 0, 0.75, 0, 0.055, 0.045), { ...S.steel, c: [0.86, 0.87, 0.9], rough: 0.5 }); put(box(x + 0.06, y - 0.86, z, 0.34, 0.11, 0.1, 0.03), { ...S.steel, c: [0.9, 0.91, 0.94] }); put(rod(x, y, z, 0, -0.9, 0, 0, -0.35, 0, 0.075), { ...S.dark, c: [0.5, 0.36, 0.22] }); };
export const feather = (x, y, z) => { const v = (y + 0.9) / 1.8, bend = 0.12 * sin(v * 2.4), X = x - bend, wide = 0.2 * Math.sqrt(clamp(v * 3.2)) * clamp((1 - v) * 2.4) ** 0.6; put(max(abs(X) - wide - 0.014 * sin((y - abs(X) * 0.9) * 60), abs(z + 0.1 * abs(X)) - 0.014, abs(y - 0.12) - 0.8) * 0.6, { c: (a, b) => { const k = step(b - abs(a) * 0.8, 3.4) > 0.3 ? 1 : 0.72; return [0.97 * k, 0.95 * k, 0.9 * k]; }, rough: 0.8 }); put(rod(x, y, z, 0, -1.05, 0, 0.12 * sin(2.3), 0.82, 0, 0.022, 0.008), S.line); };
/* One bent to the ground, with a scoop. */
export const finder = (x, y, z) => { frame([0, 0, 0], 0.16, -0.55, 0.0)(x, y, z, man([[-0.58, 0.04, 0.3, -0.62, -0.28, 0.66], [0.58, 0.16, 0.36, 0.44, 0.24, 0.84]], [[-0.22, -0.94, 0.26, -0.26, -1.5, 0.12], [0.24, -0.98, 0.02, 0.32, -1.5, -0.3]], {}, (X, Y, Z) => { put(rod(X, Y, Z, -0.62, -0.24, 0.62, -0.86, -1.42, 1.14, 0.024), S.steel); put(box(X + 0.9, Y + 1.5, Z - 1.18, 0.12, 0.05, 0.17, 0.02), S.steel); })); };

/* The ship that stayed up, along x: engine, body, and cone. */
function ship(x, y, z, broken = false) {
  const a = atan2(z, y), q = hypot(y, z), skin = { c: (X, Y, Z) => { const t = atan2(Z, Y), w = abs(((t * 3) / PI + 6.5) % 1 - 0.5) < 0.24 && X > -2.6 && X < -0.2; return step(X, 1.15) > 0.485 || abs(((t * 6) / PI + 12) % 1 - 0.5) > 0.485 ? [0.34, 0.35, 0.38] : w ? [0.86, 0.87, 0.86] : [0.6, 0.62, 0.66]; }, metal: 0.45, rough: 0.42 }, tile = { c: (X, Y, Z) => { const t = atan2(Z, Y); return step(X, 3.2) > 0.47 || abs(((t * 9) / PI + 18) % 1 - 0.5) > 0.475 ? [0.42, 0.44, 0.48] : [0.86, 0.88, 0.92]; }, metal: 0.9, rough: 0.26 };
  let body = drum(x, y, z, -2.9, 1.0, 1, 1, 0.02); if (broken) { const bay = max(abs(a - 0.62) - 0.42, abs(x + 0.95) - 1.75, 0.5 - q); body = cut(body, bay, 0.01); put(max(drum(x, y, z, -2.72, 0.82, 0.62, 0.62), abs(a - 0.62) - 0.5), S.dark); for (const [X, r, s] of [[-2.0, 0.26, S.mirror], [-1.3, 0.24, S.foil], [-0.55, 0.28, S.foil], [0.2, 0.24, S.dull]]) put(ball(x - X, y - cos(0.62) * 0.78, z - sin(0.62) * 0.78, r), s); for (let i = 0; i < 7; i++) { const u = noise(i * 3.1, 2, 5), v = noise(i * 5.3, 7, 1); put(rod(x, y, z, -2.4 + i * 0.42, cos(0.4) * 0.85, sin(0.4) * 0.85, -2.2 + i * 0.42 + u * 0.3, cos(0.5 + v * 0.4) * (1.0 + u * 0.22), sin(0.5 + v * 0.4) * (1.0 + u * 0.22), 0.02), S.gold); } }
  put(body, skin); put(drum(x, y, z, 1.02, 2.62, 0.99, 0.26, 0.03), tile); put(drum(x, y, z, 2.6, 2.86, 0.24, 0.2, 0.02), S.dull); put(drum(x, y, z, -3.06, -2.88, 0.94, 0.98, 0.01), S.dark);
  const bell = drum(x, y, z, -4.35, -3.0, 0.66, 0.22, 0.01), hole = drum(x, y, z, -4.5, -3.2, 0.63, 0.16, 0.01); put(cut(bell, hole, 0.01), { ...S.bronze, c: [0.34, 0.3, 0.28] });
  for (let i = 0; i < 4; i++) { const t = (i / 4) * 2 * PI + 0.35, u = y * cos(t) + z * sin(t), w = -y * sin(t) + z * cos(t); put(box(x - 0.35, u - 1.03, w, 0.2, 0.05, 0.14, 0.02), S.steel); for (const [p, r] of [[0.24, 0], [-0.24, 0], [0, 0.18], [0, -0.18]]) put(rod(x, u, w, 0.35 + p * 0.5, 1.1, r * 0.5, 0.35 + p * 1.5, 1.14, r * 1.5, 0.03, 0.065), S.dark); }
  put(rod(x, y, z, -2.7, 0.75, 0.6, -3.15, 1.45, 1.15, 0.03), S.steel); for (const [p, r] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) { const X = x + 3.2 + p, Y = y - 1.5 - r * 0.7, Z = z - 1.2 + r * 0.7; put(max(abs(hypot(X, Y, Z - 0.32) - 0.38) - 0.012, Z + 0.02) * 0.9, S.white); }
  for (const m of [-1, 1]) put(max(box(x - 1.9, y - 0.42, z - m * 0.32 - 0.12, 0.16, 0.2, 0.14, 0.03), drum(x, y, z, 1.02, 2.62, 1.0, 0.27, 0.03) - 0.012, -(drum(x, y, z, 1.02, 2.62, 0.97, 0.24, 0.03))), S.glass);
}
export const columbia = (x, y, z) => ship(x, y, z);
/* The two together after the tank failed: a side of the ship is gone. */
export const joined = (x, y, z) => { frame([-1.7, 0, 0])(x, y, z, (a, b, c) => ship(a, b, c, true)); frame([2.55, 0, 0], 0.5, 0, PI / 2, 0.92)(x, y, z, lander); };

/* The tallest rocket, along y. */
export function saturn(x, y, z) {
  const q = hypot(x, z), t = atan2(z, x), quad = floor((t / PI) * 2 + 4.25) % 2, white = [0.9, 0.9, 0.88], black = [0.04, 0.04, 0.05];
  const skin = { c: (X, Y, Z) => { const k = floor((atan2(Z, X) / PI) * 2 + 4.25) % 2; return (Y < -7.6 && k) || (Y > -3.4 && Y < -2.4 && k) || (Y > 0.0 && Y < 1.15) && k || (Y > 6.0 && Y < 6.8 && k) ? black : step(Y, 0.9) > 0.49 ? [0.6, 0.6, 0.6] : white; }, rough: 0.5 };
  put(drum(y, x, z, -9.6, -1.2, 1, 1, 0.01), skin); put(drum(y, x, z, -1.2, 5.0, 1, 1, 0.01), skin); put(drum(y, x, z, 5.0, 6.0, 1.0, 0.66, 0.01), skin); put(drum(y, x, z, 6.0, 9.2, 0.66, 0.66, 0.01), skin); put(drum(y, x, z, 9.2, 11.0, 0.66, 0.39, 0.01), { c: white, rough: 0.5 }); put(drum(y, x, z, 11.0, 12.5, 0.39, 0.39, 0.01), { ...S.steel, metal: 0.4 }); put(drum(y, x, z, 12.5, 13.15, 0.4, 0.1, 0.02), { c: white, rough: 0.5 }); put(rod(x, y, z, 0, 13.6, 0, 0, 14.9, 0, 0.075), { c: white, rough: 0.6 }); for (let i = 0; i < 4; i++) { const a = (i / 4) * 2 * PI + 0.4; put(rod(x, y, z, cos(a) * 0.17, 12.95, sin(a) * 0.17, cos(a) * 0.06, 13.8, sin(a) * 0.06, 0.018), S.dull); }
  for (const v of [-4.4, -1.2, 1.2, 5.0]) put(hoop(y - v, x, z, 1.004, 0.02), S.dull); for (let i = 0; i < 4; i++) { const a = (i / 4) * 2 * PI + 0.5, u = x * cos(a) + z * sin(a), w = -x * sin(a) + z * cos(a); put(max(abs(w) - 0.05, u - 1.95 + smooth(-9.4, -8.0, y) * 0.9, -(y + 9.7), y + 8.0, 0.7 - u) * 0.8, { c: white, rough: 0.6 }); put(drum(y, x - cos(a) * 0.86, z - sin(a) * 0.86, -9.9, -8.3, 0.42, 0.1, 0.02), { c: white, rough: 0.5 }); put(drum(y, x - cos(a) * 0.62, z - sin(a) * 0.62, -10.3, -9.5, 0.34, 0.18, 0.01), S.dark); }
}

/* Four round tanks on a frame, a stage above, and a ball that came home. */
export function luna(x, y, z) {
  const foil = { ...S.foil, c: (X, Y, Z) => { const k = fbm(X * 3, Y * 3, Z * 3, 3); return k > 0.5 ? [0.86, 0.84, 0.78] : [0.62, 0.61, 0.58]; } };
  for (const [a, b] of [[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62]]) { put(ball(x - a, y + 0.72, z - b, 0.5), S.steel); put(rod(x, y, z, a * 1.2, -0.7, b * 1.2, a * 2.5, -1.92, b * 2.5, 0.05), S.steel); put(rod(x, y, z, a * 1.35, -0.25, b * 1.35, a * 2.42, -1.86, b * 2.42, 0.028), S.dull); put(egg(x - a * 2.55, y + 1.97, z - b * 2.55, 0.34, 0.06, 0.34), S.dull); }
  put(box(x, y + 0.72, z, 0.78, 0.26, 0.78, 0.06), S.dark); put(drum(y, x, z, -0.3, 0.12, 0.92, 0.8, 0.03), foil); for (let i = 0; i < 3; i++) { const a = (i / 3) * 2 * PI + 0.4; put(ball(x - cos(a) * 0.42, y - 0.5, z - sin(a) * 0.42, 0.36), S.steel); put(rod(x, y, z, cos(a) * 0.62, 0.55, sin(a) * 0.62, cos(a) * 0.4, 1.25, sin(a) * 0.4, 0.025), S.dull); }
  put(drum(y, x, z, 0.75, 1.22, 0.42, 0.36, 0.03), S.white); put(ball(x, y - 1.58, z, 0.4), { ...S.bronze, c: [0.42, 0.33, 0.24], rough: 0.7 }); put(hoop(y - 1.34, x, z, 0.36, 0.035), S.steel); for (let i = 0; i < 4; i++) { const a = (i / 4) * 2 * PI; put(rod(x, y, z, cos(a) * 0.36, 1.2, sin(a) * 0.36, cos(a) * 1.02, 1.62, sin(a) * 1.02, 0.014), S.steel); }
  /* The arm with its drill, down in the dust. */
  put(rod(x, y, z, 0.8, 0.0, 0.7, 1.7, -0.5, 1.2, 0.045), S.steel); put(rod(x, y, z, 1.7, -0.32, 1.2, 1.72, -2.0, 1.22, 0.1, 0.07), S.white); put(ball(x - 1.7, y + 0.5, z - 1.2, 0.12), S.dull);
}
/* The rover that nobody rode: a tub on eight wheels, its lid thrown open. */
export function lunokhod(x, y, z) {
  const tub = { c: (X, Y, Z) => { const k = 0.85 + 0.3 * noise(X * 3, Y * 3, Z * 3); return [0.66 * k, 0.67 * k, 0.68 * k]; }, metal: 0.5, rough: 0.45, bump: 0.08, fine: 5 };
  put(max(drum(y, x, z, -0.42, 0.55, 0.72, 1.06, 0.06)), tub); put(hoop(y - 0.56, x, z, 1.06, 0.05), S.steel); put(drum(y, x, z, 0.54, 0.6, 1.0, 1.0, 0.01), S.dark);
  frame([0, 0.62, -1.08], 0.62, 0, 0)(x, y, z, (X, Y, Z) => { put(drum(Y, X, Z + 1.02, -0.04, 0.04, 1.04, 1.04, 0.03), { ...S.panel, c: (a, b, c) => (step(a, 3.4) > 0.46 || step(c, 3.4) > 0.46 ? [0.5, 0.52, 0.56] : [0.03, 0.055, 0.17]) }); });
  for (const m of [-1, 1]) for (let i = 0; i < 4; i++) { const wx = m * 0.98, wz = -0.98 + i * 0.65, X = x - wx, Y = y + 0.86, Z = z - wz, q = hypot(Y, Z), t = atan2(Z, Y); put(max(abs(q - 0.3) - 0.014, abs(X) - 0.12), { c: (a, b, c) => (step(atan2(c - wz, b + 0.86) / PI, 14) > 0.36 ? [0.72, 0.73, 0.76] : [0.3, 0.31, 0.33]), metal: 0.6, rough: 0.5 }); for (const s of [-0.12, 0.12]) put(hypot(q - 0.305, X - s) - 0.018, S.steel); for (let j = 0; j < 8; j++) { const a = (j / 8) * PI * 2 + i; put(rod(X, Y, Z, 0, 0, 0, 0, cos(a) * 0.3, sin(a) * 0.3, 0.011), S.steel); } put(ball(X, Y, Z, 0.075), S.dull); put(rod(x, y, z, wx, -0.86, wz, m * 0.5, -0.38, wz * 0.5, 0.045), S.dull); }
  for (const m of [-1, 1]) { put(drum(z, x - m * 0.24, y - 0.1, 0.8, 1.08, 0.13, 0.13, 0.02), S.dull); put(egg(x - m * 0.24, y - 0.1, z - 1.08, 0.095, 0.095, 0.05), S.glass); } put(rod(x, y, z, 0.62, 0.5, 0.55, 0.78, 1.5, 0.75, 0.028), S.steel); { const v = clamp((y - 1.5) / 0.75), a = v * 30, X = x - 0.79 - cos(a) * 0.1, Z = z - 0.76 - sin(a) * 0.1; put(max(hypot(X, Z) - 0.03, y - 2.25, 1.5 - y) * 0.35, S.gold); } put(rod(x, y, z, -0.6, 0.3, 0.75, -0.75, 0.95, 1.0, 0.022), S.steel); put(drum(y, x + 0.76, z - 1.02, 0.92, 1.28, 0.05, 0.2, 0.01), S.white);
}
/* The car, with a man at its stick. */
export function rover(x, y, z) {
  const mesh = (wz) => ({ c: (a, b, c) => { const t = atan2(c - wz, b + 0.72) / PI; return step(t + a * 0.6, 16) > 0.33 || step(t - a * 0.6, 16) > 0.33 ? [0.66, 0.67, 0.7] : [0.2, 0.2, 0.21]; }, metal: 0.5, rough: 0.55 }), alu = { ...S.steel, metal: 0.55, rough: 0.5 };
  for (const m of [-1, 1]) for (const wz of [-1.14, 1.14]) { const X = x - m * 0.92, Y = y + 0.72, Z = z - wz, q = hypot(Y, Z); put(join(hypot(max(q - 0.33, 0), X) - 0.12, abs(q - 0.33) + abs(X) * 0.4 - 0.1, 0.05), mesh(wz)); put(drum(X, Y, Z, -0.1, 0.1, 0.2, 0.2, 0.02), alu); put(max(abs(q - 0.52) - 0.012, abs(X) - 0.17, -(Y - 0.1)), { c: [0.72, 0.62, 0.46], rough: 0.7 }); put(rod(x, y, z, m * 0.8, -0.72, wz, m * 0.4, -0.5, wz * 0.8, 0.035), alu); }
  put(box(x, y + 0.5, z, 0.56, 0.05, 1.5, 0.03), alu); put(box(x, y + 0.4, z - 1.25, 0.5, 0.1, 0.3, 0.03), S.gold); put(box(x, y + 0.34, z + 1.35, 0.6, 0.16, 0.26, 0.03), { c: [0.75, 0.74, 0.7], rough: 0.8 });
  for (const m of [-1, 1]) { put(box(x - m * 0.42, y + 0.16, z + 0.12, 0.27, 0.025, 0.25, 0.015), { c: [0.8, 0.78, 0.72], rough: 0.9 }); frame([m * 0.42, 0.08, -0.4], -0.16, 0, 0)(x, y, z, (X, Y, Z) => put(box(X, Y, Z, 0.27, 0.27, 0.02, 0.015), { c: [0.8, 0.78, 0.72], rough: 0.9 })); }
  put(rod(x, y, z, 0, -0.45, 0.35, 0, 0.12, 0.42, 0.03), alu); put(box(x, y - 0.14, z - 0.46, 0.2, 0.13, 0.08, 0.02), S.dull); put(rod(x, y, z, 0.42, -0.4, 1.4, 0.42, 1.0, 1.45, 0.022), alu); frame([0.42, 1.06, 1.5], -0.5, 0.5, 0)(x, y, z, (X, Y, Z) => put(max(abs(hypot(X, Y - 0.62, Z) - 0.72) - 0.012, Y - 0.3) * 0.9, { c: [0.86, 0.74, 0.4], metal: 0.6, rough: 0.4 })); put(rod(x, y, z, -0.42, -0.4, 1.45, -0.42, 0.3, 1.5, 0.022), alu); put(box(x + 0.42, y - 0.38, z - 1.55, 0.1, 0.08, 0.15, 0.02), S.white);
  if (x < 0.4) frame([-0.42, 0.5, -0.04], 0, 0, 0, 0.72)(x, y, z, man([[-0.52, 0.02, 0.2, -0.42, -0.1, 0.62], [0.54, 0.02, 0.24, 0.42, -0.02, 0.66]], [[-0.22, -0.46, 0.66, -0.24, -1.12, 0.96], [0.22, -0.46, 0.66, 0.24, -1.12, 0.96]]));
}
/* The lander from its front, and the last man on the ladder. */
export const ladder = (x, y, z) => { lander(x, y, z); for (const m of [-1, 1]) put(rod(x, y, z, m * 0.17, -0.35, 1.2, m * 0.17, -1.5, 1.98, 0.02), S.steel); for (let i = 0; i < 7; i++) { const v = i / 6; put(rod(x, y, z, -0.17, mix(-0.42, -1.45, v), mix(1.25, 1.95, v), 0.17, mix(-0.42, -1.45, v), mix(1.25, 1.95, v), 0.014), S.steel); } if (z > 0.6) frame([0, -0.52, 1.72], 0.2, PI, 0, 0.36)(x, y, z, man([[-0.5, 0.4, 0.3, -0.42, 0.74, 0.46], [0.5, 0.24, 0.34, 0.42, 0.5, 0.52]], [[-0.22, -0.8, 0.42, -0.24, -1.4, 0.2], [0.22, -0.98, 0.14, 0.24, -1.62, 0.1]])); };

/* A small bare figure of metal, laid down, and the plaque behind it. */
export function memorial(x, y, z) {
  const a = { c: [0.76, 0.77, 0.79], metal: 0.85, rough: 0.36 }; frame([0.1, -0.62, 0.95], 0, 0.22, PI / 2 + 0.02)(x, y, z, (X, Y, Z) => { let d = egg(X, Y - 0.62, Z, 0.15, 0.17, 0.14); d = join(d, box(X, Y - 0.1, Z, 0.2, 0.34, 0.1, 0.09), 0.06); for (const m of [-1, 1]) { d = join(d, rod(X, Y, Z, m * 0.23, 0.32, 0, m * 0.26, -0.3, 0.02, 0.07, 0.055), 0.04); d = join(d, rod(X, Y, Z, m * 0.1, -0.2, 0, m * 0.11, -0.95, 0.01, 0.1, 0.075), 0.05); } put(d, a); });
  frame([0, 0.1, -0.35], -0.24, -0.12, 0)(x, y, z, (X, Y, Z) => put(box(X, Y, Z, 0.95, 0.68, 0.025, 0.02), { c: (p, q) => { const row = step(q, 6.2), on = noise(p * 16, floor(q * 6.2) * 3, 2), k = abs(X) < 0.78 && abs(Y) < 0.52 && row < 0.2 && on > 0.34 ? 0.2 : 0.8; return [k, k * 1.01, k * 1.04]; }, metal: 0.55, rough: 0.4 }));
}
/* Four people in a garden, for the snapshot that was left on the ground: two
   grown and two boys. snapshot.mjs makes the print. */
export const family = (x, y, z) => { const FAIR = [0.76, 0.5, 0.37], put1 = (X, Z, r, o) => { if (max(abs(x - X) - 0.5, abs(z - Z) - 0.5) < 0.2) frame([X, 0, Z], 0, r, 0)(x, y, z, (a, b, c) => person(a, b, c, { skin: FAIR, ...o })); else put(max(abs(x - X) - 0.45, abs(z - Z) - 0.45), S.dark); }, HANG = (s) => [[s * 0.255, 1.13, -0.03], [s * 0.26, 0.86, 0.06]];
  put1(-0.42, -0.1, 0.12, { side: 1, h: 1.02, top: [0.2, 0.3, 0.5], low: [0.3, 0.27, 0.22], hair: { c: [0.09, 0.055, 0.035], cut: "short" }, arms: [HANG(-1), [[0.36, 1.2, 0.08], [0.42, 0.98, 0.26]]], turn: [0.1, 0, 0] }); put1(0.44, -0.05, -0.14, { side: -1, h: 0.95, top: [0.7, 0.24, 0.2], low: [0.7, 0.24, 0.2], kind: "skirt", sleeve: 0.35, hair: { c: [0.14, 0.075, 0.04], cut: "bob" }, belt: [0.88, 0.85, 0.78], arms: [[[-0.36, 1.2, 0.08], [-0.42, 0.98, 0.26]], HANG(1)], turn: [-0.1, 0, 0.04] });
  put1(-0.12, 0.42, 0.06, { side: -1, h: 0.66, top: [0.8, 0.64, 0.2], low: [0.13, 0.2, 0.36], kind: "shorts", hair: { c: [0.36, 0.2, 0.09], cut: "short" }, arms: [HANG(-1), HANG(1)], turn: [0.08, 0, 0.05] }); put1(0.2, 0.46, -0.06, { side: 1, h: 0.55, top: [0.82, 0.82, 0.78], low: [0.42, 0.18, 0.12], kind: "shorts", hair: { c: [0.3, 0.17, 0.08], cut: "short" }, arms: [HANG(-1), HANG(1)], turn: [-0.1, 0, -0.05] }); };
/* A young tree of the sort that grew: a stem, boughs, and leaves in tufts. */
const BOUGH = Array.from({ length: 17 }, (_, i) => { const v = i / 17, a = i * 2.4, y = -0.9 + v * 2.3, r = (1.15 - v * 0.95) * (0.75 + 0.35 * noise(i * 3.7, 1, 2)); return [y, cos(a) * r, y + 0.28 + 0.25 * r, sin(a) * r, 0.42 - v * 0.18]; });
export function sapling(x, y, z) {
  put(rod(x, y, z, 0, -2.3, 0, 0.05, 1.4, 0, 0.085, 0.03) + 0.012 * (noise(x * 20, y * 5, z * 20) - 0.5), { c: [0.36, 0.25, 0.16], rough: 0.95 }); const leaf = { c: (X, Y, Z) => { const k = 0.6 + 0.8 * noise(X * 11, Y * 11, Z * 11); return [0.2 * k, 0.42 * k, 0.1 * k]; }, rough: 0.8, shine: 0.03 };
  for (const [a, bx, by, bz, r] of BOUGH) { put(rod(x, y, z, 0.02, a, 0, bx, by, bz, 0.034, 0.012), { c: [0.36, 0.25, 0.16], rough: 0.95 }); const d = ball(x - bx, y - by, z - bz, r); if (d < 0.25) { const n = noise(x * 9, y * 9, z * 9), m = noise(x * 21 + 3, y * 21, z * 21); put((d + 0.3 * (n - 0.35) + 0.12 * (m - 0.5)) * 0.55, leaf); } else put(d - 0.12, leaf); }
}
const STORM = { sun: [-0.4, 0.75, 0.5], bright: [1.0, 1.05, 1.15], below: [0.16, 0.17, 0.2], above: [0.34, 0.38, 0.46] };
const L = MOON(), R = MOON([0.78, 0.46, 0.5]);
export const TWO = {
  pair: [pair, at([1000, 760], [0.4, 0.2, 13], 0.33, L, [0, -0.28, 0])], columbia: [columbia, at([1300, 560], [-4.5, 2.6, 13], 0.66, SPACE_LIGHT, [-0.75, 0.15, 0])], joined: [joined, at([1400, 640], [3.8, 2.6, 17], 0.68, { ...SPACE_LIGHT, below: [0.16, 0.155, 0.15] }, [-0.3, 0.05, 0])], saturn: [saturn, { ...at([260, 1200], [5, -3, 36], 0.16, STORM, [0, 2.2, 0]), reach: 60 }],
  luna: [luna, at([820, 820], [3.4, 1.6, 12.5], 0.41, L, [0.1, -0.1, 0])], lunokhod: [lunokhod, at([1000, 900], [5.6, 2.9, 10.5], 0.385, L, [0, 0.42, 0])], sapling: [sapling, at([640, 900], [0, 0.6, 13], 0.26, FIELD_LIGHT, [0, -0.25, 0])], golfball: [golfball, at([60, 60], [0, 0, 9], 0.25, L)], golfer: [golfer, at([700, 820], [0.4, 0.3, 12], 0.27, L, [0.22, -0.26, 0])],
  rover: [rover, at([1100, 860], [-6.8, 2.2, 8.6], 0.4, R, [0, 0.12, 0.05])], dropper: [dropper, at([700, 820], [0.2, 0.2, 12], 0.25, R, [0, -0.28, 0])], hammer: [hammer, at([200, 420], [0.5, 0, 9], 0.11, R)], feather: [feather, at([170, 420], [0.3, 0, 9], 0.1, R, [0.03, -0.08, 0])], memorial: [memorial, at([900, 640], [0.6, 2.2, 7.5], 0.39, R, [0, -0.06, 0.1])],
  finder: [finder, at([780, 820], [-0.6, 0.4, 12], 0.28, L, [-0.3, -0.38, 0])], ladder: [ladder, at([1000, 900], [-3.2, 0.6, 12.5], 0.45, R, [0, -0.15, 0.4])],
};
