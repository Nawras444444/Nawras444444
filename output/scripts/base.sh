set -e
seg(){ # out src start srclen dur
ffmpeg -v error -y -ss $3 -t $4 -i "$2" -an -vf "setpts=PTS*($5/$4),scale=1080:1920:flags=lanczos,fps=30,tpad=stop_mode=clone:stop_duration=1,trim=duration=$5,format=yuv420p" -c:v libx264 -preset medium -crf 18 build/$1.mp4; }
seg s0 /root/.claude/uploads/296d07af-edd5-51d1-968b-f193a86535d2/2f21b015-1000040928.mp4 0 8.04 9.3
seg s1 /root/.claude/uploads/296d07af-edd5-51d1-968b-f193a86535d2/a184351a-1000040934.mp4 0 8.04 10.2
seg s2 /root/.claude/uploads/296d07af-edd5-51d1-968b-f193a86535d2/cd9eec3e-1000040933.mp4 0 8.04 11.7
seg s4 /root/.claude/uploads/296d07af-edd5-51d1-968b-f193a86535d2/05d54dda-1000040932.mp4 0 8.04 10.8
seg s5 /root/.claude/uploads/296d07af-edd5-51d1-968b-f193a86535d2/1beb8811-1000040931.mp4 0 8.04 10.2
seg s6 /root/.claude/uploads/296d07af-edd5-51d1-968b-f193a86535d2/aeba7161-1000040930.mp4 0 8.04 11.1
seg s7 /root/.claude/uploads/296d07af-edd5-51d1-968b-f193a86535d2/da903c24-1000040929.mp4 0 8.04 10.3
seg s8 /root/.claude/uploads/296d07af-edd5-51d1-968b-f193a86535d2/2f21b015-1000040928.mp4 2.5 5.54 6.8
