/* The keyboard in depth (plans/keyboards-free.md, release 7): the build as a
   solid thing, turned by hand in the light. It is drawn by the graphics card
   (WebGL 2) from the same keys, forms and colors as the flat drawing (viz/
   keyboard-geometry.js capsOf, keyboards/skin.js), with no library and nothing
   fetched, and only while its window is open and something moves. Where a
   browser cannot, openDepth() answers false and the flat drawing stands.

   What is drawn: the case, each cap with its base, its bevel, its shape (Low
   flat, Sculpted dished and tilted by its row, Round domed) and its letter, a
   mat, and one lamp with the shadow it casts. Wood has a grain, metal a brushed
   sheen, and clear plastic lets the light into its edge. */
import { capsOf, stageOf, PITCH_X, PITCH_Y, GAP } from "../viz/keyboard-geometry.js";

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 c; layout(location=3) in vec3 t;
uniform mat4 V,L; out vec3 P,N; out vec4 C; out vec3 T; out vec4 S;
void main(){P=p;N=n;C=c;T=t;S=L*vec4(p,1.);gl_Position=V*vec4(p,1.);}`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 P,N; in vec4 C; in vec3 T; in vec4 S; out vec4 O;
uniform vec3 E,D; uniform sampler2D A; uniform sampler2DShadow H; uniform vec3 G; uniform vec2 J;
float h(vec2 v){return fract(sin(dot(v,vec2(41.3,289.1)))*43758.5);}
float ns(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec3 n=normalize(N),v=normalize(E-P),l=normalize(D); vec3 b=C.rgb; int m=int(C.a+.5); float r=.55,k=.045;
  if(m==1){float g=ns(vec2(P.x*.02,P.y*.33)+ns(P.xy*.018)*3.);float f=ns(vec2(P.x*.11,P.y*2.3));b*=mix(.62,1.18,g)*mix(.9,1.06,f);r=.5;}
  if(m==2){float g=ns(vec2(P.x*.012,P.y*.85));n=normalize(n+vec3(0,(g-.5)*.07,0));r=.28;k=.6;}
  if(m==3){r=.12;k=.08;b=mix(b,vec3(1),.35*pow(1.-max(dot(n,v),0.),2.));}
  if(m==5){b*=mix(.93,1.05,h(floor(P.xy*1.3)));r=.95;k=.015;}
  if(T.z>.5&&abs(T.x)<.47&&abs(T.y)<.47){float i=floor(T.z-.5);vec2 g=vec2(mod(i,J.x),floor(i/J.x));float a=texture(A,(g+T.xy+.5)/J).r;vec3 ink=dot(b,vec3(.3,.59,.11))>.42?vec3(.05,.05,.04):vec3(.96);b=mix(b,ink,a);}
  vec3 q=S.xyz/S.w*.5+.5; float s=0.; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=texture(H,vec3(q.xy+vec2(x,y)/1400.,q.z-.0022)); s/=9.; if(any(lessThan(q.xy,vec2(.003)))||any(greaterThan(q.xy,vec2(.997)))||q.z>1.)s=1.;
  float d=max(dot(n,l),0.); vec3 hv=normalize(l+v); float a2=r*r*r*r, nh=max(dot(n,hv),0.), z=nh*nh*(a2-1.)+1.; float sp=a2/(3.14*z*z);
  vec3 F=mix(vec3(k),b,m==2?.8:0.); float fr=pow(1.-max(dot(n,v),0.),5.);
  vec3 rf=reflect(-v,n); float box=smoothstep(.55,.8,rf.z)*smoothstep(.9,.4,abs(rf.x+.25))*(1.-r); 
  vec3 amb=mix(vec3(.30,.29,.28),vec3(.62,.64,.68),n.z*.5+.5);
  vec3 o=b*(m==2?.45:1.)*(amb*.78+d*s*vec3(1.12,1.07,1.0)*.66)+(F+fr*.25)*(sp*s*d*.5+box*1.1);
  float far=smoothstep(900.,2200.,length(P.xy-G.xy)); 
  O=vec4(pow(mix(o,vec3(G.z),m==4?far:0.),vec3(1./1.12)),1.);}`;
const DV = `#version 300 es
layout(location=0) in vec3 p; uniform mat4 L; void main(){gl_Position=L*vec4(p,1.);}`;
const DF = `#version 300 es
precision mediump float; void main(){}`;

