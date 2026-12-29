#!/bin/bash
# Junta as quatro partes e o som. Uso: bash juntar.sh
cd "$(dirname "$0")/saida"; printf "file 'mudo_%s.mp4'\n" 0 253 506 760 > partes.txt
ffmpeg -y -v error -f concat -safe 0 -i partes.txt -i som.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t 42.208 ../entrega/procurei-e-achei-game.mp4
