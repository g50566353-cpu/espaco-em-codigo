#!/bin/bash
# As cinco tomadas da voz Archie (Higgsfield, elevenlabs_v4, 01/01/2027). voz_final/ fica fora do git: este arquivo traz tudo de volta.
cd "$(dirname "$0")/.."; mkdir -p voz_final/bruto; U=https://d8j0ntlcm91z4.cloudfront.net/user_3Ni7Q5Y8xDuBCf6aJKcG0SSYLvM
i=1; for f in 122806_ad740570-1c64-40ec-80ab-3a613330f409 122919_2a7dd1b6-ff2e-40e4-849e-6e4ebbd72897 122920_3b6f80f8-057e-4ecc-8519-f24fad8b9ac8 122921_7a4b2e42-6d35-4acf-be5b-a90a44a411ba 122922_2614f3e9-52a1-4395-82f6-e305b44055fb; do curl -fsS -o voz_final/bruto/bloco$i.mp3 "$U/hf_20270101_$f.mp3"; i=$((i+1)); done
