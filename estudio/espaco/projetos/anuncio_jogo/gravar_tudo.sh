#!/bin/bash
# Grava todas as cenas do anúncio, quatro processos de cada vez. Uso: bash gravar_tudo.sh
cd "$(dirname "$0")"; g() { node gravar.cjs "$@" || echo "FALHOU $*"; }
(g a,e,i,o,t; g v --aparelho celular) & (g c,b,g,m,u) & (g d,h,j,n,r; g v --aparelho tablet) & (g f,l,p,q,s,x,z; g v --aparelho computador) & wait; echo pronto
