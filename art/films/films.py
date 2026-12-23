#!/usr/bin/env python3
"""The nine short films: plans, captions, assembly. Usage: films.py captions | films.py build wide|tall [film ...]"""
import json, os, subprocess, sys, glob
V = os.environ.get('GT_FILMS_OUT', os.path.join(__import__('tempfile').gettempdir(), 'gt-films')).rstrip('/') + '/'
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
BG = '0xf1f0ec'
GEOS = {'wide': dict(W=1920, H=1080, cw=1736, ch=870, cx=92, cy=40), 'tall': dict(W=1080, H=1920, cw=880, ch=1232, cx=100, cy=485)}
D, G, F, R = 'done', 'go', 'finish', 'replay'
P = 'play'
# film -> (title for the page, held?, [ (caption, [segments]) ])
FILMS = {
  'book': ('Type a book', False, [
    ('Pick a book you always meant to read.', [('book-a', 0.3, 4.0), ('book-b', 0, 2.4)]),
    ('Then type it, a page at a time.', [('book-c', 0.3, 11.5)])]),
  'themes': ('Make it yours', False, [
    ('Choose a theme, light or dark.', [('themes-a', 0.4, None)]),
    ('Then type in it.', [('themes-b', 0.3, None)])]),
  'star': ('A game: Star Shooter', False, [
    ('Star Shooter: type a word to shoot it down.', [('star-late', ('stop', -14.0), ('stop', -2.0))])]),
  'catch': ('A game: Catch the Word', False, [
    ('Catch the Word: type each word before it lands.', [('catch-late', ('stop', -15.0), ('stop', -2.0))])]),
  'golf': ('A game: Typing Golf', False, [
    ('Typing Golf: every key is a stroke, so type it clean.', [('golf-late', ('hole7', -0.3), ('card', 0.2))]),
    ('A clean round makes par on every hole.', [('golf-late', ('card', 0.2), ('card', 5.6))])]),
  'results': ('What the results mean', False, [
    ('wpm is your speed, in words a minute.', [('results-a', (D, -2.5), (D, 3.8))]),
    ('Accuracy is the share of keys you got right.', [('results-a', (D, 3.8), (D, 7.6))]),
    ('Raw speed counts every key, right or wrong.', [('results-a', (D, 7.6), (D, 11.6))])]),
  'stats': ('Stats that tell you what to practice', False, [
    ('Your stats find the keys that slow you down.', [('stats-a', 0.4, None)]),
    ('One press turns them into practice.', [('stats-b', 0.3, None)])]),
  'mode-morse': ('A mode: Morse code', False, [('Morse code: type the words it spells.', [('mode-morse-a', 0.3, None)])]),
  'mode-math': ('A mode: Mental math', False, [('Mental math: type the answer.', [('mode-math-a', 0.3, None)])]),
  'mode-numpad': ('A mode: Number pad', False, [('Number pad practice, for anyone who keys figures.', [('mode-numpad-a', 0.3, None)])]),
  'mode-riddle': ('A mode: Riddles', False, [('Riddles: the answer is what you type.', [('mode-riddle-a', 0.3, None)])]),
  'mode-pi': ('A mode: Pi', False, [('Pi: how many digits can you type?', [('mode-pi-a', 0.3, None)])]),
  'race': ('A race, start to finish', True, [
    ('Race a friend, live, on the same words.', [('s10-race', 0.2, 1.4), ('s10-race', (G, -0.6), (F, 0.3))]),
    ('See who finished first.', [('s10-race', (F, 0.3), (F, 3.4))]),
    ('Then watch the replay.', [('s10-race', (R, 1.7), (R, 6.2))])]),
  'lesson': ('Your first lesson', False, [
    ('Learn to touch type, one key at a time.', [('lesson-a', 0.3, 4.2)]),
    ('The first lesson shows where your hands go.', [('lesson-b', 0.3, ('typing', -0.4))]),
    ('Each lesson shows which finger to use.', [('lesson-b', ('typing', 0.2), ('typing', 6.0))]),
    ('Pass it, and the next lesson is one key away.', [('lesson-b', (D, -1.5), (D, 4.2))])]),
  # The keyboards (keyboards.cjs).
  'kb-morph': ('A keyboard that rearranges itself', False, [
    ('Choose a layout, and watch every letter travel.', [('kb-morph-a', 0.4, ('back', -0.1))]),
    ('Slide back and forth to see where each one went.', [('kb-morph-a', ('back', 0), None)])]),
  'kb-bridge': ('A new layout, a few letters at a time', False, [
    ('Learn a new layout two or three letters at a time.', [('kb-bridge-a', 0.3, ('begin', 0.2))]),
    ('Keep typing at every step.', [('kb-bridge-a', ('begin', 0.2), None)])]),
  'kb-free': ('A keyboard shaped to your hands', False, [
    ('Make a keyboard shaped to your hands.', [('kb-free-a', 0.3, ('drag', -0.1))]),
    ('Then drag any key where you want it.', [('kb-free-a', ('drag', 0), None)])]),
  'kb-light': ('Your keyboard in the light', False, [
    ('Turn your keyboard in the light.', [('kb-light-a', 0.3, None)])]),
  'kb-wear': ('The life of a keyboard', False, [
    ('Play its life, from the first day to today.', [('kb-wear-a', 0.3, None)])]),
  'kb-real': ('Make your keyboard real', False, [
    ('Take it off the screen.', [('kb-real-a', 0.4, None)]),
    ('Print it at its true size, and lay your hands on it.', [('kb-real-b', 0.2, None)])]),
  'kb-tune': ('The land you type on', False, [
    ('A slow key is a hill. Practice wears it down.', [('kb-tune-a', 0.3, None)])]),
  'kb-hands': ('Type every key with one hand', False, [
    ('One hand can type every key. Hold Space, and the letters turn over.', [('kb-hands-a', 0.3, None)])]),
  'kb-all': ('The keyboards, all together', False, [
    ('Watch every letter travel to a new layout.', [('kb-morph-a', 0.8, ('azerty', -0.1))]),
    ('Shape a keyboard to your hands.', [('kb-free-a', ('made', -0.4), ('drag', -1.6))]),
    ('Turn it in the light.', [('kb-light-a', 0.6, ('low', 1.6))]),
    ('Print it at its true size.', [('kb-real-b', 0.2, 2.6)]),
    ('See your practice wear the hills down.', [('kb-tune-a', 0.6, None)])]),
  'public': ('Free, and in the public domain', True, [
    ('Everything the site made is in the public domain.', [('public-a', 0.3, 3.6)]),
    ('The code, the words, the name, and the gorilla.', [('public-a', 3.6, None)]),
    ('Copy it, change it, or help build it.', [('public-b', 0.2, 4.0)])]),
}
END_S = 3.4
END_TEXT = 'Free for everyone. guerillatype.com'

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(r.stderr[-1500:]); sys.exit(1)

