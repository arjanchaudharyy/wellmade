#!/bin/sh
# Picture + mix -> one file ready for X, LinkedIn and WhatsApp: H.264, bt709, limited range, AAC 48 kHz, fast start.
# Remotion writes full-range bt601 pixels. The scale filter converts them to limited-range bt709, so the tags match the pixels.
# Tags alone are not enough: an app that trusts them (WhatsApp, Instagram) then shifts the colors, reds most.
# Both the x264 VUI flags and the container tags are needed. The explicit -map lines matter: the Remotion render has its own silent audio track.
#   tools/export.sh <output.mp4>
set -e
cd "$(dirname "$0")/.."
OUT=$(python3 -c "import json;print(json.load(open('src/plan.json'))['out'])")
ffmpeg -v error -y -i out/film.mp4 -i out/mix.wav -map 0:v -map 1:a \
  -vf "scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -x264-params colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv -r 30 -t "$OUT" \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$1"
ffprobe -v error -show_entries stream=codec_name,width,height,duration,color_space,color_primaries,color_transfer,sample_rate -of compact=p=0 "$1"
ffmpeg -hide_banner -i "$1" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
