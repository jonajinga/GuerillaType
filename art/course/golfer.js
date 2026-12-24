/* The player's own gorilla at golf (lib/og/figure.js for its head and what
   it wears), standing to the ball and seen from in front, so that the club
   swings in the plane of the picture and the ball flies to the right. In ink
   and paper, as the mascot always is, with the G board slung on its back.

   Its feet are at 0, 0 and it is about 150 units tall. */
import { figureSvgWith } from "../../lib/og/figure.js";
import { headOf, whoOf, furOf, bustOn, css, mix, TAU } from "./paint.js";

const D = Math.PI / 180;
export function makeGolfer({ L, own }) {
  const ink = css(L.paint("#17120f")), fur = furOf(own, L), paper = css(mix(L.paint("#f6efe0"), "#fff3dc", L.night ? 0.42 : 0.1)), rim = css(mix(L.paint("#8a5a3c"), "#ffb070", L.night ? 0.2 : 0.35));
  const make = (face, i, p) => figureSvgWith(own.headOf, { who: own.who, band: own.band, worn: own.worn, face, view: "front", crop: "bust", size: 460, ink: i, paper: p, seed: "golf" + face }).svg, head = (face) => headOf(make, face, ink, paper);
  make.id = "golf" + whoOf(own); for (const f of ["determined", "original", "grin", "surprised"]) head(f);
  /* q: 0 standing to the ball, 1 at the top of the swing. f: 0 at the
     strike, 1 at the end of it. */
  function pose(q, f) {
    const hand = f > 0 ? 90 - 104 * f : 90 + 112 * q, club = f > 0 ? 84 - 164 * f : 84 + 172 * q;
    const r = 50 + (f > 0 ? 15 * f : q * 12), cx = 0, cy = -98; return { hx: cx + Math.cos(hand * D) * r, hy: cy + Math.sin(hand * D) * r, club: club * D, turn: f > 0 ? f : -q };
  }
  function draw(g, x, y, s, { q = 0, f = 0, face = "determined", nod = 0, joy = 0, t = 0, reduced = false, glass = false } = {}) {
    const p = pose(q, f), tw = p.turn, breath = reduced ? 0 : Math.sin(t * 1.7) * 0.8, hop = joy && !reduced ? Math.abs(Math.sin(t * 7)) * 8 * joy : 0;
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = L.night ? "rgba(8,10,30,.4)" : "rgba(34,40,30,.34)"; g.beginPath(); g.ellipse(16, 1, 58, 7, 0, 0, TAU); g.fill();
    g.translate(0, -hop); g.lineCap = "round"; g.lineJoin = "round";
    const club = () => { const L1 = 50, ex = p.hx + Math.cos(p.club) * L1, ey = p.hy + Math.sin(p.club) * L1; g.strokeStyle = "#e9edf2"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(p.hx - Math.cos(p.club) * 9, p.hy - Math.sin(p.club) * 9); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = "#7a4a34"; g.lineWidth = 4; g.beginPath(); g.moveTo(p.hx - Math.cos(p.club) * 10, p.hy - Math.sin(p.club) * 10); g.lineTo(p.hx + Math.cos(p.club) * 7, p.hy + Math.sin(p.club) * 7); g.stroke(); g.save(); g.translate(ex, ey); g.rotate(p.club - Math.PI / 2); g.fillStyle = "#c63a2c"; g.beginPath(); g.moveTo(-3, -4); g.quadraticCurveTo(12, -6, 13, 1); g.quadraticCurveTo(11, 5, -3, 4); g.fill(); g.fillStyle = "#f6d9a8"; g.fillRect(-1, -3, 8, 1.8); g.restore(); };
    /* the board on its back, its corners showing past the shoulders */
    g.save(); g.translate(-2 + tw * 5, -92 + breath); g.rotate(-0.62 + tw * 0.12); g.fillStyle = paper; g.beginPath(); g.roundRect(-52, -13, 104, 28, 5); g.fill(); g.fillStyle = ink; for (const [a, b] of [[-46, -8], [-37, -8], [-46, 2], [-37, 2], [31, -8], [40, -8], [31, 2], [40, 2]]) { g.beginPath(); g.roundRect(a, b, 7, 7, 1.5); g.fill(); } g.restore();
    /* The club is always before the body, and the hands on it. */
    /* legs, feet, body */
    const lift = f > 0 ? f : 0; g.strokeStyle = fur; g.lineWidth = 21; g.beginPath(); g.moveTo(-14, -48); g.quadraticCurveTo(-30, -28 - lift * 4, -25 + lift * 10, -9 - lift * 5); g.moveTo(14, -48); g.quadraticCurveTo(31, -28, 25, -8); g.stroke();
    g.fillStyle = fur; g.beginPath(); g.ellipse(-29 + lift * 12, -5 - lift * 3, 15, 6.4, lift * 0.7, 0, TAU); g.fill(); g.beginPath(); g.ellipse(30, -5, 15, 6.4, 0, 0, TAU); g.fill(); g.strokeStyle = paper; g.lineWidth = 1.4; g.beginPath(); for (const a of [-37, -31, 26, 32, 38]) { const b = a < 0 ? lift * 12 : 0; g.moveTo(a + b, -7); g.lineTo(a + b, -2.4); } g.stroke();
    g.fillStyle = fur; g.beginPath(); g.moveTo(-34 + tw * 3, -112 + breath); g.bezierCurveTo(-47, -86, -40, -44, -21, -37); g.quadraticCurveTo(0, -31, 21, -37); g.bezierCurveTo(40, -44, 47, -86, 34 + tw * 3, -112 + breath); g.quadraticCurveTo(0, -126, -34 + tw * 3, -112 + breath); g.fill();
    /* the light of the low sun along one side */
    g.strokeStyle = rim; g.lineWidth = 1.8; g.beginPath(); g.moveTo(41, -90); g.quadraticCurveTo(43, -58, 27, -42); g.stroke();
    /* a chest line, the strap */
    g.strokeStyle = paper; g.lineWidth = 2.8; g.beginPath(); g.moveTo(-24 + tw * 4, -113 + breath); g.quadraticCurveTo(8 + tw * 4, -84, 25, -50); g.stroke();
    /* the head */
    const img = head(face) || head("determined"); if (img) { g.save(); g.translate(5 + tw * 5, -139 + breath + Math.abs(tw) * 1.4); g.rotate(nod + tw * 0.05); bustOn(g, img, 80); g.restore(); }
    if (glass) { const x = 5 + tw * 5, y = -141 + breath, a = g.createRadialGradient(x - 14, y - 18, 6, x, y, 54); a.addColorStop(0, "rgba(255,255,255,.34)"); a.addColorStop(0.5, "rgba(190,220,255,.1)"); a.addColorStop(1, "rgba(190,220,255,.26)"); g.fillStyle = a; g.beginPath(); g.arc(x, y, 53, 0, TAU); g.fill(); g.strokeStyle = "#eef2f8"; g.lineWidth = 2.6; g.stroke(); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 44, 3.5, 4.3); g.stroke(); }
    /* the arms, both to the grip */
    if (joy > 0.4) { g.strokeStyle = fur; g.lineWidth = 15; g.beginPath(); g.moveTo(-31, -103); g.quadraticCurveTo(-58, -112, -53, -152); g.stroke(); } else { g.strokeStyle = fur; g.lineWidth = 14; g.beginPath(); g.moveTo(-31 + tw * 6, -103 + breath); g.quadraticCurveTo((-31 + p.hx) / 2 - 17 + tw * 6, (-103 + p.hy) / 2 + 4, p.hx, p.hy); g.stroke(); }
    g.strokeStyle = fur; g.lineWidth = 14; g.beginPath(); g.moveTo(31 + tw * 6, -103 + breath); g.quadraticCurveTo((31 + p.hx) / 2 + 15 + tw * 5, (-103 + p.hy) / 2 + 5, p.hx + 1, p.hy + 1); g.stroke();
    g.strokeStyle = paper; g.lineWidth = 1.6; g.beginPath(); g.moveTo(26 + tw * 6, -95 + breath); g.quadraticCurveTo((31 + p.hx) / 2 + 7 + tw * 5, (-103 + p.hy) / 2 + 9, p.hx + 5, p.hy - 6); g.stroke();
    club();
    const gx = Math.cos(p.club) * 8, gy = Math.sin(p.club) * 8; for (const d of [1, 0]) { g.fillStyle = fur; g.beginPath(); g.arc(p.hx + gx * d, p.hy + gy * d, 8.8, 0, TAU); g.fill(); g.strokeStyle = paper; g.lineWidth = 1.1; g.stroke(); } g.strokeStyle = paper; g.lineWidth = 1.5; g.beginPath(); for (const a of [-4, 0, 4]) { g.moveTo(p.hx + a, p.hy - 1); g.lineTo(p.hx + a, p.hy + 5); } g.stroke();
    g.restore();
  }
  return { draw, pose };
}
