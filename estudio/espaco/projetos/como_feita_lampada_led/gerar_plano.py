#!/usr/bin/env python3
"""Gera o plano.json de "Como é feita uma lâmpada de LED" (câmera, sons e nomes).

Coordenadas do mundo (as mesmas do pecas.js), em metros: a linha corre em x e a câmera fica do lado +z.
Cada estação começa num corte (cam_de), com a câmera já no lugar.
"""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
def cam(x, y, z, az, el, dist, mm=28):
    return {'alvo': [round(x, 2), y, z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
C, T, F, H, E, P, L, I, M, K, S = 13, 25, 37, 49, 61, 73, 85, 96, 107, 118, 134
INICIO = cam(0.05, 2.9, 0.3, 4, 3, 13.6)
# (quando, o que há de novo, herói, para onde a câmera vai, opções: cam_de = corte)
PLANOS = [
    ('inicio', 'a lâmpada acesa', 'lampada', cam(0.05, 2.9, 0.3, 1, 3, 13.4), {}),
    ('A1.3', 'por dentro é azul', 'azul', cam(0.1, 3.1, 0.3, -4, 9, 12.4), {}),
    ('A2', 'o mascote chama', 'mascote', cam(-0.9, 1.9, 1.6, -7, 6, 10.4), {'curva': 'chega'}),
    ('A2.2', 'a fábrica em fila', 'fabrica', cam(38.0, 3.0, 0, -74, 6, 38), {'cam_de': cam(36.0, 3.0, 0, -76, 5, 39)}),
    ('B1', 'o pó no fogo', 'cadinho', cam(C, 2.6, 0.2, -3, 11, 13.0), {'cam_de': cam(C - 0.3, 2.4, 0.2, -11, 13, 12.8)}),
    ('B1.3', 'o cristal cresce', 'cristal', cam(C, 2.9, 0.2, 4, 7, 13.4), {}),
    ('B2', 'fatias, que nem pão', 'fatias', cam(T, 2.9, 0.2, -3, 4, 13.6), {'cam_de': cam(T - 0.2, 2.8, 0.2, -11, 6, 13.6)}),
    ('B2.2', 'um disco fininho', 'disco', cam(T + 0.05, 3.0, 0.6, 3, 3, 13.0), {}),
    ('B3', 'o forno', 'forno', cam(F, 2.9, 0, -3, 7, 14.4), {'cam_de': cam(F - 0.2, 2.8, 0, -11, 9, 14.6)}),
    ('B3.2', 'o gás desce', 'gas', cam(F, 2.8, 0, 2, 9, 12.8), {}),
    ('B3.4', 'o fio de cabelo', 'cabelo', cam(F + 0.1, 3.6, 0.6, 0, 3, 13.4), {'curva': 'chega'}),
    ('C1', 'o disco se parte', 'disco', cam(H, 3.0, 0.2, -2, 3, 14.6), {'cam_de': cam(H - 0.2, 3.0, 0.2, -10, 5, 14.4)}),
    ('C1.3', 'o grão de arroz', 'arroz', cam(H, 2.6, 0.8, 4, 7, 12.8), {'curva': 'chega'}),
    ('C2', 'os elétrons em fila', 'chip', cam(E, 2.9, 0.2, -3, 4, 14.0), {'cam_de': cam(E - 0.2, 2.8, 0.2, -11, 6, 14.0)}),
    ('C2.2', 'eles caem', 'eletrons', cam(E, 2.7, 0.3, 2, 4, 13.0), {}),
    ('C2.4', 'cada tombo solta luz', 'luz', cam(E + 0.05, 2.9, 0.3, 5, 3, 13.4), {}),
    ('C3', 'a luz é azul', 'azul', cam(E, 3.0, 0.2, 1, 3, 14.0), {}),
    ('C3.3', 'a medalha', 'nobel', cam(E, 3.1, 0.6, -3, 3, 13.4), {}),
    ('D1', 'o pontinho azul', 'azul', cam(P, 3.1, 0, -3, 7, 14.4), {'cam_de': cam(P - 0.2, 3.0, 0, -11, 9, 14.6)}),
    ('D1.2', 'a pasta amarela', 'amarelo', cam(P, 2.6, 0.2, 2, 9, 12.8), {}),
    ('D1.3', 'as duas cores se juntam', 'mistura', cam(P, 3.3, 0, 0, 5, 14.6), {'curva': 'chega'}),
    ('E1', 'os pontinhos pousam', 'placa', cam(L, 2.6, 0.2, -3, 9, 12.6), {'cam_de': cam(L - 0.2, 2.6, 0.2, -11, 11, 12.8)}),
    ('E1.3', 'o calor desce', 'calor', cam(L, 2.2, 0.2, 4, 6, 12.6), {}),
    ('E2', 'a tomada e o circuito', 'circuito', cam(I, 3.0, 0, -2, 3, 14.6), {'cam_de': cam(I - 0.1, 3.0, 0, -8, 5, 14.8)}),
    ('E2.3', 'a onda calma', 'tomada', cam(I, 3.0, 0, 3, 3, 14.2), {}),
    ('F1', 'a rosca entra', 'rosca', cam(M, 3.1, 0, -3, 3, 14.6), {'cam_de': cam(M - 0.2, 3.0, 0, -11, 5, 14.6)}),
    ('F1.2', 'a capinha', 'capa', cam(M, 3.3, 0, 2, 3, 14.6), {}),
    ('F1.3', 'o teste', 'teste', cam(M, 3.0, 0, 0, 2, 13.6), {}),
    ('F1.4', 'acende', 'teste', cam(M, 3.1, 0, -2, 2, 14.8), {}),
    ('F2', 'quatro raios contra um', 'conta', cam(K, 3.5, 0, -2, 3, 15.4), {'cam_de': cam(K - 0.2, 3.4, 0, -9, 5, 15.6)}),
    ('F2.3', 'a lâmpada antiga', 'antiga', cam(K - 0.1, 3.3, 0, 3, 3, 14.8), {}),
    ('Q1', 'as duas salas', 'mascote', cam(S, 2.6, 0, 0, 4, 14.8), {'cam_de': cam(S, 2.6, 0, -6, 5, 15.6)}),
    ('Q1.2', 'a luz branca', 'branca', cam(S - 0.1, 2.6, 0, -3, 4, 14.5), {}),
    ('Q1.3', 'a luz amarelada', 'amarelada', cam(S + 0.1, 2.6, 0, 3, 4, 14.5), {}),
    ('Q1.4', 'ele acena', 'mascote', cam(S, 2.6, 0, 0, 4, 14.8), {}),
]
SONS = [('A1.3', 'plim'), ('A2.2', 'grave'), ('B1:derretem', 'grave'), ('B1:cresce', 'tique'), ('B1:safira', 'plim'), ('B2:fatiam', 'tique'), ('B2:discos', 'plim'), ('B3:forno', 'grave'), ('B3:gas', 'tique'), ('B3:cabelo', 'plim'), ('C1:milhares', 'impacto'), ('C1:arroz', 'plim'),
        ('C2:energia', 'tique'), ('C2:caem', 'tique'), ('C2:luz', 'plim'), ('C3:azul', 'grave'), ('C3:nobel', 'impacto'), ('D1:pingam', 'tique'), ('D1:amarela', 'plim'), ('D1:branco', 'impacto'), ('E1:pontinhos', 'tique'), ('E1:calor', 'grave'), ('E2:amansa', 'plim'), ('E2:tomada', 'tique'),
        ('F1:rosca', 'tique'), ('F1:capinha', 'tique'), ('F1.4', 'impacto'), ('F2:quatro', 'tique'), ('F2:antiga', 'grave'), ('Q1:branca', 'tique'), ('Q1:amarelada', 'tique')]
TREMORES = [('C1:milhares', 0.002, 0.25), ('F1.4', 0.002, 0.3)]
NOMES = ['lampada', 'azul', 'mascote', 'fabrica', 'cadinho', 'po', 'cristal', 'fatias', 'disco', 'forno', 'gas', 'camadas', 'cabelo', 'chips', 'arroz', 'chip', 'eletrons', 'buracos', 'luz', 'nobel', 'amarelo', 'mistura', 'branco', 'placa', 'calor', 'circuito', 'tomada', 'rosca', 'capa', 'teste', 'conta', 'antiga', 'branca', 'amarelada']
planos, anterior = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cam_de = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    p = {'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cam_de is None, 'compo': {'x': 0.5, 'y': 0.37},
         'camera': {'de': cam_de or anterior, 'para': para, 'curva': curva}, 'heroi': heroi}
    p.update(op); planos.append(p); anterior = para
eventos = [{'tipo': 'som', 'em': em, 'nota': n} for em, n in SONS] + [{'tipo': 'tremor', 'em': em, 'forca': f, 'dur': d} for em, f, d in TREMORES]
eventos += [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': 'Como é feita uma lâmpada de LED', 'estilo': 'vivo', 'poeira': False, 'cauda': 1.7, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(planos)} planos, {len(eventos)} eventos')