/* ---- small matrices, by columns ---- */
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const look = (e, at, up) => { const f = unit(sub(at, e)), s = unit(cross(f, up)), u = cross(s, f); return new Float32Array([s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, e), -dot(u, e), dot(f, e), 1]); };
const lens = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
const flat = (w, h, n, f) => new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);

/* ---- the shapes ---- */
const ARC = 5;
/* The outline of a rounded rectangle about the middle, one way round. */
function outline(w, h, r) {
  const out = [], R = Math.min(r, w / 2, h / 2);
  for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let i = 0; i <= ARC; i++) { const a = ((a0 + (90 * i) / ARC) * Math.PI) / 180; out.push([sx * (w / 2 - R) + R * Math.cos(a), sy * (h / 2 - R) + R * Math.sin(a), Math.cos(a), Math.sin(a)]); }
  return out;
}
/* A solid of rings, each { w, h, r, z, up } (up: how far its normal leans up),
   closed on top. `place` turns and moves it; `top` gives the lie of the top. */
function solid(out, rings, color, mat, place, face) {
  const lines = rings.map((g) => outline(g.w, g.h, g.r)), put = (x, y, z, nx, ny, nz, u = 0, v = 0, on = 0) => { const [X, Y, Z] = place(x, y, z), [NX, NY, NZ] = place(nx, ny, nz, true); out.push(X, Y, Z, NX, NY, NZ, color[0], color[1], color[2], mat, u, v, on); };
  const corner = (k, i) => { const g = rings[k], p = lines[k][i % lines[k].length], c = Math.sqrt(1 - g.up * g.up); put(p[0], p[1] + (g.dy || 0), g.z + (g.tilt ? g.tilt * p[1] : 0), p[2] * c, p[3] * c, g.up); };
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < lines[k].length; i++) { corner(k, i); corner(k, i + 1); corner(k + 1, i); corner(k + 1, i); corner(k, i + 1); corner(k + 1, i + 1); }
  /* The top, as rings toward the middle, so that a dish or a dome shades. */
  const g = rings[rings.length - 1], L = lines[lines.length - 1], S = 4, bend = (face && face.bend) || 0, pt = (i, s) => { const p = L[i % L.length], x = p[0] * s, y = p[1] * s, z = g.z + (g.tilt ? g.tilt * p[1] * s : 0) + bend * (1 - s * s), q = 2 * bend, nx = (q * x) / ((g.w / 2) ** 2), ny = (q * y) / ((g.h / 2) ** 2), l = Math.hypot(nx, ny, 1); put(x, y + (g.dy || 0), z, nx / l, ny / l, 1 / l, x / 62, -y / 62, face && face.text ? face.text : 0); };
  for (let s = 0; s < S; s++) for (let i = 0; i < L.length; i++) { const a = 1 - s / S, b = 1 - (s + 1) / S; pt(i, a); pt(i + 1, a); pt(i, b); pt(i, b); pt(i + 1, a); pt(i + 1, b); }
}
const hex = (c) => { const d = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); d.fillStyle = "#888"; d.fillStyle = c || "#888"; d.fillRect(0, 0, 1, 1); return [...d.getImageData(0, 0, 1, 1).data].slice(0, 3).map((x) => (x / 255) ** 1.12); };

/* `b`: { layout, look, colors: { a, m, s, x, case }, material, mat: a color or "",
   ground: 0 to 1 } in the page's own colors. `real` makes a key as deep as it is
   wide, as a real one is, and says where each piece begins, for keyboards/
   phone-model.js. */
