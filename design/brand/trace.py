import sys, numpy as np, potrace
from PIL import Image
img = np.array(Image.open(sys.argv[1]).convert("L")) >= 128
bmp = potrace.Bitmap(img)
path = bmp.trace(turdsize=20, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=1.15, opticurve=True, opttolerance=0.45)
h, w = img.shape
out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><path fill="#000" fill-rule="evenodd" d="']
n = 0
for curve in path:
    s = curve.start_point
    out.append(f"M{s.x:.2f},{s.y:.2f}")
    for seg in curve.segments:
        n += 1
        if seg.is_corner:
            out.append(f"L{seg.c.x:.2f},{seg.c.y:.2f}L{seg.end_point.x:.2f},{seg.end_point.y:.2f}")
        else:
            out.append(f"C{seg.c1.x:.2f},{seg.c1.y:.2f} {seg.c2.x:.2f},{seg.c2.y:.2f} {seg.end_point.x:.2f},{seg.end_point.y:.2f}")
    out.append("Z")
out.append('"/></svg>')
open(sys.argv[2], "w").write("".join(out))
print("curves", len(path), "segments", n)
