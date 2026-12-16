#!/usr/bin/env bash
# Pipeline: python3 slice.py && python3 timeline.py && python3 audio.py && node render.js && ./mux.sh
# Mix VO (de-ess, 2.5:1 compression), ducked music, sfx; master to -14 LUFS / -1 dBTP; mux with video.mp4.
set -euo pipefail
cd "$(dirname "$0")"
ffmpeg -y -v error -i build/vo.wav -i build/music.wav -i build/sfx.wav -filter_complex "
[0]highpass=f=70,deesser=i=0.3,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=150:makeup=2,loudnorm=I=-16:TP=-3:LRA=9,aformat=channel_layouts=stereo,asplit[v][key];
[1]volume=-9dB[m];[m][key]sidechaincompress=threshold=0.02:ratio=4:attack=40:release=600[md];
[v][md][2]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.89:level=false[a]" \
  -map '[a]' -ar 48000 -c:a pcm_s16le build/mix.wav
# shortcut: 2-pass 4.2 Mbps keeps the reel under GitHub's 100 MB limit; video.mp4 (crf 19, ~200 MB) is the master.
ffmpeg -y -v error -i video.mp4 -c:v libx264 -preset medium -b:v 4200k -pass 1 -passlogfile build/x264 -an -f null -
ffmpeg -y -v error -i video.mp4 -i build/mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -b:v 4200k -maxrate 8000k \
  -bufsize 12000k -pass 2 -passlogfile build/x264 -pix_fmt yuv420p -c:a aac -b:a 320k -ar 48000 \
  -shortest -movflags +faststart belonging_reel.mp4
ffprobe -v error -show_entries format=duration,size -of default=nw=1 belonging_reel.mp4
