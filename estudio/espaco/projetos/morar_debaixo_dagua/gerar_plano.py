#!/usr/bin/env python3
"""Gera o plano.json de "E se você respirasse debaixo d'água?" (câmera, sons e nomes). Estações no eixo x: as do extra.js."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
X = dict(SALA=0, CALOR=9, CORES=18, SOM=27, SEDE=36, PEIXE=45, BAJAU=54, BACO=63)
def cam(x, y, z, az, el, dist, mm=28): return {'alvo': [x, y, z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
B, C, D, E, P, J, S = (X[k] for k in ('CALOR', 'CORES', 'SOM', 'SEDE', 'PEIXE', 'BAJAU', 'BACO'))
INICIO = cam(0, 1.95, 0.7, -8, 2, 4.6)
PLANOS = [
 ('inicio', 'ele nadando e respirando', 'mascote', cam(0, 1.95, 0.7, 2, 2, 5.4), {}),
 ('A2', 'a casa no fundo do mar', 'mascote', cam(0, 2.2, -0.6, 4, 4, 9.6), {}),
 ('A2.3', 'a baleia na janela', 'baleia', cam(0, 2.3, -1.4, -3, 3, 8.0), {}),
 ('A3', 'o rosto preocupado', 'mascote', cam(0, 1.35, 0.7, 3, 3, 4.8), {'curva': 'chega'}),
 ('B1', 'o calor escapa', 'mascote', cam(B, 1.45, 0, -2, 4, 7.4), {'cam_de': cam(B, 1.4, 0, -8, 4, 7.9)}),
 ('B1.4', 'na bolha de ar, quase nada', 'bolha', cam(B + 0.08, 1.4, 0, 5, 4, 7.3), {}),
 ('B2', 'ele treme, azul de frio', 'mascote', cam(B - 0.95, 1.35, 0, 0, 3, 4.6), {'curva': 'chega'}),
 ('C1', 'o dedo ralado', 'dedo', cam(C + 0.25, 1.75, 0, 2, 2, 3.9), {'cam_de': cam(C + 0.2, 1.6, 0, 8, 2, 4.4)}),
 ('C1:verde', 'sangue verde', 'dedo', cam(C + 0.35, 1.9, 0, -2, 1, 3.0), {}),
 ('C2', 'as cores descem', 'cores', cam(C + 0.35, 4.3, -0.6, -3, 2, 12.4), {'cam_de': cam(C + 0.35, 5.2, -0.6, 2, 1, 12.0)}),
 ('C2.3', 'só o azul chega embaixo', 'cores', cam(C + 0.4, 3.4, -0.6, -6, 3, 10.6), {}),
 ('D1', 'alguém chama', 'mascote', cam(D + 0.1, 1.45, 0, 3, 3, 6.6), {'cam_de': cam(D + 0.15, 1.4, 0, 9, 3, 7.0)}),
 ('D2', 'o som corre', 'som', cam(D + 0.1, 1.5, 0, -4, 3, 6.4), {}),
 ('D2.4', 'os dois ouvidos ao mesmo tempo', 'mascote', cam(D - 0.75, 1.4, 0, -2, 2, 3.7), {'curva': 'chega'}),
 ('E1', 'água por todo lado', 'mascote', cam(E - 0.3, 1.4, 0, 0, 3, 5.6), {'cam_de': cam(E - 0.4, 1.4, 0, -8, 4, 6.0)}),
 ('E1.2', 'o copo salgado', 'copo', cam(E + 0.0, 1.3, 0, 3, 5, 6.9), {}),
 ('E2.2', 'ele murcha', 'mascote', cam(E - 0.35, 1.3, 0, -2, 3, 5.7), {'curva': 'chega'}),
 ('E3', 'o peixe chega', 'peixe', cam(P + 0.05, 1.8, 0, 0, 3, 5.6), {'cam_de': cam(P + 0.3, 1.8, 0, 6, 3, 6.0)}),
 ('E3.2', 'o sal sai pela guelra', 'sal', cam(P + 0.0, 1.85, 0.2, -6, 3, 4.8), {}),
 ('F1', 'o mergulhador Bajau', 'bajau', cam(J + 0.1, 7.4, -0.4, -4, -6, 8.2), {'cam_de': cam(J + 0.4, 8.6, -0.4, 4, -10, 8.0)}),
 ('F1.4', 'o barco lá em cima', 'bajau', cam(J + 0.2, 8.0, -0.8, 2, -12, 10.4), {}),
 ('F2', 'dois baços', 'baco', cam(S, 1.85, 0, 3, 4, 7.0), {'cam_de': cam(S, 1.9, 0, -5, 4, 7.4)}),
 ('F2.3', 'o tanque extra enche', 'baco', cam(S + 0.2, 1.7, 0, -4, 5, 6.4), {}),
 ('Q1', 'de volta à sala', 'mascote', cam(0, 1.7, 0.2, -3, 3, 6.4), {'cam_de': cam(0, 1.9, 0, 5, 3, 7.2)}),
 ('Q1.3', 'ele acena', 'mascote', cam(0, 1.6, 0.4, 5, 3, 5.6), {}),
]
SONS = [('A1:respirasse', 'plim'), ('A2.3', 'grave'), ('A3:problema', 'impacto'), ('B1.3', 'plim'), ('B2:tremer', 'tique'), ('C1:verde', 'plim'), ('C2.3', 'grave'), ('D1', 'tique'), ('D2.2', 'plim'), ('D2.4', 'tique'), ('E1:sede', 'grave'), ('E2.2', 'tique'), ('E3.2', 'plim'), ('F1:bajau', 'plim'), ('F2.2', 'plim'), ('F2.4', 'tique'), ('Q1.2', 'plim')]
NOMES = ['mascote', 'casa', 'sofa', 'baleia', 'calor', 'bolha', 'dedo', 'cores', 'amiga', 'som', 'copo', 'gotas', 'peixe', 'sal', 'bajau', 'barco', 'baco']
planos, ant = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cd = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    planos.append({'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cd is None, 'compo': {'x': 0.5, 'y': 0.37}, 'camera': {'de': cd or ant, 'para': para, 'curva': curva}, 'heroi': heroi, **op}); ant = para
eventos = [{'tipo': 'som', 'em': e, 'nota': n} for e, n in SONS] + [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': "E se você respirasse debaixo d'água?", 'estilo': 'vivo', 'poeira': False, 'cauda': 1.7, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(planos), 'planos')
