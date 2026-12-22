#!/usr/bin/env python3
"""Pulls frames around every scene change of a finished cut and lays them on a sheet."""
import json, subprocess, sys, os
V = os.environ.get('GT_FILMS_OUT', os.path.join(__import__('tempfile').gettempdir(), 'gt-films')).rstrip('/') + '/'
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
fmt, ending = sys.argv[1], sys.argv[2]
name = f"guerillatype-intro-{fmt}" + ('-announcement' if ending == 'announce' else '')
tl = json.load(open(V + f'work/{fmt}-{ending}/timeline.json'))
d = V + f'work/check-{fmt}-{ending}/'; os.makedirs(d, exist_ok=True)
times = []
for a, b, _ in tl: times += [a + 0.35, (a + b) / 2, b - 0.35]
if len(sys.argv) > 3: times = times[-int(sys.argv[3]):]
for i, t in enumerate(times):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{t:.2f}', '-i', V + 'final/' + name + '.mp4', '-frames:v', '1', '-vf', 'scale=' + ('560:-1' if fmt == 'wide' else '300:-1'), d + f'{i:03d}.png'], check=True)
cols = 6 if fmt == 'wide' else 9
rows = -(-len(times) // cols)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-pattern_type', 'glob', '-i', d + '*.png', '-vf', f'tile={cols}x{rows}', '-frames:v', '1', V + f'work/check-{fmt}-{ending}.png'], check=True)
print(len(times), 'frames')
