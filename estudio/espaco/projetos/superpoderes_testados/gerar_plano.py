#!/usr/bin/env python3
"""Gera o plano.json dos 5 superpoderes (câmera, sons e nomes). Deitado, 16:9. Rodar com --ate B gera só até o capítulo B.
A 28 mm, a tela mostra cerca de 0,48 x a distância na altura e 0,86 x na largura. P(de, novo, heroi, para, cam_de): com cam_de é corte;
sem ele, a câmera segue de onde parou. Plano com carimbo ou título leva **SEM (sem legenda) e carimbo também vai sem borrão."""
import json, os, re, unicodedata
AQUI = os.path.dirname(os.path.abspath(__file__))
def cam(x, y, z, az, el, dist, mm=28): return {'alvo': [round(x, 2), round(y, 2), round(z, 2)], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
X = dict(RUA=0, PALCO=200, PISTA=300, SOLA=400, CEU=500, LAB=600, RADAR=660, QUARTO=720, OLHO=780, FOTO=840, CORRE=900, LANCHE=960, FOTON=1020, AR=1080, COZINHA=1140, CORPO=1200, PREDIO=1260, FORNO=1320, FIM=1380)
CAR, TIT, BOR = {'legenda': False, 'borrao': False}, {'legenda': False}, {'borrao': False}
PLANOS, SONS, TREMORES = [], [], []
def P(de, novo, heroi, para, cam_de=None, **op):
    if cam_de: op['cam_de'] = cam_de
    PLANOS.append((de, novo, heroi, para, op))
exec(open(os.path.join(AQUI, 'cameras.py'), encoding='utf-8').read())
r = json.load(open(os.path.join(AQUI, 'roteiro.json')))
NOMES = sorted({n for f in r['falas'] for p in f['pedacos'] for n in p.split('|')[1].split(',')} | {'mascote'})
planos, anterior = [], cam(0, 2, 0, 0, 4, 10)
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cam_de = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    p = {'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cam_de is None, 'compo': {'x': 0.5, 'y': 0.45}, 'camera': {'de': cam_de or anterior, 'para': para, 'curva': curva}, 'heroi': heroi}
    p.update(op); planos.append(p); anterior = para
FORCA = {'trava': 1.7, 'carimbo': 1.35, 'trinco': 1.9}   # os sons secos têm de aparecer por cima da voz
eventos = [{'tipo': 'som', 'em': e if isinstance(e, str) else f'inicio+{e}', 'nota': n, 'volume': round(v * FORCA.get(n, 1), 2)} for e, n, v in SONS] + [{'tipo': 'tremor', 'em': em, 'forca': f, 'dur': d} for em, f, d in TREMORES]
eventos += [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': r['titulo'], 'formato': 'deitado', 'estilo': 'vivo', 'poeira': False, 'cauda': 0.35, 'legenda_blocos': 3, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# nomes pedidos no roteiro que ninguém registra, e instantes citados que não existem na fala: aparecem aqui antes de gastar um render
cod = ''.join(open(os.path.join(AQUI, 'capitulos', f), encoding='utf-8').read() for f in sorted(os.listdir(os.path.join(AQUI, 'capitulos')))) + open(os.path.join(AQUI, 'extra.js'), encoding='utf-8').read()
falta = [n for n in NOMES if f"REG('{n}'" not in cod]; print(f'{len(planos)} planos, {len(eventos)} eventos;', 'nomes sem REG: ' + ', '.join(falta) if falta else 'todos os nomes registrados')
limpa = lambda s: ''.join(ch for ch in unicodedata.normalize('NFD', s.lower()) if ch.isalnum())
ped = {f['id']: [[limpa(w) for w in p.split('|')[0].replace('*', '').split()] for p in f['pedacos']] for f in r['falas']}
cod += open(os.path.join(AQUI, 'cameras.py'), encoding='utf-8').read(); ruins = set()
for i, n, w in re.findall(r"'([A-G]\d+)(?:\.(\d))?(?::([a-z0-9]+))?(?:\.fim)?(?:[+-][\d.]+)?'", cod):
    if i not in ped or (n and int(n) > len(ped[i])) or (w and not any(q.startswith(w) for p in (ped[i][int(n) - 1:int(n)] if n else ped[i]) for q in p)): ruins.add(i + ('.' + n if n else '') + (':' + w if w else ''))
if ruins: print('INSTANTES QUE NÃO EXISTEM:', ', '.join(sorted(ruins)))
