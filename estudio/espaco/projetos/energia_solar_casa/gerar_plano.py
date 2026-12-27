#!/usr/bin/env python3
"""Gera o plano.json de "Do Sol até a lâmpada" (câmera, sons e nomes). Deitado, 16:9.

A casa fica na origem; os estúdios dos mergulhos ficam no eixo x (ESTACAO no extra.js). A 28 mm, a tela mostra
cerca de 0,48 x a distância na altura e 0,86 x na largura. cam_de = corte; sem ele, a câmera segue de onde parou.
"""
import json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
def cam(x, y, z, az, el, dist, mm=28):
    return {'alvo': [round(x, 2), y, z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
SOL, QUA, CAD, FAT, CAR, CEL, SER, LIN, CHA, ION, MOR, CIC, DRI, CON, COR, CTA = [100 + 60 * i for i in range(16)]
INICIO = cam(0, 4.2, -4, 0, 9, 52)
PLANOS = []
def P(de, novo, heroi, para, cam_de=None, **op):
    if cam_de: op['cam_de'] = cam_de
    PLANOS.append((de, novo, heroi, para, op))
exec(open(os.path.join(AQUI, 'cameras.py'), encoding='utf-8').read())
r = json.load(open(os.path.join(AQUI, 'roteiro.json')))
NOMES = sorted({n for f in r['falas'] for p in f['pedacos'] for n in p.split('|')[1].split(',')} | {'mascote', 'casa'})
planos, anterior = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cam_de = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    p = {'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cam_de is None, 'compo': {'x': 0.5, 'y': 0.45},
         'camera': {'de': cam_de or anterior, 'para': para, 'curva': curva}, 'heroi': heroi}
    p.update(op); planos.append(p); anterior = para
eventos = [{'tipo': 'som', 'em': em, 'nota': n} for em, n in SONS] + [{'tipo': 'tremor', 'em': em, 'forca': f, 'dur': d} for em, f, d in TREMORES]
eventos += [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': r['titulo'], 'formato': 'deitado', 'estilo': 'vivo', 'poeira': False, 'cauda': 2.2, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# nome pedido no roteiro que nenhum capítulo registra: aparece aqui antes de gastar um render
cod = ''.join(open(os.path.join(AQUI, 'capitulos', f), encoding='utf-8').read() for f in sorted(os.listdir(os.path.join(AQUI, 'capitulos')))) + open(os.path.join(AQUI, 'extra.js'), encoding='utf-8').read()
falta = [n for n in NOMES if f"REG('{n}'" not in cod]
print(f'{len(planos)} planos, {len(eventos)} eventos;', 'nomes sem REG: ' + ', '.join(falta) if falta else 'todos os nomes registrados')
# instantes citados no código e nas câmeras que não existem no roteiro (pedaço a mais ou palavra que não foi dita)
import unicodedata
limpa = lambda s: ''.join(ch for ch in unicodedata.normalize('NFD', s.lower()) if ch.isalnum())
ped = {f['id']: [[limpa(w) for w in p.split('|')[0].replace('*', '').replace('-', ' ').split()] + [limpa(w) for w in p.split('|')[0].replace('*', '').split()] for p in f['pedacos']] for f in r['falas']}
cod += open(os.path.join(AQUI, 'cameras.py'), encoding='utf-8').read()
ruins = set()
for i, n, w in re.findall(r"'([A-Z]\d+)(?:\.(\d))?(?::([a-z0-9]+))?'", cod):
    if i not in ped or (n and int(n) > len(ped[i])) or (w and not any(w in p for p in (ped[i][int(n) - 1:int(n)] if n else ped[i]))): ruins.add(i + ('.' + n if n else '') + (':' + w if w else ''))
if ruins: print('INSTANTES QUE NÃO EXISTEM:', ', '.join(sorted(ruins)))