def capid(film, i): return f'{film}-{i}'

if sys.argv[1] == 'captions':
    caps = {capid(f, i): c for f, (_, _, scenes) in FILMS.items() for i, (c, _) in enumerate(scenes)}
    json.dump({'captions': caps, 'cards': {'end': {'h': 'GuerillaType', 'p': 'Free for everyone.', 'url': 'guerillatype.com'}}}, open(V + 'captions-shorts.json', 'w'), indent=1)
    print(len(caps), 'captions'); sys.exit(0)

fmt = sys.argv[2]; g = GEOS[fmt]; names = sys.argv[3:] or list(FILMS)
def frames_for(take, a, b):
    d = V + f'takes/{fmt}/{take}/'; meta = json.load(open(d + 'meta.json')); st = meta['stamps']; m = meta['marks']
    res = lambda t: m['end'] if t is None else (m[t[0]] + t[1] if isinstance(t, (tuple, list)) else m['start'] + t)
    t0, t1 = res(a), min(res(b), m['end'])
    files = sorted(glob.glob(d + '*.jpg')); n = min(len(files), len(st)); first = 0
    for i in range(n):
        if st[i] <= t0: first = i
    out = []; i = first
    while i < n and (st[i] < t1 or i == first):
        s0 = max(st[i], t0); e0 = min(st[i + 1], t1) if i + 1 < n else t1
        if e0 > s0: out.append((files[i], e0 - s0))
        i += 1
    return out or [(files[first], max(0.1, t1 - t0))]

