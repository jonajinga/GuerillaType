/* The build as a model a phone can stand on a desk (plans/keyboards-free.md,
   release 10): the solid of keyboards/depth.js at its true size, in the two
   forms phones and 3D programs open. glb() is glTF, and usdz() is the one an
   iPhone or an iPad shows on the table in front of it. Both carry one picture,
   which holds the colors and the letters. Made here and sent nowhere. */
import { model } from "./depth.js";

const MM = 19.05 / 70, CELL = 1.6;          // millimeters to a drawing's unit; dots of the picture to a unit
const back = (x) => Math.round(255 * Math.pow(Math.max(0, x), 1 / 1.12));

/* Points, normals, places in the picture, and the picture. */
function mesh(b) {
  const M = model(b, true), n = M.data.length / 13, D = M.data, W = 2048, cells = []; let x = 0, y = 0, high = 0;
  for (const p of M.parts) {
    const w = p.text ? Math.ceil(p.w * CELL) + 4 : 12, h = p.text ? Math.ceil(p.h * CELL) + 4 : 12;
    if (x + w > W) { x = 0; y += high; high = 0; }
    cells.push({ x, y, w, h }); x += w; high = Math.max(high, h);
  }
  const H = 2 ** Math.ceil(Math.log2(y + high)), cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d"), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); g.textAlign = "center"; g.textBaseline = "middle";
  let low = Infinity; for (let i = 0; i < n; i++) low = Math.min(low, D[i * 13 + 2]);
  M.parts.forEach((p, k) => {
    const c = cells[k], o = p.from * 13, rgb = [D[o + 6], D[o + 7], D[o + 8]]; g.fillStyle = `rgb(${rgb.map(back).join()})`; g.fillRect(c.x, c.y, c.w, c.h);
    if (p.text) { g.fillStyle = 0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2] > 0.42 ? "#0d0d0a" : "#f5f5f5"; const size = (62 / 128) * CELL * (p.text.length > 1 ? Math.min(30, 150 / p.text.length) : 52); g.font = `600 ${size}px Inter, system-ui, sans-serif`; g.fillText(p.text, c.x + c.w / 2, c.y + c.h / 2); }
    for (let i = p.from; i < p.to; i++) {
      const j = i * 13, on = p.text && D[j + 12] > 0.5;
      pos.set([D[j] * MM, (D[j + 2] - low) * MM, -D[j + 1] * MM], i * 3); nor.set([D[j + 3], D[j + 5], -D[j + 4]], i * 3);
      const l = Math.hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]) || 1; for (let a = 0; a < 3; a++) nor[i * 3 + a] /= l;
      uv.set(on ? [(c.x + c.w / 2 + D[j + 10] * 62 * CELL) / W, (c.y + c.h / 2 + D[j + 11] * 62 * CELL) / H] : [(c.x + 2.5) / W, (c.y + 2.5) / H], i * 2);
    }
  });
  return { n, pos, nor, uv, picture: cv };
}
const png = (cv) => new Promise((ok, no) => cv.toBlob(async (x) => (x ? ok(new Uint8Array(await x.arrayBuffer())) : no(new Error("no picture"))), "image/png"));

export async function glb(b) {
  const m = mesh(b), pic = await png(m.picture), pad = (n) => (4 - (n % 4)) % 4, P = m.pos.map((x) => x / 1000), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < P.length; i++) { lo[i % 3] = Math.min(lo[i % 3], P[i]); hi[i % 3] = Math.max(hi[i % 3], P[i]); }
  const bins = [P, m.nor, m.uv].map((a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength)).concat(pic); let at = 0;
  const views = bins.map((x, i) => { const v = { buffer: 0, byteOffset: at, byteLength: x.length, ...(i < 3 ? { target: 34962 } : {}) }; at += x.length + pad(x.length); return v; });
  const js = { asset: { version: "2.0", generator: "GuerillaType" }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: "Keyboard" }], meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 }, material: 0 }] }],
    materials: [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0, roughnessFactor: 0.55 } }], textures: [{ source: 0, sampler: 0 }], samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }], images: [{ bufferView: 3, mimeType: "image/png" }],
    accessors: [{ bufferView: 0, componentType: 5126, count: m.n, type: "VEC3", min: lo, max: hi }, { bufferView: 1, componentType: 5126, count: m.n, type: "VEC3" }, { bufferView: 2, componentType: 5126, count: m.n, type: "VEC2" }], bufferViews: views, buffers: [{ byteLength: at }] };
  let text = new TextEncoder().encode(JSON.stringify(js)); const extra = pad(text.length); if (extra) { const t = new Uint8Array(text.length + extra).fill(32); t.set(text); text = t; }
  const out = new Uint8Array(12 + 8 + text.length + 8 + at), v = new DataView(out.buffer);
  v.setUint32(0, 0x46546c67, true); v.setUint32(4, 2, true); v.setUint32(8, out.length, true); v.setUint32(12, text.length, true); v.setUint32(16, 0x4e4f534a, true); out.set(text, 20);
  const o = 20 + text.length; v.setUint32(o, at, true); v.setUint32(o + 4, 0x004e4942, true); bins.forEach((x, i) => out.set(x, o + 8 + views[i].byteOffset));
  return new Blob([out], { type: "model/gltf-binary" });
}

