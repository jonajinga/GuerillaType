#!/usr/bin/env python3
"""Two frames from every scene of every short film, on one sheet per format and part."""
import json, subprocess, sys, os, glob
V = os.environ.get('GT_FILMS_OUT', os.path.join(__import__('tempfile').gettempdir(), 'gt-films')).rstrip('/') + '/'
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
fmt = sys.argv[1]; films = sys.argv[2:]
d = V + f'work2/check-{fmt}/'; os.makedirs(d, exist_ok=True)
for f in glob.glob(d + '*.png'): os.remove(f)
n = 0
for film in films:
    tl = json.load(open(V + f'work2/{fmt}-{film}/timeline.json'))
    for a, b, _ in tl[:-1]:
        for k in (0.3, 0.88):
            t = a + (b - a) * k
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{t:.2f}', '-i', V + f'final2/guerillatype-{film}-{fmt}.mp4', '-frames:v', '1', '-vf', 'scale=' + ('640:-1' if fmt == 'wide' else '320:-1'), d + f'{n:03d}.png'], check=True); n += 1
cols = 4 if fmt == 'wide' else 8
rows = -(-n // cols)
out = V + f'work2/check-{fmt}-{films[0]}.png'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-pattern_type', 'glob', '-i', d + '*.png', '-vf', f'tile={cols}x{rows}', '-frames:v', '1', out], check=True)
print(n, 'frames', out)