os.makedirs(V + 'final2/', exist_ok=True); report = {}
for film in names:
    title, held, scenes = FILMS[film]; work = V + f'work2/{fmt}-{film}/'; os.makedirs(work, exist_ok=True)
    clips = []; tl = []; t = 0.0
    for i, (cap, segs) in enumerate(scenes):
        lst = work + f'{i}.txt'; total = 0.0; last = None
        with open(lst, 'w') as f:
            for take, a, b in segs:
                for path, dur in frames_for(take, a, b): f.write(f"file '{path}'\nduration {dur:.4f}\n"); total += dur; last = path
            f.write(f"file '{last}'\n")
        out = work + f'{i}.mp4'
        fc = (f"color=c={BG}:s={g['W']}x{g['H']}:r=30:d={total:.3f}[bg];"
              f"[0:v]fps=30,scale={g['cw']}:{g['ch']}:force_original_aspect_ratio=decrease:flags=lanczos,pad={g['cw']}:{g['ch']}:(ow-iw)/2:0:color={BG},drawbox=x=0:y=0:w=iw:h=ih:color=0xcfcec8:t=2[cap];"
              f"[bg][cap]overlay={g['cx']}:{g['cy']}:shortest=0[a];[a][1:v]overlay=0:0,format=yuv420p,"
              f"fade=t=in:st=0:d=0.25:color={BG},fade=t=out:st={total-0.25:.3f}:d=0.25:color={BG}[v]")
        run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-loop', '1', '-i', V + f'overlays-shorts/{fmt}-cap-{capid(film, i)}.png',
             '-filter_complex', fc, '-map', '[v]', '-t', f'{total:.3f}', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', out])
        clips.append(out); tl.append((t, t + total, cap)); t += total
    end = work + 'end.mp4'
    run(['ffmpeg', '-y', '-loglevel', 'error', '-loop', '1', '-t', str(END_S), '-i', V + f'overlays-shorts/{fmt}-card-end.png',
         '-vf', f'fps=30,format=yuv420p,fade=t=in:st=0:d=0.3:color={BG},fade=t=out:st={END_S-0.3}:d=0.3:color={BG}', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', end])
    clips.append(end); tl.append((t, t + END_S, END_TEXT)); t += END_S
    name = f'guerillatype-{film}-{fmt}'
    with open(work + 'all.txt', 'w') as f:
        for c in clips: f.write(f"file '{c}'\n")
    run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', work + 'all.txt', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
         '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'slow', '-r', '30', '-c:a', 'aac', '-b:a', '96k', '-shortest', '-movflags', '+faststart', V + 'final2/' + name + '.mp4'])
    ts = lambda x: f"{int(x // 3600):02d}:{int(x % 3600 // 60):02d}:{int(x % 60):02d},{int(round((x % 1) * 1000)) % 1000:03d}"
    with open(V + 'final2/' + name + '-captions.txt', 'w') as f:
        for i, (a, b, text) in enumerate(tl, 1): f.write(f"{i}\n{ts(a + 0.05)} --> {ts(b - 0.05)}\n{text}\n\n")
    mid = (tl[0][0] + tl[0][1]) / 2
    run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{mid:.2f}', '-i', V + 'final2/' + name + '.mp4', '-frames:v', '1', '-q:v', '3', V + 'final2/' + name + '-cover.jpg'])
    json.dump(tl, open(work + 'timeline.json', 'w'))
    report[film] = dict(title=title, held=held, seconds=round(t, 1), kb=os.path.getsize(V + 'final2/' + name + '.mp4') // 1024, scenes=[(round(b - a, 1), c) for a, b, c in tl])
    print(name, f'{t:.1f} s', report[film]['kb'], 'KB')
json.dump(report, open(V + f'final2/report-{fmt}.json', 'w'), indent=1)
