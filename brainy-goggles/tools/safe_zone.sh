#!/usr/bin/env bash
# Safe-zone check (CHANNEL.md "Viral fixes" E). Draws red bands where the YouTube app covers the frame
# (outside x 100-880, y 220-1500) on a frame every 2 s, as one contact sheet. Look at it: faces, key props,
# labels, numbers and captions must not sit under red.
#   bash brainy-goggles/tools/safe_zone.sh <video.mp4> <out.jpg> [seconds between frames=2]
set -e
in="$1"; out="${2:-safe.jpg}"; step="${3:-2}"
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$in"); n=$(python3 -c "import math;print(math.ceil($d/$step))")
rows=$(( (n + 7) / 8 ))
ffmpeg -v error -y -i "$in" -vf "fps=1/$step,drawbox=x=0:y=0:w=1080:h=220:color=red@0.45:t=fill,drawbox=x=0:y=1500:w=1080:h=420:color=red@0.45:t=fill,drawbox=x=0:y=220:w=100:h=1280:color=red@0.45:t=fill,drawbox=x=880:y=220:w=200:h=1280:color=red@0.45:t=fill,scale=270:-1,tile=8x$rows:padding=4:color=black" -frames:v 1 -q:v 3 "$out"
echo "$out: $n frames, every $step s. Red = covered by the app."
