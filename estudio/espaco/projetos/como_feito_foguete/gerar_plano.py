#!/usr/bin/env python3
"""Gera o plano.json de "Como é feito um foguete" (câmera, sons e nomes).

Coordenadas do mundo (as mesmas do pecas.js), em metros: a linha corre em x e a câmera fica do lado +z.
Cada estação começa num corte (cam_de), com a câmera já no lugar.
"""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
X = dict(INI=0, FRESA=14, ANEL=26, TANQUE=38, VELA=50, DEZ=60, MOTOR=72, COIFA=85, MONT=103, BASE=126, PRAIA=170)
def cam(x, y, z, az, el, dist, mm=28):
    return {'alvo': [round(x, 2), y, z], 'az': az, 'el': el, 'dist': dist, 'mm': mm}
F, A, T, V, D, M, C, N, B, P = (X[k] for k in ('FRESA', 'ANEL', 'TANQUE', 'VELA', 'DEZ', 'MOTOR', 'COIFA', 'MONT', 'BASE', 'PRAIA')); E = 300
INICIO = cam(0.0, 3.5, 0.4, 5, 3, 17.5)
# (quando, o que há de novo, herói, para onde a câmera vai, opções: cam_de = corte)
PLANOS = [
    ('inicio', 'o foguete', 'foguete', cam(0.1, 3.4, 0.4, 2, 3, 17.0), {}),
    ('A1.2', 'a pintura vira lata', 'foguete', cam(0.1, 3.0, 0.4, -3, 5, 15.5), {}),
    ('A1.3', 'a latinha gigante', 'latinha', cam(0.1, 2.5, 0.4, -5, 9, 13.6), {}),
    ('A2', 'o mascote chama', 'mascote', cam(-1.5, 1.4, 2.2, -10, 6, 8.0), {'curva': 'chega'}),
    ('A2.2', 'a fábrica em fila', 'fabrica', cam(38.0, 3.0, 0, -74, 6, 38), {'cam_de': cam(36.0, 3.0, 0, -76, 5, 39)}),
    ('B1', 'a chapa chega', 'chapa', cam(F - 0.1, 1.95, 0.3, -4, 5, 11.2), {'cam_de': cam(F - 0.6, 1.9, 0.3, -13, 7, 11.8)}),
    ('B1.2', 'a fresa raspa', 'fresa', cam(F, 1.9, 0.3, 2, 4, 10.9), {}),
    ('B1.3', 'sobra a grade', 'grade', cam(F + 0.1, 1.9, 0.3, 6, 4, 11.2), {}),
    ('B2', 'ele levanta a chapa', 'grade', cam(F, 2.2, 1.8, 0, 3, 12.2), {'cam_de': cam(F, 2.1, 1.6, -5, 4, 11.8)}),
    ('B2.2', 'o martelo quica', 'martelo', cam(F + 0.7, 2.35, 1.8, 5, 3, 13.4), {}),
    ('B3', 'a chapa dobra', 'anel', cam(A, 2.0, 0.3, -3, 9, 13.4), {'cam_de': cam(A - 0.2, 1.9, 0.3, -12, 11, 13.4)}),
    ('B3.2', 'três viram um anel', 'anel', cam(A, 2.0, 0.6, 4, 10, 13.0), {}),
    ('B3.3', 'o pino de perto', 'pino', cam(A + 0.1, 3.2, 0.8, 3, 3, 14.4), {'curva': 'chega'}),
    ('B3.4', 'o metal se mistura', 'mistura', cam(A + 0.1, 3.5, 1.0, -2, 1, 13.2), {}),
    ('C1', 'o foguete cortado', 'tanques', cam(T, 3.6, 0, -3, 4, 16.2), {'cam_de': cam(T - 0.5, 3.5, 0, -13, 6, 16.4)}),
    ('C1.2', 'o combustível', 'combustivel', cam(T, 3.2, 0, 1, 3, 14.6), {}),
    ('C1.3', 'o oxigênio', 'oxigenio', cam(T, 3.9, 0, 4, 1, 14.6), {}),
    ('C2', 'a vela na redoma', 'vela', cam(V - 0.1, 2.5, 0, -3, 4, 12.8), {'cam_de': cam(V - 0.4, 2.3, 0, -12, 6, 12.0)}),
    ('C2.2', 'o ar sai', 'ar', cam(V, 2.6, 0, 2, 3, 13.0), {}),
    ('C2.4', 'a chama morre', 'vela', cam(V, 2.5, 0, 5, 3, 12.4), {}),
    ('C3', 'dez fatias', 'dez', cam(D, 3.5, 0, -3, 3, 16.4), {'cam_de': cam(D - 0.4, 3.4, 0, -12, 5, 16.6)}),
    ('C3.2', 'nove acendem', 'nove', cam(D, 3.4, 0, 4, 3, 15.4), {}),
    ('D1', 'o motor aceso', 'motor', cam(M, 3.4, 0.2, -3, 2, 14.8), {'cam_de': cam(M - 0.5, 3.3, 0.2, -13, 4, 15.2)}),
    ('D1.2', 'o termômetro estoura', 'termometro', cam(M + 0.1, 3.2, 0.4, 2, 2, 14.8), {}),
    ('D1.3', 'o motor escorre', 'derrete', cam(M + 0.1, 3.1, 0.3, 0, 1, 14.0), {}),
    ('D2', 'a parede aberta', 'canais', cam(M, 3.8, 0.2, -2, 4, 13.4), {}),
    ('D2.2', 'o frio corre na parede', 'canais', cam(M, 3.8, 0.3, 3, 5, 12.2), {}),
    ('D2.3', 'o motor esfria', 'motor', cam(M + 0.1, 3.6, 0.2, 0, 3, 14.0), {}),
    ('E1', 'as conchas abertas', 'coifa', cam(C, 2.7, 0.2, -3, 5, 15.0), {'cam_de': cam(C - 0.1, 2.6, 0.2, -10, 7, 15.4)}),
    ('E1.3', 'elas fecham', 'satelite', cam(C, 2.7, 0.2, 3, 4, 14.4), {}),
    ('E2', 'as partes descem', 'montagem', cam(N + 0.1, 5.6, 0, -2, 1, 21.5), {'cam_de': cam(N - 0.3, 5.6, 0, -9, 2, 22)}),
    ('E2.2', 'o carro leva', 'montagem', cam(N + 3.6, 5.2, 0, 5, 2, 21.5), {}),
    ('E2.3', 'Alcântara', 'alcantara', cam(B + 0.1, 4.9, 0.4, -2, 4, 21.0), {'cam_de': cam(B - 0.5, 4.7, 0.4, -7, 5, 21.5)}),
    ('F1', 'três', 'contagem', cam(B + 0.2, 4.8, 0.4, 0, 2, 19.6), {}),
    ('F1.4', 'fogo', 'foguete', cam(B + 0.1, 8.6, 0.4, 2, -3, 22.5), {'curva': 'parte'}),
    ('F2', 'no alto', 'estagio', cam(B + 0.3, E + 4.2, 0, 0, 6, 22), {'cam_de': cam(B + 0.3, E + 3.6, 0, -8, 9, 22)}),
    ('F2.2', 'a parte vazia cai', 'estagio', cam(B + 0.2, E + 4.0, 0, 5, 9, 22.5), {}),
    ('F2.3', 'o resto dispara', 'foguete', cam(B + 0.9, E + 6.6, 0, 8, 6, 20.0), {}),
    ('Q1', 'o mascote na praia', 'mascote', cam(P, 1.75, 0.8, 0, 5, 13.8), {'cam_de': cam(P, 1.8, 0.8, -8, 7, 14.2)}),
    ('Q1.2', 'a porta do foguete', 'dentro', cam(P - 0.1, 1.75, 0.8, -4, 5, 13.4), {}),
    ('Q1.3', 'a cadeira de praia', 'praia', cam(P + 0.1, 1.75, 0.8, 3, 5, 13.4), {}),
    ('Q1.4', 'ele acena', 'mascote', cam(P, 1.75, 0.8, 0, 5, 13.7), {}),
]
SONS = [('A1:latinha', 'plim'), ('A2.2', 'grave'), ('B1:raspa', 'tique'), ('B1:grade', 'plim'), ('B2:leve', 'plim'), ('B2:forte', 'impacto'), ('B3:dobram', 'grave'), ('B3:pino', 'tique'), ('B3:mistura', 'plim'), ('C1:combustivel', 'tique'), ('C1:oxigenio', 'tique'),
        ('C2:espaco', 'grave'), ('C2:apaga', 'impacto'), ('C3:dez', 'tique'), ('C3:nove', 'plim'), ('C3:queimar', 'grave'), ('D1:fogo', 'grave'), ('D1:tres', 'impacto'), ('D1:derreter', 'grave'), ('D2:gelado', 'plim'), ('D2:esfria', 'plim'),
        ('E1:conchas', 'tique'), ('E1:satelite+0.55', 'impacto'), ('E2:empilham+0.3', 'impacto'), ('E2:alcantara', 'plim'), ('F1', 'tique'), ('F1.2', 'tique'), ('F1.3', 'tique'), ('F1.4', 'impacto'), ('F2.2', 'impacto'), ('F2:leve', 'plim'), ('Q1:dentro', 'tique'), ('Q1:praia', 'tique')]
