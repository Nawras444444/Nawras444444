#!/usr/bin/env bash
# Mix voiceover + background music: music sits low and ducks further under speech.
# usage: mix.sh OUT.wav
set -e
D=$(cd "$(dirname "$0")" && pwd)
ffmpeg -v error -y -i "$D/assets/voice.wav" -i "$D/assets/music.mp3" -filter_complex "\
[0:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=46.6,asplit=2[v1][v2];\
[1:a]atrim=0:46.6,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=0.12,afade=t=in:d=0.4,afade=t=out:st=45.0:d=1.6[m];\
[m][v1]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400:makeup=1[md];\
[v2][md]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[out]" -map "[out]" -ar 48000 "$1"
