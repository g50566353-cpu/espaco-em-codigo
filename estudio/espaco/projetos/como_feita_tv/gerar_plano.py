#!/usr/bin/env python3
"""Gera o plano.json de "Como é feita uma TV" (câmera, sons e nomes).

Coordenadas do mundo (as mesmas do fabrica.js), em metros: a linha corre em x e a câmera fica do lado +z.
Cada estação começa num corte (cam_de), com a câmera já no lugar.
"""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
X = dict(INI=0, VIDRO=13, FOLHA=22, DUCHA=33, IMP=44, COR=54, GOTA=64, SAND=75, MONT=87, PORTAO=100, SALA=150)
def cam(x, y, z, az, el, dist, mm=28):
    return {'alvo': [round(x, 2), y, z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
V, F, D, I, K, G, S, M, P, Q = (X[k] for k in ('VIDRO', 'FOLHA', 'DUCHA', 'IMP', 'COR', 'GOTA', 'SAND', 'MONT', 'PORTAO', 'SALA'))
INICIO = cam(-0.05, 1.5, 0.6, 5, 7, 13.0)
# (quando, o que há de novo, herói, para onde a câmera vai, opções: cam_de = corte)
PLANOS = [
    ('inicio', 'a TV ligada', 'tv', cam(-0.1, 1.5, 0.6, 2, 7, 12.6), {}),
    ('A1.2', 'a tela vira areia', 'areia', cam(-0.2, 1.45, 0.6, -5, 8, 12.2), {}),
    ('A2', 'o mascote chama', 'mascote', cam(-0.1, 1.3, 2.4, -10, 6, 7.4), {'curva': 'chega'}),
    ('A2.2', 'a fábrica em fila', 'fabrica', cam(10.5, 2.8, 0, -50, 14, 23), {'curva': 'chega'}),
    ('B1', 'o forno derrete a areia', 'forno', cam(V - 1.9, 4.6, 0, -6, 3, 11.0), {'cam_de': cam(V - 2.4, 4.8, 0, -12, 5, 12.2)}),
    ('B1.2', 'o vidro enche a calha', 'vidro', cam(V - 0.8, 4.2, 0.6, -2, 6, 9.0), {}),
    ('B1.3', 'transborda dos dois lados', 'calha', cam(V - 0.1, 3.7, 0.8, 2, 5, 10.0), {}),
    ('B2', 'as duas cascatas descem', 'calha', cam(V + 0.1, 3.2, 0.8, 4, 1, 10.2), {}),
    ('B2.2', 'viram uma folha só', 'folha', cam(V + 0.1, 2.5, 0.4, 22, 2, 10.6), {}),
    ('B2.3', 'nada encosta nela', 'folha', cam(V + 0.2, 2.2, 0, 40, 4, 11.6), {}),
    ('B3', 'a folha vira de frente', 'folha', cam(F - 0.2, 2.2, 0.2, -4, 5, 12.2), {'cam_de': cam(F - 1.0, 2.3, 0.2, -14, 6, 12.6)}),
    ('B3.3', 'oito telas', 'oito', cam(F - 0.2, 2.55, 0.4, 3, 3, 12.6), {}),
    ('C1', 'a poeira chega', 'poeira', cam(F + 0.1, 2.5, 0.4, 5, 4, 11.8), {}),
    ('C1.2', 'a cara dela', 'poeira', cam(F + 0.35, 2.45, 0.4, 2, 3, 7.0), {'curva': 'chega'}),
    ('C2', 'a tela acesa', 'poeira', cam(F, 2.35, 0.4, -3, 3, 10.8), {}),
    ('C2.2', 'o pontinho estragado', 'pontinho', cam(F + 0.0, 2.4, 0.3, 2, 2, 10.2), {}),
    ('C3', 'a cabine; todos de branco', 'pessoal', cam(D - 0.2, 2.0, 0.3, -4, 5, 12.4), {'cam_de': cam(D - 0.9, 2.0, 0.3, -14, 7, 12.8)}),
    ('C3.3', 'o vento leva a poeira', 'vento', cam(D + 0.1, 1.9, 0.3, 5, 4, 11.0), {}),
    ('D1', 'a luz imprime no vidro', 'vidro1', cam(I - 0.2, 2.2, 0.3, -4, 6, 11.0), {'cam_de': cam(I - 0.5, 1.9, 0.3, -14, 8, 10.6)}),
    ('D1.2', 'as chavinhas na lupa', 'chavinhas', cam(I - 0.1, 3.4, 0.5, 3, 2, 12.6), {'curva': 'chega'}),
    ('D2', 'o outro vidro', 'vidro2', cam(K - 0.1, 1.7, 0.3, -5, 7, 11.4), {'cam_de': cam(K - 0.4, 1.8, 0.3, -16, 9, 11.0)}),
    ('D2.2', 'as três cores', 'vermelho', cam(K, 1.65, 0.3, 5, 5, 11.0), {}),
    ('D3', 'as gotas pingam', 'gotas', cam(G + 0.1, 1.65, 0.2, 4, 17, 11.0), {'cam_de': cam(G - 0.2, 1.7, 0.2, -8, 20, 10.6)}),
    ('D3.3', 'o cientista', 'cientista', cam(G - 0.1, 1.5, 1.4, -3, 9, 10.4), {}),
    ('D3.4', 'a cenoura', 'cenoura', cam(G + 0.2, 1.4, 1.6, 2, 6, 9.6), {}),
    ('E1', 'as camadas separadas', 'sanduiche', cam(S - 0.1, 1.9, 0, 30, 12, 12.2), {'cam_de': cam(S - 0.2, 1.9, 0, 40, 15, 12.8)}),
    ('E1.2', 'as fatias apertam', 'sanduiche', cam(S - 0.1, 1.85, 0, 24, 9, 12.0), {}),
    ('E1.3', 'a luz acende atrás', 'luz', cam(S - 0.1, 1.9, 0, 12, 7, 11.8), {}),
    ('E2', 'a lupa mostra as janelinhas', 'janelinhas', cam(S - 0.1, 3.4, 0.4, 4, 3, 13.2), {'curva': 'chega'}),
    ('E2.3', 'a luz passa', 'janelinhas', cam(S, 4.0, 0.8, -3, 1, 10.6), {}),
    ('F1', 'a placa entra', 'placa', cam(M - 0.2, 1.9, 0, -4, 7, 11.4), {'cam_de': cam(M - 0.4, 2.0, 0, -13, 9, 12.4)}),
    ('F1.2', 'a tampa fecha', 'tampa', cam(M - 0.2, 1.9, 0, 4, 6, 11.2), {}),
    ('F1.3', 'ela gira e liga', 'tvteste', cam(M - 0.1, 1.8, 0, 0, 5, 10.6), {}),
    ('F2', 'o portão de Manaus', 'fila', cam(P + 4.5, 3.0, -0.5, 60, 10, 20.5), {'cam_de': cam(P + 4.0, 3.2, -0.5, 64, 8, 20)}),
    ('F2.3', 'filas de TVs', 'fila', cam(P + 5.0, 2.8, -0.5, 56, 13, 21.5), {}),
    ('Q1', 'o mascote na sala', 'mascote', cam(Q, 1.45, 0.8, 0, 6, 11.4), {'cam_de': cam(Q, 1.5, 0.8, -9, 8, 12.0)}),
    ('Q1.2', 'o sofá', 'sofa', cam(Q - 0.15, 1.4, 0.8, -4, 6, 11.2), {}),
    ('Q1.3', 'a cama', 'cama', cam(Q + 0.15, 1.4, 0.8, 4, 6, 11.2), {}),
    ('Q1.4', 'ele acena', 'mascote', cam(Q, 1.45, 0.8, 0, 6, 11.6), {}),
]
SONS = [('A1.2', 'plim'), ('A2.2', 'grave'), ('B1:transborda', 'grave'), ('B2:ar', 'plim'), ('B3:tres', 'tique'), ('B3:oito', 'plim'), ('C1:poeira', 'impacto'), ('C2:pontinho', 'tique'), ('C3:banho', 'grave'),
        ('D1:vinte', 'plim'), ('D2:vermelho', 'tique'), ('D2:verde', 'tique'), ('D2:azul', 'tique'), ('D3:pingam', 'tique'), ('D3:cenoura', 'plim'), ('E1:sanduiche', 'impacto'), ('E1:luz', 'plim'), ('E2:janelinha', 'tique'),
        ('F1:placa', 'tique'), ('F1:tampa', 'impacto'), ('F1:liga', 'plim'), ('F2:manaus', 'grave'), ('F2:milhao', 'plim'), ('Q1:sofa', 'tique'), ('Q1:cama', 'tique')]
TREMORES = [('C1:poeira+0.12', 0.003, 0.25), ('E1:sanduiche+0.4', 0.003, 0.25), ('F1:tampa', 0.002, 0.2)]
NOMES = ['tv', 'areia', 'mascote', 'fabrica', 'forno', 'vidro', 'calha', 'folha', 'regua', 'oito', 'poeira', 'pontinho', 'pessoal', 'vento', 'vidro1', 'chavinhas', 'vidro2', 'vermelho', 'verde', 'azul', 'gotas', 'cientista', 'cenoura', 'sanduiche', 'luz', 'janelinhas', 'placa', 'tampa', 'tvteste', 'fila', 'sofa', 'cama']
planos, anterior = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cam_de = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    p = {'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cam_de is None, 'compo': {'x': 0.5, 'y': 0.37},
         'camera': {'de': cam_de or anterior, 'para': para, 'curva': curva}, 'heroi': heroi}
    p.update(op); planos.append(p); anterior = para
eventos = [{'tipo': 'som', 'em': em, 'nota': n} for em, n in SONS] + [{'tipo': 'tremor', 'em': em, 'forca': f, 'dur': d} for em, f, d in TREMORES]
eventos += [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': 'Como é feita uma TV', 'estilo': 'vivo', 'poeira': False, 'cauda': 1.7, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(planos)} planos, {len(eventos)} eventos')
