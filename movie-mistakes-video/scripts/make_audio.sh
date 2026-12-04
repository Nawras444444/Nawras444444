#!/usr/bin/env bash
# Voiceover -> mp3, plus simple synthesized SFX (replace any file with your own, same name).
set -e
cd "$(dirname "$0")/../public/audio"
VO="$1"
[ -n "$VO" ] && ffmpeg -y -loglevel error -i "$VO" -ar 44100 -ac 1 -b:a 160k voiceover.mp3
# whoosh: band-passed noise sweeping up then down
ffmpeg -y -loglevel error -f lavfi -i "anoisesrc=d=0.55:c=pink:a=0.9" -af "bandpass=f=900:w=1.2,afade=t=in:d=0.22,afade=t=out:st=0.25:d=0.3,volume=1.6" -ar 44100 whoosh.mp3
# pop: short pitched-down blip
ffmpeg -y -loglevel error -f lavfi -i "sine=f=620:d=0.12" -af "asetrate=44100*1.0,vibrato=f=30:d=0.4,afade=t=out:st=0.02:d=0.1,volume=1.2" -ar 44100 pop.mp3
# ding: two-partial bell with long decay
ffmpeg -y -loglevel error -f lavfi -i "sine=f=1318:d=1.2" -f lavfi -i "sine=f=1976:d=1.2" -filter_complex "[0][1]amix=inputs=2,afade=t=out:st=0.02:d=1.15,volume=1.4" -ar 44100 ding.mp3
# stamp: low thump + noise slap
ffmpeg -y -loglevel error -f lavfi -i "sine=f=70:d=0.35" -f lavfi -i "anoisesrc=d=0.35:c=brown:a=1" -filter_complex "[0]afade=t=out:st=0.01:d=0.3[a];[1]lowpass=f=1800,afade=t=out:st=0.01:d=0.12[b];[a][b]amix=inputs=2,volume=3" -ar 44100 stamp.mp3
# sparkle: quick rising high tones
ffmpeg -y -loglevel error -f lavfi -i "sine=f=2093:d=0.9" -f lavfi -i "sine=f=2637:d=0.9" -f lavfi -i "sine=f=3136:d=0.9" -filter_complex "[1]adelay=90[b];[2]adelay=180[c];[0][b][c]amix=inputs=3,tremolo=f=18:d=0.7,afade=t=out:st=0.1:d=0.8,volume=1.5" -ar 44100 sparkle.mp3
ls -la