export function model(b, real = false) {
  const PY = real ? PITCH_X : PITCH_Y, tall = PY / PITCH_Y, parts = [], part = (f) => { const from = out.length / 13; f(); parts.push({ from, to: out.length / 13 }); };
  const got = capsOf(b.layout, b.look), st = stageOf(b.layout, { ...b.look, stage: {} }), box = st.box, cx = box[0] + box[2] / 2, cy = (box[1] + box[3] / 2) * tall, out = [];
  const texts = [...new Set(got.caps.map((c) => (c.kind === "char" ? c.base : c.label) || ""))].filter(Boolean), cols = 12, cell = 128, atlas = document.createElement("canvas");
  atlas.width = cols * cell; atlas.height = Math.max(1, Math.ceil(texts.length / cols)) * cell;
  const g = atlas.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, atlas.width, atlas.height); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
  const rows = Math.max(1, Math.ceil(texts.length / cols)), at = new Map(texts.map((t, i) => { const x = (i % cols) * cell + cell / 2, y = Math.floor(i / cols) * cell + cell / 2; g.font = `600 ${t.length > 1 ? Math.min(30, 150 / t.length) : 52}px Inter, system-ui, sans-serif`; g.fillText(t, x, y); return [t, i + 1]; }));
  const spot = (x, y, turn, px, py) => { const a = (-(turn || 0) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), X = x - cx, Y = cy - y, PX = (px || 0) - cx, QY = cy - (py || 0) * tall, mx = turn ? PX + (X - PX) * c - (Y - QY) * s : X, my = turn ? QY + (X - PX) * s + (Y - QY) * c : Y; return (u, v, z, dir) => [(dir ? 0 : mx) + u * c - v * s, (dir ? 0 : my) + u * s + v * c, z]; };
  const kind = { plastic: 0, wood: 1, metal: 2, acrylic: 3 }[b.material] || 0, caseC = hex(b.colors.case);
  /* the desk, then the mat */
  if (!real) solid(out, [{ w: 6000, h: 6000, r: 2, z: -36, up: 0 }], [b.ground, b.ground, b.ground], 4, spot(cx, cy));
  if (b.mat && !real) solid(out, [{ w: box[2] + 220, h: box[3] + 170, r: 26, z: -36, up: 0 }, { w: box[2] + 220, h: box[3] + 170, r: 26, z: -31, up: 0.3 }, { w: box[2] + 214, h: box[3] + 164, r: 24, z: -29, up: 1 }], hex(b.mat), 5, spot(cx, cy));
  const shell = (x, y, w, h, r, rot, px, py) => part(() => solid(out, [{ w: w - 6, h: h - 6, r, z: -28, up: 0 }, { w, h, r, z: -22, up: 0 }, { w, h, r, z: 6, up: 0 }, { w: w - 3, h: h - 3, r: r - 1, z: 10, up: 0.7 }, { w: w - 8, h: h - 8, r: r - 3, z: 11.5, up: 1 }], caseC, kind, spot(x + w / 2, y + h / 2, rot, px, py)));
  if (st.shells) for (const c of st.shells) { const P = 27; shell(c.x * PITCH_X - P, c.y * PY - P, c.w * PITCH_X - GAP + 2 * P, c.h * PY - GAP + 2 * P, 20, c.rot, c.px, c.py); }
  else for (const c of st.cases) shell(c.x, c.y * tall, c.w, c.h * tall, 20);
  const prof = b.look.profile || "low";
  for (const c of got.caps) {
    const space = c.kind === "space", whole = !!b.look.board, w = c.w * PITCH_X - GAP, h = space && !whole ? 50 : c.h * PY - GAP, x = c.x * PITCH_X, y = c.y * PY + (space && !whole ? 6 : 0), row = Math.max(0, Math.min(5, Math.round(c.y)));
    const color = hex(c.kind === "char" ? b.colors.a : space ? b.colors.s : c.accent || c.id === "_enter" ? b.colors.x : c.pad ? b.colors.a : b.colors.m), round = c.round || b.look.round;
    const high = prof === "round" ? 33 : prof === "sculpted" ? 30 - Math.abs(row - 2.4) * 1.5 : 17, tilt = prof === "sculpted" ? (row - 2.4) * -0.05 : 0, inset = prof === "low" ? 7 : 15, r0 = round ? h / 2 : 7, r1 = round ? h / 2 : prof === "round" ? 17 : 8;
    const text = (c.kind === "char" ? c.base : c.label) || "", uv = at.get(text);
    part(() => solid(out, [{ w, h, r: r0, z: 13, up: 0 }, { w: w - 1, h: h - 1, r: r0, z: 17, up: 0.08 }, { w: w - inset, h: h - inset, r: r1, z: 13 + high - 2.5, up: 0.2, tilt, dy: 1.5 }, { w: w - inset - 4, h: h - inset - 4, r: Math.max(2, r1 - 2), z: 13 + high, up: 0.9, tilt, dy: 1.5 }], color, 0, spot(x + w / 2, y + h / 2, c.rot, c.px, c.py),
      { bend: prof === "round" ? 5 : prof === "sculpted" && !space ? -2.4 : 0, text: b.look.labels !== "blank" ? uv || 0 : 0 })); if (real) Object.assign(parts[parts.length - 1], { text: b.look.labels !== "blank" ? text : "", w, h });
  }
  return { data: new Float32Array(out), atlas, size: Math.max(box[2], box[3] * 1.9), grid: [cols, rows], parts };
}

