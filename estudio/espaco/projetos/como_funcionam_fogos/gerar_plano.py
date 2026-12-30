#!/usr/bin/env python3
"""Gera o plano.json dos fogos de artifício (câmera, sons e nomes). O vídeo acaba num corte seco: a cauda negativa tira o silêncio que sobra no fim da voz."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
def cam(x, y, z, az, el, dist, mm=28): return {'alvo': [round(x, 2), y, z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
INICIO = cam(0.2, 4.25, 0, -7, -4, 12.8)
PLANOS = [
 ('inicio', 'o coração no céu e a cápsula fechada', 'capsula', cam(0.15, 4.0, 0, -2, -3, 11.8), {}),
 ('A2', 'uma fresta: tem alguma coisa lá dentro', 'capsula', cam(0.17, 2.8, 0, 5, 3, 9.2), {'curva': 'chega'}),
 ('B1', 'a cápsula aberta: um coração', 'coracao', cam(0.17, 2.8, 0, -2, 3, 8.8), {}),
 ('B1.2', 'as bolinhas de perto', 'coracao', cam(-0.42, 2.92, 0, 9, 3, 5.0), {'cam_de': cam(-0.62, 2.98, 0, 20, 6, 4.4)}),
 ('B1.3', 'arrumadas em forma de coração', 'coracao', cam(0.17, 2.8, 0, -4, 3, 8.4), {'curva': 'chega'}),
 ('B2', 'o mesmo desenho abre no céu', 'coracao', cam(0.1, 6.1, 0, 2, -4, 16.0), {'curva': 'chega'}),
 ('C1', 'a cápsula entra no tubo', 'tubo', cam(0.2, 2.75, 0, -3, 4, 10.8), {'cam_de': cam(0.2, 2.9, 0, -9, 5, 12.0)}),
 ('C1.2', 'a carga de baixo', 'carga', cam(-0.4, 1.15, 0, 4, 5, 6.6), {'cam_de': cam(-0.35, 1.25, 0, 9, 7, 7.6)}),
 ('C1.3', 'a cápsula sai voando', 'tubo', cam(0.1, 11.5, 0, 0, -20, 17.0), {'cam_de': cam(0.2, 4.6, 0, -4, -3, 14.4)}),
 ('C2', 'a subida e o pavio acendendo', 'pavio', cam(0, 18, 0, 2, 0, 7.4), {'cam_de': cam(0, 11, 0, -7, 0, 8.8)}),
 ('C2.3', 'o pavio queimando de perto', 'pavio', cam(0, 25, 0, 6, 0, 4.3), {'cam_de': cam(0, 19, 0, 20, -4, 4.9)}),
 ('C2.4', 'o fogo chegando lá no alto', 'pavio', cam(0, 34, 0, 3, 0, 6.6), {'cam_de': cam(0, 28, 0, -8, 0, 8.0)}),
 ('C3', 'o fogo chega no meio', 'capsula', cam(0, 34, 0, 2, 0, 6.3), {}),
 ('C3:bum', 'bum: o coração cresce', 'fogo', cam(0, 34, 0, -4, 0, 21), {'curva': 'chega'}),
 ('C3.4', 'a turma olhando o coração inteiro', 'fogo', cam(0, 6.8, 0, 1, -14, 16.4), {'cam_de': cam(0, 6.6, 0, -6, -13, 18.2)}),
 ('D1', 'os quatro metais na bancada', 'metais', cam(0.22, 2.0, 0, -3, 2, 11.8), {'cam_de': cam(0.2, 2.0, 0, -9, 4, 12.8)}),
 ('D2', 'cada metal dá uma cor', 'metais', cam(0.22, 2.05, 0, 4, 1, 11.5), {}),
 ('D3', 'o azul é o mais difícil', 'cobre', cam(-1.1, 1.85, 0, 3, 1, 9.0), {'cam_de': cam(-1.1, 1.85, 0, -4, 3, 9.8)}),
 ('Q1', 'as quatro cores e a turma', 'cores', cam(0, 5.6, 0, 3, -12, 13.6), {'cam_de': cam(0, 5.8, 0, -5, -12, 15.6)}),
]
SONS = [('A1:explode', 'impacto'), ('A2:desenho', 'plim'), ('B1:bolinhas', 'tique'), ('B1:coracao', 'plim'), ('B2:abre', 'impacto'), ('C1:tubo', 'tique'), ('C1:explode', 'grave'), ('C1:cospe', 'impacto'), ('C2:acende', 'tique'), ('C2:alto', 'grave'), ('C3:bum', 'impacto'), ('C3:inteiro', 'plim'),
 ('D1:metal', 'tique'), ('D2:azul', 'plim'), ('D2:vermelho', 'plim'), ('D2:amarelo', 'plim'), ('D2:verde', 'plim'), ('D3:dificil', 'grave'), ('D3:fazer', 'plim'), ('Q1', 'impacto'), ('Q1:bonita', 'plim')]
NOMES = ['capsula', 'coracao', 'fogo', 'tubo', 'carga', 'pavio', 'metais', 'cobre', 'estroncio', 'sodio', 'bario', 'cores', 'mascote']
VOL = {'grave': 0.3, 'impacto': 0.42, 'plim': 0.5, 'tique': 0.7}
planos, ant = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cd = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    planos.append({'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cd is None, 'compo': {'x': 0.5, 'y': 0.37}, 'camera': {'de': cd or ant, 'para': para, 'curva': curva}, 'heroi': heroi, **op}); ant = para
eventos = [{'tipo': 'som', 'em': e, 'nota': n, 'volume': VOL[n]} for e, n in SONS] + [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': 'Como os fogos de artifício fazem cores e desenhos', 'estilo': 'vivo', 'poeira': False, 'fundo': -4, 'cauda': -0.16, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(planos), 'planos')
