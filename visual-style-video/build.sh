#!/usr/bin/env bash
# Topic 74 "A visual style people remember you by": 8 boards + voiceover -> 9:16 video and carousel.
# Needs python3 (numpy, pillow, torch), node with playwright, ffmpeg.
set -euo pipefail
cd "$(dirname "$0")"

# 1. 32 quadrants upscaled 4x, burned-in labels painted out (slow on CPU, about 45 min)
#    weights: https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth
[ "$(ls quads 2>/dev/null | wc -l)" -eq 32 ] || python3 upscale.py "${WEIGHTS:-RealESRGAN_x4plus.pth}"

# 2. sound: UI/ASMR effects from edl.js, voice at -14 LUFS, no music -> build/mix.wav
python3 audio.py vo.wav build

# 3. frames (98 s at 30 fps) and the 8 carousel boards
node render.js
node render.js boards

# 4. master at 20 Mbps, and a lighter copy that fits in git (GitHub refuses files over 100 MB)
enc() { ffmpeg -hide_banner -y -framerate 30 -i frames/f%05d.jpg -i build/mix.wav \
  -vf "scale=in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p" \
  -c:v libx264 -preset slow -profile:v high -g 60 -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart "$@"; }  # "$@" = rate options, then the output file
enc -b:v 20M -maxrate 20M -bufsize 40M build/visual_style_74_master_20mbps.mp4
enc -crf 19 -maxrate 7.5M -bufsize 15M visual_style_74.mp4
