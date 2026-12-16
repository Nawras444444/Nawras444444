#!/bin/sh
# Final master (rules 298-299): lift blacks to ~4.5%, cap whites ~96%, H.264 16.5 Mbps (max 20; keeps file under the 500 MiB send limit), AAC 320k.
# Needs 06_exports/video_silent.mp4 (node render.js video 3) and 06_exports/mix.wav (python3 audio.py).
cd "$(dirname "$0")/06_exports" && ffmpeg -y -v error -stats -i video_silent.mp4 -i mix.wav \
  -vf "colorlevels=romin=0.045:gomin=0.045:bomin=0.045:romax=0.96:gomax=0.96:bomax=0.96,format=yuv420p" \
  -c:v libx264 -preset medium -profile:v high -b:v 16.5M -maxrate 20M -bufsize 20M -r 30 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest 15_taured_v1.mp4