/* ---- a zip with nothing squeezed and every file on a 64-byte line, which the form asks for ---- */
const CRC = Array.from({ length: 256 }, (_, i) => { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (d) => { let c = ~0; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
function pack(files) {
  const bits = [], dir = []; let at = 0; const put = (x) => { bits.push(x); at += x.length; };
  for (const [name, data] of files) {
    const nm = new TextEncoder().encode(name), sum = crc(data); let gap = (64 - ((at + 30 + nm.length) % 64)) % 64; if (gap && gap < 4) gap += 64;
    const head = new DataView(new ArrayBuffer(30)); [[0, 0x04034b50, 4], [4, 20, 2], [12, 0x21, 2], [14, sum, 4], [18, data.length, 4], [22, data.length, 4], [26, nm.length, 2], [28, gap, 2]].forEach(([o, v, s]) => (s === 4 ? head.setUint32(o, v, true) : head.setUint16(o, v, true)));
    const fill = new Uint8Array(gap); if (gap) new DataView(fill.buffer).setUint32(0, 0x1986 | ((gap - 4) << 16), true);
    const c = new DataView(new ArrayBuffer(46)); [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [14, 0x21, 2], [16, sum, 4], [20, data.length, 4], [24, data.length, 4], [28, nm.length, 2], [42, at, 4]].forEach(([o, v, s]) => (s === 4 ? c.setUint32(o, v, true) : c.setUint16(o, v, true)));
    dir.push(new Uint8Array(c.buffer), nm); put(new Uint8Array(head.buffer)); put(nm); put(fill); put(data);
  }
  const from = at; for (const d of dir) put(d);
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, at - from, true); e.setUint32(16, from, true); put(new Uint8Array(e.buffer));
  return new Blob(bits, { type: "model/vnd.usdz+zip" });
}
export async function usdz(b) {
  const m = mesh(b), f = (x, k = 1e4) => Math.round(x * k) / k, three = (a, s = 1) => { const o = []; for (let i = 0; i < a.length; i += 3) o.push(`(${f(a[i] * s)},${f(a[i + 1] * s)},${f(a[i + 2] * s)})`); return o.join(","); }, two = []; for (let i = 0; i < m.uv.length; i += 2) two.push(`(${f(m.uv[i], 1e6)},${f(1 - m.uv[i + 1], 1e6)})`);
  const tri = m.n / 3, text = `#usda 1.0
(
    defaultPrim = "Keyboard"
    metersPerUnit = 0.01
    upAxis = "Y"
)
def Xform "Keyboard" (
    prepend apiSchemas = ["Preliminary_AnchoringAPI"]
)
{
    uniform token preliminary:anchoring:type = "plane"
    uniform token preliminary:planeAnchoring:alignment = "horizontal"
    def Mesh "Shape" (
        prepend apiSchemas = ["MaterialBindingAPI"]
    )
    {
        int[] faceVertexCounts = [${Array(tri).fill(3).join(",")}]
        int[] faceVertexIndices = [${Array.from({ length: m.n }, (_, i) => i).join(",")}]
        normal3f[] normals = [${three(m.nor)}] (
            interpolation = "vertex"
        )
        point3f[] points = [${three(m.pos, 0.1)}]
        texCoord2f[] primvars:st = [${two.join(",")}] (
            interpolation = "vertex"
        )
        uniform token subdivisionScheme = "none"
        rel material:binding = </Keyboard/Look>
    }
    def Material "Look"
    {
        token outputs:surface.connect = </Keyboard/Look/Surface.outputs:surface>
        def Shader "Surface"
        {
            uniform token info:id = "UsdPreviewSurface"
            color3f inputs:diffuseColor.connect = </Keyboard/Look/Picture.outputs:rgb>
            float inputs:roughness = 0.55
            float inputs:metallic = 0
            token outputs:surface
        }
        def Shader "Picture"
        {
            uniform token info:id = "UsdUVTexture"
            asset inputs:file = @look.png@
            float2 inputs:st.connect = </Keyboard/Look/Place.outputs:result>
            token inputs:wrapS = "clamp"
            token inputs:wrapT = "clamp"
            token inputs:sourceColorSpace = "sRGB"
            float3 outputs:rgb
        }
        def Shader "Place"
        {
            uniform token info:id = "UsdPrimvarReader_float2"
            string inputs:varname = "st"
            float2 outputs:result
        }
    }
}
`;
  return pack([["keyboard.usda", new TextEncoder().encode(text)], ["look.png", await png(m.picture)]]);
}
