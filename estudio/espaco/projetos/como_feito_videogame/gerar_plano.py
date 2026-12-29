#!/usr/bin/env python3
"""Gera o plano.json de "Como é feito um videogame" (câmera, sons e nomes). Estações no eixo x: as do extra.js."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
def cam(x, y, z, az, el, dist, mm=28): return {'alvo': [round(x, 2), y, z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
P, C, H, F, R, M, B, S, Q = 13, 22, 33, 44, 54, 64, 75, 87, 150
INICIO = cam(-0.4, 1.5, 0.5, -5, 16, 12.8)
PLANOS = [
 ('inicio', 'o videogame fechado', 'console', cam(-0.4, 1.5, 0.4, -2, 18, 12.0), {}),
 ('A1.2', 'a tampa sobe: tem uma cidade dentro', 'cidade', cam(-0.45, 1.45, 0.3, -5, 30, 10.0), {'curva': 'chega'}),
 ('A2', 'o mascote chama', 'mascote', cam(-0.75, 1.4, 0.8, -8, 14, 9.8), {'curva': 'chega'}),
 ('A2.2', 'a fábrica em fila', 'fabrica', cam(15.0, 1.9, 0, -67, 13, 23), {'curva': 'chega'}),
 ('B1', 'a placa verde', 'placa', cam(P - 0.1, 1.75, 0.2, -3, 10, 9.4), {'cam_de': cam(P - 0.4, 1.8, 0.2, -13, 12, 10.6)}),
 ('B1:ruas', 'as ruas de cobre se desenham', 'ruas', cam(P - 0.35, 1.8, 0.2, -1, 14, 9.2), {}),
 ('B1.3', 'a energia corre pelas ruas', 'energia', cam(P - 0.35, 1.8, 0.2, 2, 18, 8.8), {}),
 ('B2', 'o rodo passa a pasta', 'pasta', cam(C - 0.35, 1.85, 0.2, -2, 17, 9.8), {'cam_de': cam(C - 0.3, 1.85, 0.2, -10, 15, 9.8)}),
 ('B2.3', 'a cabeça põe as peças', 'pecas', cam(C - 0.35, 2.05, 0.3, 1, 15, 10.2), {}),
 ('B3', 'chuva de peças', 'pecas', cam(C - 0.3, 2.45, 0.3, -3, 13, 11.2), {}),
 ('C1', 'o chip desce com a coroa', 'chip', cam(H - 0.35, 2.1, 0.3, -1, 17, 9.8), {'cam_de': cam(H - 0.2, 2.35, 0.3, -9, 14, 10.4)}),
 ('C2', 'a pastilha e a moeda', 'moeda', cam(H - 0.2, 3.05, 0.5, 0, 5, 12.4), {'curva': 'chega'}),
 ('C2.3', 'as chavinhas na lupa', 'chavinhas', cam(H - 0.1, 3.3, 0.5, 3, 3, 13.2), {}),
 ('D1', 'a placa entra no forno', 'forno', cam(F + 0.1, 2.3, 0.4, 3, 7, 11.8), {'cam_de': cam(F + 0.2, 2.2, 0.4, -5, 9, 13.0)}),
 ('D2', 'a pasta derrete na lupa', 'solda', cam(F + 0.25, 2.75, 1.8, 0, 3, 10.4), {'curva': 'chega'}),
 ('E1', 'o chip fica vermelho de quente', 'chipquente', cam(R - 0.35, 1.95, 0.3, -1, 15, 9.6), {'cam_de': cam(R - 0.3, 1.9, 0.3, -9, 13, 9.6)}),
 ('E2', 'o bloco de metal e o ventilador', 'metal', cam(R - 0.45, 2.0, 0.3, 1, 19, 9.5), {}),
 ('F1', 'a máquina de plástico e a forma', 'molde', cam(M + 0.05, 2.3, 0.2, -2, 6, 12.4), {'cam_de': cam(M + 0.15, 2.3, 0.2, -6, 8, 13.2)}),
 ('F1.3', 'a rosca empurra e a forma aperta', 'rosca', cam(M + 0.1, 2.2, 0.4, -2, 5, 12.2), {}),
 ('G1', 'duas fileiras de robôs', 'robos', cam(B - 0.4, 1.7, 0, -60, 15, 17.0), {'cam_de': cam(B - 1.6, 1.7, 0, -66, 12, 16.0)}),
 ('G1.4', 'um videogame a cada trinta segundos', 'robos', cam(B + 0.4, 1.8, 0, -52, 18, 18.0), {}),
 ('H1', 'ligam e testam', 'teste', cam(S, 1.7, 0.6, 1, 12, 12.6), {'cam_de': cam(S - 0.2, 1.75, 0.6, -8, 9, 12.2)}),
 ('H1.3', 'vai pra caixa', 'caixa', cam(S, 1.45, 1.2, -2, 15, 12.6), {}),
 ('Q1', 'o mascote joga no sofá', 'mascote', cam(Q, 1.35, 0.3, 0, 6, 8.8), {'cam_de': cam(Q, 1.4, 0.3, -9, 8, 9.2)}),
 ('Q1.3', 'os amigos aparecem', 'amigos', cam(Q, 1.45, 0.0, 1, 6, 14.4), {'curva': 'chega'}),
]
SONS = [('A1:cidade', 'plim'), ('A2.2', 'grave'), ('B1:ruas', 'plim'), ('B1:energia', 'tique'), ('B2:pasta', 'grave'), ('B2:pecas', 'tique'), ('B3:trinta', 'plim'), ('C1:chefe', 'plim'), ('C1:chip', 'impacto'), ('C2:moeda', 'tique'), ('C2:bilhoes', 'plim'),
 ('D1:forno', 'grave'), ('D2:gruda', 'plim'), ('E1:esquenta', 'grave'), ('E2:bloco', 'impacto'), ('E2:ventilador', 'tique'), ('F1:bolinhas', 'tique'), ('F1:apertadas', 'impacto'), ('F1:forma', 'plim'), ('G1.2:trinta', 'grave'), ('G1.4', 'plim'), ('H1:ligam', 'tique'), ('H1:funcionou', 'plim'), ('H1:caixa', 'impacto'), ('Q1:amigos', 'plim')]
NOMES = ['console', 'cidade', 'mascote', 'fabrica', 'placa', 'ruas', 'energia', 'rodo', 'pasta', 'pecas', 'contador', 'chip', 'moeda', 'chavinhas', 'placaforno', 'forno', 'solda', 'chipquente', 'metal', 'ventilador', 'molde', 'bolinhas', 'rosca', 'robos', 'teste', 'caixa', 'sozinho', 'amigos']
planos, ant = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cd = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    planos.append({'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cd is None, 'compo': {'x': 0.5, 'y': 0.37}, 'camera': {'de': cd or ant, 'para': para, 'curva': curva}, 'heroi': heroi, **op}); ant = para
eventos = [{'tipo': 'som', 'em': e, 'nota': n, 'volume': {'grave': 0.3, 'impacto': 0.35, 'plim': 0.55, 'tique': 0.7}[n]} for e, n in SONS] + [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': 'Como é feito um videogame', 'estilo': 'vivo', 'poeira': False, 'fundo': -4, 'cauda': 1.7, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(planos), 'planos')
