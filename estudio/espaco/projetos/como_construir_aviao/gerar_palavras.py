#!/usr/bin/env python3
"""Gera palavras_tempo.js (o começo e o fim de cada palavra) a partir do linhas.json, para a boca do mascote."""
import json, os
aqui = os.path.dirname(os.path.abspath(__file__))
l = json.load(open(os.path.join(aqui, 'linhas.json')))
ps = [[round(w['t0'], 3), round(w['t1'], 3)] for f in l['linhas'] for p in f['pedacos'] for w in p['palavras']]
with open(os.path.join(aqui, 'palavras_tempo.js'), 'w') as f:
    f.write('// Gerado de linhas.json por gerar_palavras.py: o começo e o fim de cada palavra (para a boca do mascote).\n')
    f.write('export const PALAVRAS = ' + json.dumps(ps) + ';\n')
print(len(ps), 'palavras')
