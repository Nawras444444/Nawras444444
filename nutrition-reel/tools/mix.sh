#!/usr/bin/env bash
# Mix VO + music (ducked under VO) + SFX, then 2-pass loudnorm to -14 LUFS / -1 dBTP.
# Usage: tools/mix.sh <vo.wav> <music.wav> <sfx.wav> <out.wav>
set -euo pipefail
VO=$1 MU=$2 FX=$3 OUT=$4
G="[0:a]aresample=48000,aformat=channel_layouts=stereo,highpass=f=70,equalizer=f=120:t=q:w=1:g=2,equalizer=f=3000:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=4:attack=5:release=80:makeup=4,volume=1.0,asplit[vo][key];\
[1:a]volume=-15dB[m];[m][key]sidechaincompress=threshold=0.04:ratio=5:attack=15:release=350[md];\
[2:a]volume=-7dB[fx];[vo][md][fx]amix=inputs=3:normalize=0,atrim=0:35"
M=$(ffmpeg -hide_banner -i "$VO" -i "$MU" -i "$FX" -filter_complex "$G,loudnorm=I=-14:TP=-1:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
v(){ echo "$M" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$VO" -i "$MU" -i "$FX" -filter_complex \
  "$G,loudnorm=I=-14:TP=-1:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true,aresample=48000" \
  -c:a pcm_s16le "$OUT"
