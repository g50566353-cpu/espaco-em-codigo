#!/bin/sh
# Refaz a voz e os tempos a partir da tomada única, na ordem certa.
cd "$(dirname "$0")/.." && python3 gerar_roteiro.py >/dev/null && python3 voz_archie/apertar.py && python3 voz_archie/cortar.py && node voz_archie/montar_linhas.mjs && python3 gerar_palavras.py
