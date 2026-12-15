#!/usr/bin/env bash
# Ticks & Tycoons: prepare a fresh cloud workspace to render a Short.
# Usage: bash engine/tools/setup.sh <path-to-faceless-shorts-skill> <work-dir>
# Shared tools (AI voice, word timing, page capture, mixer) are taken from the faceless-shorts skill at run time,
# so this public repo only holds Ticks & Tycoons' own files. Nothing here touches the Brainy Goggles files.
set -euo pipefail
NET="$(cd "$(dirname "$0")/../../.." && pwd)/shared/tools/net.sh"; [ -f "$NET" ] && source "$NET"   # Whisper: download or fail fast, never hang
SKILL="${1:?path to the faceless-shorts skill folder}"; WORK="${2:?work dir}"
HERE="$(cd "$(dirname "$0")/.." && pwd)"           # .../ticks-and-tycoons/engine
mkdir -p "$WORK/scripts" "$WORK/engine"
cp -r "$HERE/." "$WORK/engine/"
cp "$SKILL"/scripts/{voice.py,words.py,estimate.py,py,setup.sh} "$WORK/scripts/"
EX="$SKILL/styles/inside-out/example"
cp "$EX/src/core/timing.js" "$WORK/engine/src/core/"
cp "$EX/tools/capture.mjs" "$WORK/engine/tools/"
cp "$EX/tools/mix.py" "$WORK/engine/tools/mix.py"
python3 "$HERE/tools/patch_mix.py" "$WORK/engine/tools/mix.py"   # adds the channel's own "desk" music bed
mkdir -p "$WORK/engine/data" "$WORK/engine/review" "$WORK/engine/renders"
# AI voice (Kokoro) + word timing (Whisper, falls back to even spread if it can't download)
# a missing Whisper model is OK: words.py falls back to even timing inside each voice line
( cd "$WORK" && bash scripts/setup.sh ) || echo "note: faceless-shorts setup reported a missing item (usually Whisper); continuing"
# Rhubarb Lip Sync (MIT licence) for mouth-shape timing
if [ ! -x "$WORK/tools/rhubarb/rhubarb" ]; then
  mkdir -p "$WORK/tools" && cd "$WORK/tools"
  curl -sSL -o rh.zip https://github.com/DanielSWolf/rhubarb-lip-sync/releases/download/v1.13.0/Rhubarb-Lip-Sync-1.13.0-Linux.zip
  unzip -q -o rh.zip && mv Rhubarb-Lip-Sync-1.13.0-Linux rhubarb && rm rh.zip
fi
echo "setup ok: $WORK"
