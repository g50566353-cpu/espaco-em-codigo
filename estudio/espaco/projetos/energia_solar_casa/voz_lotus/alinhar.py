#!/usr/bin/env python3
"""Alinha as palavras ouvidas na narração inteira com as palavras do roteiro e escreve palavras1..5.json, que o cortar.py usa.
Entrada: voz_final/bruto/ouvidas.json, lista de [início_ms, fim_ms, texto] no tempo de narracao.mp4 (transcrição do OpusClip AI Producer),
e voz_final/bruto/inicios.json, com o início de cada bloco. Um número ouvido como uma palavra só ("150") é dividido entre as palavras do roteiro."""
import json, os, unicodedata, difflib
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRUTO = os.path.join(AQUI, 'voz_final/bruto')
limpa = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if c.isalnum())
ouv = json.load(open(os.path.join(BRUTO, 'ouvidas.json')))
ini = json.load(open(os.path.join(BRUTO, 'inicios.json')))
r = json.load(open(os.path.join(AQUI, 'roteiro.json')))
esc = [(f['id'], p) for f in r['falas'] for p in ' '.join(x.split('|')[0].replace('*', '') for x in f['pedacos']).split()]
# Trechos que faltaram entre as páginas da transcrição: limites lidos nos segmentos e nos silêncios do áudio.
FALTAM = {'D11': [(['uma.'], 159080, 159260)], 'D12': [(['O', 'resto', 'vira', 'calor,'], 159660, 160780)],
          'F8': [(['E', 'se', 'a', 'bateria', 'encher,'], 251340, 252610)], 'I1': [(['cada'], 337490, 337690), (['disjuntor'], 337740, 338590), (['protege'], 338670, 339110)]}

def reparte(palavras, a, b):
    pesos = [len(limpa(p)) + 1 for p in palavras]; soma = sum(pesos); t = a; saida = []
    for p, k in zip(palavras, pesos):
        d = (b - a) * k / soma; saida.append((p, t, t + d)); t += d
    return saida

tempos = []
sm = difflib.SequenceMatcher(None, [limpa(o[2]) for o in ouv], [limpa(p) for _, p in esc], autojunk=False)
for op, a, b, c, d in sm.get_opcodes():
    if op == 'equal':
        tempos += [(esc[c + k][1], ouv[a + k][0], ouv[a + k][1]) for k in range(b - a)]
    elif op == 'replace':
        tempos += reparte([p for _, p in esc[c:d]], ouv[a][0], ouv[b - 1][1])
    elif op == 'insert':
        for f in dict.fromkeys(i for i, _ in esc[c:d]):
            for ps, x, y in FALTAM[f]: tempos += reparte(ps, x, y)
    else:
        print('ouvida a mais, ignorada:', [o[2] for o in ouv[a:b]])
assert [t[0] for t in tempos] == [p for _, p in esc], 'as palavras alinhadas não são as do roteiro'
assert all(x[1] < x[2] for x in tempos) and all(x[2] <= y[1] + 1 for x, y in zip(tempos, tempos[1:])), 'tempos fora de ordem'
for n, letras in enumerate(['AB', 'CD', 'EF', 'GH', 'IJQ'], 1):
    t0 = ini[n - 1][0]
    ws = [{'type': 'word', 'text': t, 'start': round(a / 1000 - t0, 3), 'end': round(b / 1000 - t0, 3)} for (t, a, b), (i, _) in zip(tempos, esc) if i[0] in letras]
    assert ws[0]['start'] >= 0 and ws[-1]['end'] <= ini[n - 1][1] + 0.05, f'bloco {n}: palavra fora do bloco'
    json.dump({'words': ws}, open(os.path.join(BRUTO, f'palavras{n}.json'), 'w'), ensure_ascii=False)
    print(f'bloco {n}: {len(ws)} palavras, de {ws[0]["start"]} a {ws[-1]["end"]} s')
