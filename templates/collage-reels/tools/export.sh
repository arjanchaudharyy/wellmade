#!/bin/sh
# Picture + mix -> one 9:16 file for Reels, TikTok, Shorts and WhatsApp: H.264, bt709, limited range, AAC 48 kHz at -14 LUFS, fast start.
# Remotion writes full-range bt601 pixels. The scale filter converts them to limited-range bt709, so the tags match the pixels.
# Without it, a player or app that trusts the tags (WhatsApp, Instagram) shifts the colors, reds most.
# The explicit -map lines matter: the Remotion render has its own silent track.
# loudnorm alone let sharp UI clicks reach -0.8 dBTP after AAC. The limiter after it holds the true peak under -1 dBTP.
# loudnorm runs twice: the first pass measures the mix, the second applies one fixed gain. One pass left a 20 s film near -15 LUFS.
#   sh tools/export.sh <output.mp4>
set -e
cd "$(dirname "$0")/.."
OUT=$(python3 -c "import json;print(json.load(open('src/plan.json'))['out'])")
M=$(ffmpeg -hide_banner -i out/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | python3 -c "
import json, sys
t = sys.stdin.read(); m = json.loads(t[t.rindex('{'):t.rindex('}') + 1])
print(f\"measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true\")")
ffmpeg -v error -y -i out/reel.mp4 -i out/mix.wav -map 0:v -map 1:a \
  -vf "scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p \
  -x264-params colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv -r 30 -t "$OUT" \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:$M,aresample=48000,alimiter=limit=0.79:level=false:attack=1:release=50" -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$1"
ffprobe -v error -show_entries stream=codec_name,width,height,duration,color_space,sample_rate -of compact=p=0 "$1"
ffmpeg -hide_banner -i "$1" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
