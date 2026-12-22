#!/usr/bin/env bash
# Abre a Zabelê no Mac e no Linux. Na primeira vez, mostra o que vai instalar e pergunta.
set -euo pipefail
cd "$(dirname "$0")"

PY=""
for candidato in python3.14 python3.13 python3.12 python3.11 python3; do
  if command -v "$candidato" >/dev/null && "$candidato" -c 'import sys; sys.exit(sys.version_info < (3, 11))' 2>/dev/null; then PY="$candidato"; break; fi
done
if [ -z "$PY" ]; then
  echo "Falta o Python 3.11 ou mais novo. Baixe em https://www.python.org/downloads/ e abra este arquivo de novo."
  exit 1
fi

if ! cmp -s requirements.txt .venv/instalado.txt; then
  echo "Para funcionar, a Zabelê precisa destes pacotes, baixados do pypi.org para a pasta .venv daqui de dentro:"
  echo
  grep -v '^#' requirements.txt | sed 's/^/  /'
  echo
  read -r -p "Posso instalar? (s/n) " resposta
  case "$resposta" in [sS]*) ;; *) echo "Nada foi instalado."; exit 0 ;; esac
  "$PY" -m venv .venv
  .venv/bin/python -m pip install --quiet --index-url https://pypi.org/simple -r requirements.txt
  cp requirements.txt .venv/instalado.txt
fi
exec .venv/bin/python -m app "$@"
