#!/bin/bash
# Roda todas as conferências no arquivo único, quatro de cada vez. Uso: bash testes/tudo.sh
cd "$(dirname "$0")/.." && node ferramentas/montar.mjs && node testes/arquivo.cjs && node testes/mundo.mjs | tail -1
export URL_JOGO="file://$PWD/PROCUREI-E-ACHEI-GAME.html"; O=$(mktemp -d); export PASTA=${PASTA:-$O}; r() { n=$1; shift; timeout 200 "$@" > "$O/$n.txt" 2>&1 && echo "certo  $n" || { echo "FALHOU $n"; tail -c 900 "$O/$n.txt"; }; }
(r saida node testes/saida.cjs; r emprestimo node testes/emprestimo.cjs; r comercio node testes/comercio.cjs; r pisca-dentro node testes/pisca-dentro.cjs; r teclado node testes/jogar.cjs pc; r toque node testes/jogar.cjs toque; r girado node testes/jogar.cjs girado; r tablet node testes/telas.cjs tablet; r detalhes node testes/detalhes.cjs; r barcos node testes/barcos.cjs) &
(r transito node testes/convivio.cjs transito; r gente node testes/convivio.cjs gente; r telas-pc node testes/telas.cjs pc; r pisca0 node testes/pisca.cjs 0 2) &
(r varredura node testes/convivio.cjs varredura; r varredura2 node testes/convivio.cjs varredura2; r veiculos node testes/convivio.cjs veiculos; r deitado node testes/telas.cjs deitado; r pisca1 node testes/pisca.cjs 1 2) &
(r missoes1 node testes/robo.cjs pao pizza totó plantao fogo onibus; r missoes2 node testes/robo.cjs corrida roca obra baleia helicoptero aviao festa; r celular node testes/telas.cjs celular; r pequeno node testes/telas.cjs pequeno) & wait
