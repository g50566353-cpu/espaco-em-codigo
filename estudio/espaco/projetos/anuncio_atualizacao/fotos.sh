#!/bin/bash
# Três fotos de prova por cena, numa folha só. Uso: bash fotos.sh a,b c,d ... (um processo por grupo)
cd "$(dirname "$0")"; for g in "$@"; do node gravar.cjs "$g" --fotos & done; wait