/* ---- the window ---- */
export function mountDepth(canvas, b, { still = false } = {}) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false });
  if (!gl) return null;
  const M = model(b), prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); return p; };
  let main, dark; try { main = prog(VS, FS); dark = prog(DV, DF); } catch (e) { console.warn("[depth]", e); return null; }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, M.data, gl.STATIC_DRAW);
  [[0, 3, 0], [1, 3, 12], [2, 4, 24], [3, 3, 40]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 52, o); });
  const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, M.atlas); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  const SH = 2048, sh = gl.createTexture(), fb = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, sh); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SH, SH);
  for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sh, 0); gl.drawBuffers([gl.NONE]); gl.enable(gl.DEPTH_TEST);
  const count = M.data.length / 13, U = (p, n) => gl.getUniformLocation(p, n), R = M.size * 0.62;
  /* the lamp, above and behind the left shoulder */
  const D = unit([-0.5, 0.42, 0.78]), Lm = mul(flat(R, R, 1, R * 5), look(D.map((x) => x * R * 2.4), [0, 0, 0], [0, 1, 0]));
  gl.useProgram(dark); gl.uniformMatrix4fv(U(dark, "L"), false, Lm); gl.viewport(0, 0, SH, SH); gl.clear(gl.DEPTH_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, count); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.useProgram(main); gl.uniform1i(U(main, "A"), 0); gl.uniform1i(U(main, "H"), 1); gl.uniform3fv(U(main, "D"), D); gl.uniformMatrix4fv(U(main, "L"), false, Lm); gl.uniform3f(U(main, "G"), 0, 0, b.ground); gl.uniform2fv(U(main, "J"), M.grid);
  let turn = -0.42, tip = 0.72, vt = 0, vp = 0, raf = 0, over = false; const VU = U(main, "V"), EU = U(main, "E");
  function draw() {
    if (over) return;
    const dpr = Math.min(2, devicePixelRatio || 1), W = Math.max(1, Math.round(canvas.clientWidth * dpr)), H = Math.max(1, Math.round(canvas.clientHeight * dpr)); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const asp = W / H, far = (M.size * 1.18) / Math.min(1, asp * 0.62) , e = [Math.sin(turn) * Math.cos(tip) * far, -Math.cos(turn) * Math.cos(tip) * far, Math.sin(tip) * far];
    gl.viewport(0, 0, W, H); gl.clearColor(b.ground, b.ground, b.ground, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(VU, false, mul(lens(0.6, asp, far * 0.2, far * 4), look(e, [0, 0, 0], tip > 1.55 ? [Math.sin(-turn), Math.cos(turn), 0] : [0, 0, 1]))); gl.uniform3fv(EU, e); gl.drawArrays(gl.TRIANGLES, 0, count);
  }
  const set = (t, p) => { turn = t; tip = Math.max(0.16, Math.min(1.5, p)); };
  /* A turn goes on a little after the hand lets go. */
  function glide() { raf = 0; if (Math.abs(vt) + Math.abs(vp) < 0.0004) return; set(turn + vt, tip + vp); vt *= 0.93; vp *= 0.93; draw(); raf = requestAnimationFrame(glide); }
  let last = null; const c = new AbortController(), o = { signal: c.signal };
  canvas.addEventListener("pointerdown", (e) => { e.preventDefault(); canvas.focus(); last = [e.clientX, e.clientY]; vt = vp = 0; try { canvas.setPointerCapture(e.pointerId); } catch {} }, o);
  canvas.addEventListener("pointermove", (e) => { if (!last) return; vt = (last[0] - e.clientX) * 0.006; vp = (e.clientY - last[1]) * 0.006; last = [e.clientX, e.clientY]; set(turn + vt, tip + vp); if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); }, o);
  for (const t of ["pointerup", "pointercancel"]) canvas.addEventListener(t, () => { last = null; if (!still && !raf) raf = requestAnimationFrame(glide); }, o);
  canvas.addEventListener("keydown", (e) => { const k = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key]; if (k) { e.preventDefault(); set(turn + k[0], tip + k[1]); draw(); } }, o);
  const ro = new ResizeObserver(draw); ro.observe(canvas); draw();
  return { draw, view: (t, p) => { vt = vp = 0; set(t, p); draw(); }, close() { over = true; cancelAnimationFrame(raf); ro.disconnect(); c.abort(); const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } };
}
