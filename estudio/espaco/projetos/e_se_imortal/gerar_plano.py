#!/usr/bin/env python3
"""Gera o plano.json de "E se você fosse imortal?" (câmera, sons e nomes). Estações no eixo x: as do extra.js."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
X = dict(FESTA=0, VASO=16, BANCO=32, FATIA=48, MEDUSA=100, MAPA=150, PRAIA=200, ESPACO=300)
def cam(x, y, z, az, el, dist, mm=28): return {'alvo': [x, y, z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
V, B, F, M, P, S, E = (X[k] for k in ('VASO', 'BANCO', 'FATIA', 'MEDUSA', 'MAPA', 'PRAIA', 'ESPACO'))
K = F + 6.2
INICIO = cam(0, 1.35, 1.4, -6, 2, 3.6)
PLANOS = [
 ('inicio', 'o rosto dele na luz das velas', 'mascote', cam(0, 1.5, 1.2, 2, 3, 4.6), {}),
 ('A2', 'o bolo gigante de mil anos', 'bolo', cam(0, 2.5, -1.0, 5, 6, 10.5), {}),
 ('A2.2', 'mil velas acesas', 'bolo', cam(0, 2.75, -1.4, -5, 10, 9.6), {}),
 ('J1', 'a água-viva', 'medusa', cam(M, 2.45, 0, -4, 0, 4.2), {'cam_de': cam(M, 2.45, 0, 6, 0, 5.2)}),
 ('J1.3', 'menor que a unha', 'medusa', cam(M + 0.1, 2.4, -0.5, 0, 1, 6.0), {}),
 ('J2', 'ela se machuca e cai', 'medusa', cam(M, 1.6, 0, 4, 3, 5.4), {'cam_de': cam(M, 2.0, 0, 4, 2, 5.0)}),
 ('J2:bebê', 'vira um pólipo', 'polipo', cam(M, 1.35, 0, -4, 4, 4.0), {}),
 ('J2.3', 'nasce uma água-viva nova', 'polipo', cam(M, 1.75, 0, 0, 3, 5.4), {}),
 ('K1', 'os anos passam e ele anda', 'mascote', cam(V - 0.1, 1.5, 0, 3, 3, 6.4), {'cam_de': cam(V - 0.2, 1.4, 0, -6, 3, 5.8)}),
 ('K1.4', 'o vaso despenca do lado', 'vaso', cam(V + 0.1, 1.25, 0, -2, 5, 6.2), {}),
 ('K2', 'a bolha dourada', 'mascote', cam(V - 0.4, 1.5, 0, 2, 3, 6.9), {}),
 ('B1', 'a melhor amiga cresce', 'amiga', cam(B - 0.05, 1.3, 0, 1, 3, 6.9), {'cam_de': cam(B - 0.05, 1.25, 0, 6, 3, 7.2)}),
 ('B1.3', 'ele continua igual', 'mascote', cam(B - 0.85, 1.35, 0.2, -2, 2, 4.2), {'curva': 'chega'}),
 ('B2', 'outras amigas passam', 'amiga', cam(B - 0.1, 1.35, 0, -3, 3, 7.0), {'cam_de': cam(B - 0.05, 1.35, 0, 2, 3, 7.3)}),
 ('B2.2', 'o banco vazio', 'banco', cam(B + 0.0, 1.4, -0.8, 3, 4, 7.8), {}),
 ('C1', 'o bolo de dez anos', 'bolo10', cam(F, 1.1, -0.2, -2, 13, 5.6), {'cam_de': cam(F, 1.15, -0.2, -9, 12, 6.0)}),
 ('C1.2', 'uma fatia de dez', 'bolo10', cam(F, 1.15, 0, 3, 15, 4.9), {}),
 ('C2', 'o bolo de mil anos', 'farelo', cam(K, 1.35, -0.2, 3, 12, 6.0), {'cam_de': cam(K, 1.35, -0.2, 9, 12, 6.4)}),
 ('C2.2', 'um farelo', 'farelo', cam(K, 1.4, 0, -2, 8, 4.9), {}),
 ('E1', 'as peças do mapa', 'mapa', cam(P - 0.1, 0.1, 0.1, 0, 52, 14.0), {'cam_de': cam(P - 0.3, 0.1, 0.1, -4, 52, 15.5)}),
 ('E1.2', 'as Américas encostam na África', 'mapa', cam(P + 0.7, 0.2, 0.2, 2, 47, 10.6), {}),
 ('E2', 'do Brasil até a África a pé', 'mascote', cam(P + 1.0, 0.35, 0.3, 0, 42, 9.2), {}),
 ('F1', 'o Sol cresce', 'sol', cam(S + 0.2, 2.6, 0, -2, 1, 8.8), {'cam_de': cam(S + 0.2, 2.5, 0, 3, 2, 8.2)}),
 ('F1.3', 'o mar começa a secar', 'mar', cam(S - 0.1, 1.5, -1.0, 3, 11, 9.4), {}),
 ('G1', 'a Terra e o Sol', 'terra', cam(E, 2.5, -1.2, 0, 0, 10.5), {'cam_de': cam(E, 2.5, -1.2, 4, 0, 11.0)}),
 ('G1.3', 'o Sol engole a Terra', 'terra', cam(E, 2.0, -1.2, -3, 0, 8.6), {}),
 ('G2', 'boiando no escuro', 'mascote', cam(E, 1.75, 0, 3, 2, 8.4), {'cam_de': cam(E - 0.35, 1.6, 0, -4, 2, 5.0)}),
 ('G3', 'o rosto e o banco vazio', 'mascote', cam(E, 1.8, 0, -2, 1, 6.2), {'cam_de': cam(E, 1.75, 0, 5, 1, 7.2)}),
 ('Q1', 'de volta à festa, com as amigas', 'mascote', cam(0, 1.7, 1.2, -3, 4, 7.2), {'cam_de': cam(0, 1.9, 1.0, 5, 4, 8.0)}),
 ('Q1.3', 'ele acena', 'mascote', cam(0, 1.6, 1.4, 5, 3, 6.0), {}),
]
SONS = [('A1:imortal', 'plim'), ('A2.2', 'plim'), ('J1.2', 'tique'), ('J2:machuca', 'tique'), ('J2:bebê', 'plim'), ('J2.3', 'plim'), ('K1:acidente', 'impacto'), ('K2:nada', 'plim'), ('B1:cresce', 'tique'), ('B1:velhinha', 'tique'), ('B2.2', 'grave'), ('C1:fatia', 'plim'), ('C2:farelo', 'plim'), ('E1:juntar', 'grave'), ('E2:pé', 'plim'), ('F1.2', 'grave'), ('G1:incha', 'grave'), ('G1:engolir', 'impacto'), ('G3:sobrar', 'grave'), ('Q1', 'plim')]
NOMES = ['mascote', 'bolo', 'medusa', 'polipo', 'vaso', 'amiga', 'banco', 'bolo10', 'farelo', 'mapa', 'sol', 'mar', 'gigante', 'terra']
planos, ant = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cd = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    planos.append({'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cd is None, 'compo': {'x': 0.5, 'y': 0.37}, 'camera': {'de': cd or ant, 'para': para, 'curva': curva}, 'heroi': heroi, **op}); ant = para
eventos = [{'tipo': 'som', 'em': e, 'nota': n} for e, n in SONS] + [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': 'E se você fosse imortal?', 'estilo': 'vivo', 'poeira': False, 'cauda': 1.7, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(planos), 'planos')
