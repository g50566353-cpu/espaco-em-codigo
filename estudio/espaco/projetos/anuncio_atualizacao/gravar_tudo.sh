#!/bin/bash
# Grava todas as cenas do anúncio, quatro processos de cada vez. Uso: bash gravar_tudo.sh
cd "$(dirname "$0")"; g() { node gravar.cjs "$@" || echo "FALHOU $*"; }
(g a,e,i,o,t,n) & (g c,b,g,m,u,z) & (g d,h,j,r,x; g v --aparelho tablet) & (g f,l,p,q,s; g v --aparelho celular; g v --aparelho computador) & wait; echo pronto
