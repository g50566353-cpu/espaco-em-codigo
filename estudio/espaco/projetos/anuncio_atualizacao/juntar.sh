#!/bin/bash
# Monta em quatro partes ao mesmo tempo e junta com o som. Uso: bash juntar.sh
set -e; cd "$(dirname "$0")"; Q=$(python3 -c "import json;print(json.load(open('cortes.json'))['quadros'])"); P=$(( (Q / 4 / 24 + 1) * 24 )); : > saida/partes.txt
for i in 0 1 2 3; do a=$((i * P)); b=$((a + P)); [ $b -gt $Q ] && b=$Q; echo "file 'mudo_$a.mp4'" >> saida/partes.txt; node montar.cjs --trecho $a,$b & done; wait
D=$(python3 -c "print($Q/24)"); cd saida; ffmpeg -y -v error -f concat -safe 0 -i partes.txt -i som.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t $D ../entrega/procurei-e-achei-atualizacao.mp4; ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv=p=0 ../entrega/procurei-e-achei-atualizacao.mp4
