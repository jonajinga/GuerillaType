#!/usr/bin/env python3
"""Assembles the introduction video from the recorded takes. Usage: compose.py wide|tall share|announce"""
import json, os, subprocess, sys, glob
V = os.environ.get('GT_FILMS_OUT', os.path.join(__import__('tempfile').gettempdir(), 'gt-films')).rstrip('/') + '/'
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
fmt, ending = sys.argv[1], sys.argv[2]
GEO = {'wide': dict(W=1920, H=1080, cw=1736, ch=870, cx=92, cy=40), 'tall': dict(W=1080, H=1920, cw=880, ch=1232, cx=100, cy=485)}[fmt]
BG = '0xf1f0ec'
CAPS = json.load(open(HERE + 'captions.json'))
# A scene is a list of segments: (take, from, to). A time is seconds from the take's start,
# or (mark, offset). None as "to" means the take's end.
WIDE = [
    ('s02', [('s02', 0.9, 8.0)]),
    ('s03', [('s03', ('done', -2.2), ('done', 4.2))]),
    ('s04', [('s04a', 0.3, 3.0), ('s04b', 0.4, 5.2)]),
    ('s05', [('s05a', 0, 2.0), ('s05b', 0, 1.8), ('s05c', 0.4, 5.6)]),
    ('s06', [('s06a', 0, 2.6), ('s06b', 0, 2.6)]),
    ('s07', [('s07', ('play', 3.2), ('play', 10.4))]),
    ('s08', [('s08', 0.6, 6.2)]),
    ('s09', [('s09', 0.5, 6.2)]),
    ('s10', [('s10-race', 0.2, 1.4), ('s10-race', ('go', -0.6), ('finish', 2.6)), ('s10-race', ('replay', 0.9), ('replay', 5.4))]),
    ('s11', [('s11a', 0.6, 5.6), ('s11b', 0.5, 4.0)]),
]
TALL = [
    ('s02', [('s02', 1.2, 6.0)]),
    ('s03', [('s03', ('done', -1.2), ('done', 3.4))]),
    ('s04', [('s04a', 0.3, 1.7), ('s04b', 0.4, 3.8)]),
    ('s05', [('s05b', 0, 1.3), ('s05c', 0.4, 4.1)]),
    ('s07', [('s07', ('play', 3.4), ('play', 8.0))]),
    ('s10', [('s10-race', 0.2, 1.0), ('s10-race', ('go', 4.8), ('finish', 3.0)), ('s10-race', ('replay', 1.7), ('replay', 4.1))]),
    ('s11', [('s11a', 2.2, 5.4), ('s11b', 0.5, 2.3)]),
]
PLAN = WIDE if fmt == 'wide' else TALL
TITLE_S, END_S = (3.6, 4.6) if fmt == 'wide' else (2.8, 3.6)
if ending == 'announce': PLAN = PLAN + [('s12', [('s12', 0, 4.4 if fmt == 'wide' else 4.0)])]
work = V + f'work/{fmt}-{ending}/'; os.makedirs(work, exist_ok=True)

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(r.stderr[-1500:]); sys.exit(1)

def resolve(meta, t):
    m = meta['marks']
    if t is None: return m['end']
    if isinstance(t, (tuple, list)): return m[t[0]] + t[1]
    return m['start'] + t

def frames_for(take, a, b):
    d = V + f'takes/{fmt}/{take}/'; meta = json.load(open(d + 'meta.json')); st = meta['stamps']
    t0, t1 = resolve(meta, a), resolve(meta, b)
    files = sorted(glob.glob(d + '*.jpg')); n = min(len(files), len(st))
    first = 0
    for i in range(n):
        if st[i] <= t0: first = i
    out = []; i = first
    while i < n and (st[i] < t1 or i == first):
        start = max(st[i], t0); end = min(st[i + 1], t1) if i + 1 < n else t1
        if end > start: out.append((files[i], end - start))
        i += 1
    if not out: out = [(files[first], max(0.1, t1 - t0))]
    return out

timeline = []; clips = []; t = 0.0
def card(name, secs):
    global t
    out = work + f'card-{name}.mp4'
    run(['ffmpeg', '-y', '-loglevel', 'error', '-loop', '1', '-t', str(secs), '-i', V + f'overlays/{fmt}-card-{name}.png',
         '-vf', f'fps=30,format=yuv420p,fade=t=in:st=0:d=0.3:color={BG},fade=t=out:st={secs-0.3}:d=0.3:color={BG}', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', out])
    clips.append(out); timeline.append((t, t + secs, CAPS['srt'][name])); t += secs

card('title', TITLE_S)
for sid, segs in PLAN:
    lst = work + sid + '.txt'; total = 0.0
    with open(lst, 'w') as f:
        last = None
        for take, a, b in segs:
            for path, dur in frames_for(take, a, b):
                f.write(f"file '{path}'\nduration {dur:.4f}\n"); total += dur; last = path
        f.write(f"file '{last}'\n")
    g = GEO; out = work + sid + '.mp4'
    fc = (f"color=c={BG}:s={g['W']}x{g['H']}:r=30:d={total:.3f}[bg];"
          f"[0:v]fps=30,scale={g['cw']}:{g['ch']}:force_original_aspect_ratio=decrease:flags=lanczos,pad={g['cw']}:{g['ch']}:(ow-iw)/2:0:color={BG},drawbox=x=0:y=0:w=iw:h=ih:color=0xcfcec8:t=2[cap];"
          f"[bg][cap]overlay={g['cx']}:{g['cy']}:shortest=0[a];[a][1:v]overlay=0:0,format=yuv420p,"
          f"fade=t=in:st=0:d=0.25:color={BG},fade=t=out:st={total-0.25:.3f}:d=0.25:color={BG}[v]")
    run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-loop', '1', '-i', V + f'overlays/{fmt}-cap-{sid}.png',
         '-filter_complex', fc, '-map', '[v]', '-t', f'{total:.3f}', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', out])
    clips.append(out); timeline.append((t, t + total, CAPS['captions'][sid])); t += total
card('end', END_S)

name = f"guerillatype-intro-{fmt}" + ('-announcement' if ending == 'announce' else '')
outdir = V + 'final/'; os.makedirs(outdir, exist_ok=True)
with open(work + 'all.txt', 'w') as f:
    for c in clips: f.write(f"file '{c}'\n")
run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', work + 'all.txt', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
     '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'slow', '-r', '30', '-c:a', 'aac', '-b:a', '96k', '-shortest', '-movflags', '+faststart', outdir + name + '.mp4'])
def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"
with open(outdir + name + '.srt', 'w') as f:
    for i, (a, b, text) in enumerate(timeline, 1): f.write(f"{i}\n{ts(a + 0.05)} --> {ts(b - 0.05)}\n{text}\n\n")
run(['ffmpeg', '-y', '-loglevel', 'error', '-i', V + f'overlays/{fmt}-card-title.png', '-frames:v', '1', '-q:v', '2', outdir + name + '-cover.jpg'])
json.dump([(round(a, 2), round(b, 2), x) for a, b, x in timeline], open(work + 'timeline.json', 'w'))
print(name, f'{t:.1f} s', os.path.getsize(outdir + name + '.mp4') // 1024, 'KB')
