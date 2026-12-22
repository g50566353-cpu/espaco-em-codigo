#!/usr/bin/env python3
"""Gera o plano.json de "E se os seus ossos fossem indestrutíveis?" (câmera, sons e nomes).

Coordenadas do mundo (as mesmas do extra.js), em metros: ossão em x = 1,6; tela em x = -3; casa em x = -5,2.
"""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
def cam(x, y, z, az, el, dist, mm=28):
    return {'alvo': [x, y, z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}

INICIO = cam(0.95, 2.75, 0.3, -9, 5, 10.8)
# (quando, o que há de novo, herói, para onde a câmera vai, opções: cam_de = corte)
PLANOS = [
    ('inicio', 'o ossão e o martelo erguido', 'osso', cam(0.95, 2.75, 0.3, -5, 5, 10.4), {}),
    ('A1:indestrutiveis', 'o martelo bate e se parte', 'osso', cam(1.0, 2.75, 0.3, 2, 4, 10.0), {}),
    ('A2', 'o mascote na beira do telhado', 'mascote', cam(-5.05, 5.75, -1.3, 10, -6, 5.6), {'cam_de': cam(-5.05, 5.6, -1.3, 18, -8, 6.6)}),
    ('A2:cai', 'ele despenca', 'mascote', cam(-4.97, 1.7, 0.5, 6, 4, 7.6), {'curva': 'parte', 'borrao': False}),
    ('A2.2+0.06', 'ele bate no chão', 'mascote', cam(-4.95, 1.25, 0.6, 6, 6, 7.4), {'curva': 'chega', 'borrao': False}),
    ('A2.3', 'o raio X: tudo inteiro', 'esqueleto', cam(-3.4, 2.1, 0.2, 2, 4, 10.0), {'curva': 'chega'}),
    ('A3', 'a capa de super-herói', 'mascote', cam(-3.55, 2.0, 0.3, -4, 3, 9.4), {}),
    ('A3.2', 'o alarme vermelho', 'esqueleto', cam(-3.15, 2.15, 0.1, 3, 3, 8.4), {}),
    ('B1', 'o esqueleto cai e para', 'cranio', cam(-3.0, 2.35, 0.1, 0, 2, 6.0), {'cam_de': cam(-3.0, 2.3, 0.1, -3, 2, 6.6)}),
    ('B1.2', 'o cérebro solto', 'cerebro', cam(-3.0, 2.78, 0.2, 3, 2, 3.5), {'curva': 'chega'}),
    ('B1.3', 'ele desce', 'cerebro', cam(-3.0, 2.84, 0.2, -3, 1, 3.0), {}),
    ('B1.4', 'ele bate no fundo', 'cerebro', cam(-3.0, 2.84, 0.2, -6, 1, 2.8), {}),
    ('B2', 'o coração desce', 'coracao', cam(-2.92, 1.72, 0.3, 4, 1, 2.7), {'cam_de': cam(-2.95, 1.75, 0.3, 0, 1, 3.2)}),
    ('B2.2', 'a artéria se abre', 'arteria', cam(-2.86, 1.8, 0.3, 9, 1, 2.2), {}),
    ('C1', 'o mascote de frente', 'mascote', cam(0.0, 1.35, 1.2, -3, 4, 5.2), {'cam_de': cam(-0.2, 1.35, 1.2, -8, 4, 5.6)}),
    ('C2', 'o ouro sai: osso de verdade', 'osso', cam(1.25, 2.2, 0.2, -4, 4, 7.6), {'cam_de': cam(1.2, 2.2, 0.2, -10, 4, 8.2)}),
    ('C2.2', 'os comilões mordem', 'comiloes', cam(1.35, 2.5, 0.2, -10, 3, 5.4), {'curva': 'chega'}),
    ('C2.4', 'os obreiros tapam', 'obreiros', cam(1.3, 2.3, 0.2, 5, 3, 8.4), {}),
    ('C3', 'o relógio dispara', 'relogio', cam(0.9, 2.65, 0.2, -2, 4, 8.8), {'curva': 'chega'}),
    ('C3.2', 'o osso novo sobe', 'osso', cam(1.1, 2.5, 0.2, 5, 4, 8.2), {}),
    ('D1', 'a obra', 'obreiros', cam(1.6, 2.2, 0.2, -4, 3, 7.8), {'curva': 'chega'}),
    ('D1.3', 'o ouro cobre e o dente bate', 'comiloes', cam(1.5, 2.6, 0.2, -10, 2, 5.8), {}),
    ('D2', 'a porta de cofre', 'cofre', cam(1.45, 2.1, 0.5, -8, 4, 4.4), {'curva': 'chega'}),
    ('D2.2', 'o cofre se abre', 'cofre', cam(1.42, 1.98, 0.5, 4, 3, 3.4), {}),
    ('D3', 'o vaso e o coração', 'coracao2', cam(0.62, 2.25, 0.4, -4, 4, 8.0), {'cam_de': cam(0.66, 2.2, 0.4, -9, 4, 8.5)}),
    ('D3.2', 'o cálcio viaja', 'calcio', cam(0.6, 2.2, 0.4, 3, 4, 7.6), {}),
    ('D4', 'o cofre tranca', 'cofre', cam(0.75, 2.15, 0.4, -3, 4, 7.2), {}),
    ('D4.2', 'o coração falha', 'coracao2', cam(-0.25, 2.3, 0.5, -8, 2, 5.0), {'curva': 'chega'}),
    ('E1', 'a médica e o osso', 'medica', cam(0.75, 1.95, 0.4, -2, 4, 7.0), {'cam_de': cam(0.6, 1.7, 0.4, -9, 4, 6.8)}),
    ('E1.3', 'o osso que não se renova', 'osso', cam(1.0, 2.15, 0.3, 4, 4, 7.4), {}),
    ('E2', 'vira mármore', 'marmore', cam(1.35, 2.3, 0.3, -3, 3, 7.6), {}),
    ('E2.3', 'um toque e ele parte', 'quebra', cam(2.0, 2.1, 0.3, 3, 5, 10.0), {}),
    ('Q1', 'o mascote de braço engessado', 'mascote', cam(-0.2, 1.4, 1.6, -2, 4, 4.9), {'cam_de': cam(-0.1, 1.4, 1.6, 6, 5, 5.6)}),
    ('Q1.3', 'ele acena', 'mascote', cam(-0.25, 1.4, 1.6, -8, 4, 5.3), {}),
]
SONS = [('A1:indestrutiveis+0.28', 'impacto'), ('A2.2+0.06', 'impacto'), ('A2.3', 'plim'), ('A3:armadilha', 'grave'), ('B1:para', 'impacto'), ('B1.4+0.12', 'grave'), ('B2:rasgar', 'grave'), ('C1', 'plim'),
        ('C2:comendo', 'tique'), ('C2:construindo', 'tique'), ('C3', 'plim'), ('D1:para', 'tique'), ('D2:cofre', 'plim'), ('D3.2', 'tique'), ('D4:trancado', 'impacto'), ('E2.2', 'grave'), ('E2.3+0.14', 'impacto'), ('Q1.2', 'plim')]
TREMORES = [('A1:indestrutiveis+0.28', 0.006, 0.35), ('A2.2+0.06', 0.008, 0.4), ('B1:para', 0.004, 0.25), ('D4:trancado', 0.002, 0.2), ('E2.3+0.76', 0.004, 0.3)]
NOMES = ['mascote', 'osso', 'martelo', 'esqueleto', 'cranio', 'cerebro', 'coracao', 'arteria', 'comiloes', 'obreiros', 'relogio', 'cofre', 'calcio', 'sangue', 'coracao2', 'medica', 'marmore', 'quebra', 'gesso']

planos, anterior = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cam_de = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    p = {'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cam_de is None, 'compo': {'x': 0.5, 'y': 0.37},
         'camera': {'de': cam_de or anterior, 'para': para, 'curva': curva}, 'heroi': heroi}
    p.update(op); planos.append(p); anterior = para
eventos = [{'tipo': 'som', 'em': em, 'nota': n} for em, n in SONS]
eventos += [{'tipo': 'tremor', 'em': em, 'forca': f, 'dur': d} for em, f, d in TREMORES]
eventos += [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
plano = {'titulo': 'E se os seus ossos fossem indestrutíveis?', 'estilo': 'vivo', 'poeira': False, 'cauda': 1.7, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}
json.dump(plano, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(planos)} planos, {len(eventos)} eventos')