TREMORES = [('B2:forte+0.05', 0.004, 0.25), ('D1:tres', 0.002, 0.6), ('F1.4', 0.006, 0.9), ('F2.2', 0.003, 0.25)]
NOMES = ['foguete', 'latinha', 'mascote', 'fabrica', 'chapa', 'fresa', 'grade', 'martelo', 'anel', 'solda', 'pino', 'mistura', 'tanques', 'combustivel', 'oxigenio', 'espaco', 'ar', 'vela', 'dez', 'nove', 'motor', 'termometro', 'derrete', 'canais', 'coifa', 'satelite', 'montagem', 'alcantara', 'contagem', 'fogo', 'estagio', 'dentro', 'praia']
planos, anterior = [], INICIO
for de, novo, heroi, para, op in PLANOS:
    op = dict(op); cam_de = op.pop('cam_de', None); curva = op.pop('curva', 'suave')
    p = {'de': de, 'novo': novo, 'longo': True, 'continuo': bool(planos) and cam_de is None, 'compo': {'x': 0.5, 'y': 0.37},
         'camera': {'de': cam_de or anterior, 'para': para, 'curva': curva}, 'heroi': heroi}
    p.update(op); planos.append(p); anterior = para
eventos = [{'tipo': 'som', 'em': em, 'nota': n} for em, n in SONS] + [{'tipo': 'tremor', 'em': em, 'forca': f, 'dur': d} for em, f, d in TREMORES]
eventos += [{'tipo': 'tremor', 'nome': n, 'em': 'inicio', 'forca': 0, 'dur': 0.01} for n in NOMES]
json.dump({'titulo': 'Como é feito um foguete', 'estilo': 'vivo', 'poeira': False, 'cauda': 1.7, 'extra': 'extra.js', 'objetos': {}, 'planos': planos, 'eventos': eventos}, open(os.path.join(AQUI, 'plano.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(planos)} planos, {len(eventos)} eventos')
