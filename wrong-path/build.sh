#!/usr/bin/env bash
# Builds wrong-path.mp4: frames from scene.html + voiceover-clean.wav + a soft click at each A->B switch.
set -euo pipefail
cd "$(dirname "$0")"
B=$(mktemp -d); trap 'rm -rf "$B"' EXIT
node render.js video "$B"
printf "file '%s'\n" "$B"/chunk{0..3}.mp4 > "$B/list.txt"
mapfile -t T < "$B/tb.txt"
n=${#T[@]}
f="[2:a]asplit=$n$(printf '[c%d]' $(seq 0 $((n-1))))"
for i in "${!T[@]}"; do f+=";[c$i]adelay=$(awk "BEGIN{printf \"%d\", ${T[$i]}*1000}")[d$i]"; done
f+=";[1:a]$(printf '[d%d]' $(seq 0 $((n-1))))amix=inputs=$((n+1)):normalize=0,apad[a]"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$B/list.txt" -i voiceover-clean.wav \
  -f lavfi -i "aevalsrc=0.3*sin(2*PI*1700*t)*exp(-t*90)+0.2*sin(2*PI*850*t)*exp(-t*50):d=0.15:s=24000" \
  -filter_complex "$f" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t 219.5 -movflags +faststart wrong-path.mp4
