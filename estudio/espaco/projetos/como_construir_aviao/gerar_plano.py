#!/usr/bin/env python3
"""Gera o plano.json de "Como é construído um avião".

Coordenadas do mundo (as mesmas do extra.js), em metros: o avião na origem, nariz para +x, asas em z; a câmera
do lado +z. O mascote em (-21, 0, 9). O trem chega pela esquerda; o avião sai voando pela direita.
"""
import json, sys
SAIDA = sys.argv[1] if len(sys.argv) > 1 else 'estudio/espaco/projetos/como_construir_aviao/plano.json'

def cam(alvo, az, el, dist, mm=28):
    return {'alvo': [round(v, 2) for v in alvo], 'az': az, 'el': el, 'dist': dist, 'mm': mm}

INICIO = cam((-10, 5, 40), -18, 3, 52)
M = (-24, 5.2, 64)          # o mascote (a cabeça dele)
PLANOS = [
    ('inicio', 'o mascote na frente do avião pronto', 'aviao', cam((-8, 5, 36), -14, 3, 52), {}),
    ('A1.2', 'o avião se abre em peças e rebites', 'pecas', cam((0, 8, 6), -12, 6, 108), {}),
    ('A2', 'as peças vão embora; aparece o galpão', 'galpao', cam((8, 14, -10), -6, 8, 140), {}),
    ('B1', 'o trem chega do horizonte com o corpo', 'trem', cam((-50, 4, 0), 58, 3, 75), {'cam_de': cam((-70, 4, 0), 62, 3, 80)}),
    ('B1.3', 'o trem para embaixo do guindaste', 'trem', cam((-12, 5, 2), -20, 4, 96), {}),
    ('B2', 'o corpo fica transparente: os canos', 'canos', cam((0, 6, 0), -8, 6, 62), {}),
    ('B2.2', 'os fios acendem do nariz à cauda', 'fios', cam((2, 6.5, 0), 8, 5, 58), {}),
    ('C1', 'o guindaste desce e pega o corpo', 'guindaste', cam((0, 12, 0), -16, 10, 80), {}),
    ('C1.2', 'o corpo sobe; o trem vai embora', 'corpo', cam((0, 11, 0), -22, 6, 80), {}),
    ('C1.3', 'as asas chegam dos dois lados', 'asas', cam((-2, 10, 6), -34, 22, 96), {}),
    ('C2', 'a asa fica transparente', 'asas', cam((0, 10, 9), -6, 28, 70), {}),
    ('C2.2', 'o tanque enche de combustível', 'tanque', cam((0, 10, 10), 10, 38, 58), {}),
    ('D1', 'a cauda desce', 'cauda', cam((-10, 13, 0), -34, 10, 66), {'cam_de': cam((-8, 13, 0), -40, 12, 72)}),
    ('D1.2', 'as rodas e o avião no chão', 'rodas', cam((0, 6, 4), -18, 6, 76), {}),
    ('D2', 'a Taina e o medidor', 'aviao', cam((8, 5, 8), 16, 8, 72), {}),
    ('D2.2', 'o avião incha de ar', 'ar', cam((2, 6, 2), 6, 12, 86), {}),
    ('D2.4', 'a agulha passa do dobro', 'ar', cam((14, 5, 12), 26, 6, 40), {}),
    ('D3', 'o Léo traz os motores', 'motores', cam((3, 4, 10), -8, 8, 42), {'cam_de': cam((2, 4, 10), -16, 8, 48)}),
    ('D3.2', 'o motor encaixa e a ventoinha gira', 'motores', cam((4, 4, 9), 12, 5, 62), {}),
    ('D4', 'as lâmpadas dos dias acendem', 'semanas', cam((0, 3, 14), -4, 30, 100), {}),
    ('E1', 'o arco de pintura passa', 'pintura', cam((0, 8, 0), -14, 10, 112), {}),
    ('E1.2', 'a cor fica para trás', 'tinta', cam((4, 7, 0), 10, 8, 104), {}),
    ('E2', 'o avião pintado, pronto', 'aviao', cam((0, 5.5, 4), -20, 6, 74), {}),
    ('E2.2', 'ele corre para a pista', 'voo', cam((40, 8, 0), -17, 3, 100), {'borrao': False}),
    ('E2.3', 'decola: o voo de teste', 'voo', cam((120, 20, 0), -26, 3, 75), {'borrao': False}),
    ('Q1', 'o mascote de frente', 'mascote', cam(M, 0, 4, 26), {'cam_de': cam(M, -8, 4, 30)}),
    ('Q1.2', 'a janela', 'janela', cam((-27, 5.2, 64), -6, 4, 34), {}),
    ('Q1.3', 'o corredor', 'mascote', cam((-19, 3.5, 63), 8, 12, 28), {}),
    ('Q1.4', 'ele acena', 'mascote', cam(M, 0, 4, 30), {}),
]
SONS = [('A1:pecas', 'plim'), ('A2:fabrica', 'grave'), ('B1:trem', 'tique'), ('B1:tres', 'plim'),
        ('B2:canos', 'tique'), ('B2:cinquenta', 'plim'), ('C1:guindaste', 'grave'), ('C1:asas', 'impacto'),
        ('C2:tanque', 'plim'), ('D1:cauda', 'tique'), ('D1:rodas', 'tique'), ('D2:ar', 'grave'), ('D2:dobro', 'plim'),
        ('D3:motores', 'impacto'), ('D4:duas', 'plim'), ('E1:pintura', 'tique'), ('E2.2:voo', 'grave'), ('Q1:comenta', 'tique')]
TREMORES = [('C1:asas', 0.003, 0.25), ('D3:motores', 0.003, 0.25)]
NOMES = ['mascote', 'aviao', 'pecas', 'galpao', 'corpo', 'trem', 'canos', 'fios', 'guindaste', 'asas', 'tanque', 'cauda',
         'rodas', 'ar', 'motores', 'semanas', 'pintura', 'tinta', 'voo', 'janela']

planos, anterior = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cam_de = op.pop('cam_de', None)
    p = {'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cam_de is None, 'compo': {'x': 0.5, 'y': 0.37},
         'camera': {'de': cam_de or anterior, 'para': para, 'curva': 'suave'}, 'heroi': heroi}
    p.update(op); planos.append(p); anterior = para
eventos = [{'tipo': 'som', 'em': em, 'nota': n} for em, n in SONS]
eventos += [{'tipo': 'tremor', 'em': em, 'forca': f, 'dur': d} for em, f, d in TREMORES]
eventos += [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
plano = {'titulo': 'Como é construído um avião', 'estilo': 'vivo', 'poeira': False, 'cauda': 1.7, 'extra': 'extra.js',
         'objetos': {}, 'planos': planos, 'eventos': eventos}
json.dump(plano, open(SAIDA, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(planos)} planos, {len(eventos)} eventos -> {SAIDA}')
