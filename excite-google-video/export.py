# Final exports: concat rendered segments, mux the mix, overlay subtitle strips per variant, write SRTs.
# needs: out/segs.txt + out/seg*.mp4 (render.js video), out/mix.wav (audio.py), out/subs/*.png (render.js subs)
import json, subprocess, os

T = json.load(open('assets/timeline.json')); L = T['lines']; END = T['voiceEnd']
LN = {r['id']: r for r in json.load(open('assets/lines.json'))}
F = 1 / 30
OUT = 'out/final'; os.makedirs(OUT, exist_ok=True)
run = lambda a: subprocess.run(a, check=True)

# subtitle k shows from its line start to the next line start (last one: voice end), 4-frame fade in, 3-frame fade out (as scene.html)
span = [(l['start'], L[k + 1]['start'] if k + 1 < len(L) else END) for k, l in enumerate(L)]


def srt(lang):
    ts = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
    rows = [f"{k + 1}\n{ts(a)} --> {ts(b - F)}\n{LN[L[k]['id']][lang]}\n" for k, (a, b) in enumerate(span)]
    open(f'{OUT}/62_subtitles_{lang}.srt', 'w', encoding='utf-8').write('\n'.join(rows))


srt('en'); srt('es')

run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'out/segs.txt', '-c', 'copy', 'out/picture.mp4'])
ENC = ['-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '30',
       '-b:v', '18M', '-maxrate', '20M', '-bufsize', '36M', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000',
       '-movflags', '+faststart', '-shortest']

for var, name in [(None, 'clean'), ('both', 'AR_ES_EN'), ('en', 'AR_EN'), ('es', 'AR_ES')]:
    args = ['ffmpeg', '-y', '-loglevel', 'error', '-i', 'out/picture.mp4', '-i', 'out/mix.wav']
    fg, last = [], '0:v'
    if var:
        for k, (a, b) in enumerate(span):
            d = b - a
            args += ['-loop', '1', '-framerate', '30', '-t', f'{d:.4f}', '-i', f'out/subs/{var}_{k:02d}.png']
            fg.append(f"[{k + 2}:v]format=rgba,fade=in:st=0:d={4 * F:.4f}:alpha=1,fade=out:st={d - 3 * F:.4f}:d={3 * F:.4f}:alpha=1,"
                      f"setpts=PTS-STARTPTS+{a:.4f}/TB[s{k}]")
            fg.append(f"[{last}][s{k}]overlay=0:1280:eof_action=pass[v{k}]"); last = f'v{k}'
        args += ['-filter_complex', ';'.join(fg), '-map', f'[{last}]']
    else:
        args += ['-map', '0:v']
    run(args + ['-map', '1:a'] + ENC + [f'{OUT}/62_excite_google_{name}.mp4'])
    print('wrote', name)
